# Produção de vídeo — tudo o que foi feito e como continuar (handoff entre sessões)

Atualizado em 13/12/2026. Serve para uma sessão nova continuar de onde esta parou **sem perder nada**.
Regras permanentes continuam em `CLAUDE.md`, `docs/ROTINAS_DE_CONTEUDO.md`, `docs/GANCHOS_E_ROTEIROS_VIRAIS.md` e nas guidelines de cada marca.

## 1. Regras do usuário (resumo do que ele mais cobra)
- Dono: adolescente brasileiro, dono da GL12 Studios, patrocinado pela SurgiLar. Impaciente e exigente. Fala PT-BR. Conversa **séria e direta**, sem "animaçãozinha". Pagou pelo serviço e espera qualidade profissional.
- Só 3 formatos: motion graphics de verdade, historinha 2D, anúncio com motion graphics. Proibido: animação simples de texto, stories soltos, enchimento.
- Antes de produzir: mandar o PLANO e esperar "pode fazer". Ordens diretas ("faz", "fala que foi", "pode fazer") valem como aprovação.
- CTA mágico no fim de todo vídeo: busca digitando o @ → "Seguir" vira "Seguindo" + "Comenta ___" (GL12) ou "Chame no direct" (SurgiLar).
- "Se inspire, não copie." Nunca inventar clientes, resultados ou números (marcar "exemplo"/"história ilustrativa"). SurgiLar: só dados do site ou confirmados. Sem preço nos vídeos ("valor de hoje no site").
- Claude **nunca publica**. Usuário posta (SurgiLar 19h–20h, de preferência pelo adulto).
- Deixar livres ~140 px à direita e ~400 px embaixo nos vídeos.
- Dezembro é mês de venda: toda peça termina com chamada para venda. Mãos de Papai Noel, **nunca Grinch**.
- Contas: SurgiLar `@surgilar` (Puff Comfy = carro-chefe e único produto de fabricação própria) · GL12 Studios `@gl12studios.tec` (azul #2F6BFF) · GL12 Consulting `@gl12.consulting` (vermelho #E8322F, tom mais sério).

## 2. Rotinas agendadas (disparam nesta conversa, fuso America/Sao_Paulo)
`trig_01HfWVASE7HqiLK8TXnzwAdH` SurgiLar 8:41 · `trig_01A3wPzQ4AxdDsyNeKFkiDny` Studios 8:47 · `trig_0148W4oFoovGikhT8918gMBa` Consulting 8:53.
A cada disparo: mandar só o PLANO do dia. Cronograma: SEG motion · TER historinha + carrossel · QUA motion · QUI historinha + carrossel · SEX motion · SÁB anúncio · DOM historinha.
(Os triggers disparam na sessão onde foram criados; em sessão nova, recriar/atualizar com `update_trigger`/`persistent_session_id`.)

## 3. Como reinstalar o ambiente (nada do scratchpad sobrevive)
1. Kits pedidos pelo usuário (OpenMontage, UI/UX Pro Max, Open Film, Herk Edit Kit, HyperFrames): `bash ferramentas/kits/instalar_kits.sh`.
2. Biblioteca de efeitos sonoros (1.445 arquivos, Kenney CC0 + Mixkit): `bash ferramentas/sfx/baixar_biblioteca.sh <pasta>`; escolha por marca/tipo em `ferramentas/sfx/sfx.py`. Marcas no catálogo: `gl12_studios_tecnologico`, `gl12_consulting_serio`, `surgilar_elegante`. Tipos: whoosh, impacto, digitacao, papel, clique, pop, notificacao, digital, brilho, tensao, dinheiro, camera…
3. Python: `pip install kokoro-onnx faster-whisper librosa soundfile scipy opencv-python-headless rembg onnxruntime numpy`. Modelo Kokoro: `kokoro-v1.0.onnx` e `voices-v1.0.bin` (repositório `thewh1teagle/kokoro-onnx`, releases). Vozes pt-BR: `pf_dora` (fem), `pm_alex` e `pm_santa` (masc).
4. Remotion: `cd producao/remotion && npm install` (Remotion 4.0.546, React 19). Pasta `public/` **não está no Git** (mídia/fontes): ver seção 6.
5. **Os scripts Python têm caminhos fixos** do scratchpad da sessão (hoje `/tmp/claude-0/s/167829805459/scratchpad/...`, variáveis `SP`, `ROOT`, `D`, `M`). Trocar pelo scratchpad da sessão nova (`grep -rl 167829805459 producao/ | xargs sed -i 's#167829805459#<novo>#g'`).
6. Montar o scratchpad como os scripts esperam: `SP/story/` = links para `producao/historinhas/*.py` + `producao/audio/tts_local.py`; `SP/sfxlib` = link para a pasta da biblioteca de efeitos; `SP/kokoro_model/` = modelo Kokoro.
7. Render: o Remotion tenta baixar o próprio navegador (`remotion.media`, bloqueado). Usar `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.

### Atualização de 13/12/2026 (sessão nova)
- **ElevenLabs funciona** em sessão nova: chave salva via `request_credential` no ambiente `gl12-marketing-control` (rede: `kenney.nl`, `mixkit.co`, `assets.mixkit.co`, `surgilar.com.br`). `/v2/voices` e `/v1/text-to-speech` OK; `/v1/user` dá 401 (falta permissão `user_read`, irrelevante). Vozes pt-BR na conta: **Paulo** `Qrdut83w0Cr152Yb4Xn3` e **Marcos Alves** `vg59CKS3V0y1IGGzYVgn` (ambas masculinas). Não há voz feminina pt-BR na conta. `producao/audio/tts3.py` já usa ElevenLabs para Studios/Consulting.
- **Mixkit bloqueia download automático** (desafio anti-bot da Cloudflare). A biblioteca ficou só com Kenney (525 itens): Studios = clique/digital; Consulting = impacto/papel/dinheiro; SurgiLar = impacto/papel. Não contornar o bloqueio. Para os tipos que faltam (whoosh, brilho, notificacao, pop, tensao, sucesso) o `mix.py` usa efeitos **sintetizados** em `historinhas/trilha.py`.
- `historinhas/trilha.py` substitui o antigo `viral/sfx.py` (perdido com o scratchpad): trilha sintética própria + efeitos sintéticos.
- Whisper (`faster-whisper`) precisa do HuggingFace, que não está liberado. Para regerar vozes de timelines já existentes, o Kokoro é determinístico: basta gerar as falas e conferir as durações com os `h*.json` (todas bateram em 13/12).
- Mídia em `remotion/public/story/` (fora do Git): `surgilar_logo.png` (logo real, do site), `medellin.jpg` + `medellin_cut.png` (recorte rembg `isnet-general-use`), `caveat.woff2` (via `@fontsource/caveat`). **Logos da GL12 Studios e Consulting não foram encontrados**: `src/Logos.tsx` desenha versões provisórias a partir da descrição — trocar pelos arquivos originais quando o usuário enviar.
- Repositórios extras de referência (só clonados, nada instalado): `/home/user/kits/extra` — remotion-dev/template-tiktok, remotion-dev/github-unwrapped, motion-canvas, magicui, motion-primitives, shadcn-ui/taxonomy, marmelab/atomic-crm (MIT), twentyhq/twenty (AGPL), ShortGPT, MoneyPrinterTurbo. Recriar com `git clone --depth 1`.

## 4. O que existe no repositório (`producao/`)
- `remotion/src/` — todas as composições (1080×1920, 60 fps):
  - Kit compartilhado: `UiKit.tsx` (Backdrop, Sc = transição "whip" 3D, KText, Counter, Glass, Cube, Donut), `AdKit.tsx` (fundo claro, Phone 3D, GlassTag/NeonTag, CtaL, fontes), `Story.tsx` (Char 2D, Scene, Phone, Caption palavra a palavra, Cta, Tags, Bokeh), `lib.ts`.
  - Vídeos "UI motion" (nível do vídeo de referência @eujeanlino): `VSurgiUI`, `VStudiosUI`, `VConsultUI`.
  - Anúncios de 12/12: `AdMalibu` (SurgiLar), `AdStudios` (Instagram como vitrine), `AdConsult` (CRM sem resposta).
  - Historinhas/motions anteriores: `HSurgi`, `HStudios`, `HConsult`, `MPuff`, `MIA`, `MProc`; anúncio 2.5D `AdSurgi` (+ `producao/anuncio_2_5d/`, usa profundidade Depth Anything V2 e rembg BiRefNet).
  - JSONs `h*.json` = timelines de voz (palavra por palavra) das historinhas.
- `historinhas/` — `defs.py`/`defs3.py` (falas, voz, velocidade, pausas), `voz.py`/`voz3.py` (gera Kokoro + timeline), `mix.py` (função `run`: voz+música sintética+efeitos), `som_*.py` (eventos de efeitos por vídeo).
- `audio/` — `tts_local.py` (Kokoro + Whisper para alinhar palavras), `audio_ui.py`, `audio_consult.py`, `audio_ads.py` (música Mixkit + efeitos + voz, normaliza −14 LUFS), `tts3.py`, `render_all.sh`.

## 5. Receita de cada tipo
- **Render:** `npx remotion render src/index.ts <ID> saida.mp4 --concurrency=4 --timeout=120000`. Stills de teste: `npx remotion still ... --frame=N`.
- **Mux:** `ffmpeg -i video.mp4 -i audio_n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest saida.mp4`. Sempre gerar versão **com música** e **sem música**. Loudnorm −14 LUFS, pico ≤ −1,5 dBTP.
- **Vídeos UI/anúncios:** músicas Mixkit usadas (não repetir): Jazz 1 (id 639), Digital Clouds (175), 652 (Consulting UI, a partir de 5,83 s), 24 (Malibu, 0,79 s), 570 (Studios anúncio, 9,47 s), 770 (Consulting anúncio, 0,14 s). BPMs: 112,3 / 129,2 / 80,7 / 123 / 117,5. Cenas de 8 batidas.
- **Historinhas:** `voz3.py <chave>` → `timeline.json` e `aud/*.wav`; copiar `timeline.json` para `remotion/src/<chave>.json`; compor com `Scene`/`Char`/`Caption`/`Cta`; som com `mix.run`.
- **QA obrigatório antes de enviar:** contact sheet de quadros (inclusive transições), checar LUFS/pico, textos sem corte, nada fora da área segura, selos "exemplo/ilustrativo".

## 6. Mídia que NÃO está no Git (baixar de novo)
Fontes Fraunces 900 / 600 itálico e Inter 600/800 (woff2), Caveat; logos (`surgilar_logo.png`, `g_white.png` da GL12, logo Consulting); fotos dos móveis em `surgilar.com.br/wp-content/uploads/...` (têm marca d'água — usar em tamanho moderado): Malibu `2026/05/Surgilar-Marca-D-agua-_20251220_172805_0000.png`, Capri `..._171647_0000.png`, Vera Cruz `2025/11/IMG-20251119-WA0109-1.jpg`, Medellín `2025/11/IMG-20251119-WA0075-1.jpg`. Música: Mixkit (licença permite anúncios; não permite redistribuir o arquivo solto).

## 7. Estado em 13/12/2026
**Entregues ao usuário (não repetir):** carrosséis (Consulting "Você esqueceu ele.", Studios "monumento azul" v3, SurgiLar "Guia do Puff"); historinhas de quinta 10/12 (Studios cartão/link da bio, Consulting estoque, SurgiLar varanda Capri); motions de sexta 11/12 (Puff Comfy 160 kg, IA na mão, processos); anúncio 2.5D do Puff Comfy; vídeos UI de 11/12 (SurgiLar "escolha pelo celular", Studios "4 serviços", Consulting "planilha/CRM/consultoria"); anúncios de sábado 12/12 (Malibu, Instagram vitrine, CRM sem resposta).
**Historinhas de domingo 13/12 — PRODUZIDAS e entregues (não repetir):** SurgiLar Medellín (36,8 s), Studios Clara (37,5 s), Consulting Seu Paulo (42,7 s). Cada uma em duas versões: com música e sem música (`SEM_MUSICA=1 python3 som_*.py`). 1080×1920, 60 fps, −14 LUFS. Voz Kokoro (mantém as timelines aprovadas). Logos GL12 provisórios (`Logos.tsx`) até chegarem os originais.

**14/12 — Clara e Seu Paulo refeitos com ElevenLabs** (`historinhas/voz_eleven.py`; usa o endpoint `with-timestamps`, que dá o tempo de cada palavra sem Whisper). Vozes: Clara → narrador ElevenLabs "Paulo", fala da Clara em Kokoro pf_dora com filtro de celular (a conta não tem voz feminina pt-BR); Seu Paulo → narrador ElevenLabs "Marcos", Seu Paulo = ElevenLabs "Paulo". As versões Kokoro ficaram em `story/<chave>_kokoro/` no scratchpad. Pausas de hpaulo nas linhas 7 e 8 aumentadas (0,65 e 0,9 s) porque a ElevenLabs fala "Era o caminho do pedido" muito rápido.

## 8. Pendências que dependem do usuário
- **ElevenLabs:** RESOLVIDO em 13/12 (ver atualização acima). Texto antigo: o ambiente tem o segredo `api.elevenlabs.io` com o cabeçalho certo (`xi-api-key`), mas a API responde `Invalid API key` (401). Usuário já pagou e já tentou várias vezes. O formulário `request_credential` é recusado em sessões longas ("session too long") — **em sessão nova ele costuma funcionar**. Alternativa combinada: o usuário gera as falas no site (textos numerados já enviados no chat; ver `defs3.py`) e manda os áudios; Claude monta o resto. Enquanto isso a voz é Kokoro, com aviso "Conteúdo gerado por IA". Nunca pedir a chave no chat.
- 4 imagens de mãos de Papai Noel (campanha "Pedra, papel ou… ___?" nos carrosséis de terça/quinta até 24/12) — ainda não chegaram; carrossel de terça 15/12 depende delas.
- Foto do Conjunto Malibu e do Medellín sem marca d'água (opcional, melhora o resultado).
- Confirmar largura do Puff Comfy no site (site 1,00 m; usuário disse 0,90 m).
- Confirmar como o CRM da Consulting é entregue e se o "diagnóstico" pode ser oferecido no CTA; confirmar que não há promoção de Natal.

## Atualização 16/12 — clipe de podcast (Consulting) e motion de edição (Studios)
- **`EPodConsult`** (`remotion/src/EPodConsult.tsx`, `historinhas/som_podconsult.py`): clipe de podcast de 34 s (trecho 32–66 s do arquivo enviado) em 9:16, com punch-ins, legenda palavra a palavra, 7 cortes de motion (câmara, debate, argumentos, ao vivo, voto, "fui ouvido", FAIR PROCESS), marca GL12 Consulting no canto e cartão final "@gl12.consulting → Seguindo". Sem música. O footage tratado fica em `remotion/public/pod/podvid.mp4` (fora do Git). Conteúdo é de terceiros (podcast): conferir direitos antes de postar.
- **`MEdicao`** (`remotion/src/MEdicao.tsx`, `historinhas/som_medicao.py`, chave `medicao` em `defs3.py`/`voz_eleven.py`): motion da GL12 Studios "3 erros de edição de vídeo", voz ElevenLabs (Paulo). Tudo ilustrativo, sem dados reais.

## Atualização 22/12 — SurgiLar: entrega na ProDiet (vídeos reais da apresentadora)
- 20 vídeos do WhatsApp (apresentadora no espaço de descanso da ProDiet, Curitiba). Pedido: 2 storytellings de ~40 s, só cortes secos (sem legenda, transição nem efeito sonoro; o dono faz) + a vinheta SurgiLar no fim.
- Vídeo 1 "Entrega na ProDiet" (40,7 s): entrega → por que as empresas investem em descanso → solução → tecido/costura/enchimento → descontos para empresas → vinheta.
- Vídeo 2 "Dupla perfeita" (41,2 s): espaço de descompressão → Puff Conf + Puff Low → descontos (Curitiba e região) → "é aqui na SurgiLar" → vinheta.
- Vinheta: `remotion/src/FimSurgilar.tsx` (composição `FimSurgilar`, 30 fps, 3,6 s, sem som). Renderizar com `--browser-executable=/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome` (o download do navegador do Remotion é bloqueado na rede).
- Transcrição local: Whisper small (CTranslate2) do pacote npm `@skillninja/shortmovie-telop-model-p0..p3` + `faster-whisper` (huggingface.co é bloqueado).
- Atenção: num take ela fala "15 conjuntos", noutro "20 puffs" — usei só "15 conjuntos" (vídeo 1). Confirmar com o dono.
- Arquivos em `producao/entregas/surgilar_prodiet_22-12/` (fora do Git).

## Atualização 23/12 — estúdio 3D em código (GL12 Studios, "Site lento é loja com a porta emperrada")
- Pasta nova `producao/estudio3d/` (three.js 0.188 + Playwright, sem Remotion). Tudo é função do tempo: objeto, luz, sombra, câmera e legenda. Pedido do dono: seguir o que ensina o vídeo de referência que ele mandou (@osantosslucas), em preto e branco, sem copiar personagem nem cenas.
- **Regras de edição tiradas da referência (valem para os próximos):** (1) uma cena vira a outra pelo próprio objeto, nunca efeito só para trocar; (2) 3D só entra se abre/mostra/explica algo, nada girando à toa; (3) sem clichê literal (foguete no "crescer", texto tremendo, tela girando); (4) efeito sonoro no quadro exato; (5) não parecer anúncio.
- Cadeia de transformações: celular carregando → cronômetro → relógio da fachada da loja → porta do vizinho → caixa de presente vazia → site em 3 camadas → botão → balão → moeda → G da GL12.
- Arquivos: `voz.py` (ElevenLabs v3, voz Paulo, tempos por palavra) → `public/fala.json`; `src/nucleo.js` (render, desfoque por acumulação, classe `Peca` = placa cujo contorno se transforma); `src/legendas.js`; `src/main.js` (tempos-chave `T`, cenas, cliente, câmera); `render.mjs`; `som.py` (lê `public/tempos.json`; sem trilha); `fonte.py` (letras 3D).
- Como refazer: `npm install`; `python3 voz.py`; `node render.mjs tempos`; `node render.mjs still 1.2,3.4 4` (quadros de teste); `node render.mjs video saida/mudo.mp4 0 60` (~12 min; blocos de 1 s em `quadros/`, dá para refazer só um trecho: `... 0 60 8 14`); `python3 som.py saida/mudo.mp4 final.mp4`.
- "Bolo caseiro, entregue hoje." é ilustrativo e aparece marcado como "exemplo".
- Entrega: `producao/entregas/gl12_studios_3d_22-12/` (fora do git), sem música a pedido do dono. Conferido: 60 fps sem quadro parado, −13,7 LUFS, pico −1,5 dBFS, transcrição da voz intacta com os efeitos.
- Também em 22/12: dois vídeos SurgiLar/ProDiet com efeitos e transições (`producao/entregas/surgilar_prodiet_22-12/`), sem música.

## Atualização 23/12 (parte 2) — três vídeos 3D novos (Consulting, SurgiLar e Studios "dicas de edição")
- Mesmo estúdio (`producao/estudio3d/`), agora com vários vídeos: a variável `VIDEO=consulting|surgilar|edicao` escolhe qual (vazio = "site lento"). Cada um tem `src/<nome>.js`, `public/<nome>/` (tempos da voz e da cena) e `som_<nome>.py`. Textos e vozes em `roteiros.py`.
- Peças comuns: `src/kit.js` (câmera, chamada final com "Seguir → Seguindo", poeira, boneco) e `sons.py` (sintetizadores, biblioteca, mistura com a voz). O boneco branco é **só da GL12 Studios**.
- **Consulting — "Some da sua empresa por uma semana. Ela fica de pé?"** (voz Marcos): torre apoiada no bloco VOCÊ → cai → tudo guardado dentro de VOCÊ → planilha com tarefa, dono e data (marcada "exemplo") → passo a passo → torre fica de pé sem VOCÊ. Comentário pedido: PROCESSO.
- **SurgiLar — "Esse puff aguenta até 160 quilos. Quer ver o que tem dentro?"** (voz Paulo): peso cai no Puff Comfy → abre o zíper → 400 litros → oito partes de isopor e duas de espuma → molda no corpo → Corano, costura, zíper → 5 kg na balança → sala e quarto → logo real em 3D (`marca_surgilar.py`). Só dados do site ou confirmados; sem preço. O puff é ilustração 3D (`src/puff.js`), não foto.
- **Studios — "Você já caiu no primeiro truque desse vídeo."** (voz Paulo): cada dica acontece na tela: começa no meio do movimento, corta o silêncio, o som toca antes da imagem, uma cena vira a outra (sino → guarda-chuva → barco → moeda da GL12). Comentário pedido: EDIÇÃO.
- Refazer: `VIDEO=<nome> python3 voz.py` (um vídeo por vez, senão a ElevenLabs recusa), `VIDEO=<nome> node render.mjs tempos`, `VIDEO=<nome> node render.mjs video saida/<nome>/mudo.mp4 0 60`, `VIDEO=<nome> python3 som_<nome>.py saida/<nome>/mudo.mp4 final.mp4`.
- Entregues sem música (fora do git): `producao/entregas/gl12_consulting_3d_23-12/` (35,7 s), `surgilar_3d_23-12/` (32,7 s), `gl12_studios_3d_dicas_edicao_23-12/` (31,9 s). Conferidos com `confere.sh`: 60 fps, nenhum quadro parado, −13,6/−13,7 LUFS, pico −1,5 dBFS.

## Edição de gravação real: Puff Trend no parque (23/12)

- **Pedido do usuário para gravações:** foco na gravação real, sem encher de cortes nem de telas por cima, viral sem exagero. O final antigo da SurgiLar (cartão preto) foi reprovado; **usar sempre o final novo**.
- **Pasta:** `producao/edicao_real/` (a gravação não vai para o git). Ordem: extrair quadros para `b/`, `rvm.py` (recorte das pessoas em `m/`), `prep.py` (rastreio da câmera), `cor.sh` (cor em `c/`), `r.mjs` (render de `ed.html`), `som.py` (efeitos e voz). As fontes vêm de `npm i @fontsource/{outfit,playfair-display,great-vibes,dm-serif-display}` dentro de `npm/`, servindo a pasta em `localhost:8484`.
- **Final novo:** função `final_()` em `ed.js` e `fitas.js` (símbolo em curvas, traçado sobre o logo real): fitas varrem a tela, o S se desenha, as letras saem uma a uma, "MÓVEIS de alto padrão", busca @surgilar, "Chame no direct".
- **Entrega:** `producao/entregas/surgilar_puff_trend_23-12/` (37,8 s, sem música, −13,8 LUFS, pico −1,6 dBFS).

### PADRÃO para toda gravação real (aprovado pelo dono em 23/12: "fica brabo assim")

Fazer assim **já na primeira entrega**, sem esperar ele pedir:
1. Fala inteira, com o mínimo de cortes; nada de imagem colada por cima da gravação.
2. 4 a 7 textos grandes presos no cenário (rastreio) e **atrás da pessoa** (recorte), em serifada pesada + cursiva dourada. Se a pessoa tampa o texto, vai para a legenda.
3. Legenda palavra por palavra, com as palavras fortes mudando de letra; nome da marca igual ao do logo.
4. Efeito sonoro preso a cada movimento, abaixo da voz; sem música (ele põe).
5. Final da marca animado (na SurgiLar, `final_()` do S se desenhando). Cor tratada, 60 fps.

### ProDiet refeitos (23/12)

- `producao/edicao_real/prodiet/`: `base.py` (trechos, voz e tempos), `rvm.py`, `prep.py`, `cor.sh`, `v1.js`/`v2.js` (textos de cada vídeo), `ed.js` (motor), `som.py`, `fila.sh` (render em 8 partes). Usa `npm/` e `logo/` como na pasta de cima (atalhos) e o servidor na porta 8485.
- Entrega: `producao/entregas/surgilar_prodiet_23-12/` ("Entrega na ProDiet", 45,3 s, 5 falas; "Dupla perfeita", 46,5 s, 3 falas). Substituem os de 22/12.

## Edição especial de Natal (25/12): 6 vídeos, sem música

- Pedido do dono: para cada marca, um motion e uma historinha. Entrega em `producao/entregas/natal_25-12/` (fora do git). Os textos servem para o dia 25 e os dias seguintes (nada de "compre até o Natal", nenhuma promoção).
- **Historinhas (Remotion):** `HNoelStud` (cartinhas viram mensagens; comenta SITE), `HNoelCons` (oficina sem dono das tarefas; comenta ORGANIZA), `HNoelSurg` (ninguém perguntou o que o Noel queria: descanso no Puff Comfy). Peças em `src/NatalKit.tsx`. Vozes: `producao/historinhas/voz_natal.py`.
- **Motions 3D (`producao/estudio3d`):** `VIDEO=mnatstud|mnatcons|mnatsurg`. Peças em `src/natal.js` (neve, presente que abre, estrela, árvore, gorro). O estúdio agora tem **cor**: `cores(r,g,b)` liga as cores e tinge o fundo; `window.LEGCOR` pinta a legenda. Sem isso, continua preto e branco.
- **Som dos seis:** `VIDEO=<nome> LIM=0.80 python3 som_natal.py mudo.mp4 final.mp4`. Com `LIM=0.80` o pico fica em −1,9/−2,0 dBFS.
- **Final da SurgiLar com "Feliz Natal":** `producao/edicao_real/natal/` reaproveita `final_()` da ProDiet em cima de qualquer vídeo pronto (`r.mjs <pasta com quadros> <início do final> <hora do Feliz Natal>`; servidor na porta 8486, com `npm/`, `logo/`, `fitas.js`, `ed.js` e `v1/` da ProDiet na mesma pasta).
- Ilustrativo e marcado "exemplo" na tela: Doces da Ana, Cartinha do Noel, quadro de pedidos, dono/data da ideia. O puff é ilustração, não foto.

## Série "CASO ABERTO" (GL12 Consulting)

Mistério de escritório em 6 episódios (47 a 53 s) mais um trailer de 19 s. História fictícia, avisada na abertura. A mesma sombra de chapéu aparece em todos os casos e só é revelada no 6: é o próprio dono, porque a empresa inteira morava na cabeça dele. Entregas em `producao/entregas/caso_aberto/`, sem música de propósito (a trilha é do Gabriel).

| Ordem | Episódio | Problema de gestão | Comenta |
|---|---|---|---|
| 0 | Trailer | apresentação | CASO |
| 1 | O pedido que sumiu | pedido em papelzinho | PEDIDO |
| 2 | O estoque fantasma | saída sem registro | CONTROLE |
| 3 | O cliente que desapareceu | mensagem sem resposta, CRM | CLIENTE |
| 4 | O dinheiro que evaporou | conta da casa misturada com a da empresa | DINHEIRO |
| 5 | A funcionária que sabia demais | processo só na cabeça de uma pessoa | MANUAL |
| 6 | O culpado | tudo depende do dono | SOMBRA |

**Arquivos**
- `producao/historinhas/voz_caso.py`: roteiro completo e geração das vozes (ElevenLabs v3). Rodar numa pasta de trabalho. Cada linha guarda o tempo das palavras e o volume quadro a quadro, que move a boca.
- `producao/historinhas/caso_preparar.py`: rodar na mesma pasta; monta a voz, `fala.json`, `tempos.json` e `remotion/src/caso*.json`.
- `producao/remotion/src/CasoKit.tsx`: elenco articulado (`Gente`), sombra, câmera com profundidade (`Cena`/`Camada`), luz, cenários, tabela, celular, pasta/carimbo (`Vinheta`, `Encerra`) e final (`FinalCaso`).
- `producao/remotion/src/Caso1.tsx` a `Caso6.tsx` e `Casot.tsx` (trailer, que reaproveita as cenas dos episódios).
- `producao/remotion/caso_stills.mjs`: quadros de conferência. `CH=<chrome> node caso_stills.mjs Caso1 pasta auto`.
- `producao/estudio3d/som_caso.py`: efeitos, quase todos sintetizados. `VIDEO=caso1 LIM=0.80 python3 som_caso.py mudo.mp4 final.mp4`.

**Elenco:** Osvaldo `O` (dono), Lívia `L` (consultora, blazer vermelho), Duda `D` (atendimento), Nando `A` (estoque), Dona Cida `C` (financeiro), Seu Álvaro `V` (cliente), filho `F` e esposa `M`. Narração: Marcos. As outras vozes são brasileiras, da biblioteca pública da ElevenLabs, e respondem pela API sem entrar na conta.

**Fontes:** Special Elite e Anton (npm `@fontsource/special-elite` e `@fontsource/anton`, licenças livres) em `producao/remotion/public/story/elite.woff2` e `anton.woff2`, fora do Git como as demais.

**Para uma nova temporada:** escreva as falas em `voz_caso.py`, gere, prepare e crie `Caso7.tsx` com as mesmas peças. As cenas usam `W(linha,'palavra')`, então o tempo segue a voz.

## Apresentação da GL12 Studios (29/12, ~29 s)

- Pedido do dono: vídeo para mandar a quem pergunta "o que vocês fazem?". Só GL12 Studios (a Consulting não aparece: regra de não misturar marcas).
- Uma placa só vira tudo: busca vazia → logo → site → sistema → claquete/vídeo → celular (redes) → a mesma busca, agora com resultado → chamada "ORÇAMENTO". O final pede orçamento em vez de "Comenta", porque o vídeo vai por WhatsApp; também serve no Instagram.
- `producao/estudio3d`: fala em `roteiros.py` (chave `apresenta`), cena em `src/apresenta.js`, efeitos em `som_apresenta.py`.
- Refazer: `VIDEO=apresenta python3 voz.py`, `VIDEO=apresenta node render.mjs tempos`, `VIDEO=apresenta node render.mjs video saida/apresenta/mudo.mp4 0 60`, `VIDEO=apresenta LIM=0.80 python3 som_apresenta.py saida/apresenta/mudo.mp4 final.mp4`.
- "Sua Empresa", agenda e perfil são ilustrativos e aparecem como "exemplo". Serviços citados (site, sistema, vídeo, redes) vêm dos documentos do projeto; o catálogo oficial continua a confirmar pelo dono.

## Motion design de apresentação da GL12 Studios: "Olha esse ponto" (29/12, ~29 s)

- **Ideia:** um ponto azul é a ideia do cliente. Ele é puxado e vira site, se repete e vira sistema, se mexe e vira vídeo, se marca todo dia e vira rede social. Os quatro se juntam e a marca aparece.
- **Final padrão da GL12 Studios:** equivalente ao da SurgiLar. Lâminas varrem a tela, o **G se desenha em 4 traços** (máscaras `POL`/`frente` sobre o logo real em `public/marca_studios/`), as letras do logo sobem uma a uma, entram os serviços, a busca @gl12studios.tec com "Seguindo" e o "pede o seu orçamento". Função `final()` em `src/ponto.js`.
- **Técnica:** canvas 2D com 16 instantes por quadro (desfoque de movimento real) e grão fino. Fontes Inter e Instrument Serif (licença OFL, uso livre), em `public/`.
- **Refazer:** `VIDEO=ponto python3 voz.py`, `VIDEO=ponto node render.mjs tempos`, `VIDEO=ponto WORKERS=4 node render.mjs video saida/ponto/mudo.mp4 0 60` (~4 min), `VIDEO=ponto LIM=0.80 python3 som_ponto.py saida/ponto/mudo.mp4 <final>`.
- **Conferir sempre um quadro em tamanho real:** na miniatura não aparecem sombra em degrau, letra colada nem reticências grudadas.

## Portfólio da GL12 Studios (29/12/2026)

- Código em `producao/portfolio/`: `index.html`, `estilo.css`, `site.js` (conteúdo e interações) e `hero.js` (abertura 3D com o G da marca). Sem etapa de build.
- Três sites de demonstração em `demos/`: `essencial` (Primeira Xícara, cafeteria fictícia), `extra` (Vão Livre, escritório de arquitetura fictício) e `deluxe` (conceito de loja para a SurgiLar, com produtos e preços lidos do site oficial em 29/12/2026).
- `gera_midia.sh` refaz capas, prévias e vídeos completos a partir de `producao/entregas/`. `grava_previa.js` regrava a prévia de um site de demonstração.
- Vídeos completos ficam fora do Git. Não há preço de plano na página: os valores ainda não foram confirmados.
- O portfólio é publicado como página privada; quem libera o acesso é o dono da conta. Pôr em domínio próprio depende de autorização.

### Atualização de 30/12/2026

- WhatsApp comercial da GL12 informado pelo dono: (41) 99766-9974. O botão só abre a conversa com texto pronto; quem envia é a pessoa.
- Portfólio completo: agenda de exemplo, episódios do Caso Aberto no lugar dos vídeos de Natal (ficou só a historinha da SurgiLar) e capa de compartilhamento (`capa.jpg`).
- Versão curta em `producao/portfolio_leve/` (abertura direta, sites em abas, um só carrossel, mídias menores). `bash monta.sh pasta` junta com as peças do portfólio completo.
- A capa de compartilhamento aponta para `gl12studios.netlify.app`; se o endereço final for outro, trocar `og:image` nos dois `index.html`.
- Pacote de até 10 MB para o Netlify: `bash producao/portfolio_leve/monta_10mb.sh pasta_nova`. Sai dos originais em 1080p, sem a historinha de Natal e o episódio 1 do Caso Aberto, com a three.js reduzida ao que o site usa (`portfolio_leve/vendor/`). Se um demo passar a usar outra classe da three.js, refazer esse arquivo com o esbuild.
- Completo em até 10 MB: `bash producao/portfolio/monta_10mb.sh pasta_nova`. Todas as seções; fora ficam Dupla perfeita, Natal e episódios 1 e 2 do Caso Aberto.
