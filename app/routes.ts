import { type RouteConfig, index, layout, prefix, route } from '@react-router/dev/routes'

export default [
    index('index.tsx'),

    /** AUTH && LAYOUT - NO GUARDS */
    layout('modules/auth/layouts/auth-layout.tsx', [
        route('login', 'modules/auth/pages/login-page.tsx'),
        route('ganti_password', 'modules/auth/pages/ganti-password-page.tsx'),
    ]),

    /** DASHBOARD && LAYOUT - NO GUARDS */
    layout('modules/dashboard/layouts/dashboard-layout.tsx', [
        ...prefix('dashboard', [
            index('modules/dashboard/pages/index-page.tsx'),

            /** PASIEN */
            ...prefix('pasien', [
                index('modules/pasiens/list-pasien/pages/index-page.tsx'),
                route('list', 'modules/pasiens/list-pasien/pages/list-pasien-page.tsx'),

                /** PASIEN DETAIL /:RMID */
                layout('modules/pasiens/detail-pasien/layouts/detail-pasien-layout.tsx', [
                    ...prefix(':rmId', [
                        index('modules/pasiens/detail-pasien/pages/detail-pasien-page.tsx'),

                        /** REKAM-MEDIS */
                        layout('modules/pasiens/detail-pasien/layouts/rekam-medis-layout.tsx', [
                            route('rekam-medis', 'modules/pasiens/detail-pasien/pages/rekam-medis-page.tsx'),
                        ]),

                        /** ASSESMENT-AWAL */
                        layout('modules/pasiens/detail-pasien/layouts/assesment-awal-layout.tsx', [
                            route('assesment-awal', 'modules/pasiens/detail-pasien/pages/assesment-awal-page.tsx'),
                        ]),

                        /** SURAT */
                        layout('modules/pasiens/detail-pasien/layouts/surat-layout.tsx', [
                            route('surat', 'modules/pasiens/detail-pasien/pages/surat-page.tsx'),
                        ]),

                        /** ENTRY-PEMERIKSAAN */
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
