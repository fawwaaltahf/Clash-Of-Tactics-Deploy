import { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { Link, useNavigate } from 'react-router'
import { apiRequests } from '../api/axios'
import Toastify from 'toastify-js'


function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const response = await apiRequests.login(form)
      localStorage.setItem('access_token', response.data.access_token)
      console.log(response)
      Toastify({
        text: "Success Login",
        duration: 3000,
        destination: "https://github.com/apvarun/toastify-js",
        newWindow: true,
        close: true,
        gravity: "bottom", // `top` or `bottom`
        position: "right", // `left`, `center` or `right`
        stopOnFocus: true, // Prevents dismissing of toast on hover
        style: {
          background: "linear-gradient(to right, #50ce4e, #24e30b)",
        },
      }).showToast();
      navigate('/')
    } catch (err) {
      console.log(err.response)
      Toastify({
        text: err.response?.data?.message || 'Login gagal. Periksa koneksi dan coba lagi.',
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
  }

  async function handleGoogleSuccess(credentialResponse) {
    setError('')
    try {
      const response = await apiRequests.googleLogin({ google_token: credentialResponse.credential })
      localStorage.setItem('access_token', response.data.access_token)
      Toastify({
        text: 'Success Login',
        duration: 3000,
        close: true,
        gravity: 'bottom',
        position: 'right',
        style: { background: 'linear-gradient(to right, #50ce4e, #24e30b)' },
      }).showToast()
      navigate('/')
    } catch (err) {
      console.log(err.response)
      const message = err.response?.data?.message || 'Google login gagal. Silakan coba lagi.'
      setError(message)
      Toastify({
        text: message,
        duration: 3000,
        close: true,
        gravity: 'bottom',
        position: 'right',
        style: { background: 'linear-gradient(to right, #ce4e4e, #e30b0b)' },
      }).showToast()
    }
  }

  function handleGoogleError() {
    const message = 'Google login gagal. Silakan coba lagi.'
    setError(message)
    Toastify({
      text: message,
      duration: 3000,
      close: true,
      gravity: 'bottom',
      position: 'right',
      style: { background: 'linear-gradient(to right, #ce4e4e, #e30b0b)' },
    }).showToast()
  }

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/40">
      <div className="border-b border-slate-700 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 px-7 py-7 text-white sm:px-9">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xs font-black tracking-wider shadow-lg shadow-indigo-950">CT</span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Tactical war planner</p>
        <h1 className="mt-2 text-2xl font-black tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-300">Login ke akun Clash of Tactics Anda.</p>
      </div>
      <div className="p-7 sm:p-9">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-semibold text-slate-300">Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20" /></label>
        <label className="block text-sm font-semibold text-slate-300">Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20" /></label>
        {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-950/40 p-3 text-sm text-rose-200">{error}</p>}
        <button className="w-full rounded-xl bg-indigo-500 px-4 py-3 font-bold text-white shadow-md shadow-indigo-950/40 transition hover:-translate-y-0.5 hover:bg-indigo-400 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900">Login</button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs font-bold text-slate-500"><span className="h-px flex-1 bg-slate-700" />ATAU<span className="h-px flex-1 bg-slate-700" /></div>
      {googleClientId ? <div className="flex justify-center rounded-xl border border-slate-700 bg-slate-950 p-3"><GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} /></div> : <p className="text-center text-xs text-slate-500">Atur VITE_GOOGLE_CLIENT_ID untuk mengaktifkan Google Login.</p>}
      <p className="mt-5 text-center text-sm text-slate-400">Belum punya akun? <Link to="/register" className="font-bold text-indigo-300 hover:text-indigo-100">Daftar</Link></p>
      </div>
      </section>
    </main>
  )
}

export default LoginPage

