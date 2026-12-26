"""people with things in their hands: every kind of pose, dressed by the game's own code"""
import sys;sys.argv=['x'];exec(open('/home/claude/work/zed/porttest.py').read().replace('\nmain()\n','\n'))
def go(cases,out,S=3,cols=10,fits=None,flipok=True):
    HH=hero.J['HERO_HEADS'];im=np.asarray(Image.open(io.BytesIO(base64.b64decode(HH['p']))).convert('RGBA'));B=open('/tmp/pt/body.bin','wb');O=open('/tmp/pt/ov.bin','wb');L=open('/tmp/pt/leg.bin','wb');fr=[]
    for (i,d,up,l,dx,dy,fi) in cases:
        a,h_,ov=hero.comp(i,d,up,l,0,dx,dy);lg=np.zeros((112,134,4),'uint8');hero.blit(lg,hero.sh('legs'),hero.J['HERO_ART']['legs']['m'][f'{d}{l}']);m=d>4
        if m:a,ov,lg=a[:,::-1],ov[:,::-1],lg[:,::-1]
        B.write(i32(a.copy()).tobytes());O.write(i32(ov.copy()).tobytes());L.write(i32(lg.copy()).tobytes());fr.append([8-d if m else d,m,[-h_[0] if m else h_[0],h_[1]],fi,i!='fists' or bool(up),i])
    B.close();O.close();L.close();T=json.load(open('/tmp/pt/t.json'));T['cases']=fr
    if fits:T['fits']=fits
    json.dump(T,open('/tmp/pt/a.json','w'));js=open('/tmp/pt/t.js').read();js=js[:js.index('const out=')].replace('/tmp/pt/t.json','/tmp/pt/a.json')+"""const V=rd('/tmp/pt/ov.bin'),G=rd('/tmp/pt/leg.bin');const out=new Int32Array(N*T.cases.length);let t0=performance.now();T.cases.forEach(([d,m,o,fi,ar],i)=>{const f={...T.fits[fi],flip:m},s=q=>q.subarray(i*N,i*N+N),ov=s(V);let r=FOLK.dress(s(B),d,o,f,FOLK.head(d,f,get),ov.some(v=>v>=0)?ov:null,FOLK.belt(s(G)),ar);if(m)r=FOLK.mirror(r);out.set(r,i*N)});console.log('ms',((performance.now()-t0)/T.cases.length).toFixed(2));fs.writeFileSync('/tmp/pt/out.bin',Buffer.from(out.buffer))"""
    open('/tmp/pt/a.js','w').write(js);r=subprocess.run(['node','/tmp/pt/a.js'],capture_output=True,text=True);print(r.stdout,r.stderr[-600:]);R_=np.fromfile('/tmp/pt/out.bin','int32').reshape(len(cases),112,134);w,hh=84,92;o=Image.new('RGB',(cols*w*S,-(-len(cases)//cols)*hh*S),(66,60,46))
    for c,v in enumerate(R_):
        g=np.zeros((112,134,4),'uint8');g[...,0]=(v>>16)&255;g[...,1]=(v>>8)&255;g[...,2]=v&255;g[...,3]=np.where(v>=0,255,0);im=Image.fromarray(g[14:106,25:109].copy()).resize((w*S,hh*S),0);o.paste(im,(c%cols*w*S,c//cols*hh*S),im)
    o.save(out)
if __name__=='__main__':
    # fits: 0 Amos overalls,1 Opal cardigan,2 Quill coat,3 Ezra,4 Mae vest,6 Merrit vest,7 Anselm,8 Dale jacket,9 Mabel,10 sweater,11 tank,12 poncho,13 cloak,14 scrap,15 duster,16 greatcoat,17 heavy,18 guard,19 guardess
    A=[];LG=[0,2,4,6,1]
    for fi,i in((18,'win94'),(19,'coach'),(15,'piperifle'),(12,'win94'),(13,'rem8'),(7,'hammer'),(0,'hoe'),(6,'rev')):
        for k,d in enumerate((0,1,2,3,4,5,6,7)):A.append((i,d,None,LG[k%5],0,0,fi))
        up={'win94':'aims','coach':'aims','piperifle':'aims','rem8':'aims','rev':'aimr','hammer':'hh','hoe':'ah'}[i]
        A.append((i,1,up,0,0,0,fi));A.append((i,6,up if i not in('hammer','hoe') else {'hammer':'hs','hoe':'as'}[i],3,0,0,fi))
    go(A[:40],'/tmp/a0.png');go(A[40:],'/tmp/a1.png')
