# Imagem da API dos CRMs (Cloud Run). Uma imagem por edição:
#   APP=api                -> CRM Privado (gl12-crm-api)
#   APP=crm-universal-api  -> CRM Universal (crm-universal-api)
# Construir na raiz do repositório:  docker build -f deploy/crm-api.Dockerfile --build-arg APP=api -t gl12-crm-api .
# O servidor vira um arquivo só (esbuild); o firebase-admin fica de fora do pacote e é instalado na versão travada.
# A imagem não contém chave nenhuma: no Cloud Run o servidor usa a credencial do próprio serviço (modo Google Cloud).

FROM public.ecr.aws/docker/library/node:22-slim AS build
ARG APP
WORKDIR /src
COPY package.json package-lock.json ./
COPY packages ./packages
COPY apps ./apps
RUN test -n "$APP" && test -f "apps/$APP/src/index.ts"
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund -w @gl12/crm-core -w "$APP"
RUN npm install --no-save --ignore-scripts --no-audit --no-fund esbuild@0.28.2
RUN npx esbuild "apps/$APP/src/index.ts" --bundle --platform=node --format=esm --target=node22 \
      --external:firebase-admin --outfile=/out/server.mjs --log-level=warning \
      --banner:js='import{createRequire as __cr}from"module";const require=__cr(import.meta.url);'
RUN node -e "const fs=require('fs');const v=JSON.parse(fs.readFileSync('node_modules/firebase-admin/package.json','utf8')).version;fs.writeFileSync('/out/package.json',JSON.stringify({name:'crm-api-run',private:true,type:'module',dependencies:{'firebase-admin':v}}))"

FROM public.ecr.aws/docker/library/node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /out/package.json ./
RUN npm install --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY --from=build /out/server.mjs ./
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
