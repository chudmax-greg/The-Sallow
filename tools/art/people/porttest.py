"""is the game's dresser the same as the approved drawings? writes frames for node, then compares"""
import sys;sys.path.insert(0,'/home/claude/work/zed')
from wardrobe import *
import hero,json,subprocess,os
def i32(a):v=(a[...,0].astype('int32')<<16)|(a[...,1].astype('int32')<<8)|a[...,2];v[a[...,3]==0]=-1;return v.astype('int32')
OWN=[(107,77,59),(148,110,85),(185,143,112),(208,169,135)]
def conv(f):
    q=lambda r:[(c[0]<<16)|(c[1]<<8)|c[2] for c in r];hd=f['head'];F=(LADIES if f.get('woman') else MEN)[hd['face']];g=dict(fem=bool(f.get('woman')),sturdy=bool(f.get('sturdy')),skin=1 if f.get('skin','own')=='own' else int(f['skin']),low=q(PP.R4(f['low'])),boots=q(PP.R4(f.get('boots','boot'))),top=q(PP.R4(f['top'])),strap=q(PP.R4(f['strap'])) if f.get('strap') else None,
      hair=hd['hair'],hairC=q(HC[hd['hc']] if hd['hc'] in HC else PP.R4(hd['hc'])),facial=hd['beard'],hat=hd['hat'],hatC=q(PP.R4(hd['tc'])),face=[F['brow'],F['lid'],F['nose'],F['mouth'],F['jaw'],','.join(F['marks'])],eye=q([EYE[F['eye']]])[0],collar=q(PP.R4(f.get('collar') or f['top'])))
    for a,b in(('knit','knit'),('over','over'),('bib','bib'),('vest','vest'),('coat','coat'),('skirt','skirt'),('wrap','wrap'),('scarf','scarf'),('belt','belt')):
        if f.get(a):g[b]=q(PP.R4(f[a]))
    for a in('kind','legs','tank','open','double','scrap','bandolier','gloves','glasses','patch','plates','hem','flare','apron'):
        if a in f:g[a]=f[a]
    if 'folds' in f:g['folds']=[list(x) for x in f['folds']]
    return g
def main():
    os.makedirs('/tmp/pt',exist_ok=True);HH=hero.J['HERO_HEADS'];im=np.asarray(Image.open(io.BytesIO(base64.b64decode(HH['p']))).convert('RGBA'));names=[]
    B=open('/tmp/pt/heads.bin','wb')
    for k,m in HH['m'].items():
        if int(k[0])<5:o=np.zeros((112,134,4),'uint8');hero.blit(o,im,m);B.write(i32(o).tobytes());names.append(k)
    B.close();fr=[];B=open('/tmp/pt/body.bin','wb')
    for d in range(5):
        for l in(0,1,3,5):
            a,h_,ov=hero.comp('fists',d,None,l);B.write(i32(a).tobytes());fr.append([d,l,h_])
    B.close();people=[(n,f) for n,j,f in TOWN]+[(n,f) for n,j,f in SHOW];ps=[]
    for n,f in people:
        f=dict(f);
        if f.get('skin') in('fair','tan'):f['skin']='own'
        if f['low']=='fair':f['low']='dark'
        if 'face' not in f['head']:f['head']=dict(f['head'],face='Nurse')
        ps.append((n,f))
    json.dump(dict(names=names,frames=fr,fits=[conv(f) for n,f in ps]),open('/tmp/pt/t.json','w'))
    open('/tmp/pt/t.js','w').write("""const fs=require('fs');const hero=JSON.parse(fs.readFileSync('/home/claude/work/zed/hero.json'));globalThis.HERO_PARTS=hero.HERO_PARTS;globalThis.headFace=L=>L.face;globalThis.mixHex=(a)=>a;
const FOLK=new Function(fs.readFileSync('/home/claude/sallow/The_Sallow/src/js/characters/dress-people.js','utf8').split('const FOLK=')[0]+';return folkTools')()(HERO_PARTS);const T=JSON.parse(fs.readFileSync('/tmp/pt/t.json')),N=FOLK.N;
const rd=f=>{const b=fs.readFileSync(f);return new Int32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};const H=rd('/tmp/pt/heads.bin'),B=rd('/tmp/pt/body.bin'),ix=new Map(T.names.map((n,i)=>[n,i]));const get=n=>ix.has(n)?H.subarray(ix.get(n)*N,ix.get(n)*N+N):null;
const out=new Int32Array(N*T.fits.length*T.frames.length);let t0=performance.now(),k=0;for(const f of T.fits)T.frames.forEach(([d,l,o],i)=>{const hd=FOLK.head(d,f,get);out.set(FOLK.dress(B.subarray(i*N,i*N+N),d,o,f,hd,null,null,false),k++*N)});console.log('ms a frame',((performance.now()-t0)/k).toFixed(2));fs.writeFileSync('/tmp/pt/out.bin',Buffer.from(out.buffer))""")
    print(subprocess.run(['node','/tmp/pt/t.js'],capture_output=True,text=True));R_=np.fromfile('/tmp/pt/out.bin','int32').reshape(len(ps),len(fr),112,134);bad=[];show=[]
    for i,(n,f) in enumerate(ps):
        e=[]
        for j,(d,l,_) in enumerate(fr):
            v=dressed(d,'i0' if l==0 else f'w{l-1}',f);w=R_[i,j];g=np.zeros((112,134,4),'uint8');g[...,0]=(w>>16)&255;g[...,1]=(w>>8)&255;g[...,2]=w&255;g[...,3]=np.where(w>=0,255,0)
            q=(np.abs(v[...,:3].astype(int)-g[...,:3]).max(-1)>12)&((v[...,3]>0)|(g[...,3]>0))|((v[...,3]>0)!=(g[...,3]>0));e.append(int(q.sum()));bad.append((int(q.sum()),n,d,l,v,g,q))
        print(n,e)
    bad.sort(key=lambda t:-t[0]);S=4;o=Image.new('RGB',(12*60*S,2*86*S),(66,60,46))
    for c,(k,n,d,l,v,g,q) in enumerate(bad[:8]):
        m=g.copy();m[q]=(255,0,255,255)
        for t,z in enumerate((v,g,m)):im=Image.fromarray(z[22:108,37:97].copy()).resize((60*S,86*S),0);o.paste(im,(((c%4)*3+t)*60*S,c//4*86*S),im)
    o.save('/tmp/diff.png');print([b[:4] for b in bad[:8]])
main()
