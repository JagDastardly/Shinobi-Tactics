/* The deck from which every Chunin Exam is put together (core/examMaker.js). A part belongs to a value and never to a village, so a village
   gets the exam that fits what it cares about today, and a village that a player has made gets one as well.
   For each value:
     idea|what an examiner of this kind believes a Chunin has to be
     rule|Name|what this village asks for when it comes as a guest|the leaning that then counts more
     eye|what a judge of this kind looks at|what they write if they liked it|what they write if they did not
     1, 2, 3|Name|what happens        the first part (thinking), the second (outside) and the last (in front of everybody)
       -answer|what it asks for|what came of it
   {where} is the country of the host, {a} and {b} are the two others of your team. Three answers or more, and each has a result */
const DECK = `
# Community
idea|whoever leaves somebody behind cannot lead anybody
rule|One Result for the Team|A team has one result. If one of you is out, all of you are|trust
eye|how the three of you treat each other|All three knew at every moment where the others were.|They are three good Genin, but they are not a team yet.
1|Three Rooms, One Result|The three of you sit in different rooms, and only your sum counts. Your own page has six questions, and you can answer four of them. {a} is slow when it is quiet, and will need help.
-Solve your own page as well as you can|bold 1,wait 1|Your page is nearly full. {a} handed in half a page, and your team passed by two points.
-Leave two questions empty and tap the answers on the wall|kind 1,trust 2|{a} understood the signs and wrote them down. The examiner heard it as well, and noted that you had given up points for it.
-Ask the examiner to let you change rooms|bold 2,trust 1|He asked why, and you said that you work better together. He let one of you move, and took ten minutes from all of you.
2|The Rope|Your team crosses {where} tied to one rope. Another team has lost its own, and stands on the other side of a gorge.
-Throw them the end of yours|kind 2,trust 1|All six of you crossed on your rope. It cost you an hour, and the other team told the examiner what you had done.
-Go first and send help from the next post|wait 1,trust 1|You reached the post in time, and the guards brought the others over. You kept your place.
-Go on, because they are your rivals|bold 1,kind -2|You were the first team to arrive. The other team tried to climb without a rope, and one of them broke an arm.
3|Team Against Team|Each side has a flag, and all of it happens in front of the people who paid to watch. {b} wants to run, and {a} wants to stay with the flag.
-Decide it quickly, and say who does what|bold 2|You sent {b} to run and {a} to guard. You lost the flag at the very end, but the judges had seen that you were leading.
-Ask both of them why|trust 2,wait 1|{a} had seen that the other side had only two runners. You changed the plan because of it, and held your flag.
-Do both, and close the gap yourself|bold 1,wait 1|You ran between the two of them for the whole match, and your team won by one point.
# Compassion
idea|a Chunin has to know what a life is worth
rule|No Needless Harm|Whoever hurts somebody more than is needed is out|kind
eye|what you do with people who are weaker than you|Finished the task, and looked after the people who were in it.|Did everything right, and never asked anybody how they were.
1|The List|Eleven people are hurt in this story, and there are medics for seven. You have to put them in an order, and write down why.
-Begin with those who can still be saved|wait 1,kind 1|Your list is clear, and four names stand at the end of it. You wrote one sentence about each of them.
-Look for a way to help all eleven|wonder 2,kind 1|You found that two of the medics could teach the others. The examiner had not thought of that, and gave you points for it.
-Leave the order to somebody who knows more|trust 1,wait 1|You wrote down whom you would ask, and what you would ask them. The examiner accepted it, but wanted a decision as well.
2|People to Find|Eight people are waiting somewhere in {where}, and all of them play that they are hurt. One of them is not playing.
-Look at every one of them closely|kind 2,wait 1|You noticed that the woman at the third post really had a fever, and brought her back. You found only five of the eight.
-Find as many as you can|bold 1,wait -1|You found all eight. The medics told you afterwards that one of them had been ill since the morning.
-Split up, and meet every hour|trust 2|{b} found the woman with the fever and called you. Together you brought back seven people.
3|An Opponent Who Cannot Yield|You have won the fight, and your opponent does not yield. His village will punish him if he does.
-Offer him a draw|kind 2,trust 1|He accepted. Neither of you has won, and his village has no reason to punish him.
-End it quickly, so that it does not hurt|bold 1,kind 1|He was unconscious before he hit the ground. You won, and he did not have to yield.
-Go on until he yields|bold 2,kind -2|He yielded in the end. You won, and he left the arena with a broken arm.
# Freedom
idea|a Chunin has to decide alone when no order arrives
rule|Your Own Way|Every team may leave out one task and suggest another|wonder
eye|whether you decide things yourself|Did not wait for permission, and took the blame when it went wrong.|Waited for an order that did not come.
1|An Empty Page|The page has no question on it. The examiner says that you have an hour.
-Write your own question and answer it|wonder 2,bold 1|You wrote about a bridge that you had seen on the way here, and how you would defend it. The examiner gave you all the points.
-Ask what is wanted|trust 1,wait 1|She answered that you had to decide that yourself. You began ten minutes later than the others, and still finished.
-Hand in the empty page|bold 2|You said that there was nothing to answer. She accepted it, and gave you half of the points.
2|Open Country|You have three days in {where}, and nobody tells you what counts. At the end somebody asks you what you did.
-Help the people who live there|kind 2|You repaired a fence and brought back two lost sheep. The farmer told the examiner about it.
-Draw a map of everything that you find|wonder 2|Your map shows a path that the host did not know. They bought it from you.
-Follow the other teams and learn how they work|trust -1,wonder 1|You know now how each of the other teams moves. It helped you in the last part.
3|A Fight with Your Own Rules|Each of you may name one rule for the last fight, and the other has to keep it.
-Take away what you are bad at yourself|wait 1,wonder 1|You ruled out long distances. It was a close fight, and you won it with the first throw.
-Take away what the other one is best at|bold 1,kind -1|You forbade her ink. She had to change her whole plan, and you won before she had a new one.
-Give your rule away|bold 2,trust 1|You said that she could do as she liked. You lost, but three clients asked for your name.
# Strength
idea|a Chunin has to take risks and stand by them
rule|One Challenge|Every team may challenge another one once, and the loser gives up a place|bold
eye|whether you hold your ground|Stayed calm and held the position, although it was dangerous.|Has the skill, and did not dare to use it.
1|The Stone|A stone lies in the middle of the hall. Whoever is still holding it up with chakra when the bell rings has passed, and nobody says when it will ring.
-Hold it, and do not look around|bold 1,wait 2|You held it for two hours and passed, but you could not lift your arms until the next day.
-Hold it together with your team|trust 2|Nobody had said that it had to be one person. The three of you took turns, and all three passed.
-Work out when the bell will ring|wonder 2|You had noticed that the bell ringer's food was brought at noon. You began to use your strength ten minutes before.
2|The Pass|A narrow way leads through {where}, and your team has to hold it for two days against everybody who wants to go through.
-Go out and meet them|bold 2|You drove off two teams on the first day. On the second day you were tired, and the third team got through.
-Build a wall, and wait behind it|wait 2|Nobody came through. You had not slept for two days, so {b} had to carry you to the end.
-Let those through who ask, for a price|thrift 1,trust 1|Two teams paid with food and one with news. The examiner counted it, because nobody had crossed the pass without your permission.
3|Single Fights|There is a month between the second part and the last one. Then you stand in front of eight hundred people, and your opponent is faster than you.
-Attack with everything at once|bold 2,wait -1|You won in the first minute, so the judges saw very little of what you can do.
-Follow the plan that you made with your sensei|wait 2|It worked until your opponent changed her style. You made a second plan during the fight, and lost by a little.
-Give up, and explain why|trust 1,wait 1,bold 1|You explained what you would have needed to win. You lost, and two of the judges asked your sensei about you.
# Secrecy
idea|a Chunin has to keep a secret, even under pressure
rule|Keep It Secret|Whoever tells others what happened in a part is out, even afterwards|trust
eye|what you give away without wanting to|Learned what we wanted to hide, and did not tell anybody.|Told three people too much.
1|A Paper That Nobody Can Solve|The questions are too difficult for a Genin, and everybody knows it. You are not allowed to cheat, and there are six people who watch for it.
-Copy, and do not get caught|trust -1,wonder 1,bold 1|You used the reflection in the water jug. You were seen once. Up to four times is allowed, so you passed.
-Find out who is only pretending to be a Genin|wonder 2,trust -1|The boy in the third row knew every answer, because the examiners had put him there. You copied from him and passed.
-Answer only what you know|wait 1,trust 1|You answered one question of nine. In the end the examiner asked who wanted to give up. Whoever stayed passed, and you stayed.
2|Hunters in the Fog|You have to reach the other end of {where}, and people whom you never see are following you.
-Leave a wrong trail|trust -1,wonder 1|{a} made footprints with your shoes in another direction. The hunters followed them for half a day, and you arrived unseen.
-Do not move until they do|wait 2|You lay in wet grass for a whole night. The hunters walked past you, and you reached the other end behind them.
-Turn around and hunt them|bold 2|You caught one of the three. He was an examiner, and he told you the password for the next post.
3|A Question About Your Team|Each of you is asked alone, and in front of everybody, which of the three should not become a Chunin.
-Name yourself|kind 1,bold 1|You gave a good reason. {b} contradicted you in front of everybody, and the examiner counted that in favor of you both.
-Say that this is not for strangers|trust -1,bold 1|The examiner wrote down that you had not said anything bad about your team.
-Say what each of you still has to learn|trust 1,wait 1|You were honest about all three. {a} was angry until the evening, and then said that you were right.
# Order
idea|a Chunin has to be somebody whom others can rely on
rule|On Time|Everybody begins and ends at the bell, and whoever is late is out|wait
eye|whether people can rely on you|Did what was agreed, at the time that was agreed.|Had good ideas, and three different plans in one day.
1|An Order with a Mistake|You get a mission order of four pages. Somewhere in it is a mistake that would cost lives.
-Read it twice, line by line|wait 2|The bridge on page three carries carts, and the order sends horses with armor over it. You had found it in time.
-Look for what does not fit together|wonder 2|You compared the map with the dates. The river is high in that month, and the ford does not exist.
-Tell the examiner that you would ask before you leave|trust 1,wait 1|He asked whom, and you named the office. You had not found the mistake yourself, so he gave you half of the points.
2|Four Posts|Your team has to be at four posts in {where} at four fixed times. A boy asks you for help on the way to the third.
-Help him, and be late|kind 2|You were nine minutes late. The post was closed, and the examiner has written down why.
-Send one of you with him|trust 2|{a} went with him, and two of you were on time. It counted, because nobody had said that all three had to be there.
-Give him what he needs and go on|thrift -1,wait 1|You gave him your water and showed him the way. You were on time at all four posts, and had nothing to drink until the evening.
3|The Trial|In front of everybody you have to judge a case: a guard has left his post to save a child, and something was stolen meanwhile.
-Follow the law|wait 1,wonder -1|You gave him the smallest punishment that the law allows. The host agreed with you, and your own sensei did not.
-Ask what the law is for|wonder 2|You found out that the rule was meant against guards who sleep. The guard was let off, because he had not slept.
-Let him choose between two punishments|trust 1,kind 1|He chose to guard the same gate for a year without pay, and both sides accepted it.
# Duty
idea|a Chunin finishes a task even when nobody checks it
rule|A Sealed Box|Every team carries a sealed box that must not be opened or lost|wait
eye|what you do with a task that nobody would check|Finished it, although nobody would have known.|Finished everything that somebody was looking at.
1|A Thousand Names|You are given a list of a thousand names and have to copy it by the evening. It seems to have no purpose.
-Copy it without a mistake|wait 2|You finished as the bell rang. The names were those of the village's dead. You had noticed that one was missing, and the examiner added it.
-Ask what it is for|wonder 2|You were told that you would not get an answer. You copied the list anyway, and finished in time.
-Divide it among the three of you|trust 2|You were finished in the afternoon. {b} had made two mistakes, and you had checked the pages and found them.
2|The Message|You carry a letter through {where}. Halfway there, somebody tells you that it is no longer needed.
-Deliver it anyway|wait 1,bold 1|The man at the end opened it. The letter said that whoever delivers it has passed.
-Ask for proof|trust -1,wait 1|He had none, because he was an examiner. You went on, delivered the letter two hours late, and passed.
-Open it|wonder 2,trust -1|The letter said that you should not have opened it. You explained your reasons, and the examiner gave you half of the points.
3|Five Strangers|You have to lead five Genin from other villages through a task in front of everybody. None of them has chosen you.
-Give each of them one clear task|bold 1,wait 1|Four of them did it, and the fifth did something better. You told the judges that it had been his idea.
-Ask what each of them is good at|trust 1,wonder 1|It took a third of your time. After that nobody had to be told anything twice.
-Do the most difficult part yourself|bold 2|You did it yourself, and the five others stood beside you and had nothing to do. The judges took off points for that.
# Endurance
idea|a Chunin has to know when to turn back
rule|Half Rations|Everybody gets half of the food and water that they would need|thrift
eye|how you are on the third day|Was as polite on the third day as on the first.|Was impatient with everybody from the second day on.
1|Night Watch|You have to stay awake and write down everything that happens in the hall. For a long time nothing does.
-Take turns with your team|trust 2|One of you slept while two were writing. That was not forbidden, and your three pages have no gaps.
-Stay awake alone|wait 2|At four in the morning somebody opened a window and closed it again. You were one of five who had written it down.
-Find something to do|wonder 1,bold 1|You counted the tiles and the people. You noticed that there was one person more in the hall than at the beginning, and that was the answer.
2|Water for Two|You have three days in {where}, and water for two. A boy from another team cannot walk anymore.
-Give him from yours|kind 2,thrift -1|He can walk again. You were the last team to pass, and his teacher thanked you.
-Turn back with him|kind 1,wait 1|You did not reach the end. The examiner said that two teams had turned back, and that both had passed.
-Fire a flare and go on|wait 1,trust 1|The guards brought him back. You arrived early, and told the guards where to find him.
3|The Last One Standing|Everybody stands on a pole over the water. Nobody fights, and whoever is the last one on a pole has won.
-Do not move|wait 2|You were the third to last, and could not walk for an hour.
-Talk to the person beside you|trust 1,wonder 1|He told you about his sister, forgot to be careful and fell in. You stayed on your pole longer than he did.
-Step down when you have seen enough|bold 1,wait 1|You told the judges who would win, and why. You were right, and they gave you points for it.
# Craft
idea|a Chunin has to work carefully, down to the last detail
rule|Weapons Made on the Spot|Nobody may bring weapons. Everything has to be made there|wonder
eye|whether you finish things properly|Worked carefully, even where nobody would have seen it.|Worked quickly, and did not check the result.
1|The Broken Lock|A lock lies in front of each of you, taken apart. Four of its parts belong to another one.
-Put it together step by step|wait 2|Yours works. It took you until the bell, and you were one of six who finished.
-Exchange parts with the others|trust 2|You were the only one who asked. By the end nine people had working locks because of it.
-Build something else from it|wonder 2|You made a snare from the spring. It worked, and the examiner counted it.
2|The Crossing|A river runs through {where}. You have a day, an axe, and no bridge.
-Build a raft that carries two teams|kind 1,wonder 1|It leaked, but it carried all six of you across.
-Build it slowly and well|wait 2|You were the last to leave, but your raft was the only one that did not have to be repaired on the way.
-Swim, and pull the others over|bold 2|You were across within an hour. You had not built anything, so the examiner gave you half of the points.
3|Exchanged Weapons|For the last fight you exchange weapons with your opponent, one hour before it begins.
-Learn how his is meant to be used|wonder 2|You asked him, and he showed you. It was the best fight of the day, and you lost it.
-Repair it first|wait 2|Its handle was loose, and you fixed it. He told the judges about it after the fight.
-Put it down and fight without it|bold 2|You won with your bare hands, but the judges had wanted to see how you use a strange weapon.
# Knowledge
idea|a Chunin has to understand a mission before beginning it
rule|Written Reports|Every team writes a report after each part, and it counts as much as the part|wonder
eye|whether you ask the right question|Asked one question, and it was the right one.|Knew a great deal, and did not know that something was missing.
1|The Code|Each of you has a third of a text in a code, and none of the three can be read alone.
-Solve your third first|wait 1,wonder 1|Yours was about tides. It only made sense when {b} read out a date.
-Put all three beside each other at once|trust 2|It was one text, cut into strips. You had it after ten minutes, and spent the rest of the time checking it.
-Look for somebody who knows this code|trust 1,wonder 1|The old man who cleans the hall had used it in the war. He read it to you, and you were finished before all the others.
2|The Ruins|There is an old building in {where}, and you have two days to find out who lived there.
-Dig carefully|wait 2|You found a kiln and a child's shoe. You could say that a family of potters had lived there.
-Ask in the next village|trust 1,wonder 1|A woman there still sings about the people who lived there. The name of the family is in the song, so you had your answer.
-Take the best piece with you|thrift 2,trust -1|You brought a bronze bell. The examiner asked where exactly it had been, and you had not written it down.
3|The Plan|Everybody explains to the judges how they would take a fortress. Afterwards somebody else has to defend it against your plan.
-Explain it as it is|trust 1,bold 1|Whoever had to defend it knew what was coming, and still lost two of three gates. The judges liked that you had not hidden anything.
-Leave out one thing|trust -1,wonder 1|Whoever had to defend it put people at all the gates and nobody at the well. You won, and a judge asked you to explain why you had not told them everything.
-Ask what the fortress is for|wonder 2|You found out that it could be bought. The judges had expected an attack, but they accepted your answer.
# Trade
idea|a Chunin has to win people who will hire the village again
rule|Questions from Clients|People who pay for missions may ask you questions after each part|trust
eye|whether somebody would hire you|I would hire this one, and I would let my daughter travel with this one.|Very strong, I think. I would not like to need their help.
1|The Client|A merchant tells you what he needs for a journey. You have to write down what the mission costs, and he does not tell you everything.
-Ask until you know everything|wonder 1,trust 1|He has not paid his last escort. You found out with the ninth question, and asked for half of the money first.
-Name a price at once|bold 1,thrift 1|He was glad about it and signed. Later you saw that he would have paid twice as much.
-Tell him that he does not need you|kind 1,thrift -1|He could go by ship, which is safer. He went home without a contract, and told his friends about you.
2|The Cart|You bring a cart through {where}. At the end only what is still on it counts, and people on the way want to have some of it.
-Give a little to those who need it|kind 2,thrift -1|You arrived with less than the others. Three families along the road know your names now.
-Trade on the way|thrift 2,trust 1|You began with rice and arrived with rice, cloth and a goat. Your cart was worth the most.
-Do not stop anywhere|bold 1,thrift 1|Everything was still on the cart, and you were the first to arrive.
3|The Bodyguard|In the last part you do not fight for yourself. You protect somebody from the stands whom you have never seen.
-Stay in front of her|bold 1,wait 1|You stopped every attack, and nothing happened to her.
-Ask her what she is afraid of|kind 1,trust 1|She was afraid of the noise more than of the attackers. You took her out through a side door, and nobody was able to attack her.
-Attack before they come|bold 2|You had two of the three on the ground, but the third reached her, and that counted as a loss.
# Faith
idea|a Chunin has to respect what other people hold sacred
rule|A Day of Rest|Between the parts there is a day on which nobody may fight, and nobody may train|wait
eye|what you will not do, even if it helps you|Lost points rather than do something that was wrong.|Did things to win that should not be done.
1|The Shrine|You are told to bring something from the shrine to the examiner. Nobody says what may be taken.
-Take nothing, and say so|wait 2,kind 1|You said that nothing in a shrine is yours to take. That was the right answer, and you passed.
-Ask the person who looks after it|trust 2|She asked you to sweep the yard first. You did it, and she gave you a note that the examiner accepted.
-Take something small|bold 1,wonder 1|You brought a candle that had burned down. You had to take it back, and got half of the points.
2|The Pilgrims|Pilgrims walk through {where} at night, and your team has to go the same way. They walk slowly.
-Walk behind them|wait 2,kind 1|You arrived with them in the morning, and all of them were safe.
-Go around them without a sound|trust -1,wonder 1|Nobody noticed you, and you arrived first. A judge asked why you had not greeted the pilgrims.
-Carry those who are tired|kind 2,bold 1|You carried two people, one after the other. You arrived late, and the pilgrims spoke for you, so it counted.
3|The Oath|Before the last fight you have to promise something, in front of everybody. Whoever breaks the promise has lost.
-Promise not to hurt anybody seriously|kind 2|You had to let go of a hold that would have won the fight. You kept your word, and lost.
-Promise to stand up again every time|bold 2,wait 1|You stood up six times. Then your opponent stopped the fight, and it was counted as a draw.
-Promise something small, and keep it|wait 1,trust 1|You promised to thank him at the end. You lost the fight, but you kept your word.
`;
const ask = (t) => Object.fromEntries(t.split(",").map((x) => { const [k, n] = x.trim().split(" "); return [k, +n]; }));
export const PARTS = [], IDEAS = {}, RULES = {}, EYES = {};
let now = "", part = null;
/* other files may add to the deck in the same form, for example a later update or a world of a player */
export function deal(text) {
  text.split("\n").map((x) => x.trim()).filter(Boolean).forEach((l) => {
    if (l.startsWith("# ")) { now = l.slice(2); return; } const f = l.split("|");
    if (f[0] === "idea") IDEAS[now] = f[1]; else if (f[0] === "rule") RULES[now] = { value: now, n: f[1], t: f[2] + ".", more: f[3] }; else if (f[0] === "eye") EYES[now] = { value: now, looks: f[1], good: f[2], bad: f[3] };
    else if (/^[123]$/.test(f[0])) { part = { id: now + ":" + f[1], value: now, stage: +f[0], n: f[1], t: f[2], a: [] }; PARTS.push(part); } else if (l.startsWith("-")) part.a.push({ t: f[0].slice(1), ask: ask(f[1]), r: f[2] });
  });
}
deal(DECK);
