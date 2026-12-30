# The dark side of the soundtrack. python3 dark.py <name> records one of them.
#   menu and dark scenes: under ("The Underworld"), whisper ("Whispers in the Dark")
#   battles: jester ("The Man Without a Face"), mirror ("The Other Valerie"), reficul ("Reficul")
import sys
from lib import *
CH={'Dm':('D','F','A'),'Eb':('Eb','G','Bb'),'Bb':('Bb','D','F'),'Gm':('G','Bb','D'),'A':('A','C#','E'),'Cm':('C','Eb','G'),'Ab':('Ab','C','Eb'),'Abm':('Ab','B','Eb'),'Am':('A','C','E'),'F':('F','A','C'),'C':('C','E','G'),
    'Em':('E','G','B'),'B':('B','D#','F#'),'G':('G','B','D'),'Fm':('F','Ab','C'),'G7':('G','B','F'),'C#m':('C#','E','G#'),'Gdim':('G','Bb','C#'),'F#':('F#','A#','C#'),'D':('D','F#','A'),'Bdim':('B','D','F')}
STR=('vln2','vla','celli','bass')
def base(s,lv=0,wet=.42,fast=False):
    P=s.part; g=48 if fast else 49; e=.03 if fast else .09
    P('vln2',25,g,-27+lv,-.2,wet,e); P('vla',30,g,-28+lv,.12,wet,e); P('celli',40,g,-26+lv,.3,wet,e); P('bass',50,g,-25+lv,.35,.3,e)

def under():    # going down: a drone, an organ far below, men's voices, chains and a bell. D Phrygian, 4/4
    s=Song(58,4,21); P=s.part; base(s)
    P('organ',8,19,-28,0,.6); P('choir',0,52,-24,0,.62,.08); P('ooh',0,53,-28,.1,.65,.08); P('cello',0,42,-21.5,-.1,.45,.05); P('trem',30,44,-29,.2,.5,.05); P('vtrem',20,44,-31,-.3,.5,.05)
    P('bell',8,14,-26,-.2,.65); P('bd',8,116,-25,0,.45); P('horn',0,60,-24.5,.25,.55,.04); P('tuba',0,58,-26,.2,.45,.03); P('pno',0,0,-29,-.15,.6); P('rev',0,119,-34,0,.6)
    T1="D3:2 Eb3:1 D3:1 | A2:4 | D3:2 F3:1 Eb3:1 | D3:4 | G3:2 F3:1 Eb3:1 | F3:3 D3:1 | Eb3:2 C#3:2 | D3:4"
    T2="A3:3 Bb3:1 | A3:2 F3:2 | G3:2 Bb3:1 A3:1 | F3:4 | Eb3:2 G3:2 | F3:3 D3:1 | C#3:2 E3:2 | D3:4"
    c1,c2=['Dm','Dm','Bb','Dm','Eb','Bb','Eb','Dm'],['Dm','Dm','Gm','Bb','Cm','Bb','A','Dm']
    def heart(b,n,v=70):
        for i in range(n): s.n('bd',b+i,0,2,36,v+8); s.n('bd',b+i,.6,2,36,v-12)
    for b in range(0,4): s.n('bass',b,0,4.03,'D2',60)
    s.n('bell',0,0,8,'D4',66); s.n('bell',2,0,8,'Eb4',52); s.n('rev',3,1,3,60,60)
    s.line('trem',0,"D4:4 | Eb4:4 | D4:4 | C#4:4",56)
    heart(4,8,62); s.line('cello',4,T1,82,0); strings(s,4,c1,CH,46,('celli','bass')); s.n('bell',4,0,8,'D4',64)
    heart(12,8,68); s.line('choir',12,T1,86,0); s.line('choir',12,T1,82,12); strings(s,12,c1,CH,56,('vla','celli','bass'))
    for b in range(12,20): s.n('organ',b,0,4.03,near(CH[c1[b-12]][0],36),70); s.n('organ',b,0,4.03,near(CH[c1[b-12]][2],43),60)
    # something moves in the dark: the piano's lowest strings and high tremolo
    s.line('vtrem',20,"A5:4 | Bb5:4 | A5:4 | Ab5:4 | A5:4 | Bb5:4 | C#6:4 | D6:4",62); strings(s,20,['Dm','Eb','Dm','Abm','Dm','Eb','A','Dm'],CH,50,('celli','bass'))
    for i in range(8):
        for t,q in((1,'D2'),(1.5,'Eb2'),(3,'A1')): s.n('pno',20+i,t,2.5,q,66+i*2)
    s.line('ooh',20,"D4:4 | G4:4 | F4:4 | Eb4:4 | D4:4 | G4:4 | E4:4 | F4:4",66); s.n('bell',20,0,8,'D4',64); s.n('bell',24,0,8,'A3',60)
    heart(28,8,76); s.line('horn',28,T2,86,0); s.line('cello',28,T2,82,0); strings(s,28,c2,CH,66); s.line('choir',28,"D4:4 | D4:4 | D4:4 | D4:4 | Eb4:4 | D4:4 | E4:4 | F4:4",72)
    heart(36,8,84); s.line('horn',36,T1,96,12); s.line('choir',36,T1,96,12); s.line('choir',36,T1,90,0); strings(s,36,c1,CH,80); s.n('bell',36,0,8,'D4',84)
    for b in range(36,44):
        r=near(CH[c1[b-36]][0],31); s.n('tuba',b,0,4.03,r,80); s.n('organ',b,0,4.03,near(CH[c1[b-36]][0],36),86); s.n('organ',b,0,4.03,near(CH[c1[b-36]][1],55),70); s.n('organ',b,0,4.03,near(CH[c1[b-36]][2],50),70)
    heart(44,2,62); strings(s,44,['Dm','Eb','Dm'],CH,48,('celli','bass')); s.line('ooh',44,"A4:4 | G4:4 | F4:4",58); s.n('bell',44,0,8,'D4',60); s.n('bell',46,0,6,'D4',52)
    swells(s,STR+('trem','vtrem','organ'),8,74,114); swells(s,('cello','horn','choir','ooh'),4,86,120)
    return s,47,3.0,3.6,-19,'The Underworld'

def whisper():  # old magic at night: celesta, bowed glass, breath and a violin that never quite comes home. 3/4
    s=Song(66,3,22); P=s.part; base(s,-1,.5)
    P('cel',0,8,-24.5,-.3,.55); P('harp',0,46,-25,.3,.5); P('glass',0,92,-29,.1,.6,.05); P('ooh',0,53,-25,0,.65,.08); P('solo',8,40,-22.5,-.15,.5,.05); P('trem',20,44,-29.5,.2,.5,.05); P('bell',0,14,-31,.2,.65); P('shak',0,77,-24.5,.2,.55,.03); P('bd',8,116,-30,0,.5)
    A="E5:1.5 F5:.5 E5:1 | B4:3 | D#5:1.5 E5:.5 C5:1 | B4:3 | A4:1 C5:1 F5:1 | E5:2 D#5:1 | C5:1 A4:1 F#4:1 | E4:3"
    B="G5:2 F#5:1 | D#5:3 | E5:1 G5:1 Bb5:1 | A5:3 | F5:2 E5:1 | C5:2 B4:1 | A4:1 B4:1 D#5:1 | E5:3"
    ca,cb=['Em','Em','B','Em','F','C','D','Em'],['Em','B','Gdim','Am','F','Am','B','Em']
    h=[0,None,2,3,4,None]; c=[5,None,7,None,6,None]
    pluck(s,'cel',0,['Em','F','Em','F'],CH,[5,4,3,5,4,3],.5,56,60); s.n('bell',0,0,6,'E4',56); s.line('glass',0,"E5:3 | F5:3 | E5:3 | F5:3",60); s.n('bass',0,0,12,'E2',50)
    pluck(s,'harp',4,ca,CH,h,.5,62,40); s.line('cel',4,A,72,12); strings(s,4,ca,CH,42,('bass','celli'))
    pluck(s,'harp',12,ca,CH,h,.5,64,40); s.line('shak',12,A,80,0); strings(s,12,ca,CH,48,('vla','celli','bass')); pluck(s,'cel',12,ca,CH,c,.5,50,60)
    pluck(s,'harp',20,cb,CH,h,.5,66,40); s.line('ooh',20,B,82,0); s.line('ooh',20,"E4:3 | F#4:3 | G4:3 | E4:3 | F4:3 | E4:3 | F#4:3 | E4:3",66); strings(s,20,cb,CH,52); s.n('bell',20,0,6,'E4',56)
    # the wood holds its breath
    s.line('trem',28,"B4:3 | C5:3 | B4:3 | Bb4:3 | B4:3 | C5:3 | D#5:3 | E5:3",60); s.line('glass',28,"E5:3 | E5:3 | G5:3 | G5:3 | G5:3 | F5:3 | F#5:3 | G5:3",62)
    strings(s,28,['Em','C','Em','Gdim','Em','F','B','Em'],CH,46,('bass','celli'))
    for b in range(28,36): s.n('bd',b,0,2,36,64); s.n('bd',b,.5,2,36,50)
    for i,q in enumerate(('E6','B5','F6','E6')): s.n('cel',28+i*2,1,3,q,60)
    pluck(s,'harp',36,cb,CH,h,.5,72,40); s.line('solo',36,B,92,0); s.line('ooh',36,"B4:3 | B4:3 | Bb4:3 | C5:3 | C5:3 | C5:3 | B4:3 | B4:3",68); strings(s,36,cb,CH,64)
    pluck(s,'harp',44,ca,CH,h,.5,66,40); s.line('solo',44,A,86,0); pluck(s,'cel',44,ca,CH,c,.5,54,60); strings(s,44,ca,CH,54)
    pluck(s,'cel',52,['F','Em'],CH,[5,4,3,5,4,3],.5,50,60); strings(s,52,['F','Em','Em'],CH,42,('bass','celli')); s.n('bell',54,0,4,'E4',50); s.n('glass',52,0,3,'F5',56); s.n('glass',53,0,6,'E5',54)
    swells(s,STR+('trem','glass'),8,76,110); swells(s,('solo','shak','ooh'),4,88,120)
    return s,55,3.0,3.4,-19,'Whispers in the Dark'

def jester():   # a music box that smiles too much: a waltz in C minor that limps, laughs and turns on you
    s=Song(168,3,23); P=s.part; base(s,0,.3,True)
    P('box',0,10,-23,-.25,.42); P('cel',0,9,-29,.3,.45); P('pizz',30,45,-24.5,.1,.3); P('bpizz',50,45,-23,.3,.28); P('clar',0,71,-22.5,.2,.35,.02,legato=.8); P('bsn',0,70,-23.5,-.2,.33,.02,legato=.7)
    P('vln',20,48,-22.5,-.3,.33,.03,legato=.85); P('acc',0,21,-27,.25,.3); P('tpt',0,59,-25,-.1,.35,.02,legato=.8); P('tbn',0,57,-23.5,.3,.35,.03,legato=.8); P('choir',0,52,-24.5,0,.5,.08); P('xyl',0,13,-28,.4,.3)
    P('taiko',0,116,-22,0,.3); P('timp',0,47,-25,.1,.35); P('tamb',128,0,-34,.3,.25); P('crash',128,48,-29,0,.45)
    A="G5:1 Eb5:1 C5:1 | F#5:2 G5:1 | Ab5:1 G5:1 F5:1 | D5:3 | F5:1 D5:1 B4:1 | Eb5:2 C5:1 | D5:1 Eb5:1 B4:1 | C5:3"
    A2="G5:1 Eb5:1 C5:1 | F#5:2 G5:1 | Ab5:1 G5:1 F5:1 | D5:3 | F5:1 Ab5:1 C6:1 | B5:2 G5:1 | F5:1 D5:1 B4:1 | C5:3"
    B="C5:2 Eb5:1 | G5:3 | Ab5:2 Eb5:1 | C5:3 | F5:2 Ab5:1 | G5:2 Eb5:1 | D5:1 F#5:1 A5:1 | G5:3"
    ca,ca2,cb=['Cm','Cm','Fm','G','G7','Cm','G7','Cm'],['Cm','Cm','Fm','G','Fm','G','G7','Cm'],['Cm','Cm','Ab','Ab','Fm','Cm','D','G']
    def oom(b,seq,v=74,acc=False,hit=False,low=True):
        for i,c in enumerate(seq):
            r,t,f=CH[c]; root=near(r if i%2==0 else (f if c!='G7' else 'D'),33)
            if low: s.n('bpizz',b+i,0,1,root,v+10)
            for x in(1,2):
                for q in(near(t,55),near(f,58)): s.n('pizz',b+i,x,.8,q,v-6)
                if acc: s.n('acc',b+i,x,.6,near(t,60),v-6); s.n('acc',b+i,x,.6,near(f,64),v-6)
            if hit: s.n('taiko',b+i,0,1,45,v+14); s.n('taiko',b+i,2,.7,50,v-10); s.n('tamb',b+i,1,.5,54,v-10); s.n('tamb',b+i,2,.5,54,v-16)
    def growl(b,seq,v=86):
        for i,c in enumerate(seq):
            r,t,f=CH[c]; R=near(r,36)
            for k,q in enumerate((R,near(f,R),near(r,R+1),near(f,R),near(t,R),near(f,R))): s.n('celli',b+i,k*.5,.42,q+(12 if q<42 else 0),v+(12 if k in(0,3) else -6))
            s.n('bass',b+i,0,1.2,R,v+6); s.n('bass',b+i,2,.8,R,v-4)
    s.line('box',0,A,76,12); 
    oom(8,ca,66); s.line('box',8,A,80,12); s.line('clar',8,"r:3 | r:3 | r:3 | r:1 G4:1 F#4:1 | G4:3 | r:3 | r:3 | C4:1 Eb4:1 G4:1",72)
    oom(16,ca2,72,acc=True); s.line('clar',16,A2,86,-12); s.line('xyl',16,A2,64)
    oom(24,cb,74,acc=True,hit=True); s.line('bsn',24,B,88,-24); s.line('clar',24,"Eb5:3 | D5:3 | C5:3 | Eb5:3 | C5:3 | C5:3 | A4:3 | B4:3",70)
    oom(32,ca2,80,acc=True,hit=True); s.line('vln',32,A2,94); s.line('box',32,A2,72,12)
    # the mask slips
    for z,b in enumerate((40,48)):
        s.n('crash',b,0,4,49,96); growl(b,cb,88+z*4); oom(b,cb,78,hit=True,low=False); s.line('tbn',b,B,94,-24); s.line('tpt',b,B,84,-12 if z==0 else 0); s.n('timp',b,0,2,'C3',92)
        for i,c in enumerate(cb): [s.n('choir',b+i,0,3.03,near(x,56),84+z*4) for x in CH[c]]
    s.line('vln',48,"G5:3 | Eb5:3 | Eb5:3 | Ab5:3 | Ab5:3 | G5:3 | F#5:3 | G5:3",92)
    # alone with the box again, slower notes, wrong notes
    s.line('box',56,"G5:3 | Eb5:3 | C5:3 | F#5:6 | G5:3 | Ab5:3 | B4:3",70,12); s.line('cel',56,"r:3 | r:2 Db6:1 | C6:3 | r:3 | r:2 Ab5:1 | G5:3 | r:3 | r:3",58)
    for b in range(56,64): s.n('taiko',b,0,1,43,62+(b-56)*3)
    s.line('bass',60,"C2:12 |",56)
    s.n('crash',64,0,4,49,100)
    for b,seq,m in((64,ca,A),(72,ca2,A2)):
        growl(b,seq,90); oom(b,seq,82,acc=True,hit=True,low=False); s.line('vln',b,m,100); s.line('tpt',b,m,86,-12); s.line('clar',b,m,86); 
        for i,c in enumerate(seq): [s.n('choir',b+i,0,3.03,near(x,56),82) for x in CH[c][:3]]
    s.n('crash',80,0,4,49,96)
    growl(80,cb,94); oom(80,cb,84,hit=True,low=False); s.line('tbn',80,B,100,-24); s.line('vln',80,B,100); s.line('box',80,B,80,12)
    growl(88,ca2,96); oom(88,ca2,86,acc=True,hit=True,low=False); s.line('tbn',88,A2,98,-24); s.line('vln',88,A2,104); s.line('tpt',88,A2,92)
    for q in('C3','G3','C4','Eb4'): s.n('tbn',96,0,1,q,104)
    s.n('timp',96,0,2,'C3',104); s.n('taiko',96,0,2,43,112); s.n('bass',96,0,1,'C2',110); s.n('crash',96,0,5,49,100)
    s.line('box',97,"r:1 G5:1 Eb5:1 | C5:2 F#5:1 | G5:3",66,12)
    swells(s,('choir',),8,100,120)
    return s,100,2.4,1.8,-16.5,'The Man Without a Face'

def mirror():   # Princess Valerie against her own reflection: her theme and its mirror image, ice and heartbeat. 3/4
    s=Song(112,3,24); P=s.part; base(s,0,.45)
    P('eng',40,48,-24,.25,.3,.03,legato=.7); P('cel',0,8,-26,-.35,.5); P('harp',0,46,-25,.3,.45); P('glass',0,92,-30,0,.6,.05); P('solo',8,40,-21.5,-.35,.42,.05); P('cello',0,42,-21.5,.35,.42,.05); P('choir',0,52,-24.5,0,.58,.08)
    P('vln',20,49,-22.5,-.3,.4,.08); P('horn',0,60,-23.5,.25,.45,.04); P('taiko',0,116,-23.5,-.1,.35); P('bd',8,116,-24.5,0,.35); P('timp',0,47,-26,.1,.4); P('bell',0,14,-31,.2,.6); P('crash',128,48,-31,0,.5)
    T="D4:1 A4:2 | Bb4:1.5 A4:.5 F4:1 | G4:1 Bb4:1 D5:1 | A4:3 | G4:1 D5:2 | Eb5:1.5 D5:.5 Bb4:1 | C#5:1 Bb4:1 G4:1 | A4:3"
    M="D5:1 G4:2 | F4:1.5 G4:.5 Bb4:1 | A4:1 F4:1 D4:1 | F4:3 | Bb4:1 G4:2 | G4:1.5 Bb4:.5 Eb5:1 | E4:1 G4:1 A4:1 | D4:3"
    U="A5:2 G5:.5 F5:.5 | D5:3 | Bb5:2 A5:.5 G5:.5 | Eb5:3 | F5:2 D5:1 | G5:2 Eb5:1 | E5:1 G5:1 C#5:1 | D5:3"
    ct,cm,cu=['Dm','Bb','Gm','F','Gm','Eb','A','A'],['Gm','Bb','Dm','Dm','Gm','Eb','A','Dm'],['Dm','Bb','Gm','Eb','Bb','Eb','A','Dm']
    def ice(b,seq,v=60): pluck(s,'cel',b,seq,CH,[5,4,3,5,4,3],.5,v,55); pluck(s,'harp',b,seq,CH,[0,2,3,4,3,2],.5,v+4,43)
    def eng(b,seq,v=82):
        for i,c in enumerate(seq):
            r,t,f=CH[c]; R=near(r,43); 
            for k,q in enumerate((R,near(f,R),near(r,R+1),near(f,R),near(t,R),near(f,R))): s.n('eng',b+i,k*.5,.5,q,v+(12 if k in(0,3) else -6))
    def heart(b,n,v=72,full=False):
        for i in range(n):
            s.n('bd',b+i,0,1.4,36,v+8); s.n('bd',b+i,.5,1.4,36,v-10)
            if full: s.n('taiko',b+i,0,1,45,v+10); s.n('taiko',b+i,1.5,1,45,v); s.n('taiko',b+i,2.5,.5,50,v-12)
    ice(0,['Dm','Dm','Eb','Dm'],56); s.n('bell',0,0,6,'D5',56); s.line('glass',0,"A5:3 | A5:3 | Bb5:3 | A5:3",60); heart(2,2,58)
    ice(4,ct,60); heart(4,8,64); s.line('solo',4,T,86,12); strings(s,4,ct,CH,46,('celli','bass'))
    ice(12,cm,60); heart(12,8,66); s.line('cello',12,M,88,-12); strings(s,12,cm,CH,52,('vla','bass')); s.line('glass',12,"Bb5:3 | Bb5:3 | A5:3 | A5:3 | Bb5:3 | Bb5:3 | A5:3 | A5:3",56)
    eng(20,ct,76); heart(20,8,76,True); s.line('vln',20,T,92,12); s.line('horn',20,T,84); strings(s,20,ct,CH,62)
    eng(28,cm,80); heart(28,8,80,True); s.line('horn',28,M,94); s.line('cello',28,M,90,-12); strings(s,28,cm,CH,66); ice(28,cm,56)
    s.n('crash',36,0,4,49,90)
    for b in(36,44):
        eng(b,cu,86); heart(b,8,84,True); s.line('vln',b,U,98); s.line('horn',b,U,90,-12); strings(s,b,cu,CH,74)
        for i,c in enumerate(cu): [s.n('choir',b+i,0,3.03,near(x,57),84) for x in CH[c]]
    # the two of them face each other: question and answer
    s.n('bell',52,0,6,'D5',60); ice(52,['Dm','Dm','Eb','Eb','Gm','Gm','A','A'],54); heart(52,8,62)
    s.line('solo',52,"D5:1 A5:2 | r:3 | Eb5:1 Bb5:2 | r:3 | G5:1 D6:2 | r:3 | A5:1 E6:2 | C#6:3",88); s.line('cello',52,"r:3 | A3:1 D3:2 | r:3 | Bb3:1 Eb3:2 | r:3 | D4:1 G3:2 | r:3 | A3:3",90)
    strings(s,52,['Dm','Dm','Eb','Eb','Gm','Gm','A','A'],CH,52,('celli','bass','vla'))
    s.n('crash',60,0,4,49,100)
    for b,seq,a,h in((60,ct,T,None),(68,cm,M,None),(76,cu,U,1)):
        eng(b,seq,90); heart(b,8,88,True); s.line('vln',b,a,102,0 if h else 12); s.line('horn',b,a,98,-12 if h else 0); s.line('cello',b,a,92,-24 if h else -12); strings(s,b,seq,CH,78)
        for i,c in enumerate(seq): [s.n('choir',b+i,0,3.03,near(x,57),88) for x in CH[c]]
    s.n('timp',60,0,2,'D3',90); s.n('timp',76,0,2,'D3',96)
    ice(84,['Dm','Eb','Dm'],52); s.n('bell',84,0,6,'D5',58); s.line('solo',84,"D5:1 A5:2 | Bb5:3 | A5:6 |",70); strings(s,84,['Dm','Eb','Dm','Dm'],CH,46,('celli','bass')); heart(84,3,56)
    swells(s,STR+('choir',),8,86,116); swells(s,('solo','cello','vln','horn'),4,94,122)
    return s,88,2.4,2.8,-17,'The Other Valerie'

def reficul():  # the fallen angel: church organ, a choir that marches, war drums and a broken hymn. D minor, 4/4
    s=Song(126,4,25); P=s.part; base(s,1,.3,True)
    P('organ',0,19,-22.5,0,.45); P('eng',40,48,-22.5,.25,.22,.03,legato=.62); P('choir',0,52,-21,0,.5,.08); P('ooh',0,53,-26,0,.6,.08); P('horn',0,60,-22.5,.2,.42,.035); P('tbn',0,57,-22,.3,.38,.03); P('tuba',0,58,-24.5,.2,.3,.03); P('tpt',0,56,-25,-.1,.42,.02)
    P('vfast',20,48,-24,-.35,.3,.03,legato=.7); P('vln',20,49,-22,-.3,.38,.08); P('trem',20,44,-28,-.2,.45,.05); P('pno',0,0,-25.5,-.1,.25); P('cello',0,42,-21,-.05,.4,.05)
    P('taiko',0,116,-20.5,-.12,.3); P('bd',8,116,-22,0,.32); P('timp',0,47,-24,.12,.35); P('bell',8,14,-24.5,-.2,.55); P('crash',128,48,-28,0,.42); P('orch',0,55,-27,0,.35)
    # his hymn falls where Valerie's theme rises
    H1="D5:3 C#5:1 | D5:2 A4:2 | Bb4:3 A4:1 | F4:4 | G4:2 Bb4:2 | Ab4:3 F4:1 | E4:2 G4:2 | A4:4"
    H2="D5:3 C#5:1 | D5:2 F5:2 | Eb5:3 D5:1 | Bb4:4 | D5:2 G5:2 | F5:3 D5:1 | C#5:2 E5:2 | D5:4"
    c1,c2=['Dm','Dm','Gm','Bb','Gm','Fm','A','A'],['Dm','Bb','Eb','Eb','Gm','Bb','A','Dm']
    V="D4:1 A4:3 | Bb4:2 A4:1 F4:1 | G4:1 Bb4:1 D5:2 | A4:4 | G4:1 D5:3 | Eb5:2 D5:1 Bb4:1 | A4:2 C#5:2 | D5:4"; cv=['Dm','Bb','Gm','Dm','Gm','Eb','A','Dm']
    def eng(b,seq,v=86,pno=True):
        for i,c in enumerate(seq):
            r,t,f=CH[c]; R=near(r,38); o=near(r,R+1); F=near(f,R); tt=near(t,R)
            for k,q in enumerate((R,R,o,R,F,R,tt,F)): s.n('eng',b+i,k*.5,.5,q,v+(14 if k in(0,2,4) else -4))
            lo=near(r,31)
            for k in(0,2,3): s.n('bass',b+i,k,.8,lo,v+4)
            if pno: s.n('pno',b+i,0,1.5,lo,v); s.n('pno',b+i,0,1.5,lo-12 if lo>=33 else lo+12,v); s.n('pno',b+i,2,1,lo,v-6)
    def drums(b,n,v=86,fill=True):
        for i in range(n):
            for t,a in((0,16),(1,-10),(1.5,-16),(2,12),(3,2),(3.5,-8)): s.n('taiko',b+i,t,.6,45 if a>0 else 50,v+a)
            s.n('bd',b+i,0,1.5,38,v+8); s.n('bd',b+i,2,1.5,38,v-4)
        if fill:
            for k in range(8): s.n('taiko',b+n-1,2+k*.25,.4,(52,50,48,50,48,45,45,43)[k],v-12+k*4)
    def org(b,seq,v=84):
        for i,c in enumerate(seq):
            r,t,f=CH[c]; s.n('organ',b+i,0,4.03,near(r,26),v)
            for q in(near(r,38),near(f,50),near(r,57),near(t,57)): s.n('organ',b+i,0,4.03,q,v-8)
    def sing(b,seq,v=88):
        for i,c in enumerate(seq): [s.n('choir',b+i,0,4.03,near(x,57),v-8) for x in CH[c]]
    def low(b,seq,v=86):
        for i,c in enumerate(seq): s.n('tuba',b+i,0,4.03,near(CH[c][0],31),v)
    # the gate: bells and organ
    s.n('bell',0,0,8,'D4',90); s.n('bell',2,0,8,'D4',84); s.n('bell',4,0,8,'Eb4',86); s.n('bell',6,0,8,'D4',90)
    s.line('organ',0,"D4:3 C#4:1 | D4:2 A3:2 | Bb3:3 A3:1 | F3:4",80,12); s.line('organ',0,"D2:16 |",84); s.n('orch',0,0,1,50,90)
    org(4,['Eb','Dm','Eb','A'],86); s.line('ooh',4,"G4:4 | F4:4 | G4:4 | E4:4",74)
    for b in range(4,8): s.n('bd',b,0,2,38,80+(b-4)*4); s.n('bd',b,2,2,38,66+(b-4)*4)
    for k in range(16): s.n('timp',7,k*.25,.3,'A2',50+k*4)
    def crash(b,v=104): s.n('crash',b,0,6,49,v); s.n('timp',b,0,2,'D3',v); s.n('orch',b,0,1,50,v-6)
    crash(8); eng(8,c1); drums(8,8); s.line('choir',8,H1,96,0); s.line('tbn',8,H1,90,-12); low(8,c1); org(8,c1,70)
    crash(16,98); eng(16,c2,90); drums(16,8,90); s.line('choir',16,H2,100,0); s.line('horn',16,H2,96,-12); s.line('tbn',16,H2,88,-24); low(16,c2); 
    for i,c in enumerate(c2):
        r,t,f=CH[c]
        for k,q in enumerate((r,f,r,t,r,f,t,f)): s.n('vfast',16+i,k*.5,.5,near(q,69 if k%2==0 else 72),84)
    # he lowers his voice
    cq=['Dm','Eb','Dm','Eb','Gm','Bb','Eb','A']; crash(24,80); strings(s,24,cq,CH,56,('celli','bass'),4)
    s.line('trem',24,"A5:4 | Bb5:4 | A5:4 | G5:4 | Bb5:4 | Bb5:4 | Eb6:4 | E6:4",62); s.line('ooh',24,"D5:3 C#5:1 | Eb5:4 | D5:2 A4:2 | Bb4:4 | D5:2 Bb4:2 | F4:4 | G4:2 Bb4:2 | A4:4",82)
    for i in range(8): s.n('bell',24+i,0,4,'D4' if i%2==0 else 'A3',66); s.n('bd',24+i,0,1.5,38,72+i*3); s.n('bd',24+i,.75,1.5,38,54+i*3)
    for k in range(16): s.n('timp',31,k*.25,.3,'A2',46+k*4)
    crash(32); eng(32,c2,92); drums(32,8,92); sing(32,c2,96); org(32,c2,80); s.line('vln',32,H2,102,0); s.line('horn',32,H2,98,-12); s.line('tbn',32,H2,92,-24); low(32,c2,90)
    # Valerie answers, alone, then not alone
    strings(s,40,cv,CH,54,STR,4); s.line('cello',40,V,94,0)
    for i in range(8): s.n('bd',40+i,0,1.5,38,68+i*3); s.n('bd',40+i,.75,1.5,38,50+i*3)
    s.line('ooh',44,"D4:4 | Eb4:4 | E4:4 | F4:4",66)
    eng(48,cv,84); drums(48,8,82); s.line('vln',48,V,98,12); s.line('horn',48,V,96,0); sing(48,cv,84); low(48,cv,78)
    # both songs at once
    crash(56,112); eng(56,c1,94); drums(56,8,94); s.line('choir',56,H1,104,0); s.line('tbn',56,H1,98,-12); org(56,c1,86); low(56,c1,92); s.line('vln',56,H1,96,0)
    crash(64,114); eng(64,c2,96); drums(64,8,96); s.line('choir',64,H2,108,0); s.line('vln',64,H2,106,0); s.line('horn',64,H2,102,-12); s.line('tpt',64,H2,96,-12); s.line('tbn',64,H2,98,-24); org(64,c2,90); low(64,c2,94)
    for t,v in((0,108),(1,108),(2,118)):
        for nme,qs in{'tbn':('D3','A3'),'horn':('D4','F4','A4'),'tuba':('D2',),'bass':('D2',),'eng':('D3',),'pno':('D1','D2'),'choir':('D4','F4','A4'),'organ':('D2','A3','D4','F4'),'timp':('D3',),'bd':(38,),'taiko':(43,),'orch':(50,)}.items():
            for q in qs: s.n(nme,72,t,.6 if t<2 else 4,q,min(127,v))
    s.n('crash',72,2,6,49,112); s.n('bell',72,2,8,'D4',96)
    swells(s,STR,8,96,118); swells(s,('ooh','cello','vln','horn'),4,98,124)
    return s,73.5,3.2,2.6,-16,'Reficul'

if __name__=='__main__':
    k=sys.argv[1]; s,bars,tail,hall,lufs,title=globals()[k]()
    y=s.mix(bars,tail,hall=hall); np.save(f'/tmp/{k}_stems.npy',dict(s.stems),allow_pickle=True); master(y,k+'.mp3',lufs,ratio=2.2,fade_out=1.8,br='112k',title=title)
