from PIL import Image,ImageFilter,ImageChops
import json,base64,io
o=json.load(open('origin.json'));W,H=2200,2000
# asal animasi = tengah skrin laptop
order=['laptop','c2','c5','c1','c3','c7','phone'];S=1000/W;out={};tot=0
comp=Image.new('RGBA',(W,H))
for n in order:
    im=Image.open(f'L_{n}.png').convert('RGBA')
    a=im.split()[3]
    if n=='laptop':
        sh=Image.new('L',(W,H),0);b=a.getbbox()
        from PIL import ImageDraw
        ImageDraw.Draw(sh).ellipse((b[0]+30,b[3]-70,b[2]-30,b[3]+34),fill=150);sh=sh.filter(ImageFilter.GaussianBlur(24))
    else:
        sh=ImageChops.offset(a,10,34).filter(ImageFilter.GaussianBlur(26)).point(lambda v:int(v*.42))
    base=Image.new('RGBA',(W,H),(16,20,8,0));base.putalpha(sh);base.alpha_composite(im);comp.alpha_composite(base)
    b=base.split()[3].point(lambda v:255 if v>3 else 0).getbbox();c=base.crop(b);c=c.resize((round(c.width*S),round(c.height*S)),Image.LANCZOS)
    f=io.BytesIO();c.save(f,'WEBP',quality=80,method=6);tot+=f.tell()
    out[n]=dict(l=b[0]/W*100,t=b[1]/H*100,w=(b[2]-b[0])/W*100,h=(b[3]-b[1])/H*100,pw=c.width,ph=c.height,d=base64.b64encode(f.getvalue()).decode());print(n,b,c.size,f.tell()//1024,'KB')
json.dump(out,open('layers.json','w'));print('total KB',tot//1024,comp.getbbox())
v=Image.new('RGBA',(W,H),'#f2f1e9');v.paste('#c3de55',(0,H//2,W,H));v.alpha_composite(comp);v.convert('RGB').resize((1100,1000)).save('v.png')
