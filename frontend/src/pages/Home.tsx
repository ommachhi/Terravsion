import { Link } from 'react-router-dom'

const highlights = [
  {
    title: 'Real satellite comparisons',
    description: 'Inspect historical imagery across decades with side-by-side and swipe views.',
  },
  {
    title: 'AI change detection',
    description: 'Surface urban growth, vegetation loss, water shifts, and new construction fast.',
  },
  {
    title: 'Map-first workflow',
    description: 'Search a place, set years, and move into analysis without extra friction.',
  },
]

function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute right-0 top-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.18),transparent_40%),linear-gradient(to_bottom,rgba(2,6,23,0.2),rgba(2,6,23,0.92))]" />
      </div>

      <main className="mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-6 py-8 lg:px-10">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-cyan-300/80">TerraVision</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">See how places changed over time.</h1>
          </div>
          <nav className="flex gap-3 text-sm">
            <Link className="rounded-full border border-white/10 px-4 py-2 text-white/80 transition hover:border-cyan-400/50 hover:text-white" to="/explore">
              Explore
            </Link>
            <Link className="rounded-full bg-cyan-500 px-4 py-2 font-medium text-slate-950 transition hover:bg-cyan-400" to="/dashboard">
              Dashboard
            </Link>
          </nav>
        </header>

        <section className="grid items-center gap-10 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <p className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.35em] text-cyan-200">
              Historical satellite intelligence
            </p>
            <h2 className="mt-6 max-w-3xl text-5xl font-semibold leading-tight tracking-tight sm:text-6xl xl:text-7xl">
              Track urban growth, landscape loss, and new development with a single search.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              TerraVision combines historical imagery, map interaction, and AI analysis so you can compare two moments in time and understand what changed.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/explore"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-200"
              >
                Start exploring
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center rounded-full border border-white/15 px-6 py-3 font-semibold text-white/90 transition hover:border-white/30 hover:bg-white/5"
              >
                Open dashboard
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl shadow-cyan-950/30 backdrop-blur">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
              <div className="border-b border-white/10 px-4 py-3 text-sm text-slate-300">Preview</div>
              <div className="grid gap-4 p-4">
                <div className="rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/10 p-4">
                  <div className="text-sm text-slate-300">New York City</div>
                  <div className="mt-2 text-2xl font-semibold">2000 → 2024</div>
                  <div className="mt-3 text-sm text-emerald-300">Urban growth +12.5%</div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-slate-950 px-4 py-5">
                    <div className="text-sm text-slate-400">Vegetation loss</div>
                    <div className="mt-2 text-3xl font-semibold text-amber-300">8.3%</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950 px-4 py-5">
                    <div className="text-sm text-slate-400">Confidence</div>
                    <div className="mt-2 text-3xl font-semibold text-cyan-300">94%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 pb-4 md:grid-cols-3">
          {highlights.map((item) => (
            <article key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}

export default Home

