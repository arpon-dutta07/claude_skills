from PIL import Image
import glob
fs=sorted(glob.glob('stills/*.jpeg')+glob.glob('stills/*.jpg'))
print(len(fs))
for k,part in enumerate([fs[:10],fs[10:]]):
    W,H=300,533
    s=Image.new('RGB',(W*5,H*2),(30,30,30))
    for i,f in enumerate(part):
        s.paste(Image.open(f).resize((W-4,H-4)),((i%5)*W+2,(i//5)*H+2))
    s.save(f'sheet{k}.jpg',quality=90)
