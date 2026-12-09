'use client'

import { ArrowLeft, ClipboardList, Plus, Printer, RefreshCw, Save, Stethoscope, Trash2 } from 'lucide-react'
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
import { createColumns, type SuratPerintahMondokItem } from './tables/columns'
import { fetchData } from './tables/fetch-data'
import { DataTable } from './tables/table'

export type { SuratPerintahMondokItem }

export type MondokFormState = {
    tanggalRujukan: string
    rujukan: string
    ruang: string
    kondisiPasien: string
    indikasiMondok: string
    kronologis: string
    diagnosa: string
}

type SuratPerintahMondokProps = {
    items?: SuratPerintahMondokItem[]
    onRefresh?: () => void | Promise<void>
    onSelectItem?: (item: SuratPerintahMondokItem) => void
    onPrintItem?: (item: SuratPerintahMondokItem) => void
    onDeleteItem?: (item: SuratPerintahMondokItem) => void
    onCreateMondok?: (payload: MondokFormState) => void | Promise<void>
}

const initialMondokForm: MondokFormState = {
    tanggalRujukan: '2026-12-09',
    rujukan: '',
    ruang: dokterOptions[0] ?? 'dr. ANDRI RAIS, SP.PD',
    kondisiPasien: 'lemas, E2V1M4',
    indikasiMondok: 'gangguan pernapasan',
    kronologis: '-',
    diagnosa: 'Pneumonia ()',
}

function FormBuatSuratPerintahMondok({
    onClose,
    onSubmitMondok,
}: {
    onClose: () => void
    onSubmitMondok?: SuratPerintahMondokProps['onCreateMondok']
}) {
    const [form, setForm] = useState<MondokFormState>(initialMondokForm)

    const handleRefreshForm = () => {
        setForm(initialMondokForm)
        logFn()({ action: 'reset_form_surat_perintah_mondok' })
    }

    const handleSimpan = async () => {
        logFn()({ action: 'save_surat_perintah_mondok', ...form })
        await onSubmitMondok?.(form)
        onClose()
    }

    return (
        <div className="flex flex-col gap-y-3 text-xs">
            {/* Header Form */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold tracking-tight text-neutral-800">
                        Buat Surat Perintah Mondok
                    </h2>
                    <p className="text-xs text-neutral-500">
                        Lengkapi data rujukan, ruang perawatan, kondisi pasien, dan diagnosa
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
                {/* KOLOM KIRI (8/12): DATA MONDOK & KLINIS */}
                <div className="flex min-w-0 flex-col gap-3 lg:col-span-8">
                    <Card className="gap-0 border-neutral-200 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2 px-3.5 py-2.5">
                            <Stethoscope className="size-4 shrink-0 text-neutral-700" />
                            <CardTitle className="text-xs font-semibold text-neutral-800">
                                Rujukan & Ruang Rawat
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-2.5 p-3.5">
                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label htmlFor="spm-tgl-rujukan" className="text-xs font-medium text-neutral-700">
                                    Tanggal Rujukan :
                                </Label>
                                <Input
                                    id="spm-tgl-rujukan"
                                    type="text"
                                    value={form.tanggalRujukan}
                                    onChange={(e) => setForm((prev) => ({ ...prev, tanggalRujukan: e.target.value }))}
                                    className="h-8 w-44 border-neutral-200 font-mono text-xs tabular-nums shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label htmlFor="spm-rujukan" className="text-xs font-medium text-neutral-700">
                                    Rujukan :
                                </Label>
                                <Select
                                    value={form.rujukan || undefined}
                                    onValueChange={(val) =>
                                        setForm((prev) => ({ ...prev, rujukan: String(val ?? '') }))
                                    }
                                >
                                    <SelectTrigger
                                        id="spm-rujukan"
                                        className="h-8 border-neutral-200 text-xs shadow-none"
                                    >
                                        <SelectValue placeholder="Pilih asal rujukan (opsional)" />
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
                                <Label htmlFor="spm-ruang" className="text-xs font-medium text-neutral-700">
                                    Ruang :
                                </Label>
                                <Input
                                    id="spm-ruang"
                                    type="text"
                                    value={form.ruang}
                                    onChange={(e) => setForm((prev) => ({ ...prev, ruang: e.target.value }))}
                                    className="h-8 border-neutral-200 text-xs shadow-none"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 border-neutral-200 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2 px-3.5 py-2.5">
                            <ClipboardList className="size-4 shrink-0 text-neutral-700" />
                            <CardTitle className="text-xs font-semibold text-neutral-800">Kondisi & Diagnosa</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-2.5 p-3.5">
                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label htmlFor="spm-kondisi-pasien" className="text-xs font-medium text-neutral-700">
                                    Kondisi Pasien :
                                </Label>
                                <Input
                                    id="spm-kondisi-pasien"
                                    type="text"
                                    value={form.kondisiPasien}
                                    onChange={(e) => setForm((prev) => ({ ...prev, kondisiPasien: e.target.value }))}
                                    className="h-8 border-neutral-200 text-xs shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label htmlFor="spm-indikasi-mondok" className="text-xs font-medium text-neutral-700">
                                    Indikasi Mondok :
                                </Label>
                                <Input
                                    id="spm-indikasi-mondok"
                                    type="text"
                                    value={form.indikasiMondok}
                                    onChange={(e) => setForm((prev) => ({ ...prev, indikasiMondok: e.target.value }))}
                                    className="h-8 border-neutral-200 text-xs shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label htmlFor="spm-kronologis" className="pt-1.5 text-xs font-medium text-neutral-700">
                                    Kronologis :
                                </Label>
                                <Textarea
                                    id="spm-kronologis"
                                    value={form.kronologis}
                                    onChange={(e) => setForm((prev) => ({ ...prev, kronologis: e.target.value }))}
                                    className="min-h-16 border-neutral-200 text-xs shadow-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[135px_1fr]">
                                <Label htmlFor="spm-diagnosa" className="pt-1.5 text-xs font-medium text-neutral-700">
                                    Diagnosa :
                                </Label>
                                <Textarea
                                    id="spm-diagnosa"
                                    value={form.diagnosa}
                                    onChange={(e) => setForm((prev) => ({ ...prev, diagnosa: e.target.value }))}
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
                                    onClick={() => logFn()({ action: 'hapus_surat_perintah_mondok' })}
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

export default function SuratPerintahMondok({
    items,
    onRefresh,
    onSelectItem,
    onPrintItem,
    onDeleteItem,
    onCreateMondok,
}: SuratPerintahMondokProps = {}) {
    const [searchParams, setSearchParams] = useSearchParams()
    const [globalFilter, setGlobalFilter] = useState('')
    const [isRefreshing, setIsRefreshing] = useState(false)

    const isNewSpm = searchParams.get('new_spm') === 'true'
    const data = items ?? fetchData()

    const columns = useMemo(
        () =>
            createColumns({
                onPrint: onPrintItem,
                onDelete: onDeleteItem,
            }),
        [onPrintItem, onDeleteItem],
    )

    function handleOpenNewSpm() {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            next.set('new_spm', 'true')
            return next
        })
    }

    function handleCloseNewSpm() {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            next.delete('new_spm')
            return next
        })
    }

    async function handleRefresh() {
        logFn()({ action: 'refresh_surat_perintah_mondok', totalItems: data.length })
        if (!onRefresh) return

        setIsRefreshing(true)
        try {
            await onRefresh()
        } finally {
            setIsRefreshing(false)
        }
    }

    if (isNewSpm) {
        return <FormBuatSuratPerintahMondok onClose={handleCloseNewSpm} onSubmitMondok={onCreateMondok} />
    }

    return (
        <div className="flex flex-col gap-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold tracking-tight text-neutral-800">Surat Perintah Mondok</h2>
                    <p className="text-xs text-neutral-500">
                        Daftar surat perintah rawat inap, kondisi pasien, dan diagnosa
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleOpenNewSpm}
                        className="h-8 rounded-md px-2.5 text-xs font-medium text-white shadow-none"
                    >
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        Buat Surat Perintah Mondok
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
