import re
src=open('combat_1.py').read();exec(src[:src.index("for i,c in enumerate('abc'):")])
rng=np.random.default_rng(88)
def knock(n,at,f,v,d=60):   # hard small thing on another: teeth, joints
    x=np.zeros(n);s=N(at);m=min(n-s,N(.07));t=np.arange(max(m,0))/SR
    if m>0:
        for q,g in ((1,1),(2.32,.55),(3.9,.3)):x[s:s+m]+=v*g*np.sin(2*np.pi*f*q*t+rng.random()*6)*np.exp(-t*d*q**.6)
        k=min(m,N(.004));x[s:s+k]+=v*.8*bp(rng.normal(0,1,max(k,64)),1500,7000)[:k]
    return x
def creak(n,at,dur,f0,f1,v):   # coat or rope taking a strain: it slips in little steps
    x=np.zeros(n);t=at
    while t<at+dur:
        u=(t-at)/dur;x+=knock(n,t,rng.uniform(380,520)*(1+.3*u),v*(.4+.6*rng.random())*np.sin(np.pi*min(1,u+.08)),110);t+=1/((f0+(f1-f0)*u)*rng.uniform(.8,1.25))
    return x
def whoo(n,at,d,lo,hi,v):
    x=np.zeros(n);s=N(at);m=min(n-s,N(d));x[s:s+m]=bp(rng.normal(0,1,m),lo,hi)*np.hanning(m)*v;return x
def scrape(n,at,d,v):
    m=N(d);g=bp(rng.normal(0,1,m),260,2600);a=np.abs(lp(rng.normal(0,1,m),24));a/=a.max();x=np.zeros(n);s=N(at);x[s:s+m]=v*g/abs(g).max()*(.35+.65*a)*np.interp(np.arange(m)/m,[0,.1,.8,1],[0,1,.9,0]);return x
for i,c in enumerate('123'):
    n=N(.46);out('swing_a'+c,hp(boot(n,0,1.2,1.6),100)+creak(n,.07,.26,34,70,.5)+cloth(n,.06,.3,.3),drive=2)
    n=N(.8);out('heavy_a'+c,hp(boot(n,0,1.3,1.8),90)+creak(n,.1,.55,16,44,.7)+cloth(n,.1,.6,.28),drive=2)
    n=N(.68);x=cloth(n,.0,.5,.2);t=.02;k=0
    while t<.6:x+=knock(n,t,rng.uniform(820,1050),.6+.5*t,70);t+=.105*(1-t*1.1)*rng.uniform(.8,1.2)
    out('grab_a'+c,x,drive=2)
    n=N(.26);out('blow_a'+c,whoo(n,0,.2,350,2200,.55)+cloth(n,.02,.12,.5)+hp(boot(n,.07,.7,1),120),peak=.8)
    b=boot(N(.22),0,1,2.4);out('rush_a'+c,lp(b,200)*.6+hp(b,200)*1.2+cloth(N(.22),.02,.15,.5),drive=2.4)
    n=N(1.0);out('drag_a'+c,scrape(n,0,.72,.8)+hp(boot(n,.78,.7,1),80),peak=.8)
import shutil
for v in ['swing','grab','blow','rush']:
    for i,c in enumerate('abc'):shutil.copy(f'cue_{v}_{c}.mp3',f'{v}_b{i+1}.mp3')
for i,c in enumerate('aba'):shutil.copy(f'cue_heavy_{c}.mp3',f'heavy_b{i+1}.mp3')
for i,at in enumerate([1.88,5.28,7.08]):subprocess.run(f'ffmpeg -y -loglevel error -ss {at} -t 1.72 -i /home/claude/s/src/sounds/drag.mp3 -af "asetrate=48000,aresample=32000,volume=3.2" -ac 1 -b:a 64k drag_b{i+1}.mp3',shell=True,check=True)
import json,base64
D={f'{k}_{v}{i}':base64.b64encode(open(f'{k}_{v}{i}.mp3','rb').read()).decode() for k in ['swing','heavy','grab','blow','rush','drag'] for v in 'ab' for i in (1,2,3)}
json.dump(D,open('../board/sounds.json','w'));print(len(D),sum(map(len,D.values())))
for k in D:
    subprocess.run(f'ffmpeg -y -loglevel error -i {k}.mp3 t.wav',shell=True);r,x=wavfile.read('t.wav');x=x/32768;print(k,'%.2fs rms %.3f peak %.2f'%(len(x)/r,np.sqrt((x**2).mean()),abs(x).max()),end=' | ')
