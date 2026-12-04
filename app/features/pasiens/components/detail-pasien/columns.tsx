'use client'

import { createColumnHelper } from '@tanstack/react-table'

import { type DataTableFeatures } from './table-features'

export type CatatanKlinis = {
    teks: string
    isAlergi?: boolean
}

export type DetailPasien = {
    id: string
    bagianPengisian: string
    ringkasan: string
}

const columnHelper = createColumnHelper<DataTableFeatures, DetailPasien>()

export const columns = columnHelper.columns([
    columnHelper.accessor('bagianPengisian', {
        header: 'Bagian Pengisian',
        cell: (info) => (
            <div className="inline-flex items-center justify-center min-w-9 rounded-md text-xs font-semibold text-neutral-700">
                {info.getValue()}
            </div>
        ),
    }),

    columnHelper.accessor('ringkasan', {
        header: 'Ringkasan',
        cell: (info) => {
            return (
                <div className="inline-flex items-center justify-center min-w-9 rounded-md text-xs font-semibold text-neutral-700">
                    {info.getValue()}
                </div>
            )
        },
    }),
])
