import sys, copy, numpy as np, cv2
sys.path.insert(0,'/tmp/fugas-wt/tools/fugas')
import maqueta_cam as MC
d,M,names=MC.load('/tmp/main-wt/data')
HC=4.0
rid=[k for k,v in names.items() if v=='X5'][0]
x0,y0,z0,n=MC.room_pivot(M,rid)
lam=0.79; D=19.2374
def render(dd,tag):
    cam=MC.Cam('NL',25,D,x0,y0,z0,lam=lam)
    img,_=MC.render(M,dd,cam)
    cv2.imwrite(f'/home/claude/mq_vs_juez/mock_X5_{tag}.png',img); return img
base=render(d,'base')
# rule B12 / table of 3: pillars of the DQ3 remake 3.7-5 H (near ones about 5 H). Only the HEIGHT of the 44 existing pillars changes: 4.5 H = 18 cells above their own base. Nothing is added.
d2=copy.deepcopy(d)
for q in d2['pilares']:
    q['alto']=max(q['alto'],4.5*HC)
tall=render(d2,'pilares45')
print('pillars raised:',sum(1 for a,b in zip(d['pilares'],d2['pilares']) if b['alto']>a['alto']),'of',len(d['pilares']))
