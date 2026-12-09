'use client'

import { ArrowLeft, ClipboardList, FileHeart, Plus, Printer, RefreshCw, Save, Trash2 } from 'lucide-react'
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
import { createColumns, type SuratKematianItem } from './tables/columns'
import { fetchData } from './tables/fetch-data'
import { DataTable } from './tables/table'

export type { SuratKematianItem }

export type KematianFormState = {
    noSurat: string
    mulaiRawat: string
    unitRawat: string
    dokter: string
    tanggalMeninggal: string
    jamMeninggal: string
    penyebabKematian: string
    keterangan: string
}

type SuratKematianProps = {
    items?: SuratKematianItem[]
    onRefresh?: () => void | Promise<void>
    onSelectItem?: (item: SuratKematianItem) => void
    onPrintItem?: (item: SuratKematianItem) => void
    onDeleteItem?: (item: SuratKematianItem) => void
    onCreateKematian?: (payload: KematianFormState) => void | Promise<void>
}

const initialKematianForm: KematianFormState = {
    noSurat: 'SKM-2026/12/000017',
    mulaiRawat: '2026-12-09',
    unitRawat: poliklinikOptions[0] ?? 'KLINIK PENYAKIT DALAM',
    dokter: dokterOptions[0] ?? 'dr. ANDRI RAIS, SP.PD',
    tanggalMeninggal: '2026-12-09',
    jamMeninggal: '09:13',
    penyebabKematian: '',
    keterangan: '',
}

function FormBuatSuratKematian({
    onClose,
    onSubmitKematian,
}: {
    onClose: () => void
    onSubmitKematian?: SuratKematianProps['onCreateKematian']
}) {
    const [form, setForm] = useState<KematianFormState>(initialKematianForm)

    const handleRefreshForm = () => {
        setForm(initialKematianForm)
        logFn()({ action: 'reset_form_surat_kematian' })
    }

    const handleSimpan = async () => {
        logFn()({ action: 'save_surat_kematian', ...form })
        await onSubmitKematian?.(form)
        onClose()
    }

    return (
        <div className="flex flex-col gap-y-3 text-xs">
            {/* Header Form */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold tracking-tight text-neutral-800">Buat Surat Kematian</h2>
                    <p className="text-xs text-neutral-500">
                        Lengkapi data perawatan, dokter pemeriksa, dan waktu meninggal pasien
                    </p>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onClose}
                    className="h-8 rounded-md border-neutral-200 px-2.5 text-xs font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                >
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                    Kembali ke Daftar
                </Button>
            </div>

            <div className="grid w-full grid-cols-1 items-start gap-3 lg:grid-cols-12">
                {/* KOLOM KIRI (8/12): DATA PERAWATAN & KEMATIAN */}
                <div className="flex min-w-0 flex-col gap-3 lg:col-span-8">
                    <Card className="gap-0 border-neutral-200 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2 px-3.5 py-2.5">
                            <FileHeart className="size-4 shrink-0 text-neutral-700" />
                            <CardTitle className="text-xs font-semibold text-neutral-800">
                                Data Perawatan & Waktu Meninggal
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-2.5 p-3.5">
                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[145px_1fr]">
                                <Label htmlFor="skm-no-surat" className="text-xs font-medium text-neutral-700">
                                    No. Surat :
                                </Label>
                                <Input
                                    id="skm-no-surat"
                                    type="text"
                                    value={form.noSurat}
                                    onChange={(e) => setForm((prev) => ({ ...prev, noSurat: e.target.value }))}
                                    className="h-8 w-56 border-neutral-200 font-mono text-xs tabular-nums shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[145px_1fr]">
                                <Label htmlFor="skm-mulai-rawat" className="text-xs font-medium text-neutral-700">
                                    Mulai Rawat :
                                </Label>
                                <Input
                                    id="skm-mulai-rawat"
                                    type="text"
                                    value={form.mulaiRawat}
                                    onChange={(e) => setForm((prev) => ({ ...prev, mulaiRawat: e.target.value }))}
                                    className="h-8 w-44 border-neutral-200 font-mono text-xs tabular-nums shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[145px_1fr]">
                                <Label htmlFor="skm-unit-rawat" className="text-xs font-medium text-neutral-700">
                                    Unit Rawat :
                                </Label>
                                <Select
                                    value={form.unitRawat}
                                    onValueChange={(val) =>
                                        setForm((prev) => ({ ...prev, unitRawat: String(val ?? '') }))
                                    }
                                >
                                    <SelectTrigger
                                        id="skm-unit-rawat"
                                        className="h-8 border-neutral-200 text-xs shadow-none"
                                    >
                                        <SelectValue placeholder="Pilih unit rawat" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {poliklinikOptions.map((unit) => (
                                            <SelectItem key={unit} value={unit} className="text-xs">
                                                {unit}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[145px_1fr]">
                                <Label htmlFor="skm-dokter" className="text-xs font-medium text-neutral-700">
                                    Dokter :
                                </Label>
                                <Select
                                    value={form.dokter}
                                    onValueChange={(val) => setForm((prev) => ({ ...prev, dokter: String(val ?? '') }))}
                                >
                                    <SelectTrigger
                                        id="skm-dokter"
                                        className="h-8 border-neutral-200 text-xs shadow-none"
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

                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[145px_1fr]">
                                <Label htmlFor="skm-tgl-meninggal" className="text-xs font-medium text-neutral-700">
                                    Tanggal Meninggal :
                                </Label>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Input
                                        id="skm-tgl-meninggal"
                                        type="text"
                                        value={form.tanggalMeninggal}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, tanggalMeninggal: e.target.value }))
                                        }
                                        className="h-8 w-32 border-neutral-200 font-mono text-xs tabular-nums shadow-none"
                                    />
                                    <Label htmlFor="skm-jam-meninggal" className="text-xs font-medium text-neutral-700">
                                        Jam :
                                    </Label>
                                    <Input
                                        id="skm-jam-meninggal"
                                        type="text"
                                        value={form.jamMeninggal}
                                        onChange={(e) => setForm((prev) => ({ ...prev, jamMeninggal: e.target.value }))}
                                        className="h-8 w-24 border-neutral-200 font-mono text-xs tabular-nums shadow-none"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 border-neutral-200 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2 px-3.5 py-2.5">
                            <ClipboardList className="size-4 shrink-0 text-neutral-700" />
                            <CardTitle className="text-xs font-semibold text-neutral-800">
                                Penyebab & Keterangan
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-2.5 p-3.5">
                            <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[145px_1fr]">
                                <Label
                                    htmlFor="skm-penyebab-kematian"
                                    className="pt-1.5 text-xs font-medium text-neutral-700"
                                >
                                    Penyebab Kematian :
                                </Label>
                                <Textarea
                                    id="skm-penyebab-kematian"
                                    value={form.penyebabKematian}
                                    onChange={(e) => setForm((prev) => ({ ...prev, penyebabKematian: e.target.value }))}
                                    className="min-h-16 border-neutral-200 text-xs shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[145px_1fr]">
                                <Label htmlFor="skm-keterangan" className="pt-1.5 text-xs font-medium text-neutral-700">
                                    Keterangan :
                                </Label>
                                <Textarea
                                    id="skm-keterangan"
                                    value={form.keterangan}
                                    onChange={(e) => setForm((prev) => ({ ...prev, keterangan: e.target.value }))}
                                    className="min-h-16 border-neutral-200 text-xs shadow-none"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* KOLOM KANAN (4/12): TOMBOL AKSI */}
                <div className="flex min-w-0 flex-col gap-3 lg:col-span-4">
                    <Card className="gap-0 border-neutral-200 py-0 shadow-none">
                        <CardContent className="space-y-3 p-3.5">
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => window.print()}
                                    className="h-auto flex-col gap-1 border-neutral-200 py-2.5 text-[11px] font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                >
                                    <Printer className="size-3.5 text-emerald-700" />
                                    <span>Cetak Surat</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => logFn()({ action: 'hapus_surat_kematian' })}
                                    className="h-auto flex-col gap-1 border-neutral-200 py-2.5 text-[11px] font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
                                >
                                    <Trash2 className="size-3.5 text-rose-600" />
                                    <span className="leading-tight">Hapus Surat</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={handleRefreshForm}
                                    className="col-span-2 h-auto flex-col gap-1 border-neutral-200 py-2.5 text-[11px] font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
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
                                    className="h-8 border-neutral-200 px-3.5 text-xs font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80"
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

export default function SuratKematian({
    items,
    onRefresh,
    onSelectItem,
    onPrintItem,
    onDeleteItem,
    onCreateKematian,
}: SuratKematianProps = {}) {
    const [searchParams, setSearchParams] = useSearchParams()
    const [globalFilter, setGlobalFilter] = useState('')
    const [isRefreshing, setIsRefreshing] = useState(false)

    const isNewSkm = searchParams.get('new_skm') === 'true'
    const data = items ?? fetchData()

    const columns = useMemo(
        () =>
            createColumns({
                onPrint: onPrintItem,
                onDelete: onDeleteItem,
            }),
        [onPrintItem, onDeleteItem],
    )

    function handleOpenNewSkm() {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            next.set('new_skm', 'true')
            return next
        })
    }

    function handleCloseNewSkm() {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            next.delete('new_skm')
            return next
        })
    }

    async function handleRefresh() {
        logFn()({ action: 'refresh_surat_kematian', totalItems: data.length })
        if (!onRefresh) return

        setIsRefreshing(true)
        try {
            await onRefresh()
        } finally {
            setIsRefreshing(false)
        }
    }

    if (isNewSkm) {
        return <FormBuatSuratKematian onClose={handleCloseNewSkm} onSubmitKematian={onCreateKematian} />
    }

    return (
        <div className="flex flex-col gap-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold tracking-tight text-neutral-800">Surat Kematian</h2>
                    <p className="text-xs text-neutral-500">
                        Daftar surat kematian, unit rawat, dokter pemeriksa, dan waktu meninggal
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleOpenNewSkm}
                        className="h-8 rounded-md px-2.5 text-xs font-medium text-white shadow-none"
                    >
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        Buat Surat Kematian
                    </Button>

                    {onRefresh && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isRefreshing}
                            onClick={handleRefresh}
                            className="h-8 rounded-md border-neutral-200 px-2.5 text-xs font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80 disabled:opacity-40"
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
