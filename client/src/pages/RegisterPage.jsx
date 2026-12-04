import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { apiRequests } from '../api/axios'
import Toastify from 'toastify-js'

function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await apiRequests.register({
        username: form.username,
        email: form.email,
        password: form.password,
      })
      Toastify({
        text: "Success Create Account",
        duration: 3000,
        destination: "https://github.com/apvarun/toastify-js",
        newWindow: true,
        close: true,
        gravity: "bottom", // `top` or `bottom`
        position: "right", // `left`, `center` or `right`
        stopOnFocus: true, // Prevents dismissing of toast on hover
        style: {
          background: "linear-gradient(to right, #63ce4e, #0be320)",
        },
      }).showToast();
      setTimeout(() => navigate('/login'), 1000)
    } catch (err) {
      console.log(err.response)
      if (err.code === 'ECONNABORTED') {
        const message = 'Server tidak merespons. Pastikan server dan database berjalan, lalu coba lagi.'
        setError(message)
        Toastify({
          text: message,
          duration: 3000,
          close: true,
          gravity: 'bottom',
          position: 'right',
          style: { background: 'linear-gradient(to right, #ce4e4e, #e30b0b)' },
        }).showToast()
      } else {
        console.log(err.response)
        Toastify({
        text: err.response?.data?.message || 'Registrasi gagal. Periksa koneksi dan coba lagi.',
        duration: 3000,
        destination: "https://github.com/apvarun/toastify-js",
        newWindow: true,
        close: true,
        gravity: "bottom", // `top` or `bottom`
        position: "right", // `left`, `center` or `right`
        stopOnFocus: true, // Prevents dismissing of toast on hover
        style: {
          background: "linear-gradient(to right, #ce4e4e, #e30b0b)",
        },
      }).showToast();
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/40">
      <div className="border-b border-slate-700 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 px-7 py-7 text-white sm:px-9">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xs font-black tracking-wider shadow-lg shadow-indigo-950">CT</span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Join the war room</p>
        <h1 className="mt-2 text-2xl font-black tracking-tight">Buat akun</h1>
        <p className="mt-2 text-sm text-slate-300">Daftar untuk mulai bermain Clash of Tactics.</p>
      </div>
      <div className="p-7 sm:p-9">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-semibold text-slate-300">Username<input name="username" value={form.username} onChange={handleChange} disabled={isLoading} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 disabled:opacity-50" /></label>
        <label className="block text-sm font-semibold text-slate-300">Email<input type="email" name="email" value={form.email} onChange={handleChange} disabled={isLoading} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 disabled:opacity-50" /></label>
        <label className="block text-sm font-semibold text-slate-300">Password<input type="password" name="password" value={form.password} onChange={handleChange} disabled={isLoading} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 disabled:opacity-50" /></label>
        {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-950/40 p-3 text-sm text-rose-200">{error}</p>}
        <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-indigo-500 px-4 py-3 font-bold text-white shadow-md shadow-indigo-950/40 transition hover:-translate-y-0.5 hover:bg-indigo-400 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-wait disabled:opacity-60">{isLoading ? 'Memproses...' : 'Daftar'}</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-400">Sudah punya akun? <Link to="/login" className="font-bold text-indigo-300 hover:text-indigo-100">Login</Link></p>
      </div>
      </section>
    </main>
  )
}

export default RegisterPage

