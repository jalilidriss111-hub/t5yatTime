import numpy as np,heapq
from PIL import Image,ImageDraw
from scipy import ndimage
def load(m,n):
    return np.fromfile(f'/tmp/maps/{m}_{n}.pos','f4').reshape(-1,3).astype(float),np.fromfile(f'/tmp/maps/{m}_{n}.idx','u4').reshape(-1,3)
R=4.0
def mask(m):
    V,I=load(m,'Roads');T,_=load(m,'Terrain');x0,z0=T[:,0].min(),T[:,2].min();w=int((T[:,0].max()-x0)/R)+1;h=int((T[:,2].max()-z0)/R)+1
    im=Image.new('L',(w,h));d=ImageDraw.Draw(im)
    for t in I: d.polygon([((V[i,0]-x0)/R,(V[i,2]-z0)/R) for i in t],fill=1,outline=1)
    a=ndimage.binary_closing(np.array(im)>0,np.ones((3,3)),iterations=2);return a,x0,z0
def components(a):
    lab,n=ndimage.label(a,np.ones((3,3)));s=ndimage.sum(a,lab,range(1,n+1));return lab,n,s
