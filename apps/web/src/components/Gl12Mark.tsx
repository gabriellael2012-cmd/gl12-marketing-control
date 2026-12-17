/** Marca GL12 na tela de entrada: o "G" da logo oficial da GL12 Studios (ícone otimizado de public/marca). */
export default function Gl12Mark() {
  return (
    <span aria-hidden className="inline-flex size-12 overflow-hidden rounded-xl bg-[#0C4BFD] shadow-subtle ring-1 ring-black/5">
      <img
        src="/marca/gl12-studios-icone-128.webp"
        srcSet="/marca/gl12-studios-icone-64.webp 64w, /marca/gl12-studios-icone-128.webp 128w, /marca/gl12-studios-icone-256.webp 256w"
        sizes="48px"
        width={48}
        height={48}
        alt=""
        className="size-full object-cover"
        decoding="async"
      />
    </span>
  )
}
