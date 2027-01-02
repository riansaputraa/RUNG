import assert from 'node:assert/strict';
import test from 'node:test';
import {mockForms,mockScripts} from '../src/ui/mock-content.mjs';
import {advanceMock,answerMock,applyMock,examItems,scoreSection,startMock} from '../src/ui/mock-exam.mjs';
import {empty,mergeProgress} from '../src/account/progress.mjs';

const form=mockForms[0], start=123_000;
test('All forms use unique item IDs, valid keys, varied options and explicit evidence',()=>{
  assert.equal(new Set(mockForms.map(form=>form.id)).size,mockForms.length);
  for(const mock of mockForms){
    const all=mock.sections.flatMap(examItems);
    assert.equal(new Set(all.map(item=>item.id)).size,all.length);
    for(const section of mock.sections){
      for(const block of section.blocks)if(block.audio)assert.ok(mockScripts[block.audio]?.length,block.audio);
      const choices=examItems(section).filter(item=>item.options);
      if(choices.length>=4)assert.ok(new Set(choices.map(item=>item.key)).size>=3);
    }
    for(const item of all){
      if(item.key===undefined){assert.ok(item.hints?.length);continue}
      assert.ok(item.evidence,item.prompt);
      if(item.options){
        assert.equal(new Set(item.options.map(option=>option.trim().toLowerCase())).size,item.options.length,item.prompt);
        assert.ok(Number.isInteger(item.key)&&item.key>=0&&item.key<item.options.length,item.prompt);
      }else{
        assert.ok(item.key.length&&item.key.every(key=>key.trim()),item.prompt);
      }
    }
  }
  const [ac,gt]=mockForms.slice(-2);
  assert.deepEqual(examItems(ac.sections[0]),examItems(gt.sections[0]));
  assert.notDeepEqual(examItems(ac.sections[1]),examItems(gt.sections[1]));
  assert.notDeepEqual(examItems(ac.sections[2]),examItems(gt.sections[2]));
});

test('Section deadlines survive reload and late answers cannot change closed sections',()=>{
  const draft=startMock(form,start,'test-1');
  const first=examItems(form.sections[0])[0];
  const attempted=answerMock(form,draft,first.id,first.key,start+1);
  assert.equal(attempted.answers[first.id],first.key);
  const restored=JSON.parse(JSON.stringify(attempted));
  const now=restored.end+1500;
  const tooLate=answerMock(form,restored,first.id,0,now);
  assert.equal(tooLate.index,1);
  assert.equal(tooLate.answers[first.id],first.key);
  assert.equal(tooLate.end,restored.end+form.sections[1].minutes*60_000);
  const finished=advanceMock(form,tooLate,start+60_000*60);
  assert.deepEqual(finished.timeouts,[0,1,2]);
  const store={drafts:{[form.id]:attempted},history:[]};
  applyMock(store,finished);applyMock(store,finished);applyMock(store,attempted);
  assert.deepEqual(store.drafts,{});
  assert.equal(store.history.length,1);
});

test('Objective scoring separates wrong, blank and open responses',()=>{
  const mock=mockForms[1];
  const writing=mock.sections[2];
  const [first,second]=examItems(writing);
  const answers={[first.id]:'  '+first.key[0].toUpperCase()+'  ',[second.id]:'wrong'};
  const score=scoreSection(writing,answers);
  assert.equal(score.right,1);
  assert.equal(score.total,10);
  assert.equal(score.rows[2].given,undefined);
  assert.equal(scoreSection(mock.sections[3],{}).total,0);
});

test('Account merge retains closed section, earliest audio start and one result',()=>{
  const base=empty(), row=startMock(form,start,'test-2');
  base.learn.mockExam={drafts:{[form.id]:row},history:[]};
  const mine=structuredClone(base),theirs=structuredClone(base);
  const leaf=examItems(form.sections[0])[0].id;
  mine.learn.mockExam.drafts[form.id]=advanceMock(form,{...row,audio:{foo:start+5},answers:{[leaf]:0}},start+10,true);
  theirs.learn.mockExam.drafts[form.id]={...row,audio:{foo:start+12},updated:start+14};
  const merged=mergeProgress(base,mine,theirs).learn.mockExam.drafts[form.id];
  assert.equal(merged.index,1);
  assert.equal(merged.audio.foo,start+5);
  assert.equal(merged.answers[leaf],0);
  const finished=advanceMock(form,merged,start+120*60_000);
  applyMock(mine.learn.mockExam,finished);
  assert.equal(mergeProgress(base,mine,theirs).learn.mockExam.drafts[form.id],undefined);
  applyMock(theirs.learn.mockExam,{...finished,time:finished.time+1});
  assert.equal(mergeProgress(base,mine,theirs).learn.mockExam.history.length,1);
});
