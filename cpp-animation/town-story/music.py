import numpy as np, soundfile as sf
SR=48000; d=130; t=np.arange(SR*d)/SR
out=np.zeros(len(t))
# suspense: D minor drone + slow pulse + rising strings-ish harmonics
for f,g in [(73.4,.20),(110,.12),(146.8,.10),(220,.05)]:
    out+=g*np.sin(2*np.pi*f*t)*(0.75+0.25*np.sin(2*np.pi*0.08*t))
beat=0.75
for i in range(int(d/beat)):
    s=int(i*beat*SR); n=int(0.22*SR); tt=np.arange(n)/SR
    out[s:s+n]+=0.35*np.sin(2*np.pi*55*tt)*np.exp(-tt*14)
    if i%4==2:
        out[s:s+n]+=0.10*np.sin(2*np.pi*293.7*tt)*np.exp(-tt*8)
# swell near aura moment (~55% )
env=0.7+0.6*np.exp(-((t-d*0.58)**2)/(2*12**2))
out*=env
out=np.clip(out/np.max(np.abs(out))*0.8,-1,1)
sf.write('music.wav', np.column_stack([out,out]), SR)
print('music ok')
