#!/bin/bash
# tira.sh t0 t1 passo(quadros) -> saida/tira$VIDEO.jpg com os quadros do render em blocos
for i in $(seq $1 $(($2-1))); do echo "file '$PWD/quadros/${VIDEO:+${VIDEO}_}mudo/p_$(printf %05d $((i*60))).mp4'"; done > saida/l0$VIDEO.txt
ffmpeg -v error -y -f concat -safe 0 -i saida/l0$VIDEO.txt -vf "select='not(mod(n,$3))',crop=1080:1560:0:0,scale=170:-1,tile=${COL:-12}x${LIN:-6}" -vsync 0 -frames:v 1 saida/tira$VIDEO.jpg
