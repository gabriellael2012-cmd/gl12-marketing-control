#!/bin/bash
# Portfólio completo em até 10 MB para o Netlify. Uso: bash monta_10mb.sh pasta_nova [pasta já montada da versão curta]
# Parte da versão curta (vídeos, three.js e fotos já leves) e devolve todas as seções do completo.
set -e; cd "$(dirname "$0")"; B=$PWD; E=$B/../entregas; O=$1
[ -e "$O" ] && { echo "a pasta $O já existe; use uma nova"; exit 1; }
if [ -n "$2" ]; then cp -r "$2" "$O"; else bash ../portfolio_leve/monta_10mb.sh "$O"; fi
O=$(cd "$O"; pwd); cp index.html capa.jpg $O/; rm -f $O/leve.css $O/leve.js
python3 - $O <<'PY'
import re,sys
O=sys.argv[1]; s=open(f'{O}/site.js').read()
for i in('natal-surgilar-historinha','dupla-perfeita','caso-1','caso-2'):
    s,n=re.subn(r",\n  \['"+i+r"'.*?'\](?=[,\]])","",s); assert n==1,i
open(f'{O}/site.js','w').write(s)
t=open(f'{O}/index.html').read()
assert t.count('midia/truques-previa.mp4')==1 and t.count('</head>')==1
t=t.replace('midia/truques-previa.mp4','midia/truques-mini.mp4').replace('</head>',"""<script>
window.GL12={previa:{'puff-trend':18,ponto:9,apresentacao:6,'site-lento':3,truques:1,'puff-por-dentro':1}};
/* A prévia usa o vídeo completo: repete só 5 segundos do trecho escolhido. */
{const pe=HTMLMediaElement.prototype,toca=pe.play;pe.play=function(){if(this.muted&&!this.controls&&!this.preso){const m=/midia\\/([a-z0-9-]+)\\.mp4#t=/.exec(this.src);if(m){const i=GL12.previa[m[1]]||0;this.preso=1;this.addEventListener('timeupdate',()=>{if(this.currentTime>i+5||this.currentTime<i-.5)this.currentTime=i})}}return toca.call(this)}}
</script>
</head>""")
open(f'{O}/index.html','w').write(t)
PY
while read n t; do ffmpeg -y -v error -ss $t -t 4 -i $O/midia/$n.mp4 -an -vf scale=270:480:flags=lanczos -r 20 -c:v libx264 -preset veryslow -crf 33 -pix_fmt yuv420p -movflags +faststart $O/midia/$n-mini.mp4 </dev/null; done <<'L'
site-lento 3
truques 1
L
ffmpeg -y -v error -i midia/mural.mp4 -vf fps=24,scale=1280:720:flags=lanczos -an -c:v libx264 -preset veryslow -crf 38 -x264-params keyint=288:bframes=8:ref=6:aq-mode=3 -pix_fmt yuv420p -movflags +faststart $O/midia/mural.mp4
ffmpeg -y -v error -i midia/mural.webp -vf scale=1280:-1 -c:v libwebp -quality 60 $O/midia/mural.webp
for k in $(grep -ohE "ponto-(sistema|agenda|quatro)\.webp" site.js index.html | sort -u); do ffmpeg -y -v error -i midia/$k -vf scale=560:-1 -c:v libwebp -quality 72 $O/midia/$k; done
ffmpeg -y -v error -i midia/natal-surgilar-historinha.webp -vf scale=480:-1 -c:v libwebp -quality 72 $O/midia/natal-surgilar-historinha.webp
ffmpeg -y -v error -i capa.jpg -q:v 5 $O/capa.jpg
# gravações reais um ponto mais leves; prévias dos sites também
( ffmpeg -y -v error -i $E/surgilar_puff_trend_23-12/SurgiLar_Puff_Trend_no_parque_SEM_MUSICA.mp4 -an -vf hqdn3d=2:1.5:5:5,fps=24,scale=480:854:flags=lanczos -c:v libx264 -preset veryslow -crf 39 -tune film -x264-params keyint=240:bframes=8:ref=6:aq-mode=3 -pix_fmt yuv420p $O/midia/puff-trend.mp4 & 
  ffmpeg -y -v error -i $E/surgilar_prodiet_23-12/SurgiLar_1_Entrega_na_ProDiet_SEM_MUSICA.mp4 -an -vf hqdn3d=2:1.5:5:5,fps=24,scale=480:854:flags=lanczos -c:v libx264 -preset veryslow -crf 39 -tune film -x264-params keyint=240:bframes=8:ref=6:aq-mode=3 -pix_fmt yuv420p $O/midia/entrega-prodiet.mp4 &
  for s in essencial extra deluxe; do ffmpeg -y -v error -i midia/site-$s.mp4 -an -vf scale=720:450:flags=lanczos,fps=20 -c:v libx264 -preset veryslow -crf 37 -pix_fmt yuv420p -movflags +faststart $O/midia/site-$s.mp4; done; wait )
# áudio: fala e efeitos em mono 32 kbps, direto do original, sem tocar na imagem
while read n f; do ffmpeg -y -v error -i $O/midia/$n.mp4 -i $E/$f -map 0:v -map 1:a -c:v copy -c:a aac -ac 1 -ar 32000 -b:a 32k -movflags +faststart $O/$n.tmp.mp4 </dev/null; mv $O/$n.tmp.mp4 $O/midia/$n.mp4; done <<'L'
puff-trend surgilar_puff_trend_23-12/SurgiLar_Puff_Trend_no_parque_SEM_MUSICA.mp4
entrega-prodiet surgilar_prodiet_23-12/SurgiLar_1_Entrega_na_ProDiet_SEM_MUSICA.mp4
puff-por-dentro surgilar_3d_23-12/SurgiLar_3D_puff_por_dentro_SEM_MUSICA.mp4
site-lento gl12_studios_3d_22-12/GL12_Studios_3D_site_lento_SEM_MUSICA.mp4
semana-fora gl12_consulting_3d_23-12/GL12_Consulting_3D_uma_semana_fora_SEM_MUSICA.mp4
truques gl12_studios_3d_dicas_edicao_23-12/GL12_Studios_3D_truques_de_edicao_SEM_MUSICA.mp4
apresentacao gl12_studios_apresentacao_29-12/GL12_Studios_apresentacao_SEM_MUSICA.mp4
ponto gl12_studios_motion_29-12/GL12_Studios_motion_apresentacao_SEM_MUSICA.mp4
caso-aberto caso_aberto/caso_aberto_0_trailer_SEM_MUSICA.mp4
L
# fotos: só troca quando a nova fica menor
find $O/demos -name '*.webp' ! -name 'surgilar-*' ! -name 'cena-*' -print0 | xargs -0 -P 4 -I{} sh -c 'ffmpeg -y -v error -i "$1/demos/${2#$3/demos/}" -c:v libwebp -compression_level 6 -vf "scale=min(iw\,1200):-1:flags=lanczos" -quality 52 "$2.t.webp" && if [ $(stat -c%s "$2.t.webp") -lt $(stat -c%s "$2") ]; then mv "$2.t.webp" "$2"; else rm "$2.t.webp"; fi' _ "$B" {} "$O"
