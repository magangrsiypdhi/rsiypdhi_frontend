'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { Printer, Trash2 } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { type DataTableFeatures } from './table-features'

export type SuratPerintahMondokItem = {
    id: string
    noSurat: string
    kodeSurat?: string
    tanggalRujukan: string
    rujukan: string
    ruang: string
    kondisiPasien: string
    indikasiMondok: string
    kronologis: string
    diagnosa: string
}

export type SuratPerintahMondokColumnActions = {
    onPrint?: (item: SuratPerintahMondokItem) => void
    onDelete?: (item: SuratPerintahMondokItem) => void
}

const columnHelper = createColumnHelper<DataTableFeatures, SuratPerintahMondokItem>()

export function createColumns(actions?: SuratPerintahMondokColumnActions) {
    return columnHelper.columns([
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
                            <span className="inline-flex items-center rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                {kodeSurat}
                            </span>
                        )}
                    </div>
                )
            },
        }),

        columnHelper.accessor('tanggalRujukan', {
            header: 'Tanggal Rujukan',
            cell: (info) => (
                <div className="flex w-44 flex-wrap leading-snug text-xs text-neutral-800">
                    <span>{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('rujukan', {
            header: 'Rujukan',
            cell: (info) => (
                <div className="flex w-36 flex-wrap leading-snug text-xs text-neutral-700">
                    <span>{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('ruang', {
            header: 'Ruang',
            cell: (info) => (
                <div className="flex w-48 flex-wrap leading-snug text-xs font-medium text-neutral-800">
                    <span>{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('kondisiPasien', {
            header: 'Kondisi Pasien',
            cell: (info) => (
                <div className="flex w-40 flex-wrap leading-snug text-xs text-neutral-700">
                    <span>{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('indikasiMondok', {
            header: 'Indikasi Mondok',
            cell: (info) => (
                <div className="flex w-44 flex-wrap leading-snug text-xs text-neutral-700">
                    <span>{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('kronologis', {
            header: 'Kronologis',
            cell: (info) => (
                <div className="flex w-36 flex-wrap leading-snug text-xs text-neutral-700">
                    <span className="whitespace-pre-line">{info.getValue() || '-'}</span>
                </div>
            ),
        }),

        columnHelper.accessor('diagnosa', {
            header: 'DIAGNOSA',
            cell: (info) => (
                <div className="flex w-48 flex-wrap leading-snug text-xs text-neutral-800">
                    <span className="whitespace-pre-line">{info.getValue() || '-'}</span>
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
                            aria-label="Cetak surat perintah mondok"
                            className="h-7 w-7 rounded bg-sky-500 text-white shadow-none hover:bg-sky-600"
                        >
                            <Printer className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            type="button"
                            size="icon-xs"
                            onClick={() => actions?.onDelete?.(item)}
                            aria-label="Hapus surat perintah mondok"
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
