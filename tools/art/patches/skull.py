import sys
p=sys.argv[1]; s=open(p,encoding='utf8').read()
a=s.index('function headRows('); b=s.index('function paintChar(')
new='''function headRows(shape,fem,gaunt,side,back){
  // a skull, not a ball: flat crown, widest above the ears, face narrower than the cranium, a real jaw. Gaunt is shading, never a notch in the outline.
  if(side)return[[0,4,8],[1,2,11],[2,1,13],[3,1,13],[4,1,13],[5,1,13],[6,1,13],[7,1,13],[8,1,12],[9,1,12],[10,1,11],[11,1,10],[12,2,8],[13,2,7],[14,4,4]];
  const top={oval:[[0,3,8],[1,1,12],[2,0,14]],round:[[0,3,8],[1,1,12],[2,0,14]],square:[[0,2,10],[1,0,14],[2,0,14]],long:[[0,4,6],[1,2,10],[2,1,12]],narrow:[[0,4,6],[1,2,10],[2,1,12]]}[shape]||[[0,3,8],[1,1,12],[2,0,14]];
  const slim=shape==='long'||shape==='narrow',cw=slim?12:14,cx=slim?1:0,mid=[3,4,5,6].map(r=>[r,cx,cw]);
  if(back)return[...top,...mid,[7,cx,cw],[8,cx,cw],[9,cx,cw],[10,cx,cw],[11,cx+1,cw-2],[12,cx+2,cw-4],[13,cx+3,cw-6],[14,4,6]];
  const low={oval:[[7,1,12],[8,1,12],[9,1,12],[10,1,12],[11,2,10],[12,2,10],[13,3,8],[14,4,6]],
    round:[[7,0,14],[8,0,14],[9,0,14],[10,0,14],[11,1,12],[12,1,12],[13,2,10],[14,3,8]],
    square:[[7,1,12],[8,1,12],[9,1,12],[10,1,12],[11,1,12],[12,1,12],[13,1,12],[14,2,10]],
    long:[[7,2,10],[8,2,10],[9,2,10],[10,2,10],[11,2,10],[12,2,10],[13,3,8],[14,4,6]],
    narrow:[[7,2,10],[8,2,10],[9,2,10],[10,2,10],[11,3,8],[12,3,8],[13,4,6],[14,5,4]]}[shape]||[];
  return[...top,...mid,...low.map(([r,x,w])=>fem&&r>=13&&w>6?[r,x+1,w-2]:[r,x,w])]}

'''
s=s[:a]+new+s[b:]
def rep(old,new_):
    global s
    assert s.count(old)==1,(s.count(old),old[:60]); s=s.replace(old,new_)
rep("const nw=gaunt?4:6;","const nw=(gaunt?4:6)+(fem?0:2);")
rep("const hr=headRows(FC.shape,fem,gaunt,side);","const hr=headRows(FC.shape,fem,gaunt,side,back);")
rep("if(!hood&&H!=='long'){const e2=FC.bigEars?2:1;sp(X-e2,ey-1,e2,5,SK.B);sp(X-e2,ey,1,3,SK.D);sp(X+14,ey-1,e2,5,SK.D);sp(X+14,ey,1,3,SK.DD)}",
    "if(!hood&&H!=='long'){const er=hr.find(q=>q[0]===ey-Y)||[0,0,14],xl=X+er[1]-1,xr=X+er[1]+er[2],eh=FC.bigEars?4:3;sp(xl,ey,1,eh,SK.B);sp(xl,ey+1,1,1,SK.D);sp(xr,ey,1,eh,SK.D);sp(xr,ey+1,1,1,SK.DD);if(FC.bigEars){sp(xl-1,ey,1,3,SK.B);sp(xr+1,ey,1,3,SK.D)}}")
rep("sp(X+2,ey+5,1,1,SK.D);sp(X+11,ey+5,1,1,SK.DD);sp(X,Y+3,1,3,SK.D);sp(X+13,Y+3,1,3,SK.DD)}","sp(X+2,ey+5,1,1,SK.D);sp(X+11,ey+5,1,1,SK.DD)}")
rep("else{const e2=FC.bigEars?2:1;if(!hood&&H!=='long'){sp(X-e2,ey-1,e2,5,SK.D);sp(X+14,ey-1,e2,5,SK.D)}","else{const e2=FC.bigEars?2:1,bx=hr[7][1];if(!hood&&H!=='long'){sp(X+bx-e2,ey,e2,2,SK.D);sp(X+bx+hr[7][2],ey,e2,2,SK.D)}")
open(p,'w',encoding='utf8').write(s)
