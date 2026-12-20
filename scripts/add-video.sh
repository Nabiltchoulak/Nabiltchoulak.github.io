#!/usr/bin/env bash
# Turns a video file into one the site can play, with a poster picture.
#   scripts/add-video.sh path/to/clip.mov nexsys-dubai
# writes vid/nexsys-dubai.mp4 (H.264, at most 1280 px wide, sound kept, ready to stream)
# and vid/nexsys-dubai.jpg (a frame from one second in). Location and other metadata are removed.
set -euo pipefail
in="$1"; name="$2"
cd "$(dirname "$0")/.."
mkdir -p vid
ffmpeg -y -loglevel error -i "$in" -map_metadata -1 -map_chapters -1 \
  -vf "scale='min(1280,iw)':-2" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p \
  -c:a aac -b:a 96k -movflags +faststart "vid/$name.mp4"
ffmpeg -y -loglevel error -ss 1 -i "vid/$name.mp4" -frames:v 1 -q:v 3 "vid/$name.jpg"
ls -lh "vid/$name.mp4" "vid/$name.jpg"
