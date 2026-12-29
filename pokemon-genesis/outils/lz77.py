"""Décompression LZ77 du BIOS GBA : lz(données, position) -> (octets, taille compressée) ou (None, 0)."""
def lz(b, o):
    if b[o] != 0x10: return None, 0
    n = b[o+1] | b[o+2] << 8 | b[o+3] << 16; out = bytearray(); p = o+4
    try:
        while len(out) < n:
            f = b[p]; p += 1
            for i in range(8):
                if len(out) >= n: break
                if f & (0x80 >> i):
                    a, c = b[p], b[p+1]; p += 2; L = (a >> 4)+3; d = ((a & 15) << 8 | c)+1
                    if d > len(out): return None, 0
                    for _ in range(L): out.append(out[-d])
                else: out.append(b[p]); p += 1
    except IndexError: return None, 0
    return bytes(out[:n]), p-o
