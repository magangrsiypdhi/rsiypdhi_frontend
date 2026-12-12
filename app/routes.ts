import { type RouteConfig, index, layout, prefix, route } from '@react-router/dev/routes'

export default [
    index('index.tsx'),

    // Auth
    layout('modules/auth/layouts/auth-layout.tsx', [
        route('login', 'modules/auth/pages/login-page.tsx'),
        route('ganti-password', 'modules/auth/pages/ganti-password-page.tsx'),
    ]),

    // Dashboard
    layout('modules/dashboard/layouts/dashboard-layout.tsx', [
        ...prefix('dashboard', [
            index('modules/dashboard/pages/index.tsx'),

            // Pasien
            ...prefix('pasien', [
                index('modules/pasiens/index-page.tsx'),
                route('list', 'modules/pasiens/list-pasien/pages/list-pasien-page.tsx'),

                // Pasien Detail atau Pasien rmId
                layout('modules/pasiens/detail-pasien/layouts/detail-pasien-layout.tsx', [
                    ...prefix(':rmId', [
                        index('modules/pasiens/detail-pasien/pages/detail-pasien-page.tsx'),

                        // Rekam Medis
                        layout('modules/pasiens/detail-pasien/layouts/rekam-medis-layout.tsx', [
                            route('rekam-medis', 'modules/pasiens/detail-pasien/pages/rekam-medis-page.tsx'),
                        ]),

                        // Assesment Awal
                        layout('modules/pasiens/detail-pasien/layouts/assesment-awal-layout.tsx', [
                            route('assesment-awal', 'modules/pasiens/detail-pasien/pages/assesment-awal-page.tsx'),
                        ]),

                        // Surat
                        layout('modules/pasiens/detail-pasien/layouts/surat-layout.tsx', [
                            route('surat', 'modules/pasiens/detail-pasien/pages/surat-page.tsx'),
                        ]),

                        // Entry Pemeriksaan
                        layout('modules/pasiens/detail-pasien/layouts/entry-pemeriksaan-layout.tsx', [
                            route(
                                'entry-pemeriksaan',
                                'modules/pasiens/detail-pasien/pages/entry-pemeriksaan-page.tsx',
                            ),
                        ]),
                    ]),
                ]),
            ]),
        ]),
    ]),
] satisfies RouteConfig
