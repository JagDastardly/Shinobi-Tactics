/* The long version of the changelog, from 14 on: grouped, and saying why.
   GROUPS sorts the notes in changelog.js by their place in the list. DETAILS is written out in full where a version
   needs more than its notes: { version: [[heading, [[name, what, where or why], ...]], ...] } */
export const GROUPS = {
  "18.0": { why: "Teammates were a name and a number. Now they are the people you spend your best years with, and they have opinions about it.", New: [0, 1, 2, 3, 4, 6, 7, 11, 12, 13, 14], Changed: [5, 8, 9, 10, 17, 20, 21], Fixed: [15, 16, 18, 19] },
  "17.0": { why: "Strong characters were running out of new things to do with their strength, so this one was about choosing how you fight.", New: [1, 2, 3, 4, 10, 11, 12, 13, 14, 19], Changed: [0, 5, 6, 7, 8, 9, 15, 16, 18, 20], Fixed: [17, 21, 22] },
  "16.0": { why: "Families were a list of names. Now they are something you build and hand on.", New: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], Changed: [0, 11, 12] },
  "15.0": { why: "Everybody ended up strong at everything. Grades, limits and traits make two lives different from each other.", New: [0, 1, 3, 4, 5, 7, 10], Changed: [2, 6, 8, 9, 11, 14], Fixed: [12, 13] },
  "14.3": { why: "The older drawings came from several places and did not match.", New: [0, 4, 5, 6, 7, 9], Changed: [1, 2, 3], Fixed: [8] },
  "14.2": { why: "You could not choose what you looked like, and nobody else had a face either.", New: [0, 1, 2, 4, 5, 8, 9, 10, 11, 12, 13], Changed: [3, 6, 7] },
  "14.1": { why: "Fights came down to who had the bigger number. Where you stand matters now.", New: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], Changed: [11] },
  "14.0": { why: "One good technique used to win every fight.", New: [0, 1, 2, 3, 5, 8, 9, 10, 12, 13, 14, 15, 16, 17], Changed: [4, 6, 7, 11] },
};
export const DETAILS = {
  "18.0": [
    ["New", [
      ["Your squad", "Two teammates and a sensei, each with a role, a nature, a temperament, a Ninja Way they tell you once they trust you, and often a clan. They train, rise in rank and have their own strength.", "Character, Relationships"],
      ["Trust and Respect", "Trust is whether they like you, and moves with time spent and what you choose. Respect is whether they would follow you, and moves towards how capable you look. Both fade if nobody keeps them up.", "Character, Relationships"],
      ["Who comes", "Will come, Reluctant or Will not come, with the reason. Somebody reluctant hangs back in a fight. You can insist, and it will cost you.", "The mission board, and Relationships"],
      ["Who goes with you", "Two places, and a third for your sensei while you are new. Anybody in your life who can fight may be asked, and everybody who cannot come says why. Somebody who falls beside you is really at risk, whoever they are.", "The mission board, Relationships, or More"],
      ["Their techniques", "Somebody brings two to four, by how strong they are. On the field you use them on their turn. In a duel they use the one that suits the opponent best, and a healing technique makes Mend work better.", "Who Goes With You, Techniques"],
      ["Teaching a technique", "Show somebody one of yours, if it suits their nature and they can manage it. They keep it for good.", "Their techniques"],
      ["Six things to do about it", "Advise, teach, push, ask what is wrong, make amends, or give them room. Each shows its odds and what it costs.", "Press a teammate"],
      ["Something to live with", "Two people who do not get on, an injury nobody mentioned, reports to the tower, money missing from the box, a clan that wants somebody home, and six more. Nearly half of squads have none of them.", "During a squad's years"],
      ["Breaking points", "It takes a grievance, a year of warning and a chance. What happens depends on who they are: a transfer, a fight, a complaint, a sale, a night at the gate, a headband handed back, or a rescue nobody asked for.", "During a squad's years"],
      ["Pair techniques", "Needs a great deal of trust, real respect, and a few fights side by side. In a duel it is your joint technique. On the field they join in when you hit somebody they can reach.", "Press a teammate"],
      ["What the clans think", "A clan remembers whether you carried one of theirs home or finished the mission first. A grateful clan will stand between you and a feud.", "Family Feuds"],
      ["Clothes and hair", "Nine haircuts, a toggled greatcoat and orange eyes. Thirteen coat patterns: two free, ten for Deeds, and one for the Akatsuki, who all wear it now. People stand in a way that suits their temperament.", "Appearance"],
    ]],
    ["Changed", [
      ["Feuds", "Six things you can do, in any year. Force works, and every death may harden the ones who are left. When they come for you, you can fight, catch one and talk, go to the law, or let them have it.", "More, Family Feuds"],
      ["Losing somebody", "Teammates used to be able to die on a hidden roll after a lost mission. Now somebody goes down only rarely, and you choose: carry them, treat them, or finish what you came for.", "After a fight"],
      ["The end of a squad", "It ends when promotions, a war, a loss or the years end it. Everybody gets a posting, and may be free when you ask.", "Relationships"],
      ["Music", "It is gone, with its player. The songs belonged to other people.", ""],
      ["Defectors", "Anybody who leaves the village has a page in the Bingo Book, marked as once of your squad.", "World, Bingo Book"],
      ["Moments", "The person a moment is about is drawn beside it.", "Everywhere"],
    ]],
    ["Your saves", [
      ["What carries over", "Lives from 15.0 onwards open and play on. Everybody you know keeps their name, their face, and how close you were.", "Tested with lives from 15.0, 16.0, 17.0 and 17.5"],
      ["What is filled in", "Teammates are given a temperament, a Ninja Way, a role and a nature, worked out from their name so that they never change. Nobody starts out resenting you.", "The first time the life is opened"],
      ["What may look different", "A squad that has been together for years may be counted as finished, with everybody posted elsewhere. They still come when they are free. Members of the Akatsuki wear a new coat. Feuds that were already running go on as they were.", ""],
      ["What does not work", "A life played in 18 is not meant to be opened in an older version. Export a copy first if you want to go back.", "More, Lives and Saves"],
    ]],
    ["Fixed", [
      ["The tea shop", "Refusing to sign the discharge always ended in the hospital, with nothing to be done. There is a surgeon now.", ""],
      ["Famous kills", "The announcement could stay on the screen for good, and even come back after a reload.", ""],
      ["Power Capacity", "The window showed how many rare powers you could hold, and Destiny could be worked out from it. It shows only what you have.", "Character, Hidden Arts"],
      ["Feuds", "A family that had already sworn a feud could swear a second one.", ""],
    ]],
  ],
  "17.5": [
    ["New", [
      ["A Character page", "Everything about you is in one place, in six tabs. Your traits and Your Nindō are always at the top.", "Character"],
      ["Your Ninja Way", "Twelve to choose from when you become a Genin, with your own motto if you like. It lasts for life. Six of them can be broken, only by choosing something marked “This breaks your Ninja Way”, and then confirming it. Losing a fight or being captured never counts.", "Character, Your Nindō"],
      ["Something good and something bad", "Everybody is born with a gift and a flaw now. About one person in eight used to have neither.", "Character, Overview"],
      ["Temperaments", "At four you choose one of three. It opens choices in scenes, and changes how people take to you. It never adds raw strength.", "Twelve in all"],
      ["Twenty-seven new traits", "Each one says what it does, how it changes, and how a bad one fades. Drinking, gambling and homesickness come from a life, never from birth.", "Character, Overview"],
      ["Winning is not killing", "When you beat somebody the world knows by name, you decide what happens: finish it, take them alive, make them talk, or let them go. It used to be decided for you.", "After the fight"],
      ["More ways to answer an attack", "Breaking News lets you go after them, follow them, talk to them if they have a reason to listen, send a team to drive them off or to bring one back, or help the wounded instead.", "World"],
      ["Surrender", "From the second turn, when the opponent would accept it. You live, and it costs money and standing.", "In a fight"],
      ["A tutorial", "Eight short chapters that open as you reach them. Take all of it, only the basics, or none.", "Options, Gameplay"],
      ["A Guide", "Every word the game uses, explained, with a search box. Pointing at a word shows the same text.", "More"],
      ["Twenty-two new Deeds", "Six are hidden. They show a name and a hint until somebody in the family earns one.", "Chronicle, Deeds of the Age"],
      ["Start at four", "Skip the first years for new lives. They are answered for you and written into your Personal History.", "Options, Gameplay"],
      ["Accessibility", "Three text sizes. Every window works from a keyboard and is announced to a screen reader. Nothing relies on colour alone.", "Options, Accessibility"],
    ]],
    ["Changed", [
      ["Hidden Arts", "Special and Powers were two windows for the same thing. Bloodlines, tailed beasts, curse marks, Sage Mode and forbidden techniques are together now.", "Character, Hidden Arts"],
      ["Plain names", "Menus say what is inside them. The old names still work in the search box under More.", "Everywhere"],
      ["Appearance", "Your character and Save stay on screen. You choose one part at a time, and locked things can be hidden.", "Character, on your portrait"],
      ["Unlocks", "Some belong to you, and some to your family. Headbands come with becoming a Genin. Nothing a family had is gone.", "Appearance, Unlocks"],
      ["The first years", "No time to spend from birth to three, and a little at four and five, all of which can be used. The first years used to hand out points that nothing would take.", "Home"],
      ["Windows stay open", "Running out of time stops you doing something. It no longer stops you reading about it.", "Everywhere"],
      ["Options", "Four tabs: Gameplay, Display, Accessibility and Sound.", "More"],
      ["Instinct", "The sense that reads how people move now comes half from the fights you have won. It used to be Intellect alone.", "Character, Skills, Senses"],
    ]],
    ["Fixed", [
      ["Feuds with your own clan", "Your own clan cannot swear a feud against you, nor can a clan with nobody left. People who had wronged their own families are not avenged by them, and sometimes somebody thanks you.", "Reported by a player"],
      ["Traits by accident", "Setting only aptitudes, or pressing Clear, used to leave you with no traits, without saying so."],
      ["Text", "Nothing is smaller than 12 pixels. About a quarter of the Character page used to be."],
      ["Two windows, one name", "Three pairs of windows shared a title. Every window has its own now."],
    ]],
    ["Where did it go?", [
      ["What you are made of", "Skills and Overview", "Character"], ["Special, and Powers", "Hidden Arts", "Character"], ["Ninja path", "Career, Allegiance, Hostile Operations and Your Nindō"], ["What you bring", "Battle Techniques", "Character, Combat"], ["Habits", "Battle Habits", "Character, Combat"], ["Your own technique", "Signature Technique", "Character, Combat"], ["Masteries", "Skills", "Character"],
      ["What you believe, so far", "Outlook", "Your Nindō"], ["Your way", "Ambition", "Your Nindō"], ["Body and work", "Lasting Injuries, and Career"], ["The mirror", "Appearance"], ["Everyone", "People You Know", "Character, Relationships"], ["Your line", "Lineage", "Character, Relationships"], ["Battle mode and difficulty", "Options, Gameplay"],
      ["The Proving Ground", "Practice Battles", "Explore"], ["The Scroll Broker", "Scroll Shop", "Explore"], ["Emigrate, defect, pardon, found a village", "Allegiance", "Career"], ["Strikes, assaults and coups", "Hostile Operations", "Explore"], ["The Clans", "Clan Members, and Clan Relations"], ["Everything ongoing", "Ongoing Matters", "World"], ["Your whole life", "Personal History", "Chronicle"], ["The story of this save", "World Timeline", "Chronicle"], ["The Records", "Kage and Ages", "Chronicle"],
    ]],
  ],
};
