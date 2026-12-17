/** localStorage tolerante a falhas (modo privado, cota, SSR). Guarda só preferências, nunca dados de clientes. */
export const storage = {
  get(key: string): string | null {
    try {
      return typeof localStorage === 'undefined' ? null : localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value)
    } catch {
      /* sem persistência: segue sem lembrar */
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key)
    } catch {
      /* idem */
    }
  },
}
