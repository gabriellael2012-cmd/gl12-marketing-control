import { createApp } from './app.js'
import { firebase } from './lib/firebase.js'

const port = Number(process.env.PORT ?? 3001)

createApp(firebase).listen(port, () => {
  console.log(`GL12 Marketing Control API (CRM Privado) rodando na porta ${port}`)
})
