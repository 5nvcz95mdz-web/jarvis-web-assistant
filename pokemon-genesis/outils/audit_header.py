import sys,struct,zlib,re
d=open(sys.argv[1],'rb').read()
print("size",hex(len(d)))
print("title",d[0xA0:0xAC],"code",d[0xAC:0xB0],"maker",d[0xB0:0xB2],"version",d[0xBC])
c=0
for b in d[0xA0:0xBD]: c=(c-b)&0xFF
c=(c-0x19)&0xFF
print("header complement stored/calc",hex(d[0xBD]),hex(c))
print("crc32",hex(zlib.crc32(d)))
for s in (b'FLASH1M_V',b'FLASH512_V',b'FLASH_V',b'SRAM_V',b'EEPROM_V',b'SIIRTC_V',b'Smsh',b'RFU'):
    for m in re.finditer(re.escape(s),d): print(s.decode(),hex(m.start()),d[m.start():m.start()+16])
print("entry branch",hex(struct.unpack('<I',d[:4])[0]))
print("GF header 0x100:",d[0x100:0x130])
print("GF header words", [hex(x) for x in struct.unpack('<40I',d[0x108+0x20:0x108+0x20+160])])
# free space
runs=[];i=len(d)
n=0
while i>0 and d[i-1]==0xFF: i-=1; n+=1
print("trailing 0xFF bytes",n,hex(i))
for m in re.finditer(rb'\xff{4096,}',d): print("FF run",hex(m.start()),m.end()-m.start())
for m in re.finditer(rb'\x00{4096,}',d): print("00 run",hex(m.start()),m.end()-m.start())
