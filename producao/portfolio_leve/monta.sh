#!/bin/bash
# Junta a versão curta com as peças do portfólio completo e deixa as mídias mais leves. Uso: bash monta.sh pasta_de_saida
set -e; cd "$(dirname "$0")"; B=../portfolio; O=$1; mkdir -p $O/midia
cp index.html leve.css leve.js $B/{estilo.css,site.js,hero.js} $O/; cp capa.jpg $O/
cp -r $B/{demos,fontes,vendor,marca} $O/; rm -f $O/fontes/instrument.woff2 $O/marca/{g.png,surgilar-logo.png,surgilar-mark.png}
for n in puff-por-dentro puff-trend entrega-prodiet natal-surgilar-historinha ponto site-lento truques apresentacao semana-fora caso-1 caso-aberto; do
  cp $B/midia/$n.mp4 $O/midia/; echo "$n"; done | xargs -P 4 -I{} sh -c "ffmpeg -y -v error -i $B/midia/{}-previa.mp4 -t 6 -vf scale=324:576:flags=lanczos,fps=24 -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart $O/midia/{}-previa.mp4; ffmpeg -y -v error -i $B/midia/{}.webp -vf scale=480:-1:flags=lanczos -c:v libwebp -quality 74 $O/midia/{}.webp"
for s in essencial extra deluxe; do ffmpeg -y -v error -i $B/midia/site-$s.mp4 -vf scale=800:500:flags=lanczos -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart $O/midia/site-$s.mp4; ffmpeg -y -v error -i $B/midia/site-$s.webp -vf scale=900:-1 -c:v libwebp -quality 78 $O/midia/site-$s.webp; ffmpeg -y -v error -i $B/midia/site-$s-cel.webp -c:v libwebp -quality 76 $O/midia/site-$s-cel.webp; done
