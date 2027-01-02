# دوال المباني المشتركة
import math,re
def area(p):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
def simplify(p):
    q=[a for i,a in enumerate(p) if math.dist(a,p[i-1])>.8]
    i=0
    while len(q)>3 and i<len(q):
        a,b,c=q[i-1],q[i],q[(i+1)%len(q)]
        if abs(area([a,b,c]))*2/(math.dist(a,c) or 1)<.5:q.pop(i)
        else:i+=1
    return q
def ears(p):
    ix=list(range(len(p)));t=[];cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    while len(ix)>3:
        for i in range(len(ix)):
            a,b,c=ix[i-1],ix[i],ix[(i+1)%len(ix)]
            if cr(p[a],p[b],p[c])<=0:continue
            if any(cr(p[a],p[b],p[d])>=0 and cr(p[b],p[c],p[d])>=0 and cr(p[c],p[a],p[d])>=0 for d in ix if d not in(a,b,c)):continue
            t.append([a,b,c]);ix.pop(i);break
        else:break
    if len(ix)==3:t.append(ix)
    return t
def num(s):
    m=re.match(r'\s*(\d+(\.\d+)?)',s or '');return float(m.group(1)) if m else 0
