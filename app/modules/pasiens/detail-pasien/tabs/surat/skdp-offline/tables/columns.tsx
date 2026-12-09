'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { Printer, Trash2 } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { type DataTableFeatures } from './table-features'

export type SkdpOfflineItem = {
    id: string
    tanggalKontrol: string
    jamKontrol?: string
    noSurat: string
    kodeSurat?: string
    klinik: string
    dokter: string
    terapi: string
    anjuran: string
    diagnosa: string
    statusLabel: string
}

export type SkdpOfflineColumnActions = {
    onPrint?: (item: SkdpOfflineItem) => void
    onDelete?: (item: SkdpOfflineItem) => void
}

const columnHelper = createColumnHelper<DataTableFeatures, SkdpOfflineItem>()

export function createColumns(actions?: SkdpOfflineColumnActions) {
    return columnHelper.columns([
        columnHelper.accessor('tanggalKontrol', {
            header: 'Tanggal Kontrol',
            cell: (info) => {
                const { jamKontrol } = info.row.original

                return (
                    <div className="flex w-28 flex-wrap gap-x-2 gap-y-0.5 leading-snug">
                        <span className="font-mono text-[13px] tabular-nums text-neutral-800">
                            {info.getValue() || '-'}
                        </span>
                        {jamKontrol && (
                            <span className="font-mono text-[11px] tabular-nums text-neutral-500">{jamKontrol}</span>
                        )}
                    </div>
                )
            },
        }),

        columnHelper.accessor('noSurat', {
            header: 'Surat',
            cell: (info) => {
                const { kodeSurat } = info.row.original

                return (
                    <div className="flex w-20 flex-wrap items-center gap-1.5 leading-none">
                        <span className="font-mono text-[13px] font-semibold tabular-nums text-neutral-800">
                            {info.getValue() || '-'}
                        </span>
                        {kodeSurat && (
                            <span className="inline-flex items-center rounded border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700">
                                {kodeSurat}
                            </span>
                        )}
                    </div>
                )
            },
        }),

        columnHelper.accessor('klinik', {
            header: 'Klinik',
            cell: (info) => {
                const { dokter } = info.row.original

                return (
                    <div className="flex w-44 flex-wrap gap-x-1.5 gap-y-0.5 leading-snug">
                        <span className="text-xs font-medium uppercase text-sky-700">{info.getValue() || '-'}</span>
                        {dokter && <span className="text-xs font-medium text-neutral-800">{dokter}</span>}
                    </div>
                )
            },
        }),

        columnHelper.display({
            id: 'terapiAnjuran',
            header: 'Terapi & Anjuran',
            cell: (info) => {
                const { terapi, anjuran } = info.row.original

                return (
                    <div className="flex w-88 flex-wrap gap-y-2 leading-relaxed text-xs text-neutral-700">
                        <div className="flex flex-wrap gap-x-1">
                            <span className="font-semibold text-neutral-900">Terapi:</span>
                            <span className="whitespace-pre-line">{terapi || '-'}</span>
                        </div>
                        {anjuran && (
                            <div className="flex flex-wrap gap-x-1">
                                <span className="font-semibold text-neutral-900">Anjuran:</span>
                                <span className="whitespace-pre-line">{anjuran}</span>
                            </div>
                        )}
                    </div>
                )
            },
        }),

        columnHelper.accessor('diagnosa', {
            header: 'DIAGNOSA',
            cell: (info) => (
                <div className="flex w-56 flex-wrap leading-snug text-xs text-neutral-700">
                    <span className="whitespace-pre-line">{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('statusLabel', {
            header: 'Status',
            cell: (info) => (
                <div className="flex w-28 flex-wrap items-center justify-center">
                    <span className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                        {info.getValue() || 'Tercatat'}
                    </span>
                </div>
            ),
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
                            aria-label="Cetak surat SKDP offline"
                            className="h-7 w-7 rounded bg-sky-500 text-white shadow-none hover:bg-sky-600"
                        >
                            <Printer className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            type="button"
                            size="icon-xs"
                            onClick={() => actions?.onDelete?.(item)}
                            aria-label="Hapus surat SKDP offline"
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
