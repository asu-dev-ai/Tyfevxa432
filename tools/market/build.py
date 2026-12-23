import math,os,subprocess,wave,struct
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from ai_edge_litert.interpreter import Interpreter
W,H,FPS=720,1280,30
os.makedirs("out",exist_ok=True)
bg=Image.open("tools/market/bg.webp").convert("RGB")
# cover crop base larger for pan
scale=max(W/bg.width,H/bg.height)*1.12
bg=bg.resize((int(bg.width*scale),int(bg.height*scale)),Image.LANCZOS)
cap=cv2.VideoCapture("tools/market/input.mp4")
n=int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); dur=n/FPS
it=Interpreter(model_path="/home/hatch/workspace/market_motion/selfie.tflite"); it.allocate_tensors(); inp=it.get_input_details()[0]["index"]; outp=it.get_output_details()[0]["index"]
proc=subprocess.Popen(["ffmpeg","-y","-v","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-an","-c:v","libx264","-crf","19","-preset","medium","-pix_fmt","yuv420p","out/video_only.mp4"],stdin=subprocess.PIPE)
def clamp(x,a=0,b=1): return min(max(x,a),b)
def ease(x): x=clamp(x); return 1-(1-x)**3
for i in range(n):
    ok,fr=cap.read()
    if not ok: break
    t=i/FPS
    # market bg slow pan+zoom feel
    maxx=bg.width-W; maxy=bg.height-H
    x=int(maxx*(0.5+0.5*math.sin(t*0.25))); y=int(maxy*0.35)
    frame=bg.crop((x,y,x+W,y+H)).convert("RGBA")
    # slight warm light pulse
    ov=Image.new("RGBA",(W,H),(255,190,90,int(18+10*math.sin(t*2))))
    frame.alpha_composite(ov)
    # subject
    rgb=cv2.cvtColor(fr,cv2.COLOR_BGR2RGB)
    small=cv2.resize(rgb,(256,256)).astype(np.float32)/255.0
    it.set_tensor(inp,small[None]); it.invoke()
    prob=it.get_tensor(outp)[0,:,:,0]
    alpha=cv2.resize(prob,(W,H))
    alpha=np.clip((alpha-0.35)/0.3,0,1)
    alpha=(alpha*255).astype(np.uint8)
    alpha=cv2.GaussianBlur(alpha,(7,7),0)
    cut=Image.fromarray(np.dstack([rgb,alpha]),"RGBA")
    # scale subject slightly bigger, anchor bottom
    sw,sh=int(W*1.05),int(H*1.05)
    cut=cut.resize((sw,sh),Image.LANCZOS)
    # entrance pop first 0.5s
    pop=0.92+0.08*ease(t/0.5)
    if pop<1:
        cut=cut.resize((int(sw*pop),int(sh*pop)),Image.LANCZOS)
    frame.alpha_composite(cut,((W-cut.width)//2,H-cut.height+40))
    d=ImageDraw.Draw(frame,"RGBA")
    # floating sparkles / bokeh market lights
    for k in range(28):
        sx=(k*173+int(t*30*(1+k%3)))%W; sy=(k*211-int(t*18))%H
        r=3+(k%4)*2
        d.ellipse([sx-r,sy-r,sx+r,sy+r],fill=(255,220,120,110))
    # timed icon pops: bulb, star burst, heart-ish circle, check
    events=[(0.6,"bulb"),(4.5,"star"),(8.5,"bulb"),(12.5,"star"),(16.0,"burst")]
    for t0,kind in events:
        q=(t-t0)/0.8
        if 0<=q<=1:
            cx,cy=110 if kind!="star" else W-110,300
            r=int(20+55*ease(q)); a=int(255*(1-q))
            if kind=="bulb":
                d.ellipse([cx-r//2,cy-r//2,cx+r//2,cy+r//2],fill=(255,224,84,a),outline=(214,140,0,a),width=4)
            else:
                for k in range(10):
                    ang=k*math.pi/5+q; rad=r if k%2==0 else r*0.45
                    pass
                pts=[]
                for k in range(10):
                    ang=k*math.pi/5-math.pi/2+q; rad=r if k%2==0 else r*0.45
                    pts.append((cx+rad*math.cos(ang),cy+rad*math.sin(ang)))
                d.polygon(pts,fill=(255,214,64,a),outline=(255,255,255,a))
    proc.stdin.write(np.array(frame.convert("RGB")).tobytes())
    if i%150==0: print(i,n,flush=True)
proc.stdin.close(); proc.wait(); cap.release()
# SFX track: pops/chimes at events + whoosh start
sr=48000; total=int(dur*sr); audio=np.zeros(total)
def tone(t0,f0,f1,ln,amp=0.25):
    s=int(t0*sr); m=int(ln*sr)
    tt=np.arange(m)/sr; f=np.linspace(f0,f1,m)
    ph=2*np.pi*np.cumsum(f)/sr
    env=np.exp(-tt*8)
    audio[s:s+m]+=amp*np.sin(ph)*env
tone(0.1,300,900,0.4,0.18)
for t0 in [0.6,4.5,8.5,12.5,16.0]:
    tone(t0,700,1400,0.25,0.22); tone(t0+0.08,1000,1800,0.2,0.15)
audio=np.clip(audio,-0.9,0.9)
with wave.open("out/sfx.wav","wb") as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
    wf.writeframes((audio*32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg","-y","-v","error","-i","out/video_only.mp4","-i","tools/market/input.mp4","-i","out/sfx.wav","-filter_complex","[1:a]volume=1.0[orig];[2:a]volume=0.8[sfx];[orig][sfx]amix=inputs=2:duration=first:dropout_transition=0[a]","-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","160k","-shortest","out/Market_Motion_Graphics.mp4"],check=True)
print("done",dur)
