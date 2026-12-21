#!/usr/bin/env bash
# Publica um CRM (site + API) num projeto Firebase/Google Cloud — SEM chave de conta de serviço.
#
# Quem roda: o dono, no Cloud Shell (https://shell.cloud.google.com), já logado na conta Google dele.
#   git clone <repositório> && cd gl12-marketing-control
#   bash deploy/publicar-crm.sh privado <id-do-projeto>        # CRM da GL12 Consulting (3 empresas)
#   bash deploy/publicar-crm.sh universal <id-do-projeto>      # CRM Universal (clientes) — projeto SEPARADO
#
# O que ele NUNCA faz: ativar faturamento (o plano Blaze é decisão do dono, no console), gastar, mandar mensagem,
# criar chave de conta de serviço. A API roda com uma conta de serviço própria, só com acesso ao Firestore e ao
# Firebase Authentication do projeto. Antes de mudar qualquer coisa, mostra o resumo e pede para digitar PUBLICAR.
# DRY_RUN=1 mostra os comandos sem executar nada.
set -euo pipefail

ED="${1:-}"; P="${2:-}"
REGION="southamerica-east1"
case "$ED" in
  privado)   APP=api;               SERVICE=gl12-crm-api;      WEB=apps/web;               WEBWS=web;               PATHLOGIN=/login ;;
  universal) APP=crm-universal-api; SERVICE=crm-universal-api; WEB=apps/crm-universal-web; WEBWS=crm-universal-web; PATHLOGIN=/entrar ;;
  *) echo "Uso: bash deploy/publicar-crm.sh privado|universal <id-do-projeto>"; exit 1 ;;
esac
[[ "$P" =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ]] || { echo "Id de projeto inválido: '$P' (só letras minúsculas, números e hífen)."; exit 1; }
[[ "$P" == demo-* ]] && { echo "Projeto demo-* é só para emulador."; exit 1; }
[ -f "deploy/crm-api.Dockerfile" ] || { echo "Rode na pasta raiz do repositório (gl12-marketing-control)."; exit 1; }

DRY="${DRY_RUN:-0}"
SA="crm-api-runtime@${P}.iam.gserviceaccount.com"
IMAGE="${REGION}-docker.pkg.dev/${P}/crm/${SERVICE}:$(date +%Y%m%d-%H%M%S)"
passo() { printf '\n\033[1m== %s\033[0m\n' "$*"; }
run() { if [ "$DRY" = 1 ]; then printf '  [simulação] %s\n' "$*"; else "$@"; fi; }
tem() { [ "$DRY" = 1 ] && return 1; "$@" >/dev/null 2>&1; }   # testa se algo já existe (na simulação, supõe que não)
FB() { npx --yes firebase-tools@15.40.0 "$@"; }

passo "0/9 Conferindo ferramentas e acesso ao projeto"
for c in gcloud node npm curl; do command -v "$c" >/dev/null || { echo "Falta '$c'. Use o Cloud Shell."; exit 1; }; done
if [ "$DRY" != 1 ]; then
  gcloud projects describe "$P" --format='value(projectId)' >/dev/null || { echo "Sem acesso ao projeto '$P' com esta conta."; exit 1; }
  BILL=$(gcloud billing projects describe "$P" --format='value(billingEnabled)' 2>/dev/null || echo "?")
  if [ "$BILL" = "?" ]; then echo "Aviso: não consegui conferir o faturamento; se o Cloud Run recusar, ative o plano Blaze no console."
  elif [ "$BILL" != "True" ]; then
    echo "O projeto '$P' está sem faturamento (plano Blaze). O Cloud Run exige o Blaze."
    echo "Isso é decisão sua: ative em https://console.firebase.google.com/project/${P}/usage/details"
    echo "(e crie um alerta de orçamento). Depois rode este script de novo. Nada foi alterado."
    exit 1
  fi
fi

cat <<EOF

Vai publicar o CRM ${ED^^} no projeto ${P}:
  - liga as APIs do Cloud Run, Cloud Build, Artifact Registry, Firestore e Authentication
  - cria (se faltar): Firestore em ${REGION}, login por e-mail/senha, app Web do Firebase,
    conta de serviço ${SA} (só Firestore + Authentication)
  - envia regras e índices do Firestore
  - monta a API no Cloud Build e publica no Cloud Run '${SERVICE}' (0 a 3 instâncias)
  - monta o site e publica no Firebase Hosting
  Endereço final: https://${P}.web.app${PATHLOGIN}
EOF
if [ "$DRY" != 1 ]; then read -r -p $'\nDigite PUBLICAR para continuar: ' OK; [ "$OK" = "PUBLICAR" ] || { echo "Cancelado. Nada foi alterado."; exit 1; }; fi
run gcloud config set project "$P" --quiet

passo "1/9 Ligando as APIs"
run gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  firestore.googleapis.com identitytoolkit.googleapis.com firebase.googleapis.com iam.googleapis.com --project "$P"

passo "2/9 Firebase no projeto"
if [ "$DRY" != 1 ] && ! FB projects:list --json >/dev/null 2>&1; then
  echo "O Firebase CLI não conseguiu usar o seu login. Rode: npx --yes firebase-tools@15.40.0 login --no-localhost"
  echo "e depois este script de novo."; exit 1
fi
firebase_no_projeto() { [ "$DRY" = 1 ] && return 1; FB projects:list --json 2>/dev/null | grep -q "\"projectId\": \"$P\""; }
firebase_no_projeto || run FB projects:addfirebase "$P"

passo "3/9 Firestore (${REGION})"
tem gcloud firestore databases describe --database='(default)' --project "$P" || \
  run gcloud firestore databases create --location="$REGION" --type=firestore-native --project "$P"

passo "4/9 Login por e-mail e senha"
TOKEN() { gcloud auth print-access-token; }
if [ "$DRY" = 1 ]; then echo "  [simulação] ativar Authentication e o provedor e-mail/senha"; else
  curl -s -X POST -H "Authorization: Bearer $(TOKEN)" -H "x-goog-user-project: $P" \
    "https://identitytoolkit.googleapis.com/v2/projects/${P}/identityPlatform:initializeAuth" >/dev/null || true
  if ! curl -sf -X PATCH -H "Authorization: Bearer $(TOKEN)" -H "x-goog-user-project: $P" -H "Content-Type: application/json" \
      -d '{"signIn":{"email":{"enabled":true,"passwordRequired":true}}}' \
      "https://identitytoolkit.googleapis.com/admin/v2/projects/${P}/config?updateMask=signIn.email" >/dev/null; then
    echo "  Não consegui ligar sozinho. Abra https://console.firebase.google.com/project/${P}/authentication/providers,"
    echo "  clique em 'E-mail/senha' → Ativar → Salvar, e rode o script de novo."; exit 1
  fi
fi

passo "5/9 Conta de serviço da API (sem chave)"
tem gcloud iam service-accounts describe "$SA" --project "$P" || \
  run gcloud iam service-accounts create crm-api-runtime --display-name="API do CRM (Cloud Run)" --project "$P"
for role in roles/datastore.user roles/firebaseauth.admin; do
  run gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:${SA}" --role="$role" --condition=None --quiet >/dev/null
done

passo "6/9 Regras e índices do Firestore"
run FB deploy --only firestore -c "packages/crm-core/firebase/firebase.${ED}.json" --project "$P" --non-interactive

passo "7/9 API: montar no Cloud Build e publicar no Cloud Run"
tem gcloud artifacts repositories describe crm --location="$REGION" --project "$P" || \
  run gcloud artifacts repositories create crm --repository-format=docker --location="$REGION" --project "$P"
run gcloud builds submit --config deploy/cloudbuild.crm.yaml --substitutions="_APP=${APP},_IMAGE=${IMAGE}" --project "$P" .
ENVV="^@^NODE_ENV=production@FIREBASE_PROJECT_ID=${P}@TRUST_PROXY=2@TRUST_PROXY_DEBUG=1@CORS_ORIGINS=https://${P}.web.app,https://${P}.firebaseapp.com"
run gcloud run deploy "$SERVICE" --image "$IMAGE" --region "$REGION" --service-account "$SA" \
  --allow-unauthenticated --min-instances 0 --max-instances 3 --memory 512Mi --set-env-vars "$ENVV" --project "$P" --quiet

passo "8/9 Site: configuração pública do Firebase e build"
if [ "$DRY" = 1 ]; then echo "  [simulação] criar app Web (se faltar), gravar ${WEB}/.env.production.local, npm ci e build"; else
  APPID=$(FB apps:list WEB --project "$P" --json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const r=JSON.parse(s).result||[];process.stdout.write(r[0]?r[0].appId:'')})")
  if [ -z "$APPID" ]; then
    FB apps:create WEB "CRM ${ED}" --project "$P" --non-interactive >/dev/null
    APPID=$(FB apps:list WEB --project "$P" --json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{process.stdout.write((JSON.parse(s).result||[])[0].appId)})")
  fi
  FB apps:sdkconfig WEB "$APPID" --project "$P" --json | node -e "
    let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{
      const c=JSON.parse(s).result.sdkConfig; const m={API_KEY:c.apiKey,AUTH_DOMAIN:c.authDomain,PROJECT_ID:c.projectId,STORAGE_BUCKET:c.storageBucket,MESSAGING_SENDER_ID:c.messagingSenderId,APP_ID:c.appId};
      if(!c.apiKey||c.projectId!=='$P'){console.error('Configuração do app Web inesperada.');process.exit(1)}
      require('fs').writeFileSync('${WEB}/.env.production.local','# Gerado por deploy/publicar-crm.sh (valores públicos do app Web; não são segredo)\n'+Object.entries(m).map(([k,v])=>'VITE_FIREBASE_'+k+'='+v).join('\n')+'\n')})"
  npm ci --no-audit --no-fund
  npm -w "$WEBWS" run build
fi

passo "9/9 Publicar o site no Firebase Hosting"
( cd "$WEB" && run FB deploy --only hosting --project "$P" --non-interactive )

cat <<EOF

Pronto. CRM ${ED^^}: https://${P}.web.app${PATHLOGIN}

Primeiro acesso (rode aqui mesmo, no Cloud Shell; usa o seu login, sem chave):
EOF
if [ "$ED" = privado ]; then cat <<EOF
  export FIREBASE_USE_ADC=1 FIREBASE_PROJECT_ID=${P} GOOGLE_CLOUD_QUOTA_PROJECT=${P}
  (cd apps/api && npx tsx scripts/seed-privado.ts --projeto-real)
  (cd apps/api && npx tsx scripts/create-first-user.ts --email=<seu e-mail> --role=admin --companies=gl12-studios,gl12-consulting,surgilar)
EOF
else cat <<EOF
  1) Crie sua conta em https://${P}.web.app${PATHLOGIN} e copie o seu uid (console do Firebase → Authentication).
  2) gcloud run services update ${SERVICE} --region ${REGION} --update-env-vars PLATFORM_ADMIN_UIDS=<seu uid> --project ${P}
EOF
fi
cat <<EOF

Depois de abrir o site uma vez, confira o TRUST_PROXY (docs/CRM_SEGURANCA.md, seção 3) e apague o TRUST_PROXY_DEBUG:
  gcloud run services update ${SERVICE} --region ${REGION} --remove-env-vars TRUST_PROXY_DEBUG --project ${P}
EOF
