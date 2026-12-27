"""Draw the responsive lake and its dusk companion. No external images or fonts."""
import base64
import re
import random
import struct
import zlib

def data(kind, payload):
    return 'url("data:image/'+kind+';base64,'+base64.b64encode(payload).decode()+'")'

def paper():
    # A tiny repeatable paper texture, so gradients remain smooth on mobile.
    def chunk(name,b):
        word=lambda n: struct.pack('>I',n)
        return word(len(b))+name+b+word(zlib.crc32(name+b))
    rng=random.Random(321)
    raw=b''.join(b'\0'+bytes(rng.randrange(256) for _ in range(100)) for _ in range(100))
    return data('png',b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',100,100,8,0,0,0,0))
        +chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))

def lake():
    rng=random.Random(457)
    out=[]
    add=out.append
    add('''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 300">
    <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#8dcac5"/><stop offset=".33" stop-color="#d2e6d6"/><stop offset=".59" stop-color="#ffdea9"/><stop offset="1" stop-color="#ffd399"/>
    </linearGradient>
    <radialGradient id="glow"><stop stop-color="#ffce83"/><stop offset=".38" stop-color="#ffe1a2" stop-opacity=".93"/><stop offset="1" stop-color="#ffedcd" stop-opacity="0"/></radialGradient>
    <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffdea5"/><stop offset=".21" stop-color="#aed6c9"/><stop offset="1" stop-color="#3a9295"/></linearGradient>
    <linearGradient id="beam"><stop stop-color="#ffd593" stop-opacity="0"/><stop offset=".55" stop-color="#ffcc80"/><stop offset="1" stop-color="#ffe4ac" stop-opacity="0"/></linearGradient>
    <linearGradient id="fog"><stop stop-color="#e5efe4"/><stop offset=".19" stop-color="#e5efe4" stop-opacity=".99"/><stop offset=".43" stop-color="#f4f0d9" stop-opacity=".56"/><stop offset=".61" stop-color="#ffeacb" stop-opacity="0"/></linearGradient>
    <linearGradient id="slope" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#377e80"/><stop offset="1" stop-color="#77aea0"/></linearGradient>
    <linearGradient id="ridge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#427f83"/><stop offset="1" stop-color="#92bbab"/></linearGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffce0"/><stop offset="1" stop-color="#fff2b8"/></linearGradient>''')
    # Make three conifer silhouettes from the same branching rule.
    for j in range(3):
        path='M-.85 100L0 0L.95 100Z'
        for i in range(20):
            h=4+i*4.1
            for sign in [-1,1]:
                w=sign*(3+h*.15)*rng.uniform(.63,1.24)
                def branch(x,y):
                    return f'{x*w:.1f} {h+y:.1f}'
                path+=f'M0 {h-4:.1f}Q{branch(.44,4)} {branch(1,7)}L{branch(.74,6)} {branch(1.05,9)} {branch(.55,7.5)} {branch(.78,10)} {branch(0,7)}Z'
        add(f'<path id="fir{j}" d="{path}"/>')
    add('''</defs>
    <rect width="1200" height="300" fill="url(#sky)"/>
    <ellipse cx="846" cy="140" rx="338" ry="216" fill="url(#glow)"/>
    <path fill="#fff3d4" opacity=".48" d="M385 75q95-20 150-4 36-7 81 6l-198 4 148 6-266 2ZM1030 46q28-8 52-2 55-18 150-6l-1 11-240 3ZM682 112l-109-7 213-1-37 6 76 2Z"/>
    <circle cx="846" cy="119" r="54" fill="url(#sun)"/>
    <path d="M885 95l134-5-46 6h40l-105 3ZM785 123l64 2-145 6 39-5-100-2Z" fill="#ffebc5" opacity=".85"/>''')
    def rough(p,q,amp):
        x,y=p;u,v=q
        if u-x<6:return [p]
        t=rng.uniform(.4,.6)
        mid=(x+(u-x)*t,y+(v-y)*t+rng.uniform(-1,1)*amp)
        return rough(p,mid,amp*.58)+rough(mid,q,amp*.58)
    def layer(points,color,amplitude=4,trees=0,opacity=1,base=214):
        ridge=[]
        for p,q in zip(points,points[1:]):ridge+=rough(p,q,amplitude)
        ridge.append(points[-1])
        path='M'+' '.join(f'{x:.0f},{y:.0f}' for x,y in ridge)
        add(f'<g opacity="{opacity}" fill="{color}"><path d="{path}V{base}H{points[0][0]}Z"/>')
        if trees:
            for x,y in ridge:
                if y>=base-3:continue
                h=trees*rng.uniform(.25,1.2)
                fir(x,y+2,h)
        add('</g>')
    def fir(x,y,h):
        add(f'<use xlink:href="#fir{rng.randrange(3)}" transform="translate({x:.1f} {y-h:.1f}) scale({h/100:.3f})"/>')
    layer([(260,129),(546,81),(623,115),(659,119),(705,137),(741,127),(799,157),(846,163),(878,147),(905,140),(950,111),(981,122),(1015,91),(1201,46)],'#b7bfa1',6,opacity=.78)
    layer([(260,93),(407,74),(490,97),(553,111),(636,134),(686,151),(718,146),(782,169),(838,173),(878,182),(913,164),(990,153),(1202,66)],'#88b0a2',6)
    layer([(783,198),(881,169),(908,169),(960,145),(994,137),(1065,89),(1086,93),(1158,53),(1200,64)],'url(#ridge)',6)
    layer([(182,84),(323,92),(440,104),(517,149),(565,137),(660,175),(726,178),(770,194),(820,199),(857,207)],'url(#slope)',5)
    layer([(840,209),(887,192),(944,188),(1045,150),(1093,124),(1136,123),(1202,100)],'#367e7e',3,6)
    layer([(196,110),(325,127),(418,143),(495,176),(574,166),(623,188),(698,191),(785,208)],'#38817d',3,7)
    add('''<rect y="208" width="1200" height="92" fill="url(#lake)"/>
    <path d="M801 208H889L1018 300H674Z" fill="url(#beam)" opacity=".72"/>
    <path d="M762 208L377 272H164V208ZM896 208L1200 209V269L1030 231Z" fill="#367b79" opacity=".48"/>''')
    for i in range(132):
        x=rng.randrange(416,1180);y=rng.randrange(209,299)
        add(f'<path d="M{x} {y}h{rng.randint(7,90)}" stroke="{rng.choice(["#28636b","#fff8ca"])}" opacity="{rng.choice([.12,.18,.23])}"/>')
    for i in range(67):
        y=rng.randrange(209,298)
        x=int(rng.gauss(842,9+(y-208)*.38))
        add(f'<path d="M{x} {y}h{rng.randint(3,35)}" stroke="#fff8c6" stroke-width="{rng.choice([1,1,1.5,2])}" opacity=".85"/>')
    layer([(902,220),(941,217),(1004,200),(1040,185),(1107,181),(1204,129)],'#1b5f62',2,14,base=221)
    layer([(110,158),(315,157),(390,166),(443,183),(508,187),(546,207),(616,214),(704,224)],'#1d6363',2,15,base=225)
    add('<path d="M401 224h324l-48 3-122 3 42 5-177 15ZM892 221h248l-83 13-56-8Z" fill="#286566" opacity=".63"/>')
    layer([(996,244),(1045,234),(1113,214),(1210,186)],'#104950',2,27,base=245)
    layer([(65,203),(182,175),(331,225),(449,223),(564,249),(632,259)],'#164f53',3,22,base=260)
    add('<path d="M651 260l-239 40H154V253ZM981 244h224v45l-75-23-109-12 70-1Z" fill="#194f57" opacity=".55"/>')
    add('<g fill="#15494e">')
    for x,y,h in [(392,258,76),(432,254,101),(457,252,72),(469,261,54),(498,251,62),(1072,238,51),(1087,234,90),(1108,228,70),(1120,229,112),(1156,223,84)]:fir(x,y,h)
    add('</g>')
    layer([(989,303),(1092,273),(1133,266),(1202,226)],'#0c3941',5,27,base=309)
    add('<g fill="#0c3941">')
    for x,y,h in [(1090,301,62),(1112,293,101),(1138,281,150),(1164,263,185),(1189,261,230),(1206,256,172)]:fir(x,y,h)
    add('''</g><g fill="#245556" transform="translate(52 -12)">
      <path d="M639 82q10-1 15 5 4-10 18-11-11 4-17 16-5-7-16-10M695 64q7-4 12 0 3-6 11-6-6 2-10 10-5-5-13-4M678 96q7-1 10 3 3-6 12-6-7 2-11 10-4-5-11-7"/>
    </g>
    <g transform="translate(733 246)">
      <path d="M-60 0H18L0 1Z" fill="#fff0c4"/>
      <path d="M0-6Q19-2 47-7L39 0H9Z" fill="#113c42"/>
      <path d="M2-6Q21-4 46-7L43-4H5Z" fill="#df7946"/>
      <path d="M1 2h43l-20 3 14 2H8l12-2Z" fill="#124f56" opacity=".5"/>
      <path d="M18-6l2-8h5l2 8Z" fill="#a64a27"/><circle cx="22" cy="-16" r="2.6" fill="#183e48"/>
      <path d="M17-15l6-5 5 5Z" fill="#fff1b8"/><path d="M15-12L36 1" stroke="#193947" stroke-width="1.6"/>
    </g>
    <rect width="1200" height="300" fill="url(#fog)"/></svg>''')
    return ''.join(out)

def palette(night):
    """A3-2 H (light) and I (dark) inks for the lake and chapter engraving."""
    if night:
        sky,sun,lake,top,glow='#8880B0','#FFDF87','#17182F','#363567','#9580A3'
    else:
        sky,sun,lake,top,glow='#F8D5CB','#B73250','#292548','#C5859F','#F8C3B6'
    def mix(x,y,k):
        return '#'+''.join('%02x'%round(int(x[i:i+2],16)*(1-k)+int(y[i:i+2],16)*k) for i in (1,3,5))
    fog='#302F54' if night else mix(sky,'#ffffff',.36)
    mist='#4E4B79' if night else mix(lake,sky,.65)
    art={'#8dcac5':top,
         '#d2e6d6':mix(top,glow,.6),
         '#ffdea9':glow,
         '#ffd399':glow,
         '#ffce83':glow,
         '#ffe1a2':glow,
         '#ffedcd':sky,
         '#ffdea5':glow,
         '#aed6c9':mist,
         '#3a9295':mix(lake,sky,.12),
         '#e5efe4':fog,
         '#f4f0d9':fog,
         '#ffeacb':fog,
         '#fffce0':sun,
         '#fff2b8':mix(sun,glow,.16),
         '#ffebc5':glow,
         '#fff3d4':sky,
         '#f7c57c':sun,
         '#b1dbcb':mix(lake,sky,.57),
         '#92c9bc':mix(lake,sky,.3),
         '#df7946':sun,
         '#a64a27':sun,
         '#b7bfa1':mist,
         '#397468':lake}
    def color(m):
        h=m[0]
        if h in art:return art[h]
        if h.startswith('#ff'):return mix(sun,sky,.57) if night else mix(sky,'#ffffff',.25)
        green=int(h[3:5],16)
        return mix(lake,sky,min(1,(green-70)/225)) if green>=70 else mix(lake,'#050e24',.26)
    return lambda svg:data('svg+xml',re.sub(r'#[0-9a-f]{6}\b',color,svg).encode())

def artwork():
    full,small=lake(),horizon()
    css=':root{--paper:'+paper()+'}'
    for mode in ('light','dark'):
        paint=palette(mode=='dark')
        css+=':root[data-theme='+mode+']{--horizon:'+paint(small)+';--lake:'+paint(full)+'}'
    return css

def horizon():
    """A small line engraving in the margins of inner pages."""
    curves=[]
    for i in range(12):
        curves.append(f'<path d="M8 {95+i*2}Q76 {93+i*3} 152 {58+i*2.5}T308 {67+i*3}T510 {48+i*2}T690 {29+i*3}"/>')
        curves.append(f'<path d="M64 {111+i*3}Q230 {102+i*2} 302 {58+i*3.5}T464 {62+i*2}T680 {71+i*3}"/>')
    svg='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 110">
    <circle cx="405" cy="53" r="35" fill="#f7c57c"/>
    <path d="M8 95Q76 93 152 58T308 67T510 48T690 29V112H8Z" fill="#b1dbcb"/>
    <path d="M64 111Q230 102 302 58T464 62T680 71V112H64Z" fill="#92c9bc"/>
    <g stroke="#f4fbf1" stroke-width=".9" fill="none" opacity=".68">'''+''.join(curves)+'''</g>
    <g fill="none" stroke="#397468" stroke-width="1.5" stroke-linecap="round">
    <path d="M255 24q7 0 10 5 4-7 13-7M283 14q5 0 8 3 3-5 8-5M293 30q5-1 8 3 4-5 9-5"/></g></svg>'''
    return svg
