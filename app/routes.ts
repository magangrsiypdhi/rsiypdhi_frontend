import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'

export default [
    index('features/landing/pages/landing-page.tsx'),

    // auth & page
    layout('features/auth/layouts/auth-layout.tsx', [
        // route('register', 'features/auth/pages/register-page.tsx'),
        route('login', 'features/auth/pages/login-page.tsx'),
        route('ganti-password', 'features/auth/pages/ganti-password-page.tsx'),
    ]),

    // dashboard & page
    route('dashboard', 'features/dashboard/layouts/dashboard.tsx', [
        index('features/dashboard/pages/index.tsx'),

        // pasien routes
        route('pasien', 'features/pasiens/layouts/pasien-layout.tsx', [
            
            route('list', 'features/pasiens/pages/list-pasien-page.tsx'),
            route(':rmId/tambah-rekam-medis', 'features/pasiens/pages/tambah-rekam-medis-page.tsx'),
            route(':rmId/assesment-awal', 'features/pasiens/pages/asspage.tsx'),
            route(':rmId', 'features/pasiens/pages/detail-pasien-new-page.tsx'),
        
        ]),
    ]),
] satisfies RouteConfig
