'use client'

import { createColumnHelper } from '@tanstack/react-table'

import { type DataTableFeatures } from './table-features'

export type RujukanKunjungan = {
    id: string
    no: number
    tanggalKunjungan: string
    poliRujukan: string
    kodePoli: string
    keluhan: string
    providerPerujuk: string
    kodeProvider: string
    nomorKunjungan: string
    kodeDiagnosa: string
    namaDiagnosa: string
    jenisPelayanan: string
    kodeJenisPelayanan: string
}

const columnHelper = createColumnHelper<DataTableFeatures, RujukanKunjungan>()

export const columns = columnHelper.columns([
    columnHelper.accessor('no', {
        header: 'No',
        cell: (info) => <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('tanggalKunjungan', {
        header: 'Tanggal Kunjungan',
        cell: (info) => <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue()}</span>,
    }),

    columnHelper.accessor('poliRujukan', {
        header: 'Poli Rujukan',
        cell: (info) => {
            const { kodePoli } = info.row.original

            return (
                <div className="flex flex-col leading-snug">
                    <span className="text-[13px] text-neutral-800">{info.getValue() || '-'}</span>
                    {kodePoli && <span className="font-mono text-[11px] text-neutral-500">{kodePoli}</span>}
                </div>
            )
        },
    }),

    columnHelper.accessor('keluhan', {
        header: 'Keluhan',
        cell: (info) => (
            <p className="max-w-56 whitespace-normal leading-snug text-[13px] text-neutral-800">
                {info.getValue() || '-'}
            </p>
        ),
    }),

    columnHelper.accessor('providerPerujuk', {
        header: 'Provider Perujuk',
        cell: (info) => {
            const { kodeProvider } = info.row.original

            return (
                <div className="flex flex-col leading-snug">
                    <span className="text-[13px] text-neutral-800">{info.getValue() || '-'}</span>
                    {kodeProvider && (
                        <span className="font-mono text-[11px] tabular-nums text-neutral-500">{kodeProvider}</span>
                    )}
                </div>
            )
        },
    }),

    columnHelper.accessor('nomorKunjungan', {
        header: 'Nomor Kunjungan',
        cell: (info) => (
            <span className="font-mono text-[13px] tabular-nums text-neutral-800">{info.getValue() || '-'}</span>
        ),
    }),

    columnHelper.accessor('namaDiagnosa', {
        header: 'Diagnosa',
        cell: (info) => {
            const { kodeDiagnosa } = info.row.original

            return (
                <div className="flex flex-col leading-snug">
                    {kodeDiagnosa && <span className="text-[13px] text-neutral-800">{kodeDiagnosa}</span>}
                    <span className="text-[12px] text-neutral-600">{info.getValue() || '-'}</span>
                </div>
            )
        },
    }),

    columnHelper.accessor('jenisPelayanan', {
        header: 'Jenis Pelayanan',
        cell: (info) => {
            const { kodeJenisPelayanan } = info.row.original

            return (
                <div className="flex flex-col leading-snug">
                    <span className="text-[13px] text-neutral-800">{info.getValue() || '-'}</span>
                    {kodeJenisPelayanan && (
                        <span className="text-[12px] text-neutral-600">Kode: {kodeJenisPelayanan}</span>
                    )}
                </div>
            )
        },
    }),
])
