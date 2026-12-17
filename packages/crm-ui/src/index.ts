/**
 * @gl12/crm-ui — interface do CRM, usada pelas duas edições (Privado e Universal).
 * A edição entrega: URL da API, como obter o token (Firebase Auth), usuário, marca e convites.
 * Importe também o CSS: `@import "<caminho>/packages/crm-ui/src/styles.css";` depois do Tailwind.
 */
export { CrmApp } from './CrmApp'
export { CrmProvider, type CrmEditionConfig, type CrmUser, useCrmConfig } from './context/CrmContext'
export { createCrmClient, CrmApiError, type CrmClient, type CrmClientConfig, errorMessage } from './api/client'
export { SignInScreen, authErrorMessage } from './screens/SignIn'
export { CompanyMark, type CrmBranding, type LogoCrop } from './components/CompanyMark'
export { applyAccent, accentVars, useColorScheme } from './lib/theme'
