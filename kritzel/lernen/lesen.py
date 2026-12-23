import json,numpy as np
from multiprocessing import Pool
K=[l.strip().split('|')[0] for l in open('klassen.txt')]
def les(k):
    P=[];S=[];n=0
    raw=open('roh/'+k,'rb').read().split(b'\n')[:-1]
    for l in raw:
        if b'"recognized":true' not in l: continue
        d=json.loads(l)['drawing']; a=[]
        for i,s in enumerate(d):
            a.append(np.stack([s[0],s[1],[i]*len(s[0])],1).astype(np.int16))
        a=np.concatenate(a)
        if len(a)>400: continue
        P.append(a);S.append(len(a));n+=1
        if n>=6100: break
    return np.concatenate(P),np.array(S)
if __name__=='__main__':
    with Pool(4) as p: R=p.map(les,K,chunksize=4)
    np.savez('daten.npz',P=np.concatenate([r[0] for r in R]),L=np.concatenate([r[1] for r in R]),Y=np.concatenate([np.full(len(r[1]),i,np.int16) for i,r in enumerate(R)]))
    print(sum(len(r[1]) for r in R),min(len(r[1]) for r in R))
