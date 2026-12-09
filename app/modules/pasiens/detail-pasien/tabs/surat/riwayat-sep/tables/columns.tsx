'use client'

import { createColumnHelper } from '@tanstack/react-table'

import { type DataTableFeatures } from './table-features'

export type RiwayatSepItem = {
    id: string
    tglSep: string
    noSep: string
    rawat: string
    poli: string
    ppk: string
    diagnosa: string
}

const columnHelper = createColumnHelper<DataTableFeatures, RiwayatSepItem>()

export const columns = columnHelper.columns([
    columnHelper.accessor('tglSep', {
        header: 'TGL SEP',
        cell: (info) => (
            <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue() || '-'}</span>
        ),
    }),

    columnHelper.accessor('noSep', {
        header: 'NO SEP',
        cell: (info) => (
            <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue() || '-'}</span>
        ),
    }),

    columnHelper.accessor('rawat', {
        header: 'RAWAT',
        cell: (info) => <span className="text-[13px] text-neutral-800">{info.getValue() || '-'}</span>,
    }),

    columnHelper.accessor('poli', {
        header: 'POLI',
        cell: (info) => <span className="text-[13px] text-neutral-800">{info.getValue() || '-'}</span>,
    }),

    columnHelper.accessor('ppk', {
        header: 'PPK',
        cell: (info) => <span className="text-[13px] font-medium text-neutral-800">{info.getValue() || '-'}</span>,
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
