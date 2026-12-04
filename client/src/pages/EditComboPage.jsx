import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Toastify from 'toastify-js'
import { apiRequests } from '../api/axios'
import useComboStore from '../stores/useComboStore'

function EditComboPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const combo = useComboStore((state) => state.comboDetail)
  const loading = useComboStore((state) => state.loading)
  const error = useComboStore((state) => state.error)
  const fetchComboById = useComboStore((state) => state.fetchComboById)

  const [title, setTitle] = useState('')
  const [townHall, setTownHall] = useState(15)
  const [mode, setMode] = useState('War')
  const [baseType, setBaseType] = useState('Anti-3 Star')
  const [army, setArmy] = useState('')
  const [spells, setSpells] = useState('')
  const [heroSetup, setHeroSetup] = useState([])
  const [steps, setSteps] = useState('')
  const [isReady, setIsReady] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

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

  useEffect(() => {
    async function loadCombo() {
      setIsReady(false)
      try {
        const data = await fetchComboById(id)
        setTitle(data.title || '')
        setTownHall(data.townHall || 15)
        setMode(data.mode || 'War')
        setBaseType(data.baseType || 'Anti-3 Star')
        setArmy(Array.isArray(data.army) ? data.army.join('\n') : '')
        setSpells(Array.isArray(data.spells) ? data.spells.join('\n') : '')
        const savedHeroSetup = Array.isArray(data.heroSetup)
          ? data.heroSetup.filter(Boolean)
          : data.heroSetup && typeof data.heroSetup === 'object'
            ? [data.heroSetup]
            : []
        setHeroSetup(
          savedHeroSetup.map((item) => ({
            hero: item.hero || '',
            equipment: Array.isArray(item.equipment) ? item.equipment.join(', ') : '',
            pet: item.pet || '',
          })),
        )
        setSteps(Array.isArray(data.steps) ? data.steps.join('\n') : '')
        setIsReady(true)
      } catch (requestError) {
        showToast(requestError.response?.data?.message || 'Gagal memuat combo untuk diedit.')
      }
    }

    loadCombo()
  }, [id, fetchComboById])

  function handleHeroChange(index, field, value) {
    const updated = heroSetup.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item,
    )
    setHeroSetup(updated)
  }

  function handleAddHero() {
    setHeroSetup([...heroSetup, { hero: '', equipment: '', pet: '' }])
  }

  function handleRemoveHero(index) {
    setHeroSetup(heroSetup.filter((_, idx) => idx !== index))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!isReady || isSaving) return

    const formattedHeroSetup = heroSetup
      .filter((item) => item.hero.trim())
      .map((item) => {
        const entry = {
          hero: item.hero.trim(),
          equipment: item.equipment
            .split(',')
            .map((eq) => eq.trim())
            .filter(Boolean),
        }
        if (item.pet.trim()) {
          entry.pet = item.pet.trim()
        }
        return entry
      })

    setIsSaving(true)
    try {
      await apiRequests.updateCombo(id, {
        title,
        townHall: Number(townHall),
        mode,
        baseType,
        army: army.split('\n').map((item) => item.trim()).filter(Boolean),
        spells: spells.split('\n').map((item) => item.trim()).filter(Boolean),
        heroSetup: formattedHeroSetup,
        steps: steps.split('\n').map((item) => item.trim()).filter(Boolean),
      })
      showToast('Combo berhasil diperbarui.', true)
      navigate(`/my-combos/${id}`)
    } catch (requestError) {
      showToast(requestError.response?.data?.message || 'Gagal memperbarui combo.')
    } finally {
      setIsSaving(false)
    }
  }

  if (loading && !isReady) {
    return <main className="mx-auto max-w-7xl animate-pulse px-6 py-10 lg:px-8 lg:py-14" role="status"><div className="rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-xl shadow-black/20"><div className="h-4 w-32 rounded bg-indigo-400/20" /><div className="mt-4 h-8 w-56 rounded bg-slate-700" /><div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="h-12 rounded-lg bg-slate-800" /><div className="h-12 rounded-lg bg-slate-800" /><div className="h-12 rounded-lg bg-slate-800" /></div><p className="mt-6 text-sm text-slate-400">Memuat data combo...</p></div></main>
  }

  if (error && !isReady) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-14">
        <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-950/40 p-4 text-rose-200">{error}</p>
        <Link to="/my-combos" className="mt-4 inline-block text-sm font-semibold text-indigo-300 hover:text-indigo-100">
          Kembali ke My Combos
        </Link>
      </div>
    )
  }

  if (!isReady || (combo && String(combo.id) !== id)) {
    return <main className="mx-auto max-w-3xl px-4 py-10 text-slate-400">Memuat combo...</main>
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-14">
      <Link to={`/my-combos/${id}`} className="text-sm font-semibold text-indigo-300 transition hover:text-indigo-100 focus:outline-none focus:underline">
        ← Kembali ke detail
      </Link>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-8 rounded-3xl border border-slate-700 bg-slate-900/95 p-6 shadow-2xl shadow-black/30 sm:p-10 lg:p-12"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">Strategy workshop</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-white">Edit Combo</h1>
          <p className="mt-2 text-sm text-slate-400">Atur komposisi pasukan dan urutan serangan untuk strategi ini.</p>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-950/70 p-4 sm:p-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Strategi utama</p>
          <div>
          <label className="block text-sm font-semibold text-slate-300">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
          />
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-950/70 p-4 sm:p-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Battle parameters</p>
          <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-semibold text-slate-300">Town Hall</label>
            <select
              value={townHall}
              onChange={(e) => setTownHall(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
            >
              {Array.from({ length: 19 }, (_, index) => index + 1).map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300">Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
            >
              <option value="War">War</option>
              <option value="CWL">CWL</option>
              <option value="Farming">Farming</option>
              <option value="Trophy Push">Trophy Push</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300">Base Type</label>
            <select
              value={baseType}
              onChange={(e) => setBaseType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
            >
              <option value="Anti-3 Star">Anti-3 Star</option>
              <option value="Anti-2 Star">Anti-2 Star</option>
              <option value="Ring Base">Ring Base</option>
              <option value="Box Base">Box Base</option>
            </select>
          </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-4">
            <label className="block text-sm font-semibold text-slate-200">Army (satu item per baris)</label>
            <textarea
              value={army}
              onChange={(e) => setArmy(e.target.value)}
              rows="4"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
            />
          </div>

          <div className="rounded-xl border border-indigo-400/20 bg-indigo-950/40 p-4">
            <label className="block text-sm font-semibold text-indigo-100">Spells (satu item per baris)</label>
            <textarea
              value={spells}
              onChange={(e) => setSpells(e.target.value)}
              rows="4"
              className="mt-1 w-full rounded-lg border border-indigo-300/20 bg-slate-950 px-3 py-2 text-slate-100 transition focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-bold text-slate-100">Hero Setup</label>
            <button
              type="button"
              onClick={handleAddHero}
              className="rounded-lg border border-indigo-300/20 bg-indigo-400/10 px-3 py-2 text-xs font-bold text-indigo-200 transition hover:bg-indigo-400/20 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              + Tambah Hero
            </button>
          </div>

          {heroSetup.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-slate-700 p-4 text-sm text-slate-400">Belum ada hero. Klik “+ Tambah Hero” untuk menambahkan setup.</p>
          ) : (
            <div className="mt-2 space-y-3">
              {heroSetup.map((item, index) => (
                <div key={index} className="space-y-4 rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wide text-amber-300">
                      Hero #{index + 1}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRemoveHero(index)}
                      className="rounded-md px-2 py-1 text-xs font-semibold text-rose-300 transition hover:bg-rose-400/10 hover:text-rose-200"
                    >
                      Hapus
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300">Nama Hero</label>
                      <input
                        type="text"
                        value={item.hero}
                        onChange={(e) => handleHeroChange(index, 'hero', e.target.value)}
                        placeholder="Barbarian King"
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300">
                        Equipment (pisahkan koma)
                      </label>
                      <input
                        type="text"
                        value={item.equipment}
                        onChange={(e) => handleHeroChange(index, 'equipment', e.target.value)}
                        placeholder="Spiky Ball, Earthquake Boots"
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300">Pet (opsional)</label>
                      <input
                        type="text"
                        value={item.pet}
                        onChange={(e) => handleHeroChange(index, 'pet', e.target.value)}
                        placeholder="Phoenix"
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-4 sm:p-5">
          <label className="block text-sm font-semibold text-slate-200">Steps (satu langkah per baris)</label>
          <textarea
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            rows="4"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20"
          />
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-700 pt-5 sm:flex-row sm:justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-indigo-500 px-5 py-2.5 font-bold text-white shadow-md shadow-indigo-950/40 transition hover:bg-indigo-400 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/my-combos/${id}`)}
            disabled={isSaving}
            className="rounded-lg border border-slate-700 px-5 py-2.5 font-semibold text-slate-300 transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 focus:ring-offset-slate-900"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  )
}

export default EditComboPage
