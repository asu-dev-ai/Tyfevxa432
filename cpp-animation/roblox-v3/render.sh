#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
g++ -O3 -std=c++17 -o render main.cpp
./render 0 3600 | ffmpeg -y -v error -f image2pipe -framerate 30 -i - -i mix.mp3 \
 -vf "ass=captions.ass" -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium \
 -c:a aac -b:a 192k -shortest -movflags +faststart out/Roblox_Aura_Story_2min_V3.mp4
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 out/Roblox_Aura_Story_2min_V3.mp4
