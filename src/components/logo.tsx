export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-display text-2xl font-extrabold">
      <svg aria-hidden width="36" height="36" viewBox="0 0 40 40">
        <rect width="40" height="40" rx="10" fill="#14213d" />
        <path d="M11 29C11 17 29 23 29 11" fill="none" stroke="#fca311" strokeWidth="4" strokeLinecap="round" />
        <circle cx="11" cy="29" r="4" fill="#f8f9fa" />
        <rect x="25" y="7" width="8" height="8" rx="1.5" fill="#f8f9fa" />
      </svg>
      Reflux
    </span>
  );
}