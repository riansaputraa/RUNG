import {listeningContext} from './ielts-listening-context.mjs';
import {block,choice,choices} from './itp-full.mjs';

const short=(prompt,key,evidence)=>({prompt,key:key.split('|'),evidence});
const tfng=(prompt,key,evidence)=>choice(prompt,'True|False|Not Given',key,evidence);
const listeningSupport=[
  {
    script:[
      ['uk','After the first check the repairer will write an estimate. We send it by email by the end of the following day. If you want the repair, accept it online within a week. We can keep the radio for up to two weeks after that.'],
      ['us','What happens if I choose not to go ahead?'],
      ['uk','Collect the radio from the same desk. The initial check costs twelve pounds either way. Please give the repairer the model number. On older radios it is usually printed on the bottom.'],
      ['us','All right. Is there anyone I should ask for?'],
      ['uk','Ask for Nadia if you arrive before midday.']
    ],
    items:[
      short('How is the estimate sent?','email|e-mail','The desk says it sends the estimate by email.'),
      short('How long does the caller have to accept the estimate?','one week|1 week|a week|seven days|7 days','“Accept it online within a week.”'),
      short('Price of the initial check in pounds','12|twelve','The initial check costs twelve pounds regardless of whether the repair proceeds.'),
      short('Where is the model number usually printed on older radios?','bottom|on the bottom|the bottom','The desk clerk says it is usually printed on the bottom.'),
      short('Who should the caller ask for before midday?','Nadia','Nadia is the person assigned before midday.')
    ]
  },
  {
    script:[
      ['uk','A few practical details before we start. Drinking water is available at the picnic shelter, so refill bottles there. Our Saturday group is working near the young pear trees. Please leave the red markers where they are. They show where the new irrigation line will be installed. We usually put damaged apples in a separate blue basket and take them to the compost bay behind the shed. If you want to come back as a volunteer, scan the noticeboard code to book the next induction. The next session is on the eighteenth of October.']
    ],
    items:[
      short('Where can visitors refill bottles?','picnic shelter|the picnic shelter','The speaker identifies the picnic shelter as the refill point.'),
      short('Which trees are being worked on by the Saturday group?','pear trees|pear|young pear trees','The Saturday group is near the young pear trees.'),
      choice('What do the red markers show?','Where a water line will be installed|Where fruit can be collected|Where the gravel path starts|Where the tools are returned',0,'The red markers indicate the future irrigation line.'),
      short('What colour basket is used for damaged apples?','blue','Damaged apples go in the separate blue basket.'),
      short('Date of the next volunteer induction','18 October|October 18|18th October|October 18th|eighteenth of October|18th of October','The last sentence names the eighteenth of October.')
    ]
  },
  {
    script:[
      ['uk','At the presentation, I’d like to show a bar chart of the room types. It will be easier to read than a table.'],
      ['us','Yes, and we can put the complete table in the appendix. We should be careful with our conclusion. Someone choosing a quiet room on our survey days might simply have had an exam coming up.'],
      ['uk','We could add a question about whether the person has an exam within the next week. It only needs a yes or no answer.'],
      ['us','Good. Also, some rooms are available by reservation only. The facilities manager can send us the booking totals, without names, so we can compare them with what we see.'],
      ['uk','Once we have those, I’ll schedule fifteen minutes on Friday to check our analysis notes.']
    ],
    items:[
      short('Which visual do the students plan to present?','bar chart|a bar chart','The student proposes a bar chart of room types.'),
      short('Where will readers find the complete table?','appendix|the appendix','They plan to put the full table in the appendix.'),
      choice('What issue do they plan to ask participants about?','Where they live|Whether they have an upcoming exam|Whether they use the library café|How many rooms they have booked',1,'The new yes/no question asks about an exam within the next week.'),
      short('Job title of the person with the booking totals','facilities manager|the facilities manager','The facilities manager can send anonymous totals.'),
      short('Day when the analysis notes will be checked','Friday','The student schedules time on Friday.')
    ]
  },
  {
    script:[
      ['uk','To understand differences between routes we also noted the speed of the bicycles. This helped us distinguish real changes from the effect of briefly stopping near a heating vent. It was more useful than collecting everyone’s age, which had no direct bearing on the instruments. Some sections had construction work, so we marked those sections and did not include them in the main comparison. In the next phase we will borrow a hand-held surface thermometer. Air and surface measurements answer different questions, so they will be stored separately. Finally, our public map will show averages over several rides. A single ride tells us less, especially if the wind changes.']
    ],
    items:[
      short('Which movement measurement was added for the bicycles?','speed|the speed','The speed log helped interpret brief stops and changes.'),
      choice('Which parts were omitted from the main comparison?','Places with shade|Routes ridden at dawn|Streets where construction was in progress|All roads near heating vents',2,'Sections with construction work were marked and excluded.'),
      short('Which instrument will the team borrow?','hand-held surface thermometer|handheld surface thermometer|surface thermometer','The next phase uses a hand-held surface thermometer.'),
      choice('How will the team store surface readings?','Together with ages|Together with air readings in one average|Only as public map pins|Separately from air readings',3,'The lecturer says the air and surface readings will be stored separately.'),
      short('What will the map show over several rides?','averages|average readings|average temperatures','The map will show averages over several rides.')
    ]
  }
];

export function fullIeltsListening(pilot,recording,expanded=false){
  const groups=[];
  for(const row of recording){
    if(/^Part [a-z]+\./i.test(row[1]))groups.push([]);
    if(!/^You now have two minutes/.test(row[1]))groups.at(-1)?.push(row);
  }
  if(groups.length!==4)throw new Error('IELTS Listening requires four scripted parts.');
  const audio=expanded?'ielts03-listening':'ielts02-listening';
  const track=groups.flatMap(([instruction,...script],i)=>[
    [instruction[0],instruction[1].replace(/Look at questions .*? now\./,'Look at the first five questions in this part now.'),25],
    ...(expanded?listeningContext[i]:[]),...script,['uk','Now look at the remaining five questions in this part.',25],...listeningSupport[i].script,
    ['uk','That is the end of this part.',10]
  ]);
  track.push(['uk','You now have two minutes to check your answers.',120]);
  const blocks=listeningSupport.map(({items},i)=>block('Part '+(i+1),
    [...pilot.items.slice(5*i,5*i+5),...items],
    'Use no more than three words and/or a number for each short answer.'));
  return {audio,track,blocks};
}
const academicAdd=[
  {text:`
[5] Measurement raised a second difficulty. The sound meter registered brief peaks when several pupils arrived together. Staff initially averaged these peaks with long quiet periods. A visiting researcher suggested logging the sound level every minute and noting the activity occurring at the same time. This made it easier to distinguish an interruption lasting a few seconds from a library discussion that continued throughout a visitor's reading slot. It also made the record more useful without inviting staff to record words or recognise speakers.

[6] One room began to put flexible signs on its tables. A blue sign announced silent use, while a green sign permitted low conversation. The arrangement was tested in the morning first, when attendance was fairly steady. On two afternoons the signs were moved without notice to regular visitors, who kept treating the tables as quiet. Staff therefore introduced a clear changeover time instead of leaving each group to decide when a label would change. The plan was maintained for another fortnight so that each visitor would have some chance to learn the timetable.

[7] The experiment raised a broader question about what comfort means. Staff could reproduce a sound level at several points, but visitors differed in whether they considered it tolerable. Someone using the room for a planned group discussion expected a different setting from someone reviewing a long text alone. The city report recommended providing a choice of places when the footprint allowed it. It called for more observations before fixing a single layout for all rooms, especially branches with fewer visitors or a different range of activities.`,
  items:[
    tfng('The first method grouped brief noise peaks and long quiet periods into the same average.',0,'Paragraph 5 describes the initial averaging of peaks with long quiet periods.'),
    tfng('The revised measurement method recorded the words visitors used.',1,'Paragraph 5 says the method did not require recording words or recognising speakers.'),
    tfng('The sound meter was originally made for an airport.',2,'The origin of the meter is not stated.'),
    short('The researcher suggested recording the sound level every _____.','minute','Paragraph 5 says the sound level was logged each minute.'),
    short('Which colour sign indicated silence?','blue','Paragraph 6 identifies blue as the silent-use sign.'),
    choice('Why was a changeover time introduced?','To help visitors know when the rules for tables changed|To set a different admission charge|To allow the signs to be locked away in the morning|To remove all green signs from the room',0,'Paragraph 6 describes confusion when signs were moved without notice.'),
    choice('Which heading best suits paragraph 7?','The decline of the group discussion|How to build a more accurate instrument|The limits of defining comfort by sound level alone|Why branches need the same floor plan',2,'Paragraph 7 discusses subjective tolerance and preferences by activity.'),
    tfng('The city report recommended offering different kinds of places when space permitted.',0,'Paragraph 7 explicitly reports a recommendation to provide a choice.')
  ]},
  {text:`
[4] To plan a broader study, the transport office examined the overlap between the college year and the municipal survey calendar. The city normally counted near schools in June, when many college classes had already finished. The transport office proposed a second set of counts during a teaching week. Data from the June series would remain available, but researchers would report the two periods separately instead of treating them as equivalent.

[5] The proposal also considered how to recognise the type of journey. Instead of inferring from clothing or age, staff would ask a voluntary question on a small card after the rider parked. The aim was to distinguish journeys made as part of paid work from journeys to study or use another campus service. If a rider did not answer, the count of arrivals would still be retained, but its purpose would be recorded as unknown. This choice kept the measured number of arrivals separate from a rider’s optional description.

[6] The final report would give the number of people observed at each gate as well as a total. A single campus-wide figure could hide a change at one entrance. For example, another path opened near a smaller gate in September. An increase at that gate might partly represent existing riders changing their route. Without a comparison across entrances and dates, an increase at one point would not show that the college’s total bicycle traffic had increased.`,
  items:[
    tfng('The city normally made its school-area counts in June.',0,'Paragraph 4 specifies June for the municipal survey.'),
    tfng('June and teaching-week figures were to be combined without distinction.',1,'Paragraph 4 says the two periods would be reported separately.'),
    tfng('The college planned to pay each rider who returned a card.',2,'No payment for responding is mentioned.'),
    short('How would a voluntary question first be given to riders?','a small card|small card|card|a card','Paragraph 5 describes using a small card once the rider parked.'),
    short('How would the purpose of a journey be recorded if the rider did not respond?','unknown','Paragraph 5 expressly keeps such arrivals and labels their purpose unknown.'),
    choice('Why add gate-level figures to the total?','To identify the shifts of individual staff|To show changes hidden by a single combined figure|To avoid counting during teaching hours|To determine how many learners live on campus',1,'Paragraph 6 explains that changes at an individual entrance can be hidden by a single total.'),
    choice('Which example illustrates a change that could redistribute existing riders?','An early June holiday|A revised survey card|A new path near a smaller gate|A limit on bicycle sales',2,'The new path near a smaller gate could attract existing riders from elsewhere.'),
    choice('Where does the writer discuss avoiding assumptions about a rider’s destination or reason for travel?','Paragraph 2|Paragraph 3|Paragraph 4|Paragraph 5',3,'Paragraph 5 contrasts voluntary responses with guessing from appearance.')
  ]},
  {text:`
[5] Priority was another decision the team needed to record. A visitor might request a scan of a damaged negative while safer examples waited in the queue. The archive would often make a first scan of a stable negative from the same strip. This established whether the exposure and contrast were suitable before fragile material was handled. A request was postponed only if staff thought the additional risk was unacceptable. When possible, they offered a scan of a nearby frame.

[6] Access copies served a wider purpose when a public library began asking residents to identify buildings in the pictures. A suggestion from a resident was entered as a new note with the date and the name of the contributor when permission was given. Staff looked for a second independent source before promoting the identification from tentative to confirmed. If two residents agreed because both were relying on the same caption, their accounts did not count as independent.

[7] At the end of the first year the archive decided to keep two backups of the preserved masters in different locations. A checksum recorded when each file was copied helped staff discover whether its contents changed unintentionally. It provided no evidence about the event, location or identity shown in the image. Such claims still needed a record of the historical evidence and the reasoning used to interpret it. The preserved files and the catalogue therefore supported distinct parts of the work.`,
  items:[
    tfng('A stable negative from the same strip could be scanned before a damaged requested image.',0,'Paragraph 5 says this allowed staff to test the settings before handling the fragile negative.'),
    tfng('The names of all public contributors were recorded even if they refused permission.',1,'Paragraph 6 conditions recording a contributor’s name on permission.'),
    tfng('The names of the towns pictured were mostly known at the start of the project.',2,'No such proportion is given.'),
    short('What sort of second source was needed to confirm a suggestion?','independent|an independent source|independent source','Paragraph 6 specifies a second independent source.'),
    short('What helped show whether a copied file changed unintentionally?','a checksum|checksum','Paragraph 7 explains the use of a checksum for file integrity.'),
    choice('Why might a scan of a nearby frame be offered?','To replace a duplicate backup|To help when a requested fragile scan had to be postponed|To prove two residents were independent|To change the master copy’s colours',1,'Paragraph 5 mentions offering a nearby frame when the intended negative could not be safely handled.'),
    choice('Which heading best fits paragraph 7?','A new way to make film negatives|Making all scans public immediately|Separating preservation checks from historical evidence|Choosing a volunteer to scan damaged film',2,'Paragraph 7 contrasts checksum verification with evidence about what the image depicts.'),
    choice('Which passage contains an example of two sources that should count as one?','Paragraph 2|Paragraph 4|Paragraph 5|Paragraph 6',3,'Both people relying on the same caption do not provide independent confirmation.')
  ]}
];

const generalAdd=[
  {text:`

COMMUNITY SCREENING — Seating opens at 7 pm and the programme begins at 7:30. Online tickets are scanned at the main entrance. Visitors who need step-free access should use the side door near the loading bay and ring the bell. A volunteer can direct you to an accessible seat. You may bring a sealed bottle of water. The building does not permit other food or drink. For a refund, send the booking reference to the box office before noon on the day. Seats cannot be reserved by telephone after midday.

WEEKEND BIKE HIRE — Pick-up is at the river kiosk. To rent an adult bicycle, bring a photo ID and a bank card. We hold a deposit but return it to the same card after checking the bicycle. All rentals include a lock. A helmet is available without charge if you request it when you book. For hire from 5 pm onwards, return the bicycle to the staff member at the station entrance, because the kiosk closes at 6 pm. Repair kits are for sale and do not form part of the hire.`,
  items:[
    short('What time does the film programme begin?','7:30|7:30 pm|19:30|half past seven','The screening notice distinguishes opening at 7 from starting the programme at 7:30.'),
    short('What must somebody requesting a film-ticket refund send?','booking reference|the booking reference','The notice requires the booking reference before noon.'),
    choice('Where should someone who needs step-free access enter?','At the station entrance|At the main entrance|Through the side door|Through the kiosk',2,'The screening notice directs step-free visitors to the side door near the loading bay.'),
    tfng('Phone bookings can be made all afternoon on the day of the screening.',1,'The notice says seats cannot be reserved by telephone after midday.'),
    tfng('The cinema’s volunteer is a trained first aider.',2,'The notice does not state the volunteer’s qualifications.'),
    short('Which accessory is included automatically with a hired bicycle?','lock|a lock','The bicycle notice says all rentals include a lock.'),
    short('What can be reserved free of charge with the bicycle?','helmet|a helmet','Customers may request a free helmet at the time of booking.'),
    choice('Who receives the bicycle back after a rental beginning at 5 pm?','A staff member at the station entrance|The river kiosk until closing|A screening volunteer|The club treasurer the next morning',0,'The late-hire rule specifies the member of staff at the station entrance.')
  ]},
  {text:`

SHIFT SWAPS — If you are rostered for a shift you cannot work, first find a colleague trained for the same area. Both staff members must tell the duty manager of the change. Do not assume the swap is approved when your colleague agrees. Check the roster once you have the manager's confirmation. Sick leave is reported through the duty phone and does not require finding a colleague to cover a shift.

DELIVERIES — Note a delivery’s arrival on the clipboard in the storeroom. Record the date, time and order number. If the delivery has fewer crates than the count printed on the note, write the actual number on both copies of the note and ask the driver to initial the change. Keep the site copy. Ask the supervisor to check the temperature if a chilled parcel has been left at room temperature. Do not put it in the staff fridge, which is separate from the food store.`,
  items:[
    choice('When is a shift swap approved?','When both staff agree by text|When the duty manager confirms it|When the original shift finishes|When an untrained colleague volunteers',1,'Agreement with a colleague is insufficient until the duty manager confirms.'),
    short('What is used to report sick leave?','duty phone|the duty phone','The first notice names the duty phone for reporting sick leave.'),
    tfng('A colleague must be trained in the same area to take over a swapped shift.',0,'The shift-swap notice says to find a colleague trained for the same area.'),
    tfng('The duty manager checks requests only on weekends.',2,'The manager’s working schedule is not stated.'),
    short('Where is the clipboard for delivery arrivals?','storeroom|the storeroom|store room','The delivery notice locates it in the storeroom.'),
    choice('What must you do if the delivery contains fewer crates than expected?','Return all the crates.|Reprint the order before accepting it.|Ask the driver to initial the recorded correction.|Put the missing items on the next shift’s list.',2,'Record the actual count on both copies and obtain the driver’s initials.'),
    short('Which copy of the amended delivery note must be kept?','site copy|the site copy','The notice instructs staff to keep the site copy.'),
    tfng('Chilled parcels that have been left at room temperature should be stored in the staff refrigerator.',1,'The final instructions explicitly say not to use the staff fridge.')
  ]},
  {text:`

[5] Before issuing any electrical tool, the club checks the power lead for damage and confirms that the borrower knows how to use the switch and guard. The organisers found that first-time borrowers needed the most time at the desk, even when the tool was familiar to a volunteer. A short demonstration reduced uncertainty. Several borrowers said the safety check also encouraged them to ask simple questions they otherwise would have kept to themselves.

[6] The community centre requested a monthly list of tools that were repaired or taken out of service. It did not need individual borrowing histories. The organiser sent the category, date and broad reason, such as a damaged cable or a broken handle. This helped the centre estimate future repair costs without passing on volunteers’ or borrowers’ names. The organiser kept a separate contact list for people with outstanding loans. Access to that list was limited to staff on the current shift.

[7] The library tried a second way to help occasional users. Workshops offered practice with scrap materials before people attempted jobs at home. The committee put a large workbench near the door for these sessions because it could wait in place between uses. Participants were invited to bring a photograph of a proposed project. This gave instructors enough detail to discuss the job without asking visitors to carry awkward pieces of furniture.

[8] Three years later, a group in the next district asked for help opening another library. Lila sent the blank checklist and sample induction notes. She discouraged simply copying the original opening plan. The first site had a community centre with evening staff, while the second had fewer volunteers but a larger storeroom. The organisers would need to match the hours, number of tools and booking rules to those local conditions.`,
  items:[
    choice('Who usually needed the most help at the lending desk?','People collecting donated tools|People trying a tool library for the first time|The organisers of other libraries|Staff making the monthly list',1,'Paragraph 5 identifies first-time borrowers as needing the most time.'),
    short('What two elements besides the switch were part of the tool check?','power lead and guard|guard and power lead|power lead and the guard','Paragraph 5 mentions checking the power lead and making sure the borrower understands the guard.'),
    tfng('The community centre requested a list of which people had borrowed each tool.',1,'Paragraph 6 says the centre did not need individual borrowing histories.'),
    tfng('The first workshops were paid for with membership fees.',2,'The funding for the workshops is not stated.'),
    short('Which staff could see the names of people with outstanding loans?','current shift staff|staff on the current shift|staff on current shift','Paragraph 6 restricts access to staff working that shift.'),
    short('What could a workshop visitor bring to show their plans?','photograph|a photograph|photo|a photo','Paragraph 7 says people can bring a photograph of the proposed job.'),
    choice('What was one advantage of the workbench used for workshops?','It could be kept in the same place between sessions.|It was smaller than the portable benches.|It could be lent out for home repairs.|It came with a built-in electrical tester.',0,'Paragraph 7 says it could stay in place between uses.'),
    choice('Why did Lila recommend a different opening plan for the new library?','The group wanted to lend books rather than tools.|The district was holding a festival.|The new location had a different balance of space and staffing.|The original rules were banned by the town.',2,'Paragraph 8 contrasts the two sites’ staffing and storeroom conditions.'),
    choice('Which heading best suits paragraph 6?','Practice before trying a repair|A limited record for the host building|Opening a second branch|How to check an electric cable',1,'Paragraph 6 discusses keeping repair statistics separate from private borrowing details.')
  ]}
];
export function fullIeltsReading(pilot,academic){
  const extras=academic?academicAdd:generalAdd;
  return pilot.map((part,index)=>({...part,text:part.text+extras[index].text,items:[...part.items,...extras[index].items]}));
}

export const fullAcademicWriting=[
  {...block('Academic Writing Task 1',[{
    prompt:'The table shows the proportion of commuters using three transport modes in Glenford in 2015, 2020 and 2025. Summarise the information by selecting the main features. Make comparisons where relevant. Write at least 150 words.',
    hints:['Present an overview of the changes and the dominant mode.','Support comparisons with percentages from the table.','Keep descriptions distinct from possible explanations.']
  }]),
  tableCaption:'Main mode of commuting (%)',
  table:[['Mode','2015','2020','2025'],['Car','54','48','41'],['Public transport','33','36','39'],['Walking or cycling','13','16','20']]},
  block('Academic Writing Task 2',[{
    prompt:'Some communities convert underused parking spaces into spaces for markets or outdoor classes. Others believe that keeping the parking is more useful. Discuss both views and give your own opinion. Write at least 250 words.',
    hints:['Discuss the benefits and drawbacks for different people.','Explain your position using relevant examples.','Give each paragraph a distinct role in the argument.']
  }])
];
export const fullGeneralWriting=[
  block('General Training Writing Task 1',[{
    prompt:'You borrowed a meeting room from a community centre. After the meeting you realised that you left a bag there. Write a letter to the centre manager. Describe your booking, describe the bag and where you last saw it, and explain how you would like to collect it. Write at least 150 words.',
    hints:['Include enough booking information to locate the room.','Cover the appearance, location and collection request.','Use a courteous tone and a suitable opening and closing.']
  }]),
  block('General Training Writing Task 2',[{
    prompt:'Some people believe that neighbours should organise more activities together. Others prefer to keep their free time private. To what extent do you agree that neighbourhood activities are beneficial? Give reasons and examples. Write at least 250 words.',
    hints:['Make the extent of your agreement clear.','Develop reasons and relevant examples.','Keep the argument focused on neighbourhood activities.']
  }])
];
export const fullIeltsSpeaking=[
  block('Part 1 · Familiar topics',[
    {prompt:'Do you usually do practical tasks yourself or ask other people to help? What practical skill did you learn recently? Where do you find advice when you cannot fix something?',spoken:true,
      hints:['Answer each question using a relevant detail.','Keep this stage conversational.']}
  ]),
  block('Part 2 · One-minute preparation and long turn',[
    {prompt:'Describe something you learned by watching another person. Say who the person was, what they showed you, and when it happened. Explain why the skill or experience mattered to you.',spoken:true,prep:60,limit:120,
      hints:['Prepare for one minute. Speak for up to two minutes.','Follow a clear order and explain the significance of the experience.']}
  ]),
  block('Part 3 · Discussion',[
    {prompt:'Which practical skills should schools teach? How could cities make it easier for adults to learn from one another? Do online demonstrations provide the same benefits as in-person practice?',spoken:true,
      hints:['Consider conditions where different approaches might work.','Support comparisons with examples and develop at least one broader point.']}
  ])
];
