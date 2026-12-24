#!/bin/sh
# One command from source to film. Needs Node 22+, ffmpeg, and a clone of
# https://github.com/lemomo-ai/lemo-opuscar prepared once with:
#   sh plugin/skills/lemo-opuscar/scripts/setup.sh deps music
# Usage: LIB=/path/to/lemo-opuscar sh build.sh   (sound is reused if LIB is unset)
set -e
cd "$(dirname "$0")"
if [ -n "$LIB" ]; then
  node events.mjs
  "$LIB/.venv/bin/python" mix.py
  # Two-pass loudness to -14 LUFS, the level the social platforms play at.
  M=$(ffmpeg -hide_banner -i audio/raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  v() { echo "$M" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
  ffmpeg -v error -y -i audio/raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true" -ar 48000 -b:a 256k audio/colonna-sonora.m4a
  rm audio/raw.wav
fi
export HYPERFRAMES_NO_TELEMETRY=1
npx --yes hyperframes@0.10.66 render --fps 30 --crf 18 --output master.mp4 .
ffmpeg -v error -y -i master.mp4 -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -c:a copy -movflags +faststart casa-in-ordine-natale-presepe-9x16.mp4
