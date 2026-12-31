# builds the sample bank: trims, evens out and tunes what is needed, and writes bank.json
import sys,glob,json,base64,subprocess,re,os,numpy as np
sys.path.insert(0,'/tmp/au'); from info import load,pitch
S='/home/claude/work/samples/'; G=S+'karoryfer.black-and-green-guitars/Samples/green/'; B=S+'karoryfer.black-and-blue-basses/Samples/darkblack/reg/darkblack_'; F=S+'mjs/FluidR3_GM/'; V=S+'VSCO-2-CE/'; D=glob.glob(S+'SMDrums/Samples/SMDrum*')[0]+'/'; C=glob.glob(S+'SMDrums/Samples/SMD Cymb*')[0]+'/'; K=S+'VCSL/'
PC={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11,'c#':1,'d#':3,'f#':6,'g#':8,'a#':10}
def note(s,shift): m=re.match(r'([A-Ga-g][b#]?)(-?\d)$',s); return PC[m[1].lower()]+12*(int(m[2])+1)+shift
def fine(x,midi):
    p=np.argmax(np.abs(x)); y=x[p+4000:p+4000+32768]
    if len(y)<9000: y=x[p+500:p+9000]
    y=y*np.hanning(len(y)); n=1<<19; F=np.abs(np.fft.rfft(y,n)); best=None
    for c in np.arange(-.6,.6,.01):
        f0=440*2**((midi+c-69)/12); v=sum(np.log(F[int(round(k*f0*n/44100))]+1e-3)*0+F[int(round(k*f0*n/44100))]/k**.5 for k in range(1,7))
        if best is None or v>best[0]: best=(v,c)
    return midi+best[1]
bank={}; tot=0
def add(k,f,mx,midi=None,fade=.08,rms=.2,win=.25,pk=.95,pre=.002,start=0):
    global tot
    x=load(f)
    if start: x=x[int(start*44100):]
    p=np.max(np.abs(x)); on=max(0,np.argmax(np.abs(x)>p*.06)-int(pre*44100)); x=x[on:on+int(mx*44100)].copy(); n=len(x); z=min(n//2,int(fade*44100)); x[-z:]*=np.linspace(1,0,z)**1.5; a=min(20,n); x[:a]*=np.linspace(0,1,a)
    r=np.sqrt(np.mean(x[:int(win*44100)]**2)); g=min(rms/r,pk/np.max(np.abs(x))); x*=g
    m=None
    if midi is not None:
        m=midi if ('FluidR3' in f or 'VSCO' in f) else fine(load(f),midi)
    t='/tmp/au/t.flac'; subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','44100','-ac','1','-i','-','-sample_fmt','s16','-ar','44100','-compression_level','12',t],input=x.astype(np.float32).tobytes(),check=True)
    b=open(t,'rb').read(); tot+=len(b); bank.setdefault(k,[]).append({**({'n':round(float(m),2)} if m is not None else {}),'d':base64.b64encode(b).decode()})
for n in ['e3','a3','d4','g4','b4','e5','a5','d6']:
    add('gtr',G+'ord/twang_%s_f_rr1.wav'%n,2.2,note(n,-12))
for n in ['e3','g3','a3','b3','d4','e4','g4']:
    for r in (1,2): add('mute',G+'stac/staccato_%s_rr%d.wav'%(n,r),.35,note(n,-12),fade=.05,rms=.25,win=.12)
for n in ['b1','e2','a2','d3','g3']: add('bass',B+n+'_f_rr1.wav',1.3,note(n,-12))
for n in ['E3','A3','D4','G4','B4','E5','A5','D6']: add('shami',F+'shamisen-mp3/%s.mp3'%n,1.0,note(n,0),win=.1)
for n in ['E3','A3','D4','G4','B4','E5']: add('banjo',F+'banjo-mp3/%s.mp3'%n,.6,note(n,0),win=.1)
for n in ['E4','G4','B4','D5','E5','G5','B5','D6']: add('shaku',F+'shakuhachi-mp3/%s.mp3'%n,2.9,note(n,0),fade=.2,rms=.22)
for n in ['E3','A3','D4','G4','B4','E5']: add('koto',F+'koto-mp3/%s.mp3'%n,1.5,note(n,0),win=.1)
for n in ['E2','A2','D3','G3','B3','E4','A4','E5']: add('nylon',F+'acoustic_guitar_nylon-mp3/%s.mp3'%n,2.2,note(n,0),win=.2)
for n in ['E2','B2','E3','B3','E4','B4','E5','B5']: add('piano',F+'acoustic_grand_piano-mp3/%s.mp3'%n,2.8,note(n,0),win=.2)
for n in ['E3','B3','E4','B4']: add('choir',F+'choir_aahs-mp3/%s.mp3'%n,2.6,note(n,0),fade=.3)
for n in ['E1','G1','A2','D2','E3','G3','B3']: add('celSpic',V+'Strings/Cello Section/spic/spic_%s_v2_RR1.wav'%n,.7,note(n,12),win=.12)
for n in ['A2','D3','E4','A3','C4','B4']: add('vlnSpic',V+'Strings/Violin Section/Spic/VlnEns_Spic_%s_v2_rr1.wav'%n,.55,note(n,12),win=.12)
for n in ['E1','B1','E3','B3']: add('celSus',V+'Strings/Cello Section/susvib/susvib_%s_v3_1.wav'%n,3.0,note(n,12),fade=.4,win=1)
for n in ['A2','D3','A3','E4','B4']: add('vlnSus',V+'Strings/Violin Section/susVib/VlnEns_susVib_%s_v2.wav'%n,3.0,note(n,12),fade=.4,win=1)
for n in ['A2','E4','A3']: add('vlnTrem',V+'Strings/Violin Section/Trem/VlnEns_Trem_%s_v2.wav'%n,2.6,note(n,12),fade=.3,win=1)
for n in ['A#1','D3','F2']: add('tbn',V+'Brass/Tenor Trombone/stac/tenortbn_stac_%s_v4_rr1.wav'%n,.9,note(n,12),win=.15)
# drums: harder ones second
def g1(p): l=sorted(glob.glob(p)); assert l,p; return l[0]
def dr(k,l,mx,**o):
    for f in l: add(k,f,mx,None,**{'rms':9,'pk':.95,'pre':.001,**o})
dr('kick',[D+'Kik_Stereo/RR1/32_Kik_Stereo_RR1.wav',D+'Kik_Stereo/RR2/32_Kik_Stereo_RR2.wav'],.35)
dr('snare',[g1(D+'SMD_Snr_Str_HyB1*/RR1/32_*'),g1(D+'SMD_Snr_Str_HyB1*/RR2/32_*'),g1(D+'SMD_Snr_Str_HyB2*/RR1/32_*')],.45)
dr('snareS',[g1(D+'SMD_Snr_Str_HyB1*/RR1/18_*'),g1(D+'SMD_Snr_Str_HyB1*/RR2/18_*')],.3)
for t in '1234': dr('tom'+t,[g1(D+'Toms_Stereo/Tom%s/RR1/26_*'%t) if glob.glob(D+'Toms_Stereo/Tom%s/RR1/26_*'%t) else g1(D+'Toms_Stereo/Tom%s/RR1/24_*'%t)],.7)
dr('hat',[g1(C+'Hi-Hat (Samples)/01 Hat Tight 1/RR%d/36_*'%r) for r in (1,2,3)],.16)
dr('hatO',[g1(C+'Hi-Hat (Samples)/03 Hat, Open/RR1/12_*')],.8)
dr('crash',[g1(C+'Crash (Samples)/Crash 16 (Samples)/RR1/21_*'),g1(C+'Crash (Samples)/Crash 17 (Samples)/RR1/22_*')],2.2,fade=.8)
dr('china',[sorted(glob.glob(C+'Crash (Samples)/China*/RR1/*.wav'))[-1]],1.6,fade=.6)
E=V+'VSCO 1 Percussion/drums/other/ethnic/giant/'
dr('taiko',[E+'mallet/EthnicLargeMallet_hit_ff_1.wav',E+'mallet/EthnicLargeMallet_hit_ff_2.wav'],.8)
dr('taikoS',[E+'sticks/EthnicLargeSticks_hit_fff_1.wav',E+'sticks/EthnicLargeSticks_hit_f_1.wav'],.6)
dr('rim',[E+'EthnicLargeStick_rimshot_1.wav',E+'EthnicLargeStick_rimshot_2.wav'],.4)
dr('odaiko',[K+'Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_ff.wav'],1.8,fade=.8)
dr('taikoF',[F+'taiko_drum-mp3/C2.mp3',F+'taiko_drum-mp3/C3.mp3'],.9)
dr('clave',[K+'Idiophones/Struck Idiophones/Claves/Claves1_Hit_v3_rr1_Mid.wav'],.3)
dr('gong',[K+'Idiophones/Struck Idiophones/Gong 1/gong_f.wav'],3,fade=1.4)
dr('hbell',[K+'Idiophones/Struck Idiophones/Hand Bells, Nepalese/HB_1.wav',K+'Idiophones/Struck Idiophones/Hand Bells, Nepalese/HB_2.wav'],2.6,fade=1.2)
dr('swell',[K+'Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_cresc_1.5s.wav'],2.6,fade=.1)
json.dump(bank,open('/home/claude/work/sound/bank.json','w')); print({k:len(v) for k,v in bank.items()},tot//1024,'KB'); print({k:[q.get('n') for q in v] for k,v in bank.items() if 'n' in v[0]})
