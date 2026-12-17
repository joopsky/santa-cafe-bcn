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
im.save('print/marker.png',dpi=(406.4,406.4))
c=Canvas('print/A4.pdf',pagesize=(210*mm,297*mm))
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
 for j,row in enumerate(data):
  for i,b in enumerate(row):
   if b:rect(x+i*a,y+(n-j-1)*a,a+.06,a+.06,'#000000')
def star(x,y,r):
 fill(gold);p=c.beginPath();p.moveTo(x,y+r)
 for u,v in [(.2,.2),(1,0),(.2,-.2),(0,-1),(-.2,-.2),(-1,0),(-.2,.2)]:p.lineTo(x+r*u,y+r*v)
 p.close();c.drawPath(p,fill=1,stroke=0)

def center(s,x,y,size,color=cream,font='Helvetica-Bold'):
 fill(color);c.setFont(font,size);c.drawCentredString(x,y,s)
rect(0,0,210,297,green)
center('¡Papá Noel está aquí!',105,280,12,cream,'Times-Bold')
center('El Pare Noel és aquí!',105,268,11,gold,'Times-Bold')
for x,y,r in [(25,278,6),(15,268,2),(36,270,3),(185,278,6),(195,268,2),(174,270,3),(15,175,5),(21,161,2),(195,175,5),(189,161,2)]:star(x,y,r)
rect(30,107,150,155,'#ffffff',5)
matrix(q.get_matrix(),33,106,144)
rect(30,250,150,14,red,4)
center('1   ESCANEA AQUÍ   /   ESCANEJA AQUÍ',105,255,6.1)
center('Escanea el código QR y hazte una foto con Papá Noel.',105,101,4.7,cream)
center('Escaneja el codi QR i fes-te una foto amb el Pare Noel.',105,95,4.7,gold,'Helvetica')
rect(5,3,200,89,cream,5)
matrix(m,55,-2,100)
for x,title,lines in [(30,'Después',['Abre la cámara','en la web y','enfoca este','cuadrado.']),(180,'Després',['Obre la càmera','al web i','enquadra aquest','quadrat.'])]:
 fill(red);c.circle(x,78,7,fill=1,stroke=0)
 center('2',x,75.5,7)
 center(title,x,62,7,green,'Times-Bold')
 for j,l in enumerate(lines):center(l,x,52-j*6,4.5,green,'Helvetica')
 c.saveState();c.translate(x,21);c.scale(1 if x<105 else -1,1)
 c.setStrokeColor(HexColor(red));c.setLineWidth(1.3);c.line(-7,0,7,0);c.line(3,4,7,0);c.line(3,-4,7,0);c.restoreState()
c.save()
doc=pymupdf.open('print/A4.pdf')
doc[0].get_pixmap(dpi=300).save('print/A4.png')
doc[0].get_pixmap(dpi=72).save('../sign.png')
for name in ['QR','A4']:
 a=cv2.imread('print/'+name+'.png')
 assert cv2.QRCodeDetector().detectAndDecode(a)[0]==url,name
 print(name,url)


