/** Mensagens em português para os códigos de erro do Firebase Auth (sem importar o Firebase aqui). */
export function authErrorMessage(err: unknown): string {
  const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'E-mail ou senha incorretos.'
    case 'auth/invalid-email':
      return 'E-mail inválido.'
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'
    case 'auth/network-request-failed':
      return 'Sem conexão. Verifique a internet e tente de novo.'
    case 'auth/email-already-in-use':
      return 'Já existe uma conta com este e-mail. Entre com a sua senha.'
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Senha fraca: use pelo menos 12 caracteres, misturando palavras, números ou símbolos.'
    case 'auth/requires-recent-login':
      return 'Por segurança, entre de novo para continuar.'
    case 'auth/missing-password':
      return 'Informe a senha.'
    case 'auth/user-disabled':
      return 'Esta conta foi desativada.'
    default:
      return 'Não foi possível entrar. Confira o e-mail e a senha.'
  }
}

/** Falha de rede (a única que o "esqueci minha senha" mostra; o resto vira a mensagem neutra). */
export function isNetworkAuthError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as { code: unknown }).code === 'auth/network-request-failed'
}
