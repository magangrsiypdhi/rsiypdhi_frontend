'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { Printer, Trash2 } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { type DataTableFeatures } from './table-features'

export type SuratKematianItem = {
    id: string
    noSurat: string
    mulaiRawat: string
    unitRawat: string
    dokter: string
    tanggalMeninggal: string
    jamMeninggal?: string
}

export type SuratKematianColumnActions = {
    onPrint?: (item: SuratKematianItem) => void
    onDelete?: (item: SuratKematianItem) => void
}

const columnHelper = createColumnHelper<DataTableFeatures, SuratKematianItem>()

export function createColumns(actions?: SuratKematianColumnActions) {
    return columnHelper.columns([
        columnHelper.accessor('noSurat', {
            header: 'Surat',
            cell: (info) => (
                <div className="flex w-44 flex-wrap items-center leading-none">
                    <span className="inline-flex items-center rounded border border-emerald-200 bg-emerald-50 px-2 py-1 font-mono text-[11px] font-semibold tabular-nums text-emerald-700">
                        {info.getValue() || '-'}
                    </span>
                </div>
            ),
        }),

        columnHelper.accessor('mulaiRawat', {
            header: 'Mulai Rawat',
            cell: (info) => (
                <div className="flex w-44 flex-wrap leading-snug text-xs text-neutral-800">
                    <span>{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('unitRawat', {
            header: 'Unit Rawat',
            cell: (info) => (
                <div className="flex w-36 flex-wrap leading-snug text-xs font-medium text-neutral-800">
                    <span>{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('dokter', {
            header: 'Dokter',
            cell: (info) => (
                <div className="flex w-56 flex-wrap leading-snug text-xs text-neutral-800">
                    <span>{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('tanggalMeninggal', {
            header: 'Tanggal Meninggal',
            cell: (info) => {
                const { jamMeninggal } = info.row.original

                return (
                    <div className="flex w-44 flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-xs leading-snug tabular-nums text-neutral-800">
                        <span>{info.getValue() || '-'}</span>
                        {jamMeninggal && (
                            <>
                                <span className="text-neutral-400">/</span>
                                <span>{jamMeninggal}</span>
                            </>
                        )}
                    </div>
                )
            },
        }),

        columnHelper.display({
            id: 'aksi',
            header: '',
            cell: (info) => {
                const item = info.row.original

                return (
                    <div className="flex flex-wrap items-center gap-1.5" onDoubleClick={(e) => e.stopPropagation()}>
                        <Button
                            type="button"
                            size="icon-xs"
                            onClick={() => actions?.onPrint?.(item)}
                            aria-label="Cetak surat kematian"
                            className="h-7 w-7 rounded bg-sky-500 text-white shadow-none hover:bg-sky-600"
                        >
                            <Printer className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            type="button"
                            size="icon-xs"
                            onClick={() => actions?.onDelete?.(item)}
                            aria-label="Hapus surat kematian"
                            className="h-7 w-7 rounded bg-rose-500 text-white shadow-none hover:bg-rose-600"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                )
            },
        }),
    ])
}
