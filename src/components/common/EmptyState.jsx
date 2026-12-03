export default function EmptyState({ title = 'Nothing here yet', description }) {
  return <div className="rounded-xl border border-dashed border-[#c7c4d8] bg-white px-6 py-10 text-center">
    <h2 className="font-semibold text-[#131b2e]">{title}</h2>
    {description && <p className="mt-2 text-sm text-[#464555]">{description}</p>}
  </div>
}