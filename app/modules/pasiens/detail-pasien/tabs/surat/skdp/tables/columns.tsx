'use client'

import { createColumnHelper } from '@tanstack/react-table'
import { Printer, Trash2 } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { type DataTableFeatures } from './table-features'

export type SuratSkdpItem = {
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
    noSuratBpjs?: string
    tglSuratBpjs?: string
}

export type SuratSkdpColumnActions = {
    onPrint?: (item: SuratSkdpItem) => void
    onDelete?: (item: SuratSkdpItem) => void
}

const columnHelper = createColumnHelper<DataTableFeatures, SuratSkdpItem>()

// Dasar semua sel: batalkan whitespace-nowrap dari TableCell,
// dan patahkan kata panjang tanpa spasi.
const CELL = 'flex min-w-0 flex-col whitespace-normal [overflow-wrap:anywhere]'

export function createColumns(actions?: SuratSkdpColumnActions) {
    return columnHelper.columns([
        columnHelper.accessor('tanggalKontrol', {
            header: 'Tanggal Kontrol',
            cell: (info) => {
                const { jamKontrol } = info.row.original

                return (
                    <div className={`${CELL} w-fit gap-0.5 leading-snug`}>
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
                    <div className={`${CELL} w-14 items-start gap-1 leading-snug`}>
                        <span className="font-mono text-[13px] font-semibold tabular-nums text-neutral-800">
                            {info.getValue() || '-'}
                        </span>
                        {kodeSurat && (
                            <span className="max-w-full rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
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
                    <div className={`${CELL} w-44 gap-0.5 text-xs font-medium leading-snug`}>
                        <span className="uppercase text-sky-700">{info.getValue() || '-'}</span>
                        {dokter && <span className="text-neutral-800">{dokter}</span>}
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
                    <div className={`${CELL} w-88 gap-2 text-xs leading-relaxed text-neutral-700`}>
                        <div>
                            <span className="font-semibold text-neutral-900">Terapi:</span>
                            <p className="whitespace-pre-line">{terapi || '-'}</p>
                        </div>
                        {anjuran && (
                            <div>
                                <span className="font-semibold text-neutral-900">Anjuran:</span>
                                <p className="whitespace-pre-line">{anjuran}</p>
                            </div>
                        )}
                    </div>
                )
            },
        }),

        columnHelper.accessor('diagnosa', {
            header: 'DIAGNOSA',
            cell: (info) => (
                <div className={`${CELL} w-56 text-xs leading-snug text-neutral-700`}>
                    <p className="whitespace-pre-line">{info.getValue() || '-'}</p>
                </div>
            ),
        }),

        columnHelper.accessor('statusLabel', {
            header: 'Status',
            cell: (info) => {
                const { noSuratBpjs, tglSuratBpjs } = info.row.original

                return (
                    <div className={`${CELL} w-36 items-center gap-1 text-center`}>
                        <span className="max-w-full rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-white">
                            ✓ {info.getValue() || 'Tercatat'}
                        </span>
                        {(noSuratBpjs || tglSuratBpjs) && (
                            <div className="flex w-full flex-col gap-0.5 rounded-md border border-emerald-200/80 bg-emerald-50/70 px-2 py-1 font-mono text-[11px] leading-tight tabular-nums text-emerald-800">
                                {noSuratBpjs && <span>{noSuratBpjs}</span>}
                                {tglSuratBpjs && <span>{tglSuratBpjs}</span>}
                            </div>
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
                    <div className="flex w-max items-center gap-1.5" onDoubleClick={(e) => e.stopPropagation()}>
                        <Button
                            type="button"
                            size="icon-xs"
                            onClick={() => actions?.onPrint?.(item)}
                            aria-label="Cetak surat SKDP"
                            className="h-7 w-7 rounded bg-sky-500 text-white shadow-none hover:bg-sky-600"
                        >
                            <Printer className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            type="button"
                            size="icon-xs"
                            onClick={() => actions?.onDelete?.(item)}
                            aria-label="Hapus surat SKDP"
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
