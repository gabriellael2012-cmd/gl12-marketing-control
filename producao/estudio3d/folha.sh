#!/bin/bash
# folha.sh nome t1,t2,...  -> monta os quadros pedidos numa folha só para conferência
rm -f saida/f_*.jpg; node render.mjs still $2 ${3:-3} | grep -v "^ok"; n=$(ls saida/f_*.jpg | wc -l); c=${COL:-6}; l=$(( (n+c-1)/c ))
ffmpeg -v error -y -pattern_type glob -i 'saida/f_*.jpg' -vf "scale=${LARG:-300}:-1,tile=${c}x${l}" -frames:v 1 -update 1 saida/$1.jpg
