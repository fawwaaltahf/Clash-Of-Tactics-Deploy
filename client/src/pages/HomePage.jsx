import { useState } from 'react'
import { apiRequests } from '../api/axios'
import Toastify from 'toastify-js'
import { useNavigate } from 'react-router'

const HOME_VILLAGE_HEROES = [
  'Barbarian King',
  'Archer Queen',
  'Grand Warden',
  'Royal Champion',
  'Minion Prince',
  'Dragon Duke',
]

function HomePage() {
  const [playerTag, setPlayerTag] = useState('')
  const [attackType, setAttackType] = useState('Darat')
  const [townHall, setTownHall] = useState(15)
  const [mode, setMode] = useState('War')
  const [baseType, setBaseType] = useState('Anti-3 Star')

  const [player, setPlayer] = useState(null)
  const [combo, setCombo] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const navigate = useNavigate()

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

  async function handleGenerate(event) {
    event.preventDefault()
    if (isGenerating) return

    setIsGenerating(true)
    setPlayer(null)
    setCombo(null)

    let stage = 'CoC'

    try {
      const encodedTag = encodeURIComponent(playerTag.trim())
      const playerRes = await apiRequests.getPlayer(encodedTag)
      const playerData = playerRes.data

      const filteredHeroes = (playerData.heroes || []).filter((hero) =>
        HOME_VILLAGE_HEROES.includes(hero.name),
      )
      const cleanPlayer = {
        ...playerData,
        heroes: filteredHeroes,
      }
      setPlayer(cleanPlayer)

      stage = 'AI'
      const pets = Array.isArray(playerData.pets) ? playerData.pets : []
      const comboRes = await apiRequests.recommend({
        playerTownHall: Number(playerData.townHallLevel) || Number(townHall),
        townHall: Number(townHall),
        attackType,
        mode,
        baseType,
        heroes: filteredHeroes,
        troops: playerData.troops || [],
        spells: playerData.spells || [],
        heroEquipment: playerData.heroEquipment || [],
        pets,
      })

      const generated = comboRes.data
      const cleanTitle = (generated.title || 'Attack Combo').replace(
        /^\[(Darat|Udara|Hybrid)\]\s*/i,
        '',
      )
      const canUsePets =
        Number(playerData.townHallLevel) >= 14 &&
        Number(townHall) >= 14 &&
        pets.length > 0

      const cleanHeroSetup = (Array.isArray(generated.heroSetup) ? generated.heroSetup : [])
        .filter((item) => item && HOME_VILLAGE_HEROES.includes(item.hero))
        .map((item) => {
          const ownedPet = pets.some((pet) => (pet.name || pet) === item.pet)
          if (canUsePets && ownedPet) {
            return {
              hero: item.hero,
              equipment: Array.isArray(item.equipment) ? item.equipment : [],
              pet: item.pet,
            }
          }
          return {
            hero: item.hero,
            equipment: Array.isArray(item.equipment) ? item.equipment : [],
          }
        })

      setCombo({
        ...generated,
        title: `[${attackType}] ${cleanTitle}`,
        townHall: Number(townHall),
        mode,
        baseType,
        heroSetup: cleanHeroSetup,
        steps: Array.isArray(generated.steps) ? generated.steps.slice(0, 3) : [],
      })
      showToast('Combo berhasil dibuat.', true)
    } catch (error) {
      const message = error.response?.data?.message || 'Silakan coba lagi.'
      if (stage === 'CoC') {
        showToast(`Gagal mengambil profil CoC. ${message}`)
      } else {
        showToast(`Gagal membuat rekomendasi AI. ${message}`)
      }
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleSave() {
    if (!combo || isSaving || combo.id) return

    setIsSaving(true)
    try {
      const response = await apiRequests.createCombo({
        title: combo.title,
        townHall: combo.townHall,
        mode: combo.mode,
        baseType: combo.baseType,
        army: combo.army,
        spells: combo.spells,
        heroSetup: combo.heroSetup,
        steps: combo.steps,
      })
      setCombo(response.data)
      showToast('Combo berhasil disimpan.', true)
      navigate('/my-combos')
      document.getElementById('combo-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (error) {
      showToast(`Gagal menyimpan combo. ${error.response?.data?.message || 'Silakan coba lagi.'}`)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8 lg:py-12">
      <header className="relative mb-6 overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 px-7 py-9 text-white shadow-2xl shadow-black/30 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[28px] border-indigo-400/10" />
        <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full border border-amber-300/20" />
        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">Tactical war planner</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Rencanakan serangan berikutnya.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
          Masukkan player tag untuk mengambil data pemain dan membuat rekomendasi combo.
        </p>
          </div>
          <div className="grid max-w-xl grid-cols-3 gap-2 lg:w-[27rem] lg:shrink-0">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm sm:p-4"><span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Phase 01</span><p className="mt-1 text-xs font-bold text-white sm:text-sm">Player Intel</p></div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm sm:p-4"><span className="text-[10px] font-bold uppercase tracking-[0.15em] text-amber-300">Phase 02</span><p className="mt-1 text-xs font-bold text-white sm:text-sm">Build Plan</p></div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm sm:p-4"><span className="text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-300">Phase 03</span><p className="mt-1 text-xs font-bold text-white sm:text-sm">Save Loadout</p></div>
          </div>
        </div>
      </header>

      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.85fr)] xl:gap-7">
      <form
        onSubmit={handleGenerate}
        className="flex h-full flex-col gap-6 rounded-2xl border border-slate-700 bg-slate-900/90 p-6 shadow-xl shadow-black/20 sm:p-8 xl:p-10"
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
        <div>
          <label className="block text-sm font-semibold text-slate-300">Player Tag</label>
          <input
            type="text"
            value={playerTag}
            onChange={(e) => setPlayerTag(e.target.value)}
            placeholder="2PP..."
            required
            disabled={isGenerating}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 placeholder:text-slate-600 transition focus:border-indigo-400 focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 disabled:cursor-wait disabled:opacity-60"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-300">Attack Type</label>
          <select
            value={attackType}
            onChange={(e) => setAttackType(e.target.value)}
            disabled={isGenerating}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 disabled:cursor-wait disabled:opacity-60"
          >
            <option value="Darat">Darat</option>
            <option value="Udara">Udara</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-300">Town Hall Target</label>
          <select
            value={townHall}
            onChange={(e) => setTownHall(e.target.value)}
            disabled={isGenerating}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 disabled:cursor-wait disabled:opacity-60"
          >
            {Array.from({ length: 19 }, (_, i) => i + 1).map((level) => (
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
            disabled={isGenerating}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 disabled:cursor-wait disabled:opacity-60"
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
            disabled={isGenerating}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 disabled:cursor-wait disabled:opacity-60"
          >
            <option value="Anti-3 Star">Anti-3 Star</option>
            <option value="Anti-2 Star">Anti-2 Star</option>
            <option value="Ring Base">Ring Base</option>
            <option value="Box Base">Box Base</option>
          </select>
        </div>

        </div>

        <div className="mt-auto">
          <button
            type="submit"
            disabled={isGenerating}
            className="w-full rounded-xl bg-indigo-500 px-6 py-3 font-bold text-white shadow-lg shadow-indigo-950/50 transition hover:-translate-y-0.5 hover:bg-indigo-400 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            {isGenerating ? 'Memproses...' : 'Generate Combo'}
          </button>
        </div>
      </form>

      <aside className="flex h-full flex-col justify-between gap-5 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-950 p-6 shadow-xl shadow-black/20 sm:p-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">Mission briefing</p>
          <h2 className="mt-2 text-xl font-black tracking-tight text-white">Siapkan targetmu</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">Isi tag pemain dan parameter serangan. Planner akan menyusun rekomendasi berdasarkan pasukan yang tersedia.</p>
        </div>
        <div className="space-y-3">
          <div className="flex gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-400/10 text-xs font-black text-indigo-200">1</span><p className="text-sm leading-5 text-slate-300"><span className="font-bold text-white">Player tag</span><br />Gunakan tag akun CoC, misalnya #2PP...</p></div>
          <div className="flex gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-300/10 text-xs font-black text-amber-200">2</span><p className="text-sm leading-5 text-slate-300"><span className="font-bold text-white">Battle profile</span><br />Pilih Town Hall target, mode, dan tipe base.</p></div>
          <div className="flex gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-300/10 text-xs font-black text-emerald-200">3</span><p className="text-sm leading-5 text-slate-300"><span className="font-bold text-white">Review & save</span><br />Tinjau komposisi dan simpan strategi pilihanmu.</p></div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-800 pt-4 text-xs"><span className="font-semibold uppercase tracking-wider text-slate-500">Planner status</span><span className="inline-flex items-center gap-2 font-bold text-emerald-300"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />Ready</span></div>
      </aside>
      </div>

      {isGenerating && (
        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-indigo-400/20 bg-slate-900 p-5 shadow-lg shadow-black/20" role="status">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-400/20 border-t-indigo-300" />
          <div><p className="font-bold text-slate-100">Menyusun strategi serangan</p><p className="mt-1 text-sm text-slate-400">Mengambil profil dan menyiapkan rekomendasi yang sesuai.</p></div>
        </div>
      )}

      {player && (
        <div className="mt-6 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-lg shadow-black/20 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">Player intelligence</p>
          <h2 className="mt-2 text-xl font-bold text-white">{player.name}</h2>
          <p className="mt-2 inline-flex rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-sm font-medium text-slate-300">
            {player.tag} <span className="mx-2 text-slate-600">·</span> Town Hall {player.townHallLevel}
          </p>
          <p className="mt-3 text-sm text-slate-300">
            <span className="font-semibold text-slate-100">Hero Home Village:</span>{' '}
            {player.heroes && player.heroes.length > 0
              ? player.heroes.map((hero) => hero.name || hero).join(', ')
              : 'Belum ada hero Home Village yang terbuka.'}
          </p>
        </div>
      )}

      {combo && (
        <div id="combo-result" className="mt-6 scroll-mt-24 space-y-7 rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl shadow-black/30 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs font-bold text-amber-200">TH {combo.townHall}</span>
                <span className="rounded-full border border-indigo-300/20 bg-indigo-300/10 px-3 py-1 text-xs font-semibold text-indigo-200">{combo.mode}</span>
                <span className="rounded-full border border-slate-600 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">{combo.baseType}</span>
              </div>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">{combo.title}</h2>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || Boolean(combo.id)}
              className="w-full rounded-xl bg-amber-300 px-5 py-3 font-black text-slate-950 shadow-md shadow-amber-950/30 transition hover:-translate-y-0.5 hover:bg-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
            >
              {isSaving ? 'Menyimpan...' : combo.id ? 'Combo Tersimpan' : 'Save Combo'}
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-5">
              <h3 className="font-bold text-slate-100">Army</h3>
              {Array.isArray(combo.army) && combo.army.length > 0 ? (
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-300 marker:text-amber-300">
                  {combo.army.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-500">Tidak ada data.</p>
              )}
            </div>

            <div className="rounded-xl border border-indigo-400/20 bg-indigo-950/40 p-5">
              <h3 className="font-bold text-indigo-100">Spells</h3>
              {Array.isArray(combo.spells) && combo.spells.length > 0 ? (
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-indigo-100/80 marker:text-indigo-300">
                  {combo.spells.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-500">Tidak ada data.</p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-700 pt-6">
            <h3 className="font-bold text-slate-100">Hero Setup</h3>
            {Array.isArray(combo.heroSetup) && combo.heroSetup.length > 0 ? (
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {combo.heroSetup.map((setup, index) => (
                  <div key={index} className="rounded-xl border border-slate-700 bg-slate-950/70 p-4 text-sm">
                    <p className="font-bold text-slate-100">{setup.hero}</p>
                    <p className="mt-2 text-slate-400">
                      <span className="font-semibold text-slate-200">Equipment:</span>{' '}
                      {Array.isArray(setup.equipment) && setup.equipment.length > 0
                        ? setup.equipment.join(', ')
                        : '-'}
                    </p>
                    {setup.pet && (
                      <p className="mt-2 text-slate-400"><span className="font-semibold text-slate-200">Pet:</span> {setup.pet}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500">Tidak ada data hero.</p>
            )}
          </div>

          <div className="border-t border-slate-700 pt-6">
            <h3 className="font-bold text-slate-100">Attack Steps</h3>
            {Array.isArray(combo.steps) && combo.steps.length > 0 ? (
              <ol className="mt-3 space-y-3">
                {combo.steps.map((step, index) => (
                  <li key={index} className="flex gap-3 rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-sm text-slate-300"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-400/15 text-xs font-bold text-indigo-200 ring-1 ring-inset ring-indigo-300/20">{index + 1}</span><span className="pt-1">{step}</span></li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-slate-500">Tidak ada data.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default HomePage
