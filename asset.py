from PIL import Image
import sys
a=Image.open(sys.argv[1])
assert a.mode=='RGBA' and a.getextrema()[3]==(0,255)
a=a.crop((170,0,944,1446))
a.paste((0,0,0,0),mask=a.getchannel('A').point(lambda x:255 if x<5 else 0))
a.save('src/santa.png',optimize=True)
