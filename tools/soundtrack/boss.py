# "Behind the Board" · boss theme. D minor, 4/4, fast. A low engine in 3+3+2, brass, choir and war drums;
# in the middle Valerie's theme from the menu stands alone against the drums before the battle closes in again.
from lib import *
s=Song(138,4,5); P=s.part
P('eng',40,48,-22,.25,.22,.03,legato=.62); P('eng2',30,48,-25,.05,.24,.03,legato=.62); P('bass',50,48,-23,.3,.18,.03,legato=.7); P('pno',0,0,-26,-.1,.25)
P('vfast',20,48,-24.5,-.35,.3,.03,legato=.65); P('vln',20,49,-22.5,-.3,.35,.08); P('trem',20,44,-27,-.25,.4,.05); P('vtrem',30,44,-28,.15,.4,.05)
P('horn',0,60,-22,.2,.42,.035); P('tbn',0,57,-22.5,.3,.38,.03); P('tuba',0,58,-25,.2,.3,.03); P('tpt',0,56,-25.5,-.1,.42,.02)
P('choir',0,52,-23.5,0,.5,.08); P('cello',0,42,-20.5,-.05,.36,.05); P('taiko',0,116,-20.5,-.12,.3); P('bd',8,116,-22,0,.3); P('timp',0,47,-24,.12,.35)
P('perc',128,48,-28,0,.4); P('bell',8,14,-27,-.2,.5); P('organ',0,19,-30,0,.5)
from menu import near
#        root fifth sixth third
OST={'Dm':'D A Bb F','Eb':'Eb Bb C G','Bb':'Bb F G D','Gm':'G D Eb Bb','A':'A E F C#','C':'C G A E','F':'F C D A'}
def eng(b0,seq,v=84,hi=False,bass=True,low=True,pno=False):
    for i,c in enumerate(seq):
        r,f,x,t=OST[c].split(); R=near(r,36 if r not in('A','Bb','G') else 31); hi8=lambda q:near(q,R+7)
        pat=[R+12,R+12,hi8(f)+0,R+12,R+12,near(x,R+13),R+12,near(t,R+13)]
        for k,q in enumerate(pat):
            ac=16 if k in(0,3,6) else -6
            if low: s.n('eng',b0+i,k*.5,.5,q,v+ac)
            if hi: s.n('eng2',b0+i,k*.5,.5,q+12,v+ac-4)
        if bass:
            for k in(0,3,6): s.n('bass',b0+i,k*.5,.9 if k<6 else .7,R,v+6)
        if pno:
            for k in(0,3,6): s.n('pno',b0+i,k*.5,1.2,R-(0 if R<36 else 12),v); s.n('pno',b0+i,k*.5,1.2,R,v)
def drums(b0,n,v=84,fill=True,big=True):
    for i in range(n):
        b=b0+i
        for t,a in((0,14),(.75,-18),(1.5,8),(2.25,-20),(2.5,-14),(3,10),(3.5,-8)): s.n('taiko',b,t,.6,45 if a>0 else 50,v+a)
        if big: s.n('bd',b,0,1.5,38,v+6)
        if big and i%2: s.n('bd',b,3,1,38,v-8)
    if fill:
        for k in range(8): s.n('taiko',b0+n-1,2+k*.25,.4,(52,50,48,50,48,45,45,43)[k],v-14+k*4)
def pads(b0,seq,parts,v=84,dur=4.05):
    for i,c in enumerate(seq):
        r,f,x,t=OST[c].split()
        for nme in parts:
            for q in {'choir':(near(r,57),near(t,60),near(f,64)),'tbn':(near(r,45),near(f,50)),'horn':(near(r,53),near(t,56),near(f,57)),'tuba':(near(r,31),),'vtrem':(near(r,57),near(t,60)),'trem':(near(f,69),near(t,72)),'organ':(near(r,36),near(f,48),near(t,57))}[nme]:
                s.n(nme,b0+i,0,dur,q,v)
def crash(b,v=100): s.n('perc',b,0,6,49,v); s.n('perc',b,0,4,57,v-10); s.n('timp',b,0,2,'D2',v)
def roll(b,n=1,a=40,z=105):
    for k in range(int(16*n)): s.n('timp',b,k*.25,.3,'A2' if n<2 else 'D2',int(a+(z-a)*k/(16*n)))
# the boss's theme is Valerie's, forged into iron: the same rising fifth and falling step
T1="D4:1.5 A4:2.5 | Bb4:1.5 A4:1.5 F4:1 | G4:1.5 Bb4:1.5 D5:1 | A4:4 | G4:1.5 D5:2.5 | Eb5:1.5 D5:1.5 Bb4:1 | C#5:1.5 Bb4:1.5 G4:1 | A4:4"
T2="D4:1.5 A4:2.5 | Bb4:1.5 A4:1.5 F4:1 | G4:1.5 Bb4:1.5 D5:1 | F5:3 D5:1 | G5:1.5 F5:1.5 D5:1 | Eb5:1.5 F5:1.5 G5:1 | E5:1.5 C#5:1.5 A4:1 | D5:4"
C1=['Dm','Bb','Gm','Dm','Gm','Eb','A','A']; C2=['Dm','Bb','Gm','Dm','Gm','Eb','A','Dm']
HI ="F5:2 E5:1 F5:1 | G5:3 E5:1 | F5:1.5 D5:1.5 A4:1 | Bb4:1 D5:1 F5:2 | A5:3 F5:1 | G5:1.5 F5:1.5 D5:1 | Eb5:1.5 F5:1.5 G5:1 | A5:2 E5:1 C#5:1"
CB=['F','C','Dm','Bb','F','Gm','Eb','A']
# 0-7 he rises behind the board
s.n('bell',0,0,8,'D4',80); s.n('bell',4,0,8,'D4',84); pads(0,['Dm','Dm','Eb','Dm'],('organ',),70)
for b in range(0,4):
    s.n('bd',b,0,2,38,86); s.n('bd',b,.75,2,38,62)
eng(2,['Dm']*2,62); eng(4,['Dm','Dm','Eb','A'],78,pno=True); drums(4,4,72); s.line('tbn',4,"D3:4 | A3:4 | Bb3:3 G3:1 | A3:4",80)
roll(7); s.n('perc',7,0,4,49,30)
# 8-23 his theme: horns and trombones, then violins and choir join
crash(8); eng(8,C1,86,pno=True); drums(8,8,84); s.line('horn',8,T1,96,-12); s.line('tbn',8,T1,88,-12); pads(8,C1,('tuba',),80)
crash(16,92); eng(16,C2,88,hi=True,pno=True); drums(16,8,86); s.line('horn',16,T2,98,-12); s.line('tbn',16,T2,84,-24); pads(16,C2,('tuba','choir'),86)
for i,c in enumerate(C2):   # violins answer in the gaps
    r,f,x,t=OST[c].split()
    for k,q in((1,f),(2,r),(4,t),(5,r),(7,f)): s.n('vfast',16+i,k*.5,.5,near(q,69),80)
# 24-31 the hush: tremolo strings circling, one bell, a heartbeat
H=['Dm','Eb','Dm','Eb','Gm','Bb','Eb','A']; crash(24,84); pads(24,H,('vtrem','trem'),74); eng(24,H,60,bass=False)
s.n('bell',24,0,8,'D4',70); s.n('bell',28,0,8,'G3',66)
s.line('cello',24,"A3:3 F3:1 | G3:4 | A3:3 D4:1 | Bb3:4 | D4:3 Bb3:1 | F4:3 D4:1 | Eb4:2 G4:2 | A4:2 E4:2",84)
for b in range(24,32): s.n('bd',b,0,1.5,38,74+(b-24)*3); s.n('bd',b,.75,1.5,38,56+(b-24)*3)
drums(28,4,66,big=False); roll(31)
# 32-47 the clash: high strings, trumpets, choir
for z in(0,8):
    crash(32+z,104); eng(32+z,CB,92,hi=True,pno=True); drums(32+z,8,90); pads(32+z,CB,('tuba','choir','tbn'),92)
    s.line('vln',32+z,HI,100); s.line('horn',32+z,HI,94,-12)
s.line('vln',40,HI,90,-12); s.line('tpt',40,HI,90,-12)
# 48-51 drums alone
crash(48,100); drums(48,4,94); eng(48,['Dm']*4,70,bass=False); roll(51,1,50,100)
# 52-67 Valerie: her own theme, long and calm, over the heartbeat
V1="D4:2 A4:2 | A4:4 | Bb4:3 A4:1 | F4:4 | G4:2 Bb4:2 | D5:4 | C5:2 A4:2 | A4:4"; V2="G4:2 D5:2 | D5:4 | E5:3 D5:1 | C5:4 | Eb5:2 D5:2 | Bb4:4 | A4:2 C#5:2 | E5:4"
CV=['Dm','Dm','Bb','Bb','Gm','Gm','F','F','Gm','Gm','C','C','Eb','Eb','A','A']
s.line('cello',52,V1,92,-12); s.line('cello',60,V2,94,-12); s.line('vln',60,V2,82,0); pads(52,CV,('vtrem',),66); pads(60,CV[8:],('choir',),74)
for i,c in enumerate(CV):
    r=OST[c].split()[0]; s.n('bass',52+i,0,1.2,near(r,31 if r in'ABbG' else 36),74); s.n('bd',52+i,0,1.5,38,70+i*2); s.n('bd',52+i,.75,1.5,38,52+i*2)
eng(60,CV[8:],64,bass=False); drums(64,4,72,big=False); roll(67)
# 68-83 everything at once
crash(68,110); eng(68,C1,92,hi=True,pno=True); drums(68,8,94); pads(68,C1,('tuba','choir','organ'),94); s.line('horn',68,T1,102,-12); s.line('tbn',68,T1,92,-12); s.line('vln',68,T1,96); 
crash(76,110); eng(76,C2,94,hi=True,pno=True); drums(76,8,96); pads(76,C2,('tuba','choir','organ'),96); s.line('horn',76,T2,104,-12); s.line('tbn',76,T2,94,-12); s.line('vln',76,T2,100); s.line('tpt',76,T2,94,-12)
# 84-85 three blows, and the hall rings
for t,v in((0,110),(1.5,112),(3,118)):
    for nme,qs in{'tbn':('D3','A3'),'horn':('D4','F4','A4'),'tuba':('D2',),'bass':('D2',),'eng':('D3',),'pno':('D1','D2'),'timp':('D2',),'bd':(38,),'taiko':(43,)}.items():
        for q in qs: s.n(nme,84,t,.5 if t<3 else 2.5,q,min(127,v))
s.n('perc',84,3,6,49,110); s.n('bell',84,3,8,'D4',90)
for nme,bs in{'cello':[(24,28),(28,32),(52,56),(56,60),(60,64),(64,68)],'horn':[(8,12),(12,16),(16,20),(20,24)],'vln':[(60,64),(64,68)]}.items():
    for a,b in bs: m=a+(b-a)*.6; s.dyn(nme,a,m,90,122); s.dyn(nme,m,b,122,94)
s.dyn('horn',32,84,118,124); s.dyn('vln',32,48,116,124); s.dyn('vln',68,84,118,124)
for nme in('vtrem','trem'): s.dyn(nme,24,32,55,120)
s.dyn('vtrem',52,60,70,85); s.dyn('vtrem',60,68,85,122); s.dyn('choir',16,24,100,118); s.dyn('choir',32,48,112,124); s.dyn('choir',60,68,70,118); s.dyn('choir',68,84,120,126); s.dyn('organ',0,4,60,110)
if __name__=='__main__':
    y=s.mix(85.75,2.4,hall=2.0); np.save('/tmp/boss_stems.npy',{k:v for k,v in s.stems.items()},allow_pickle=True)
    master(y,'boss.mp3',-16,ratio=2.5,fade_out=1.5,title='Behind the Board')
