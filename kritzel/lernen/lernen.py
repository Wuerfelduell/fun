import os,sys,time,numpy as np
os.environ['TF_CPP_MIN_LOG_LEVEL']='3'
import numba;numba.set_num_threads(2)
import tensorflow as tf
from raster import stapel
E=int(sys.argv[1]);B=512
D=np.load('daten.npz');P,L,Y=D['P'],D['L'],D['Y'].astype(np.int32);O=np.r_[0,np.cumsum(L)[:-1]]
rng=np.random.default_rng(1);pos=np.concatenate([np.arange(c) for c in np.bincount(Y)])
val=np.where(pos<60)[0];tr=np.where(pos>=60)[0];st=len(tr)//B
def gen():
    while 1:
        q=rng.permutation(tr)
        for i in range(st):
            j=q[i*B:i*B+B];yield stapel(P,O,L,j,rng.random((B,5)),True)[...,None],Y[j]
ds=tf.data.Dataset.from_generator(gen,output_signature=(tf.TensorSpec((B,32,32,1),tf.uint8),tf.TensorSpec((B,),tf.int32))).prefetch(8)
k=tf.keras;l=k.layers
i=x=k.Input((32,32,1));x=l.Rescaling(1/255)(x)
for f in (24,48,96,160):
    x=l.Conv2D(f,3,padding='same',use_bias=False)(x);x=l.BatchNormalization(momentum=.98)(x);x=l.ReLU()(x);x=l.MaxPooling2D()(x)
x=l.Flatten()(x);x=l.Dropout(.15)(x);x=l.Dense(len(set(Y)))(x)
m=k.Model(i,x)
T=E*st
m.compile(k.optimizers.AdamW(k.optimizers.schedules.CosineDecay(1e-4,T,warmup_target=4e-3,warmup_steps=T//12,alpha=.002),weight_decay=1e-4),k.losses.SparseCategoricalCrossentropy(from_logits=True),metrics=['accuracy'])
V=stapel(P,O,L,val,np.zeros((len(val),5)),False)[...,None]
class C(k.callbacks.Callback):
    t=time.time()
    def on_train_batch_end(s,b,logs=None):
        if b in(50,200) or b%800==0: print(b,st,round(time.time()-s.t),logs,flush=True)
    def on_epoch_end(s,e,logs=None): m.save('netz.keras');print('EPOCHE',e,logs,flush=True)
m.fit(ds,epochs=E,steps_per_epoch=st,validation_data=(V,Y[val]),verbose=0,callbacks=[C()])
p=m.predict(V,batch_size=1024,verbose=0);o=np.argsort(-p,1);y=Y[val][:,None]
print('TOP1/3/5',*[(o[:,:n]==y).any(1).mean() for n in(1,3,5)],'FERTIG')
