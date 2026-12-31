#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p frames out
g++ -O2 -std=c++17 -o demo src/main.cpp
./demo frames
./demo --audio out/audio.wav
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
DT="drawtext=fontfile=$FONT:fontsize=44:fontcolor=white:borderw=3:bordercolor=black:x=(w-text_w)/2:y=h-190"
ffmpeg -y -framerate 30 -i frames/frame_%04d.ppm -i out/audio.wav \
 -vf "$DT:text='The alley was empty.':enable='between(t,0.4,3.4)',$DT:text='Then the well knocked.':enable='between(t,3.6,6.4)',$DT:fontcolor=yellow:text='KNOCK. KNOCK. KNOCK.':enable='between(t,6.6,9.8)',$DT:text='Something was rising.':enable='between(t,10.0,12.6)',$DT:fontcolor=red:text='It knocked back.':enable='between(t,12.8,13.9)'" \
 -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium -c:a aac -b:a 160k -shortest out/demo.mp4
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 out/demo.mp4
