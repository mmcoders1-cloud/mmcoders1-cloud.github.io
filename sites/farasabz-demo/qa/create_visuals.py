from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import math,random
p=Path(__file__).resolve().parents[1]/'assets/img'
p.mkdir(parents=True,exist_ok=True)
# Original-site photographs are maintained by download_originals.py.
for kind in ['og']:
 w,h=(1200,630) if kind=='og' else (800,480)
 im=Image.new('RGB',(w,h));pix=im.load()
 for y in range(h):
  for x in range(w):
   t=((x-w*.6)**2+(y-h*.4)**2)**.5/w
   pix[x,y]=(int(15+15*t),int(65-15*t),int(78-12*t))
 d=ImageDraw.Draw(im,'RGBA')
 for x in range(0,w,32):
  for y in range(0,h,32):d.ellipse((x,y,x+1,y+1),fill=(150,220,220,45))
 random.seed(52)
 if kind in ['bronopol','og']:
  cx,cy=w*.55,h*.49;r=h*.25
  pts=[(cx+math.cos(i*math.pi/3)*r,cy+math.sin(i*math.pi/3)*r) for i in range(6)]
  for i in range(6):
   a,b=pts[i],pts[(i+1)%6];d.line([a,b],fill=(109,216,204,200),width=5)
   o=(cx+(a[0]-cx)*1.8,cy+(a[1]-cy)*1.8);d.line([a,o],fill=(109,216,204,100),width=3)
   for at,rad in [(a,18),(o,10)]:d.ellipse((at[0]-rad,at[1]-rad,at[0]+rad,at[1]+rad),fill=(92,201,186,255),outline=(189,246,235,255),width=2)
 elif kind=='microbiology':
  for i in range(28):
   x,y=random.randrange(30,w-30),random.randrange(20,h-20);r=random.randrange(10,34)
   d.ellipse((x-r-8,y-r-8,x+r+8,y+r+8),fill=(89,204,180,16))
   d.ellipse((x-r,y-r,x+r,y+r),fill=(83,180,157,70),outline=(131,223,203,180),width=2)
   for j in range(5):
    xx=x+random.randrange(-r//2,r//2);yy=y+random.randrange(-r//2,r//2);d.ellipse((xx-2,yy-2,xx+2,yy+2),fill=(155,229,201,200))
 else:
  for i in range(15):
   pts=[(x,int(h*.3+i*20+math.sin(x/80+i*.2)*28)) for x in range(-20,w+20,4)]
   d.line(pts,fill=(100,216,214,max(30,190-i*10)),width=2)
 if kind=='og':
  f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',44)
  d.rectangle((50,40,270,48),fill=(116,220,204,255));d.text((50,70),'FARASABZ',font=f,fill='white')
  f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',19)
  d.text((50,h-70),'BIOCIDES / PRESERVATIVES / TECHNICAL SOLUTIONS',font=f,fill=(190,223,219,255))
 im.save(p/(kind+'.webp'),'WEBP',quality=85)
 if kind!='og':im.resize((400,240)).save(p/(kind+'-400.webp'),'WEBP',quality=82)
