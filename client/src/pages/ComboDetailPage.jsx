import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Toastify from 'toastify-js'
import { apiRequests } from '../api/axios'
import useComboStore from '../stores/useComboStore'

function showToast(text, isSuccess = false) {
  Toastify({
    text,
    duration: 3000,
    close: true,
    gravity: 'bottom',
    position: 'right',
    stopOnFocus: true,
    style: {
      background: isSuccess
        ? 'linear-gradient(to right, #50ce4e, #24e30b)'
        : 'linear-gradient(to right, #ce4e4e, #e30b0b)',
    },
  }).showToast()
}

function ComboDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const combo = useComboStore((state) => state.comboDetail)
  const loading = useComboStore((state) => state.loading)
  const error = useComboStore((state) => state.error)
  const fetchComboById = useComboStore((state) => state.fetchComboById)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    async function loadCombo() {
      try {
        await fetchComboById(id)
      } catch (requestError) {
        showToast(requestError.response?.data?.message || 'Gagal memuat detail combo. Periksa koneksi dan login Anda.')
      }
    }

    loadCombo()
  }, [id, fetchComboById])

  async function handleDelete() {
    if (isDeleting) return
    setIsDeleting(true)
    try {
      await apiRequests.deleteCombo(id)
      showToast('Combo berhasil dihapus.', true)
      navigate('/my-combos')
    } catch (requestError) {
      showToast(requestError.response?.data?.message || 'Gagal menghapus combo. Periksa koneksi dan login Anda.')
    } finally {
      setIsDeleting(false)
    }
  }

  if (loading) return <main className="mx-auto max-w-7xl animate-pulse px-6 py-10 lg:px-8 lg:py-14" role="status"><div className="rounded-2xl border border-slate-700 bg-slate-900 p-8"><div className="h-5 w-48 rounded-full bg-indigo-400/20" /><div className="mt-5 h-9 w-2/3 rounded bg-slate-700" /><div className="mt-8 grid gap-5 md:grid-cols-2"><div className="h-44 rounded-xl bg-slate-800" /><div className="h-44 rounded-xl bg-slate-800" /></div><p className="mt-6 text-sm text-slate-400">Memuat detail strategi...</p></div></main>
  if (error) return <main className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-14"><div role="alert" className="rounded-2xl border border-rose-400/20 bg-rose-950/40 p-8 text-rose-200"><p className="font-bold">Detail combo tidak tersedia</p><p className="mt-1 text-sm text-rose-200/70">{error}</p></div><Link to="/my-combos" className="mt-5 inline-flex rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800">Kembali ke My Combos</Link></main>
  if (!combo || String(combo.id) !== id) return <main className="mx-auto max-w-7xl animate-pulse px-6 py-10 lg:px-8 lg:py-14" role="status"><div className="h-40 rounded-2xl border border-slate-700 bg-slate-900 shadow-sm" /><p className="mt-4 text-sm text-slate-400">Memuat detail strategi...</p></main>

  const heroSetup = Array.isArray(combo.heroSetup) ? combo.heroSetup : combo.heroSetup ? [combo.heroSetup] : []

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/my-combos" className="text-sm font-semibold text-indigo-300 transition hover:text-indigo-100">← Kembali ke My Combos</Link>
        <div className="flex gap-2">
          <Link to={`/my-combos/${id}/edit`} className="rounded-lg border border-indigo-300/20 bg-indigo-400/15 px-4 py-2 font-bold text-indigo-100 transition hover:bg-indigo-400/25 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-950">Edit</Link>
          <button type="button" onClick={handleDelete} disabled={isDeleting} className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-2 font-bold text-rose-200 transition hover:bg-rose-500/20 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60">{isDeleting ? 'Menghapus...' : 'Delete'}</button>
        </div>
      </div>

      <article className="space-y-8 rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 shadow-2xl shadow-black/30 sm:space-y-10 sm:p-10 lg:p-12">
        <header className="border-b border-slate-700 pb-8">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs font-bold text-amber-200">Town Hall {combo.townHall}</span>
            <span className="rounded-full border border-indigo-300/20 bg-indigo-300/10 px-3 py-1 text-xs font-semibold text-indigo-200">{combo.mode}</span>
            <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">{combo.baseType}</span>
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">{combo.title}</h1>
        </header>

        <div className="grid gap-5 lg:grid-cols-2 lg:gap-7">
          <section className="rounded-xl border border-slate-700 bg-slate-950/70 p-5">
            <h2 className="font-bold text-slate-100">Army</h2>
            {Array.isArray(combo.army) && combo.army.length > 0 ? <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-300 marker:text-amber-300">{combo.army.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul> : <p className="mt-2 text-sm text-slate-500">Tidak ada data.</p>}
          </section>
          <section className="rounded-xl border border-indigo-400/20 bg-indigo-950/40 p-5">
            <h2 className="font-bold text-indigo-100">Spells</h2>
            {Array.isArray(combo.spells) && combo.spells.length > 0 ? <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-indigo-100/80 marker:text-indigo-300">{combo.spells.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul> : <p className="mt-2 text-sm text-slate-500">Tidak ada data.</p>}
          </section>
        </div>

        <section className="border-t border-slate-700 pt-6">
          <h2 className="font-bold text-slate-100">Hero setup</h2>
          {heroSetup.filter(Boolean).length > 0 ? (
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {heroSetup.filter(Boolean).map((setup, index) => (
                <div key={`${setup.hero}-${index}`} className="rounded-xl border border-slate-700 bg-slate-950/70 p-4 text-sm">
                  <p className="font-bold text-slate-100">{setup.hero}</p>
                  <p className="mt-2 text-slate-400"><span className="font-semibold text-slate-200">Equipment:</span> {Array.isArray(setup.equipment) ? setup.equipment.join(', ') : '—'}</p>
                  {setup.pet && <p className="mt-2 text-slate-400"><span className="font-semibold text-slate-200">Pet:</span> {setup.pet}</p>}
                </div>
              ))}
            </div>
          ) : <p className="mt-2 text-sm text-slate-500">Belum ada hero yang digunakan pada combo ini.</p>}
        </section>

        <section className="border-t border-slate-700 pt-6">
          <h2 className="font-bold text-slate-100">Attack steps</h2>
          {Array.isArray(combo.steps) && combo.steps.length > 0 ? <ol className="mt-3 space-y-3">{combo.steps.map((step, index) => <li key={`${step}-${index}`} className="flex gap-3 rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-sm text-slate-300"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-400/15 text-xs font-bold text-indigo-200 ring-1 ring-inset ring-indigo-300/20">{index + 1}</span><span className="pt-1">{step}</span></li>)}</ol> : <p className="mt-2 text-sm text-slate-500">Tidak ada data langkah.</p>}
        </section>
      </article>
    </main>
  )
}

export default ComboDetailPage
