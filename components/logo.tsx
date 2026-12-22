export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo flex items-center gap-2">
      <svg className="logo-mark h-10 w-10" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="currentColor" className="text-crimson" />
        <circle cx="32" cy="16" r="8" fill="#FFC83D" />
        <circle cx="48" cy="32" r="8" fill="#FFC83D" />
        <circle cx="32" cy="48" r="8" fill="#FFC83D" />
        <circle cx="16" cy="32" r="8" fill="#FFC83D" />
        <circle cx="32" cy="32" r="6" fill="#FFF6EC" />
      </svg>
      {compact ? null : (
        <span className="leading-none">
          <span className="block text-xl font-black tracking-tight">Rangbaaz</span>
          <span className="block text-[10px] font-extrabold uppercase tracking-[0.22em] text-muted">Atelier</span>
        </span>
      )}
    </span>
  );
}
