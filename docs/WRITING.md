# How the game talks

The voice is plain and serious. It tells what happened, to whom, and why, in whole sentences. If a moment is strong, it is strong because of what led to it, and the text does not have to help. `npm run words` checks what a machine can check. The rest is judgment.

## The test

Read the line once as somebody who sees only this line and has never played.

1. Who is it about?
2. What happened, and why?
3. What came of it, or what can I do now?

If one of these has no answer, the line is not finished. Then read it for sound. If it would fit on a film poster, write it again.

## Clear before beautiful

The first question to every line is: **is it clear what is happening?** A plain word for a strong thing ("a roaring fire") is welcome now and then. A picture that somebody has to solve is not. When a scene has to be dramatic, the drama comes from what somebody wants, what it costs them and what they do, and from the order in which the reader finds out. It never comes from the words.

You do not have to explain who, what, when, where, why and how in every line. You have to know all six yourself while you write it, so that no line contradicts them, and somebody who reads the whole scene can answer them.

A great moment is told in this order: what it looks like it will be, one beat in which nothing happens, what somebody does, and how the others look at it. Say each of these in one plain sentence.

## Say what happened

1. **The cause comes first, then the result.** Say who does it, and to whom. "The money arrived a day too late, and Riku was killed."
2. **The last sentence says what came of it, or there is no last sentence.** Most trouble sits there: a remark that sums up, lands a blow or is only charming. Take it out and look whether something is missing. If the result is missing, that is what belongs there.
3. **Leave nothing to guess.** "Something dark", "for now", "or so it seems", "neither will say why" and every line that only hints are cut or answered. A secret is fine. Then the line says plainly that it is one, and how somebody could find out.
4. **Do not tell the player what to feel, or what everybody thinks.** No line says that a moment matters. "Nobody left satisfied" becomes: "None of the five got the borders they had asked for."
5. **Say only what is known.** Every fact comes from something the game has recorded, or is something that nothing later can contradict. A guess belongs to a person: "Rei thinks that the driver warned them." Promise nothing that the game does not remember.
6. **A line stands by itself.** Somebody who reads it in the log a year later can tell who it was, what the problem was, what was done and how it ended.
7. **Join sentences that belong together,** with because, but, so, when or after. A line cut short to sound heavy is drama. So is a sentence that is turned around for effect ("the one who came out was the one with rank").
8. **Use the ordinary word.** People are killed, go missing, are promoted. Reports are not "one line long", and nobody is "in the ground". Do not describe a thing by what it is not.

## Results and what happens next

When a line tells the player what came of a choice, a fight, a year or a talk, it is a report and not a scene.

1. **The first sentence is the result.** It worked or it did not, somebody said yes or no, somebody is dead, free, promoted or gone. "It worked. Rei and Sota are friends again, and both of them are grateful to you."
2. **Then what it means for you:** who trusts you more or less now, what you gained or lost, what you can still do, and when.
3. **Then at most one small detail,** and only if it is true and tells something about that person. A result that is only a detail ("He put the cup down and looked at the river") leaves the player to guess. It is wrong, however pretty it is.
4. **A refusal says so,** and says whether you can ask again.
5. **If the game changes something, the line says it.** If the line says something, the game has changed it.

## Names and buttons

9. **A name says what the thing is.** One to three words, a noun: Type, Release, Effects, Form. Never a question or a clause. Techniques, skills, traits, steps and terms are written like titles: "Will of Fire", "Spar with Your Squad".
10. **The same thing has the same name everywhere:** on the button, in the log, in the guide and in the changelog. People and offices are called what they are: the Hokage, the council, the mission desk.
11. **A description starts with what the thing is or does.** It makes sense to somebody who cannot see the name.
12. **A button says what you do. Its note says what it costs, what it can bring, and what happens if it fails.** A choice whose result cannot be guessed is a coin, not a choice. If one answer is always right, the others need something of their own.
13. **A hint can be used.** A riddle that helps nobody is not a hint.
    **A label is one word, or two or three.** "Thrifty", not "careful with money". The sentence that explains it goes underneath. A word for a person says whether it does them good or harm: somebody who holds on to money is thrifty, and somebody who holds on to it and is stern as well is stingy.
    **Use the word that everybody has for it.** Your grandmother, not your mother's mother. Your classmates, not the others of your year. A favor, not something that somebody owes you. If the everyday word leaves something out, such as the side of the family, that belongs on the page of the person or shows when somebody points at it. All words for who people are to each other are in `data/callings.js`.

    **Nobody in the story is only a name.** “Daichi Mori was killed on a mission” says nothing to somebody who has forgotten who that was. “Your classmate Daichi Mori was killed on a mission” does. `systems/introduce.js` adds this to every new line of the story, so a line can be written with the name alone. It leaves out what the player did, what people say in quotes, famous people, and whoever was introduced in the last four years. Bad news always says it.
    **A button is something that a person would say or do.** "Toughen up", not "become more hard".
    **A locked button says what it is waiting for.** "From the age of twelve", "You need a teacher who can do this". A gray button with no reason is a dead end.
    **A link says where it leads.** No arrows, and no "more".

## People

14. **People talk like people.** One thought, in the words of somebody of their age and temperament, with "don't" and "I'll". Somebody who speaks formally has a reason, such as a rank or a report. Nobody speaks in proverbs, explains the scene, or says the name of a button. The narrator uses no short forms.
    **The narrator speaks to you, and is not one of us.** "Your village has lost two miles", not "we have lost two miles". "We" belongs between quotation marks.
    **Who hears this line?** The same sentence can be right for a Genin and nonsense for a Kage. "The Kage's office has asked you" cannot be said to the Kage. If something only happens to people who take orders, mark it: `kage: false` on a scene, `unlessKage(...)` on a small line (`core/leads.js`).
15. **Say what somebody does, not what they are like.** "He cheers the other two up on the way back", and not "nobody notices how quiet he is".
16. **Odd details are rare.** One goose that is angry is charming in a whole life. One in every line is a machine talking. The same goes for jokes: a line that can come up often is plain, or there are several of it.
17. **Kindness and customs do not have to prove a point.** Not everybody you helped comes back to repay you, and a dangerous village may have an ordinary lunch.
18. **A past that is told is written like something that happened.** Names, a year, what somebody did, and what it has led to: "In 1012 Daichi left his team behind at the border, and Ren lost a leg there. They have not spoken since." Not "there is bad blood between them".
19. **What somebody says comes from what they know.** Who were they with, what have they heard, and what happened between the two of you? If the answer is nothing, they talk about something else.

## Craft

20. **What happened is decided first and written down as a fact, and the sentence is made from it.** No rule may look into a sentence to find out what happened.
21. **Count people.** Use the living members of a squad by name. Do not write "all three" unless the code has counted three.
22. **Each place has its own way of speaking.** Training is short, fights are physical, the newspaper reports, a court is formal, and the interface explains. None of them is a poem.
23. **No em dashes.** A full stop, a comma or a colon.
24. **Cut before you rewrite.** Many lines were good one sentence earlier.
25. **American spelling,** and a name for a person where "he" or "she" could be two people. In scenes, `{he}`, `{him}`, `{his}` and `{himself}` are filled in for whoever the scene is about.

26. **Plain American English, the way somebody would tell it.** "Somebody you know", not "somebody whom you know". "The day he woke up", not "the day on which he woke up". "A house where nobody lives", not "in which". A text does not stand on a page: it is on it, or the letter says it. "Anymore" and "forever" are one word. Read the sentence aloud, and if you would not say it like that, change it.

## Old lines, and what is wrong with them

| Before | After | Why |
|---|---|---|
| Three genin went in and one came out, and the one who came out was the one with rank. | A squad of three went into the forest, and only its leader came back. | Turned around for effect (7) |
| died in the field, and the report is one line long | was killed in battle, and nobody saw how | The report tells nothing about him (8) |
| Two villages have exchanged prisoners at a bridge neither will name. | Kumogakure and Iwagakure have exchanged eleven prisoners. The place is secret, because both fear an ambush. | Hints and does not say why (3) |
| Every clan in the country is buying and none of them are saying why. | The clans are buying steel, because they expect a war with the Land of Earth. | A cause that the game does not have (3, 5) |
| They brought the body home, which no bounty collector has ever done. | They brought the body home to the family, although the bounty was already paid. | Claims something about everybody (4) |
| A body rebuilt as someone else's container, fighting it the whole way. | He was changed as a child so that an Otsutsuki could take over his body. He tries to stop it. | Cannot be understood without knowing the series (6) |
