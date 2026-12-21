// @gl12/crm-core — núcleo do CRM (servidor). Usado pelo CRM Privado (apps/api) e pelo CRM Universal
// (apps/crm-universal-api). Os formatos da API ficam em @gl12/crm-contract.
export { createCrmRouter, type CrmRouterOptions } from './router.js'
export { assertRecentLogin, createRequireAuth, RECENT_LOGIN_MAX_AGE_SEC, userFromDoc, type VerifiedToken, type VerifyIdToken } from './auth.js'
export { describeError, logError, redactPII } from './log.js'
export { appCheckGuard, applyHttpHardening, cors, crmErrorHandler, parseOrigins, parseTrustProxy, rateLimiter, securityHeaders, DEV_ORIGINS } from './http.js'
export { initFirebaseFromEnv, parseServiceAccount, parseUidList, type FirebaseFromEnv } from './firebase-env.js'
export { PRIVATE_COMPANIES, PIPELINE_TEMPLATES, PRIVATE_PIPELINE_SUGGESTIONS, PRIVATE_LOST_REASONS, type FixedCompany } from './editions.js'
export { PRIVATE_FUNNEL_PROPOSALS, type FunnelProposal, type FunnelStageProposal } from './funis-privados.js'
export { seedPrivateCompanies, createCompany, provisionCompany } from './platform.js'
export { addServerlessMember, seedServerless, type ServerlessOwner, type SeedReport } from './serverless-seed.js'
export { can, assertCan, resolveActor, rolesFromUserDoc, isRole, visibleTo, type Action } from './permissions.js'
export { crmRepo, maskForAudit, PII_MASK, type CrmRepo } from './repo.js'
export { rolesWrite } from './team.js'
export { businessDayBounds } from './time.js'
export { parseCompanyCreate } from './validate.js'
export {
  AUDIT_COLLECTION,
  CRM_COLLECTIONS,
  USERS_COLLECTION,
  CrmError,
  type Actor,
  type AuthenticatedUser,
  type CrmCollection,
} from './types.js'
