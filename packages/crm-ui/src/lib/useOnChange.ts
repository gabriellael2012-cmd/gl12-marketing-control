import { useState } from 'react'

/**
 * Roda `onChange` DURANTE o render quando `value` muda (ex.: zerar um formulário quando o diálogo abre).
 * É o padrão "ajustar estado quando uma prop muda" da documentação do React: evita o render extra (e o
 * piscar de dados antigos) de fazer o mesmo num useEffect. `onChange` só deve atualizar estado do próprio
 * componente.
 */
export function useOnChange<T>(value: T, onChange: (value: T) => void) {
  const [prev, setPrev] = useState(value)
  if (!Object.is(prev, value)) {
    setPrev(value)
    onChange(value)
  }
}
