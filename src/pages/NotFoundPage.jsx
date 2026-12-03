import { Link, useRouteError } from 'react-router-dom'
export default function NotFoundPage() {
  const error = useRouteError()
  return <div className="mx-auto max-w-xl px-6 py-24 text-center"><h1 className="text-3xl font-bold text-[#131b2e]">Page not found</h1>
    <p className="mt-3 text-[#464555]">{error?.statusText || error?.message || 'The page does not exist.'}</p>
    <Link className="mt-6 inline-block rounded-lg bg-[#4f46e5] px-5 py-3 text-sm font-bold text-white shadow-md" to="/">Back to home</Link></div>
}
