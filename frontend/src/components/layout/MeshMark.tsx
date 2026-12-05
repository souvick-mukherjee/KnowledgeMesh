export function MeshMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 3.2 20.2 8v8L12 20.8 3.8 16V8L12 3.2Z"
        fill="none"
        stroke="#a5b4fc"
        strokeWidth="1.5"
      />
      <path
        d="M12 3.2v17.6M3.8 8 12 12.4 20.2 8"
        fill="none"
        stroke="#e7e9ee"
        strokeWidth="1.5"
      />
    </svg>
  )
}
