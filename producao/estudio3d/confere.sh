#!/bin/bash
# confere.sh video.mp4 -> formato, volume/pico e quadros parados (congelados por 3 quadros ou mais)
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size -of default=nk=1:nw=1 "$1" | tr '\n' ' '; echo
ffmpeg -hide_banner -nostats -i "$1" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):" 
echo "congelados:"; ffmpeg -hide_banner -nostats -i "$1" -an -vf "scale=270:-1,freezedetect=n=0.00001:d=0.05" -f null - 2>&1 | grep -c freeze_start
