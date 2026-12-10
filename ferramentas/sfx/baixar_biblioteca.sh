#!/usr/bin/env bash
# Baixa e organiza a biblioteca de efeitos sonoros (Kenney CC0 + Mixkit Free License).
# Uso: bash ferramentas/sfx/baixar_biblioteca.sh /caminho/da/biblioteca
# Os áudios NÃO vão para o Git (a licença da Mixkit proíbe redistribuir os arquivos soltos).
set -euo pipefail
DIR="${1:?informe a pasta de destino}"
AQUI="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$DIR/_dl" "$DIR/kenney" "$DIR/mixkit"
pip install -q librosa pyloudnorm soundfile >/dev/null 2>&1 || true
cd "$DIR/_dl"
for a in interface-sounds sci-fi-sounds impact-sounds ui-audio digital-audio casino-audio rpg-audio; do
  [ -d "../kenney/$a" ] && continue
  curl -s -L --max-time 20 -A "Mozilla/5.0" "https://kenney.nl/assets/$a" -o "$a.html"
  id=$(grep -o "data-download-id='[0-9a-f]*'" "$a.html" | head -1 | cut -d"'" -f2)
  j=$(curl -s --max-time 20 -A "Mozilla/5.0" -H "Referer: https://kenney.nl/assets/$a" "https://kenney.nl/download-link/$id")
  u=$(python3 -c "import json,sys;print(json.loads(sys.argv[1]).get('url',''))" "$j" 2>/dev/null || true)
  if [ -n "$u" ]; then curl -s -L --max-time 120 -A "Mozilla/5.0" "$u" -o "$a.zip" && mkdir -p "../kenney/$a" && unzip -q -o "$a.zip" -d "../kenney/$a" && echo "Kenney $a OK"; else echo "Kenney $a FALHOU"; fi
  sleep 1
done
cd "$DIR"
python3 "$AQUI/mixkit_baixar.py"
python3 "$AQUI/organizar.py"
echo "Biblioteca pronta em $DIR/biblioteca (catálogo: $DIR/catalogo_sfx.json)"
