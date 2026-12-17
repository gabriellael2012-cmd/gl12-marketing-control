/** Junta classes CSS ignorando valores falsos. */
export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
