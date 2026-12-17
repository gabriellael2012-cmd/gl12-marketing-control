import { initFirebaseFromEnv } from '@gl12/crm-core'
import { createApp } from './app.js'

const fb = initFirebaseFromEnv()
if (!fb.ok) console.error(`Firebase Admin não configurado: ${fb.reason}`)
else if (fb.mode === 'emulator') console.log(`Firebase Admin em modo EMULADOR (projeto ${fb.projectId}).`)

const port = Number(process.env.PORT ?? 3002)
createApp(fb).listen(port, () => {
  console.log(`CRM Universal API rodando na porta ${port}`)
})
