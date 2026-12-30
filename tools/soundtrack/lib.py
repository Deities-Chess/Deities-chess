"""Small sequencer: notes -> one MIDI file per instrument -> FluidSynth -> balanced mix in a hall -> MP3."""
import mido, subprocess, numpy as np, random, os, re
from scipy.signal import fftconvolve, butter, sosfilt
import soundfile as sf
SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3'; SR=44100
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def p(s):
    m=re.match(r'([A-G])([#b]?)(\d)$',s); return 12*(int(m[3])+1)+N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
class Song:
    def __init__(s,bpm,bar,seed=1): s.bpm,s.bar,s.t,s.rnd=bpm,bar,{},random.Random(seed)
    # level = loudness target of the part (dB RMS while playing), wet = share sent to the hall, swell = sustained part
    def part(s,name,bank,prog,level,pan=0,wet=.3,early=0,swell=False,legato=1.0,jit=.007):
        s.t[name]=dict(bank=bank,prog=prog,level=level,pan=pan,wet=wet,early=early,swell=swell,legato=legato,jit=jit,n=[],lv=[])
    def n(s,name,bar,beat,dur,pitch,vel=80):
        if isinstance(pitch,str): pitch=p(pitch)
        s.t[name]['n'].append((bar*s.bar+beat,dur,pitch,vel))
    def line(s,name,bar,txt,vel=80,tr=0):
        """'D4:1 A4:2 | ...' ; r = rest. Each | must fall on a bar line."""
        b=0.0
        for tok in txt.split():
            if tok=='|':
                assert abs(b/s.bar-round(b/s.bar))<1e-6,(name,bar,b,txt); continue
            q,d=tok.split(':'); d=float(d)
            if q!='r': s.n(name,bar,b,d,p(q)+tr,vel)
            b+=d
        assert abs(b/s.bar-round(b/s.bar))<1e-6,(name,bar,b,txt)
        return b
    def dyn(s,name,bar0,bar1,v0,v1):
        """expression curve (0-127) from bar0 to bar1"""
        s.t[name]['lv'].append((bar0*s.bar,bar1*s.bar,v0,v1))
    def render_part(s,name,dur):
        T=s.t[name]; sec=60/s.bpm; ev=[]; ch=9 if T['bank']==128 else 0
        notes={}
        for b,d,q,v in T['n']:
            t=max(0,b*sec-T['early']+s.rnd.gauss(0,T['jit'])); L=max(.05,d*sec*T['legato'])
            notes.setdefault(q,[]).append([t,t+L,max(1,min(127,int(v+s.rnd.gauss(0,3))))])
        for q,l in notes.items():
            l.sort()
            for i,(t,e,v) in enumerate(l):
                if i+1<len(l):  # a repeated note must end before it is struck again, or its release would silence the new one
                    if l[i+1][0]-t<.02: l[i+1][0]=t+.02
                    e=min(e,l[i+1][0]-.012)
                ev.append((t,1,mido.Message('note_on',note=q,velocity=v,channel=ch)))
                ev.append((max(t+.005,e),0,mido.Message('note_off',note=q,channel=ch)))
        for b0,b1,a,z in T['lv']:
            k=max(2,int((b1-b0)*4))
            for i in range(k):
                f=i/(k-1); ev.append((max(0,b0*sec+(b1-b0)*sec*f*.999-T['early']),-1,mido.Message('control_change',control=11,value=int(a+(z-a)*f),channel=ch)))
        ev.sort(key=lambda e:(e[0],e[1]))
        mf=mido.MidiFile(ticks_per_beat=960); tr=mido.MidiTrack(); mf.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo',tempo=500000))
        if ch==0: tr.append(mido.Message('control_change',control=0,value=T['bank'],channel=ch))
        tr.append(mido.Message('program_change',program=T['prog'],channel=ch))
        last=0
        for t,_,m in ev:
            k=round(t*1920); m.time=max(0,k-last); last=max(last,k); tr.append(m)
        f=f'/tmp/stem_{os.getpid()}_{name}'; mf.save(f+'.mid')
        subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.5','-r',str(SR),'-o','synth.midi-bank-select=gs','-o','synth.polyphony=512','-F',f+'.wav',SF,f+'.mid'],check=True,capture_output=True)
        x,_=sf.read(f+'.wav',always_2d=True); os.remove(f+'.wav'); os.remove(f+'.mid')
        n=int(dur*SR); y=np.zeros((n,2)); y[:min(n,len(x))]=x[:n]; return y
    def mix(s,bars,tail,hall=2.4,drive=1.0):
        dur=bars*s.bar*60/s.bpm+tail; n=int(dur*SR); dry=np.zeros((n,2)); wet=np.zeros((n,2)); s.stems={}
        for name,T in s.t.items():
            if not T['n']: continue
            x=s.render_part(name,dur)
            if T['pan']!=0 or T['bank']!=128:
                m=x.mean(1); w=.35; l=np.cos((T['pan']+1)*np.pi/4)*1.414; r=np.sin((T['pan']+1)*np.pi/4)*1.414
                x=np.stack([(m*(1-w)+x[:,0]*w)*l,(m*(1-w)+x[:,1]*w)*r],1)
            # balance by the loudness while the part is playing
            w=SR//5; k=len(x)//w; e=np.sqrt((x[:k*w].reshape(k,w,2)**2).mean((1,2))+1e-12); act=e[e>e.max()*.12]
            g=10**(T['level']/20)/np.sqrt((act**2).mean()); x*=g; s.stems[name]=x
            dry+=x*(1-T['wet']*.4); wet+=x*T['wet']
        rng=np.random.default_rng(7); L=int(hall*1.3*SR); t=np.arange(L)/SR; ir=np.zeros((L,2))
        for c in range(2):
            z=rng.standard_normal(L)
            for lo,hi,rt in((120,500,1.0),(500,2500,.85),(2500,7000,.45)):   # high notes fade faster, as in a stone hall
                ir[:,c]+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),z)*10**(-3*t/(hall*rt))
        ir*=np.minimum(1,t/.012)[:,None]; ir/=np.sqrt((ir**2).sum(0)); pre=int(.022*SR)
        for c in range(2): dry[:,c]+=np.concatenate([np.zeros(pre),fftconvolve(wet[:,c],ir[:,c])])[:n]*1.0
        y=sosfilt(butter(2,32,'high',fs=SR,output='sos'),dry,axis=0)
        return y
def master(y,out,lufs,ratio=2.0,fade_out=1.5,br='128k',title=''):
    y=y.copy(); k=int(fade_out*SR); y[-k:]*=np.cos(np.linspace(0,np.pi/2,k))[:,None]**2; y[:int(.01*SR)]*=np.linspace(0,1,int(.01*SR))[:,None]
    y*=.5/np.abs(y).max(); tmp=out+'.wav'; sf.write(tmp,y,SR,subtype='FLOAT')
    def lu(f,af=''):
        r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af',af+'ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
        r=r[r.rfind('Summary'):]; return float(re.search(r'I:\s+(-?[\d.]+)',r)[1]),float(re.search(r'LRA:\s+(-?[\d.]+)',r)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',r)[1])
    comp=f'volume={-18-lu(tmp)[0]:.2f}dB,acompressor=threshold=-20dB:ratio={ratio}:attack=25:release=300:knee=6,'
    g=lufs-lu(tmp,comp)[0]
    af=comp+f'volume={g:.2f}dB,alimiter=limit=0.84:level=false:attack=4:release=80'
    subprocess.run(['ffmpeg','-y','-v','error','-i',tmp,'-af',af,'-ar','44100','-c:a','libmp3lame','-b:a',br,'-map_metadata','-1','-metadata','title='+title,'-metadata','album=Deities Chess',out],check=True); os.remove(tmp)
    print(out,round(os.path.getsize(out)/1e6,2),'MB','LUFS/LRA/peak',lu(out),'sec',len(y)/SR)
def near(pc,lo): # the pitch class pc, first one at or above lo
    q=p(pc+'0')
    while q<lo: q+=12
    return q
def swells(s,parts,bars,lo=86,hi=120):
    """every part breathes: each phrase of `bars` bars swells to its middle and eases off"""
    end=int(max(b+d for T in s.t.values() for b,d,_,_ in T['n'])/s.bar)+1
    for k in parts:
        for a in range(0,end,bars): s.dyn(k,a,a+bars*.6,lo,hi); s.dyn(k,a+bars*.6,a+bars,hi,lo)
def strings(s,b0,seq,CH,v=66,parts=('vln2','vla','celli','bass'),dur=None):
    """held chords, close to the middle of each instrument"""
    d=(dur or s.bar)+.04
    for i,c in enumerate(seq):
        r,t,f=CH[c]
        for k in parts:
            if k=='bass': s.n(k,b0+i,0,d,near(r,33),v)
            elif k=='celli': s.n(k,b0+i,0,d,near(r,45),v); s.n(k,b0+i,0,d,near(f,50),v-6)
            elif k=='vla': s.n(k,b0+i,0,d,near(t,57),v)
            elif k=='vln2': s.n(k,b0+i,0,d,near(f,62),v)
            else: [s.n(k,b0+i,0,d,q,v) for q in(near(r,55),near(t,58),near(f,62))]
def pluck(s,name,b0,seq,CH,pat,step,v=66,lo=43):
    """broken chords: pat is a list of chord steps (0 root, 1 third, 2 fifth, 3 root above ...), None = rest"""
    for i,c in enumerate(seq):
        r=near(CH[c][0],lo); up=[r]+[near(CH[c][1],r),near(CH[c][2],r)]; up+=[q+12 for q in up]+[q+24 for q in up]
        for k,x in enumerate(pat):
            if x is not None: s.n(name,b0+i,k*step,min(step*4,s.bar-k*step),up[x],v+(8 if k==0 else -4 if k%2 else 0))
