import { Link, useNavigate } from 'react-router'

import { NavLink } from 'react-router'

function Navbar() {
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('access_token')
    navigate('/login')
  }

  return (
    <nav aria-label="Main navigation" className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 px-6 py-3 shadow-lg shadow-black/20 backdrop-blur-xl lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-3 text-base font-black tracking-tight text-white transition hover:text-indigo-200 sm:text-lg"><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/20 text-xs font-black tracking-wider text-indigo-200 shadow-md shadow-indigo-950">CT</span><span>Clash <span className="text-indigo-300">of Tactics</span><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">War planner</span></span></Link>
        <div className="flex items-center gap-1 text-xs font-bold sm:gap-2 sm:text-sm">
          <NavLink to="/" end className={({ isActive }) => `rounded-lg px-3 py-2 transition focus:outline-none focus:ring-2 focus:ring-indigo-400 sm:px-4 ${isActive ? 'bg-indigo-400/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/25' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>Home</NavLink>
          <NavLink to="/my-combos" className={({ isActive }) => `rounded-lg px-3 py-2 transition focus:outline-none focus:ring-2 focus:ring-indigo-400 sm:px-4 ${isActive ? 'bg-indigo-400/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/25' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>My Combos</NavLink>
          <button type="button" onClick={handleLogout} className="ml-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 focus:ring-offset-slate-950 sm:ml-2 sm:px-4">Logout</button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

