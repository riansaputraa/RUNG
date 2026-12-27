// Satu sumber progres, yaitu kotak centang di BRIEF-RUNG.md.
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../BRIEF-RUNG.md', import.meta.url), 'utf8');
const briefs = [];
const plain = text => text.replaceAll('**', '').replaceAll('`', '').trim();

for (const section of source.split(/^#{1,2} /m)) {
  for (const block of section.split(/^### /m).slice(1)) {
    const [heading, ...lines] = block.trim().split(/\r?\n/);
    const [, id, title] = /^([RO]\d+[A-Z]?) (.+)$/.exec(heading) ?? [];
    const tasks = lines.map(line => /^- \[([ xX])\] (.+)$/.exec(line)).filter(Boolean);
    if (!id || !tasks.length || briefs.some(item => item.id === id)) {
      throw new Error('Periksa kode dan checklist pada ' + heading);
    }
    const open = tasks.filter(task => task[1] === ' ');
    const blocker = lines.find(line => line.startsWith('**Terhambat**'));
    briefs.push({ id, title, total: tasks.length, left: open.length,
      next: open.length ? plain(open[0][2]) : '', blocker: blocker && plain(blocker) });
  }
}
if (!briefs.some(item => item.id.startsWith('R'))) throw new Error('Brief utama tidak terbaca.');

const pending = briefs.filter(item => item.left);
const required = pending.filter(item => item.id.startsWith('R'));
const extras = pending.filter(item => item.id.startsWith('O'));
const blocked = pending.filter(item => item.blocker);
const next = [...required, ...extras].find(item => !item.blocker);

console.log(`Sisa RUNG — ${required.length} utama · ${extras.length} opsional · ${briefs.length - pending.length} selesai`);
if (next) console.log(`Berikutnya — ${next.id} ${next.title}\n${next.next}`);
for (const item of blocked) console.log(`${item.id} ${item.blocker}`);
if (!pending.length) console.log('Semua brief selesai.');
if (process.argv.includes('--daftar')) {
  for (const b of briefs) {
    const status = !b.left ? 'Selesai' : b.blocker ? 'Terhambat' : b.left < b.total ? 'Sebagian' : 'Terbuka';
    console.log(`${b.id}  ${status.padEnd(10)} ${b.total - b.left}/${b.total}  ${b.title}`);
  }
}
