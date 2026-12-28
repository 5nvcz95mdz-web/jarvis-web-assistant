# Allège un modèle ONNX : poids en entiers de 8 bits par canal, remis en nombres à virgule au chargement (DequantizeLinear).
# Usage : python alleger.py modele.onnx modele-int8.onnx (paquets onnx et numpy)
import onnx,numpy as np,sys
from onnx import numpy_helper as nh, helper as h, TensorProto as T
src,dst=sys.argv[1:3]; m=onnx.load(src); g=m.graph; print('opset',[(o.domain,o.version) for o in m.opset_import],len(g.node),{n.op_type for n in g.node}); 
consts=[(None,i) for i in g.initializer]
new=[];tot=0;keep=[]
use={}
for n in g.node:
    for k,i in enumerate(n.input): use.setdefault(i,[]).append((n.op_type,k))
def q(name,a):
    ops=use.get(name,[]); ax=0
    if any(o=='MatMul' for o,_ in ops): ax=a.ndim-1
    r=tuple(i for i in range(a.ndim) if i!=ax); s=np.maximum(np.abs(a).max(axis=r),1e-9).astype(np.float32)/127; sh=[1]*a.ndim; sh[ax]=-1
    w=np.clip(np.round(a/s.reshape(sh)),-127,127).astype(np.int8); return w,s,ax
out=[];inits=[]
for i in list(g.initializer):
    a=nh.to_array(i)
    if a.dtype==np.float32 and a.ndim>=2 and a.size>1024:
        w,s,ax=q(i.name,a); inits+= [nh.from_array(w,i.name+'_q'),nh.from_array(s,i.name+'_s')]; out.append(h.make_node('DequantizeLinear',[i.name+'_q',i.name+'_s'],[i.name],axis=ax)); tot+=a.size
    else: inits.append(i)
nodes=[]
for n in g.node:
    if n.op_type=='Constant' and n.attribute and n.attribute[0].name=='value':
        a=nh.to_array(n.attribute[0].t)
        if a.dtype==np.float32 and a.ndim>=2 and a.size>1024:
            nm=n.output[0]; w,s,ax=q(nm,a); inits+=[nh.from_array(w,nm+'_q'),nh.from_array(s,nm+'_s')]; out.append(h.make_node('DequantizeLinear',[nm+'_q',nm+'_s'],[nm],axis=ax)); tot+=a.size; continue
    nodes.append(n)
del g.initializer[:]; g.initializer.extend(inits); del g.node[:]; g.node.extend(out+nodes)
for o in m.opset_import:
    if o.domain in ('','ai.onnx') and o.version<13: o.version=13
onnx.checker.check_model(m); onnx.save(m,dst); print('poids',tot)
