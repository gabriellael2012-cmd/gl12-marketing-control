#!/bin/bash
# Gera as versões leves dos vídeos (prévia muda, capa e completo) a partir de producao/entregas. Uso: bash gera_midia.sh
cd "$(dirname "$0")"; E=../entregas; M=midia; mkdir -p $M
uma(){ # nome arquivo inicio duracao capa
  local n=$1 f=$E/$2
  ffmpeg -y -v error -ss $3 -t $4 -i $f -an -vf "fps=30,scale=432:768:flags=lanczos" -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -movflags +faststart $M/$n-previa.mp4
  ffmpeg -y -v error -ss $5 -i $f -frames:v 1 -vf scale=720:-1:flags=lanczos -c:v libwebp -quality 80 $M/$n.webp
  [ -n "$SO_PREVIA" ] || ffmpeg -y -v error -i $f -vf "fps=30,scale=540:960:flags=lanczos" -c:v libx264 -preset slow -crf 28 -maxrate 1100k -bufsize 2200k -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart $M/$n.mp4
}
export -f uma; export E M SO_PREVIA
cat <<'L' | xargs -P 3 -L1 bash -c 'uma "$@"' _
puff-trend surgilar_puff_trend_23-12/SurgiLar_Puff_Trend_no_parque_SEM_MUSICA.mp4 18 8 26
puff-por-dentro surgilar_3d_23-12/SurgiLar_3D_puff_por_dentro_SEM_MUSICA.mp4 1 8 23
entrega-prodiet surgilar_prodiet_23-12/SurgiLar_1_Entrega_na_ProDiet_SEM_MUSICA.mp4 0 8 2
dupla-perfeita surgilar_prodiet_23-12/SurgiLar_2_Dupla_perfeita_SEM_MUSICA.mp4 0 8 2
natal-surgilar-motion natal_25-12/motion_surgilar_SEM_MUSICA.mp4 5 8 11.5
natal-surgilar-historinha natal_25-12/historinha_surgilar_SEM_MUSICA.mp4 17 8 26.5
ponto gl12_studios_motion_29-12/GL12_Studios_motion_apresentacao_SEM_MUSICA.mp4 8.6 8 17.3
apresentacao gl12_studios_apresentacao_29-12/GL12_Studios_apresentacao_SEM_MUSICA.mp4 6 8 9.6
site-lento gl12_studios_3d_22-12/GL12_Studios_3D_site_lento_SEM_MUSICA.mp4 3 8 11.8
truques gl12_studios_3d_dicas_edicao_23-12/GL12_Studios_3D_truques_de_edicao_SEM_MUSICA.mp4 1 8 4.2
natal-studios-motion natal_25-12/motion_gl12_studios_SEM_MUSICA.mp4 1 8 4
natal-studios-historinha natal_25-12/historinha_gl12_studios_SEM_MUSICA.mp4 17 8 24
semana-fora gl12_consulting_3d_23-12/GL12_Consulting_3D_uma_semana_fora_SEM_MUSICA.mp4 0.5 8 13.2
natal-consulting-motion natal_25-12/motion_gl12_consulting_SEM_MUSICA.mp4 1 8 13
caso-aberto caso_aberto/caso_aberto_0_trailer_SEM_MUSICA.mp4 3 10 12
L
# quadros soltos do motion "Olha esse ponto"
P=$E/gl12_studios_motion_29-12/GL12_Studios_motion_apresentacao_SEM_MUSICA.mp4
for k in "sistema 9.5" "agenda 14.6" "quatro 17.4"; do set -- $k; ffmpeg -y -v error -ss $2 -i $P -frames:v 1 -vf "crop=1080:1440:0:0,scale=720:-1" -c:v libwebp -quality 82 $M/ponto-$1.webp; done
# mural: 5 colunas de vídeos que correm em sentidos alternados (12 s, emenda sem salto)
python3 - <<'PY'
import subprocess
C=[('puff-trend','site-lento'),('ponto','natal-surgilar-motion'),('natal-studios-motion','entrega-prodiet'),('puff-por-dentro','natal-consulting-motion'),('natal-surgilar-historinha','truques')]
w,h,g,T=304,540,20,12;P=h+g
a=['ffmpeg','-y','-v','error'];f=[];n=0
for c,(x,y) in enumerate(C):
    for z in(x,y): a+=['-stream_loop','-1','-t',str(T),'-i',f'midia/{z}-previa.mp4']
    for k in(0,1): f.append(f'[{n+k}]fps=30,scale={w}:{h},pad={w+g}:{P}:{g//2}:{g//2}:color=0x070B18,setsar=1[c{c}{k}]')
    f.append(f'[c{c}0]split[a{c}][b{c}];[a{c}][c{c}1][b{c}]vstack=3[v{c}]')
    f.append(f"[v{c}]crop={w+g}:900:0:'mod({'t' if c%2 else f'{T}-t'}/{T}*{P}+{c*170},{P})'[o{c}]");n+=2
f.append(''.join(f'[o{c}]' for c in range(5))+'hstack=5,crop=1600:900[s]')
subprocess.run(a+['-filter_complex',';'.join(f),'-map','[s]','-t',str(T),'-c:v','libx264','-preset','slow','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart','midia/mural.mp4'],check=True)
PY
ffmpeg -y -v error -ss 3 -i $M/mural.mp4 -frames:v 1 -c:v libwebp -quality 74 $M/mural.webp
