const rows=text=>text.trim().split('\n').map(line=>line.split(' ~ '));
export const choice=(prompt,options,key,evidence)=>({prompt,options:options.split('|'),key,evidence});
export const block=(title,items,text='',audio)=>({title,items,text,audio});
export const choices=text=>rows(text).map(([prompt,options,key,evidence])=>choice(prompt,options,Number(key),evidence));
const message=(voice,line,pause)=>[voice,line,pause];

// Each row contains one original exchange, its unique question, key and explanation.
const conversations=rows(`
Is the garden tour still at two? ~ At three now. The guide has to meet a delivery first. ~ When will the tour start? ~ At one|At two|At three|At four ~ 2 ~ The guide says that three is the new start time.
Do we have enough paper for the handouts? ~ If we print on both sides, this last pack should be enough. ~ What does the second speaker suggest? ~ Use both sides of the paper|Buy thicker paper|Print fewer handouts|Order another pack ~ 0 ~ Printing on both sides is the proposed way to make the remaining paper last.
Did Rosa take the evening shift? ~ She was going to, but her supervisor asked her to come in tomorrow morning instead. ~ When will Rosa work? ~ This afternoon|This evening|Tomorrow evening|Tomorrow morning ~ 3 ~ The morning shift replaces the planned evening shift.
Would you like some help moving the shelves? ~ Could you hold the door open? I can do the rest. ~ What help is requested? ~ Assembling a shelf|Holding a door|Carrying books upstairs|Opening a box ~ 1 ~ The only help requested is holding the door.
Is there a seat next to Claire? ~ Only if you move her coat. She went to get coffee. ~ What is on the seat? ~ A bag|A coat|A coffee cup|A book ~ 1 ~ Claire left her coat on the seat.
Did you find your keys? ~ The clerk found them in the fitting room. I’m collecting them after work. ~ Where were the keys found? ~ At a desk at work|In a coffee shop|In a fitting room|In a car ~ 2 ~ The speaker identifies the fitting room as the place where the clerk found them.
The concert is sold out. ~ Is there a waiting list in case someone cancels? ~ What does the second speaker want to know? ~ Where the concert will take place|When the concert will end|Whether the price can be reduced|Whether a ticket might become available ~ 3 ~ A waiting list would make it possible to buy a returned ticket.
I’m taking this jacket back. ~ Be sure to bring the receipt. They asked for mine yesterday. ~ What advice is given? ~ Bring proof of purchase|Try a different branch|Return the jacket tomorrow|Take the original packaging ~ 0 ~ The receipt is the requested proof of purchase.
Have you booked a room for the interview? ~ I tried, but every private room is taken until four. ~ What problem does the speaker have? ~ The interview was cancelled.|There is no private room available earlier.|The reservation was made for the wrong building.|The speaker cannot stay past four. ~ 1 ~ Private rooms are already reserved up to four.
Could you email me the notes tonight? ~ I’d rather send them now, while I still have a connection. ~ Why does the speaker want to send the notes now? ~ The notes will be used in class immediately.|The notes have not been checked.|Internet access may be unavailable later.|The recipient will be travelling later. ~ 2 ~ Having a connection now is the reason for sending early.
Maya said the post office closes early today. ~ It’s still open for another fifteen minutes if we hurry. ~ What does the second speaker suggest doing? ~ Come back tomorrow|Use a different post office|Ask Maya to collect the parcel|Go to the post office immediately ~ 3 ~ Fifteen minutes remain, so going now is sensible.
Did you try the soup? ~ I would have, but it had already run out when I arrived. ~ What does the speaker mean? ~ There was no soup left.|The soup was too cold.|The soup was delivered late.|The speaker chose another soup. ~ 0 ~ “It had already run out” means no soup remained.
Can we start the call without Omar? ~ Give him two minutes. His train has just reached the station. ~ What does the speaker suggest? ~ Cancelling the call|Waiting briefly|Calling from the station|Starting without Omar ~ 1 ~ “Give him two minutes” requests a short wait.
How was the bus ride? ~ We went the long way around because the tunnel was closed. ~ What caused the longer journey? ~ A late bus driver|A crowded station|A closed tunnel|A missed stop ~ 2 ~ The closed tunnel forced the bus onto another route.
Did you get a chance to finish the slides? ~ All but the last one. I’m still waiting for the figures. ~ What remains to be done? ~ Choosing a title|Sending all the slides|Checking the first slide|Finishing the last slide ~ 3 ~ “All but the last one” singles out the slide still needing the figures.
The light by the stairs is out again. ~ The maintenance team knows. They’re bringing a replacement bulb. ~ What action is planned? ~ Replacing the bulb|Painting the stairs|Installing a new switch|Moving to another stairway ~ 0 ~ The team is bringing a replacement bulb.
Is there anything else on the shopping list? ~ Just bananas. I got the oats on my way home. ~ What still needs to be bought? ~ Oats|Milk|Bananas|Bread ~ 2 ~ The oats have been bought, leaving only bananas.
Why didn’t you cycle here? ~ I left my helmet at the sports centre. ~ What prevented the speaker from cycling? ~ A damaged bicycle|A forgotten helmet|Bad weather|A closed cycle path ~ 1 ~ The helmet was left at the sports centre.
Will you come to the film on Saturday? ~ I’m working then, but I can make the same screening on Sunday. ~ Which screening can the speaker attend? ~ Friday afternoon|Saturday afternoon|Saturday evening|Sunday ~ 3 ~ The speaker offers Sunday because of work on Saturday.
How many labels did you print? ~ Twenty, but two came out blank. ~ How many usable labels were printed? ~ Eighteen|Nineteen|Twenty|Twenty-two ~ 0 ~ Subtract two blank labels from twenty printed labels.
I thought Lee was going to drive us. ~ His car is being serviced, so we’re taking the tram. ~ How will they travel? ~ By car|By tram|By train|On foot ~ 1 ~ The tram replaces the car while it is being serviced.
Would you turn the radio down? ~ Of course. I didn’t realise you were on the phone. ~ Why was the request made? ~ The radio was broken.|The speaker wanted the news.|A phone conversation was in progress.|An alarm had sounded. ~ 2 ~ The reply connects the volume request to the phone call.
Did the bakery deliver the bread? ~ Not yet. They said it’ll be here before the meeting starts. ~ What does the reply imply? ~ The bakery cancelled the order.|The meeting has already finished.|The order was for after lunch.|Delivery is expected before the meeting. ~ 3 ~ The reply specifies delivery before the meeting starts.
I’m not sure the file I sent is the latest one. ~ It ends in “draft two”. Yesterday we agreed to use “draft three”. ~ What should the first speaker do? ~ Send draft three|Print draft two|Rename the meeting|Make a second copy of draft two ~ 0 ~ The sent file is draft two, while draft three is the version agreed on.
Did you remember to lock the back door? ~ I checked it before turning off the hall light. ~ What does the reply indicate? ~ The hall light is still on.|The back door was checked.|The speaker used the front door instead.|The key is missing. ~ 1 ~ The pronoun “it” refers to the back door being checked.
Is the hike suitable for beginners? ~ The first mile is level, but the last climb is quite steep. ~ Which part is likely to be difficult? ~ Crossing the first bridge|Finding the trail entrance|Climbing near the end|Walking the first mile ~ 2 ~ The last climb is described as steep.
`);

function dialogue(rows){
  return rows.flatMap(([a,b,q])=>[message('us',a),message('uk',b),message('us',q,12)]);
}
function listeningGroup(title,text,questions){
  const items=choices(questions);
  return {
    title,items,
    track:[...text.map(([voice,line])=>message(voice,line)),...items.map(item=>message('us',item.prompt,12))]
  };
}
const desk=listeningGroup('Part B · Course registration',[
  ['us','I registered for the Thursday afternoon ceramics class, but my timetable changed. Can I move to a different group?'],
  ['uk','Wednesday’s group is full. The Monday evening group has two spaces. It uses the same room near the east entrance.'],
  ['us','Monday works. Do I have to pay again?'],
  ['uk','No. Bring your original receipt to the first session. The tutor has aprons, but bring a small towel.'],
  ['us','Great. I’ll change the date in my calendar now.']
],`
Why does the learner ask about another group? ~ Their timetable has changed.|They dislike the tutor.|The room is too far away.|They lost their receipt. ~ 0 ~ They explicitly say their timetable changed.
Which group can the learner join? ~ Wednesday morning|Wednesday afternoon|Thursday evening|Monday evening ~ 3 ~ Monday evening is the only stated alternative with spaces.
Which item should the learner supply? ~ An apron|A towel|A set of brushes|A room key ~ 1 ~ The tutor has aprons, but the learner is asked to bring a small towel.
`);
const shuttle=listeningGroup('Part B · Campus shuttle',[
  ['uk','I need to carry a box of posters to the south campus around noon. Is there still a shuttle from the library?'],
  ['us','From the student centre this week. The library stop is closed while they fix the road. There’s one at eleven forty and another at twelve ten.'],
  ['uk','The posters won’t be ready until twelve, and the exhibition opens at one.'],
  ['us','Take the twelve ten. It runs directly to the south campus. Keep the box with you because the outside storage compartment is full of sports equipment.'],
  ['uk','Good. I can ask the students at the exhibition to meet me at the south gate.']
],`
Why has the pick-up point moved? ~ The library has shorter hours.|The driver changed routes permanently.|The road is being repaired.|The exhibition is in a new place. ~ 2 ~ The library stop is closed while the road is repaired.
Where should the passenger board? ~ At the student centre|At the library|At the south gate|At the sports hall ~ 0 ~ The temporary origin stop is the student centre.
Which departure fits the passenger’s schedule? ~ Eleven forty|Twelve ten|One o’clock|Twelve thirty ~ 1 ~ The posters are ready at noon and the next stated shuttle is at twelve ten.
What should the passenger do with the box? ~ Ask the driver to deliver it later.|Leave it with the sports team.|Put it in the exterior compartment.|Keep it nearby in the vehicle. ~ 3 ~ They are told to keep the box with them because the exterior compartment is full.
`);
const fabrics=listeningGroup('Part C · A textile collection',[
  ['uk','This workshop is about preparing delicate textiles for long-term storage. Our damaged fabric samples are from ordinary household items, not from the museum’s main collection. Start by checking that the storage surface is clean and dry. If a fabric has a weak fold, add uncoloured tissue to spread the load around the bend. Do not pull on a loose thread. Instead, take a photograph showing where it is and send the collection team a note. Finally, use a pencil to write the box number on the label. Ink can transfer if the label gets wet.']
],`
Why does the instructor suggest using tissue? ~ To record the colour|To spread pressure around a fold|To make the box lighter|To remove dirt from the surface ~ 1 ~ Tissue supports a weak fold by spreading the load.
What should a participant do about a loose thread? ~ Cut it away.|Tie it to the nearby fabric.|Repair it with coloured tissue.|Photograph its location. ~ 3 ~ The instruction is to take a photograph and inform the collection team.
Why does the instructor recommend pencil? ~ Ink can transfer when wet.|Ink labels cost more.|Pencil marks are readable from farther away.|Pencils show the box’s age more accurately. ~ 0 ~ The explanation given is that wet ink can transfer.
`);
const emissions=listeningGroup('Part C · A traffic survey',[
  ['us','The town would like to know whether the timed loading zone reduced idling outside the market. We chose four short observation periods: two early and two late on the same weekday. At each period, assistants counted stopping vehicles and noted whether the engine stayed on for more than a minute. We had planned to compare the results with another weekday in the following month, but a temporary bus diversion made that day unrepresentative. We will return once the normal routes are restored. Keep the original records, including disputed counts. Perhaps two observers used different definitions of a stop, and we can look at their notes later.']
],`
What is the purpose of the survey? ~ To measure how many market stalls sell the same goods|To identify the busiest bus route|To learn whether a new rule reduced engine idling|To estimate the cost of building a market ~ 2 ~ The introductory sentence names the effect of the timed loading zone on idling.
What did assistants record after counting a stopping vehicle? ~ Its passenger capacity|Whether the engine stayed on for longer than a minute|Whether it entered the main road|Its registration number ~ 1 ~ The engine-on threshold was one minute.
Why was the planned comparison postponed? ~ The assistants had lost their original records.|The market was closed overnight.|The mayor postponed the change to the loading zone.|A temporary bus diversion affected ordinary traffic. ~ 3 ~ The diversion made the comparison day unrepresentative.
Why should disputed counts be retained? ~ Notes may explain why observers disagreed.|They can substitute for a missing shift.|They show how much fuel was saved.|Disputed counts are always higher. ~ 0 ~ The possibility of different definitions of a stop makes the notes valuable.
`);

export function fullItpListening(pilot,scripts){
  const [a,b,c]=pilot;
  const extra=[desk,shuttle,fabrics,emissions];
  const tracks={
    'itp02-full-a':[
      message('us','Part A. Choose the best answer after each short conversation. The conversations and questions are played once.'),
      ...scripts[a.audio],...dialogue(conversations)
    ],
    'itp02-full-b':[
      message('us','Part B. Listen to each longer conversation and answer the questions that follow.'),
      ...scripts[b.audio],...extra.slice(0,2).flatMap(group=>group.track)
    ],
    'itp02-full-c':[
      message('us','Part C. Listen to each talk and answer the questions that follow.'),
      ...scripts[c.audio],...extra.slice(2).flatMap(group=>group.track)
    ]
  };
  const sections=[
    block(a.title,[...a.items,...conversations.map(([, ,q,options,key,evidence])=>choice(q,options,Number(key),evidence))],'','itp02-full-a'),
    block(b.title,[...b.items,...desk.items,...shuttle.items],'','itp02-full-b'),
    block(c.title,[...c.items,...fabrics.items,...emissions.items],'','itp02-full-c')
  ];
  return {tracks,sections};
}
const structureExtra=choices(`
If the lift is still out of order, visitors ____ to use the east stairway. ~ will have|had|having|which have ~ 0 ~ The open first conditional uses present tense in the if-clause and a future form in the main clause.
The workshops ____ on weekdays are included in the membership fee. ~ offering|are offered|offered|which offering ~ 2 ~ The passive reduced relative clause “offered on weekdays” modifies “workshops”.
The desk had closed ____ we arrived, so we collected the badge the next morning. ~ otherwise|by the time|even if|wherever ~ 1 ~ “By the time” connects the earlier closing with the later arrival.
The curator spoke slowly enough for the audio recorder ____ every word clearly. ~ capture|capturing|captures|to capture ~ 3 ~ The pattern “enough for X to do Y” requires the to-infinitive.
No records ____ after the first flood have been located. ~ kept|were keeping|were kept|keeping ~ 0 ~ “Kept after the first flood” is a reduced passive relative clause. The main verb is “have been located”.
The seedlings will be moved indoors ____ the night temperature falls below five degrees. ~ whether because|unless that|if|due to ~ 2 ~ “If” introduces the finite condition for moving the plants.
____ complete the survey by Friday would help us schedule next week’s workshop. ~ You can|If you|Would you|For you to ~ 3 ~ The whole infinitival phrase can be the grammatical subject of “would help”.
`);
const expressionExtra=choices(`
The tools [A kept] in the top drawer [B belongs] to the [C evening] instructor, [D according to] the label. ~ A|B|C|D ~ 1 ~ The subject is plural “tools”; the finite verb should be “belong”.
The clerk [A offered] to [B lend] us [C an] useful guide [D during] our visit. ~ A|B|C|D ~ 2 ~ “Useful” begins with the consonant sound /j/, so the article is “a”.
The workers [A checked] the door [B every hour] to ensure that [C it] was [D safety] to use. ~ A|B|C|D ~ 3 ~ After “was”, use the adjective “safe” to describe the door.
[A Each] volunteer [B were] asked to [C sign] the list before [D entering]. ~ A|B|C|D ~ 1 ~ “Each volunteer” is singular and takes “was”.
The [A lecturer] asked [B where did the samples come] [C from] [D originally]. ~ A|B|C|D ~ 1 ~ An embedded question uses statement order: “where the samples came from”.
The manufacturer [A used] a [B lighter] metal [C in order to] [D reduced] the weight of the frame. ~ A|B|C|D ~ 3 ~ “In order to” is followed by the base verb “reduce”.
[A Nobody] knew [B whether] the missing boxes [C had been send] to the [D other] campus. ~ A|B|C|D ~ 2 ~ The past participle for the passive perfect is “sent”.
The windows [A were] cleaned [B yesterday] and [C will paint] [D next week]. ~ A|B|C|D ~ 2 ~ The windows receive the action, so “will be painted” is needed.
The lanterns were [A much] [B bright] than we [C expected] in [D such] a large room. ~ A|B|C|D ~ 1 ~ Use the comparative “brighter” before “than”.
[A Because] heavy rain, the match [B scheduled] for Saturday [C has been] [D postponed]. ~ A|B|C|D ~ 0 ~ A noun phrase follows “because of”, while “because” alone introduces a clause.
The guide [A advised] visitors to [B bring] a coat and [C wearing] [D sturdy shoes]. ~ A|B|C|D ~ 2 ~ Parallel coordination after “to bring” takes the base verb “wear”.
The [A equipment] [B are checked] before [C any] of it leaves the [D laboratory]. ~ A|B|C|D ~ 1 ~ Singular uncountable “equipment” takes “is checked”.
The [A caretaker] left [B a notice] beside the door to [C remind] people [D switching] off the lights. ~ A|B|C|D ~ 3 ~ “Remind people to switch off” describes a reminder to perform the action.
We [A bought] the tickets [B online] after [C compare] [D the prices] in the brochure. ~ A|B|C|D ~ 2 ~ Use the -ing form “comparing” after “after” in this reduced construction.
[A Although] the hall was [B nearly full], [C but] we [D found] two empty seats. ~ A|B|C|D ~ 2 ~ The subordinate marker “although” already signals contrast. The main clause does not need “but”.
The [A number] of reports [B increased] [C steady] during the [D first month]. ~ A|B|C|D ~ 2 ~ The adverb “steadily” describes the manner in which the number increased.
The [A exhibition] contains [B several] old [C map] showing the village [D before] the railway opened. ~ A|B|C|D ~ 2 ~ The count noun after “several” must be plural, “maps”.
`);

export function fullItpStructure(structure,expression){
  return [
    {...structure,items:[...structure.items,...structureExtra]},
    {...expression,items:[...expression.items,...expressionExtra]}
  ];
}

const roof=block('The first year of a school roof garden',choices(`
What problem first prompted the school to change its plans? ~ Water fell into classrooms during every storm.|The roof could not safely hold a continuous layer of wet soil.|The gardening club could not meet after school.|Teachers objected to a garden on the lowest building. ~ 1 ~ Paragraph 1 says saturated soil exceeded the engineer’s safe limit.
Why were the containers placed above the support beams? ~ They were easier for students to see from outside.|They received more sunlight there.|The loading arrangement put the weight over the roof’s strongest points.|The gutters were directly underneath them. ~ 2 ~ Paragraph 1 identifies beams as strong points for the load.
What does “saturated” in paragraph 1 mean? ~ Filled with moisture|Compressed into a solid block|Too hot for seedlings|Partly sheltered from rain ~ 0 ~ The estimate concerned soil after absorbing substantial rain.
What difference did the students notice between the west and sheltered groups? ~ The sheltered plants lost their labels.|The west containers began emptying less water.|The sheltered containers required stronger supports.|The west containers needed water more often. ~ 3 ~ Paragraph 2 describes faster drying on the west edge.
Why did the students add a wind screen? ~ To hide the garden from the street|To reduce the drying effect of wind|To catch rain for the classroom|To discourage birds from nesting ~ 1 ~ Paragraph 2 attributes rapid drying to exposure and identifies the screen as the response.
What was deliberately left unchanged during the comparison? ~ The amount of water delivered by rain|The exposed site of every container|The kind of plants in both groups|The date when records were started the following year ~ 2 ~ Paragraph 2 explains that using the same plants reduced one source of variation.
What did the students learn from weighing a container? ~ How much its water content could change|The height of the roof beams|Which insects visited the garden|When the engineer first inspected the roof ~ 0 ~ Paragraph 3 contrasts the mass after dry and wet conditions.
Why are the temperature findings tentative? ~ Measurements were taken only during one storm.|The temperature sensor broke in July.|The west and east containers had different soil types.|The garden covered only part of one roof and comparison was limited. ~ 3 ~ Paragraph 4 explicitly limits the observations to one roof and part of that roof.
What does “they” refer to in the last sentence? ~ Similar roofs|Classes held outdoors|The group of students|The plants on the west edge ~ 2 ~ The students are the ones who plan and can collect measurements.
What is the main purpose of the passage? ~ To give instructions for lifting heavy containers|To describe a garden redesign and what students learned by measuring it|To argue that every school should grow vegetables|To compare two commercial roof gardens ~ 1 ~ The passage follows the safe redesign, exposed containers, measurements, and limits of the findings.
`),`[1] The gardening club at a city school wanted to cover part of a low roof with herbs. Its first plan called for a continuous layer of soil. An engineer warned that the proposal used the weight of dry material, although after a storm the saturated soil would exceed the roof’s safe limit. The club changed its design to separate shallow containers. It set them above support beams rather than distributing them equally across the roof.

[2] The students put identical herbs and matching soil in containers on opposite sides. The pots along the west edge needed watering sooner, even when rainfall had been uniform. That part of the roof was more exposed to wind. The students added a light screen and compared how long the two groups took to dry. Keeping the same types of herbs in the two groups helped them explore the effect of the change in exposure.

[3] To see how much water one container could hold, the group weighed it on a dry morning and again after rain. The difference was larger than they had expected. They decided that drawings for a future roof garden ought to show both dry and wet weights, including the weight of trays and any water stored beneath the soil.

[4] Surface temperature fell on several hot afternoons next to the containers. The students wrote that their measurements covered only part of one roof and offered a limited comparison. A larger follow-up could compare similar roofs with and without vegetation. Next year they intend to place instruments on a nearby school building as well.`);

const clock=block('Resetting a town clock',choices(`
Why did the council decide to repair the clock? ~ The museum wanted to move it.|Its public time display was becoming unreliable.|The bell disturbed a residential area.|The original town hall was being demolished. ~ 1 ~ Paragraph 1 explains that the clock lost time and complaints followed.
Why was replacing the whole machine rejected? ~ The parts were all in good condition.|Replacing it would make the bell too loud.|The bell no longer worked.|The council wanted to preserve the original mechanism. ~ 3 ~ Paragraph 1 states that keeping the mechanism was a conservation priority.
What did the small paper tell the technicians? ~ How a previous change had been made|The price of a new clock|Which bell should ring at noon|When the council bought the tower ~ 0 ~ Paragraph 2 says the note described how a previous caretaker moved a bracket.
What does “intermittent” in paragraph 2 most nearly mean? ~ Extremely rapid|Related to temperature|Occurring at intervals|Completely silent ~ 2 ~ The rub appeared only at particular positions in the daily cycle.
What changed after the technicians adjusted the bracket? ~ The pendulum became shorter.|The driving wheel stopped rubbing against the wall of its case.|The bell sounded twice instead of once.|The hands were taken off the display. ~ 1 ~ The bracket movement increased clearance for the wheel.
Why did workers log readings for a month? ~ To estimate the age of the building|To find a better position for the clock face|To count how often the bell rang|To distinguish a dependable improvement from a single successful day ~ 3 ~ Paragraph 3 describes monitoring beyond the immediate adjustment.
What happened during unusually cold weather? ~ A slight time difference remained.|The tower was shut to the public.|The clock stopped completely.|The bracket moved back to its old position. ~ 0 ~ Tests showed a small remaining loss on colder days.
Which explanation is being considered for the remaining difference? ~ Too many hours of direct sunlight|A loose label on the cabinet|Temperature effects on the pendulum or its lubricant|Electrical interruptions in the market ~ 2 ~ Paragraph 3 gives these two plausible causes.
Which statement about the museum folder is supported? ~ It was hidden behind the clock before the repair.|It holds records that may help later researchers.|It contains the original contract for the tower.|It describes clocks from several towns. ~ 1 ~ Paragraph 4 says the folder preserves the new measurements, note and photographs for future work.
What is the passage mainly about? ~ The economics of building a clock tower|Reasons to remove a large town clock|Methods of comparing the sound of bells|Conserving an old clock while improving and documenting its performance ~ 3 ~ The account describes diagnosis, a small intervention and monitoring that preserves the historic mechanism.
`),`[1] The clock above the market gradually began to lose time. Stallholders complained because some visitors still used its face to judge when the market closed. Installing a modern movement would have been simple, but the council wanted to keep the original gears and pendulum. It asked two technicians with conservation experience to investigate.

[2] The driving wheel rubbed against its case at some points in the daily cycle, creating intermittent resistance. A folded piece of paper inside the cabinet described how a former caretaker had moved a bracket during an earlier repair. After checking this change against the existing fittings, the technicians shifted the bracket slightly without drilling holes. This gave the wheel more clearance. Tests showed that it no longer touched the case.

[3] The technicians wrote down the displayed time every evening for a month, comparing it with a reference clock. The regular checks mattered because the first day’s improvement would not by itself show that the repair had lasted. Accuracy improved on most days. A small loss remained during unusually cold spells, possibly because of temperature effects on the pendulum or the oil in the mechanism. Further measurements were planned for winter.

[4] The local museum stored a copy of the measurements in a folder together with a scan of the old note and photographs taken during the work. Future technicians will be able to see not only where the bracket ended up, but also why the change was made and what problem remained.`);

const seeds=block('A seed exchange changes its labels',choices(`
Why did gardeners bring the same variety under different names? ~ Meetings were held in different locations.|Names used by families could differ.|Seeds were deliberately mixed after every meeting.|People copied the printed list incorrectly. ~ 1 ~ Paragraph 1 attributes the differing names to family usage.
How did the committee first try to simplify the record? ~ By grouping packets based on their labels|By destroying old seed packets|By planting everything in one garden|By selling all partly empty packets ~ 0 ~ The committee matched packets with the same name.
Why was grouping by name alone insufficient? ~ The packages did not carry planting dates.|The seed catalogue used a different language.|A single name could refer to different plants.|The committee could not write on paper packets. ~ 2 ~ The two “early yellow” bean lines behave differently.
What does “consistent” in paragraph 2 most nearly mean? ~ More expensive than usual|Connected to a different catalogue|Difficult to read|Written in a uniform way ~ 3 ~ A consistent label format does not guarantee that the seeds match.
What was the first reason for assigning packet numbers? ~ To link a packet to a record even if its name changed|To indicate the crop’s expected height|To price each packet by weight|To rank gardeners by years of membership ~ 0 ~ Paragraph 3 explains that stable numbers survive changes in identification.
What additional information did the new records include? ~ Each gardener’s private address|Predictions for next season’s rain|Pod shape and the observed ripening season|The exact seed count sold nationally ~ 2 ~ Paragraph 3 lists shape and time of ripening as descriptors.
How does the new process handle a seed with uncertain identity? ~ It blocks everyone from seeing the record.|It keeps the uncertainty visible and correctable.|It lists it as a known variety.|It combines the sample with every similar packet. ~ 1 ~ The label can be revised later, and provisional names are marked.
Why are the two trial gardens in different places? ~ To test performance under distinct conditions|To compare the cost of rent|To avoid growing the same vegetables twice|To identify which gardener brought the original seeds ~ 0 ~ The sites make it possible to observe plants under more than one set of growing conditions.
What does the passage suggest about labels? ~ A printed label settles questions of seed identity.|Names should be discarded once a number is assigned.|The most popular name should always replace alternatives.|Useful labels preserve reported names and allow new evidence. ~ 3 ~ The archive keeps reported names alongside descriptors, numbers and provisional status.
What is the main topic of the passage? ~ Creating a national standard for seed prices|Using a better record system to deal with uncertain identities in a seed exchange|Showing why newer plants grow more quickly|Finding relatives by reading old gardening books ~ 1 ~ The sequence focuses on the group’s difficulty identifying seed lines and its improved process.
`),`[1] At the first seed exchange in a small coastal town, several gardeners offered packets that seemed to contain the same variety. Families used their own names for plants, however, so the committee found it difficult to compare offers. It began by grouping packets with identical labels. This made the inventory shorter, but it did not resolve every ambiguity.

[2] Two gardeners, for example, brought beans labelled “early yellow”. One plant grew close to the ground and produced flat pods. The other climbed and had round pods. They both matured early, but the group had no good reason to treat the plants as one variety. Consistent wording on packets had hidden a difference instead of removing it.

[3] The committee introduced a stable number for each received packet. A number connected the packet to a record even if its label changed. The record included the name reported by the gardener along with descriptions of pod shape and observed ripening season. When there was insufficient evidence for an identification, the group marked the proposed name as provisional rather than silently merging records.

[4] Volunteers now plant a small sample at two gardens, one on an exposed hillside and another in a sheltered yard. Observing each sample under different conditions helps clarify whether an apparent difference is stable or caused by the site. Old names are retained as part of the record. Gardeners who know a family name can still find it, while the committee can add evidence over time.`);

const shade=block('Planning shade for a tram stop',choices(`
What caused people to stand in the road? ~ The stop’s timetable was printed on the opposite side.|They were trying to wait in shade.|They were waiting for a bus going the other way.|The shelter had no seating at all. ~ 1 ~ Paragraph 1 describes people stepping into the road to use building shade.
Why did a drawing with a full roof cause concern? ~ It drew the line too close to the tracks.|The chosen material was only sold overseas.|It would block several customers’ view of arriving trams.|It would put the shade on a different street. ~ 2 ~ Paragraph 1 says the large roof needed a screen that reduced the view of arriving vehicles.
What did the planners use to locate the shade? ~ Measurements of the shade boundary at regular times|Surveys of ticket prices|Reports about delays on other tram routes|A street map drawn before the stop existed ~ 0 ~ Paragraph 2 explains their repeated observation of the shade edge.
What does “oblique” in paragraph 2 most nearly mean? ~ Completely shaded|Producing no heat|Temporarily blocked by a cloud|Arriving from a slanting direction ~ 3 ~ The weather statement contrasts a high sun with sunlight crossing the side of the canopy.
Why did the team use adjustable side panels in its trial? ~ To paint them in different colours every day|To test how much low-angle sunlight they could block without hiding trams|To give the tram driver a new signal|To protect the roof from snow falling from above ~ 1 ~ Paragraphs 2–3 link the low sun and the need to preserve sight lines.
What else did the trial consider besides shade? ~ The height of nearby buildings|The cost of moving a vehicle depot|Whether there was enough clear width for wheelchair users|The tram drivers’ shift length ~ 2 ~ Paragraph 3 says the trial left wheelchair clearance and checked passage space.
How did the observation method incorporate passenger behaviour? ~ It recorded where people actually waited.|It required every passenger to use assigned seats.|It counted how many tickets people bought for a month.|It asked people to estimate the surface temperature. ~ 0 ~ Observers recorded positions and did not assume all passengers used the shelter.
Why was the trial not used to choose a final shelter? ~ The site had no sunny days.|The trams stopped running permanently.|Most passengers refused to try new panels.|The trial covered only one season and a short period. ~ 3 ~ Paragraph 4 explicitly limits the trial and plans a follow-up.
What does “it” refer to in the last sentence? ~ The shelter design|The shorter winter follow-up study|The line of approaching trams|The name of the stop ~ 0 ~ “It” is the design under review, which could be adapted to another location.
What is the main purpose of the article? ~ To explain how planners tested a balance between shade, visibility and access|To promote a new tram fare|To describe the history of one tram route|To argue that full roofs are always ineffective ~ 0 ~ The passage follows competing requirements and the practical prototype tests.
`),`[1] On hot afternoons people waiting for a tram at a busy stop stood in the shade of a nearby building. Some stepped off the platform into the road to do so. The original shelter had a narrow roof and almost no shade in late afternoon. A proposal for a wider roof also included a deep side screen. Several passengers pointed out that the screen would hide approaching trams from people who needed to stand back from the track.

[2] Before approving a permanent design, the team marked the boundary of the shade at half-hour intervals on several clear days. A roof stopped light from a high sun reasonably well. In the afternoon, however, the more oblique sunlight entered from the side. Blocking all light from the west with an opaque panel would have lowered visibility towards the next intersection.

[3] A temporary shelter used adjustable side panels. Observers recorded where passengers actually waited and whether they stepped from the platform. The trial also maintained clear turning and passing width for wheelchair users. Several settings blocked the afternoon rays while preserving part of the view. No single setting worked equally well in all weather, but the team could identify settings worth testing again.

[4] The trial lasted only two weeks during a hot spell. Planners wanted a shorter follow-up in winter and a review at the start of next summer before selecting a permanent design. If the design also worked under those conditions, it could be adapted to another site where shade and access were concerns.`);

const wetlandExtra=choices(`
What prompted the neighbours to suggest a redesign? ~ A new law on storm drains|A year of recorded complaints about the flooded path|The need to dig an entirely new station|A requirement to reduce water usage indoors ~ 1 ~ Paragraph 1 says the caretaker logged complaints for a year before the neighbours acted.
What difference did the gravel beds make? ~ They directed all roof water into one drain.|They redirected runoff across several inlets.|They prevented any water from reaching the pond.|They concentrated water along the boardwalk. ~ 1 ~ Paragraph 2 contrasts the old direct drain with the gravel beds distributing flow.
Which route was available for most of the renovation? ~ The main path|The boardwalk|The west tunnel|The high concrete wall ~ 0 ~ Paragraph 3 says residents could use the main path for most of the work.
How did volunteers monitor the pond? ~ They counted visitors each morning.|They measured the width of the new boardwalk.|They marked how high the water got after rain.|They compared the price of several drainage designs. ~ 2 ~ They recorded the height of the pond after rain once the route reopened.
What alternatives did the group choose to avoid using? ~ Higher pond walls|Shallow gravel beds|A short-term trough|Multiple inlets ~ 0 ~ Paragraph 2 says they chose a trough instead of raising the walls.
`);
export function fullItpReading(wetland){
  return [{...wetland,items:[...wetland.items,...wetlandExtra]},roof,clock,seeds,shade];
}
