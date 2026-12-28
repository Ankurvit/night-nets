# a still Meshy model for the game: python3 conv_static.py in.glb name height_or_-length texture_size [turn_degrees]
import sys,struct,json,numpy as np,cv2,base64,os
src,name,size,ts=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]);turn=float(sys.argv[5]) if len(sys.argv)>5 else 0
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=28+n
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];T={5126:np.float32,5121:np.uint8,5123:np.uint16,5125:np.uint32}[a['componentType']];N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    return np.frombuffer(b,T,a['count']*N,B+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],N)
P=J['meshes'][0]['primitives'][0];A=P['attributes'];V=acc(A['POSITION']).astype(float);N=acc(A['NORMAL']).astype(float);U=acc(A['TEXCOORD_0']).astype(float);I=acc(P['indices']).ravel().astype(int)
t=np.radians(turn);R=np.array([[np.cos(t),0,np.sin(t)],[0,1,0],[-np.sin(t),0,np.cos(t)]]);V=V@R.T;N=N@R.T
lo,hi=V.min(0),V.max(0);k=size/(hi[1]-lo[1]) if size>0 else -size/(hi[2]-lo[2]);c=(lo+hi)/2;V=(V-[c[0],lo[1],c[2]])*k;lo,hi=V.min(0),V.max(0)
if name=='house1': # one big wall triangle was drawn across the doorway, and a few are missing: cut the doorway out and close the gaps
    T=I.reshape(-1,3);vs,ns,us=list(V),list(N),list(U);out=[];X0,X1,Y0,Y1=-1.235,.035,.2,3.06
    def clip(P,ax,v,keep):
        R=[]
        for i in range(len(P)):
            p,q=P[i],P[(i+1)%len(P)];a,b_=(p[ax]-v)*keep,(q[ax]-v)*keep
            if a>=0:R.append(p)
            if a*b_<0:R.append(p+(q-p)*(a/(a-b_)))
        return R
    def poly(P):
        if len(P)<3:return
        i0=len(vs)
        for p in P:vs.append(p[:3]);ns.append(np.array([0,0,1.]));us.append(p[3:])
        for i in range(1,len(P)-1):out.append([i0,i0+i,i0+i+1])
    for t in T:
        p=V[t]
        if abs(p[:,2]+.23).max()<.05 and p[:,0].min()<X1 and p[:,0].max()>X0 and p[:,1].min()<Y1 and p[:,1].max()>Y0 and abs(np.cross(p[1]-p[0],p[2]-p[0])[2])>.8:
            P0=[np.r_[V[i],U[i]] for i in t];poly(clip(P0,0,X0,-1));poly(clip(P0,0,X1,1));mid=clip(clip(P0,0,X0,1),0,X1,-1);poly(clip(mid,1,Y1,1)) if len(mid)>2 else None
        else:out.append(list(t))
    f=lambda x,y:min((abs(V[t].mean(0)-[x,y,-.23]).sum(),tuple(U[t].mean(0))) for t in T[:400])[1]
    wall=np.array(f(-1.7,2.4));ts0=[t for t in T if abs(V[t].mean(0)-[-1.0,1.4,-.63]).max()<.35];wood=U[ts0[0]].mean(0) if ts0 else wall
    def quad(x0,x1,y0,y1,z,uv):poly([np.r_[x0,y0,z,uv],np.r_[x1,y0,z,uv],np.r_[x1,y1,z,uv],np.r_[x0,y1,z,uv]])
    quad(-2.02,-1.38,.3,3.4,-.29,wall);quad(.18,1.98,.3,3.4,-.29,wall);quad(-1.45,.25,.25,3.2,-.70,wood)
    V,N,U,I=np.array(vs),np.array(ns),np.array(us),np.array(out).ravel();lo,hi=V.min(0),V.max(0)
key=np.c_[np.round(V,4),np.round(N,2),np.round(U,4)];_,f,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();V,N,U,I=V[f],N[f],U[f],inv[I];assert len(V)<65536
q=np.round((V-lo)/(hi-lo)*65535).astype('<u2');nn=np.round(N/np.linalg.norm(N,axis=1)[:,None].clip(1e-6)*127).astype(np.int8);uv=np.round((U%1.0000001)*65535).astype('<u2')
d=np.c_[q,np.zeros(len(q),'<u2')].astype('<u2').tobytes()+np.c_[nn,np.zeros(len(nn),np.int8)].astype(np.int8).tobytes()+uv.tobytes()+I.astype('<u2').tobytes()
im=J['images'][0];bv=J['bufferViews'][im['bufferView']];img=cv2.imdecode(np.frombuffer(b,np.uint8,bv['byteLength'],B+bv['byteOffset']),1);img=cv2.resize(img,(ts,ts),interpolation=cv2.INTER_AREA);w=cv2.imencode('.webp',img,[cv2.IMWRITE_WEBP_QUALITY,82])[1].tobytes()
o={'n':len(V),'t':len(I),'mn':[round(float(x),4) for x in lo],'sz':[round(float(x),4) for x in hi-lo],'d':base64.b64encode(d).decode(),'i':'data:image/webp;base64,'+base64.b64encode(w).decode()}
out=f'/home/claude/g_026/g_{name}.js';open(out,'w').write('(window.GMOD=window.GMOD||{}).'+name+'='+json.dumps(o,separators=(',',':'))+'\n');print(name,len(V),len(I)//3,'tex',len(w)//1024,'kB file',os.path.getsize(out)//1024,'kB size',np.round(hi-lo,2))
