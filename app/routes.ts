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
                index('modules/pasien/list/pages/index-page.tsx'),
                route('list', 'modules/pasien/list/pages/list-pasien-page.tsx'), // GUARDS

                /** PASIEN DETAIL /:PASIEN_ID */
                layout('modules/pasien/detail/layouts/detail-pasien-layout.tsx', [
                    ...prefix(':pasien_id', [
                        index('modules/pasien/detail/pages/detail-pasien-page.tsx'),

                        /** REKAM-MEDIS */
                        layout('modules/pasien/detail/rekam-medis/layouts/rekam-medis-layout.tsx', [
                            route('rekam_medis', 'modules/pasien/detail/rekam-medis/pages/rekam-medis-page.tsx'),
                        ]),

                        /** ASSESMENT-AWAL */
                        layout('modules/pasien/detail/assesment-awal/layouts/assesment-awal-layout.tsx', [
                            route(
                                'assesment_awal',
                                'modules/pasien/detail/assesment-awal/pages/assesment-awal-page.tsx',
                            ),
                        ]),

                        /** SURAT */
                        layout('modules/pasien/detail/surat/layouts/surat-layout.tsx', [
                            route('surat', 'modules/pasien/detail/surat/pages/surat-page.tsx'),
                        ]),

                        /** ENTRY-PEMERIKSAAN */
                        layout('modules/pasien/detail/entry-pemeriksaan/layouts/entry-pemeriksaan-layout.tsx', [
                            route(
                                'entry_pemeriksaan',
                                'modules/pasien/detail/entry-pemeriksaan/pages/entry-pemeriksaan-page.tsx',
                            ),
                        ]),
                    ]),
                ]),
            ]),
        ]),
    ]),
] satisfies RouteConfig
