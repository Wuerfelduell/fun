import numpy as np,numba as nb
@nb.njit(fastmath=True)
def bild(p,out,sx,sy,rot):
    # p: [n,3] x,y,strich ; genau wie auge.js
    n=len(p);c=np.cos(rot);s=np.sin(rot)
    x=np.empty(n,np.float32);y=np.empty(n,np.float32)
    for i in range(n):
        a=p[i,0]*sx;b=p[i,1]*sy;x[i]=a*c-b*s;y[i]=a*s+b*c
    x0=x.min();x1=x.max();y0=y.min();y1=y.max()
    f=27/max(x1-x0,y1-y0,1.0);ox=16-(x0+x1)/2*f;oy=16-(y0+y1)/2*f
    for i in range(n):
        ax=x[i]*f+ox;ay=y[i]*f+oy
        if i+1<n and p[i+1,2]==p[i,2]: bx=x[i+1]*f+ox;by=y[i+1]*f+oy
        elif i>0 and p[i-1,2]==p[i,2]: continue
        else: bx=ax;by=ay
        m=int(np.ceil(np.sqrt((bx-ax)**2+(by-ay)**2)*2))+1
        for j in range(m+1):
            t=j/m;qx=ax+(bx-ax)*t;qy=ay+(by-ay)*t;ix=int(np.floor(qx));iy=int(np.floor(qy))
            for v in range(iy-1,iy+2):
                if v<0 or v>31: continue
                for u in range(ix-1,ix+2):
                    if u<0 or u>31: continue
                    d=1.3-np.sqrt((u+.5-qx)**2+(v+.5-qy)**2)
                    if d>1:d=1.0
                    w=int(d*255) if d>0 else 0
                    if w>out[v,u]: out[v,u]=w
@nb.njit(parallel=True)
def stapel(P,O,L,idx,r,aug):
    out=np.zeros((len(idx),32,32),np.uint8)
    for k in nb.prange(len(idx)):
        i=idx[k];n=L[i];a=O[i]
        if aug:
            if r[k,0]<.5: n=max(min(n,4),int(n*(.35+.65*r[k,1])))
            bild(P[a:a+n],out[k],1+.35*(r[k,2]-.5),1+.35*(r[k,3]-.5),.35*(r[k,4]-.5))
        else: bild(P[a:a+n],out[k],1.,1.,0.)
    return out
