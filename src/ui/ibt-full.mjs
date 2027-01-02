import {block,choices,choice} from './itp-full.mjs';
const rows=text=>text.trim().split('\n').map(line=>line.split(' ~ '));
const responses=rows(`
Would you like me to put these chairs away? ~ Yes, the storeroom is open.|No, it arrives by post.|I usually come in May.|The library opens at ten. ~ 0 ~ The reply accepts the offer and identifies where the chairs go.
Is Room Six free after lunch? ~ There are six of us.|I last ate at noon.|Not until three.|It is next to the staircase. ~ 2 ~ The reply gives the first time the room is available.
I can’t read the last line on this form. ~ The deadline was yesterday.|I’ll enlarge it on the screen.|The printer weighs a lot.|I bought it on the way home. ~ 1 ~ Increasing the size helps with a hard-to-read line.
Where did you leave the visitor badge? ~ I left before lunch.|It needs to be replaced on Monday.|It had not been printed yet.|On the desk by the lift. ~ 3 ~ The reply supplies a physical location.
Did she finish the work that was due today? ~ She sent it just before noon.|We’re going there next week.|It was on the second shelf.|We didn’t ask how long it was. ~ 0 ~ Sending the work indicates that she finished it.
Could I borrow your charger for an hour? ~ It arrived an hour ago.|Of course, but I’ll need it back at four.|We bought two desks last year.|I can’t read the label. ~ 1 ~ The response grants the loan and supplies a return time.
Why are the gates open so early? ~ They’re at the far end of the path.|The clock needs two batteries.|The market begins early on Fridays.|We used the other entrance. ~ 2 ~ Early opening is explained by the earlier market start.
Can you remind me to submit the form tomorrow? ~ It’s the short route.|They meant the second one.|The desk was painted blue.|Sure, I’ll send you a message in the morning. ~ 3 ~ The answer accepts the reminder request and proposes how to remind them.
I think this is your water bottle. ~ Thanks, I was wondering where it went.|I usually take the bus there.|Three days is enough.|The tap has been repaired. ~ 0 ~ The answer acknowledges the recovered item.
Are there any tickets left for tonight? ~ Tonight is convenient for me.|Only a few at the back.|The stage is made of wood.|Sales opened yesterday morning. ~ 1 ~ The answer confirms a few places are still available.
`);
const group=(title,script,text)=>({title,script,items:choices(text)});
const conversations=[
  group('Conversation · Library induction',[
    ['us','I missed the library induction because I had a class. Can I finish it online?'],
    ['uk','Yes, but to use the archive you also need to meet a librarian in person. The online induction covers loans and study rooms.'],
    ['us','I only need a study room. Can I reserve one as soon as I finish?'],
    ['uk','Yes. The confirmation page has the booking link. Save it in case you sign in on another device.']
  ],`
What is the student’s immediate goal? ~ To borrow archive material|To reserve a study room|To request an extension|To become a librarian ~ 1 ~ The student says the study rooms are the only immediate need.
What requires a meeting in person? ~ Student registration|Loaning a book from the main collection|Accessing the archive|Saving a confirmation page ~ 2 ~ The librarian distinguishes the archive from services covered online.
Where is the booking link? ~ On the confirmation page|On the archive door|By the lift|In the class handout ~ 0 ~ The librarian identifies the confirmation page.
`),
  group('Conversation · Sharing a print job',[
    ['uk','The design team’s printer is out of toner. Could your office print ten posters by Wednesday?'],
    ['us','We can print six on Tuesday. More paper arrives on Wednesday afternoon, so we could finish then if that’s early enough.'],
    ['uk','The display goes up on Thursday morning. Please print one copy first so I can confirm the colours.'],
    ['us','I’ll email a photo of that copy before I print the rest.']
  ],`
Why does the design team need help? ~ A poster file was deleted.|Its printer has no toner.|A delivery went to the wrong address.|The display date changed. ~ 1 ~ The printer has run out of toner.
Why will printing be split across two days? ~ The colours change with the weather.|The office has only one driver.|More paper arrives on Wednesday.|The display opens on Tuesday. ~ 2 ~ Six fit the current supply. More paper arrives on Wednesday.
What will the design team check? ~ The cost of delivery|The supplier’s name|The size of the display room|How the colours appear in print ~ 3 ~ One test poster lets the team check the colours before printing the batch.
`),
  group('Conversation · Equipment loan',[
    ['us','Could I borrow the field recorder overnight this weekend?'],
    ['uk','It must be back before noon on Saturday. There’s another booking in the afternoon. Collect it Friday from half past three.'],
    ['us','Does the kit include a cable for transferring files?'],
    ['uk','Yes. Put your files on your laptop before returning the kit. Staff clear the memory card after each loan.']
  ],`
When can the learner collect the recorder? ~ Friday afternoon|Saturday morning|Saturday afternoon|Sunday noon ~ 0 ~ Collection begins at half past three on Friday.
Why transfer the files early? ~ The cable only works on Friday.|The recorder loses power on Saturday.|Staff erase the card after each use.|The software only reads one file. ~ 2 ~ Staff clear the card after each loan.
`),
  group('Conversation · Moving a demonstration',[
    ['uk','We planned the repair demonstration outside, but it looks as if it’ll rain.'],
    ['us','The hall is in use until two. What about the covered walkway? There’s room for ten people.'],
    ['uk','We have sixteen registrations. Two sessions would work, if half the participants arrived later.'],
    ['us','I can send a choice of times and keep each group under ten.']
  ],`
Why might the event move? ~ Rain is forecast.|The instructor left early.|The hall was too noisy.|A supplier changed a delivery date. ~ 0 ~ Rain threatens the outdoor event.
What solution do they consider? ~ Move into the hall before two.|Keep one session for sixteen.|Ask participants to watch online.|Split people into two sessions. ~ 3 ~ Two smaller sessions fit the covered walkway.
`),
  group('Conversation · Choosing an archive image',[
    ['us','I found a photograph of the old ferry for the class display, but we can’t read the date on the back.'],
    ['uk','The newspaper scan of the same scene has a date. It might be the date it was printed, not when the picture was taken.'],
    ['us','We can use it if we call it the publication date. I’ll ask for the newspaper title.'],
    ['uk','Include the archive reference number so viewers can check the record.']
  ],`
What distinction does the second speaker make? ~ The ferry and dock have different names.|The publication date may differ from when the photograph was taken.|The picture predates all other photos.|An archive owns the newspaper but not the photograph. ~ 1 ~ The warning distinguishes the two dates.
What information will the first speaker ask the archive to provide? ~ The camera model|The ferry’s capacity|The title of the newspaper|The length of the display ~ 2 ~ The speaker plans to ask for the newspaper title.
Why include the archive reference number? ~ To let viewers locate the record|To show how many copies exist|To state the date of the display|To count people in the image ~ 0 ~ The reference lets viewers find the archive record.
`)
];
const announcements=[
  group('Announcement · Locker keys',[
    ['uk','Students who booked a sports locker can collect their keys at the gym register desk. We remain open until eight tonight, two hours later than usual. Bring your booking confirmation. A student card is unnecessary if another photo ID matches the name on your booking. Keys not collected this week will be left at reception next week.']
  ],`
Why is the register desk open late? ~ To give students time to collect keys|To hand out membership refunds|To reschedule lessons|To announce a tournament ~ 0 ~ The extension is announced for key collection.
What can substitute for a student card? ~ A teammate’s booking|A photo of the locker|Another photo ID matching the booking name|A printed schedule ~ 2 ~ The announcement permits other matching photo identification.
Where will uncollected keys be next week? ~ At the gym register desk|At reception|At lost property|With instructors ~ 1 ~ Keys still uncollected will be at reception.
`),
  group('Announcement · Reservoir path',[
    ['us','Avoid the gravel path to the reservoir on Thursday morning. A contractor will unload materials at the narrow corner. This should finish by noon. Until then follow the paved route from the east gate. It adds about six minutes for visitors. The road remains open to vehicles as usual.']
  ],`
Why will the gravel path close temporarily? ~ Rain washed away a bridge.|A contractor needs to unload material.|The reservoir is being drained.|A race will cross the path. ~ 1 ~ Materials are to be unloaded at the narrow corner.
What is true of the alternate route? ~ It begins at the west gate.|It is closed to cyclists.|It adds about six minutes.|It uses a closed road. ~ 2 ~ The announcement gives about six extra minutes.
`),
  group('Announcement · Skills exchange',[
    ['uk','The skills exchange opens at three on Friday in the west hall. If you booked a table, arrive half an hour early to check the layout. Other visitors can register at the door for sessions with room left. Leatherwork demonstrators must bring a cutting mat because we cannot supply some specialist tools.']
  ],`
Who should arrive at half past two? ~ All visitors|The reception managers|People with booked demonstration tables|Everyone wanting to buy tools ~ 2 ~ Table holders are asked to arrive half an hour before three.
What must leatherwork demonstrators bring? ~ A cutting mat|A certificate|Original receipts|A folding table ~ 0 ~ The announcement explicitly requests a cutting mat.
`)
];
const talks=[
  group('Academic talk · Water in sand and clay',[
    ['us','Water moves through spaces between grains. Pour equal volumes into containers of sand and clay. Coarse sand often drains faster. Fine clay drains more slowly, but it can also hold water between rainstorms. Good drainage and water storage are different goals. A follow-up might change the proportion of organic matter. Keep the container shape and hole size the same, so differences are easier to attribute to the mixture.']
  ],`
What contrast is central to the talk? ~ Water storage and drainage are distinct properties.|Roots never grow in coarse sand.|Containers should receive different amounts of water.|Fine sand always stores more water than clay. ~ 0 ~ The speaker contrasts fast drainage with water storage.
Why give the containers equal volumes of water? ~ To prevent absorption|To make the initial water supply comparable|To measure temperature changes|To identify soil colour ~ 1 ~ The starting water supply is held constant.
Which feature should remain fixed in the follow-up? ~ The proportion of organic matter|The colour of the grains|The source of rain at the site|The size of the drainage holes ~ 3 ~ The last sentence says to keep hole size unchanged.
`),
  group('Academic talk · Leaf surfaces',[
    ['uk','A drop of water on a leaf may spread into a film or stay rounded. This difference shows how the surface interacts with water. One photograph does not measure how quickly a plant loses water. Water loss also depends on pores and the air. Hold the camera at the same height for every photo. The viewing angle changes how round an object looks.']
  ],`
What feature does the demonstration compare? ~ Leaf growth speed|The behaviour of drops on different leaves|The number of pores on a stem|The weight of a leaf ~ 1 ~ The observable difference is rounded drops versus a film.
Why keep the camera height constant? ~ Changing the angle can alter how round a drop looks.|All leaves naturally grow at the same height.|Drops evaporate above the camera.|The camera provides water to the leaves. ~ 0 ~ Viewing angle may change the recorded outline even if the drop is unchanged.
`),
  group('Academic talk · Copies in archives',[
    ['us','A preserved master and an access copy play different roles. A large scan retains detail, while a smaller file is easier to browse over a slow connection. Editing a picture helps a visitor read a faint label, but the master lets future researchers evaluate the adjustment. Keeping only a small file saves space, yet missing detail can prevent later investigation.']
  ],`
Why create smaller access copies? ~ They are easier to browse over slow connections.|They keep more detail than masters.|They hide all file information.|They make all labels equally bright. ~ 0 ~ Smaller files help readers with slow connections.
What is one benefit of keeping the master? ~ Every visitor has to download it.|It identifies the historian without evidence.|Later researchers can evaluate changes made to the access copy.|It proves the original contains no errors. ~ 2 ~ The master preserves detail needed for evaluating an adjustment.
`)
];

export function fullIbtListening(pilot,original){
  const audio='ibt02-listening';
  const parts=[
    block('Listen and Choose a Response',[
      ...pilot.items.slice(0,4),
      ...responses.map(([,options,key,evidence])=>choice('Choose the best response to the recording.',options,Number(key),evidence))
    ]),
    block('Conversation · Ceramics booking',pilot.items.slice(4,6)),
    ...conversations.map(({title,items})=>block(title,items)),
    block('Announcement · Science building',pilot.items.slice(6,8)),
    ...announcements.map(({title,items})=>block(title,items)),
    block('Academic talk · Drainage demonstration',pilot.items.slice(8,10)),
    ...talks.map(({title,items})=>block(title,items))
  ];
  const after=group=>[...group.script,['us','Now answer the questions for this recording.',group.items.length*20]];
  const track=[
    ['us','Listen and choose a response for each short recording. You will hear each recording once.',8],
    ...original.slice(0,4).map(([voice,line])=>[voice,line,16]),
    ...responses.map(([line],i)=>[i%2?'uk':'us',line,16]),
    ['us','Now listen to conversations and answer the questions for each recording.',7],
    ...original.slice(4,8).map((row,i)=>i===3?[row[0],row[1],40]:row),
    ...conversations.flatMap(after),
    ['us','Now listen to announcements.',7],
    [original[8][0],original[8][1],40],
    ...announcements.flatMap(after),
    ['us','Now listen to academic talks.',7],
    [original[9][0],original[9][1],40],
    ...talks.flatMap(after)
  ];
  return {audio,track,parts};
}
const gap=(sentence,key,evidence)=>({prompt:sentence,key:[key],evidence});
const gaps=(title,text)=>block(title,rows(text).map(row=>gap(...row)),'Read the paragraph in order. Type only the missing letters.');

const wordBlocks=[
  gaps('Complete the Words · Bicycle repair',`
The repair workshop is run by volun_____ from the neighbourhood. ~ teers ~ “Volunteers” are helpers who choose to give their time.
They meet on Saturday to teach people to rep___ simple faults. ~ air ~ “Repair” means fix; it follows “to”.
All visitors must reg_____ before using a workbench. ~ ister ~ “Register” means sign up before using the facility.
An instructor demon_______ how to check each brake. ~ strates ~ Singular “instructor” takes “demonstrates”, meaning shows how.
The helpers encou____ learners to practise using spare wheels. ~ rage ~ “Encourage” fits the meaning of supporting practice.
All broken parts are sep______ from those that can be used again. ~ arated ~ “Separated from” means kept apart from.
At the end, the team coll____ data on the most frequent faults. ~ ects ~ “Collects data” is the expression for gathering information.
It then adju___ its sessions to cover problems that happen often. ~ sts ~ “Adjusts” means changes in response to the findings.
`),
  gaps('Complete the Words · Nighttime observations',`
During an evening study, learners obse___ which animals visit the pond. ~ rve ~ “Observe” means watch and record.
They can sit on a ben__ close to the water. ~ ch ~ “Bench” is a shared seat.
The supervisor asks each group to note the dur_____ of a visit. ~ ation ~ “Duration” means length of time.
Assistants use a small torch with a red fil___ to limit glare. ~ ter ~ “Filter” is the material through which light passes.
If a torch is too bright, it may dis____ the animals. ~ turb ~ “Disturb” is the base verb after “may” and means interrupt or bother.
Each team checks the weather cond______ before it leaves. ~ itions ~ “Weather conditions” describes current circumstances such as temperature or rain.
Groups sub___ their notes to the supervisor the following morning. ~ mit ~ “Submit” means hand in the notes.
The supervisor looks for patt____ that occur across several evenings. ~ erns ~ “Patterns” are repeated relationships seen across observations.
`)
];
const daily=[
  block('Read in Daily Life · Message from the training office',choices(`
What does the recipient need to do by Wednesday? ~ Collect a room key.|Check the revised time and respond if it conflicts with their schedule.|Attend the first workshop.|Print the class manual. ~ 1 ~ The email asks people to reply by Wednesday if the revised time does not work.
Where will the session take place? ~ In Room 4|In the practice lab|In the seminar room|In the main hall ~ 0 ~ The message keeps Room 4 despite the change in time.
Why will the office send a short guide the day before? ~ To replace the whole workshop|To ask learners to buy extra equipment|To prepare people for the hands-on tasks|To reimburse travel expenses ~ 2 ~ The email says the guide introduces skills that will be used in the workshop.
`),`Subject: Friday workshop time updated

The hands-on workshop will start at 2 pm on Friday instead of 1 pm. It will still be held in Room 4. Check the revised time and reply by Wednesday if you have a conflict. A day before the session, we will email you a short guide to skills you will practise. Please bring the guide on a phone or in print. Equipment will be supplied.`),
  block('Read in Daily Life · Collection receipt',choices(`
What must the customer show at collection? ~ A printed catalogue|An employee pass|A returned item|The collection code ~ 3 ~ The order receipt requests code M14C.
Where is the collection counter? ~ Opposite the post office|Next to the west doors|Outside the café|On the first floor ~ 1 ~ The receipt locates the collection counter next to the west doors.
What happens after Friday evening? ~ The shop may release uncollected items.|The collection counter moves upstairs.|The customer cannot update an address.|Extra items are added to the order. ~ 0 ~ The stated hold lasts through Friday evening.
`),`ORDER READY
Please show collection code M14C at the counter next to the west doors. Pick-up hours are 10 am to 5 pm. Your items will be held through Friday evening. After that, uncollected items may be released to other customers. To request an extension, use the order page before Friday.`),
  block('Read in Daily Life · Recreation centre schedule',choices(`
What is available to a visitor arriving at 9 am on Thursday? ~ A public swim|A beginner lesson|An open practice lane|A session for trained volunteers only ~ 2 ~ Thursday open practice runs from 8:30 to 9:30.
Which group needs a reservation? ~ Open-practice participants|Beginner-lesson participants|Public swimming visitors|People collecting a timetable ~ 1 ~ The schedule says reserve only for beginner lessons.
What is the purpose of the note about Thursday afternoon? ~ To warn of a closure earlier than usual|To announce a longer evening session|To explain a new entry fee|To advertise private coaching ~ 0 ~ The early closing at 4 pm is a change from the usual time.
`),`MONDAY — 8:30 public swim; 10:00 beginner lesson.
THURSDAY — 8:30–9:30 open practice; 11:00 public swim.
Reserve only for beginner lessons. Open practice and public swimming are allocated at the desk on arrival. On Thursday the centre closes at 4 pm, two hours earlier than usual.`)
];
const academic=[
  block('Read an Academic Passage · Patterns on shells',choices(`
What question led to the field survey? ~ Whether shell patterns might correspond to habitat conditions|Whether hatchlings could live without shells|How many seafood shops sold the same species|Why the animals always had the same number of stripes ~ 0 ~ Paragraph 1 compares early observations and asks whether colour patterns differ between habitats.
What did the team do to avoid confusing shade with lighting in photographs? ~ Used flash for sunlit areas only.|Moved all shells into deeper water.|Photographed a standard reference beside each sample.|Removed colour from the images. ~ 2 ~ Paragraph 2 explains that a reference card helped compensate for inconsistent light.
What difference did the initial counts identify? ~ More pale shells in the shaded pool|A higher share of dark stripes in the shaded pool|No dark stripes at either site|All dark shells on the slope ~ 1 ~ Paragraph 2 reports a larger proportion of dark stripes in the shaded pool.
Why could later sampling in different seasons change the conclusion? ~ The original measurements used several different cameras.|Shells could be found only beside one sign.|Existing museum labels were illegible.|The sampled populations might change with new generations and movement. ~ 3 ~ Paragraph 3 emphasises new recruits and movement between habitats.
What does “account for” in paragraph 3 mean? ~ Explain|Measure in kilometres|Publish|Move ~ 0 ~ The team is considering alternate explanations for the patterns.
Which change would most help establish whether the colour affects survival? ~ Buy a second camera.|Use only photographs from one shore.|Track the fate of light and dark individuals in comparable conditions.|Ask tourists to rank the colour patterns. ~ 2 ~ A survival study requires following individuals of both types under comparable conditions.
`),`[1] A survey of two pools on a coastal trail found striking differences in shell colour. One pool was shaded most of the day. The other was exposed by midday and received direct sun except on cloudy days. The surveyors asked whether the colour patterns corresponded to habitat conditions or whether the first inspection merely reflected chance.

[2] To limit the effect of inconsistent light on the photographs, they included a standard reference card in each shot. They also recorded the exact place and time of each sighting. Initial counts showed a greater proportion of dark stripes in the shaded pool. Many shells carried algae on their outer surfaces. The team assessed the stripes only in areas where the shell was visible.

[3] Counts from one summer could not explain why the distributions differed. Shells develop as animals grow, and recruits and movement between pools could account for some of the initial results. The team proposed repeated seasonal sampling. A separate study would track whether light and dark individuals differed in survival when exposed to comparable conditions.`),
  block('Read an Academic Passage · Seeing changes in a riverbank',choices(`
Why was comparing the two oldest images difficult? ~ Different river sections were photographed.|The survey dates had been removed.|The photos were taken from different positions.|The camera malfunctioned in winter. ~ 2 ~ Paragraph 1 identifies the difference in camera position.
How did the team align later photographs? ~ By treating the water line as fixed|By locating permanently visible landmarks|By cropping out all surrounding features|By printing every picture at the same size ~ 1 ~ Paragraph 2 explains using the bridge pier and stone wall as fixed references.
What does “permanent” in paragraph 2 most nearly mean? ~ Expected to remain in place|Hidden below the surface|Made from imported material|Visible only in winter ~ 0 ~ The wall and bridge pier are stationary across survey images.
What evidence showed that one mapped change was caused by water level? ~ The same shrubs had died on both dates.|The boundary became more visible after a new camera was used.|The shape was unchanged after a large flood.|The boundary shifted back once the river rose. ~ 3 ~ Paragraph 3 says the line disappeared as water returned, supporting a water-level effect.
What new information did the narrow elevation profiles add? ~ The depth of soil below the bridge|The dates when the river flooded|A series of measurements of the ground height|The quantity of fish caught there ~ 2 ~ The profiles measure ground elevation along a set route.
Which statement is supported by the text? ~ Photos can help locate a change, but alone may not establish its cause.|A falling water line proves long-term erosion.|Natural features are better reference points than any fixed structure.|Two aligned images always answer every question about a bank. ~ 0 ~ Paragraphs 3–4 warn that visual change does not necessarily establish lasting change or its cause.
Which paragraph explains how the team distinguished bank movement from a temporary change in water level? ~ Paragraph 1|Paragraph 2|Paragraph 3|Paragraph 4 ~ 2 ~ Paragraph 3 describes a boundary that shifted back as the water rose.
`),`[1] A river partnership inherited a collection of digital photographs alongside the river. The two earliest photographs seemed to show that the bank had moved downstream. They were difficult to compare because one camera was close to the road and one had been positioned on a low path. Looking at the edges of the frames made the difference appear larger than it was.

[2] For later surveys the partnership included a bridge pier and the corner of a permanent stone wall as reference points. A fixed landmark lets a team use any difference in the image to check the camera position before drawing conclusions about the bank itself. Staff also noted standing water and cloud.

[3] A clear boundary shown in one image appeared farther out than usual. It shifted back after water levels rose again the next week. The group decided that the apparent change probably showed uncovered sediment rather than a lasting movement of the bank. They later measured narrow elevation profiles, recording the ground height along set routes from land to the water.

[4] Each method contributed something different. The photographs made it easy to identify where a change should be investigated. The elevations made it easier to estimate its size and direction. Taken together, the evidence was better than a visual impression. Assigning a cause still required other records, including rainfall and any construction along the bank.`)
];
export function fullIbtReading(complete,dailyReading,academicPassage){
  return [complete,...wordBlocks,dailyReading,...daily,academicPassage,...academic];
}
