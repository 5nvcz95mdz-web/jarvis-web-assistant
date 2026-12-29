import sys,time; sys.path.insert(0,sys.argv[1]+'/harness'); from emu import *
G=sys.argv[1]; e=Emu(sys.argv[2]); ims=[]; t=time.time()
for i in range(12):
    e.run(150, None); e.tap('START' if i%2 else 'A'); ims.append(e.img())
print('fps ~%d'%(12*166/(time.time()-t)),'faults',e.faults()); sheet(ims,sys.argv[3]); e.close()
