export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7C5CFC]/15 text-[#7C5CFC]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#F8FAFC]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-[#94A3B8]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
