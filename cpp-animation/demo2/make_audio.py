import asyncio, subprocess, os, sys
import edge_tts
os.makedirs('out/vo', exist_ok=True)
lines=[]
for row in open('vo_lines.txt'):
    row=row.strip()
    if row:
        t,txt=row.split('|',1); lines.append((float(t),txt))
async def gen():
    for i,(t,txt) in enumerate(lines):
        c=edge_tts.Communicate(txt,'en-US-ChristopherNeural',rate='-8%',pitch='-12Hz')
        await c.save(f'out/vo/{i:02d}.mp3')
asyncio.run(gen())
def dur(p):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
def ts(x):
    return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
ass=["[Script Info]","ScriptType: v4.00+","PlayResX: 720","PlayResY: 1280","",
"[V4+ Styles]","Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: Cap,DejaVu Sans,46,&H0000FFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,4,2,2,40,40,70,1","",
"[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
inputs=['-i','out/music_sfx.wav']; filters=['[0:a]volume=0.55[bg]']; labels=['[bg]']
for i,(t,txt) in enumerate(lines):
    d=dur(f'out/vo/{i:02d}.mp3')
    words=txt.split(); per=int(d*100/max(len(words),1))
    kara=''.join(f'{{\\k{per}}}{w} ' for w in words).strip()
    ass.append(f"Dialogue: 0,{ts(t)},{ts(t+d)},Cap,,0,0,0,,{kara}")
    inputs+=['-i',f'out/vo/{i:02d}.mp3']
    filters.append(f'[{i+1}:a]adelay={int(t*1000)}:all=1,volume=1.35[v{i}]')
    labels.append(f'[v{i}]')
open('out/captions.ass','w').write('\n'.join(ass))
filters.append(''.join(labels)+f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95[a]')
subprocess.run(['ffmpeg','-y','-v','error']+inputs+['-filter_complex',';'.join(filters),'-map','[a]','-t','75','out/final_audio.wav'],check=True)
print('audio ok', len(lines),'vo lines')
