# Ferramentas de produção de conteúdo

Ferramentas de apoio para edição dos vídeos e carrosséis (não fazem parte do sistema GL12 Marketing Control).

## Efeitos sonoros (`sfx/`)
- `baixar_biblioteca.sh PASTA` — baixa os pacotes **Kenney (CC0)** e os efeitos da **Mixkit (Sound Effects Free License)**, analisa cada som (duração, brilho, ataque) e organiza em `PASTA/biblioteca/<marca>/<tipo>/`, normalizado em −3 dBFS.
- `sfx.py` — busca por marca e tipo; o comando `escolher` registra o uso em `usados.json` para **não repetir efeito entre vídeos**.
- Marcas: `gl12_studios_tecnologico`, `gl12_consulting_serio`, `surgilar_elegante`, `geral`.
- Licenças: Kenney = CC0 (uso livre, inclusive comercial). Mixkit = uso comercial permitido em vídeos de redes sociais; **é proibido redistribuir os arquivos soltos** — por isso os áudios não são versionados no Git, só os scripts.

## Edição (`edicao/`)
- `batidas.py MUSICA` — BPM, batidas e acentos fortes (em segundos e quadros) para sincronizar cortes, trocas de cena e impactos.

## Roteiro e gancho
Ver `docs/GANCHOS_E_ROTEIROS_VIRAIS.md`.

## Kits externos de edição e design (`kits/`)
`bash ferramentas/kits/instalar_kits.sh PASTA` reinstala, numa sessão nova: **OpenMontage** (AGPL-3.0), **UI/UX Pro Max** (MIT), **Open Film Skills** (Apache-2.0), **Herk Edit Kit** (MIT) e **HyperFrames** da HeyGen (Apache-2.0). As skills de UI/UX, Open Film e HyperFrames vão para `~/.claude/skills`; OpenMontage e Herk funcionam de dentro das próprias pastas. Chaves de serviços pagos não são configuradas por este script.
