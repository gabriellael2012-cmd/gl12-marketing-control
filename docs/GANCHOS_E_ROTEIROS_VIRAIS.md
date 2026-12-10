# Ganchos e roteiros virais — guia de trabalho

Guia usado em todo plano de vídeo e carrossel das três contas (GL12 Studios, GL12 Consulting, SurgiLar).
Regras gerais continuam valendo: nada de dados inventados, números de exemplo sempre marcados como "exemplo", nada publicado sem aprovação.

## 1. Princípios de retenção

1. **Os primeiros 1–2 segundos decidem.** Gancho falado, escrito e visual ao mesmo tempo, já no primeiro quadro (sem logo, sem introdução, sem tela preta).
2. **Promessa específica.** "3 coisas", "em 30 segundos", "antes do Natal" — nunca vago ("dicas de marketing").
3. **Abrir um ciclo e só fechar no fim** ("o terceiro é o que mais derruba vendas").
4. **Interrupção de padrão a cada 2–3 s:** corte, zoom, troca de cena, entrada de objeto — sempre com efeito sonoro.
5. **Corte na batida da música** (ver `ferramentas/edicao/batidas.py`: usar os "acentos" para cortes e impactos).
6. **Legenda palavra por palavra** com a palavra-chave destacada na cor da marca.
7. **Entrega antes do fim:** o valor prometido aparece antes da chamada final.
8. **Final que conversa com o início** (loop) quando possível — aumenta a revisualização.
9. **Chamada final única e clara:** "Comenta ___" (GL12) ou "Chame no direct" (SurgiLar), com o CTA mágico de busca + Seguir → Seguindo.

## 2. Fórmulas de gancho (adaptar, nunca copiar texto de terceiros)

| # | Fórmula | Modelo |
|---|---|---|
| 1 | Pergunta que dói | "Seu site aguenta 3 segundos?" |
| 2 | Quebra de crença | "Puff bom não se escolhe pela cor." |
| 3 | Erro comum | "Você está perdendo cliente por causa disso." |
| 4 | Identificação | "Todo dono de empresa já fez isso em dezembro." |
| 5 | Consequência | "Se você controla vendas no caderno, assista até o fim." |
| 6 | Lista com número | "3 coisas que todo site que vende tem." |
| 7 | Ciclo aberto | "O terceiro é o que mais derruba vendas." |
| 8 | Antes × depois | "Mesmo produto. Resultado oposto." |
| 9 | Bastidor | "O que ninguém mostra sobre como um puff é feito." |
| 10 | Pare de fazer | "Pare de responder orçamento assim." |
| 11 | Prova primeiro | Mostrar o resultado final no 1º segundo e depois explicar como chegou lá. |
| 12 | Data real | "Antes do Natal, confira isso." (só datas e condições reais) |

### Ganchos por conta (ponto de partida)
- **GL12 Studios (@gl12studios.tec):** "Seu site aguenta 3 segundos?" · "Esse corte faz o vídeo parecer caro." · "Seu Instagram parece abandonado? Olha isso."
- **GL12 Consulting (@gl12.consulting):** "Você esqueceu este cliente." · "Sua empresa vive de memória?" · "A planilha que mostra quem está te devendo resposta."
- **SurgiLar (@surgilar):** "Puff bom não se escolhe pela cor." · "Esse puff é feito aqui, não é revenda." · "Antes de comprar móvel para área externa, confira isso."

## 3. Estruturas de roteiro

### Motion graphics (30–45 s)
1. 0–2 s — gancho (texto + voz + objeto em movimento).
2. 2–8 s — problema mostrado em cena (não só falado).
3. 8–12 s — virada ("o problema não é X, é Y").
4. 12–30 s — solução em até 3 passos, um por cena, cada um com efeito sonoro de entrada.
5. 30–38 s — exemplo visual (marcado "exemplo" se for fictício).
6. Final — CTA mágico da conta.

### Historinha (30–45 s)
Personagem com um desejo → obstáculo real → erro que o público reconhece → virada com a solução da marca → resultado (sem números inventados) → CTA.

### Anúncio com motion graphics (25–35 s)
Dor em 1 frase → produto em ação (celular navegando no site / produto real) → 3 benefícios reais → condição comercial **só se confirmada pelo usuário** → CTA.

### Carrossel (7–8 slides)
Capa-gancho → identificação → virada → valor 1 → valor 2 → slide para salvar (checklist/ficha) → CTA.

## 4. Som
- Biblioteca: `ferramentas/sfx/` (Kenney CC0 + Mixkit Free License), organizada por marca:
  Studios = tecnológico · Consulting = sério · SurgiLar = elegante.
- Use `sfx.py escolher --video NOME` para que **nenhum efeito se repita entre vídeos**.
- Efeito em toda entrada de elemento importante; whoosh em toda troca de cena; impacto grave só nos momentos de virada.
- Mixagem: voz −14 LUFS no final; efeitos 6–10 dB abaixo da voz; música 12–18 dB abaixo da voz.

## 5. Checklist antes de enviar ao usuário
- [ ] Gancho no primeiro quadro, sem introdução.
- [ ] Nenhum trecho parado por mais de 3 s.
- [ ] Texto revisado quadro a quadro (sem corte, sobreposição ou erro de português).
- [ ] Efeitos sonoros novos (não usados em vídeos anteriores).
- [ ] Dados reais ou marcados como "exemplo".
- [ ] CTA da conta correta (@gl12studios.tec, @gl12.consulting ou @surgilar).
- [ ] Áudio normalizado (−14 LUFS) e 60 fps quando for motion graphics.
