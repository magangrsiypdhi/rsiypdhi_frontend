'use client'

import {
    ArrowLeft,
    CalendarClock,
    ClipboardList,
    FlaskConical,
    Plus,
    Printer,
    RefreshCw,
    Save,
    Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Textarea } from '~/components/ui/textarea'
import { logFn } from '~/lib/utils'
import { dokterOptions, poliklinikOptions } from '../consts'
import type { KontrolState } from '../types'
import { createColumns, type SkdpOfflineItem } from './tables/columns'
import { fetchData } from './tables/fetch-data'
import { DataTable } from './tables/table'

export type { SkdpOfflineItem }

type SkdpOfflineProps = {
    items?: SkdpOfflineItem[]
    onRefresh?: () => void | Promise<void>
    onSelectItem?: (item: SkdpOfflineItem) => void
    onPrintItem?: (item: SkdpOfflineItem) => void
    onDeleteItem?: (item: SkdpOfflineItem) => void
    onCreateSkdpOffline?: (payload: {
        kontrol: KontrolState
        keterangan: SkdpOfflineKeteranganState
    }) => void | Promise<void>
}

type SkdpOfflineKeteranganState = {
    diagnosa: string
    terapi: string
    alasanMasihDirawat: string
    tglSuratRujukan: string
}

const initialKontrol: KontrolState = {
    poliklinik: 'KLINIK PENYAKIT DALAM',
    namaDokter: 'dr. ANDRI RAIS, SP.PD',
    tanggal: '12/07/2026',
    jam: '09:21:03',
}

const initialKeterangan: SkdpOfflineKeteranganState = {
    diagnosa: 'DMT2 uncontrolled (), HT sekunder (), OA genu S ()',
    terapi: 'R/PIOGLITAZONE 30MG TABLET, Jumlah: 31\n   1x1,\n_______________________________',
    alasanMasihDirawat: '1. Stabilisasi Penyakit\n2.\n3.',
    tglSuratRujukan: '12/07/2026',
}

function FormBuatSkdpOffline({
    onClose,
    onSubmitSkdpOffline,
}: {
    onClose: () => void
    onSubmitSkdpOffline?: SkdpOfflineProps['onCreateSkdpOffline']
}) {
    const [kontrol, setKontrol] = useState<KontrolState>(initialKontrol)
    const [keterangan, setKeterangan] = useState<SkdpOfflineKeteranganState>(initialKeterangan)

    const handleRefreshForm = () => {
        setKontrol(initialKontrol)
        setKeterangan(initialKeterangan)
        logFn()({ action: 'reset_form_skdp_offline' })
    }

    const handleSimpan = async () => {
        const payload = { kontrol, keterangan }
        logFn()({ action: 'save_skdp_offline', ...payload })
        await onSubmitSkdpOffline?.(payload)
        onClose()
    }

    return (
        <div className="flex flex-col gap-y-3 text-xs">
            {/* Header Form */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold tracking-tight text-neutral-800">Buat SKDP Offline</h2>
                    <p className="text-xs text-neutral-500">Lengkapi data kontrol dan keterangan SKDP offline baru</p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onClose}
                    className="h-8 rounded-md border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                >
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                    Kembali ke Daftar
                </Button>
            </div>

            <div className="grid w-full grid-cols-1 items-start gap-3 lg:grid-cols-12">
                {/* KOLOM KIRI (8/12): KONTROL & KETERANGAN */}
                <div className="flex min-w-0 flex-col gap-3 lg:col-span-8">
                    <Card className="gap-0 border-neutral-200 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2 px-3.5 py-2.5">
                            <CalendarClock className="size-4 shrink-0 text-neutral-700" />
                            <CardTitle className="text-xs font-semibold text-neutral-800">Kontrol</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-2.5 p-3.5">
                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label
                                    htmlFor="skdp-offline-kontrol-poliklinik"
                                    className="text-xs font-medium text-neutral-700"
                                >
                                    Poliklinik :
                                </Label>
                                <Select
                                    value={kontrol.poliklinik}
                                    onValueChange={(val) =>
                                        setKontrol((prev) => ({ ...prev, poliklinik: String(val ?? '') }))
                                    }
                                >
                                    <SelectTrigger
                                        id="skdp-offline-kontrol-poliklinik"
                                        className="h-8 border-neutral-200 bg-white text-xs shadow-none"
                                    >
                                        <SelectValue placeholder="Pilih poliklinik" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {poliklinikOptions.map((poli) => (
                                            <SelectItem key={poli} value={poli} className="text-xs">
                                                {poli}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label
                                    htmlFor="skdp-offline-kontrol-dokter"
                                    className="text-xs font-medium text-neutral-700"
                                >
                                    Nama Dokter :
                                </Label>
                                <Select
                                    value={kontrol.namaDokter}
                                    onValueChange={(val) =>
                                        setKontrol((prev) => ({ ...prev, namaDokter: String(val ?? '') }))
                                    }
                                >
                                    <SelectTrigger
                                        id="skdp-offline-kontrol-dokter"
                                        className="h-8 border-neutral-200 bg-white text-xs shadow-none"
                                    >
                                        <SelectValue placeholder="Pilih dokter" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {dokterOptions.map((dokter) => (
                                            <SelectItem key={dokter} value={dokter} className="text-xs">
                                                {dokter}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label
                                    htmlFor="skdp-offline-kontrol-tanggal"
                                    className="text-xs font-medium text-neutral-700"
                                >
                                    Tanggal :
                                </Label>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Input
                                        id="skdp-offline-kontrol-tanggal"
                                        type="text"
                                        value={kontrol.tanggal}
                                        onChange={(e) => setKontrol((prev) => ({ ...prev, tanggal: e.target.value }))}
                                        className="h-8 w-32 border-neutral-200 bg-white font-mono text-xs tabular-nums shadow-none"
                                    />
                                    <Label
                                        htmlFor="skdp-offline-kontrol-jam"
                                        className="text-xs font-medium text-neutral-700"
                                    >
                                        Jam :
                                    </Label>
                                    <Input
                                        id="skdp-offline-kontrol-jam"
                                        type="text"
                                        value={kontrol.jam}
                                        onChange={(e) => setKontrol((prev) => ({ ...prev, jam: e.target.value }))}
                                        className="h-8 w-24 border-neutral-200 bg-white font-mono text-xs tabular-nums shadow-none"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        onClick={() => logFn()({ action: 'lihat_jadwal_kontrol_offline', kontrol })}
                                        className="h-8 border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                    >
                                        Lihat Jadwal
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 border-neutral-200 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2 px-3.5 py-2.5">
                            <ClipboardList className="size-4 shrink-0 text-neutral-700" />
                            <CardTitle className="text-xs font-semibold text-neutral-800">Keterangan</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-2.5 p-3.5">
                            <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label
                                    htmlFor="skdp-offline-ket-diagnosa"
                                    className="pt-1.5 text-xs font-medium text-neutral-700"
                                >
                                    Diagnosa :
                                </Label>
                                <Textarea
                                    id="skdp-offline-ket-diagnosa"
                                    value={keterangan.diagnosa}
                                    onChange={(e) => setKeterangan((prev) => ({ ...prev, diagnosa: e.target.value }))}
                                    className="min-h-16 border-neutral-200 bg-white text-xs shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label
                                    htmlFor="skdp-offline-ket-terapi"
                                    className="pt-1.5 text-xs font-medium text-neutral-700"
                                >
                                    Terapi :
                                </Label>
                                <Textarea
                                    id="skdp-offline-ket-terapi"
                                    value={keterangan.terapi}
                                    onChange={(e) => setKeterangan((prev) => ({ ...prev, terapi: e.target.value }))}
                                    className="min-h-20 border-neutral-200 bg-white font-mono text-xs shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label
                                    htmlFor="skdp-offline-ket-alasan-dirawat"
                                    className="pt-1.5 text-xs font-medium text-neutral-700"
                                >
                                    Alasan Masih Dirawat :
                                </Label>
                                <Textarea
                                    id="skdp-offline-ket-alasan-dirawat"
                                    value={keterangan.alasanMasihDirawat}
                                    onChange={(e) =>
                                        setKeterangan((prev) => ({ ...prev, alasanMasihDirawat: e.target.value }))
                                    }
                                    className="min-h-20 border-neutral-200 bg-white text-xs shadow-none"
                                />
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                                <Label
                                    htmlFor="skdp-offline-tgl-surat-rujukan"
                                    className="text-xs font-medium text-neutral-700"
                                >
                                    Tgl Surat Rujukan :
                                </Label>
                                <Input
                                    id="skdp-offline-tgl-surat-rujukan"
                                    type="text"
                                    value={keterangan.tglSuratRujukan}
                                    onChange={(e) =>
                                        setKeterangan((prev) => ({ ...prev, tglSuratRujukan: e.target.value }))
                                    }
                                    className="h-8 w-36 border-neutral-200 bg-white font-mono text-xs tabular-nums shadow-none"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* KOLOM KANAN (4/12): TOMBOL AKSI */}
                <div className="flex min-w-0 flex-col gap-3 lg:col-span-4">
                    <Card className="gap-0 border-neutral-200 bg-white py-0 shadow-none">
                        <CardContent className="space-y-3 p-3.5">
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => window.print()}
                                    className="h-auto flex-col gap-1 border-neutral-200 bg-white py-2.5 text-[11px] font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                >
                                    <Printer className="size-3.5 text-emerald-700" />
                                    <span>Cetak Surat</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => window.print()}
                                    className="h-auto flex-col gap-1 border-neutral-200 bg-white py-2.5 text-[11px] font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                >
                                    <Printer className="size-3.5 text-emerald-700" />
                                    <span className="leading-tight">Cetak Surat Rehab</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => logFn()({ action: 'hapus_pendaftaran_skdp_offline' })}
                                    className="h-auto flex-col gap-1 border-neutral-200 bg-white py-2.5 text-[11px] font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                >
                                    <Trash2 className="size-3.5 text-rose-600" />
                                    <span className="leading-tight">Hapus Pendaftaran</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => logFn()({ action: 'tambah_pengantar_cek_lab_offline' })}
                                    className="h-auto flex-col gap-1 border-neutral-200 bg-white py-2.5 text-[11px] font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                >
                                    <FlaskConical className="size-3.5 text-emerald-700" />
                                    <span className="leading-tight">Pengantar Cek Lab</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={handleRefreshForm}
                                    className="col-span-2 h-auto flex-col gap-1 border-neutral-200 bg-white py-2.5 text-[11px] font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                >
                                    <RefreshCw className="size-3.5 text-emerald-700" />
                                    <span>Refresh</span>
                                </Button>
                            </div>

                            <div className="flex items-center justify-end gap-2 border-t border-neutral-200/80 pt-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={onClose}
                                    className="h-8 border-neutral-200 bg-white px-3.5 text-xs font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                >
                                    Selesai
                                </Button>

                                <Button
                                    type="button"
                                    size="xs"
                                    onClick={handleSimpan}
                                    className="h-8 gap-1.5 px-4 text-xs font-medium text-white shadow-none"
                                >
                                    <Save className="size-3.5" />
                                    Simpan
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export default function SkdpOffline({
    items,
    onRefresh,
    onSelectItem,
    onPrintItem,
    onDeleteItem,
    onCreateSkdpOffline,
}: SkdpOfflineProps = {}) {
    const [searchParams, setSearchParams] = useSearchParams()
    const [globalFilter, setGlobalFilter] = useState('')
    const [isRefreshing, setIsRefreshing] = useState(false)

    const isNewSkdpOffline = searchParams.get('new-skdp-offline') === 'true'
    const data = items ?? fetchData()

    const columns = useMemo(
        () =>
            createColumns({
                onPrint: onPrintItem,
                onDelete: onDeleteItem,
            }),
        [onPrintItem, onDeleteItem],
    )

    function handleOpenNewSkdpOffline() {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            next.set('new-skdp-offline', 'true')
            return next
        })
    }

    function handleCloseNewSkdpOffline() {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            next.delete('new-skdp-offline')
            return next
        })
    }

    async function handleRefresh() {
        logFn()({ action: 'refresh_skdp_offline', totalItems: data.length })
        if (!onRefresh) return

        setIsRefreshing(true)
        try {
            await onRefresh()
        } finally {
            setIsRefreshing(false)
        }
    }

    if (isNewSkdpOffline) {
        return <FormBuatSkdpOffline onClose={handleCloseNewSkdpOffline} onSubmitSkdpOffline={onCreateSkdpOffline} />
    }

    return (
        <div className="flex flex-col gap-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold tracking-tight text-neutral-800">SKDP Offline</h2>
                    <p className="text-xs text-neutral-500">Daftar surat kontrol internal tanpa pengiriman BPJS</p>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleOpenNewSkdpOffline}
                        className="h-8 rounded-md px-2.5 text-xs font-medium text-white shadow-none"
                    >
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        Buat SKDP
                    </Button>

                    {onRefresh && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isRefreshing}
                            onClick={handleRefresh}
                            className="h-8 rounded-md border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80 disabled:opacity-40"
                        >
                            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                            {isRefreshing ? 'Memuat...' : 'Refresh'}
                        </Button>
                    )}
                </div>
            </div>

            <div>
                <DataTable
                    columns={columns}
                    data={data}
                    globalFilter={globalFilter}
                    setGlobalFilter={setGlobalFilter}
                    onRowDoubleClick={onSelectItem}
                />
            </div>
        </div>
    )
}
