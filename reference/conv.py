# turns a rigged Meshy figure into a body for the game: python3 conv.py in.glb name hands(0|1)
import sys,struct,json,numpy as np,cv2,base64
src,name,hands=sys.argv[1],sys.argv[2],int(sys.argv[3])
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=28+n
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];T={5126:np.float32,5121:np.uint8,5123:np.uint16,5125:np.uint32}[a['componentType']];N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    return np.frombuffer(b,T,a['count']*N,B+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],N)
P=J['meshes'][0]['primitives'][0];A=P['attributes'];V=acc(A['POSITION']).astype(float);N=acc(A['NORMAL']).astype(float);UV=acc(A['TEXCOORD_0']).astype(float);JO=acc(A['JOINTS_0']).astype(int);WE=acc(A['WEIGHTS_0']).astype(float);I=acc(P['indices']).reshape(-1,3).astype(int)
sk=J['skins'][0];nm=[J['nodes'][j]['name'].replace('mixamorig:','') for j in sk['joints']];IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float)
W0=[np.linalg.inv(m) for m in IB];
# the mesh as it stands in the file, in the pose the skeleton was tied in
j={k:W0[i][:3,3] for i,k in enumerate(nm)}
JB=dict(sp=[0,1.04,0],ch=[0,1.17,-.01],nk=[0,1.365,-.015],hd=[0,1.41,0],pel=[0,.92,0],sh=[.162,1.305,-.015],el=[.339,1.098,-.015],wr=[.490,.918,-.015],hp=[.092,.90,-.005],kn=[.105,.49,0],an=[.112,.085,-.02]);JB={k:np.array(v,float) for k,v in JB.items()}
S=1.28/(j['Neck'][1]-(j['LeftFoot'][1]+j['RightFoot'][1])/2);print('scale',S,{k:np.round(j[k]*S,3).tolist() for k in('Hips','Spine','Spine1','Spine2','Neck','Head','LeftArm','LeftForeArm','LeftHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase')})
def rot(a,c):
    a=a/np.linalg.norm(a);c=c/np.linalg.norm(c);v=np.cross(a,c);d=a@c;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+d)
def aff(m,o,t):r=np.eye(4);r[:3,:3]=m;r[:3,3]=t-m@o;return r
def seg(a,c,ta,tc,k=1.):  # a limb: turned to our direction, stretched along itself only
    d=c-a;L=np.linalg.norm(d);u=d/L;st=np.linalg.norm(tc-ta)/L/S;return aff(rot(d,tc-ta)@(S*k*(np.eye(3)+(st/k-1)*np.outer(u,u))),a,ta)
M={}
def tor(a,c,ta,tc):  # the trunk only stretches upwards
    s=(tc[1]-ta[1])/(c[1]-a[1]);return aff(np.diag([S,s,S]),a,ta)
hc=(j['LeftUpLeg']+j['RightUpLeg'])/2;nk=j['Neck'];yS=lambda y:JB['hp'][1]+(y-hc[1])/(nk[1]-hc[1])*(JB['nk'][1]-JB['hp'][1])
s_=(JB['nk'][1]-JB['hp'][1])/(nk[1]-hc[1]);zc=nk[2];T=aff(np.diag([S,s_,S]),np.array([0,hc[1],(hc[2]+nk[2])/2]),np.array([0,JB['hp'][1],-.010]))
for k in('Hips','Spine','Spine1','Spine2','Neck','Head','HeadTop_End','headfront','LeftShoulder','RightShoulder'):M[k]=T
for sd,s in(('Left',1),('Right',-1)):
    q=lambda k:JB[k]*[s,1,1]
    M[sd+'Arm']=seg(j[sd+'Arm'],j[sd+'ForeArm'],q('sh'),q('el'));M[sd+'ForeArm']=seg(j[sd+'ForeArm'],j[sd+'Hand'],q('el'),q('wr'));f=M[sd+'ForeArm'].copy();m=rot(j[sd+'Hand']-j[sd+'ForeArm'],q('wr')-q('el'))*S;M[sd+'Hand']=M[sd+'HandMiddle4']=aff(m,j[sd+'Hand'],q('wr'))
    M[sd+'UpLeg']=seg(j[sd+'UpLeg'],j[sd+'Leg'],q('hp'),q('kn'));M[sd+'Leg']=seg(j[sd+'Leg'],j[sd+'Foot'],q('kn'),q('an'))
    d=j[sd+'ToeBase']-j[sd+'Foot'];y=-np.arctan2(d[0],d[2]);R=np.array([[np.cos(y),0,np.sin(y)],[0,1,0],[-np.sin(y),0,np.cos(y)]])
    lo=V[(JO[np.arange(len(V)),WE.argmax(1)]==nm.index(sd+'Foot'))|(JO[np.arange(len(V)),WE.argmax(1)]==nm.index(sd+'ToeBase'))][:,1].min();ky=.085/(j[sd+'Foot'][1]-lo);M[sd+'Foot']=M[sd+'ToeBase']=M[sd+'ToeBase']=M[sd+'Toe_End']=aff(np.diag([S,ky,S])@R,j[sd+'Foot'],q('an'))
MM=np.array([M[k] for k in nm]);Vh=np.c_[V,np.ones(len(V))]
X=np.einsum('vk,vkij,vj->vi',WE,MM[JO],Vh)[:,:3];G=np.array([np.linalg.inv(m[:3,:3]).T for m in MM]);Y=np.einsum('vk,vkij,vj->vi',WE,G[JO]/np.linalg.norm(G[JO],axis=(2,3))[...,None,None],N);Y/=np.linalg.norm(Y,axis=1)[:,None]+1e-9
# open hands are closed a little: the right one just enough to hold a ball
PALM=None
if hands:
    dom=JO[np.arange(len(V)),WE.argmax(1)]
    for sd,sg,A_ in(('Left',1,.85),('Right',-1,2.0)):
        w0=JB['wr']*[sg,1,1];d_=w0-JB['el']*[sg,1,1];d_/=np.linalg.norm(d_);n_=rot(j[sd+'Hand']-j[sd+'ForeArm'],d_)@np.array([0,-1.,0]);n_-=d_*(n_@d_);n_/=np.linalg.norm(n_);l_=np.cross(d_,n_)
        hv=np.isin(dom,[nm.index(sd+'Hand'),nm.index(sd+'HandMiddle4')]);R_=X-w0;t_=R_@d_;Lh=t_[hv].max();t0=Lh*.46;L_=Lh-t0;mid=np.median((R_@n_)[hv&(t_>t0)]);k_=A_/L_;r_=1/k_
        m=hv&(t_>t0);u=t_[m]-t0;ph=u*k_;h1=(R_@n_)[m]-mid;c1,s1_=np.cos(ph)[:,None],np.sin(ph)[:,None]
        X[m]=w0+d_*(t0+(r_-h1[:,None])*s1_)+n_*(mid+r_-(r_-h1[:,None])*c1)+l_*(R_@l_)[m][:,None]
        nd_,nn_,nl_=(Y[m]@d_)[:,None],(Y[m]@n_)[:,None],(Y[m]@l_)[:,None];Y[m]=d_*(nd_*c1-nn_*s1_)+n_*(nd_*s1_+nn_*c1)+l_*nl_
        fing=(R_@l_)[m][u>L_*.5];print(sd,'hand',round(Lh,3),'curl radius',round(r_,3))
        if sg<0:PN=n_;PALM=w0+d_*(t0+.004)+n_*(mid+min(r_,.050))+l_*np.median(fing)
bm={'Hips':0,'Spine':1,'Spine1':1,'Spine2':2,'Neck':3,'Head':4,'HeadTop_End':4,'headfront':4}
for sd,o in(('Left',5),('Right',10)):
    bm.update({sd+'Shoulder':2,sd+'Arm':o,sd+'ForeArm':o+1,sd+'Hand':o+1,sd+'HandMiddle4':o+1,sd+'UpLeg':o+2,sd+'Leg':o+3,sd+'Foot':o+4,sd+'ToeBase':o+4,sd+'Toe_End':o+4})
if hands:bm.update(RightHand=16,RightHandMiddle4=16)
BW=np.zeros((len(V),17))
for k in range(4):np.add.at(BW,(np.arange(len(V)),np.array([bm[x] for x in nm])[JO[:,k]]),WE[:,k])
wt=lambda *ks:sum(np.where(np.isin(JO[:,k],[nm.index(x) for x in ks]),WE[:,k],0) for k in range(4))
# picture: what is shirt, trousers, trim, skin, and how light or dark the cloth is there
im=J['images'][0];bv=J['bufferViews'][im['bufferView']];img=cv2.imdecode(np.frombuffer(b,np.uint8,bv['byteLength'],B+bv['byteOffset']),1);H=1024;img=cv2.resize(img,(H,H),interpolation=cv2.INTER_AREA)
arm=wt('LeftForeArm','RightForeArm','LeftHand','RightHand','LeftHandMiddle4','RightHandMiddle4');foot=wt('LeftFoot','RightFoot','LeftToeBase','RightToeBase');leg=wt('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg');headw=wt('Head','Neck','headfront','HeadTop_End')
# every point of the picture knows where on the body it is
at=np.c_[X,arm,foot,leg,headw];mapd=np.zeros((H,H,7),np.float32);cov=np.zeros((H,H),bool);px=(UV%1.0001)*H
for t in I:
    q=px[t];x0,y0=np.maximum(np.floor(q.min(0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)+1).astype(int),H-1)
    d=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
    if abs(d)<1e-9 or x1<x0 or y1<y0:continue
    gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);b1=((gx-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(gy-q[0,1]))/d;b2=((q[1,0]-q[0,0])*(gy-q[0,1])-(gx-q[0,0])*(q[1,1]-q[0,1]))/d;b0=1-b1-b2
    e=.02;m=(b0>=-e)&(b1>=-e)&(b2>=-e)
    if m.any():
        v=np.stack([b0[m],b1[m],b2[m]],1)@at[t];mapd[y0:y1+1,x0:x1+1][m]=v;cov[y0:y1+1,x0:x1+1]|=m
xs,ys,zs=np.abs(mapd[...,0]),mapd[...,1],mapd[...,2];ar,fo_,le,he=[mapd[...,k] for k in(3,4,5,6)]
HEM=1.018
reg=np.where(~cov,0,np.where(fo_>.5,4,np.where(ys<HEM,3,np.where(ar>.42,2,np.where(he>.5,5,1)))));reg[(ys<HEM)&(ar>.42)&cov&(xs>.24)]=2
hsv=cv2.cvtColor(img,cv2.COLOR_BGR2HSV).astype(float);h_,s1,v1=hsv[...,0]*2,hsv[...,1]/255,hsv[...,2]/255
blue=(h_>195)&(h_<265)&(s1>.35);white=(s1<.30)&(v1>.42);orange=(h_>12)&(h_<50)&(((s1>.70)&(v1>.6))|((v1>.80)&(s1>.2)))
cl=np.zeros((H,H),np.uint8) # 1 shirt 2 trousers 3 trim 4 skin 0 as it is
cl[(reg==1)|(reg==5)]=1;cl[((reg==1)|(reg==5))&orange]=3;sk_=((h_<40)|(h_>340))&(s1>.2)&~orange;cl[(reg==1)&sk_&(xs>.2)]=4;cl[(reg==5)&sk_]=4
cl[reg==2]=4;cl[reg==3]=2;cl[(reg==3)&white]=0;cl[(reg==3)&(ys<.60)&~blue&~orange&(s1<.35)&(v1>.3)]=0
for c in(1,2,3,4,0):
    n_,L,st,_=cv2.connectedComponentsWithStats(((cl==c)&cov).astype(np.uint8),connectivity=4);small=np.isin(L,np.where(st[:,4]<(60 if c!=0 else 40))[0])&(L>0)
    if small.any():
        k=cov&~small;ii=__import__('scipy.ndimage').ndimage.distance_transform_edt(~k,return_distances=False,return_indices=True);near=cl[tuple(ii)];cl[small]=near[small]
if name=='fbat':
    sx=np.abs(mapd[...,0]);pad=cov&(reg==3)&(ys<.505)&(ys>.095)&(zs>-.012);cl[pad]=0;PAD=pad&blue;print('pad repainted',PAD.sum())
else:PAD=np.zeros((H,H),bool)
g=v1.copy();sh=np.ones((H,H),float)
for c in(1,2,3,4):
    m=cl==c;ok=m&(blue if c<3 else m);med=np.median(g[ok]) if ok.any() else 1;sh[m]=g[m]/med;print('class',c,m.sum(),round(med,3))
    if c==2:sh[m&~blue]=1
m=cl==0;sh[m]=g[m]*1.0
if PAD.any():sh[PAD]=np.clip(g[PAD]/np.median(g[PAD])*.86,.35,1.05)
sh=np.clip(sh,.25,1.6);un=reg==0
from scipy import ndimage as nd
ii=nd.distance_transform_edt(un,return_distances=False,return_indices=True);sh=sh[tuple(ii)];cl=cl[tuple(ii)]
# soft, clean edges: every kind of cloth gets its own picture, smoothed inside its own piece of the map
kn=(~un).astype(np.float32);bl=lambda a,s_:cv2.GaussianBlur(a.astype(np.float32),(0,0),s_)
W_=np.stack([bl((cl==c)*kn,2.6)/np.maximum(bl(kn,2.6),1e-3) for c in range(5)]);top=W_.argmax(0);top[un]=cl[un]
K_=np.stack([np.clip(cv2.GaussianBlur((top==c).astype(np.float32),(0,0),.8),0,1) for c in range(5)])
sh=np.where(top==cl,sh,bl(sh*kn,3)/np.maximum(bl(kn,3),1e-3));sh=np.clip(sh,.25,1.6)
q8=lambda a:np.clip(a*255,0,255).astype(np.uint8)
left=np.dstack([np.zeros((H,H),np.uint8),q8(K_[4]),np.clip(sh*127.5,0,255).astype(np.uint8)]);right=np.dstack([q8(K_[3]),q8(K_[2]),q8(K_[1])]);out=np.hstack([left,right]);cl=top;cv2.imwrite(name+'_tex.png',out)
ok,web=cv2.imencode('.webp',out,[cv2.IMWRITE_WEBP_QUALITY,88]);print('picture',len(web))
# cut the head and, for a batter, the hands
cls=cl[np.clip((UV[:,1]%1.0001*H).astype(int),0,H-1),np.clip((UV[:,0]%1.0001*H).astype(int),0,H-1)]
hd=wt('Head','headfront','HeadTop_End');drop=(hd[I].mean(1)>.35)|((headw[I].mean(1)>.45)&((cls[I]==4).sum(1)>=2))
dk=(v1<.24)&(s1<.75);dark=dk[np.clip((UV[:,1]%1.0001*H).astype(int),0,H-1),np.clip((UV[:,0]%1.0001*H).astype(int),0,H-1)]
if name[0]=='f':drop|=(dark[I].sum(1)>=2)&(X[I][:,:,1].mean(1)>1.10)&(X[I][:,:,2].mean(1)<-.02)&(np.abs(X[I][:,:,0]).max(1)<.13)
if not hands:drop|=(wt('LeftHand','RightHand','LeftHandMiddle4','RightHandMiddle4')[I].mean(1)>.55)
K=I[~drop];us=np.unique(K);mp=np.full(len(V),-1);mp[us]=range(len(us));K=mp[K];X,Y,UV,BW=X[us],Y[us],UV[us],BW[us]
BW[:,4]=0;BW/=BW.sum(1)[:,None];o=np.argsort(-BW,1)[:,:4];w=np.take_along_axis(BW,o,1);w=np.round(w/w.sum(1)[:,None]*255).astype(int);w[:,0]+=255-w.sum(1)
mn=X.min(0);sz=X.max(0)-mn;print('verts',len(X),'tris',len(K),'box',mn,sz)
PQ=np.c_[np.round((X-mn)/sz*65535),np.full(len(X),round(2/16*65535))].astype('<u2');NQ=np.c_[np.round(Y*127),np.full(len(X),127)].astype('i1');TQ=np.round(np.clip(UV,0,1)*65535).astype('<u2')
raw=PQ.tobytes()+NQ.tobytes()+o.astype('u1').tobytes()+w.astype('u1').tobytes()+TQ.tobytes()+K.astype('<u2').tobytes()
open('b_'+name+'.js','w').write("'use strict';\n(window.BODY=window.BODY||{})."+name+"="+json.dumps(dict(n=len(X),t=int(K.size),mn=[round(x,6) for x in mn],sz=[round(x,6) for x in sz],**({'palm':[round(float(x),4) for x in PALM],'pn':[round(float(x),4) for x in PN]} if PALM is not None else {})))[:-1]+',"d":"'+base64.b64encode(raw).decode()+'","i":"data:image/webp;base64,'+base64.b64encode(web.tobytes()).decode()+'"};\n')
import os;print('file',os.path.getsize('b_'+name+'.js'))
