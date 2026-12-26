"""Reads t/*.txt, checks it, and writes the page's data.json. tables() gives the same texts for the outline."""
import re,json,sys
sys.path.insert(0,'.'); import data
T='t/'; WHERE={'F':'Fight','M':'Mission','Y':'Year'}
def step(l):
    m=re.match(r'(\S+) (?:([FMY]) )?(.+?) :: (.+)$',l); assert m,l; d,_,x=m.group(4).partition(' ++ '); return m.group(1),dict(n=m.group(3),d=d,**({'x':x} if x else {}),**({'w':m.group(2)} if m.group(2) else {}))
def clans():
    out=[]; 
    for f in ('clans1','clans2','clans3'):
        for l in open(T+f+'.txt').read().split('\n'):
            if not l.strip(): continue
            if l[0]=='@':
                n,home,v,b=l[1:].split('|'); c=dict(n=n,home=home,values=v.split(', '),branches=b.split(', '),tag='',styles=[],work=[],mastery=None,start=None); out.append(c); st=None
            elif l in('new','invented'): c['tag']=l
            elif l.startswith('about: '): c['about']=l[7:]
            elif l.startswith('with: '): c['with']=l[6:]
            elif re.match(r'[ABC] [^:]+$',l): c['styles'].append(dict(n=l[2:],steps=[]))
            else:
                k,s=step(l)
                if k=='0': c['start']=s
                elif k=='M': c['mastery']=s
                elif k=='N': c['mastery2']=s
                elif c['mastery']: c['work'].append(s)
                else: c['styles'][-1]['steps'].append(s)
    return out
def forks(f):
    o={}
    for l in open(T+f+'.txt').read().split('\n'):
        if not l.strip(): continue
        if l[0]=='@': n,_,d=l[1:].partition('|'); g=o[n]=dict(d=d,styles=[],steps=[])
        elif re.match(r'[ABC] [^:]+$',l): g['styles'].append(dict(n=l[2:],steps=[]))
        else:
            k,s=step(l); g['steps'].append(s)
            if k=='0': g['start']=s
            elif k=='M': g['mastery']=s
            else: g['styles'][-1]['steps'].append(s)
    return o
def lost():
    o={}
    for l in open(T+'lost.txt').read().split('\n'):
        if not l.strip(): continue
        c,n,h,a,b=l.split('|'); f=lambda t:(lambda m,p:dict(w=m.group(1),n=m.group(2),d=p[0],**({'x':p[2]} if p[2] else {})))(re.match(r'([FMY]) (.+?) :: (.+)$',t),t.split(' :: ',1)[1].partition(' ++ ')); o[c]=dict(n=n,hint=h,steps=[f(a),f(b)])
    return o
def groups(f):
    o={}
    for l in open(T+f+'.txt').read().split('\n'):
        if not l.strip(): continue
        if l[0]=='@': n,_,d=l[1:].partition('|'); o[n]=dict(d=d,steps=[])
        else: o[n]['steps'].append(step(l)[1])
    return o
def customs():
    o={}
    for l in open(T+'customs.txt').read().split('\n'):
        if l.startswith('@'): o[l[1:]]=k={}
        elif l.strip(): a,b=l.split(' | ',1); k[a]=b
    return o
def discoveries():
    o=[]
    for l in open(T+'discoveries.txt').read().split('\n'):
        if not l.strip(): continue
        if l[0]=='@': n,_,d=l[1:].partition('|'); o.append(dict(n=n,d=d,q=[]))
        elif l[0]=='#': o[-1]['q'].append(dict(t=l.split('|',1)[1],a=[]))
        else: a,v,d=l[2:].split('|'); o[-1]['q'][-1]['a'].append(dict(n=a,v=v.split(','),d=d))
    assert len(o)==8 and all(len(f['q'])==5 and all(2<=len(q['a'])<=3 for q in f['q']) for f in o); return o
def parts():
    o=dict(fight=[],live=[],work=[],own=[]); cur=None
    for l in open(T+'parts.txt').read().split('\n'):
        if not l.strip(): continue
        if l[0]=='@':
            q=l[1:].split('|')
            if len(q)==1: cur=o[q[0]]; continue
            g=dict(n=q[1],branch=q[2],mark=q[3],col=q[4],about=q[5],steps=[]); o[q[0]].append(g); cur=g['steps']
        else: cur.append(step(l)[1])
    assert all(len(g['steps'])==3 for k in('fight','live') for g in o[k]) and len(o['work'])==len(o['own'])==2; return o
def links():
    o=[]
    for l in open(T+'links.txt').read().split('\n'):
        if not l.strip(): continue
        if l[0]=='@': o.append(dict(k=l[1:].split('|')[0],m=l.split('|')[1],u=l.split('|')[2],makes=[],uses=[]))
        else: a,b=l.split(': ',1); o[-1][a]=[x.strip() for x in b.split(';')]
    return o
AREA=[('Politics',r'council|\bKage\b|Hokage|Mizukage|Kazekage|Raikage|Tsuchikage|\blaw\b|\blaws\b|clans? (?:agree|that)|between (?:two )?clans|alliance|\bwars?\b|peace|daimyo|\bfeud|\blords?\b|\bcourts?\b|accuse|leader|terms|promotion|other villages|the village (?:decides|hires|lets|takes)|spy|border|governs|vote'),('Family',r'\bchild|\bparent|\bfamily|\bfamilies|relative|inherit|heirloom|\bheir\b|ancestor|your clan|the clan|cousin|uncle|born'),('Friends',r'friend|trust|pupil|teammate|partner|like you|become close|squad|student|opinion of you|remember you'),('Village',r'harvest|hospital|houses?\b|road|fields|the village|hungry|famine|school|city|gate|forest|river|storm|illness'),('Money',r'money|\bsell|\bearn|\bpaid\b|\bpays?\b|shop|trade|buy|debts?|interest'),('Secrets',r'secret|find out|learn (?:what|who|its|one|something|her|their)|you (?:learn|know|hear|see) (?:what|who|which|where|about|how|a day)|false name|rumor|memor|evidence|spies|hidden|tell you|disguise|recognize|report|archive|records|written|insects into')]
BYHAND={'Secrets':['Notice a Lie','Hidden Order','Borrowed Voice','Messenger','Exam Preparation','Write a Report','Hidden Message','Threads Through the Fort'],'Tools':['Learn by Watching','Train with the Seven','Stored Chakra','Forge Chakra Steel','Rebuild Your Body','Preserve','Sound Techniques','Forge a Weapon','Sharpen for a Friend','Fitted Equipment','Take Something Apart','Herb Garden','Change a Technique','Heavy Weights','Train Longer','Live on the Mountain','A Year in the Cave','Feed the Sword','Puppet Workshop','Masterpiece','Village Workshops','Tools for Techniques','Forbidden Things','Family Sword','Visit the Animals','Read a Scroll'],'Village':['Protect the Village','Guest Houses','The Way Through the Whirlpools','Precise Work','Two Places','Healing Baths','Loyal Guards','Leave to Travel'],'Politics':['One Law for All','Right to Challenge','Hard Exams','Settle by Duel','Honey for Peace','Grow Old'],'Friends':['Exam Preparation','Pass On a Favor','Take Somebody In','Take Off the Gloves','Grow Old'],'Family':['Protect the Carrier','Take Somebody In','Take Off the Gloves','Honey for Peace']}
def areas(s):
    w=s.get('w','Y'); a=[] if w!='F' else ['Fights']
    if w=='M': a=['Missions']
    if w!='F': a+=[k for k,r in AREA if re.search(r,s['d'],re.I)][:3 if w=='Y' else 2]
    a+=[k for k,l in BYHAND.items() if s['n'] in l and k not in a]; return a[:3]
SMALL=set('a an the and or but nor of to in on at by for as via from with into over upon near'.split())
def capitals(n):
    'names are written like titles: short joining words are small, everything else begins with a capital'
    w=n.split(' '); return all((x[0].isupper() or not x[0].isalpha()) if i in(0,len(w)-1) or x.lower() not in SMALL else x[0].islower() for i,x in enumerate(w))
K=customs(); DISC=discoveries()
REL={'Uchiha':['Fire'],'Senju':['Earth','Water'],'Uzumaki':['Water','Wind'],'Sarutobi':['Fire','Earth'],'Hatake':['Lightning'],'Nara':['Earth'],'Akimichi':['Earth'],'Yamanaka':['Water'],'Inuzuka':['Wind'],'Aburame':['Earth'],'Hyuga':['Fire'],'Sabaku':['Wind','Earth'],'Kazekari':['Wind'],'Yuki':['Water','Wind'],'Hozuki':['Water'],'Hoshigaki':['Water'],'Kaguya':['Earth'],'Terumi':['Fire','Earth'],'Yotsuki':['Lightning'],'Kurogane':['Lightning','Water'],'Kamizuru':['Wind'],'Gansaku':['Earth','Lightning'],'Akabane':['Fire','Wind'],'Kanagi':['Earth','Lightning'],'Kazama':['Wind','Lightning'],'Suisho':['Earth'],'Doroki':['Water','Earth'],'Tsuchigumo':['Earth'],'Fuma':['Wind'],'Hoki':['Water'],'Chinoike':['Water'],'Shiin':['Water'],"Jugo's Clan":['Earth'],'Vault Keepers':['Lightning'],"Elders' Families":['Water'],'Wardens':['Fire']} # the game's own list, src/game/data/natures.js, and the new clans
C=clans(); V=groups('villages'); B=forks('shared'); S=forks('skills'); LOST=lost(); U=groups('values'); R=groups('releases')
WAKE={'Kaguya':dict(n='power over your bones',born=1,styles=[0,0,0],mastery=0,stages=['You were born without it','You were born with it']),'Uchiha':dict(n='Sharingan',styles=[2,1,0],mastery=3,stages=['Asleep','One mark in each eye. You can dodge the first attack against you in every fight, even if you were not expecting it','Two marks in each eye. You see how a technique is made','Three marks in each eye. The eye is complete, and you see what somebody is about to do'])}
LAW=set('Village Hospital;Clan Healers;Stronger Bodies;Copied Bloodlines;Illnesses Found Early;Seals on the Skin;Sealed in a Person;Two Squads per Mission;Refuse the Worst Missions;Tools That Block Chakra;Tools Only for Emergencies;Open Embassies;Spies Under False Names;Bought Information;Files on Everybody;Reading Memories;Fair Trials;Exchange;Only the Leader Knows;Watched Streets;Open Archives;The Academy;Apprentices;Survival Tests;One of Each Kind;Friends Together;Rivals Together;Promotion by Judges;Promotion by Merit;Promotion by Combat;Many Professions;Theory of Chakra;Old Ways;Homes First;Defenses First;Shared Fields;Markets;A Modern City;A Protected Old Town;Open Gates;Passes at the Gate;Guests of a Family;Shared Money;A Union of Villages;Free Trade;Closed Borders;Secret Seals'.split(';'))
for f in DISC:
    for q in f['q']:
        for a in q['a']:
            if a['n'] in LAW: a['law']=1; LAW.discard(a['n'])
assert not LAW,LAW
for c in C:
    if c['n'] in WAKE:
        w=c['wake']=WAKE[c['n']]; c['mastery'].update({'eye':w['mastery']} if w['mastery'] else {})
        for st,e in zip(c['styles'],w['styles']):
            if e:
                for x in st['steps']: x['eye']=e
for c in C: c['rel']=REL.get(c['n'],[]); c['lost']=LOST[c['n']]
if __name__=='__main__':
    assert len(C)==37
    for c in C:
        assert c['start'] and c['mastery'] and len(c['work'])==2 and 2<=len(c['styles'])<=3 and all(len(s['steps'])==2 for s in c['styles']) and c['about'],c['n']
        assert all(b in B for b in c['branches']) and all(v in U for v in c['values']),c

    assert [len(V),len(B),len(S),len(U)]==[11,16,8,12]
    allt=[(c['n'],s) for c in C for s in [c['start'],c['mastery'],*([c['mastery2']] if 'mastery2' in c else []),*c['work'],*[x for q in c['styles'] for x in q['steps']]]]+[(k,s) for g in(V,B,S,U,R) for k,v in g.items() for s in v['steps']]
    allt+=[(c['n'],s) for c in C for s in c['lost']['steps']]
    assert all(len(v['styles'])==3 and len(v['steps'])==8 for v in S.values()) and all(len(v['styles'])==2 and len(v['steps'])==6 for v in B.values()),[(k,len(v['steps'])) for k,v in list(S.items())+list(B.items())]
    P=parts(); allt+=[('small clans',s) for k in('fight','live') for g in P[k] for s in g['steps']]+[('small clans',s) for s in P['work']+P['own']]; LK=links(); nm={s['n'] for _,s in allt}; print('links to nothing:',[x for l in LK for x in l['makes']+l['uses'] if x not in nm]); print('links:',len({x for l in LK for x in l['makes']+l['uses']}))
    from collections import Counter
    print(len(allt),'steps; same name twice:',[k for k,n in Counter(s['n'] for _,s in allt).items() if n>1])
    bad=re.compile(r'—|–|\bprice\b|whoever|wherever|nobody knows|\bPrice\b|;| but the real|never again',re.I)
    for k,s in allt:
        n=len(s['d'].split())
        if n>40 or bad.search(s['d']) or not s['d'].endswith('.'): print(k,'/',s['n'],n,s['d'])
    assert len(K)==12 and all(list(v)==['Homes','Food','Manners','Admired','Frowned upon','Childhood','Festival'] for v in K.values()),[k for k,v in K.items() if len(v)!=7]
    small=[s['n'] for _,s in allt if not capitals(s['n'])]+[st['n'] for g in(B,S) for v in g.values() for st in v['styles'] if not capitals(st['n'])]+[st['n'] for c in C for st in c['styles']+[c['lost']] if not capitals(st['n'])]+[a['n'] for f in DISC for q in f['q'] for a in q['a'] if not capitals(a['n'])]; print('capital letters to check:',small)
    for _,s in allt: s['a']=areas(s)
    print(Counter(a for _,s in allt for a in s['a'])); print('no area:',[(k,s['n']) for k,s in allt if not s['a']])
    json.dump(dict(customs=K,discoveries=DISC,releases=R,clans=C,villageSteps=V,shared=B,skills=S,valueSteps=U,villages=data.VILLAGES,pairs=data.PAIRS,temper=data.TEMPER,born=data.BORN,parts=P,links=LK),open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','data.json'),'w'),ensure_ascii=False,indent=0)
