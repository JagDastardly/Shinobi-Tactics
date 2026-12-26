# one place for the numbers and lists, so that the text and the checks agree
VALUES = ["Community","Compassion","Freedom","Duty","Knowledge","Craft","Secrecy","Strength","Order","Trade","Faith","Endurance"]
PAIRS = [("Community","Secrecy"),("Compassion","Strength"),("Freedom","Order"),("Duty","Trade"),("Knowledge","Faith"),("Craft","Endurance")]
VILLAGES = {"Konohagakure":["Community","Compassion","Secrecy"],"Kirigakure":["Strength","Order","Secrecy"],"Iwagakure":["Duty","Order","Endurance"],"Sunagakure":["Endurance","Craft","Duty"],"Kumogakure":["Strength","Knowledge","Community"],"Amegakure":["Endurance","Secrecy","Faith"],"Takigakure":["Duty","Secrecy","Faith"],"Kusagakure":["Secrecy","Trade","Knowledge"],"Yugakure":["Trade","Compassion","Freedom"],"Otogakure":["Knowledge","Strength","Freedom"],"Uzushiogakure":["Community","Knowledge","Faith"]}
CLANS = {"Konohagakure":{"Uchiha":("Community","Order"),"Hyuga":("Duty","Secrecy"),"Senju":("Compassion","Community"),"Uzumaki":("Community","Faith"),"Nara":("Knowledge","Compassion"),"Akimichi":("Community","Compassion"),"Yamanaka":("Secrecy","Knowledge"),"Inuzuka":("Freedom","Community"),"Aburame":("Secrecy","Duty"),"Sarutobi":("Community","Duty"),"Hatake":("Compassion","Secrecy")},
"Kirigakure":{"Yuki":("Secrecy","Endurance"),"Hozuki":("Strength","Freedom"),"Hoshigaki":("Strength","Order"),"Terumi":("Order","Secrecy")},
"Iwagakure":{"Kamizuru":("Duty","Endurance"),"Gansaku":("Craft","Strength"),"Kanagi":("Endurance","Order"),"Doroki":("Order","Duty")},
"Sunagakure":{"Sabaku":("Duty","Endurance"),"Kazekari":("Craft","Duty"),"Akabane":("Endurance","Craft"),"Hoki":("Compassion","Secrecy")},
"Kumogakure":{"Yotsuki":("Strength","Community"),"Kurogane":("Knowledge","Strength"),"Kazama":("Freedom","Community"),"Vault keepers":("Knowledge","Order")}}
TEMPER = {"Loyal":("Protector","Outlaster"),"Stubborn":("Outlaster","Rusher"),"Curious":("Thief","Trickster"),"Merciful":("Peacemaker","Protector"),"Jealous":("Finisher","Thief"),"Reckless":("Rusher","Finisher"),"Patient":("Ambusher","Outlaster"),"Charming":("Trickster","Peacemaker"),"Blunt":("Rusher","Finisher"),"Greedy":("Thief","Ambusher"),"Gentle":("Protector","Peacemaker"),"Suspicious":("Ambusher","Trickster")}
BORN = {"Community":("Loyal","Charming"),"Compassion":("Gentle","Merciful"),"Freedom":("Curious","Blunt"),"Strength":("Reckless","Jealous"),"Secrecy":("Suspicious","Patient"),"Order":("Stubborn","Blunt"),"Duty":("Loyal","Stubborn"),"Endurance":("Patient","Stubborn"),"Craft":("Curious","Patient"),"Knowledge":("Curious","Jealous"),"Trade":("Greedy","Charming"),"Faith":("Gentle","Suspicious")}
if __name__=="__main__":
    from collections import Counter
    assert sorted(v for p in PAIRS for v in p)==sorted(VALUES)
    for v,cl in CLANS.items():
        c=Counter(x for t in cl.values() for x in t); top=[k for k,_ in c.most_common()]; print(v,dict(c.most_common()),"| wants",VILLAGES[v],"OK" if min(c.get(k,0) for k in VILLAGES[v])>=sorted(c.values(),reverse=True)[2] else "CHECK")
    print("plans",Counter(p for t in TEMPER.values() for p in t)); print("born",Counter(t for b in BORN.values() for t in b))
    vs=list(VILLAGES.items()); print("same two or more:",[(a,b,len(set(x)&set(y))) for i,(a,x) in enumerate(vs) for b,y in vs[i+1:] if len(set(x)&set(y))>1])
    print("tension inside:",[(v,p) for v,x in vs for p in PAIRS if p[0] in x and p[1] in x]); print("use",Counter(x for _,l in vs for x in l))
    # temperament mix: weight 2 for named once or more, capped
    lo,hi=100,0; opp={a:b for p in PAIRS for a,b in (p,p[::-1])}
    for v,x in vs:
        up={t for k in x for t in BORN[k]}; dn={t for k in x for t in BORN[opp[k]]}
        w={t:(1 if t in up and t in dn else 2 if t in up else .5 if t in dn else 1) for t in TEMPER}; s=sum(w.values()); pl=Counter()
        for t in w:
            for p in TEMPER[t]: pl[p]+=100*w[t]/s/2
        lo=min(lo,min(pl.values())); hi=max(hi,max(pl.values())); print(v,'often',[t for t in w if w[t]==2],'rare',[t for t in w if w[t]<1],max(pl,key=pl.get),round(max(pl.values())))
    print('spread',round(lo,1),round(hi,1))
