export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-[#7C5CFC]/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#7C5CFC] border-r-[#22D3EE]" />
      </div>
      {label && <p className="text-sm text-[#94A3B8]">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1020]">
        {content}
      </div>
    );
  }
  return content;
}
