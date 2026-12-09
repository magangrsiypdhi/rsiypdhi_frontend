'use client'

import { createColumnHelper } from '@tanstack/react-table'

import { type DataTableFeatures } from './table-features'

export type HistorySkdpRsItem = {
    id: string
    tgl: string
    klinik: string
    dokter: string
    ket: string
    diagnosa: string
    noSuratKontrol?: string
    noSep?: string
    tanggalKontrol?: string
    jamKontrol?: string
    tglSuratRujukan?: string
    terapi?: string
    alasanDirawat?: string[]
    status?: string
}

const columnHelper = createColumnHelper<DataTableFeatures, HistorySkdpRsItem>()

export const columns = columnHelper.columns([
    columnHelper.accessor('tgl', {
        header: 'TGL',
        cell: (info) => (
            <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue() || '-'}</span>
        ),
    }),

    columnHelper.accessor('klinik', {
        header: 'KLINIK',
        cell: (info) => <span className="text-[13px] text-neutral-800">{info.getValue() || '-'}</span>,
    }),

    columnHelper.accessor('dokter', {
        header: 'DOKTER',
        cell: (info) => <span className="text-[13px] font-medium text-neutral-800">{info.getValue() || '-'}</span>,
    }),

    columnHelper.accessor('ket', {
        header: 'KET',
        cell: (info) => (
            <span className="inline-flex items-center rounded-full border border-neutral-200/90 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                {info.getValue() || '-'}
            </span>
        ),
    }),

    columnHelper.accessor('diagnosa', {
        header: 'DIAGNOSA',
        cell: (info) => (
            <p className="max-w-72 truncate text-[13px] text-neutral-700" title={info.getValue()}>
                {info.getValue() || '-'}
            </p>
        ),
    }),
])
