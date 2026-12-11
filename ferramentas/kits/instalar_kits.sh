#!/usr/bin/env bash
# Reinstala os kits de edição/design pedidos pelo usuário (11/12/2026) numa sessão nova.
# Uso: bash ferramentas/kits/instalar_kits.sh /pasta/para/os/repositorios
# Nada daqui vai para o Git deste projeto: só este script.
set -euo pipefail
DIR="${1:?informe a pasta de destino}"; mkdir -p "$DIR" ~/.claude/skills; cd "$DIR"
export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
clone(){ [ -d "$2" ] || git clone -q --depth 1 "https://github.com/$1.git" "$2"; }
clone OpenMontageInc/OpenMontage OpenMontage            # AGPL-3.0 — uso como ferramenta; não redistribuir modificado
clone nextlevelbuilder/ui-ux-pro-max-skill ui-ux-pro-max-skill   # MIT
clone 62656456/ai-film-skills ai-film-skills            # Apache-2.0 ("Open Film Skills")
clone nateherkai/herk-edit-kit herk-edit-kit            # MIT
clone heygen-com/hyperframes hyperframes                # Apache-2.0
# Skills globais (Claude Code): UI/UX Pro Max, Open Film, HyperFrames
for p in ui-ux-pro-max-skill/skills/*/ ai-film-skills/skills/*/ hyperframes/skills/*/; do
  b=$(basename "$p"); [ -f "$p/SKILL.md" ] && [ ! -e ~/.claude/skills/$b ] && cp -r "$p" ~/.claude/skills/$b || true
done
# OpenMontage (venv próprio + Remotion + Piper)
( cd OpenMontage && python3 -m venv .venv && .venv/bin/python -m pip install -q 'pip>=26.2.2' -r requirements.txt piper-tts \
  && (cd remotion-composer && npm install --silent --no-audit --no-fund) && { [ -f .env ] || cp .env.example .env; } )
# Herk Edit Kit (usa HyperFrames; skills ficam dentro do próprio repositório)
( cd herk-edit-kit && npm ci --silent --no-audit --no-fund && npm run setup --silent && npm test --silent )
npx -y hyperframes --version
echo "Kits prontos em $DIR"
