# Prints the ornament pictures at the top of css/buttons.css: python3 tools/buttons/ornaments.py
import re,sys
from urllib.parse import quote
def uri(s):
    s=re.sub(r'>\s+<','><',s.strip());s=re.sub(r'\s+',' ',s).replace('"',"'")
    return 'url("data:image/svg+xml,'+quote(s,safe=" =:/'(),;.-+")+'")'
def frame(hi,mid,lo,line,gem,gemhi):
    # 96x96, slices of 32: corner boss + leaves, engraved edge that repeats
    corner=f'''<g id="c">
<path d="M8 32V17C8 12 12 8 17 8H32" fill="none" stroke="{line}" stroke-width="11"/>
<path d="M8 33V17C8 12 12 8 17 8H33" fill="none" stroke="url(#g)" stroke-width="8"/>
<path d="M17 29c-1-5 1-10 6-12-1-1-3-1-4 0 2-5 7-5 11-3 1 1 1 1 0 1-5 0-6 3-5 5 2 0 3-1 3-2 2 4-1 7-5 6-3 0-5 2-6 5z" fill="url(#g)" stroke="{line}" stroke-width="1.1"/>
<path d="M11 1.2c3.2 0 4.6 2.2 4.4 4.6 2.6-.4 5 1.6 5 5.2s-2.400 5.600-5 5.200c.2 2.400-1.200 4.600-4.400 4.600s-4.600-2.200-4.400-4.600c-2.600.4-5-1.600-5-5.200s2.400-5.600 5-5.200c-.2-2.400 1.200-4.600 4.400-4.600z" fill="url(#g)" stroke="{line}" stroke-width="1.3"/>
<circle cx="11" cy="11" r="4.300" fill="{gem}" stroke="{line}" stroke-width="1.200"/><circle cx="9.700" cy="9.500" r="1.300" fill="{gemhi}"/></g>'''
    edge=f'''<g id="e"><path d="M32 8H64" stroke="{line}" stroke-width="11"/><path d="M32 8H64" stroke="url(#h)" stroke-width="8"/>
<path d="M32 8q4-3.600 8 0t8 0 8 0 8 0" fill="none" stroke="{lo}" stroke-width="1.500"/><path d="M32 8q4 3.600 8 0t8 0 8 0 8 0" fill="none" stroke="{lo}" stroke-width="1.500"/>
<g fill="{hi}"><circle cx="36" cy="8" r="1.100"/><circle cx="44" cy="8" r="1.100"/><circle cx="52" cy="8" r="1.100"/><circle cx="60" cy="8" r="1.100"/></g></g>'''
    return uri(f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="96" height="96" viewBox="0 0 96 96"><defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{hi}"/><stop offset=".5" stop-color="{mid}"/><stop offset="1" stop-color="{lo}"/></linearGradient>
<linearGradient id="h" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="12"><stop offset="0" stop-color="{hi}"/><stop offset=".5" stop-color="{mid}"/><stop offset="1" stop-color="{lo}"/></linearGradient>{corner}{edge}</defs>
<g id="q"><use href="#e"/><use href="#e" transform="rotate(90 48 48)"/><use href="#e" transform="rotate(180 48 48)"/><use href="#e" transform="rotate(270 48 48)"/></g>
<use href="#c"/><use href="#c" transform="rotate(90 48 48)"/><use href="#c" transform="rotate(180 48 48)"/><use href="#c" transform="rotate(270 48 48)"/></svg>''')
def damask(col,op):
    return uri(f'''<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26"><g fill="none" stroke="{col}" stroke-opacity="{op}" stroke-width=".9"><path d="M0 13 13 0 26 13 13 26z"/></g><g fill="{col}" fill-opacity="{op}"><path id="f" d="M13 7.500c1.500 1.800 1.600 3.300.8 4.700 1.300-1.700 3.700-1.300 3.700.7 0 1.300-1.300 1.800-2.200 1.200.5 1.200-.8 1.900-1.700 1.500l.7 2.600h-2.600l.7-2.600c-.9.4-2.200-.3-1.700-1.500-.9.6-2.200.1-2.200-1.200 0-2 2.400-2.400 3.700-.7-.8-1.400-.7-2.900.8-4.700z"/><circle cx="0" cy="0" r="1.500"/><circle cx="26" cy="0" r="1.500"/><circle cx="0" cy="26" r="1.500"/><circle cx="26" cy="26" r="1.500"/></g></svg>''')
def fleur(col,line,flip):
    t='transform="translate(20 0) scale(-1 1)"' if flip else ''
    return uri(f'''<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><g {t} fill="{col}" stroke="{line}" stroke-width=".8" stroke-linejoin="round"><path d="M19 10c-3.200 2.700-6.300 2.900-9 1.200L10 8.800c2.700-1.700 5.800-1.500 9 1.200z"/><path d="M9.500 9C10 5.500 12.500 2.600 15.500 3.400c2 .6 1.800 3-.1 3 .4-1.300-1.500-1.500-2.500-.3-.9 1-1.200 2-1.400 3zM9.500 11c.5 3.500 3 6.400 6 5.600 2-.6 1.800-3-.1-3 .4 1.300-1.500 1.500-2.500.3-.9-1-1.200-2-1.400-3z"/><path d="M8 7h2.400v6H8z"/><path d="M7.600 10 5.800 7.800 1 10l4.800 2.200z"/></g></svg>''')
def medal(hi,mid,lo,line):
    b=''.join(f'<circle cx="24" cy="3.600" r="2.100" transform="rotate({i*22.5} 24 24)"/>' for i in range(16) if i%4)
    p=''.join(f'<path d="M24 .6c1 1.700 2.400 2.300 4.300 2.100-.3 2.900-1.800 4.900-4.300 6.300-2.500-1.400-4-3.400-4.300-6.300 1.900.2 3.300-.4 4.300-2.100z" transform="rotate({i*90} 24 24)"/>' for i in range(4))
    return uri(f'''<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{hi}"/><stop offset=".5" stop-color="{mid}"/><stop offset="1" stop-color="{lo}"/></linearGradient></defs>
<g fill="url(#g)" stroke="{line}" stroke-width=".9">{b}</g><circle cx="24" cy="24" r="18.700" fill="none" stroke="{line}" stroke-width="5"/><circle cx="24" cy="24" r="18.700" fill="none" stroke="url(#g)" stroke-width="3.400"/><circle cx="24" cy="24" r="18.700" fill="none" stroke="{lo}" stroke-width=".8" stroke-dasharray="1.500 2.200"/><g fill="url(#g)" stroke="{line}" stroke-width=".9">{p}</g></svg>''')
G=('#fff2b8','#e2ab2e','#8a5a10','#3a2206'); B=('#f0cf94','#b07c34','#654018','#2c1a08')
V={'--o-gold':frame(*G,'#b3152f','#ffb3b3'),'--o-bronze':frame(*B,'#2f5f4c','#bfe8d2'),
'--o-weave-lt':damask('#fff','.1'),'--o-weave-dk':damask('#5a3510','.1'),
'--o-fl-l':fleur('#f4cf6a','#3a2206',0),'--o-fl-r':fleur('#f4cf6a','#3a2206',1),
'--o-medal':medal(*G)}
print(':root {');[print(f'  {k}: {re.sub(r"(\.\d*?[1-9])0+(?=[^0-9])",r"\1",v)};') for k,v in V.items()];print('}')
