import { useEffect } from 'react'
import { Link } from 'react-router'
import Toastify from 'toastify-js'
import useComboStore from '../stores/useComboStore'

function MyCombosPage() {
  const combos = useComboStore((state) => state.combos)
  const loading = useComboStore((state) => state.loading)
  const error = useComboStore((state) => state.error)
  const fetchCombos = useComboStore((state) => state.fetchCombos)

  useEffect(() => {
    async function loadCombos() {
      try {
        await fetchCombos()
      } catch (requestError) {
        Toastify({
          text: requestError.response?.data?.message || 'Gagal memuat daftar combo. Periksa koneksi dan login Anda.',
          duration: 3000,
          close: true,
          gravity: 'bottom',
          position: 'right',
        }).showToast()
      }
    }

    loadCombos()
  }, [fetchCombos])

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-14">
      <header className="relative mb-10 overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 px-7 py-9 text-white shadow-2xl shadow-black/30 sm:px-10 sm:py-11 lg:px-12">
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
        <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">War room · saved strategies</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">My Combos</h1>
        <p className="mt-2 max-w-xl text-sm text-slate-300">Kumpulan strategi serangan yang siap digunakan untuk setiap target.</p>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4 sm:p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-300/10 text-xl text-amber-200">✦</span>
          <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Battle archive</p><p className="mt-1 text-sm font-semibold text-slate-200">Strategi tersimpan, siap dikerahkan.</p></div>
        </div>
        </div>
      </header>

      {loading && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Memuat combo">
          {[1, 2, 3, 4].map((item) => <div key={item} className="animate-pulse rounded-2xl border border-slate-700 bg-slate-900 p-6"><div className="h-5 w-28 rounded-full bg-slate-700" /><div className="mt-5 h-6 w-3/4 rounded bg-slate-700" /><div className="mt-8 h-10 w-24 rounded-lg bg-slate-800" /></div>)}
        </div>
      )}
      {error && !loading && <div role="alert" className="rounded-2xl border border-rose-400/20 bg-rose-950/40 p-6 text-rose-200"><p className="font-bold">Combo belum dapat dimuat</p><p className="mt-1 text-sm text-rose-200/70">{error}</p></div>}
      {!loading && !error && combos.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/80 px-6 py-12 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-300/20 bg-indigo-400/10 text-2xl text-indigo-200">⌖</span>
          <h2 className="mt-4 text-lg font-bold text-white">Belum ada strategi tersimpan</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">Buat rekomendasi serangan dari data pemain, lalu simpan combo favoritmu di sini.</p>
          <Link to="/" className="mt-5 inline-flex rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-400 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900">Buat combo pertama</Link>
        </div>
      )}

      {!loading && !error && combos.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {combos.map((combo) => (
            <article key={combo.id} className="group flex min-h-56 flex-col justify-between gap-6 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-900/80 p-6 shadow-lg shadow-black/20 transition hover:-translate-y-1 hover:border-indigo-400/40 hover:shadow-indigo-950/40 sm:p-7">
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs font-bold text-amber-200">TH {combo.townHall}</span>
                  <span className="rounded-full border border-indigo-300/20 bg-indigo-300/10 px-3 py-1 text-xs font-semibold text-indigo-200">{combo.mode}</span>
                  <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">{combo.baseType}</span>
                </div>
                <h2 className="mt-4 text-xl font-bold tracking-tight text-white">{combo.title}</h2>
                <p className="mt-2 text-sm text-slate-400">{Array.isArray(combo.army) ? combo.army.length : 0} troops <span className="mx-1 text-slate-600">·</span> {Array.isArray(combo.spells) ? combo.spells.length : 0} spells <span className="mx-1 text-slate-600">·</span> {Array.isArray(combo.steps) ? combo.steps.length : 0} steps <span className="mx-1 text-slate-600">·</span> {Array.isArray(combo.heroSetup) ? combo.heroSetup.length : 0} heroes</p>
              </div>
              <Link to={`/my-combos/${combo.id}`} className="inline-flex w-fit items-center rounded-lg border border-indigo-400/20 bg-indigo-400/10 px-4 py-2.5 text-sm font-bold text-indigo-200 transition hover:border-indigo-300/40 hover:bg-indigo-400/20 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900">Detail <span aria-hidden="true" className="ml-2">→</span></Link>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default MyCombosPage
