#!/bin/bash
# Pacote de até 10 MB para o Netlify. Uso: bash monta_10mb.sh pasta_de_saida
# Vídeos saem dos originais em 1080p; a prévia usa o próprio vídeo completo, sem arquivo repetido.
set -e; cd "$(dirname "$0")"; B=$PWD/../portfolio; E=$PWD/../entregas; O=$1; mkdir -p $O; O=$(cd $O; pwd); mkdir -p $O/midia
cp index.html leve.css leve.js capa.jpg $B/{estilo.css,site.js,hero.js} $O/; cp -r $B/{demos,fontes,vendor,marca} $O/
# three.js só com o que o site usa (esbuild a partir do pacote 0.188)
cp vendor/three.module.min.js $O/vendor/; rm -f $O/vendor/three.core.min.js
rm -f $O/fontes/instrument.woff2 $O/marca/{g.png,surgilar-logo.png,surgilar-mark.png}
python3 - $O <<'PY'
import sys,re
O=sys.argv[1]
def ed(f,L):
    t=open(f'{O}/{f}').read()
    for a,b in L:
        assert t.count(a)==1,(f,a[:60],t.count(a)); t=t.replace(a,b)
    open(f'{O}/{f}','w').write(t)
ed('index.html',[(",['natal-surgilar-historinha','O presente do Papai Noel','Historinha animada em que o Papai Noel é quem ganha o puff.']",""),(",['caso-1','O pedido que sumiu','Caso Aberto, episódio 1. Alguém anotou, e ninguém acha.']",""),("window.GL12={leve:true,","window.GL12={leve:true,previa:{'puff-trend':18,ponto:9,apresentacao:6,'site-lento':3,truques:1,'puff-por-dentro':1},")])
ed('site.js',[('midia/${id}-previa.mp4"','midia/${id}.mp4#t=${CONF.previa[id]||0}"')])
ed('hero.js',[("v.src=`midia/${id}-previa.mp4`","v.src=`midia/${id}-mini.mp4`")])
ed('index.html',[("</head>","""<script>
/* A prévia usa o vídeo completo: repete só 5 segundos do trecho escolhido. */
{const pe=HTMLMediaElement.prototype,toca=pe.play;pe.play=function(){if(this.muted&&!this.controls&&!this.preso){const m=/midia\\/([a-z0-9-]+)\\.mp4#t=/.exec(this.src);if(m){const i=GL12.previa[m[1]]||0;this.preso=1;this.addEventListener('timeupdate',()=>{if(this.currentTime>i+5||this.currentTime<i-.5)this.currentTime=i})}}return toca.call(this)}}
</script>
</head>""")])
t=open(f'{O}/demos/deluxe/css/estilo.css').read(); n=re.sub(r"\.\./fontes/mona-sans\.woff2","../../extra/fontes/mona-sans.woff2",t); assert n!=t; open(f'{O}/demos/deluxe/css/estilo.css','w').write(n)
PY
sed -i 's#="fontes/mona-sans.woff2#="../extra/fontes/mona-sans.woff2#' $O/demos/deluxe/index.html; rm $O/demos/deluxe/fontes/mona-sans.woff2
v(){ local a="-tune animation" x="" c=$3; [ $4 = real ] && a="-tune film" && x="hqdn3d=2:1.5:5:5,"
  ffmpeg -y -v error -i $E/$2 -vf "${x}fps=24,scale=480:854:flags=lanczos" -c:v libx264 -preset veryslow -crf $c $a -x264-params keyint=240:bframes=8:ref=6:aq-mode=3 -pix_fmt yuv420p -c:a aac -ac 1 -b:a 40k -ar 44100 -movflags +faststart $O/midia/$1.mp4 </dev/null
  ffmpeg -y -v error -i $B/midia/$1.webp -vf scale=480:-1:flags=lanczos -c:v libwebp -quality 72 $O/midia/$1.webp </dev/null; }
export -f v; export E B O
xargs -P 4 -L1 bash -c 'v "$@"' _ <<'L'
puff-trend surgilar_puff_trend_23-12/SurgiLar_Puff_Trend_no_parque_SEM_MUSICA.mp4 38 real
entrega-prodiet surgilar_prodiet_23-12/SurgiLar_1_Entrega_na_ProDiet_SEM_MUSICA.mp4 38 real
puff-por-dentro surgilar_3d_23-12/SurgiLar_3D_puff_por_dentro_SEM_MUSICA.mp4 37 3d
site-lento gl12_studios_3d_22-12/GL12_Studios_3D_site_lento_SEM_MUSICA.mp4 37 3d
semana-fora gl12_consulting_3d_23-12/GL12_Consulting_3D_uma_semana_fora_SEM_MUSICA.mp4 37 3d
truques gl12_studios_3d_dicas_edicao_23-12/GL12_Studios_3D_truques_de_edicao_SEM_MUSICA.mp4 37 3d
apresentacao gl12_studios_apresentacao_29-12/GL12_Studios_apresentacao_SEM_MUSICA.mp4 36 3d
ponto gl12_studios_motion_29-12/GL12_Studios_motion_apresentacao_SEM_MUSICA.mp4 36 3d
caso-aberto caso_aberto/caso_aberto_0_trailer_SEM_MUSICA.mp4 36 3d
L
# miniclipes de 4 s para os cartões pequenos da abertura
while read n t; do ffmpeg -y -v error -ss $t -t 4 -i $O/midia/$n.mp4 -an -vf scale=270:480:flags=lanczos -r 20 -c:v libx264 -preset veryslow -crf 33 -pix_fmt yuv420p -movflags +faststart $O/midia/$n-mini.mp4 </dev/null; done <<'L'
puff-trend 18
ponto 9
L
for s in essencial extra deluxe; do ffmpeg -y -v error -i $B/midia/site-$s.mp4 -vf scale=720:450:flags=lanczos,fps=20 -c:v libx264 -preset veryslow -crf 35 -pix_fmt yuv420p -movflags +faststart $O/midia/site-$s.mp4; ffmpeg -y -v error -i $B/midia/site-$s.webp -vf scale=800:-1 -c:v libwebp -quality 74 $O/midia/site-$s.webp; ffmpeg -y -v error -i $B/midia/site-$s-cel.webp -c:v libwebp -quality 72 $O/midia/site-$s-cel.webp; done
# fotos das demonstrações: recomprime só as que ficarem menores
find $O/demos -name '*.webp' ! -name 'surgilar-*' -print0 | xargs -0 -P 4 -I{} sh -c 'ffmpeg -y -v error -i "{}" -vf "scale=min(iw\,1200):-1:flags=lanczos" -c:v libwebp -compression_level 6 -quality 60 "{}.t.webp" && if [ $(stat -c%s "{}.t.webp") -lt $(stat -c%s "{}") ]; then mv "{}.t.webp" "{}"; else rm "{}.t.webp"; fi'
