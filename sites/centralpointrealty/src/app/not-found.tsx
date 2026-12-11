import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center px-4 py-24 text-center">
      <p className="text-6xl font-bold text-accent">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-md text-slate-600">
        The page you are looking for has moved or never existed. Let us get you back on track.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-light"
      >
        Back to home
      </Link>
    </div>
  );
}
