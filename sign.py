from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
import pymupdf,cv2,qrcode,json,urllib.request
from PIL import Image,ImageDraw
url='https://joopsky.github.io/santa-cafe-bcn/'
assert b'santa.png' in urllib.request.urlopen(url).read()
q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q,box_size=24)
q.add_data(url);q.make()
q.make_image().save('print/QR.png')
target=json.load(open('docs/target.json'))
bits=f"{target['codeList'][0]:036b}"
m=[[0]*10 for _ in range(10)]
for i in range(8):
 for j in range(8):m[i+1][j+1]=int(i in (0,7) or j in (0,7) or bits[(i-1)*6+j-1]=='0')
im=Image.new('L',(1600,1600),255)
d=ImageDraw.Draw(im)
for y,row in enumerate(m):
 for x,v in enumerate(row):
  if v:d.rectangle([x*160,y*160,x*160+159,y*160+159],fill=0)
im.save('print/marker.png',dpi=(295.56,295.56))
c=Canvas('print/A5.pdf',pagesize=(148*mm,210*mm))
c.setTitle('Barcelona | Noel')
c.scale(mm,mm)
green='#073E34';red='#AB1A2B';cream='#FFF6E3';gold='#F4CD86'
def fill(color): c.setFillColor(HexColor(color))
def rect(x,y,w,h,color,r=0):
 fill(color);c.roundRect(x,y,w,h,r,fill=1,stroke=0)
def line(s,x,y,size,color=cream,font='Helvetica'):
 fill(color);c.setFont(font,size);c.drawString(x,y,s)
def matrix(data,x,y,w):
 n=len(data);a=w/n
 if w<100:rect(x,y,w,w,'#ffffff')
 for j,row in enumerate(data):
  for i,b in enumerate(row):
   if b:rect(x+i*a,y+(n-j-1)*a,a+.06,a+.06,'#000000')
def star(x,y,r):
 fill(gold);p=c.beginPath();p.moveTo(x,y+r)
 for u,v in [(.2,.2),(1,0),(.2,-.2),(0,-1),(-.2,-.2),(-1,0),(-.2,.2)]:p.lineTo(x+r*u,y+r*v)
 p.close();c.drawPath(p,fill=1,stroke=0)
rect(0,0,148,210,green)
rect(4,4,140,132,'#ffffff',4)
matrix(m,5.25,4.25,137.5)
# Marker quiet zone extends into the header by 7.5 mm

matrix(q.get_matrix(),98,151,44)
line('¡Papá Noel está aquí!',8,193,8.2,cream,'Times-Bold')
line('Escanea el código QR y hazte',8,185.8,4.15)
line('una foto con Papá Noel.',8,180.4,4.15)
line('El Pare Noel és aquí!',8,169,8.2,gold,'Times-Bold')
line('Escaneja el codi QR i fes-te',8,161.8,4.15)
line('una foto amb el Pare Noel.',8,156.4,4.15)
rect(7,139,134,11,red,4)
line('2    Enfoca el cuadrado negro   /   Enquadra el quadrat negre',15,142.9,3.8,cream,'Helvetica-Bold')
for x,y,r in [(90,190,4),(84,185,2),(90,163,3),(90,174,1.5),(120,201,3),(108,200,1.5),(132,200,1.5)]:star(x,y,r)
fill(red);c.circle(94,198,3.6,fill=1,stroke=0);line('1',92.9,196.6,4,cream,'Helvetica-Bold')
c.save()
doc=pymupdf.open('print/A5.pdf')
doc[0].get_pixmap(dpi=300).save('print/A5.png')
doc[0].get_pixmap(dpi=90).save('../sign.png')
for name in ['QR','A5']:
 a=cv2.imread('print/'+name+'.png')
 assert cv2.QRCodeDetector().detectAndDecode(a)[0]==url,name
 print(name,url)

