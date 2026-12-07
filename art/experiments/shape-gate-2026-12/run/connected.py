import sys
from PIL import Image
from collections import deque
p=sys.argv[1]; im=Image.open(p).convert('RGBA'); W,H=im.size
cw,ch=128,160; n=W//cw
names=[]
for f in 'snew' if False else ['s','e','n','w']:
    for st,k in (('idle',2),('walk',4),('attack',4)):
        for i in range(k): names.append(f'{f}-{st}{i}')
bad=0
for c in range(n):
    cell=im.crop((c*cw,0,(c+1)*cw,ch)); px=cell.load()
    # exclude ground shadow: alpha<255 pixels
    op=[[px[x,y][3]==255 for x in range(cw)] for y in range(ch)]
    seen=[[False]*cw for _ in range(ch)]; comps=[]
    for y in range(ch):
        for x in range(cw):
            if op[y][x] and not seen[y][x]:
                q=deque([(x,y)]); seen[y][x]=True; pts=[]
                while q:
                    a,b=q.popleft(); pts.append((a,b))
                    for da,db in((1,0),(-1,0),(0,1),(0,-1)):
                        u,v=a+da,b+db
                        if 0<=u<cw and 0<=v<ch and op[v][u] and not seen[v][u]: seen[v][u]=True; q.append((u,v))
                comps.append(pts)
    comps.sort(key=len,reverse=True)
    if len(comps)>1:
        bad+=1
        print(names[c] if c<len(names) else c, [(len(k), (min(a for a,b in k),min(b for a,b in k),max(a for a,b in k),max(b for a,b in k))) for k in comps[1:]][:6])
print('cells',n,'disconnected',bad)
