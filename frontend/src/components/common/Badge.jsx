const VARIANT_STYLES = {
  purple: 'bg-[#7C5CFC]/15 text-[#A78BFA] border-[#7C5CFC]/30',
  cyan: 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  slate: 'bg-white/[0.06] text-[#94A3B8] border-white/10',
};

export default function Badge({ children, variant = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}
