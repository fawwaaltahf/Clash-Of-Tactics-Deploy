import { GoogleOAuthProvider } from '@react-oauth/google'
import { BrowserRouter, Route, Routes } from 'react-router'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import BaseLayout from './pages/BaseLayout'
import HomePage from './pages/HomePage'
import MyCombosPage from './pages/MyCombosPage'
import ComboDetailPage from './pages/ComboDetailPage'
import EditComboPage from './pages/EditComboPage'


function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <BrowserRouter>
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950 via-slate-950 to-slate-950 text-slate-100">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route element={<BaseLayout/>}>
                <Route path='/' element={<HomePage/>}/>
                <Route path='/my-combos' element={<MyCombosPage/>}/>
                <Route path='/my-combos/:id/edit' element={<EditComboPage/>}/>
                <Route path='/my-combos/:id' element={<ComboDetailPage/>}/>
              </Route>
            </Routes>
        </div>
      </BrowserRouter>
    </GoogleOAuthProvider>
  )
}

export default App


