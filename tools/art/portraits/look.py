"""Quick look at the pieces without the game. python3 look.py out.png"""
import sys;from cut import *
PAL={1:(20,15,12),2:(147,120,87),3:(168,149,118),4:(186,172,140),5:(66,41,28),6:(76,59,44),7:(172,156,128),8:(104,22,16),9:(94,62,74),10:(140,94,80),11:(116,92,66),12:(190,140,114),13:(40,34,32),14:(100,80,58),15:(118,86,58),0:(38,32,30)}
R=build()
def comp(n,ks):
    L_=R[n][0];o=L_['bust'].copy();hat=[k for k in ks if k[0]=='t']
    for k in ks:
        m=L_[k].copy()
        if k[0]=='h':
            if hat and L_.get('c_'+hat[0][2:]) is not None:m[L_['c_'+hat[0][2:]]>0]=0
        o[m>0]=m[m>0]
    im=np.zeros((H,W,3),'uint8')
    for k,c in PAL.items():im[o==k]=c
    return im
rows=[[(n,['h_messy'] if i==0 else []) for i,n in enumerate(F)],[('veteran',['m_scar','s_stubble',h]) for h in B if h[0]=='h']+[('veteran',['s_stubble','h_messy','b_mustache']),('veteran',['h_messy','b_beard']),('veteran',['m_scar'])],
 [('veteran',['s_stubble','h_messy',t]) for t in B if t[0]=='t']+[('veteran',['h_messy','e_glasses']),('veteran',['h_messy','e_patch']),('veteran',['h_messy','w_band'])],
 [('bulldog',['h_short','b_beard']),('scarecrow',['h_thinning','b_mustache']),('nurse',['h_bun']),('widow',['h_long']),('drifter',['h_braid','t_fedora']),('matron',['h_ponytail','t_beanie']),('farmhand',['h_thick','t_flatcap']),('preacher',['h_thinning','t_bowler','b_beard']),('brawler',['h_buzz','w_eye','w_lip','w_nose']),('gambler',['h_short','t_fedora','b_mustache']),('greenhorn',['h_messy','e_glasses','m_freckles']),('bulldog',['h_long','t_hood'])],
 [('veteran',['s_stubble','w_lip','h_messy']),('veteran',['w_lip','w_nose','h_messy']),('veteran',['w_lip','w_nose','w_eye','w_cheek','w_scalp','h_messy']),('nurse',['w_lip','w_nose','w_eye','w_cheek','h_long','w_band']),('veteran',['m_burn','h_short']),('veteran',['m_eyescar','h_short']),('veteran',['m_stitches','h_buzz']),('veteran',['m_bruise','h_short']),('drifter',['m_scar','h_short']),('widow',['m_scar','h_braid']),('bulldog',['m_scar','m_burn']),('greenhorn',['m_scar','t_facewrap','h_thick'])]]
o=np.zeros((len(rows)*(H+4),12*(W+4),3),'uint8')
for j,r in enumerate(rows):
    for i,(n,k) in enumerate(r[:12]):o[j*(H+4):j*(H+4)+H,i*(W+4):i*(W+4)+W]=comp(n,k)
Image.fromarray(o).save(sys.argv[1])
