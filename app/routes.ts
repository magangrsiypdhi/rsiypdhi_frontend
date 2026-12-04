import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'

export default [
    index('index.tsx'),

    // auth & page
    layout('modules/auth/layouts/auth-layout.tsx', [
        route('login', 'modules/auth/pages/login-page.tsx'),
        route('ganti-password', 'modules/auth/pages/ganti-password-page.tsx'),
    ]),

    // dashboard & page
    route('dashboard', 'modules/dashboard/layouts/dashboard.tsx', [
        index('modules/dashboard/pages/index.tsx'),

        // pasien routes
        route('pasien', 'modules/pasiens/index-page.tsx'),
        route('pasien/list', 'modules/pasiens/list-pasien/pages/list-pasien-page.tsx'),
        route('pasien/:rmId', 'modules/pasiens/detail-pasien/pages/detail-pasien-page.tsx'),
    ]),
] satisfies RouteConfig
