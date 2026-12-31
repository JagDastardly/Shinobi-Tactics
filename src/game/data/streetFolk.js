/* The people of your street as people: how they come and go, what they talk about when you stop by, and what they remember (systems/streetFolk.js has the rules).
     WORKS    where each of the nine works: [the place, what somebody does there, with what they come from elsewhere]
     AWAY     why somebody moves away. when: what has to be true.  {to} the village they go to
     TALK     what somebody talks about when you stop by. k: the kind, which decides what you can answer (REPLY). m: how they feel about it, which can be seen in the picture. ok(x): what has to be true, and x: what the text may use
     REPLY    what you can say or do. HELLO is what they are doing when you come, and BYE how they say goodbye, by what they are like
     MEMO     what they remember afterward when you have helped them, in their own words, for every request of data/street.js
   {N} is the first name of the person, {he} {him} {his} {He} stand for them. {x} and {y} are others from the street, {o} somebody who used to be there, {V} your village, {to} and {from} other villages */
export const WORKS = {
  cook: ["the noodle stall at the gate", "runs the noodle stall at the gate", "with one pot and a recipe for the broth"],
  teacher: ["the class at the Academy", "teaches at the Academy", "with a letter from another school"],
  smith: ["the forge at the market", "works at the forge at the market", "with a cart full of tools"],
  veteran: ["the bench outside the Kage's office", "sits on the bench outside the Kage's office most days", "after a long war"],
  medic: ["the hospital", "works at the hospital", "with a bag full of herbs"],
  merchant: ["the stall at the market", "trades at the market", "with two mules"],
  guard: ["the main gate", "stands at the main gate", "with a good word from an old captain"],
  elder: ["the house next to the shrine", "lives in the house next to the shrine", "to live with a niece who has died since"],
  apprentice: ["your street", "goes to the Academy, and has decided to become like you", "with an aunt"],
};
/* what somebody from here did before they took the place, in every age. It is said after "who" and after "he" */
export const BEFORE = {
  cook: ["used to cook in an inn", "has learned it from an aunt"], teacher: ["used to teach in another street", "has taught small children at home for years"], smith: ["has learned it from an uncle", "used to mend pots from door to door"],
  veteran: ["guarded a border for twenty years", "carried messages in an old war", "trained horses for an old war"], medic: ["used to care for wounded soldiers", "has learned it from an old healer"], merchant: ["used to go from door to door with a cart", "used to sell fish"],
  guard: ["used to guard a grain store", "used to walk the wall at night"], elder: ["used to repair roofs", "used to sew sails", "used to drive a rice cart", "used to write letters for people who could not"],
};
/* the same before there are villages: everybody lives in the compound of a clan */
export const WORKS_OLD = {
  cook: ["the cookfire of the compound", "cooks for the whole compound", "with one pot and a recipe for the broth"],
  teacher: ["the yard where the children train", "teaches the children of the clan", "from another branch of the family"],
  smith: ["the forge", "works at the forge", "with a cart full of tools"],
  veteran: ["the bench at the inner gate", "sits at the inner gate most days", "after a long war"],
  medic: ["the house of the healer", "treats the wounded", "with a bag full of herbs"],
  merchant: ["the carts behind the wall", "trades with the river towns", "with two mules"],
  guard: ["the gate of the compound", "stands at the gate of the compound", "with a good word from an old captain"],
  elder: ["the house next to the shrine", "lives in the house next to the shrine", "to live with a niece who has died since"],
  apprentice: ["the compound", "trains with the other children, and has decided to become like you", "with an aunt"],
};
export const AWAY = [
  { k: "war", when: "war", t: "because of the war", say: "“I don't want to hear the bells at night anymore,” {he} says." },
  { k: "fear", when: "unrest", t: "because {he} does not feel safe here anymore", say: "“Somebody broke my window again,” {he} says. “I'm too old to get used to that.”" },
  { k: "work", when: "work", t: "because somebody there has offered {him} better work", say: "“They pay twice as much there,” {he} says, and does not look happy about it." },
  { k: "kin", when: "any", t: "to look after {his} mother", say: "“She's forgetting things,” {he} says. “Last week she forgot the stove.”" },
  { k: "love", when: "single", t: "to live with somebody {he} met at the market", say: "{He} turns red when {he} talks about it." },
  { k: "wish", when: "young", t: "because {he} has always wanted to see something else", say: "“I've never been farther than the river,” {he} says." },
];
/* reasons why two neighbors stop talking to each other, small ones */
export const QUARRELS = ["because {y} still owes {x} money for a door", "because {y}'s goat ate the washing of {x}", "because {y} has told everybody a secret of {x}", "because both of them say that the plum tree is theirs", "because {y} was asked to speak at the festival, and {x} was not", "because {y} laughed when {x} fell on the ice"];

/* ---------- what somebody talks about ----------
   x: { c, f: the person, job, rank, loss, wed, born: the newest thing of that kind in your life, own: the newest thing in theirs, g: two others, past: somebody who used to be here, mem: what they remember, short: what is missing at the market, war } */
export const TALK = [
  { m: "thinking", k: "you", w: 5, ok: (x) => x.job && x.job.pl, t: (x) => "“You were near " + x.job.pl + ", weren't you?” {he} asks. “People here are talking about it.”" },
  { m: "glad", k: "you", w: 9, ok: (x) => x.rank && x.rank.to, t: (x) => "“" + x.rank.to + ",” {he} says, and tries how it sounds. “I've known you since " + x.since + ". I'm not going to call you that.”" },
  { m: "worried", k: "you", w: 7, ok: (x) => x.c.health < 55, t: () => "{He} sees how you walk, and pulls out a chair before {he} says hello. “Who did that to you?” {he} asks." },
  { m: "glad", k: "glad", w: 12, ok: (x) => x.wed, t: (x) => "“So you're married,” {he} says. “And I had to hear it from " + x.other + "!” {He} wants to know everything about the wedding." },
  { m: "tender", k: "glad", w: 12, ok: (x) => x.born, t: (x) => "{He} has heard about " + x.born + ", and has made something for the child: a very small hat." },
  { m: "sad", k: "loss", w: 20, ok: (x) => x.loss, t: (x) => "{He} has heard about " + x.loss + ". {He} takes your hand, says that {he} is sorry, and then does not say anything else." },
  { m: "glad", k: "own", w: 14, ok: (x) => x.own && x.own.k === "wed", t: (x) => "{He} shows you a ring made of tin. “We'll get a better one when there's money,” {he} says. {He} and " + x.own.n + " got married this year." },
  { m: "tender", k: "own", w: 14, ok: (x) => x.own && x.own.k === "child", t: (x) => "{He} has not slept for three weeks. “" + x.own.n + " has a voice like a kettle,” {he} says, and smiles." },
  { m: "sad", k: "own", w: 9, ok: (x) => x.f.since >= x.c.year - 1 && x.f.from, t: () => "{He} is still new here. “In {from} everybody knew my name,” {he} says. “Here I'm the one who came after somebody.”" },
  { m: "sad", k: "own", w: 7, ok: (x) => x.f.of && x.f.since >= x.c.year - 2, t: () => "“My hands still do everything the way {of} showed me,” {he} says. “I keep turning around to ask something.”" },
  { m: "content", k: "own", w: 6, ok: (x) => x.age >= 60, t: () => "“My knees know when it's going to rain,” {he} says. “They've been right eleven times this month.”" },
  { m: "thinking", k: "gossip", w: 8, ok: (x) => x.feud, t: (x) => "“{x} and {y} aren't talking to each other,” {he} says quietly. It began " + x.feud + "." },
  { m: "surprised", k: "gossip", w: 5, ok: (x) => x.g && x.g.new, t: () => "“Have you met {x}?” {he} asks. “{x} came from {xfrom}. Nobody knows why.”" },
  { m: "worried", k: "gossip", w: 3, ok: (x) => x.g, t: () => "{He} asks whether you have seen {x} lately, because {x} looked tired yesterday." },
  { m: "sad", k: "past", w: 9, ok: (x) => x.past && x.past.dead, t: () => "“{o} would've liked this weather,” {he} says. {o} died in {oy}, and {he} still puts a cup on that side of the table." },
  { m: "content", k: "past", w: 9, ok: (x) => x.past && x.past.rest && !x.past.dead, t: () => "{o} was here this morning, and told {him} how it should be done. {o} stopped working in {oy}, and still comes by every day." },
  { m: "content", k: "past", w: 9, ok: (x) => x.past && !x.past.dead && !x.past.rest, t: () => "{He} shows you a letter from {o}, who lives in {to} now. Half of it is about the food there." },
  { m: "worried", k: "world", w: 6, ok: (x) => x.war, t: (x) => "“How long is this going to last?” {he} asks. {He} means the war against " + x.war + "." },
  { m: "thinking", k: "world", w: 6, ok: (x) => x.short, t: (x) => "There has been hardly any " + x.short + " at the market for weeks. {He} has hidden a little of it, and tells you where." },
  { m: "glad", k: "mem", w: 7, ok: (x) => x.mem, t: (x) => "“" + x.mem.t + ",” {he} says. “That was in " + x.mem.y + ". I still tell people about it.”" },
  /* small things that anybody has to tell. The same one comes again after eight years at the earliest */
  { m: "tired", k: "own", w: 2.4, ok: (x) => x.age >= 20, t: () => "{He} has bought new shoes, and walks up and down in them. “They were cheap,” {he} says. “Now I know why.”" },
  { m: "angry", k: "own", w: 2.4, ok: (x) => x.age >= 20, t: () => "Somebody has stolen {his} bucket. It was an old bucket, and {he} is angry about it all the same." },
  { m: "content", k: "own", w: 2.4, ok: (x) => x.age >= 24, t: () => "{He} has begun to learn to swim. Children of six are in the same class." },
  { m: "thinking", k: "own", w: 2.4, ok: (x) => x.age >= 20, t: () => "{He} has dreamed of the river three times this week, and wants to know whether that means something." },
  { m: "tired", k: "own", w: 2.4, ok: (x) => x.age >= 30, t: () => "“I counted yesterday,” {he} says. “I've been getting up at five for " + "{years}" + " years.”" },
  { m: "sad", k: "own", w: 2.4, ok: (x) => x.age >= 20, t: () => "{He} lent somebody money in the spring, and that person crosses the street now when {he} comes." },
  { m: "pain", k: "own", w: 2.4, t: () => "{He} has a splinter in the thumb and has been trying to get it out since the morning." },
  { m: "tired", k: "own", w: 2.4, ok: (x) => x.age >= 20, t: () => "The roof above {his} bed leaks, and {he} has put a pot under it. It is the pot in which {he} usually cooks." },
  { m: "content", k: "gossip", w: 2.4, ok: (x) => x.g, t: () => "{He} has seen {x} buy flowers, and wants to know who they are for." },
  { m: "glad", k: "gossip", w: 2.4, ok: (x) => x.g, t: () => "“{x} has started to sing while working,” {he} says. “I didn't know that it was possible to sing like that.”" },
  { m: "worried", k: "gossip", w: 2.4, ok: (x) => x.g, t: () => "{He} is worried about {x}, who was standing at the well last night and did not notice that the bucket was full." },
  { m: "thinking", k: "world", w: 2.4, t: () => "{He} has heard from a traveler that the road to the coast is closed, and asks whether you know more." },
  { m: "worried", k: "world", w: 2.4, ok: (x) => x.age >= 20, t: () => "The rents are going up again. {He} is not the only one in the street who has been doing sums all week." },
  { m: "content", k: "past", w: 3, ok: (x) => x.age >= 50, t: () => "“When I was your age, there was only one lamp in this whole street,” {he} says, and shows you where it hung." },
  { m: "tender", k: "past", w: 3, ok: (x) => x.age >= 26 && x.f.of, t: () => "There is a mark on the door frame at the height of your knee. “That's me,” {he} says. “{of} measured me every New Year.”" , kin: 1 },
  /* small things of their own work */
  { m: "worried", k: "own", w: 3, role: "cook", t: () => "Pork has become more expensive, and {he} does not want to make the bowls smaller. “What would you do?” {he} asks." },
  { m: "guarded", k: "own", w: 3, role: "cook", t: () => "A second noodle stall has opened at the other end of the market. {He} has already eaten there twice, with a scarf over {his} face." },
  { m: "worried", k: "own", w: 3, role: "teacher", t: () => "One of {his} students can do everything, and helps nobody. {He} does not know what to do about it." },
  { m: "content", k: "own", w: 3, role: "teacher", t: () => "{He} is correcting forty drawings of a kunai. One of them looks like a carrot." },
  { m: "thinking", k: "own", w: 3, role: "smith", t: () => "Somebody has ordered a sword that is longer than {he} is tall. {He} has asked twice whether that is really what they want." },
  { m: "brave", k: "own", w: 3, role: "smith", t: () => "{He} has burned {his} hand, and holds the hammer in the other one. “It's only slower,” {he} says." },
  { m: "sad", k: "own", w: 3, role: "veteran", t: () => "Somebody wants to put up a stone for {his} old company, and has asked {him} for the names. {He} has written down thirty, and is not finished." },
  { m: "thinking", k: "own", w: 3, role: "veteran", t: () => "{He} has been invited to the Academy to talk about the war, and does not know whether children should hear that." },
  { m: "tired", k: "own", w: 3, role: "medic", t: () => "{He} has eleven patients and eight beds, and is eating {his} lunch in the evening." },
  { m: "thinking", k: "own", w: 3, role: "medic", t: () => "A boy has asked {him} today whether {he} has ever made a mistake. {He} said yes, and has thought about it since then." },
  { m: "tired", k: "own", w: 3, role: "merchant", t: () => "{He} has bought forty umbrellas, and it has not rained for a month." },
  { m: "guarded", k: "own", w: 3, role: "merchant", t: () => "Somebody has been paying with false coins. {He} bites into every one now, and has lost a corner of a tooth." },
  { m: "worried", k: "own", w: 3, role: "guard", t: () => "{He} has counted everybody who left through the gate today, and one person has not come back yet." },
  { m: "thinking", k: "own", w: 3, role: "guard", t: () => "{He} is supposed to become the captain of the night watch, and would rather not." },
  { m: "tender", k: "own", w: 3, role: "elder", t: () => "{He} has found a kitten and says that it is only staying until the weekend. It has a name already." },
  { m: "content", k: "own", w: 3, role: "elder", t: () => "{He} is knitting something long. It was meant to be a scarf for one person." },
  { m: "brave", k: "own", w: 3, role: "apprentice", t: () => "{He} has been laughed at because {his} clone had only one ear. “But it had one!” {he} says." },
  { m: "worried", k: "own", w: 3, role: "apprentice", t: () => "{He} wants to know whether you were ever afraid of the dark." },
];
/* every answer: [the button, what it asks for, [when it suits them, twice], [when it does not, twice]] */
export const REPLY = {
  you: [["Tell {him} what really happened", "trust 2", ["{N} listened to the end, and asked only one question. {He} knows more about your work now than most people do.", "You told it from the beginning, with the part that you usually leave out. {N} has not repeated it to anybody."], ["{N} had expected a better story, and was a little disappointed.", "{N} had to serve somebody in the middle of it, and then did not ask how it ended."]],
    ["Say that you may not talk about it", "wait 2", ["{N} nodded, and talked about something else. {He} likes it that you can keep a secret.", "“Good,” said {N}. “Then I know that you don't talk about me either.”"], ["{N} says that everybody else tells {him} everything.", "{N} had already told two people that you would tell {him}, and was embarrassed."]],
    ["Make it sound better than it was", "bold 2", ["{N} laughed until {he} had to sit down, and will tell it to everybody.", "By the evening the whole street knew the story, and in the last version there were forty of them."], ["{N} did not believe a word, and said so.", "“I've heard it differently,” said {N}, and waited."]]],
  glad: [["Tell {him} everything", "kind 1,trust 1", ["It took an hour. {N} was as happy as if it had happened to {him}.", "{N} wanted to hear one part twice, and wiped {his} eyes both times."], ["{N} was happy for you, and had to go back to work after a while.", "{N} said that it was good news, and then talked about {his} own back."]],
    ["Invite {him} to your home", "trust 2", ["{N} came in the same week, with far too much food.", "{N} came on the next evening in {his} best clothes, and stayed until midnight."], ["{N} thanked you, and never found the time.", "{N} said yes, and forgot it."]],
    ["Say that there was not much to it", "wait 1,trust -1", ["{N} said that this is how the best things are.", "{N} grinned, and did not ask any further."], ["{N} thinks that you did not want to tell {him}.", "“Well,” said {N}. “You could at least smile.”"]]],
  loss: [["Tell {him} about the one who died", "trust 2,kind 1", ["You talked for a long time. {N} has remembered every word of it.", "{N} had known one thing that you did not know, and told it to you."], ["{N} did not know what to say, and stayed until you had finished.", "{N} listened, and could not find the right words. It did not matter."]],
    ["Say thank you, and sit down", "wait 2", ["The two of you sat there for half an hour. Afterward it was a little easier.", "{N} went on working next to you and did not say anything. It was what you needed."], ["{N} waited with you until you got up again.", "{N} brought you something to drink, and then did not know where to look."]],
    ["Say that you have to go", "bold -1,trust -1", ["{N} let you go, and left something to eat in front of your door that evening.", "{N} said that you can come back at any time, and that it does not have to be daytime."], ["{N} looked after you until you had reached the corner.", "{N} nodded. You could see that {he} would have liked to say something else."]]],
  own: [["Listen, and ask about it", "kind 1,wait 1", ["{N} had wanted to tell somebody for days, and thanked you for listening.", "It took a while, and in the end {N} had found the answer without your help."], ["{N} said that it was nothing, really, and talked about something else.", "{N} had said everything there was to say about it in the first sentence."]],
    ["Say what you would do", "bold 1,wonder 1", ["{N} thought about it, and said that you might be right.", "{N} tried it in the same week, and it worked."], ["{N} had only wanted to tell somebody, and did not need advice.", "“That's what a shinobi would do,” said {N}, and did not mean it kindly."]],
    ["Stay for an hour and help", "kind 2", ["The two of you got a lot done, and {N} has told everybody who helped {him}.", "You stayed until it was finished. {N} did not let you go without dinner."], ["It took {N} longer with you than without you, and {he} was too polite to say so.", "{N} let you hold things for an hour. You are not sure whether it helped."]]],
  gossip: [["Ask {him} to tell you more", "wonder 2", ["{N} knew a lot more, and enjoyed telling it. You know now what the street is talking about.", "{N} pulled you behind a curtain to tell you the rest."], ["{N} had already told you everything {he} knew.", "{N} noticed that you wanted to know it a little too much, and said nothing else."]],
    ["Say that you will look after it", "kind 2", ["You went there on the same day. {N} has heard about it, and is glad that {he} told you.", "You went there, and it was not as bad as {N} had thought. {N} is glad that somebody asked."], ["{N} said that it was not that important.", "“I didn't mean you,” said {N}."]],
    ["Say that it is nobody's business", "trust 1,wonder -2", ["{N} was quiet for a moment, and then said that you were right.", "“True,” said {N}, and asked how you are instead."], ["{N} was offended, and swept the floor until you left.", "{N} said that {he} had only wanted to be nice."]]],
  past: [["Tell {him} what you remember", "trust 1,kind 1", ["Each of you knew something that the other one did not know. You laughed more than you had expected.", "You remembered the same afternoon, and each of you had been on the other side of the street."], ["{N} remembered it differently, and the two of you did not agree on anything.", "It turned out that you had been thinking of somebody else."]],
    ["Ask {him} what it was like then", "wonder 1,wait 1", ["{N} told you about the time before you knew each other. Some of it was very different from what you had thought.", "{N} took down a box with drawings, and you looked at them until it was dark."], ["{N} said that it would take too long today.", "“Cold,” said {N}. That was all."]],
    ["Say that a lot has changed since then", "wait 1", ["“Not everything,” said {N}, and looked at you.", "“For the better, mostly,” said {N}. “We just forget that part.”"], ["{N} agreed, and neither of you said anything else.", "{N} said that people have said that at all times."]]],
  world: [["Say what you know", "trust 2", ["It was not much, and not all of it was good. {N} said that {he} sleeps better when {he} knows.", "You told {him} what you may tell, and {N} understood the rest."], ["{N} knows now what you know, and is more worried than before.", "{N} had already heard it from somebody else, with more details."]],
    ["Say that it will be all right", "kind 1,trust -1", ["{N} knew that you cannot know that, and was glad that you had said it.", "“Then I'll believe that until Friday,” said {N}."], ["“You always say that,” said {N}.", "{N} looked at you as if you were very young."]],
    ["Ask what {he} needs", "kind 2", ["{N} needed firewood. It took you two evenings, and there is enough for the winter now.", "{N} said that {he} has everything, and then remembered the door. You repaired it together."], ["{N} said that others need it more.", "“Quiet,” said {N}, and laughed, and it was not quite a joke."]]],
  mem: [["Say that you remember it as well", "trust 1,kind 1", ["You told it together, and each of you knew the half that the other one had forgotten.", "{N} had kept something from that day, and showed it to you."], ["{N} remembers it better than it was, and you did not say anything.", "You had to admit that you had forgotten most of it."]],
    ["Say that anybody would have done it", "wait 1,bold -1", ["“Nobody else did,” said {N}.", "{N} shook {his} head, and did not argue about it."], ["“That's true,” said {N}, and it took you a moment to see that {he} was joking.", "{N} said that you should learn to take a compliment."]],
    ["Ask whether there is anything to do now", "kind 2", ["There was. You carried four boxes, and {N} made tea.", "{N} had been waiting for that question for weeks. It took you the whole afternoon."], ["There was nothing to do, and {N} made tea all the same.", "“Sit down for once,” said {N}."]]],
};
/* how somebody says goodbye, by what they are like. Not every time */
export const BYE = {
  loyal: ["“You know where to find me,” {he} said when you left.", "{He} walked you to the corner, as {he} always does."], stubborn: ["{He} would not let you pay for anything.", "“I'd have managed alone,” {he} said, and did not mean it."], curious: ["{He} had eleven more questions, and you answered four of them.", "{He} wanted to know what you have in your left pocket. You showed it to {him}."],
  merciful: ["{He} gave you something to eat for the way.", "{He} asked you twice whether you were all right."], jealous: ["“Don't tell the others that I've told you,” {he} said.", "{He} asked how often you visit the others."], reckless: ["{He} knocked over a pot while {he} was waving.", "{He} had to run, because something was burning."],
  patient: ["{He} had time, and so did you.", "{He} was still standing there when you looked back."], charming: ["You were still smiling when you reached the corner.", "{He} told you that you look well, and you almost believed it."], blunt: ["“You look terrible, by the way,” {he} said when you left.", "“Go home,” {he} said after a while. “You're in the way.”"],
  greedy: ["{He} tried to sell you something on the way out.", "{He} counted the cups after you had left."], gentle: ["{He} had closed the window, because {he} had noticed that you were cold.", "{He} spoke so quietly that you had to lean forward the whole time."], suspicious: ["{He} looked out into the street before {he} let you go.", "{He} asked who had seen you come in."],
};
/* what they are doing when you come. The ones by how well known you are stand in data/street.js, and come in between */
export const HELLO = {
  cook: ["{He} is cutting spring onions, and does not look up until {he} has finished.", "Steam comes out of the stall, and somewhere in it {he} is singing.", "{He} has just closed, and opens again for you.", "{He} puts a bowl in front of you before you have sat down.", "{He} is arguing with a pot that does not want to come clean."],
  teacher: ["The last children are running out as you come in, and one of them has forgotten a shoe.", "{He} is wiping the board, and has chalk in {his} hair.", "{He} is sitting on one of the small chairs with {his} knees at {his} ears.", "{He} is counting kunai, and one is missing.", "{He} waves you in and goes on reading for a moment, because the sentence is so good."],
  smith: ["{He} holds up a hand and finishes three more blows before {he} says hello.", "It is so hot in the forge that you stay at the door.", "{He} is sitting outside with a wet cloth on {his} neck.", "{He} is sharpening kitchen knives today, forty of them.", "{He} throws you a pair of gloves without a word, and you hold the other end."],
  veteran: ["{He} moves over to make room for you before {he} has seen who it is.", "{He} is feeding two pigeons and is not on good terms with a third one.", "{He} has fallen asleep in the sun, and you wait until {he} wakes up.", "{He} is polishing a medal, and puts it away when {he} sees you.", "{He} raises {his} stick to say hello."],
  medic: ["{He} is sitting on the back steps with a cup of tea that has gone cold.", "{He} is folding sheets, and hands you the other end.", "{He} comes out with rolled-up sleeves and breathes in as if {he} had not done that all day.", "{He} looks at your hands before {he} looks at your face.", "{He} is asleep standing up, and says that {he} is not."],
  merchant: ["{He} is counting, holds up a finger, and goes on counting.", "{He} is unpacking crates, and there is straw everywhere.", "{He} calls out a price to you before {he} recognizes you, and then a lower one.", "{He} is sitting on a sack and eating the apples that nobody wanted.", "{He} is writing a letter to somebody who has not paid, and asks you how one spells “immediately”."],
  guard: ["{He} is standing in the rain under a roof that is two feet wide.", "{He} lets a farmer pass, and then has time for you.", "{He} is eating {his} lunch with one hand on the spear.", "{He} writes your name into the book, looks at it, and crosses it out again because you only wanted to say hello.", "{He} is telling two Genin where they can go and where they cannot."],
  elder: ["{He} is sweeping in front of a house that is not {his}.", "There are four cats on the steps, and {he} introduces you.", "{He} has seen you from the window, and the tea is ready.", "{He} is hanging up washing and talks to you from behind a sheet.", "{He} calls you by the name of somebody else, and corrects {himself}."],
  apprentice: ["{He} jumps down from a wall that is higher than it should be.", "{He} is out of breath, because {he} has run all the way from the Academy.", "{He} is standing on one leg, and has been doing it for an hour.", "{He} pretends that {he} was here by chance.", "{He} has a plaster on each knee and is proud of both of them."],
};
/* what somebody remembers of a request that you have fulfilled */
export const MEMO = {
  "cook:rush": "You carried bowls for me at the festival until midnight", "cook:racket": "You stood in front of my stall when three men wanted money from me", "cook:bowl": "You let me name a bowl after you",
  "teacher:lecture": "You answered the questions of my class for two hours", "teacher:demo": "You showed my class a real technique, four times and slowly", "teacher:speech": "You spoke at the graduation of my class",
  "smith:test": "You tried out a blade for me before I sold it", "smith:ore": "You went down into the mine for me, although something was living in it",
  "veteran:story": "You listened to the story that I had never told anybody", "veteran:grave": "You walked to my friend's grave with me", "veteran:drill": "You trained the Chunin with me, and they did what you said",
  "medic:ward": "You sat with my patients for a week when all of us were exhausted", "medic:herb": "You climbed a cliff to get an herb for me",
  "merchant:haggle": "You sat in the corner while I talked to the river traders", "merchant:escort": "You guarded my wagons on the road", "merchant:hall": "You opened the market hall for me",
  "guard:shift": "You took my night at the gate when my child had a fever", "guard:spar": "You fought me after work, and it was fun", "guard:wall": "You believed me about the man on the wall when nobody else did",
  "elder:cat": "You looked for Mochi until you had scratches on both hands", "elder:shrine": "You cleaned the old shrine with me", "apprentice:teach": "You showed me a technique until it worked", "apprentice:throw": "You watched me throw until it was dark", "apprentice:exam": "You came to my Chunin Exams",
};
/* where they stand when you stop by, and what is around them */
