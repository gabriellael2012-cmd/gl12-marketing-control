/** Marca GL12 na tela de entrada: o "G" da logo oficial da GL12 Studios, recortado só com CSS. */
export default function Gl12Mark() {
  return (
    <span aria-hidden className="inline-flex size-12 overflow-hidden rounded-xl bg-[#0C4BFD] shadow-subtle ring-1 ring-black/5">
      <img
        src="/marca/gl12-studios-logo.png"
        alt=""
        className="size-full object-cover"
        style={{ objectPosition: '50% 40%', transform: 'scale(1.5)', transformOrigin: '50% 40%' }}
        decoding="async"
      />
    </span>
  )
}
