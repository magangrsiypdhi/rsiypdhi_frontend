import { GoogleReCaptchaProvider } from '@google-recaptcha/react'
import { Outlet } from 'react-router'

function AuthLayout() {
    return (
        <GoogleReCaptchaProvider type="v3" siteKey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}>
            <Outlet />
        </GoogleReCaptchaProvider>
    )
}

export default AuthLayout
