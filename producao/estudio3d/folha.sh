#!/bin/bash
# [VIDEO=x] folha.sh nome t1,t2,... [n] -> monta os quadros pedidos numa folha só para conferência
D=saida/${VIDEO:+$VIDEO/}; mkdir -p $D; rm -f ${D}f_*.jpg; node render.mjs still $2 ${3:-3} | grep -v "^ok"; n=$(ls ${D}f_*.jpg | wc -l); c=${COL:-6}; l=$(( (n+c-1)/c ))
ffmpeg -v error -y -pattern_type glob -i "${D}f_*.jpg" -vf "scale=${LARG:-300}:-1,tile=${c}x${l}" -frames:v 1 -update 1 $D$1.jpg
