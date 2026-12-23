"""Schreibt netz.bin (int8) und vorlagen.json aus netz.keras und daten.npz, dazu proben.json für den Vergleich mit auge.js."""
import json,struct,sys,os,numpy as np
os.environ['TF_CPP_MIN_LOG_LEVEL']='3'
import tensorflow as tf
from raster import stapel
ZIEL=sys.argv[1]
m=tf.keras.models.load_model('netz.keras');teile=[];kopf=[];falt=None
def dazu(w,b,ein,aus,k):  # w: [aus][...]
    s=np.abs(w).reshape(aus,-1).max(1)/127+1e-12
    teile.append(np.round(w.reshape(aus,-1)/s[:,None]).astype(np.int8).tobytes()+s.astype('<f4').tobytes()+b.astype('<f4').tobytes());kopf.append([ein,aus,k])
for l in m.layers:
    n=type(l).__name__
    if n=='Conv2D': falt=l.get_weights()[0]
    if n=='BatchNormalization':
        g,be,mu,va=l.get_weights();f=g/np.sqrt(va+l.epsilon);w=falt*f
        dazu(w.transpose(3,2,0,1),be-mu*f,w.shape[2],w.shape[3],3)
    if n=='Dense':
        w,b=l.get_weights();c=falt.shape[3];h=int(round((w.shape[0]/c)**.5))
        dazu(w.reshape(h,h,c,-1).transpose(3,2,0,1),b,w.shape[0],w.shape[1],1)  # Reihenfolge wie in auge.js: Kanal, Zeile, Spalte
j=json.dumps({'schichten':kopf}).encode();j+=b' '*(-(4+len(j))%4)
open(ZIEL+'/netz.bin','wb').write(struct.pack('<I',len(j))+j+b''.join(teile))
D=np.load('daten.npz');P,L,Y=D['P'],D['L'],D['Y'];O=np.r_[0,np.cumsum(L)[:-1]];pos=np.concatenate([np.arange(c) for c in np.bincount(Y)])
q=np.where(pos<60)[0];r=tf.nn.softmax(m.predict(stapel(P,O,L,q,np.zeros((len(q),5)),False)[...,None],batch_size=1024,verbose=0)).numpy()
hit=r.argmax(1)==Y[q];gut=np.array([hit[Y[q]==c].mean() for c in range(Y.max()+1)])
print('Trefferquote',hit.mean(),'schwach:',np.argsort(gut)[:25],np.sort(gut)[:25].round(2))
def striche(i):
    a=P[O[i]:O[i]+L[i]];return [a[a[:,2]==s,:2].reshape(-1).tolist() for s in range(a[-1,2]+1)]
sicher=[int(c) for c in np.where(gut>=.55)[0]];weg=set(map(tuple,json.load(open('weg.json')))) if os.path.exists('weg.json') else set()
bilder={}
for c in sicher:
    k=q[Y[q]==c];p=r[Y[q]==c,c];l=L[k];ziel=np.median(l)*1.25
    # deutlich erkannt und etwas ausführlicher als üblich, aber kein Gekrakel
    ok=[int(i) for i in np.argsort(abs(l-ziel)) if p[i]>.85 and (c,int(k[i])) not in weg][:5]
    if len(ok)>=3: bilder[c]=[striche(k[i]) for i in ok];print('B',c,*[int(k[i]) for i in ok])
json.dump({'sicher':sicher,'bilder':bilder},open(ZIEL+'/vorlagen.json','w'),separators=(',',':'))
z=np.random.default_rng(0).choice(len(q),300,False)
json.dump([{'y':int(Y[q[i]]),'p':P[O[q[i]]:O[q[i]]+L[q[i]]].tolist(),'top':int(r[i].argmax()),'w':float(r[i].max())} for i in z],open('proben.json','w'))
