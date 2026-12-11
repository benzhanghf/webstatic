import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'Who we are and how Central Point Realty works with you.',
};

const VALUES = [
  {
    title: 'Honest advice',
    description: 'We tell you what a property is worth — even when it is not what you hoped.',
  },
  {
    title: 'Local knowledge',
    description: 'We live and work in the areas we sell in, and our pricing reflects that.',
  },
  {
    title: 'Clear communication',
    description: 'You will always know where things stand. No chasing, no surprises.',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold text-brand sm:text-4xl">About Central Point Realty</h1>
      <p className="mt-6 max-w-2xl leading-relaxed text-slate-600">
        Central Point Realty is an independent agency built on one idea: property decisions are
        life decisions, and they deserve straight answers. Whether you are buying your first
        home, selling an investment or looking for a property manager who actually reports back,
        we are here to make the process simple.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {VALUES.map((value) => (
          <div key={value.title} className="rounded-xl bg-slate-50 p-6">
            <h2 className="font-semibold text-brand">{value.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{value.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-slate-200 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-brand">Our numbers</h2>
        <dl className="mt-6 grid grid-cols-1 gap-6 text-center sm:grid-cols-3">
          <div>
            <dt className="text-sm text-slate-500">Years in the local market</dt>
            <dd className="mt-1 text-3xl font-bold text-brand">10+</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Properties sold</dt>
            <dd className="mt-1 text-3xl font-bold text-brand">500+</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Client satisfaction</dt>
            <dd className="mt-1 text-3xl font-bold text-brand">98%</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
