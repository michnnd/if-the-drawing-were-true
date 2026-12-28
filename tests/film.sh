#!/bin/bash
# All five scenes, two at a time, then joined.
cd "$(dirname "$0")/.."; rm -f video/parts/*.mp4
printf '%s\n' open own belong sun end | xargs -P 2 -I{} nice -n 12 node tests/film.mjs {} $1
for x in open own belong sun end; do echo "file '$PWD/video/parts/$x.mp4'"; done > video/list.txt
ffmpeg -v error -y -f concat -safe 0 -i video/list.txt -c copy -movflags +faststart video/demo.mp4; ffprobe -v error -show_entries format=duration,size -of csv=p=0 video/demo.mp4
