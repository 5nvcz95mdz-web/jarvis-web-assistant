"""Finds text literals in the engine sources: assembler .string blocks and C _()/COMPOUND_STRING() macros."""
import re
MACRO = re.compile(r'(?<![A-Za-z0-9_])(_|COMPOUND_STRING|COMPOUND_STRING_SIZE_LIMIT|ITEM_NAME|ITEM_PLURAL_NAME)\(')
def c_literals(src):
    """yield (start, end, text, macro, name) where [start:end) covers the quoted part inside the macro"""
    for m in MACRO.finditer(src):
        i = m.end(); start = None; parts = []; end = None
        while i < len(src):
            c = src[i]
            if c in ' \t\r\n': i += 1; continue
            if c == '\\' and src[i+1:i+2] == '\n': i += 2; continue
            if src.startswith('//', i): i = src.index('\n', i); continue
            if src.startswith('/*', i): i = src.index('*/', i)+2; continue
            if c == '"':
                if start is None: start = i
                j = i+1
                while src[j] != '"': j += 2 if src[j] == '\\' else 1
                parts.append(src[i+1:j]); i = j+1; end = i; continue
            break
        if start is None: continue
        yield start, end, ''.join(parts), m.group(1), src[max(0,m.start()-160):m.start()]
def norm(t):
    """normalise engine/vanilla spelling differences so equal sentences compare equal"""
    t = t.replace("’","'").replace("\\'","'").replace('“','"').replace('”','"').replace('\\"','"').replace('…','...').replace('{POKEBLOCK}','POKéBLOCK')
    t = re.sub(r'\{(PAUSE|SHIFT_RIGHT|CLEAR_TO|CLEAR|SKIP_TO|MIN_LETTER_SPACING|PALETTE|SHIFT_DOWN|FONT) (0x[0-9A-Fa-f]+|\d+)\}', lambda m: '{%s %d}' % (m.group(1), int(m.group(2),0)), t)
    return t
def flat(t): return re.sub(r'\s+',' ',re.sub(r'\\[nlp]',' ',norm(t))).strip().rstrip('$').lower()
