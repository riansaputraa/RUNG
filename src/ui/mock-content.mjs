import repeatLines from './speaking-repeat.json' with {type:'json'};
import {fullItpListening,fullItpReading,fullItpStructure} from './itp-full.mjs';
import {fullAcademicWriting,fullGeneralWriting,fullIeltsListening,fullIeltsReading,fullIeltsSpeaking} from './ielts-full.mjs';
import {fullIbtListening,fullIbtReading} from './ibt-full.mjs';

const choice=(prompt,options,key,evidence)=>({prompt,options:options.split('|'),key,evidence});
const short=(prompt,key,evidence)=>({prompt,key:key.split('|'),evidence});
const open=(prompt,hints)=>({prompt,hints});
const block=(title,items,text='',audio)=>({title,items,text,audio});

export const mockScripts={
  'itp02-a':[
    ['us','Did Arif return the projector?'],
    ['uk','He left it with the reception staff before lunch.'],
    ['us','What does the reply say about the projector?',12],
    ['uk','I wanted to print the poster today.'],
    ['us','Try the library. The printer in this building is being repaired.'],
    ['uk','What does the speaker suggest?',12],
    ['us','Are you going to the nine o’clock tour?'],
    ['uk','I signed up for the later one because my bus arrives at nine fifteen.'],
    ['us','Why is the speaker taking a later tour?',12],
    ['uk','How did you like the room you rented?'],
    ['us','It was quiet, but it took nearly an hour to get to my office.'],
    ['uk','What disadvantage does the speaker mention?',12]
  ],
  'itp02-b':[
    ['us','Hello. I’m here to collect the equipment for the river survey. I booked four sample bottles.'],
    ['uk','I have six here. Two are spare. Put one pair of gloves in your bag as well.'],
    ['us','Last time we left the bottles on the bus. Should we bring everything back here this afternoon?'],
    ['uk','The bottles go to the lab before four. Bring the gloves to this desk tomorrow.'],
    ['us','How many bottles did the visitor book?',12],
    ['uk','Where should the bottles be taken after the survey?',12],
    ['us','When should the gloves be returned?',12]
  ],
  'itp02-c':[
    ['uk','Let’s talk about the small wetland behind the station. The city originally dug it to collect rainwater from nearby streets. Last spring, volunteers planted native reeds along the east bank. Those reeds shelter insects and slow the water before it reaches the outlet. In our field visit, we will stay on the boardwalk because the new plants can easily be crushed. Bring a notebook. The water gauge is visible without leaving the path.'],
    ['us','Why did the city originally create the wetland?',12],
    ['uk','Where did the volunteers plant reeds?',12],
    ['us','Why will the class stay on the boardwalk?',12]
  ],
  'ibt01-listening':[
    ['us','Could you cover the desk until two?',12],
    ['uk','Do you know where the printer paper is?',12],
    ['us','I thought the deadline was this afternoon.',12],
    ['uk','Would you mind if I opened the window?',12],
    ['us','I paid for an evening ceramics class, but the ticket says Tuesday morning.'],
    ['uk','I can move you to the Thursday evening group. The Tuesday evening group is full.'],
    ['us','Thursday works. Do I have to pay again?'],
    ['uk','No, the fee transfers. Just show your original receipt at the studio door.',24],
    ['uk','The west entrance to the science building will close for floor repairs on Wednesday. Enter through the courtyard and follow the green arrows to Room Eight. Workshops start at the usual time. Anyone who needs the step-free route should use the lift by the courtyard desk.',24],
    ['us','In our demonstration, two trays receive the same amount of water. One contains gravel and one contains compacted soil. Water reaches the collecting jar sooner under the gravel. The difference shows how spaces between grains affect drainage. It does not tell us which material would grow healthier plants. For that, we would need a different experiment.',24]
  ],
  'ielts01-listening':[
    ['uk','Part one. You will hear a caller booking a repair appointment. Look at questions one to five now.',20],
    ['uk','Community repair desk, how can I help?'],
    ['us','I’d like to bring in an old radio. The switch still works, but the speaker has stopped working.'],
    ['uk','We can look at it on Friday. The appointment at half past ten is free.'],
    ['us','That’s fine. I haven’t been to your new site.'],
    ['uk','We’re in the market hall. Use the entrance on Grove Lane. Bring the power cable, please, but remove any batteries.'],
    ['us','And how long will you need it?'],
    ['uk','An initial check takes about twenty minutes.'],
    ['uk','Part two. You will hear information about a community orchard. Look at questions six to ten now.',20],
    ['uk','Welcome to the orchard. The tools are in the small shed next to the gate. If you are here to pick apples, use the baskets under the shelter. Please weigh any fruit you take before leaving. The scale is beside the noticeboard. Children can join a seed workshop at eleven in the greenhouse. The east path is closed today after heavy rain, so use the gravel path on the west side.'],
    ['uk','Part three. You will hear two students planning a project. Look at questions eleven to fifteen now.',20],
    ['us','For our project we need to compare how students choose a study space. I can observe use of the group rooms on Mondays.'],
    ['uk','Could we include Wednesday as well? The timetable changes midweek.'],
    ['us','Good idea. Should we ask people to record their names?'],
    ['uk','No. Let’s give each response a number so we can keep the survey anonymous.'],
    ['us','I’ll draft the questionnaire. Can you check whether the questions make sense?'],
    ['uk','Yes. Then we can try it on six volunteers before we print the final version.'],
    ['us','We should have our draft ready by the ninth of May, a week ahead of the presentation.'],
    ['uk','Part four. You will hear a talk on measuring heat in cities. Look at questions sixteen to twenty now.',20],
    ['uk','In our heat study we attached small sensors to bicycles. Volunteers rode the same route at dawn and again after sunset. The trees along one street provided shade, but that alone could not explain the measurements made after dark. Our analysis also considered materials. Asphalt, for example, can release energy stored during the day. The cheapest sensors once gave different readings while standing beside one another. So we tested all units together before collecting any data. In the second phase we hope to include routes beside canals.'],
    ['uk','You now have two minutes to check your answers.',120]
  ],
};

export const repeatAudio=(index)=>'speak-repeat-'+(index+1);
const itpListening=[
  block('Part A · Short conversations',[
    choice('What does the reply say about the projector?','It was left at reception.|It must be returned before lunch.|It is still in use.|It was bought at lunchtime.',0,'He “left it with the reception staff”.'),
    choice('What does the speaker suggest?','Repair the printer today.|Delay printing the poster.|Ask the reception staff.|Use the library printer.',3,'“Try the library” is the alternative because the local printer is being repaired.'),
    choice('Why is the speaker taking a later tour?','The tour was postponed.|Their bus arrives too late for the early tour.|They could not sign up in advance.|They want to take an earlier bus.',1,'Nine fifteen is later than the tour’s nine o’clock start.'),
    choice('What disadvantage does the speaker mention?','The room was noisy.|The rent was excessive.|The journey to work was long.|The office was difficult to find.',2,'The office journey took “nearly an hour”.')
  ]),
  block('Part B · Equipment desk',[
    choice('How many bottles did the visitor book?','Two|Four|Six|Eight',1,'The visitor says “I booked four sample bottles”. Six includes the spare bottles.'),
    choice('Where should the bottles be taken after the survey?','The lab|The bus station|The equipment desk|The riverside',0,'The staff member says “The bottles go to the lab before four”.'),
    choice('When should the gloves be returned?','Before four today|Next week|Tomorrow|Before the survey',2,'The gloves should come back to the desk tomorrow.')
  ]),
  block('Part C · A station wetland',[
    choice('Why did the city originally create the wetland?','To attract visitors to the station|To protect rare birds|To display native plants|To collect water from surrounding streets',3,'The city dug it to “collect rainwater from nearby streets”.'),
    choice('Where did the volunteers plant reeds?','Beside the outlet|Along the east bank|Under the boardwalk|Behind the station entrance',1,'The talk specifies “along the east bank”.'),
    choice('Why will the class stay on the boardwalk?','To keep from damaging the new plants|To reach the water gauge sooner|To stay away from traffic|To avoid sheltering insects',0,'The new plants “can easily be crushed”.')
  ])
].map((part,i)=>({...part,audio:'itp02-'+['a','b','c'][i]}));
const fullItp=fullItpListening(itpListening,mockScripts);
const fullItpTrack='itp02-full';
mockScripts[fullItpTrack]=Object.values(fullItp.tracks).flat()
  .map(([voice,line,pause])=>[voice,line,pause===12?20:pause]);

const structure=block('Structure',[
  choice('The trail ____ to the east gate was repaired last month.','leads|is leading|leading|has led',2,'“Leading to the east gate” is a reduced relative clause modifying the trail. “Was repaired” is the finite verb.'),
  choice('Only after the trial ended ____ why the readings differed.','did researchers realize|researchers realized|researchers did realize|realized researchers',0,'Initial “only after” triggers subject–auxiliary inversion in the main clause.'),
  choice('The new system uses ____ water than the older model.','few|less|fewer|least',1,'“Water” is uncountable, so the comparative quantifier is “less”.'),
  choice('____ the trip was short, the guide carried extra water.','Despite|Since that|During|Even though',3,'“Even though” introduces the contrast clause “the trip was short”.'),
  choice('The volunteers asked how long ____ to replace the signs.','would it take|it would take|would take it|it taking',1,'An embedded question uses statement order “it would take”.'),
  choice('The residents suggested that a second notice ____ at the entrance.','is placed|placing|be placed|has placed',2,'The mandative “suggested that” can take the bare subjunctive “be”. The notice receives the action.'),
  choice('The grant paid for both the new shelves ____ the delivery.','and|or|also|as well',0,'The paired conjunction is “both … and”.'),
  choice('The manager, ____ office is upstairs, will meet us at noon.','who|which|whom|whose',3,'“Whose” expresses possession of the office.')
]);
const expression=block('Written Expression',[
  choice('Which marked part needs correction? The supply [A list] for the training sessions [B include] pencils, [C paper] and [D tape].','A|B|C|D',1,'The singular head noun “list” takes “includes”.'),
  choice('Which marked part needs correction? The hall [A has] [B much] more seats [C than] the [D classroom].','A|B|C|D',1,'Use “many more seats” because the plural noun “seats” is countable.'),
  choice('Which marked part needs correction? [A After] the inspection, the workers [B returned] the tools to [C they] usual [D place].','A|B|C|D',2,'Use the possessive determiner “their” before “usual place”.'),
  choice('Which marked part needs correction? Nina is [A responsible] for [B check] that the numbers [C match] the [D receipts].','A|B|C|D',1,'A verb after the preposition “for” takes the -ing form here.'),
  choice('Which marked part needs correction? [A Neither] map [B show] the [C path] to the [D reservoir].','A|B|C|D',1,'“Neither map” is singular and takes “shows”.'),
  choice('Which marked part needs correction? [A Before] the renovation the lounge [B was] [C more quiet] [D as] the entrance hall.','A|B|C|D',3,'A comparative adjective uses “than”, so “more quiet than” is grammatical.'),
  choice('Which marked part needs correction? [A At the end] of the study, the team [B had] [C collected] several useful [D informations].','A|B|C|D',3,'“Information” is uncountable. One possible correction is “several useful pieces of information”.'),
  choice('Which marked part needs correction? The gardener [A explained] the [B difference] [C between] these two plants very [D clear].','A|B|C|D',3,'The adverb “clearly” modifies how the gardener explained the difference.')
]);
const wetland=block('A wetland between buildings',[
  choice('What change allowed the pond to hold more water during short storms?','A new underground pipe|A trough along the western edge|A wider boardwalk|A higher concrete wall',1,'Paragraph 2 says the low western trough held excess water.'),
  choice('Why was the boardwalk closed for a week?','It was unsafe while handrails were fitted.|A storm washed it away.|Volunteers needed to count the fish.|The access gate was being painted.',0,'Paragraph 3 attributes the closure to handrail installation.'),
  choice('What does “divert” mean in paragraph 2?','Store permanently|Remove by filtering|Redirect to another place|Allow to evaporate',2,'Rainwater goes into gravel beds instead of straight into the pond.'),
  choice('What can be inferred about the volunteers’ first report?','It proved every improvement was permanent.|It had details on the effects of winter flooding.|It compared the site to ponds in nearby towns.|It did not settle how the pond would perform through winter.',3,'The initial observations were from summer and the group planned to keep watching through winter.'),
  choice('What is the main purpose of the passage?','To compare different kinds of urban ponds|To explain a local attempt to manage runoff and evaluate it|To promote volunteer recreation at the pond|To show how residents can prevent all floods',1,'The text describes design changes, monitoring and remaining uncertainty.')
],`[1] For years, a small pond between two apartment buildings filled up after heavy rain. The water was not usually deep enough to reach the doors. Even so, it often covered the path that residents used to reach the bins. The caretaker recorded complaints for a year before a group of neighbours proposed a modest redesign.

[2] Instead of raising the pond walls, the designers dug a low trough along the western edge. It could hold excess water during short storms. They also added shallow gravel beds to divert runoff from the roof. Unlike the old drain, which emptied directly into the pond, the beds distributed the flow across several inlets.

[3] Residents were able to use the main path for most of the work. A separate boardwalk was closed for one week while handrails were fitted. When the route reopened, volunteers began marking the height of the pond after rain. The first report covered one summer and recorded fewer flooded days on the main path. The group will continue collecting data through winter before deciding whether the changes are sufficient.`);

const dailyReading=block('Notice in a shared workshop',[
  choice('What should a visitor bring to the orientation?','Safety glasses|A printed map|A photo ID|A work apron',2,'The notice asks visitors to show photo ID at the desk.'),
  choice('When can a newly oriented visitor use the workshop?','Before their orientation starts|On a day with a booked bench|Any time after the desk closes|Only on Saturday mornings',1,'The notice permits use after orientation and requires a bench reservation.'),
  choice('Who is the notice mainly intended for?','People delivering tools|Workshop instructors|Building-maintenance staff|First-time workshop visitors',3,'It describes what to do if this is your first visit.')
],`WORKSHOP ORIENTATION

If this is your first visit, book a free orientation on the website. Meet the instructor at the front desk ten minutes before your time. Show a photo ID; the instructor will provide safety glasses. Once you have taken the orientation, reserve a bench for the day you want to work. The desk closes at six. Please cancel a bench you cannot use so someone else can book it.`);
const complete=block('Complete the Words',[
  short('A volunteer committee meets once a month to rev____ the bookings.','iew','The full verb is “review”, meaning examine.'),
  short('When a place becomes available, the committee cont____ the next person on the list.','acts','The subject “committee” is singular here and “contacts” means gets in touch.'),
  short('Two rooms are desig____ for quiet work.','nated','“Designated for” means officially set aside for a purpose.'),
  short('Early reservations help the staff prev___ long queues.','ent','“Prevent” fits the meaning and follows “help the staff” as a bare infinitive.')
],'Type the missing letters.');
const ibtAcademic=block('Read an Academic Passage · Thermal refuges',[
  choice('What question motivated the observers?','Why some insects used sheltered sites even during the warmest hours|How many ponds were built during the summer|Whether two reserves could share their equipment|How often hot weather damaged their sensors',0,'Paragraph 1 explains that the station’s temperatures alone did not explain the preference for sheltered patches.'),
  choice('Why did they position some sensors at the same height as the insects?','To collect a larger number of insects|To make the weather station more accurate|To measure conditions close to where the insects actually rested|To replace sensors which had failed in open patches',2,'Paragraph 2 compares measurements at the insects’ height to standard weather-station readings.'),
  choice('What does the word “buffered” mean in paragraph 2?','Protected against sharp changes|Mapped at regular intervals|Emptied and replaced|Made visible from a distance',0,'The sheltered patches had smaller changes between morning and afternoon.'),
  choice('What explanation did the observations leave open?','The insects might rest on ground with loose soil.|The insects may choose shelter partly to avoid predators.|Sensors may have been installed the wrong way up.|Open patches might stay cool all afternoon.',1,'Paragraph 3 says the survey did not rule out predator avoidance.'),
  choice('What would a follow-up that tests causation need to do?','Use only the original weather station.|Measure temperatures at a higher point.|Collect photographs from more regions.|Change one feature while keeping other features comparable.',3,'The final paragraph proposes adding shade while controlling other features.')
],`[1] Small animals often spend time in shaded patches even when the general air temperature seems moderate. A surveying team wondered why certain insects in a reserve settled on stems hidden beneath taller plants during the warmest part of the day. The readings from a nearby weather station did not readily explain that behaviour.

[2] The observers placed tiny sensors alongside resting stems and installed others at the same height in nearby open patches. In the open, the temperature beside a stem rose quickly after sunrise. Under taller plants, the sheltered patches were buffered: temperatures changed less from morning to afternoon. The station’s single reading concealed those differences because its instruments sampled a different location and height.

[3] The survey showed an association between sheltered patches and insect activity but left other explanations open. Predators might find insects more easily in the open, and the patches might differ in access to food. In a follow-up, the team could add shade to selected open patches, leave comparison patches unchanged, and check that the plots had comparable vegetation and food before counting visits.`);
const ibtListening=block('Listening to campus announcements and conversations',[
  choice('Choose the best response to the request.','The desk moved to the lobby.|It costs two dollars.|Yes, I can stay until then.|It was closed yesterday.',2,'“Could you cover the desk until two?” is a request for help through a specific time.'),
  choice('Choose the best response to the question.','Yes, in the bottom drawer.|No, it isn’t plugged in.|I printed six pages.|We’ll meet after lunch.',0,'The question asks for the location of printer paper.'),
  choice('Choose the best response to the remark about the deadline.','It was in the third drawer.|I sent half of them.|Yes, the printer is free.|The notice says it was moved to tomorrow.',3,'The remark expresses a belief about when work is due. The reply addresses the date.'),
  choice('Choose the best response to the request.','I’m not sure what it cost.|Go ahead. It’s getting warm in here.|It was delivered outside.|The curtains are new.',1,'“Go ahead” grants permission to open the window.'),
  choice('Why does the visitor speak to the employee?','The ticket shows a different time from the intended class.|The fee changed after payment.|The studio moved buildings.|The visitor lost the receipt.',0,'The visitor paid for an evening class but the ticket says Tuesday morning.'),
  choice('What must the visitor do on Thursday?','Pay a separate studio fee.|Sign up for Tuesday first.|Show the original receipt at the door.|Collect a new receipt before class.',2,'The fee transfers. The employee instructs them to show the original receipt.'),
  choice('How should visitors enter the building on Wednesday?','Through the west entrance|Through the courtyard|From Room Eight|From a guided tour',1,'The announcement directs visitors through the courtyard.'),
  choice('What does the speaker say about the workshop schedule?','The first workshop is cancelled.|All workshops start an hour later.|Visitors need a new ticket.|Workshops begin at their usual time.',3,'“Workshops start at the usual time.”'),
  choice('What result did the tray experiment show?','Plants grew better in the gravel.|Water took longer to reach the jar under the gravel.|Gravel let water reach the jar sooner.|The gravel collected more total water.',2,'The jar under the gravel received water sooner. The experiment did not compare plant growth.'),
  choice('What would require a different experiment?','Which material gave healthier plants|Which tray had smaller grains|Whether gravel let water through|Whether the trays received water',0,'The lecturer explicitly says the design cannot establish which tray would grow healthier plants.')
],'Questions 1–4 follow brief exchanges. Questions 5–6 concern the ceramics class, 7–8 the building notice, and 9–10 the tray demonstration.','ibt01-listening');

const ibt02Listening=fullIbtListening(ibtListening,mockScripts['ibt01-listening']);
mockScripts[ibt02Listening.audio]=ibt02Listening.track;
const sentences=[
  ['Please / leave / the key / at the desk','Please leave the key at the desk.'],
  ['never / the early bus / We / miss','We never miss the early bus.'],
  ['the window / Did / close / you','Did you close the window?'],
  ['was / The display / installed / yesterday','The display was installed yesterday.'],
  ['she / thinks / it will arrive by noon / Elena says','Elena says she thinks it will arrive by noon.'],
  ['the labels before printing / correct / Please','Please correct the labels before printing.'],
  ['did / Why / move / the meeting / they','Why did they move the meeting?'],
  ['forgot / the instructions / I / where I left','I forgot where I left the instructions.'],
  ['could / another room / We / reserve / instead','We could reserve another room instead.'],
  ['when / was checking / you called / I / the schedule','I was checking the schedule when you called.']
];
const buildSentences=block('Build a Sentence',sentences.map(([pieces,answer])=>short(
  pieces,answer+'|'+answer.slice(0,-1),'Sample order: '+answer
)),'Arrange every group to make one sentence. Start with the group that begins with a capital letter.');
const email=block('Write an Email',[open(
  'You booked a study room for a group project, but the room’s screen is unavailable. Write an email to the booking desk. Explain your reservation, describe why you need a screen, and ask what the desk can offer.',
  ['Identify the room, time and problem.','Say how the screen is needed for the project.','Make a clear, courteous request for a solution.']
)]);
const discussion=block('Write for an Academic Discussion',[open(
  'Instructor: Should a city prioritize longer opening hours or more books at its small libraries? Priya argues that late hours help people who work shifts. Tom argues that wider collections serve readers with different interests. Add a reasoned post responding to the discussion and advance the argument.',
  ['State a position.','Respond to one contribution and add a new reason or example.','Connect each point to how residents use the library.']
)]);
const interview=block('Take an Interview',[
  open('Tell us about a class or workshop you decided to join outside your usual school or work.', ['Describe the activity and why you chose it.']),
  open('How did you fit that activity into your schedule?', ['Explain a practical choice or change in routine.']),
  open('What could organizers do to make classes like yours easier to join?', ['Give a feasible improvement and its effect.']),
  open('Should short community classes focus on practical skills or on meeting people?', ['Take a position and support it with a concrete reason.'])
]);
const extraRepeat=[
  'The help desk closes at half past four.',
  'A campus map is available beside the lift.',
  'Call this number if the room is locked.',
  'You can collect a visitor badge at reception.',
  'Put the name of your group on the booking form.'
];
const cueTranscript={};
function speakingCue(key,line){
  mockScripts[key]=[['us',line]];
  return 'mock-'+key;
}
const repeat=block('Listen and Repeat',[...repeatLines,...extraRepeat].map((line,index)=>{
  const cue=index<repeatLines.length?repeatAudio(index):speakingCue('ibt01-repeat-'+(index+1),line);
  cueTranscript[cue]=line;
  return {...open('Listen once, then repeat the sentence aloud.',[
    'Compare the words you recall, their order and your intelligibility.'
  ]),cue,spoken:true};
}));
interview.items=interview.items.map((item,index)=>{
  const cue=speakingCue('ibt01-interview-'+(index+1),item.prompt);
  cueTranscript[cue]=item.prompt;
  return {...item,prompt:'Listen once, then answer the interview question aloud.',cue,spoken:true};
});
export const repeatAnswer=cue=>cueTranscript[cue];
const ieltsListening=block('Listening · Four parts',[
  short('The part of the radio that has stopped working','speaker','The caller says the switch still works but the speaker has stopped working.'),
  short('Appointment day','Friday','The desk offers a Friday appointment.'),
  short('Name of the lane at the entrance','Grove Lane','The desk says to use the entrance on Grove Lane.'),
  short('Item to bring with the radio','power cable|the power cable','The desk requests the power cable and asks the caller to remove batteries.'),
  short('Approximate length of the initial check in minutes','20|twenty','The initial check takes about twenty minutes.'),
  short('The tools are kept in the small _____.','shed','The speaker says the small shed is next to the gate.'),
  short('Which containers are under the shelter?','baskets','The speaker instructs pickers to use baskets under the shelter.'),
  short('The scale is beside the _____.','noticeboard|notice board','The scale is beside the noticeboard.'),
  short('Where is the seed workshop?','greenhouse','The children’s workshop takes place in the greenhouse.'),
  short('What is the surface of the usable path?','gravel','Visitors are directed to the gravel path after the rain.'),
  short('Observation days are Monday and _____.','Wednesday','The second student suggests Wednesday because the timetable changes midweek.'),
  choice('Why will the responses be numbered?','To sort by time of arrival|To preserve anonymity|To match each student to a room|To limit the total responses',1,'The student proposes giving each response a number to keep the survey anonymous.'),
  choice('What does the first student agree to do?','Book three rooms|Print the final form|Lead the presentation|Write the first questionnaire draft',3,'The first student says “I’ll draft the questionnaire”.'),
  short('How many volunteers will try the form?','6|six','They will try the questionnaire with six volunteers.'),
  short('When is the draft due?','9 May|May 9|9th May|May 9th|the ninth of May|9th of May','They agree to have the draft ready by the ninth of May.'),
  short('What carried the sensors along the route?','bicycles|bikes','The talk says the sensors were attached to bicycles.'),
  short('The two measurement runs took place at dawn and after _____.','sunset','The riders used the same route at dawn and again after sunset.'),
  short('Which road material is given as an example of stored heat?','asphalt','Asphalt is the example of a material that can release energy later.'),
  choice('Why did the researchers test all units together?','Some units disagreed even in the same location.|The devices only worked indoors.|Volunteers rode at different speeds.|Several units fell off during the first ride.',0,'The cheapest sensors gave different readings while standing next to one another.'),
  short('What feature may be included on routes in the second phase?','canals','The team hopes to include routes beside canals.')
],`Type short answers using no more than three words and/or a number. Questions follow the recording in order. The recording includes a two-minute answer check.`,'ielts01-listening');

const tfng=(prompt,key,evidence)=>choice(prompt,'True|False|Not Given',key,evidence);
const ielts02Listening=fullIeltsListening(ieltsListening,mockScripts['ielts01-listening']);
mockScripts[ielts02Listening.audio]=ielts02Listening.track;
const ielts03Listening=fullIeltsListening(ieltsListening,mockScripts['ielts01-listening'],true);
mockScripts[ielts03Listening.audio]=ielts03Listening.track;
const acReading=[
  block('A · Designing quieter public rooms',[
    tfng('The municipal team first changed the furniture layout.',0,'Paragraph 2 describes moving the group tables before testing the curtains.'),
    tfng('Curtains reduced the sound carried from one end of a room to the other more than moving furniture did.',1,'Paragraph 2 reports that curtains had a smaller measured effect than moving furniture.'),
    tfng('The new curtains were supplied by a local business.',2,'The supplier is not mentioned.'),
    choice('What was the problem with counting every conversation?','Many rooms were inaccessible.|It would miss differences in how sound travelled and in noise from sources other than talking.|Lights and temperatures would change.|It would make the furniture harder to move.',1,'Paragraph 1 contrasts counting speech events with the pattern of noise from chairs and sound carrying across the room.'),
    short('Which furnishings made it easier to move a chair without scraping?','felt pads|pads','Paragraph 3 mentions felt pads beneath chair legs.'),
    choice('Which heading best suits paragraph 4?','A cheaper method of collecting feedback|A return to the original design|Comfort and quiet do not always coincide|New evidence about where to buy furniture',2,'Paragraph 4 describes an improvement for listening alongside a concern about lighting.')
  ],`[1] When the city opened three public reading rooms in former shops, the staff expected complaints about conversation. Feedback showed a more complex pattern. Chairs scraping on the floor were often more disruptive than brief exchanges, and a low voice in the wrong spot could carry surprisingly far. Counting conversations would fail to capture either problem.

[2] For a month the city moved group tables away from the long open axis of each room, leaving movable seats near the entrance. The measurements showed a reduction in how far speech carried. Heavy curtains along one wall also helped, but their effect was smaller than the effect of moving the furniture. The team checked the same position in each room at comparable times of day.

[3] A modest change tackled a separate problem. Felt pads under the chair legs helped people move without scraping the floor. Staff had to replace the first set because dust accumulated under the pads and loosened the fastening. The rooms used a different attachment after the trial.

[4] Despite the improvement in listening conditions, some visitors disliked the dark corner left behind the curtain. During the next trial the team will measure both light and sound. The results from the first month show where to investigate, but do not establish a design that will suit every room.`),
  block('B · Counting travel around campus',[
    tfng('The survey counted only cyclists who used the north gate.',1,'Paragraph 1 says two other gates were counted as well.'),
    tfng('Rain was heavier during the second survey than during the first.',2,'The passage does not compare rainfall during the two periods.'),
    choice('Why did the researchers move a survey point?','The gate was locked at night.|They needed a place to count bicycles parked outdoors.|Some riders from side paths might be included twice.|They wanted to count buses as well.',2,'Paragraph 2 describes possible double counting after the gate paths merged.'),
    short('Which group helped check whether the proposed site changes would affect access?','security staff|the security staff','Security staff reviewed the access plan in paragraph 3.'),
    choice('What can the study support by itself?','An estimate of movements through the gates on the days observed|A ranking of the safest cycle routes throughout the city|A calculation of how many students own bikes|A claim about long-term cycling habits',0,'The conclusion limits the finding to movements recorded during the sampled periods.')
  ],`[1] A college wanted to understand how many people rode bicycles onto its campus. Assistants counted arrivals at the north gate and two smaller gates between seven and eleven on weekdays. The college repeated the count in October. Staff did not try to identify individual cyclists.

[2] The team noticed that two narrow paths rejoined just beyond one gate. An assistant positioned at the crossing could see a rider entering twice if the rider turned across the paths to reach a bike rack. The assistant moved to the approach to the gate, using a checkpoint before the paths combined. The team kept results from the first position separate because the two methods were not equivalent.

[3] A proposal to redesign the approach included narrowing an access lane. Security staff checked that it would remain usable for deliveries and emergency vehicles. The counts described the volume of movement through the gates during the sampled periods. A wider study would need other times of day, different terms, and information about where riders started their journeys.`),
  block('C · Preserving colour photographs',[
    choice('Why did the archive hesitate to scan all the negatives at once?','Visitors had to approve every scan.|Labels might be mixed up and fragile negatives needed individual treatment.|The building’s windows were being repaired.|All scans had already been made elsewhere.',1,'Paragraph 2 mentions label association and damaged edges.'),
    tfng('The original envelopes were thrown away after the test.',1,'Paragraph 3 says the envelopes were retained.'),
    tfng('More than half of the photographs show outdoor events.',2,'The article gives no proportion about outdoor events.'),
    short('Where did staff record decisions to adjust colour?','an edit log|edit log|the edit log','Paragraph 4 names an edit log.'),
    choice('Which conclusion best represents the passage?','A digital scan must always reproduce each old colour exactly.|The brightest image is always closest to reality.|Access copies can be changed when the preserved master and decision record remain separate.|Public access should wait until every photograph is identified.',2,'The passage describes editable access copies supported by separate masters and documented decisions.')
  ],`[1] A small archive received several hundred colour negatives from a community newspaper. In early test scans, the film’s colour casts made the same building appear warm in one frame and blue in another. The newspaper’s printed pages provided a reference for some scenes, but the paper and ink had faded too.

[2] Processing the collection in a single pass seemed efficient. The team rejected that plan because labels could become separated from their strips and some damaged edges needed individual handling. Staff instead processed one envelope at a time, writing down the order before removing any strip.

[3] Staff retained the original envelopes, even those with no dates. A photographer’s handwriting or a note about adjacent frames sometimes supported a later identification. The team distinguished a likely match from one confirmed with a printed caption.

[4] The archive kept a preserved master and made a separate access copy. When staff chose to adjust the colour of an access copy for better visibility, they recorded the decision in an edit log. The preserved file made it possible to revisit that interpretation without starting again from the negative.`)
];
const gtReading=[
  block('Section 1 · Shop notices and event terms',[
    tfng('The shop offers refunds for unused clearance goods.',1,'The notice allows only exchange for unused clearance goods.'),
    short('What should you bring to make an exchange?','receipt|the receipt','The shop notice requires the original receipt.'),
    tfng('Every workshop participant will receive a free drink.',2,'The booking notice discusses tools and apron hire, not refreshments.'),
    choice('Can someone else use your booked place at the workshop?','Yes, after you email the new name before the stated deadline.|Yes, only if they work at the repair shop.|No, even if you book again.|Only if they pay an extra fee at the door.',0,'The booking notice permits transfer if the new name is emailed before Thursday at 6 pm.'),
    short('How much does apron hire cost?','3|£3|3 pounds|three pounds','Apron hire is £3.')
  ],`SHOP NOTICE — You may return regular-price goods for a refund within 14 days. For unused clearance goods we offer exchange only. Bring your original receipt for all exchanges. If an item is faulty, please speak to the manager.

WORKSHOP BOOKING — Your place includes tools and materials. Bring your own apron or hire one at the desk for £3. If you cannot come, you may transfer your place by emailing the replacement’s name before Thursday at 6 pm. Doors open fifteen minutes before the start.`),
  block('Section 2 · Workplace induction',[
    short('At which desk do new staff collect a locker key?','reception|the reception desk|reception desk','Reception issues the key after the worker signs the first-day form.'),
    tfng('Headphones may be used in the loading zone during breaks.',1,'The loading zone ban expressly applies during breaks.'),
    choice('What is the first step if the spill contains an unknown liquid?','Phone the hiring agency.|Try to wipe it up alone.|Keep others clear and tell a supervisor.|Wait for a customer to identify it.',2,'The guidance says to keep people away and alert a supervisor for an unknown liquid.'),
    tfng('Supervisors on the afternoon shift meet new staff every Tuesday.',2,'The text does not say when supervisors meet new staff.'),
    short('Where do workers put a used visitor badge?','returns box|the returns box','The visitor badge goes in the returns box on the reception counter.')
  ],`FIRST DAY — Sign the form at reception. Reception will issue a locker key. Store personal bags in the lockers, and take a water bottle with you if your supervisor says the area permits it. Headphones must not be worn in the loading zone, even during a break.

SPILLS — Report the spill to your supervisor. If you cannot identify the liquid, keep people clear and tell a supervisor immediately. Do not try to mop it up yourself. The marked kit beside the sink is for ordinary water spills.

VISITORS — Visitors should wear a badge from reception. Put a used badge in the returns box on the reception counter before leaving. Wait at reception if the person you are visiting has not come down.`),
  block('Section 3 · A neighbourhood tool library',[
    choice('Why did the idea begin?','People in small homes wanted access to tools without storing them.|The council was closing its workshops.|A supplier donated new tools to every household.|Residents wanted to sell more homemade furniture.',0,'Paragraph 1 connects occasional use with avoiding storage at home.'),
    tfng('The first storage room could be opened every day.',1,'Paragraph 2 says people could collect tools only twice a week.'),
    tfng('The lending scheme attracted more tenants than homeowners in its first year.',2,'The text does not compare tenants with homeowners.'),
    short('What replaced descriptions of tool condition when volunteers could not agree?','condition checklist|a condition checklist|checklist','Paragraph 3 says they introduced a condition checklist.'),
    choice('What is the organiser’s main aim for the coming year?','To buy only professional tools|To introduce a daily fee|To reduce membership of the scheme|To make collection possible outside the existing hours',3,'Paragraph 4 describes longer access using lockers.')
  ],`[1] When Lila Chen moved into a smaller flat, she sold most of her tools. The first time a shelf came loose she borrowed a drill from a neighbour. After a conversation in the courtyard, the two neighbours decided to ask around. Several residents wanted to use a tool for an hour or two without storing it at home.

[2] A community centre offered a small storage room. Volunteers could staff it only twice a week, so the first borrowers had to plan ahead. At first, the library accepted many kinds of tool. It soon narrowed the list to tools that could be checked and cleaned easily.

[3] Looking after the tools took longer than expected. One volunteer might write “worn”, while another would say “fine” about the same item. The organisers introduced a condition checklist covering handles, cables and missing pieces. This also gave borrowers a way to report a problem when they returned an item.

[4] The organisers would like to offer collection outside the two existing sessions. They are exploring a locker system for selected tools. Some repairs still need a conversation at the desk, so the plan is to keep the staffed sessions as well.`)
];

const academicWriting=[
  block('Academic Writing Task 1',[
    open('Summarise the main features of the table and make comparisons where relevant. Write at least 150 words.',[
      'Give an overview of the main trends.','Compare values accurately, with units.','Select significant figures rather than listing every number.'
    ])
  ],'Weekly class attendance by campus',undefined),
  block('Academic Writing Task 2',[
    open('Some cities make local public transport free during peak hours. Others argue that improving frequent service matters more. Discuss both views and give your opinion. Write at least 250 words.',[
      'Address both views and make your own opinion clear.','Develop supporting reasons and examples.','Use paragraphs to make the argument easy to follow.'
    ])
  ])
];
academicWriting[0].table=[['Campus','Spring','Summer','Autumn'],['East','120','155','160'],['West','175','140','150'],['South','90','110','150']];

const generalWriting=[
  block('General Training Writing Task 1',[
    open('You borrowed a tool from a local club and discovered one part was missing. Write to the club organiser. Explain when and why you borrowed it, describe what is missing, and suggest how to resolve the problem. Write at least 150 words.',[
      'Cover all three points.','Explain why the issue matters.','Use a polite tone suited to a club organiser.'
    ])
  ]),
  block('General Training Writing Task 2',[
    open('Many workplaces ask staff to learn new skills during their own time. Is this a positive or negative development? Give reasons and examples. Write at least 250 words.',[
      'Give a clear position.','Explain the effects on employees and workplaces.','Develop ideas and support them with examples.'
    ])
  ])
];
const ieltsSpeaking=[
  block('Part 1 · Introduction and familiar topics',[
    open('Where do you usually spend time when you want to concentrate? What makes that place suitable? Has your preference changed?',[
      'Respond to each part with a reason or example.'
    ])
  ]),
  block('Part 2 · Individual long turn',[
    open('Describe a public place in your neighbourhood that you would show a visiting friend. Say where it is, what you can do there, and when you last went there. Explain why you would recommend it. Take one minute to prepare, then speak for one to two minutes.',[
      'Organise the description into a clear sequence.','Explain the recommendation rather than listing details.'
    ])
  ]),
  block('Part 3 · Discussion',[
    open('What makes some public spaces more welcoming than others? How should a town decide whether a public space meets different people’s needs?',[
      'Move from a personal example to a broader point.','Consider people with different needs and explain how the town could assess them.'
    ])
  ])
].map(part=>({...part,items:part.items.map(item=>({...item,spoken:true}))}));

const section=(name,minutes,blocks,audio)=>({name,minutes,blocks,audio});
const form=(id,title,format,sections,pilot=true)=>({
  id,title,format,version:1,pilot,
  sections:sections.map((s,i)=>({...s,blocks:s.blocks.map((b,j)=>({...b,
    items:b.items.map((item,k)=>({...item,id:`${i+1}.${j+1}.${k+1}`}))
  }))}))
});
const ielts=(track,title,reading,writing)=>form('ielts-'+track+'-01',title,'Komputer · Listening diputar sekali, termasuk waktu periksa 2 menit',[
  section('Listening',12,[ieltsListening]), section('Reading',28,reading),
  section('Writing',60,writing), section('Speaking',12,ieltsSpeaking)
]);
export const mockForms=[
  form('itp-02','TOEFL ITP Level 1 · Paket 02','Paket orisinal ringkas · Listening diputar sekali',[
    section('Listening',7,itpListening),section('Structure & Written Expression',12,[structure,expression]),
    section('Reading',8,[wetland])
  ]),
  form('ibt-01','TOEFL iBT · Formulir 01','Paket tetap nonadaptif · Urutan format 2026',[
    section('Reading',12,[complete,dailyReading,ibtAcademic]),section('Listening',10,[ibtListening]),
    section('Writing',23,[buildSentences,email,discussion]),section('Speaking',8,[repeat,interview])
  ]),
  ielts('ac','IELTS Academic · Formulir 01',acReading,academicWriting),
  ielts('gt','IELTS General Training · Formulir 01',gtReading,generalWriting)
];
export const fullMockForms=[
  form('itp-02-full','TOEFL ITP Level 1 · Paket 02 Lengkap','Paket orisinal · 140 soal · 115 menit',[
    section('Listening',35,fullItp.sections.map(({audio,...part})=>part),fullItpTrack),
    section('Structure & Written Expression',25,fullItpStructure(structure,expression)),
    section('Reading',55,fullItpReading(wetland))
  ],false),
  form('ibt-02-full','TOEFL iBT · Formulir 02 Lengkap','Paket tetap nonadaptif · Baseline 2026 · 90 menit',[
    section('Reading',30,fullIbtReading(complete,dailyReading,ibtAcademic)),
    section('Listening',29,ibt02Listening.parts,ibt02Listening.audio),
    section('Writing',23,[buildSentences,email,discussion]),
    section('Speaking',8,[repeat,interview])
  ],false),
  ...[
    ['ac','IELTS Academic',acReading,fullAcademicWriting],
    ['gt','IELTS General Training',gtReading,fullGeneralWriting]
  ].map(([track,title,reading,writing])=>form('ielts-'+track+'-02-full',title+' · Formulir 02 Lengkap',
    'Komputer · Listening sekali putar dengan waktu periksa 2 menit',[
      section('Listening',30,ielts02Listening.blocks,ielts02Listening.audio),section('Reading',60,fullIeltsReading(reading,track==='ac')),
      section('Writing',60,writing),section('Speaking',12,fullIeltsSpeaking)
    ],false))
];
export const expandedIeltsForms=fullMockForms.filter(form=>form.id.startsWith('ielts-')).map(original=>({
  ...original,
  id:original.id.replace('-02-','-03-'),
  title:original.title.replace('02 Lengkap','03 · Listening diperluas'),
  sections:original.sections.map(section=>section.name==='Listening'?{...section,audio:ielts03Listening.audio}:section)
}));
mockForms.push(...expandedIeltsForms,...fullMockForms);
export const mockForm=id=>mockForms.find(form=>form.id===id);
