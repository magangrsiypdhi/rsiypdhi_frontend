import { type RouteConfig, index, layout, prefix, route } from '@react-router/dev/routes'

export default [
    index('features/landing/pages/landing-page.tsx'),

    // auth & page
    layout('features/auth/layouts/auth-layout.tsx', [
        route('login', 'features/auth/pages/login-page.tsx'),
        route('register', 'features/auth/pages/register-page.tsx'),
        route('lupa-password', 'features/auth/pages/lupa-password-page.tsx'),
        route('ubah-password', 'features/auth/pages/ubah-password-page.tsx'),
    ]),

    // dashboard & page
    route('dashboard', 'features/dashboard/layouts/dashboard.tsx', [
        index('features/dashboard/pages/index.tsx'),

        // pasien routes
        route('pasien', 'features/pasien/layouts/pasien-layout.tsx', [
            route('list', 'features/pasien/pages/list-pasien-page.tsx'),
        ]),
    ]),
] satisfies RouteConfig
