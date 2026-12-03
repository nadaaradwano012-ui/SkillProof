export default function ErrorState({ message = 'Something went wrong.' }) {
  return <div className="rounded-xl border border-[#ffdad6] bg-[#ffdad6]/40 px-4 py-3 text-sm text-[#ba1a1a]" role="alert">{message}</div>
}