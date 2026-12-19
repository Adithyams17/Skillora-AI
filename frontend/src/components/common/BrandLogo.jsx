import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${iconSize} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#7C5CFC] to-[#22D3EE] p-[1px] shadow-glow transition-transform duration-200 group-hover:scale-105`}
      >
        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#0B1020]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2L14.8 8.2L21 11L14.8 13.8L12 20L9.2 13.8L3 11L9.2 8.2L12 2Z"
              stroke="url(#skilloraGrad)"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="11" r="2.2" fill="#22D3EE" />
            <defs>
              <linearGradient id="skilloraGrad" x1="3" y1="2" x2="21" y2="20" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7C5CFC" />
                <stop offset="1" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`${textSize} font-display font-bold tracking-tight text-[#F8FAFC]`}>
          Skillora
        </span>
        <span className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">AI</span>
      </div>
    </Link>
  );
}
