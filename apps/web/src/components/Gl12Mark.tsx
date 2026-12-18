/** Marca do CRM privado (produto da GL12 Consulting): o ícone oficial da GL12 Consulting (public/marca, otimizado). */
export default function Gl12Mark() {
  return (
    <span aria-hidden className="inline-flex size-12 overflow-hidden rounded-xl bg-[#E8322F] shadow-subtle ring-1 ring-black/5">
      <img
        src="/marca/gl12-consulting-icone-128.webp"
        srcSet="/marca/gl12-consulting-icone-64.webp 64w, /marca/gl12-consulting-icone-128.webp 128w, /marca/gl12-consulting-icone-256.webp 256w"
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
