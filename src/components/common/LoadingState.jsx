export default function LoadingState({ label = 'Loading...' }) {
  return <div className="flex min-h-32 items-center justify-center gap-3 text-sm text-[#464555]" role="status">
    <span className="size-5 animate-spin rounded-full border-2 border-[#c3c0ff] border-t-[#4f46e5]" />{label}
  </div>
}