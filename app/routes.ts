import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'

export default [
    index('features/landing/pages/landing-page.tsx'),

    // auth & page
    layout('features/auth/layouts/auth-layout.tsx', [
        route('login', 'features/auth/pages/login-page.tsx'),
        route('ganti-password', 'features/auth/pages/ganti-password-page.tsx'),
    ]),

    // dashboard & page
    route('dashboard', 'features/dashboard/layouts/dashboard.tsx', [
        index('features/dashboard/pages/index.tsx'),

        // pasien routes
        route('pasien', 'features/pasiens/pages/index-page.tsx'),
        route('pasien/list', 'features/pasiens/pages/list-pasien-page.tsx'),
        route('pasien/:rmId', 'features/pasiens/pages/detail-pasien-page.tsx'),
    ]),
] satisfies RouteConfig
