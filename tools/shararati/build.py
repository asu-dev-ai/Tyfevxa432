#!/usr/bin/env python3
"""Shararati v2: clean bg remove + action-synced icons/effects + SFX. No text banners."""
import math, os, random, struct, subprocess, sys, time, wave
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove

W,H,FPS=720,1280,30
SRC="shararati/input.mp4"; OUTDIR="out"
OUT=os.path.join(OUTDIR,"Shararati_Item_Action_SFX_Test_v2.mp4")
random.seed(11)
# Action timings from frame+audio analysis (10fps contact sheet + RMS peaks)
EV=dict(pop=0.12, smile=1.28, shout=1.70, arms=2.16, laugh=2.44, idea=2.66,
        load=3.20, aim=3.46, shots=[3.86,4.16,4.76,5.14,5.56], finale=5.82)

def clamp(x,a=0,b=1): return min(max(x,a),b)
def ease_back(x):
    x=clamp(x); c=1.9; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def ease_out(x): x=clamp(x); return 1-(1-x)**3

# ---------- clean playful background ----------
def background(t):
    top=np.array([168,224,255],float); bot=np.array([255,236,196],float)
    # gentle hue drift
    top=np.clip(top+np.array([18*math.sin(t*.7),0,10*math.cos(t*.5)]),0,255)
    arr=np.zeros((H,W,3),np.uint8)
    for c in range(3): arr[:,:,c]=np.linspace(top[c],bot[c],H)[:,None]
    img=Image.fromarray(arr).convert("RGBA"); d=ImageDraw.Draw(img,"RGBA")
    # soft sun glow top-right, slow pulse
    r=210+14*math.sin(t*1.6)
    glow=Image.new("RGBA",(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
    gd.ellipse([W-120-r,-160-r,W-120+r,-160+r],fill=(255,214,90,120))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(70)))
    d=ImageDraw.Draw(img,"RGBA")
    # sparse drifting dots (clean, not clutter)
    for i in range(26):
        x=(i*137)%W+16*math.sin(t*.8+i); y=(i*211-int(t*22))%(H-180)
        rr=4+(i%3)*2; d.ellipse([x-rr,y-rr,x+rr,y+rr],fill=(255,255,255,90))
    # rolling hills / ground
    d.ellipse([-260,H-300,W*0.62,H+160],fill=(126,214,150,255))
    d.ellipse([W*0.38,H-260,W+280,H+180],fill=(96,196,128,255))
    ov=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(ov).ellipse([W*0.18,H-148,W*0.82,H-66],fill=(20,80,40,70)); img.alpha_composite(ov.filter(ImageFilter.GaussianBlur(10)))
    return img

def star(d,cx,cy,r,col,rot=0):
    pts=[]
    for k in range(10):
        a=rot+k*math.pi/5-math.pi/2; rad=r if k%2==0 else r*.45
        pts.append((cx+rad*math.cos(a),cy+rad*math.sin(a)))
    d.polygon(pts,fill=col)

def sparkles(d,cx,cy,t,t0,n=8,rad=90,col=(255,214,64)):
    q=(t-t0)/0.65
    if not 0<=q<=1: return
    for k in range(n):
        a=k*2*math.pi/n+q*.7; dist=18+ease_out(q)*rad
        x,y=cx+dist*math.cos(a),cy+dist*math.sin(a)
        star(d,x,y,16*(1-q)+5,col+(int(255*(1-q)),),a)

def bulb(d,cx,cy,s,t,t0):
    q=ease_back((t-t0)/0.38)
    if q<=0: return
    wob=math.sin((t-t0)*9)*4*max(0,1-(t-t0))
    cx+=wob; r=52*s*q
    # glow + rays
    for k in range(8):
        a=k*math.pi/4+t*.8; r1,r2=r*1.25,r*1.62
        d.line([cx+r1*math.cos(a),cy+r1*math.sin(a),cx+r2*math.cos(a),cy+r2*math.sin(a)],
               fill=(255,190,40,235),width=max(3,int(8*s*q)))
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(255,224,84,255),outline=(214,140,0,255),width=max(3,int(6*s*q)))
    # filament
    d.arc([cx-r*.42,cy-r*.35,cx,cy+r*.35],90,270,fill=(214,120,0,255),width=max(2,int(5*s*q)))
    d.arc([cx,cy-r*.35,cx+r*.42,cy+r*.35],270,90,fill=(214,120,0,255),width=max(2,int(5*s*q)))
    # screw base
    bw,bh=r*.62,r*.52
    d.rounded_rectangle([cx-bw/2,cy+r*.82,cx+bw/2,cy+r*.82+bh],radius=8,fill=(150,160,175,255),outline=(90,100,115,255),width=3)
    for i in range(3):
        y=cy+r*.82+bh*(.25+.25*i); d.line([cx-bw/2+4,y,cx+bw/2-4,y],fill=(90,100,115,255),width=3)

def exclaim(d,cx,cy,s,t,t0):
    q=ease_back((t-t0)/0.32)
    if q<=0 or t>t0+0.55: return
    fade=int(255*clamp((t0+0.55-t)/0.18)); r=58*s*q
    pts=[]
    for k in range(16):
        a=k*math.pi/8; rad=r if k%2==0 else r*.72
        pts.append((cx+rad*math.cos(a),cy+rad*math.sin(a)))
    d.polygon(pts,fill=(255,92,92,fade),outline=(255,255,255,fade))
    d.rounded_rectangle([cx-9*s*q,cy-34*s*q,cx+9*s*q,cy+14*s*q],radius=8,fill=(255,255,255,fade))
    d.ellipse([cx-10*s*q,cy+22*s*q,cx+10*s*q,cy+42*s*q],fill=(255,255,255,fade))

def laugh_face(d,cx,cy,s,t,t0):
    q=ease_back((t-t0)/0.35)
    if q<=0 or t>t0+0.45: return
    fade=int(255*clamp((t0+0.45-t)/0.15)); r=54*s*q
    bob=math.sin((t-t0)*14)*5; cy+=bob
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(255,214,64,fade),outline=(214,140,0,fade),width=5)
    # happy closed eyes
    for sx in (-1,1):
        ex=cx+sx*r*.38; d.arc([ex-r*.22,cy-r*.38,ex+r*.22,cy+r*.02],180,360,fill=(90,60,0,fade),width=6)
    # open laughing mouth
    d.pieslice([cx-r*.48,cy-r*.08,cx+r*.48,cy+r*.78],0,180,fill=(140,50,30,fade))
    d.pieslice([cx-r*.30,cy+r*.28,cx+r*.30,cy+r*.72],0,180,fill=(255,120,140,fade))
    for sx in (-1,1): d.ellipse([cx+sx*r*.62-13,cy+r*.08-9,cx+sx*r*.62+13,cy+r*.08+9],fill=(255,150,130,170))

def confetti_burst(d,t,t0,origins):
    q=(t-t0)/0.95
    if not 0<=q<=1: return
    cols=[(255,92,140),(64,196,255),(255,214,64),(105,240,174),(168,120,255)]
    for oi,(ox,oy) in enumerate(origins):
        for k in range(16):
            rnd=random.Random(oi*100+k); a=rnd.uniform(-2.6,-0.5); v=rnd.uniform(190,390)
            x=ox+math.cos(a)*v*q; y=oy+math.sin(a)*v*q+330*q*q
            s=rnd.uniform(7,14)*(1-q*.4); col=cols[k%5]+(int(255*(1-q)),)
            if k%3==0: d.ellipse([x-s/2,y-s/2,x+s/2,y+s/2],fill=col)
            else:
                rot=t*7+k; pts=[(x+s/2*math.cos(rot+b),y+s/4*math.sin(rot+b)) for b in (0,1.57,3.14,4.71)]
                d.polygon(pts,fill=col)

def target(d,cx,cy,t):
    t0,t1=EV['aim'],EV['shots'][0]+0.08
    if not t0<=t<=t1: return
    q=ease_out((t-t0)/0.28); r=118-52*q+5*math.sin(t*18)*q
    col=(255,70,70,235)
    d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=col,width=6)
    d.ellipse([cx-r*.55,cy-r*.55,cx+r*.55,cy+r*.55],outline=col,width=4)
    for a in (0,math.pi/2,math.pi,3*math.pi/2):
        d.line([cx+(r-18)*math.cos(a),cy+(r-18)*math.sin(a),cx+(r+22)*math.cos(a),cy+(r+22)*math.sin(a)],fill=col,width=7)
    d.ellipse([cx-7,cy-7,cx+7,cy+7],fill=col)

def shot_fx(d,cx,cy,t,t0,idx):
    q=(t-t0)/0.42
    if not 0<=q<=1: return
    # muzzle flash starburst at fingers
    fr=(95-55*q)
    star(d,cx,cy,fr,(255,240,150,int(255*(1-q))),t*9)
    star(d,cx,cy,fr*.58,(255,150,40,int(255*(1-q))),-t*7)
    # expanding rings toward camera
    for j in range(3):
        qq=clamp(q*1.25-j*.16); r=24+ease_out(qq)*300
        a=int(210*(1-qq))
        if a>0: d.ellipse([cx-r,cy-r*.82,cx+r,cy+r*.82],outline=(255,170,60,a),width=max(2,int(9*(1-qq)+2)))
    # fire + water droplets flying outward
    for k in range(22):
        rnd=random.Random(idx*200+k); a=rnd.uniform(0,6.283); v=rnd.uniform(180,470)
        x=cx+math.cos(a)*v*ease_out(q); y=cy+math.sin(a)*v*ease_out(q)*.82+90*q*q
        s=rnd.uniform(5,15)*(1-q*.5)
        col=(255,140,40) if k%2==0 else (70,190,255)
        d.ellipse([x-s,y-s*.7,x+s,y+s*.7],fill=col+(int(240*(1-q)),))

def heart(d,cx,cy,s,col):
    d.ellipse([cx-s,cy-s*.7,cx,cy+s*.3],fill=col); d.ellipse([cx,cy-s*.7,cx+s,cy+s*.3],fill=col)
    d.polygon([(cx-s*.92,cy),(cx+s*.92,cy),(cx,cy+s*1.15)],fill=col)

def fx(t,head,hands):
    layer=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(layer,"RGBA")
    hx,hy=head; gx,gy=hands
    sparkles(d,hx,hy-90,t,EV['pop'],n=10,rad=190)
    if EV['smile']<=t<EV['smile']+0.7:  # smile stars by cheeks
        sparkles(d,hx-120,hy+55,t,EV['smile'],n=5,rad=55)
        sparkles(d,hx+120,hy+55,t,EV['smile']+0.08,n=5,rad=55,col=(255,130,180))
    exclaim(d,hx+150,hy-95,1.0,t,EV['shout'])
    confetti_burst(d,t,EV['arms'],[(120,640),(600,640)])
    sparkles(d,hx,hy-70,t,EV['arms'],n=9,rad=165,col=(105,240,174))
    laugh_face(d,hx-158,hy-80,1.0,t,EV['laugh'])
    if EV['idea']<=t<EV['idea']+0.55: bulb(d,hx+118,hy-168,1.0,t,EV['idea'])
    if EV['load']<=t<EV['aim']+0.1:  # charging glow at hands
        q=clamp((t-EV['load'])/0.3); r=26+30*q+6*math.sin(t*30)
        d.ellipse([gx-r,gy-r,gx+r,gy+r],fill=(255,214,64,110),outline=(255,160,40,230),width=5)
        sparkles(d,gx,gy,t,EV['load'],n=8,rad=80)
    target(d,gx,gy,t)
    for i,s in enumerate(EV['shots']): shot_fx(d,gx,gy,t,s,i)
    if t>=EV['finale']:  # gentle hearts finale
        q=clamp((t-EV['finale'])/0.28)
        for k,(x,y) in enumerate([(110,300),(610,270),(150,520),(575,540)]):
            heart(d,x,y-30*q,20*q,(255,92,140,235)); star(d,x+34,y-38,13*q,(255,214,64,235),t*3+k)
    return layer

# ---------- SFX synthesis (distinct per action) ----------
SR=48000
def tone(dur,f0,f1,amp=.5,kind='sine',decay=6):
    n=int(dur*SR); tt=np.arange(n)/SR; f=np.linspace(f0,f1,n)
    ph=2*np.pi*np.cumsum(f)/SR; env=np.exp(-decay*tt)*np.minimum(1,tt*90)
    y=np.sin(ph)
    if kind=='tri': y=2/np.pi*np.arcsin(np.sin(ph))
    return (amp*env*y).astype(np.float32)
def noise(dur,amp=.4,decay=9,lp=0.25):
    n=int(dur*SR); tt=np.arange(n)/SR; y=np.random.RandomState(3).randn(n)
    out=np.zeros(n); a=lp
    for i in range(n): out[i]=out[i-1]+a*(y[i]-out[i-1]) if i else y[i]
    return (amp*np.exp(-decay*tt)*np.minimum(1,tt*120)*out).astype(np.float32)
def add(a,b):
    n=max(len(a),len(b)); out=np.zeros(n,np.float32); out[:len(a)]+=a; out[:len(b)]+=b; return out
def mix_into(buf,t0,sig):
    i=int(t0*SR); j=min(len(buf),i+len(sig)); buf[i:j]+=sig[:j-i]
def build_sfx(path,dur=6.2):
    buf=np.zeros(int(dur*SR),np.float32)
    mix_into(buf,EV['pop'],tone(.22,420,880,.34,'tri',7))                      # pop-in
    mix_into(buf,EV['smile'],add(tone(.30,880,1320,.26,'sine',6),tone(.30,1320,1760,.14,'sine',6)))
    mix_into(buf,EV['shout'],tone(.34,300,720,.36,'tri',5))                    # comic shout boing-up
    mix_into(buf,EV['arms'],add(tone(.5,520,1560,.30,'tri',3.5),noise(.4,.16,6,.5)))# arms confetti rise
    mix_into(buf,EV['laugh'],tone(.42,700,420,.30,'tri',4))                    # laugh boing down
    ding=add(add(tone(.85,1568,1568,.42,'sine',4.5),tone(.85,3136,3136,.16,'sine',6)),tone(.85,4704,4704,.06,'sine',8))
    mix_into(buf,EV['idea'],ding)                                              # idea ding
    mix_into(buf,EV['load'],noise(.09,.5,26,.9)); mix_into(buf,EV['load']+.13,noise(.09,.55,26,.9))  # cock click-click
    mix_into(buf,EV['aim'],tone(.14,1175,1175,.30,'sine',10)); mix_into(buf,EV['aim']+.17,tone(.18,1760,1760,.32,'sine',9))  # target lock beeps
    for i,s in enumerate(EV['shots']):                                          # pew + splash, pitch varies
        base=1500-i*110
        mix_into(buf,s,add(tone(.30,base,320,.46,'tri',8),noise(.22,.30,11,.65)))
        mix_into(buf,s+.05,noise(.34,.20,7,.16))                               # water splash tail
    mix_into(buf,EV['finale'],add(add(tone(.6,1047,1047,.26,'sine',4),tone(.6,1319,1319,.20,'sine',4)),tone(.6,1568,1568,.16,'sine',4)))
    buf=np.clip(buf,-.92,.92)
    with wave.open(path,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((buf*32767).astype(np.int16).tobytes())
    print("sfx peak",float(np.max(np.abs(buf))),flush=True)

def main():
    os.makedirs(OUTDIR,exist_ok=True); t0=time.time()
    build_sfx(os.path.join(OUTDIR,"sfx.wav"))
    try: session=new_session("u2net_human_seg"); print("human_seg ready",flush=True)
    except Exception as e:
        print("isnet fail, human_seg",e,flush=True); session=new_session("u2net_human_seg")
    cap=cv2.VideoCapture(SRC); n=int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); print("frames",n,flush=True)
    ff=subprocess.Popen(["ffmpeg","-y","-v","error","-f","rawvideo","-pix_fmt","rgb24",
        "-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i",SRC,"-i",os.path.join(OUTDIR,"sfx.wav"),
        "-filter_complex","[1:a]volume=1.0[orig];[2:a]volume=0.85[sfx];[orig][sfx]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.95[a]",
        "-map","0:v","-map","[a]","-c:v","libx264","-preset","medium","-crf","18",
        "-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",OUT],
        stdin=subprocess.PIPE)
    prev=None; idx=0; cov=[]
    qc={0.3:"qc_pop.jpg",1.4:"qc_smile.jpg",1.82:"qc_shout.jpg",2.3:"qc_arms.jpg",2.58:"qc_laugh.jpg",
        2.85:"qc_idea.jpg",3.32:"qc_load.jpg",3.62:"qc_aim.jpg",3.95:"qc_shot1.jpg",4.85:"qc_shot3.jpg",5.95:"qc_finale.jpg"}
    while True:
        ok,frame=cap.read()
        if not ok: break
        t=idx/FPS; rgb=cv2.cvtColor(frame,cv2.COLOR_BGR2RGB)
        cut=remove(Image.fromarray(rgb),session=session)
        alpha=np.array(cut)[:,:,3]
        mask=cv2.erode((alpha>110).astype(np.uint8),np.ones((9,9),np.uint8),iterations=1)
        num,labels,stats,cents=cv2.connectedComponentsWithStats(mask,8)
        if num>1:  # main child = largest; drops second child fully
            big=1+int(np.argmax(stats[1:,cv2.CC_STAT_AREA]))
            keep=cv2.dilate((labels==big).astype(np.uint8),np.ones((11,11),np.uint8),iterations=1)
            alpha=np.where(keep>0,alpha,0).astype(np.uint8)
        # fill holes, clean edge: close, slight erode to kill halo, feather
        m=(alpha>110).astype(np.uint8)*255
        cnts,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        filled=np.zeros_like(m); cv2.drawContours(filled,cnts,-1,255,-1)
        alpha=np.minimum(np.maximum(alpha,filled*0),255)  # keep soft alpha inside contour
        alpha=np.where(filled>0,alpha,0).astype(np.uint8)
        alpha[:305,:255]=0  # second child head zone behind left shoulder (input coords)
        alpha=cv2.morphologyEx(alpha,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
        alpha=cv2.erode(alpha,np.ones((3,3),np.uint8),iterations=1)
        alpha=cv2.GaussianBlur(alpha,(0,0),1.0)
        if prev is not None: alpha=(0.75*alpha+0.25*prev).astype(np.uint8)
        prev=alpha; cov.append(float((alpha>128).mean()))
        child=Image.fromarray(np.dstack([rgb,alpha]),"RGBA")
        p=ease_back(t/0.45) if t<0.45 else 1.0
        scale=0.70+0.18*p  # final 0.88
        # tiny recoil shake on shots
        shake=0
        for s in EV['shots']:
            if 0<=t-s<0.16: shake=int(4*math.sin((t-s)*90))
        nw,nh=int(W*scale),int(H*scale); x0=(W-nw)//2+shake; y0=H-nh
        scaled=child.resize((nw,nh),Image.LANCZOS)
        comp=background(t)
        sil=Image.fromarray((np.array(scaled)[:,:,3]*0.40).astype(np.uint8))
        black=Image.new("RGBA",(nw,nh),(30,60,40,255)); black.putalpha(sil)
        comp.alpha_composite(black.filter(ImageFilter.GaussianBlur(13)),(x0+14,y0+12))
        comp.alpha_composite(scaled,(x0,y0))
        # anchor points in output coords (input 720x1280: head ~(360,150), hands ~(360,440))
        head=(x0+360*scale,y0+150*scale); hands=(x0+360*scale,y0+440*scale)
        comp.alpha_composite(fx(t,head,hands))
        out=comp.convert("RGB"); ff.stdin.write(np.array(out).tobytes())
        for ts,name in qc.items():
            if idx==int(ts*FPS): out.save(os.path.join(OUTDIR,name),quality=90)
        idx+=1
        if idx%30==0: print(idx,"/",n,round(time.time()-t0,1),"s",flush=True)
    cap.release(); ff.stdin.close(); rc=ff.wait()
    print("ffmpeg rc",rc,"frames",idx,"cov avg",round(float(np.mean(cov)),3),
          "min",round(float(np.min(cov)),3),"max",round(float(np.max(cov)),3),
          "total",round(time.time()-t0,1),flush=True)
    if rc!=0 or idx==0: sys.exit(1)

if __name__=="__main__": main()
