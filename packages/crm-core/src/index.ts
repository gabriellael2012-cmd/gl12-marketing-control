// @gl12/crm-core — núcleo do CRM (servidor). Usado pelo CRM Privado (apps/api) e pelo CRM Universal
// (apps/crm-universal-api). Os formatos da API ficam em @gl12/crm-contract.
export { createCrmRouter, type CrmRouterOptions } from './router.js'
export { createRequireAuth, userFromDoc, type VerifiedToken, type VerifyIdToken } from './auth.js'
export { applyHttpHardening, cors, crmErrorHandler, parseOrigins, rateLimiter, securityHeaders, DEV_ORIGINS } from './http.js'
export { initFirebaseFromEnv, parseServiceAccount, parseUidList, type FirebaseFromEnv } from './firebase-env.js'
export { PRIVATE_COMPANIES, PIPELINE_TEMPLATES, PRIVATE_PIPELINE_SUGGESTIONS, type FixedCompany } from './editions.js'
export { seedPrivateCompanies, createCompany } from './platform.js'
export { can, assertCan, resolveActor, rolesFromUserDoc, isRole, visibleTo, type Action } from './permissions.js'
export { crmRepo, maskForAudit, PII_MASK, type CrmRepo } from './repo.js'
export { rolesWrite } from './team.js'
export { businessDayBounds } from './time.js'
export {
  AUDIT_COLLECTION,
  CRM_COLLECTIONS,
  USERS_COLLECTION,
  CrmError,
  type Actor,
  type AuthenticatedUser,
  type CrmCollection,
} from './types.js'
