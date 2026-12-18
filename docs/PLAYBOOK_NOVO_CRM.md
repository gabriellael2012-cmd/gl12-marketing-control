# Playbook: montar o CRM de um novo cliente

Atualizado em 17/12/2026. Para quem vai montar o CRM de um cliente da GL12 a partir da base.

O "CRM Universal" não é um produto aberto para qualquer pessoa. Ele é a **base** que a GL12 usa para montar
um CRM sob medida para cada cliente. O código é o mesmo para todos (`packages/crm-core` no servidor,
`packages/crm-ui` na tela). O que muda de um cliente para outro é **configuração e dados**. Se for preciso
mexer no código para atender um cliente, a mudança vale para todos e entra com teste, como qualquer melhoria.

Técnico: `docs/CRM_BACKEND.md`. Produto: `docs/CRM_PRODUTO.md`. Contrato da API: `packages/crm-contract`.
Exemplo de funil bem pensado: `docs/crm-funis/` (os funis do CRM Privado, aprovados pelo dono).

## 1. Antes de começar: o que pedir ao cliente

- Nome da empresa como deve aparecer, cor principal (hex, ex.: `#0F766E`) e logo (endereço `https://`).
- E-mail de quem vai ser o primeiro administrador.
- Como ele vende hoje: por quais passos um cliente passa até comprar ou desistir. Isso vira o funil.
- Quantos dias parado em cada etapa já é sinal de alerta.
- Etiquetas que ele usa e os motivos de perda mais comuns.
- O texto de consentimento que ele usa para poder contatar os clientes (LGPD).

Nada disso é inventado. O que o cliente não souber fica em branco, ou entra como sugestão que ele revisa.

## 2. Onde o CRM do cliente vai morar

Existem duas opções, e as duas usam exatamente o mesmo código. A escolha é técnica e comercial e fica com o
dono. Este documento não define preço nem forma de cobrança.

### Opção A: um projeto Firebase só do cliente

Cada cliente tem o seu projeto Firebase (usuários e banco próprios) e o seu servidor
(`apps/crm-universal-api` publicado com as credenciais daquele projeto).

- Prós: isolamento máximo, um problema num cliente não chega aos outros; dá para entregar o projeto ao
  cliente se ele quiser sair; a conta do Google fica separada por cliente; backup e exclusão são simples.
- Contras: mais trabalho para criar e manter (um deploy, regras, índices e monitoramento por cliente);
  cada atualização da base precisa ser publicada em cada projeto.

### Opção B: uma empresa dentro do CRM Universal compartilhado

Um projeto Firebase e um servidor para todos; cada cliente é uma empresa (`companyId`) criada pelo
administrador da plataforma.

- Prós: criar um cliente leva minutos (`POST /platform/companies` ou o script abaixo); uma atualização vale
  para todos de uma vez; infraestrutura menor.
- Contras: os dados de todos ficam no mesmo banco, separados pela checagem de empresa no servidor (testada,
  mas é uma camada só); um incidente ou limite de uso afeta todos; quando um cliente sai, os dados dele
  precisam ser exportados.

Nas duas opções, o CRM da própria GL12 (edição privada) continua num projeto separado. Nunca misturar.

## 3. Passo a passo

1. **Rodar os testes da base** (seção 6). Tudo verde antes de começar.
2. **Opção A**: criar o projeto Firebase do cliente (com autorização do dono), publicar `firestore.rules` e
   `firestore.indexes.json` de `packages/crm-core/firebase/` nesse projeto e configurar o servidor (seção 5).
   **Opção B**: confirmar que o seu uid está em `PLATFORM_ADMIN_UIDS`.
3. **Criar a empresa** com nome, cor, logo e modelo de funil, pela tela de administração da plataforma ou
   pelo script. O script roda por padrão só no emulador; em projeto real exige `--projeto-real` e autorização:
   ```bash
   cd apps/crm-universal-api
   npm run novo-cliente -- --nome="Nome do Cliente" --email-admin=admin@cliente.com.br --funil=vendas --cor=#0F766E
   ```
   Opções: `--logo=https://...`, `--nome-exibido="..."`. Modelos de funil: `vendas`, `servicos`, `pedidos`,
   `vazio`. O funil do modelo nasce marcado como sugestão (`suggested: true`) até alguém revisar no app.

   **Motivos de perda padrão.** A empresa já nasce com uma lista de motivos de perda do modelo escolhido
   (gravada em `crm_settings/{empresa}.lostReasons`, na mesma criação e com auditoria). São categorias de
   processo, iguais para qualquer cliente daquele modelo, não dado comercial:

   | Modelo | Motivos com que a empresa começa |
   |---|---|
   | `vendas` | Achou o preço alto · Fechou com outro fornecedor · Sem orçamento no momento · Parou de responder · O prazo não atendeu · Decidiu deixar para depois |
   | `servicos` | Achou o preço alto · Fechou com outro profissional ou empresa · Sem orçamento no momento · Parou de responder · O prazo não atendeu · Decidiu deixar para depois |
   | `pedidos` | Achou o preço alto · Frete ou prazo de entrega não atendeu · Comprou em outro lugar · Parou de responder · Produto, tamanho ou cor indisponível · Desistiu da compra |
   | `vazio` | nenhum: ao perder um negócio, a pessoa escreve o motivo |

   A janela "Marcar como perdido" mostra a lista e sempre tem "Outro motivo…", que abre um campo de texto
   livre (por isso "Outro" não entra na lista). O admin do cliente edita, remove ou acrescenta motivos em
   Configurações → Motivos de perda; a lista padrão só vale na criação e nunca é regravada depois. A fonte é
   `PIPELINE_TEMPLATES` em `packages/crm-core/src/editions.ts`; mudar ali afeta só empresas criadas depois.
4. **Mandar o convite.** O script e a tela mostram um código. Copie e mande ao cliente por um canal seu: o
   sistema não envia e-mail nem mensagem. O convite vale 7 dias e só funciona com login no e-mail convidado,
   já verificado.
5. **Ajustar com o cliente**, na tela de Configurações (ele é admin da empresa dele): etapas e nomes do
   funil, dias de alerta por etapa, modelos de mensagem, etiquetas, motivos de perda, origens de conteúdo,
   esconder valores do atendente, equipe e convites. Para a regra "proposta sem retorno" funcionar, a etapa
   de proposta precisa ter "proposta" ou "orçamento" no nome.
6. **Conferir com o cliente** usando um contato com nome claramente de teste ("Maria Teste"), e apagar depois.
7. **Passar pelo checklist de segurança** (seção 7) antes de dizer que está pronto.

## 4. O que é configuração e o que nunca vai para o código

Configuração fica no banco, por empresa, e é editável pela tela:

| O quê | Onde |
|---|---|
| Nome exibido, cor, logo | `crm_settings/{empresa}.branding` |
| Funil: etapas, tipo (aberta/ganha/perdida), dias parado, modelo de mensagem | `crm_pipelines` |
| Etiquetas, motivos de perda, dias parado padrão, esconder valores | `crm_settings/{empresa}` |
| Origens de conteúdo (vídeos, posts, anúncios) | `crm_content_sources` |
| Equipe e papéis (admin, gestor, atendente) | `users/{uid}.companyRoles` + convites |

Nunca no código, em commit, em documento versionado ou em mensagem de chat:

- Nome, cor, logo ou funil de um cliente específico. Isso é configuração.
- Dados de clientes: contatos, negócios, valores, resultados.
- Credenciais: conta de serviço do Firebase, chaves de API, senhas. Só no gerenciador de segredos.
- Dados de exemplo apresentados como reais. Tela sem dado mostra vazio.

A exceção é a edição privada (o CRM da própria GL12), em que as 3 empresas, as marcas e os funis aprovados
ficam no código de propósito.

Campos extras por cliente (ex.: "tamanho da empresa") ainda não existem na base. Se um cliente precisar,
o campo entra na base, para todos, opcional e com teste.

## 5. Variáveis de ambiente do servidor do cliente

Tabela completa em `docs/CRM_BACKEND.md`. As que importam na entrega:

- `FIREBASE_SERVICE_ACCOUNT`: segredo, só no gerenciador de segredos.
- `CORS_ORIGINS`: o endereço exato do site do CRM.
- `PLATFORM_ADMIN_UIDS`: quem pode criar empresas (opção B).
- `EMAIL_VERIFICATION_EXEMPT_UIDS`: normalmente vazio no servidor de cliente.
- `NODE_ENV=production` e `TRUST_PROXY` = número de proxies na frente (Hosting → Cloud Run: em geral `2`; confirme no 1º deploy com `TRUST_PROXY_DEBUG=1`, ver `docs/CRM_SEGURANCA.md`).

## 6. Como rodar os testes

Tudo roda no emulador do Firebase, sem credencial real e sem rede externa.

```bash
# as duas edições (núcleo + servidor privado + servidor universal + regras)
cd apps/api && PATH=$PWD/node_modules/.bin:$PWD/../../node_modules/.bin:$PATH npm test
cd apps/crm-universal-api && PATH=$PWD/../api/node_modules/.bin:$PWD/../../node_modules/.bin:$PATH npm test

# tipos
cd packages/crm-core && npx tsc --noEmit -p .
cd apps/crm-universal-api && npx tsc --noEmit -p .
```

Se as portas do emulador estiverem ocupadas por outro emulador aberto, rode o da universal (portas 8180/9199)
ou feche o outro antes.

Entre outras coisas, os testes conferem: uma empresa nunca lê nem conta dados de outra; cada papel só faz o
que pode; atendente só vê o que é dele; auditoria sem dados pessoais; convites; e que toda consulta tem
índice declarado em `firestore.indexes.json`.

## 7. Checklist de segurança antes de entregar

- [ ] Testes das duas edições passando e typecheck limpo, na versão que vai ser publicada.
- [ ] Projeto Firebase certo (opção A: só do cliente; nunca o da GL12).
- [ ] `firestore.rules` publicado é o de `packages/crm-core/firebase` (nega todo acesso direto do navegador).
- [ ] `firestore.indexes.json` publicado no mesmo projeto.
- [ ] `FIREBASE_SERVICE_ACCOUNT` só no gerenciador de segredos; nenhuma credencial em arquivo versionado.
- [ ] `CORS_ORIGINS` só com o endereço do site do CRM (sem `*` e sem localhost em produção).
- [ ] `NODE_ENV=production`.
- [ ] `PLATFORM_ADMIN_UIDS` só com quem pode criar empresas; `EMAIL_VERIFICATION_EXEMPT_UIDS` vazio, salvo decisão do dono.
- [ ] Primeiro admin entrou pelo convite, com e-mail verificado; convites que sobraram foram revogados.
- [ ] Nenhum dado de teste ficou no banco do cliente.
- [ ] Funil e mensagens revisados com o cliente.
- [ ] Cliente sabe que o sistema não envia mensagem sozinho: "Abrir no WhatsApp" só abre o app com o texto.
- [ ] Deploy feito só com autorização expressa do dono.
