#!/usr/bin/env bash
# Publica o CRM SEM SERVIDOR (plano Spark do Firebase: grátis, sem cartão) — SEM chave de conta de serviço.
# Só usa: Firebase Hosting (site), Firestore (banco + regras + índices) e Firebase Authentication (login por e-mail).
# Não usa Cloud Run, Cloud Functions, Cloud Build nem nada que exija o plano Blaze.
#
# Quem roda: o dono, no Cloud Shell (https://shell.cloud.google.com), logado na conta Google dona do projeto.
#   git clone <repositório> && cd gl12-marketing-control && git checkout <branch>
#   bash deploy/publicar-crm-gratis.sh privado gl12-consulting-crm     # CRM da GL12 Consulting (3 empresas)
#   bash deploy/publicar-crm-gratis.sh universal <id-do-projeto>        # CRM Universal (clientes) — projeto SEPARADO
#
# O que ele NUNCA faz: ativar faturamento, gastar, mandar mensagem, criar chave de conta de serviço, criar dado
# comercial. Se o projeto tiver faturamento ligado, ele PARA (a versão grátis só é garantida no Spark).
# Antes de mudar qualquer coisa, mostra o resumo e pede para digitar PUBLICAR. DRY_RUN=1 só mostra os comandos.
set -euo pipefail

ED="${1:-}"; P="${2:-}"
REGION="southamerica-east1"
case "$ED" in
  privado)   WEB=apps/web;               WEBWS=web;               PATHLOGIN=/login;  INICIO="cria as 3 empresas com você de administrador" ;;
  universal) WEB=apps/crm-universal-web; WEBWS=crm-universal-web; PATHLOGIN=/entrar; INICIO="deixa você como administrador da plataforma" ;;
  *) echo "Uso: bash deploy/publicar-crm-gratis.sh privado|universal <id-do-projeto>"; exit 1 ;;
esac
[[ "$P" =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ]] || { echo "Id de projeto inválido: '$P' (só letras minúsculas, números e hífen)."; exit 1; }
[[ "$P" == demo-* ]] && { echo "Projeto demo-* é só para emulador."; exit 1; }
[ -f "$WEB/firebase.gratis.json" ] || { echo "Rode na pasta raiz do repositório (gl12-marketing-control)."; exit 1; }

DRY="${DRY_RUN:-0}"
passo() { printf '\n\033[1m== %s\033[0m\n' "$*"; }
run() { if [ "$DRY" = 1 ]; then printf '  [simulação] %s\n' "$*"; else "$@"; fi; }
tem() { [ "$DRY" = 1 ] && return 1; "$@" >/dev/null 2>&1; }   # testa se algo já existe (na simulação, supõe que não)
FB() { npx --yes firebase-tools@15.40.0 "$@"; }
CONSOLE="https://console.firebase.google.com/project/${P}"

passo "0/7 Conferindo ferramentas, acesso e plano (tem de ser Spark, sem faturamento)"
for c in gcloud node npm curl; do command -v "$c" >/dev/null || { echo "Falta '$c'. Use o Cloud Shell."; exit 1; }; done
if [ "$DRY" != 1 ]; then
  gcloud projects describe "$P" --format='value(projectId)' >/dev/null || { echo "Sem acesso ao projeto '$P' com esta conta."; exit 1; }
  BILL=$(gcloud billing projects describe "$P" --format='value(billingEnabled)' 2>/dev/null || echo "?")
  if [ "$BILL" = "True" ]; then
    echo "O projeto '$P' está com FATURAMENTO LIGADO (plano Blaze). A versão grátis só é garantida no Spark:"
    echo "no Spark, passando da cota o Firebase para até o dia seguinte e não cobra nada."
    echo "Use um projeto Spark (sem cartão) ou desligue o faturamento no console. Nada foi alterado."
    exit 1
  elif [ "$BILL" = "?" ]; then
    echo "Não consegui conferir o faturamento. Confira no console que o plano é Spark: ${CONSOLE}/usage/details"
  fi
fi

cat <<EOF

Vai publicar o CRM ${ED^^} SEM SERVIDOR no projeto ${P} (plano Spark, grátis):
  - liga as APIs do Firestore, Authentication, regras e Hosting (sem custo no Spark)
  - cria (se faltar): banco Firestore em ${REGION}, login por e-mail/senha, app Web do Firebase
  - envia as regras e os índices do Firestore (são elas que protegem os dados)
  - monta o site e publica no Firebase Hosting
  - primeiro acesso: cria o seu login (sem senha); ${INICIO}
  Endereço final: https://${P}.web.app${PATHLOGIN}
EOF
if [ "$DRY" != 1 ]; then read -r -p $'\nDigite PUBLICAR para continuar: ' OK; [ "$OK" = "PUBLICAR" ] || { echo "Cancelado. Nada foi alterado."; exit 1; }; fi
run gcloud config set project "$P" --quiet

passo "1/7 Ligando as APIs"
run gcloud services enable firestore.googleapis.com identitytoolkit.googleapis.com firebase.googleapis.com \
  firebaserules.googleapis.com firebasehosting.googleapis.com --project "$P"

passo "2/7 Firebase no projeto"
if [ "$DRY" != 1 ] && ! FB projects:list --json >/dev/null 2>&1; then
  echo "O Firebase CLI não conseguiu usar o seu login. Rode: npx --yes firebase-tools@15.40.0 login --no-localhost"
  echo "e depois este script de novo."; exit 1
fi
firebase_no_projeto() { [ "$DRY" = 1 ] && return 1; FB projects:list --json 2>/dev/null | grep -q "\"projectId\": \"$P\""; }
firebase_no_projeto || run FB projects:addfirebase "$P"

passo "3/7 Banco Firestore (${REGION})"
if ! tem gcloud firestore databases describe --database='(default)' --project "$P"; then
  if ! run gcloud firestore databases create --location="$REGION" --type=firestore-native --project "$P"; then
    echo "  Não consegui criar sozinho. Abra ${CONSOLE}/firestore → Criar banco de dados → local ${REGION}"
    echo "  → modo de produção → Criar. Depois rode este script de novo."; exit 1
  fi
fi

passo "4/7 Login por e-mail e senha"
if [ "$DRY" = 1 ]; then echo "  [simulação] ligar o provedor e-mail/senha"; else
  if ! curl -sf -X PATCH -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "x-goog-user-project: $P" \
      -H "Content-Type: application/json" -d '{"signIn":{"email":{"enabled":true,"passwordRequired":true}}}' \
      "https://identitytoolkit.googleapis.com/admin/v2/projects/${P}/config?updateMask=signIn.email" >/dev/null; then
    echo "  Não consegui ligar sozinho. Abra ${CONSOLE}/authentication/providers → Começar →"
    echo "  'E-mail/senha' → Ativar → Salvar. Depois rode este script de novo (o que já foi feito é pulado)."; exit 1
  fi
fi

passo "5/7 Regras e índices do Firestore"
run FB deploy --only firestore -c "packages/crm-core/firebase/firebase.${ED}.json" --project "$P" --non-interactive

passo "6/7 Site sem servidor: configuração pública do Firebase, build e Hosting"
if [ "$DRY" = 1 ]; then echo "  [simulação] criar app Web (se faltar), gravar ${WEB}/.env.production.local, npm ci, build e deploy"; else
  APPS() { FB apps:list WEB --project "$P" --json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const r=JSON.parse(s).result||[];process.stdout.write(r[0]?r[0].appId:'')})"; }
  APPID=$(APPS)
  if [ -z "$APPID" ]; then FB apps:create WEB "CRM ${ED}" --project "$P" --non-interactive >/dev/null; APPID=$(APPS); fi
  FB apps:sdkconfig WEB "$APPID" --project "$P" --json | node -e "
    let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{
      const c=JSON.parse(s).result.sdkConfig; const m={API_KEY:c.apiKey,AUTH_DOMAIN:c.authDomain,PROJECT_ID:c.projectId,STORAGE_BUCKET:c.storageBucket,MESSAGING_SENDER_ID:c.messagingSenderId,APP_ID:c.appId};
      if(!c.apiKey||c.projectId!=='$P'){console.error('Configuração do app Web inesperada.');process.exit(1)}
      require('fs').writeFileSync('${WEB}/.env.production.local','# Gerado por deploy/publicar-crm-gratis.sh (valores públicos do app Web; não são segredo)\n'
        +Object.entries(m).map(([k,v])=>'VITE_FIREBASE_'+k+'='+(v??'')).join('\n')+'\nVITE_CRM_SEM_SERVIDOR=true\n')})"
  npm ci --no-audit --no-fund
  npm -w "$WEBWS" run build
  grep -rqs "firestore.googleapis.com" "$WEB/dist/assets" || { echo "O build não saiu na versão sem servidor. Nada foi publicado no site."; exit 1; }
  ( cd "$WEB" && FB deploy --only hosting -c firebase.gratis.json --project "$P" --non-interactive )
fi

passo "7/7 Primeiro acesso (o seu login)"
if [ "$DRY" = 1 ]; then echo "  [simulação] pedir e-mail e nome, criar o login; ${INICIO}"; else
  read -r -p "Seu e-mail de login: " EMAIL
  read -r -p "Seu nome (aparece para a equipe): " NOME
  FIREBASE_USE_ADC=1 FIREBASE_PROJECT_ID="$P" GOOGLE_CLOUD_QUOTA_PROJECT="$P" \
    npx tsx packages/crm-core/scripts/primeiro-acesso-sem-servidor.ts --edicao="$ED" --email="$EMAIL" --nome="$NOME"
fi

cat <<EOF

Pronto. CRM ${ED^^} (grátis): https://${P}.web.app${PATHLOGIN}
  1) Abra o link de senha mostrado acima e defina a sua senha.
  2) Entre no endereço acima com o seu e-mail e a senha nova.
  3) Equipe: convide pela aba Equipe (o convidado precisa confirmar o e-mail).
Cotas grátis: 50 mil leituras e 20 mil gravações por dia. Passou disso, o Firebase para até o dia seguinte — sem cobrar.
EOF
