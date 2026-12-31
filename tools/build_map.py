#!/usr/bin/env python3
"""build_map.py схема_дорог.pdf map.json — дороги, объекты и берег из PDF (повёрнуто: запад слева)"""
import sys,json,fitz,collections
pg=fitz.open(sys.argv[1])[0];M=pg.rotation_matrix;W=pg.rect.width
T=lambda p:(round((p*M).y,1),round(W-(p*M).x,1))
roads,obj,sea,cnt=[],[],[],collections.Counter()
for d in pg.get_drawings():
    c=d['color'] or d['fill']
    if not c: continue
    r,g,b=c;seg=[]
    for it in d['items']:
        if it[0]=='l': seg.append((T(it[1]),T(it[2])))
        elif it[0]=='c': seg.append((T(it[1]),T(it[4])))
        elif it[0]=='re': q=it[1];p=[T(fitz.Point(*v)) for v in ((q.x0,q.y0),(q.x1,q.y0),(q.x1,q.y1),(q.x0,q.y1))];seg+=[(p[i],p[(i+1)%4]) for i in range(4)]
    kind='sea' if b>.8 and g>.8 and r<.4 else 'obj' if g>.7 and r<.4 and b<.4 else 'road' if abs(r-g)<.08 and abs(g-b)<.08 and r<.75 else None
    cnt[(tuple(round(v,1) for v in c),kind)]+=len(seg)
    if kind=='road' and r<.3: seg=[s for s in seg if abs(s[0][0]-s[1][0])+abs(s[0][1]-s[1][1])>9]
    seg=[s for s in seg if not all((140<q[0]<270 and 140<q[1]<268 and kind=='road') or (165<q[0]<215 and 730<q[1]<775) or q[1]<90 or (q[0]<70 and kind!='sea') for q in s)]
    if kind=='sea': sea+=[p for s in seg for p in s]
    elif kind: (roads if kind=='road' else obj).extend(seg)
def path(seg):
    out='';last=None
    for a,b in seg:
        if abs(a[0]-b[0])+abs(a[1]-b[1])<.6: continue
        out+=(f'L{b[0]} {b[1]}' if a==last else f'M{a[0]} {a[1]}L{b[0]} {b[1]}');last=b
    return out
bins={}
for x,y in sea: k=int(y//12);bins[k]=max(bins.get(k,0),x)
json.dump({'roads':path(roads),'obj':path(obj),'coast':[[x,k*12+6] for k,x in sorted(bins.items())]},open(sys.argv[2],'w'))
print(cnt.most_common(8),len(json.dumps(path(roads))),pg.rect,pg.rotation)
