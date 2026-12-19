import { createColumnHelper } from '@tanstack/react-table'
import { AlertCircleIcon } from 'lucide-react'
import type { DataTableFeatures } from './table-features'

export type CatatanKlinis = {
    teks: string
    isAlergi?: boolean
}

export type Pasien = {
    id: string
    pasienId: string
    antri: string
    noRm: string
    nama: string
    umur: string
    isPrioritas?: boolean
    belumTriase?: boolean
    alamat: string
    tipe: string
    antrian: number
    kategoriTab: 'belum' | 'sudah' | 'mutasi'
    catatanKlinis?: CatatanKlinis
}

const columnHelper = createColumnHelper<DataTableFeatures, Pasien>()

export const columns = columnHelper.columns([
    columnHelper.accessor('antri', {
        header: 'No. Antri',
        cell: (info) => (
            <div className="inline-flex items-center justify-center min-w-9 rounded-md text-xs font-semibold text-neutral-700">
                {info.getValue()}
            </div>
        ),
    }),

    columnHelper.accessor('noRm', {
        header: 'No. RM',
        cell: (info) => {
            const noRm = info.getValue()
            const { isPrioritas } = info.row.original

            return isPrioritas ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-100/90 border border-amber-200/80 text-xs font-bold text-amber-900">
                    {noRm}
                </span>
            ) : (
                <span className="px-1 text-xs font-medium text-teal-700">{noRm}</span>
            )
        },
    }),

    columnHelper.accessor('nama', {
        header: 'Nama Pasien',
        cell: (info) => {
            const nama = info.getValue()
            const { umur, isPrioritas, belumTriase } = info.row.original

            return (
                <div className="flex flex-col gap-1 max-w-57.5">
                    <div className="text-sm tracking-tight text-neutral-800 truncate">
                        {nama} <span className="font-normal text-neutral-500 text-xs">({umur})</span>
                    </div>
                    {(isPrioritas || belumTriase) && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                            {isPrioritas && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-200/80 text-[10px] font-bold tracking-wide text-amber-800 uppercase leading-none">
                                    PRIORITAS
                                </span>
                            )}
                            {belumTriase && (
                                <span className="px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200/80 text-[10px] font-medium tracking-wide text-teal-700 uppercase leading-none">
                                    BELUM TRIASE
                                </span>
                            )}
                        </div>
                    )}
                </div>
            )
        },
    }),

    columnHelper.accessor('alamat', {
        header: 'Alamat',
        cell: (info) => <p className="text-xs text-neutral-600 max-w-52.5 truncate">{info.getValue()}</p>,
    }),

    columnHelper.accessor('tipe', {
        header: 'Tipe',
        cell: (info) => {
            const tipe = info.getValue()
            const isBpjs = tipe.toUpperCase() === 'BPJS'

            return (
                <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold tracking-wide uppercase ${
                        isBpjs
                            ? 'bg-emerald-50 border-emerald-200/80 text-emerald-700'
                            : 'bg-neutral-100 border-neutral-200/80 text-neutral-700'
                    }`}
                >
                    {tipe}
                </span>
            )
        },
    }),

    columnHelper.accessor('antrian', {
        header: 'Antrian',
        cell: (info) => {
            const antrian = info.getValue()
            const isSelesai = info.row.original.kategoriTab === 'sudah'

            return (
                <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs font-medium ${
                        isSelesai
                            ? 'bg-teal-50 border-teal-200/80 text-teal-700'
                            : 'bg-amber-50 border-amber-200/80 text-amber-700'
                    }`}
                >
                    <span className={`size-1.5 rounded-full ${isSelesai ? 'bg-teal-500' : 'bg-amber-500'}`} />
                    {antrian}
                </span>
            )
        },
    }),

    columnHelper.accessor('catatanKlinis', {
        header: 'Catatan Klinis',
        cell: (info) => {
            const catatan = info.getValue()
            if (!catatan) return null

            return (
                <div
                    className={`flex items-center gap-1.5 text-xs max-w-55 ${
                        catatan.isAlergi ? 'text-red-600 font-medium' : 'text-neutral-600'
                    }`}
                >
                    {catatan.isAlergi && <AlertCircleIcon className="h-3.5 w-3.5 shrink-0 text-red-500" />}
                    <span className="truncate">{catatan.teks}</span>
                </div>
            )
        },
    }),
])
