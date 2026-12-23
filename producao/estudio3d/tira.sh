#!/bin/bash
# tira.sh t0 t1 passo(quadros) -> saida/tira.jpg com os quadros do render em blocos
for i in $(seq $1 $(($2-1))); do printf "file '%s/quadros/mudo/p_%05d.mp4'\n" $PWD $((i*60)); done > saida/l0.txt
ffmpeg -v error -y -f concat -safe 0 -i saida/l0.txt -vf "select='not(mod(n,$3))',crop=1080:1560:0:0,scale=170:-1,tile=${COL:-12}x${LIN:-6}" -vsync 0 -frames:v 1 saida/tira.jpg
