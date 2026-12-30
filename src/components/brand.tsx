/** Toits en dents de scie d'une usine, sur une ligne qui file : l'atelier et le flux. */
export function Mark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="9" fill="#ffc629" />
      <path d="M8 25V16l8-5v5l8-5v5l8-5v14z" fill="#06282b" />
      <path d="M8 30.5h24" stroke="#06282b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Brand() {
  return <span className="flex items-center gap-3"><Mark /><span className="leading-tight"><span className="block font-display text-xl font-bold text-white">IndustrialFlow</span><span className="block text-sm text-petrol-200">Administration</span></span></span>;
}
