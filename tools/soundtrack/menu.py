# "The Pact" · menu theme. D minor, 3/4, slow. Valerie's theme: cello, then recorder, then the whole court.
from lib import *
s=Song(76,3,3); P=s.part
P('cello',0,42,-21,-.12,.38,.05); P('rec',0,74,-22.5,.15,.45,.02); P('vln',20,49,-22,-.3,.42,.09); P('vln2',25,49,-27,-.15,.42,.09)
P('vla',30,49,-28,.15,.42,.09); P('celli',40,49,-26,.3,.4,.08); P('bass',50,49,-25,.35,.3,.08)
P('harp',0,46,-25,.25,.4); P('lute',0,24,-30,-.3,.35); P('choir',0,52,-25.5,0,.6,.09); P('ooh',0,53,-28,.05,.6,.08)
P('horn',0,60,-24.5,.2,.5,.04); P('timp',0,47,-26,.1,.5); P('bell',8,14,-28,-.2,.6); P('cym',128,48,-33,0,.5); P('oboe',0,69,-25,-.2,.45,.02)
CH={'Dm':('D','F','A'),'Bb':('Bb','D','F'),'F':('F','A','C'),'Gm':('G','Bb','D'),'C':('C','E','G'),'A':('A','C#','E'),'Eb':('Eb','G','Bb'),'Am':('A','C','E'),'Dsus':('D','G','A')}
def near(pc,lo): # the pitch class pc, first one at or above lo
    q=p(pc+'0')
    while q<lo: q+=12
    return q
def chords(b0,seq,parts=('vln2','vla','celli','bass'),v=70,harp=True,lute=False,choir=None,bassline=None):
    lo={'vln2':67,'vla':60,'celli':50,'bass':36}
    for i,c in enumerate(seq):
        t=CH[c]; b=b0+i; r=near(t[0],36)
        for nme in parts:
            if nme=='bass': s.n('bass',b,0,3.05,(near(t[0],33) if t[0] in('Bb','A') else near(t[0],36)),v)
            elif nme=='celli': s.n('celli',b,0,3.05,near(t[0],45),v); s.n('celli',b,0,3.05,near(t[2],50),v-6)
            elif nme=='vla': s.n('vla',b,0,3.05,near(t[1],58),v)
            else: s.n('vln2',b,0,3.05,near(t[2],64),v)
        if harp:
            up=[r+12 if r<43 else r,near(t[2],r+7),near(t[0],r+13),near(t[1],r+13),near(t[2],r+15),near(t[1],r+13)]
            up=sorted(set(up)); seq6=[up[0],up[1%len(up)],up[2%len(up)],up[-1],up[2%len(up)],up[1%len(up)]]
            for k,q in enumerate(seq6): s.n('harp',b,k*.5,2.2-k*.2,q,(74,54,58,64,56,50)[k]+(v-70)//2)
        if lute:
            for k,q in enumerate([near(t[0],50),near(t[1],57),near(t[2],62)]): s.n('lute',b,k,1.4,q,(72,56,58)[k])
        if choir:
            for q in (near(t[0],57),near(t[1],60),near(t[2],64)): s.n(choir,b,0,3.05,q,v)
A1="D4:1 A4:2 | Bb4:1.5 A4:.5 F4:1 | G4:1 Bb4:1 D5:1 | A4:3 | G4:1 D5:2 | E5:1.5 D5:.5 C5:1 | D5:1 Bb4:1 G4:1 | A4:2 E4:1"
A2="D4:1 A4:2 | Bb4:1.5 A4:.5 F4:1 | G4:1 Bb4:1 D5:1 | C5:2 A4:1 | G4:1 D5:2 | E5:1.5 F5:.5 G5:1 | Eb5:1.5 D5:.5 Bb4:1 | A4:1 C#5:1 E5:1 | D5:6 |"
B ="F5:2 E5:.5 F5:.5 | G5:2 E5:1 | F5:1 D5:1 A4:1 | Bb4:1 D5:1 F5:1 | A5:2 G5:.5 F5:.5 | G5:1.5 F5:.5 D5:1 | Eb5:1 F5:1 G5:1 | E5:2 C#5:1"
CA1=['Dm','Bb','Gm','F','Gm','C','Gm','A']; CA2=['Dm','Bb','Gm','F','Gm','C','Eb','A','Dm','Dm']; CB=['F','C','Dm','Bb','F','Gm','Eb','A']
# 0-7 dusk: a low drone, a far bell, the harp wakes
for b in (0,4): s.n('bell',b,0,6,'D4',62)
for b in range(0,8,2): s.n('bass',b,0,6.1,'D2',62); s.n('celli',b,0,6.1,'D3',52)
s.dyn('bass',0,8,60,100); s.dyn('celli',0,8,45,95)
chords(2,['Dm','Dm','Bb','Gm','Dsus','A'],parts=(),v=62)
s.line('ooh',4,"D4:3 | Bb3:3 | A3:3 | A3:3",58); s.line('ooh',4,"A4:3 | G4:3 | G4:3 | E4:3",58)
# 8-15 the theme alone, solo cello
s.line('cello',8,A1,84,-12); chords(8,CA1,parts=('bass','vla'),v=58)
# 16-25 recorder answers, strings move underneath
s.line('rec',16,A2,82,0); chords(16,CA2,v=62,lute=True)
s.line('oboe',20,"Bb4:3 | G4:3 | G4:2 F4:1 | E4:3 | F4:1 E4:1 D4:1 | A4:3",66)
s.n('bell',16,0,6,'D4',58); s.n('timp',25,0,1,'D2',44); s.n('timp',25,2,1,'A2',50)
# 26-33 the kingdom: horns and choir
s.line('horn',26,B,84,-12); chords(26,CB,v=72,choir='choir',lute=True)
# 34-41 the violins take it higher
s.line('vln',34,B,92,0); s.line('horn',34,"C4:3 | C4:3 | D4:3 | D4:3 | C4:3 | Bb3:3 | Bb3:3 | A3:2 A3:1",76)
chords(34,CB,v=84,choir='choir'); 
for b in range(26,42):
    r=near(CH[CB[(b-26)%8]][0],40); s.n('timp',b,0,1.5,r,52+(b-26)*2)
    if b>=34: s.n('timp',b,2,.8,r,48+(b-34)*2)
s.n('cym',34,0,4,49,70); s.n('cym',42,0,4,49,88); s.n('bell',34,0,5,'F4',62)
for k in range(12): s.n('timp',41,k*.25,.3,'A2',50+k*4)
# 42-51 the theme with everyone
s.line('vln',42,A2,98,0); s.line('vln',42,A2,80,-12); s.line('horn',42,A2,82,-12); chords(42,CA2,v=88,choir='choir',lute=True)
for b in range(42,51): s.n('timp',b,0,1.5,near(CH[CA2[b-42]][0],40),78-(b-42)*3); s.n('timp',b,2,.8,near(CH[CA2[b-42]][0],40),58)
s.n('bell',42,0,6,'D4',74); s.n('bell',50,0,6,'D4',62)
# 52-59 night again
chords(52,['Bb','Gm','Dm','Dsus','A'],parts=('bass','celli'),v=56,choir='ooh')
s.line('cello',52,"D4:1 F4:2 | Bb3:1 D4:2 | D4:1 A4:2 | G4:2 D4:1 | E4:3 | D4:6 |",76,-12)
s.n('bass',57,0,6,'D2',56); s.n('celli',57,0,6,'A2',50); s.n('ooh',57,0,5.5,'D4',52); s.n('ooh',57,0,5.5,'A4',50)
for k,q in enumerate(['D3','A3','D4','F4','A4','D5']): s.n('harp',57,k*.5,5,q,62-k*3)
s.n('bell',57,0,6,'D4',52)
# shape every phrase: swell towards its middle, easing at its end
for nme,bs in {'cello':[(8,12),(12,16),(52,55),(55,59)],'rec':[(16,20),(20,26)],'oboe':[(20,23),(23,26)],'horn':[(26,30),(30,34),(34,38),(38,42),(42,46),(46,52)],'vln':[(34,38),(38,42),(42,46),(46,52)]}.items():
    for a,b in bs: m=a+(b-a)*.6; s.dyn(nme,a,m,84,120); s.dyn(nme,m,b,120,86)
for nme in('vln2','vla','celli','bass','choir'):
    s.dyn(nme,8.01,26,86,98); s.dyn(nme,26,42,96,120); s.dyn(nme,42,46,122,124); s.dyn(nme,46,52,122,88); s.dyn(nme,52,57,88,80); s.dyn(nme,57,59,80,46)
if __name__=='__main__':
    y=s.mix(59,2.2,hall=3.0); np.save('/tmp/menu_stems.npy',{k:v for k,v in s.stems.items()},allow_pickle=True)
    master(y,'menu.mp3',-18,ratio=1.8,fade_out=3,title='The Pact')
