import sys,numpy as np,importlib
w=sys.argv[1]
try: s=importlib.import_module(w).s
except ImportError:
    import songs,dark; s=getattr(songs if hasattr(songs,w) else dark,w)()[0]
SR=44100
st=np.load(f'/tmp/{w}_stems.npy',allow_pickle=True).item()
bs=s.bar*60/s.bpm; step=4; nb=int(max(b+d for T in s.t.values() for b,d,_,_ in T['n'])/s.bar)
print('part  range   dB per 4 bars')
for k,x in st.items():
    q=[n[2] for n in s.t[k]['n']]; L=int(step*bs*SR)
    print(f'{k:6}{min(q):3}-{max(q):3}',' '.join(f'{10*np.log10((x[i:i+L]**2).mean()+1e-9):4.0f}' if (x[i:i+L]**2).mean()>1e-7 else '   .' for i in range(0,int(nb*bs*SR),L)))
# clashes: semitone pairs (any octave) sounding together >= 0.4 beat, per half beat
nm='C C# D Eb E F F# G Ab A Bb B'.split(); sus=[k for k in s.t if k not in('drum','tamb','taiko','bd','perc','cym','crash','orch','pizz','bpizz','eng','eng2','pno','harp','lute','bell')]
out=[]
for h in range(int(nb*s.bar)):
    t=h+.25; pcs={}
    for k in sus:
        for b,d,q,v in s.t[k]['n']:
            if b<=t<b+d-.1: pcs.setdefault(q%12,set()).add(k)
    for a in pcs:
        c=(a+1)%12
        if c in pcs: out.append((h//s.bar,h%s.bar+1,nm[a],sorted(pcs[a]),nm[c],sorted(pcs[c])))
print(len(out),'semitone overlaps of',int(nb*s.bar),'beats')
for o in out: print(o)
