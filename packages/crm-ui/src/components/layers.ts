/** Pilha de camadas abertas (diálogos, painéis): Esc fecha só a de cima; atalhos globais checam se há camada aberta. */
export const layerStack: string[] = []
export const hasOpenLayer = () => layerStack.length > 0
