const REQUIRED_VARS = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID']

export default function FirebaseNotConfigured() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg p-6 text-center text-fg">
      <h1 className="text-xl font-semibold">O login ainda não está configurado</h1>
      <p className="max-w-md text-sm text-muted">
        Faltam as variáveis do Firebase do CRM Universal (projeto separado do CRM Privado). Configure-as no ambiente — nunca em arquivo
        versionado — e reinicie o servidor. Para testar localmente, use VITE_USE_EMULATORS=true.
      </p>
      <ul className="font-mono text-sm text-muted">
        {REQUIRED_VARS.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </main>
  )
}
