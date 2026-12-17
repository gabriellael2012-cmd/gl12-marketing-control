# CRM_PRODUTO.md — dois CRMs, um núcleo

Decisão do usuário em 17/12/2026: construir **dois CRMs**:

| | **CRM Privado** | **CRM Universal** |
|---|---|---|
| Para quem | Só o dono da GL12 (e equipe que ele convidar) | Clientes da GL12 Consulting (qualquer negócio) |
| Empresas | Fixas: `gl12-studios`, `gl12-consulting`, `surgilar` | Criadas pelo administrador da plataforma; cada uma isolada |
| Marca | GL12 (cor muda por empresa: Studios `#2F6BFF`, Consulting `#E8322F`, SurgiLar dourado `#B8892D`) | Neutra; cada empresa define nome, cor e logo |
| Onde | `apps/api` + `apps/web` (dentro do GL12 Marketing Control) | `apps/crm-universal-api` + `apps/crm-universal-web` (produto separado) |
| Dados | Projeto Firebase próprio | **Outro** projeto Firebase (nunca o mesmo do privado) |

**Por que um núcleo compartilhado em vez de copiar e colar o código:** os dois CRMs usam o mesmo
"motor" (`packages/crm-core` no servidor e `packages/crm-ui` na tela). Assim, uma correção ou melhoria
vale para os dois automaticamente, e os dois nunca ficam diferentes por engano. O que muda entre eles
(marca, empresas, cadastro de empresas, convites) é configuração de cada edição. Os **dados** ficam
totalmente separados (projetos Firebase diferentes).

## Estrutura do código

```
packages/crm-contract   tipos da API (contrato único entre back e front)        — dono: coordenação
packages/crm-core       regras, permissões, repositório, rotas Express, testes   — dono: agente BACK
apps/api                servidor do CRM Privado (monta crm-core, edição "privado") — agente BACK
apps/crm-universal-api  servidor do CRM Universal (edição "universal")          — agente BACK
packages/crm-ui         telas e componentes React (as duas edições)             — dono: agente FRONT
apps/web                interface do CRM Privado (já tem login)                 — agente FRONT
apps/crm-universal-web  interface do CRM Universal                              — agente FRONT
```

## Regras para todos os agentes (valem junto com o CLAUDE.md)

1. **Nada de dado inventado.** Nenhum cliente, lead, venda ou número fictício na interface ou no banco.
   Telas vazias mostram estado vazio honesto. Dados de teste só nos testes/emulador, com nomes claramente
   de teste ("Maria Teste").
2. **Nada sai sozinho.** O CRM nunca envia mensagem, e-mail ou WhatsApp. "Abrir no WhatsApp" só abre o
   app com o texto pronto (link `wa.me`); quem envia é a pessoa. Convites geram link/código para copiar.
3. **Isolamento.** Toda consulta é escopada pela empresa no backend; a empresa vem do usuário autenticado.
   Atendente só vê o que é dele ou sem dono. Regras do Firestore negam acesso direto do cliente.
4. **Sem credenciais reais, sem deploy, sem publicação.** Tudo roda nos emuladores do Firebase
   (`demo-*`). Nunca colocar chave/senha em código, commit ou doc.
5. **Sem instalar dependência nova** sem registrar no relatório o nome e o motivo (a coordenação instala).
   Já instalado: `@tanstack/react-query`, `@dnd-kit/core|sortable|utilities`, `lucide-react`, `csv-parse`,
   `vitest`, `@testing-library/react|user-event|jest-dom`, `jsdom`, `playwright` (pré-instalado no ambiente).
6. **Não fazer commit** (a coordenação faz). Não mexer em pasta de outro agente.
7. **Testes de verdade.** Back: testes no emulador (`npm test`). Front: testes de componente (Vitest) e,
   na finalização, testes ponta a ponta no navegador (Playwright) contra o backend real no emulador.
8. **Português do Brasil** em toda a interface e mensagens de erro.

## Direção de interface

Profissional, sóbria e rápida, no nível de Linear / Attio / Pipedrive: tipografia limpa (Inter), muito
espaço em branco, bordas sutis, sombras discretas, cor da marca só como destaque. Modo claro e escuro.
Responsivo (celular é prioridade: dono de pequeno negócio usa no telefone). Acessível (teclado, foco
visível, contraste AA, rótulos). Atalhos: `Ctrl/⌘+K` busca global, `N` novo contato. Carregamento com
skeleton, erros com mensagem clara e ação para tentar de novo, confirmações antes de apagar.

Telas: Entrar · Seletor de empresa · Painel · Funil (kanban com arrastar e soltar) · Contatos (lista,
busca, filtros) · Contato (dados, linha do tempo, negócios, tarefas, "abrir no WhatsApp") · Hoje
(tarefas + próximas melhores ações) · Importar CSV · Configurações (funil e etapas, etiquetas, origens de
conteúdo, motivos de perda, equipe e convites, marca na universal) · Auditoria (admin) · Universal:
administração da plataforma (criar empresa) e aceitar convite.

## Decisões do usuário (17/12/2026)

1. **Atendente vê o painel** (por enquanto), só com os números dele e os sem dono.
2. **E-mail verificado é exigido para aceitar convite**, para todos, **menos o dono** (exceção por lista de uids em variável de ambiente). Atualizado em 17/12: o dono autorizou "Esqueci minha senha" e a verificação de e-mail no cadastro; desde então o e-mail confirmado vale para **usar** o CRM, não só para aceitar convite (ver `docs/CRM_SEGURANCA.md`).
7. **Endereço:** por enquanto, o endereço grátis do Firebase Hosting de cada projeto (`<id>.web.app`), sem domínio próprio. Configuração pronta em `apps/web/firebase.json` e `apps/crm-universal-web/firebase.json`; **nada publicado**.
3. **Etapas e prazos dos funis:** propostos por agentes especialistas (um por marca, em `docs/crm-funis/`) e **aprovados pelo dono em 17/12/2026** (aplicados como funis oficiais da edição privada).
4. **Mensagens mais humanas:** a skill MIT `humanizer` foi adicionada em `.claude/skills/humanizer/` (com notas de uso em pt-BR) e deve ser usada em todo texto de mensagem e de interface.
5. **Etapa de proposta** reconhecida pelo nome ("proposta" ou "orçamento"): aprovado.
6. **"Universal" = base para criar CRMs de clientes.** Não é um produto literal "para todo mundo": é o modelo a partir do qual a GL12 monta CRMs sob medida para cada cliente (o dono está treinando o processo para fazer vários). Tudo que é de marca/negócio fica em configuração, nunca no código. Ver `docs/PLAYBOOK_NOVO_CRM.md`.

**Logos oficiais** (enviados em 17/12): `assets/marca/gl12-studios-logo.png`, `assets/marca/gl12-consulting-logo.png`, `assets/marca/surgilar-logo.png`. Substituem os logos provisórios desenhados em `producao/remotion/src/Logos.tsx`.

## Status

- 17/12/2026: estrutura criada, contrato escrito (`packages/crm-contract`), agentes BACK e FRONT iniciados.
- 17/12/2026 (finalização): as duas edições completas e testadas ponta a ponta no navegador contra emuladores
  (`npm run e2e:crm`: entrada, seletor de empresa, contatos, funil com arrastar/teclado/menu, perdido com motivo,
  tarefas e próximas ações, importação CSV, configurações, equipe e convite com confirmação de e-mail, papel de
  atendente, isolamento entre empresas, "esqueci minha senha", login recente, inatividade e "sair de todos os
  aparelhos"; universal: plataforma cria empresa → convite → primeiro admin entra com a marca). Contrato v1.2 e
  v1.3 (só aditivos). Logos otimizadas (WebP/PNG 64/128/256) a partir de `assets/marca/` (originais intactos).
  Segurança e passo a passo de publicação: `docs/CRM_SEGURANCA.md`. **Não publicado** (exige autorização e o
  checklist do dono).
