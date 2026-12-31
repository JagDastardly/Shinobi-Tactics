/* What people feel in the large scenes: the parts of the Chunin Exams (data/examScenes.js), and the three days in data/trials.js. "id feeling", with the words of data/moods.js. After "+3" stands what
   changes when somebody has looked at it for three seconds. The last part is for the single days: with a sensei (data/geninDays.js), with a team of your own (data/commandDays.js) and at the court of the daimyo (data/court.js), each by its title. Whoever is not named is at rest. What each of them shows of it depends on who they are (systems/feelings.js) */
const LINES = `
Community:Three Rooms, One Result|me thinking,a worried,b worried
Community:The Rope|me worried,a worried,b afraid,rival resolved,rival2 thinking
Community:Team Against Team|me resolved,a resolved,b resolved,rival resolved,rival2 guarded
Compassion:The List|me thinking,chief guarded
Compassion:People to Find|me worried,b worried,hurt pain
Compassion:An Opponent Who Cannot Yield|me worried,hurt pain,guard guarded
Freedom:An Empty Page|me thinking,chief rest
Freedom:Open Country|me content,a content,b thinking,old thinking
Freedom:A Fight with Your Own Rules|me resolved,rival resolved
Strength:The Stone|me resolved,a pain,b pain,chief guarded
Strength:The Pass|me resolved,a tired,b tired
Strength:Single Fights|me resolved,rival resolved
Secrecy:A Paper That Nobody Can Solve|me thinking,a worried,b thinking,chief guarded,guard guarded
Secrecy:Hunters in the Fog|me guarded,a afraid,b guarded,hunter guarded
Secrecy:A Question About Your Team|me worried,a guarded,b guarded,chief guarded
Order:An Order with a Mistake|me thinking,chief guarded
Order:Four Posts|me guarded,a guarded,b tired,child afraid
Order:The Trial|me thinking,guard guarded,child afraid,chief guarded
Duty:A Thousand Names|me sad,a tired,b sad
Duty:The Message|me thinking,old worried
Duty:Five Strangers|me guarded,rival guarded,rival2 thinking,child worried,b worried,guard guarded
Endurance:Night Watch|me tired,a tired,b tired,chief guarded
Endurance:Water for Two|me worried,a worried,b tired,hurt pain
Endurance:The Last One Standing|me pain,a pain,rival pain,b resolved
Craft:The Broken Lock|me thinking,a worried,b thinking
Craft:The Crossing|me worried,a resolved,b afraid
Craft:Exchanged Weapons|me surprised,rival surprised
Knowledge:The Code|me thinking,a thinking,b worried,old content
Knowledge:The Ruins|me surprised,a content,old thinking
Knowledge:The Plan|me thinking,chief guarded,client thinking
Trade:The Client|me thinking,client guarded
Trade:The Cart|me guarded,a guarded,b tired,child content
Trade:The Bodyguard|client afraid,me resolved,hunter resolved,guard guarded
Faith:The Shrine|me sad,old tender
Faith:The Pilgrims|old thinking,child tired,client worried,me guarded,a guarded,b guarded
Faith:The Oath|me resolved,rival resolved,chief guarded
yard:clone|me worried,me2 worried,kid1 surprised,T thinking
yard:change|kid1 surprised,kid2 content,T surprised
yard:log|me resolved,T guarded,kid1 content,kid2 content
yard:rope|me worried,T thinking
yard:targets|me resolved,T rest
yard:map|me thinking
yard:dunes|me worried
yard:pier|me thinking,T rest
yard:gorge|me worried,T guarded
yard:stone|me resolved,T thinking
yard:letter|me thinking,T content
yard:fall|me worried
yard:grass|me worried,R sad
yard:fire|me resolved,T rest,R worried
yard:box|me thinking,T content
yard:spring|me thinking,granny content
yard:leaves|me resolved,T thinking
yard:flag|me resolved,T guarded
yard:arm|me worried,T worried,R pain
yard:fight|me resolved,R resolved,T guarded,kid1 surprised,kid2 worried
yard:up|me glad,R content,T content,kid1 glad
yard:down|me sad,T tender
first:armor|me worried,M worried
first:armor+3|M tender
first:rice|me content,M worried
first:name|own1 guarded,F worried,me worried,V guarded
first:friend|me sad,F sad
first:river|me guarded,O guarded
first:river+4|O tired
first:fog|F afraid,me afraid,V guarded
first:wounded|me worried,O pain
first:pit|V tired,F sad,me sad
first:pit+3|F grief
first:line|own1 resolved,V resolved,F afraid,me afraid,O resolved,foe1 resolved,foe2 guarded
first:up|M relieved,me tired,V content
first:down|M grief,V sad
head:watch|me thinking,V tired
head:letter|own1 worried,own2 guarded,old thinking,me worried
head:offer|me guarded,foe1 guarded
head:map|V guarded,me thinking,E thinking
head:feast|own1 glad,me content,H glad,own2 content
head:field|V guarded,me worried,farmer angry,K2 afraid
head:child|V guarded,me worried,K afraid
head:birds|own1 guarded,V guarded,me thinking
head:truce|me sad,foe1 sad,foe2 grief
head:bridge|own1 resolved,own2 afraid,me resolved
head:shout|own1 resolved,H resolved,me resolved,foe1 resolved,foe2 resolved,foe3 guarded
head:banner|own1 angry,own2 sad,me resolved,own3 pain
head:order|own1 tired,own2 worried,me thinking
head:old|me guarded,white tired
head:hill|own1 worried,V resolved,me resolved
head:duel|V worried,H angry,me resolved,O resolved,foe1 guarded,foe2 guarded
head:up|V content,me resolved,H glad,E content,L content
head:down|me sad,V tender
The First Morning|a surprised,me thinking,b tired,sensei content
A Boy at the Road|child afraid,me guarded,a worried,b guarded,sensei thinking
An Evening in the Rain|a sad,me thinking,b worried,sensei content
A Task Nobody Wants|a tired,b angry,me tired,sensei guarded
Two Hurt, One Stretcher|a pain,b pain,me worried
A Thief of Medicine|girl afraid,me thinking,a guarded,b worried
The Order That Did Not Come|client worried,me thinking,a worried,b thinking
The Third Round|a tired,me resolved,b pain,sensei content
A Letter You Should Not Read|me worried,a thinking,b surprised
The Late Team|chief angry,me guarded,a guarded,b ashamed
The Watch at the Gate|me tired,a content,b tired
The Long March|b ashamed,a tired,me worried,sensei thinking
A Broken Bridge|me thinking,a worried,b thinking
The Question in the Archive|me surprised,a tired,b tired
The Client Who Cannot Pay|old ashamed,me thinking,a thinking,b worried,sensei content
The Bell on the Mountain|old content,me tired,a content,b tired
The Ferry That Did Not Come|a worried,b thinking,me thinking,old worried
A Fight That Is Not Yours|old angry,old2 angry,me guarded,a guarded,b worried,local1 resolved
The Genin Who Did Not Sleep|a guarded,me worried,b tired
The Wrong Man|old afraid,me thinking,a worried,b guarded
Rain on the Pass|b pain,a worried,me worried,old worried
An Order You Do Not Like|me sad,a worried,b guarded,old2 worried
The One Who Is Better|me thinking,a resolved,b content
An Audience|me guarded,ct:d tired,ct:t guarded,ct:c guarded
The Cat of the House|me thinking,ct:h sad,ct:t tired
Two Houses and One Mill|ct:d tired,me thinking,x1 angry,x2 angry
A Dinner for a Guest|ct:d worried,ct:m guarded,x1 content,me guarded,ct:c angry
A Knife in the Kitchen|me guarded,guard worried,x1 afraid,x2 worried,ct:c resolved
The Way to the Temple|guard guarded,ct:d content,me guarded,ct:p content
The Young Guard|me thinking,x1 ashamed,ct:c angry,ct:p worried
{h} Wants to Train|me thinking,ct:h resolved,ct:c guarded
The Gift That Was Missing|me worried,x1 afraid
A Border on Two Maps|guard guarded,me thinking,x1 resolved,x2 guarded
What Was Said at Night|me surprised,x1 ashamed
The Wrong Bow|me ashamed,x1 surprised,x2 angry,guard guarded
How Many Shinobi Is Enough|ct:d thinking,ct:c guarded,me thinking,ct:t resolved
A War on Paper|ct:h glad,me surprised,ct:p worried
A Letter from Your Kage|ct:d angry,me worried,ct:t guarded
Hired by Both Sides|me thinking,ct:m glad,x1 angry,x2 angry
`;
const TABLE = {}; LINES.trim().split("\n").forEach((l) => { const [k0, v] = l.split("|"), [k, at] = k0.split("+"), o = TABLE[k] || (TABLE[k] = { feel: {}, then: [] }), f = Object.fromEntries(v.split(",").map((q) => q.trim().split(" "))); if (at) o.then.push([+at, f]); else o.feel = f; });
/* gives the scenes of a file their feelings */
export const withFeel = (scenes) => { Object.entries(scenes).forEach(([k, s]) => { const f = TABLE[k]; if (f) { s.feel = f.feel; if (f.then.length) s.then = f.then; } }); return scenes; };
/* the same for a list of days: { t: the title, pic } */
export const daysWithFeel = (days) => { days.forEach((d) => { if (d.pic) withFeel({ [d.t]: d.pic }); }); return days; };
export const FEEL_KEYS = Object.keys(TABLE), feelOf = (k) => TABLE[k];
