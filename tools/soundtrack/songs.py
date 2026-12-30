# Five more pieces. python3 songs.py <name> records one of them.
#   menu: market ("Market Day in Hadevlnyia"), road ("The Road to the Fields"), forest ("The Forest of Love")
#   games: candle ("Candlelight"), stone ("Quiet Stone")
import sys
from lib import *
CH={'Dm':('D','F','A'),'C':('C','E','G'),'F':('F','A','C'),'Bb':('Bb','D','F'),'G':('G','B','D'),'Am':('A','C','E'),'Em':('E','G','B'),'D':('D','F#','A'),'B':('B','D#','F#')}
def base(s,lv=0,wet=.42):
    P=s.part; P('vln2',25,49,-27+lv,-.2,wet,.09); P('vla',30,49,-28+lv,.12,wet,.09); P('celli',40,49,-26+lv,.3,wet,.08); P('bass',50,49,-25.5+lv,.35,.3,.08)
STR=('vln2','vla','celli','bass')

def market():   # a fair in the streets: a round dance in D for recorder, fiddle, lute and hand drums
    s=Song(300,6,11); P=s.part; base(s,-1,.3)
    P('rec',0,74,-21,.15,.3,.015,legato=.86); P('fid',0,110,-22.5,-.3,.28,.02,legato=.9); P('lute',0,24,-24,-.15,.22); P('mand',16,25,-28,.35,.22); P('oboe',0,69,-22.5,-.1,.35,.02)
    P('drum',0,117,-25,.05,.25); P('tamb',128,0,-33,.25,.25); P('dulc',0,15,-28,.4,.3)
    A="D5:2 E5:1 F5:2 D5:1 | A4:3 D5:3 | E5:2 F5:1 E5:2 C5:1 | G4:3 C5:3 | D5:2 E5:1 F5:2 G5:1 | A5:3 F5:3 | G5:2 E5:1 C5:2 E5:1 | D5:6"
    B="A5:2 B5:1 A5:2 G5:1 | F5:3 D5:3 | G5:2 A5:1 G5:2 F5:1 | E5:3 C5:3 | F5:2 G5:1 F5:2 E5:1 | D5:2 E5:1 F5:3 | E5:2 D5:1 C5:2 E5:1 | D5:6"
    C="C5:3 F5:3 | A5:4 G5:2 | F5:3 D5:3 | E5:6 | D5:3 F5:3 | Bb5:4 A5:2 | G5:3 E5:3 | D5:6"
    ca,cb,cc=['Dm','Dm','C','C','Dm','F','C','Dm'],['Dm','Dm','C','C','F','Bb','C','Dm'],['F','F','Dm','C','Bb','Bb','C','Dm']
    def back(b,seq,v=70,drum=True,tamb=False,strs=0):
        pluck(s,'lute',b,seq,CH,[0,None,2,3,None,4],1,v,45)
        for i in range(len(seq)):
            if drum:
                for t,x in((0,84),(2,54),(3,72),(5,58)): s.n('drum',b+i,t,.8,45 if t in(0,3) else 50,x+(v-70))
            if tamb:
                for t,x in((0,74),(2,46),(3,64),(4,42),(5,50)): s.n('tamb',b+i,t,.5,54,x)
        if strs: strings(s,b,seq,CH,strs)
    back(0,['Dm']*2,62,drum=False); back(2,['Dm']*2,66)
    back(4,ca,68); s.line('rec',4,A,84)
    back(12,ca,72,tamb=True); s.line('rec',12,A,88); s.line('dulc',12,A,64,-12)
    back(20,cb,74,tamb=True); s.line('fid',20,B,86,-12)
    back(28,cb,76,tamb=True,strs=58); s.line('fid',28,B,88,-12); s.line('rec',28,B,84)
    back(36,cc,64,drum=False,strs=64); s.line('oboe',36,C,82,-12)
    back(44,cc,68,strs=68); s.line('oboe',44,C,84,-12); s.line('rec',44,C,72); s.line('fid',44,"A4:6 | C5:6 | A4:6 | G4:6 | F4:6 | D4:6 | E4:6 | F4:6",68)
    back(52,ca,60,drum=False); s.line('mand',52,A,80,-12)
    back(60,ca,72,tamb=True); s.line('rec',60,A,86); s.line('mand',60,A,74,-12)
    back(68,cb,76,tamb=True,strs=60); s.line('fid',68,B,90,-12); s.line('dulc',68,B,66,-12)
    back(76,cb,78,tamb=True,strs=64); s.line('fid',76,B,92,-12); s.line('rec',76,B,90)
    back(84,ca,80,tamb=True,strs=66); s.line('fid',84,A,92,-12); s.line('rec',84,A,92); s.line('mand',84,A,80,-12)
    s.line('rec',92,"D5:2 A4:1 D5:3 | D5:6 |",84); s.line('fid',92,"D4:2 A3:1 D4:3 | D4:6 |",84)
    for t,x in((0,80),(2,56),(3,76)): s.n('drum',92,t,.8,45,x)
    s.n('drum',93,0,2,45,84); pluck(s,'lute',92,['Dm'],CH,[0,None,2,3,None,None],1,70,45)
    for q in('D3','A3','D4','F4','A4'): s.n('lute',93,0,6,q,72)
    swells(s,STR,8,80,110); swells(s,('rec','fid','oboe'),8,100,122)
    return s,94,2.0,1.6,-18.5,'Market Day in Hadevlnyia'

def road():     # open country in the morning: warm, G major
    s=Song(84,4,12); P=s.part; base(s)
    P('gtr',0,24,-24,-.25,.3); P('oboe',0,68,-22.5,-.1,.4,.02); P('fl',0,73,-22.5,.2,.42,.03); P('horn',0,60,-24.5,.25,.48,.04); P('vln',20,49,-22.5,-.3,.4,.09); P('harp',0,46,-27,.35,.4); P('timp',0,47,-31,.1,.5)
    A="D4:1 G4:1 B4:2 | C5:1.5 B4:.5 A4:2 | B4:1 G4:1 E4:2 | D4:4 | E4:1 G4:1 C5:2 | B4:1.5 A4:.5 G4:2 | "
    A1,A2=A+"A4:1 B4:1 C5:1 A4:1 | D5:4",A+"A4:1 C5:1 B4:1 F#4:1 | G4:4"
    B="E5:2 D5:1 B4:1 | C5:3 B4:1 | A4:1 B4:1 C5:1 E5:1 | D5:4 | E5:2 G5:2 | F#5:1.5 E5:.5 D5:2 | C5:1 B4:1 A4:1 G4:1 | A4:4"
    c1,c2,cb=['G','Am','Em','G','C','G','Am','D'],['G','Am','Em','G','C','G','D','G'],['Em','C','Am','G','C','D','Am','D']
    g=[0,2,3,4,5,4,3,2]; h=[0,2,4,5,6,5,4,2]
    pluck(s,'gtr',0,['G','C','G','D'],CH,g,.5,62,43); strings(s,2,['G','D'],CH,48,('celli','bass'))
    pluck(s,'gtr',4,c1,CH,g,.5,66,43); s.line('oboe',4,A1,82,12); strings(s,4,c1,CH,52,('celli','bass'))
    pluck(s,'gtr',12,c2,CH,g,.5,68,43); s.line('fl',12,A2,84,12); strings(s,12,c2,CH,58)
    pluck(s,'gtr',20,cb,CH,g,.5,70,43); s.line('vln',20,B,86); strings(s,20,cb,CH,66); s.line('horn',20,"G3:4 | G3:4 | E3:4 | G3:4 | G3:4 | A3:4 | C4:4 | A3:4",70)
    pluck(s,'gtr',28,c2,CH,g,.5,72,43); pluck(s,'harp',28,c2,CH,h,.5,60,43); s.line('vln',28,A2,92,12); s.line('horn',28,A2,80); strings(s,28,c2,CH,74)
    for b in range(28,36): s.n('timp',b,0,2,near(CH[c2[b-28]][0],38),58)
    pluck(s,'harp',36,cb,CH,h,.5,62,43); s.line('oboe',36,B,82); s.line('fl',36,"B5:4 | G5:4 | E5:4 | G5:4 | G5:4 | A5:4 | E5:4 | F#5:4",62); strings(s,36,cb,CH,60)
    pluck(s,'gtr',44,c2,CH,g,.5,64,43); s.line('fl',44,A2,78,12); strings(s,44,c2,CH,50,('vla','celli','bass'))
    pluck(s,'gtr',52,['C','D'],CH,g,.5,58,43); strings(s,52,['C','D','G'],CH,48); s.line('oboe',52,"E5:2 G5:2 | F#5:2 A4:2 | B4:4 |",70)
    for k,q in enumerate(['G2','D3','G3','B3','D4','G4']): s.n('gtr',54,k*.25,4,q,64-k*3)
    swells(s,STR,8,80,112); swells(s,('oboe','fl','vln','horn'),4,90,120)
    return s,55,2.2,2.4,-18,'The Road to the Fields'

def forest():   # among silver trees: harp, celesta, voices and a single violin, E minor
    s=Song(92,3,13); P=s.part; base(s,-1,.5)
    P('harp',0,46,-24,.25,.42); P('cel',0,8,-28,-.35,.5); P('solo',8,40,-22,-.1,.45,.05); P('fl',0,73,-23.5,.2,.5,.03); P('ooh',0,53,-25.5,0,.6,.08); P('horn',0,60,-27,.3,.5,.04); P('bell',0,14,-34,.3,.6)
    A="B4:2 E5:1 | G5:2 F#5:1 | E5:1 D5:1 B4:1 | C5:3 | A4:2 D5:1 | F#5:2 E5:1 | "
    A1,A2=A+"D5:1 C5:1 A4:1 | B4:3",A+"C5:1 A4:1 F#4:1 | E4:3"
    B="G5:3 | F#5:1 G5:1 A5:1 | B5:3 | A5:1 G5:1 F#5:1 | E5:3 | D5:1 E5:1 F#5:1 | G5:2 E5:1 | F#5:3"
    c1,c2,cb=['Em','Em','G','C','D','D','Am','B'],['Em','Em','G','C','D','D','D','Em'],['C','D','Em','D','C','D','C','B']
    h=[0,2,3,4,5,4]
    def harp(b,seq,v=66,cel=0):
        pluck(s,'harp',b,seq,CH,h,.5,v,40)
        if cel: pluck(s,'cel',b,seq,CH,[None,None,5,7,8,6],.5,cel,60)
    harp(0,['Em','Em','C','B'],60); s.n('bell',0,0,6,'E5',56)
    harp(4,c1,66); s.line('fl',4,A1,82); strings(s,4,c1,CH,46,('celli','bass'))
    harp(12,c2,68,52); s.line('solo',12,A2,86); strings(s,12,c2,CH,56)
    harp(20,cb,70,56); s.line('ooh',20,B,78); s.line('ooh',20,"E5:3 | D5:3 | G5:3 | F#5:3 | C5:3 | A4:3 | C5:3 | D#5:3",66); strings(s,20,cb,CH,60)
    harp(28,cb,74,58); s.line('solo',28,B,92); s.line('ooh',28,"C5:3 | D5:3 | E5:3 | D5:3 | C5:3 | A4:3 | G4:3 | F#4:3",70); s.line('horn',28,"G3:3 | A3:3 | B3:3 | A3:3 | G3:3 | A3:3 | C4:3 | B3:3",66); strings(s,28,cb,CH,70)
    harp(36,c1,62,54); s.line('cel',36,A1,66,12); s.n('bell',36,0,6,'E5',52)
    harp(44,c2,72,56); s.line('solo',44,A2,90); s.line('fl',44,"G5:3 | B5:3 | B5:3 | G5:3 | F#5:3 | A5:3 | A5:3 | B5:3",62); strings(s,44,c2,CH,64); s.line('ooh',44,"E4:3 | G4:3 | G4:3 | G4:3 | F#4:3 | F#4:3 | F#4:3 | E4:3",62)
    harp(52,['C','D','Em'],58,48); strings(s,52,['C','D','Em','Em'],CH,48); s.line('fl',52,"G5:2 E5:1 | F#5:2 D5:1 | E5:6 |",70)
    for k,q in enumerate(['E3','B3','E4','G4','B4','E5']): s.n('harp',55,k*.5,4,q,58-k*3)
    swells(s,STR,8,76,112); swells(s,('solo','fl','horn'),4,88,120); swells(s,('ooh',),8,90,116)
    return s,56,2.6,3.0,-18.5,'The Forest of Love'

def candle():   # for a quiet game by candlelight: a lute thinking aloud, A minor
    s=Song(66,4,14); P=s.part; base(s,-1)
    P('lute',0,24,-21,-.1,.34); P('acc',0,24,-26,.2,.3); P('cl',0,71,-25,.25,.42,.03); P('harp',0,46,-28,.35,.4)
    A="E4:2 A4:1 B4:1 | C5:3 B4:1 | A4:2 G4:1 E4:1 | G4:4 | F4:2 A4:1 C5:1 | B4:3 G4:1 | A4:1 G4:1 E4:1 D4:1 | E4:4"
    B="C5:2 D5:1 E5:1 | D5:3 B4:1 | C5:2 A4:2 | G4:4 | A4:2 C5:1 E5:1 | D5:3 A4:1 | B4:1 A4:1 G4:1 B4:1 | A4:4"
    ca,cb=['Am','Am','C','C','F','G','Am','Em'],['F','G','Am','C','F','Dm','Em','Am']
    a=[0,None,2,None,3,None,2,None]; b2=[0,2,3,4,3,2,3,2]
    pluck(s,'acc',0,['Am','Am'],CH,a,.5,60,40)
    pluck(s,'acc',2,ca,CH,a,.5,62,40); s.line('lute',2,A,78)
    pluck(s,'acc',10,cb,CH,b2,.5,62,40); s.line('lute',10,B,80); strings(s,10,cb,CH,46,('vla','celli','bass'))
    pluck(s,'acc',18,ca,CH,b2,.5,60,40); s.line('cl',18,A,76); strings(s,18,ca,CH,50); pluck(s,'harp',18,ca,CH,[None,None,None,None,4,5,6,None],.5,52,45)
    pluck(s,'acc',26,cb,CH,b2,.5,64,40); s.line('lute',26,B,82); s.line('cl',26,"A4:4 | G4:4 | E4:4 | E4:4 | F4:4 | F4:4 | G4:4 | E4:4",58); strings(s,26,cb,CH,54)
    strings(s,34,['Am'],CH,44); 
    for k,q in enumerate(['A2','E3','A3','C4','E4','A4']): s.n('lute',34,k*.25,5,q,66-k*3)
    swells(s,STR,8,74,104); swells(s,('cl',),4,86,114)
    return s,35,2.4,2.2,-24,'Candlelight'

def stone():    # an empty hall and an old game: dulcimer, cello and low voices, D Dorian
    s=Song(70,3,15); P=s.part; base(s,-1)
    P('dulc',0,15,-23.5,-.2,.36); P('cello',0,42,-21.5,.1,.42,.05); P('rec',0,74,-24,.2,.48,.02); P('ooh',0,53,-29,0,.6,.08); P('harp',0,46,-27,.3,.4)
    A="D4:2 F4:1 | G4:3 | A4:2 G4:1 | F4:3 | "
    A1,A2=A+"E4:2 G4:1 | C5:2 B4:1 | A4:2 F4:1 | E4:3",A+"E4:1 F4:1 G4:1 | A4:2 E4:1 | F4:1 E4:1 C4:1 | D4:3"
    B="A4:1 C5:2 | B4:2 G4:1 | A4:1 B4:1 C5:1 | D5:3 | C5:2 A4:1 | G4:2 E4:1 | F4:2 G4:1 | A4:3"
    c1,c2,cb=['Dm','G','F','F','C','C','Dm','Am'],['Dm','G','F','F','C','Am','F','Dm'],['F','G','Am','G','F','C','Dm','Am']
    d=[0,None,2,3,None,2]; h=[0,2,3,4,3,2]
    pluck(s,'dulc',0,['Dm','Dm'],CH,d,.5,56,50)
    pluck(s,'dulc',2,c1,CH,d,.5,60,50); s.line('cello',2,A1,82,-12)
    pluck(s,'dulc',10,c2,CH,d,.5,62,50); s.line('cello',10,A2,84,-12); strings(s,10,c2,CH,44,('vla','bass'))
    pluck(s,'harp',18,cb,CH,h,.5,60,43); s.line('rec',18,B,76,12); strings(s,18,cb,CH,48)
    pluck(s,'dulc',26,c1,CH,h,.5,60,50); strings(s,26,c1,CH,44,('ooh','bass')); s.line('harp',26,A1,62,12)
    pluck(s,'harp',34,cb,CH,h,.5,60,43); s.line('cello',34,B,84,-12); s.line('rec',34,"C5:3 | D5:3 | E5:3 | D5:3 | C5:3 | E5:3 | D5:3 | C5:3",58); strings(s,34,cb,CH,52)
    pluck(s,'dulc',42,c2,CH,d,.5,58,50); s.line('cello',42,A2,80,-12); strings(s,42,c2,CH,46,('vla','celli','bass'))
    strings(s,50,['Dm'],CH,42,('celli','bass'))
    for k,q in enumerate(['D3','A3','D4','F4','A4']): s.n('dulc',50,k*.25,4,q,58-k*3)
    swells(s,STR+('ooh',),8,74,104); swells(s,('cello','rec'),4,88,118)
    return s,51,2.2,2.6,-24,'Quiet Stone'

if __name__=='__main__':
    k=sys.argv[1]; s,bars,tail,hall,lufs,title=globals()[k]()
    y=s.mix(bars,tail,hall=hall); np.save(f'/tmp/{k}_stems.npy',dict(s.stems),allow_pickle=True); master(y,k+'.mp3',lufs,ratio=1.8,fade_out=1.8,br='112k',title=title)
