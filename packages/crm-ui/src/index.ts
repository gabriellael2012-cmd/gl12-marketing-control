/**
 * @gl12/crm-ui — interface do CRM, usada pelas duas edições (Privado e Universal).
 * A edição entrega: URL da API, como obter o token (Firebase Auth), usuário, marca e convites.
 * Importe também o CSS: `@import "<caminho>/packages/crm-ui/src/styles.css";` depois do Tailwind.
 */
export { CrmApp } from './CrmApp'
export { CrmProvider } from './context/CrmContext'
export { type CrmEditionConfig, type CrmUser, useCrmConfig } from './context/crm-context'
export { createCrmClient, CrmApiError, type CrmClient, type CrmClientConfig, errorMessage } from './api/client'
export { PasswordStrengthMeter, RESET_NEUTRAL_MESSAGE, SignInScreen } from './screens/SignIn'
export { VerifyEmailScreen } from './screens/VerifyEmail'
export { PASSWORD_MIN, passwordProblems, passwordStrength } from './lib/password'
export {
  clearSignOutNotice,
  DEFAULT_IDLE_TIMEOUT_MINUTES,
  markActivityNow,
  markVerificationSent,
  peekSignOutNotice,
  VERIFY_RESEND_COOLDOWN_SEC,
} from './lib/session-security'
export { authErrorMessage } from './lib/auth-errors'
export { CompanyMark, type CrmBranding, type LogoCrop } from './components/CompanyMark'
export { applyAccent, accentVars, useColorScheme } from './lib/theme'
