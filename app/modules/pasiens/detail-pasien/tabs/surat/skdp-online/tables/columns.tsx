'use client'

import { createColumnHelper } from '@tanstack/react-table'

import { type DataTableFeatures } from './table-features'

export type SuratKontrol = {
    id: string
    noSurat: string
    jenisPelayanan: 'Rawat Jalan' | 'Rawat Inap'
    jenisKontrol: 'Kontrol' | 'Rujukan Internal'
    tglRencanaKontrol: string
    tglTerbit: string
    sepAsal: string
    tglSep: string
    dokter: string
    statusTerbit: 'Terbit' | 'Selesai'
}

const columnHelper = createColumnHelper<DataTableFeatures, SuratKontrol>()

export const columns = columnHelper.columns([
    columnHelper.accessor('noSurat', {
        header: 'No Surat',
        cell: (info) => <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('jenisPelayanan', {
        header: 'Jenis Pelayanan',
        cell: (info) => <span className="text-[13px] text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('jenisKontrol', {
        header: 'Jenis Kontrol',
        cell: (info) => <span className="text-[13px] text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('tglRencanaKontrol', {
        header: 'Tgl Rencana Kontrol',
        cell: (info) => <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('tglTerbit', {
        header: 'Tgl Terbit',
        cell: (info) => <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('sepAsal', {
        header: 'SEP Asal',
        cell: (info) => <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('tglSep', {
        header: 'Tgl SEP',
        cell: (info) => <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('dokter', {
        header: 'Dokter',
        cell: (info) => <span className="text-[13px] font-medium text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('statusTerbit', {
        header: 'Status Terbit',
        cell: (info) => (
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-white text-emerald-600 border border-neutral-200/90">
                {info.getValue()}
            </span>
        ),
    }),
])
