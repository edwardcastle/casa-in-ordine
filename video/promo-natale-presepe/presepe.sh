#!/bin/sh
# Cuts the nativity footage to the music: sh presepe.sh CLIP.mp4
# CLIP is the 39 s phone pan (not kept in the repository). Its sound is not used.
# Each shot is steadied, cleaned, enlarged and warmed; the turquoise wall is calmed.
set -e
cd "$(dirname "$0")"; IN="$1"; T=$(mktemp -d)
shot() { # name, start, length in the clip, length on screen
  ffmpeg -v error -y -ss "$2" -t "$3" -i "$IN" -an -vf "fps=30,hqdn3d=2:1.5:4:4,vidstabdetect=shakiness=6:accuracy=12:result=$T/$1.trf" -f null -
  ffmpeg -v error -y -ss "$2" -t "$3" -i "$IN" -an -vf "fps=30,hqdn3d=2:1.5:4:4,vidstabtransform=input=$T/$1.trf:smoothing=18:optzoom=1:interpol=bicubic,setpts=PTS*$4/$3,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1:scd=none,tpad=stop_mode=clone:stop_duration=1,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,huesaturation=saturation=-0.55:intensity=-0.25:colors=c:strength=2,colorbalance=rm=0.05:bm=-0.05:rh=0.03:bh=-0.04,eq=contrast=1.05:gamma=1.04,unsharp=7:7:0.7,setsar=1,trim=duration=$4,setpts=PTS-STARTPTS" -c:v libx264 -crf 14 -pix_fmt yuv420p "$T/$1.mp4"
}
shot a 0.3 4.7 5.15 & shot b 5.2 3.0 3.6333 & shot c 27.9 3.3 3.6333 & shot d 17.0 3.5 7.65 & wait
ffmpeg -v error -y -i $T/a.mp4 -i $T/b.mp4 -i $T/c.mp4 -i $T/d.mp4 -filter_complex "[0][1]xfade=duration=0.3:offset=4.85[x];[x][2]xfade=duration=0.3:offset=8.1833[y];[y][3]xfade=duration=0.3:offset=11.5167,format=yuv420p" -r 30 -c:v libx264 -crf 23 -g 30 -movflags +faststart assets/presepe.mp4
rm -r "$T"
