#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
g++ -O2 -std=c++17 -o demo src/main.cpp
./demo --audio out/music_sfx.wav
python3 make_audio.py
./demo --video | ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s 720x1280 -r 30 -i - -i out/final_audio.wav \
 -vf "ass=out/captions.ass" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset medium -c:a aac -b:a 160k -t 75 -movflags +faststart out/demo.mp4
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 out/demo.mp4
