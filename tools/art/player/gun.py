"""One revolver, drawn once (pointing right), turned with clean pixel rotation so it is the same gun from every side. Hands are drawn over it."""
import numpy as np
GUN=["...2222......2..",
".2.2131333333333",
"2..2131222222222",
".22213111110....",
"..2222211.......",
"..gg.1.1........",
".ggg..1..........",
".GGg.............",
"GGG.............."]
GRIP=(2.5,5.0)
def epx(a):
    h,w=a.shape;P=np.pad(a,1);o=np.zeros((h*2,w*2),a.dtype);c=P[1:-1,1:-1];A=P[:-2,1:-1];B=P[1:-1,2:];C=P[1:-1,:-2];D=P[2:,1:-1]
    o[::2,::2]=np.where((C==A)&(C!=D)&(A!=B),A,c);o[::2,1::2]=np.where((A==B)&(A!=C)&(B!=D),B,c);o[1::2,::2]=np.where((D==C)&(D!=B)&(C!=A),C,c);o[1::2,1::2]=np.where((B==D)&(B!=A)&(D!=C),D,c);return o
def turned(deg,flip,H,W,gx,gy,rows=GUN,grip=GRIP):
    """letters grid of the gun with its grip at (gx,gy); deg > 0 points the muzzle down; flip = points left"""
    w=max(map(len,rows));a=np.array([[ord(c) if c!='.' else 0 for c in r.ljust(w,'.')] for r in rows]);b=a
    for _ in range(3):b=epx(b)
    t=np.deg2rad(deg);o=np.zeros((H,W),int)
    for y in range(H):
        for x in range(W):
            X=(x+.5-gx)*(-1 if flip else 1);Y=y+.5-gy;u=(X*np.cos(t)+Y*np.sin(t)+grip[0])*8;v=(-X*np.sin(t)+Y*np.cos(t)+grip[1])*8
            if 0<=u<b.shape[1] and 0<=v<b.shape[0]:o[y,x]=b[int(v),int(u)]
    return o
# hands, seen on the finger side (gun pointing left) and on the back of the hand (gun pointing right). '.' = leave what is there
PALM=["....KKK...","..KKHHSK..",".KHHSSSSK.",".KKfffSSSK","KHSSSKSSSK","KffffKSSsK","KHSSSKSsK.","KffffKsK..","KsSSsKgK..",".KKKKKKK.."]
BACK=["....KKK...","...KHHHK..",".KKSSfKK..","KSSSSSSSHK","KSSHSSffK.","KSSSSSSHK.","KsSSSSffK.",".KsSSSSHK.","..KsSsfK..","..KgKKK...","...KK....."]
PALM=["....KKK...",
"...KHHSK..",
"..KHSSSSSK",
".KKSfSSSSS",
"KHSSKSSSSS",
"KffffKSSSs",
"KHSSSKSSsK",
"KffffKSsK.",
"KsSSsKgK..",
".KKKKKKK.."]
BACK=["....KKKK..",
"SSSKHHHHK.",
"SSSSSffKK.",
"SSSSSSSSHK",
"SSSSSSffK.",
"sSSSSSSHK.",
"KsSSSSffK.",
".KsSSSSHK.",
"..KsSsfK..",
"..KgKKK...",
"...KK....."]
