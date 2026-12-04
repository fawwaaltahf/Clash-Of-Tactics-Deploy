import { Navigate, Outlet } from 'react-router'
import Navbar from '../components/Navbar'
import Toastify from 'toastify-js'


function BaseLayout() {
    if (!localStorage.getItem("access_token")) {
        Toastify({
            text: "Login First",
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
        return <Navigate to={"/login"} />
    }
    return (
        <>
            <Navbar />
            <div className="min-h-[calc(100vh-4rem)] bg-[radial-gradient(ellipse_at_50%_0%,_rgba(79,70,229,0.08),_transparent_45%)]">
                <Outlet />
            </div>
        </>
    )
}

export default BaseLayout
