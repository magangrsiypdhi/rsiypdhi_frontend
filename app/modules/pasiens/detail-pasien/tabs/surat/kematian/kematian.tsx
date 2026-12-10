import { ArrowLeft, ClipboardList, FileHeart, FileText, Printer, RefreshCw, Save, Trash2, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import DatePicker from '~/components/ui/date-picker'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import { Textarea } from '~/components/ui/textarea'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import { cn, formatTanggal, logFn } from '~/lib/utils'
import { dokterOptions, poliklinikOptions } from '../consts'
import { SuratKematianTable } from './tables/table'

type SuratKematianFormState = {
    noSurat: string
    mulaiRawat: string
    unitRawat: string
    dokter: string
    tanggalMeninggal: string
    jamMeninggal: string
    penyebabKematian: string
    keterangan: string
}

const INITIAL_SKM_FORM: SuratKematianFormState = {
    noSurat: 'SKM-2026/12/000017',
    mulaiRawat: '2026-12-09',
    unitRawat: 'KLINIK PENYAKIT DALAM',
    dokter: 'dr. ANDRI RAIS, SP.PD',
    tanggalMeninggal: '2026-12-09',
    jamMeninggal: '09:13',
    penyebabKematian: '',
    keterangan: '',
}

function Info({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
    return (
        <div>
            <span className="text-[11px] text-muted-foreground">{label}: </span>
            <span className={cn('font-medium', className)}>{children}</span>
        </div>
    )
}

function FormBuatSuratKematian({ onBack }: { onBack: () => void }) {
    const [form, setForm] = useState<SuratKematianFormState>(INITIAL_SKM_FORM)
    const [pesan, setPesan] = useState<string | null>(null)

    const unitItems =
        form.unitRawat && !poliklinikOptions.includes(form.unitRawat)
            ? [form.unitRawat, ...poliklinikOptions]
            : poliklinikOptions

    const dokterItems =
        form.dokter && !dokterOptions.includes(form.dokter) ? [form.dokter, ...dokterOptions] : dokterOptions

    const handleRefresh = () => {
        setForm(INITIAL_SKM_FORM)
        setPesan('Formulir Surat Kematian dikembalikan ke nilai awal.')
    }

    const handleSimpan = () => {
        logFn()({ action: 'simpan_surat_kematian', data: form })
        setPesan('Surat Kematian berhasil disimpan.')
    }

    const handleHapusSurat = () => {
        setForm((prev) => ({ ...prev, penyebabKematian: '', keterangan: '' }))
        setPesan('Penyebab kematian dan keterangan dikosongkan.')
    }

    const handleCetak = () => {
        logFn()({ action: 'cetak_surat_kematian', data: form })
        setPesan('Menyiapkan cetakan Surat Kematian...')
        window.print()
    }

    const topActions = [
        {
            label: 'Cetak Surat',
            icon: Printer,
            iconClass: 'text-emerald-700',
            onClick: handleCetak,
        },
        {
            label: 'Hapus Surat',
            icon: Trash2,
            iconClass: 'text-red-600',
            onClick: handleHapusSurat,
        },
        {
            label: 'Refresh',
            icon: RefreshCw,
            iconClass: 'text-emerald-700',
            className: 'col-span-2',
            onClick: handleRefresh,
        },
    ]

    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/30 px-3 py-2.5">
                    <div>
                        <h2 className="text-sm font-semibold text-foreground">Buat Surat Kematian</h2>
                        <p className="text-[11px] text-muted-foreground">
                            Lengkapi data perawatan, dokter pemeriksa, dan waktu meninggal pasien
                        </p>
                    </div>
                    <Button type="button" variant="outline" size="xs" onClick={onBack} className="h-8 gap-1.5 px-3">
                        <ArrowLeft className="size-3.5" />
                        <span>Kembali ke Daftar</span>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                    <div className="space-y-3 rounded-xl border bg-muted/30 p-3 lg:col-span-6">
                        <div className="flex items-center gap-1.5 font-semibold">
                            <FileHeart className="size-3.5 text-muted-foreground" />
                            <span>Data Perawatan &amp; Waktu Meninggal</span>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div className="flex flex-col gap-1">
                                <Label htmlFor="skm-no-surat" className="text-xs font-medium">
                                    No. Surat
                                </Label>
                                <Input
                                    id="skm-no-surat"
                                    type="text"
                                    value={form.noSurat}
                                    onChange={(e) => setForm((prev) => ({ ...prev, noSurat: e.target.value }))}
                                    className="h-8 font-mono text-xs"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <Label htmlFor="skm-mulai-rawat" className="text-xs font-medium">
                                    Mulai Rawat
                                </Label>
                                <DatePicker
                                    id="skm-mulai-rawat"
                                    value={form.mulaiRawat}
                                    onChange={(mulaiRawat) => setForm((prev) => ({ ...prev, mulaiRawat }))}
                                    className="w-full"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div className="flex flex-col gap-1">
                                <Label htmlFor="skm-unit-rawat" className="text-xs font-medium">
                                    Unit Rawat
                                </Label>
                                <Select
                                    value={form.unitRawat}
                                    onValueChange={(val) => val && setForm((prev) => ({ ...prev, unitRawat: val }))}
                                >
                                    <SelectTrigger id="skm-unit-rawat" className="h-8 w-full text-xs">
                                        <SelectValue placeholder="Pilih unit rawat" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {unitItems.map((unit) => (
                                            <SelectItem key={unit} value={unit} className="text-xs">
                                                {unit}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex flex-col gap-1">
                                <Label htmlFor="skm-dokter" className="text-xs font-medium">
                                    Dokter
                                </Label>
                                <Select
                                    value={form.dokter}
                                    onValueChange={(val) => val && setForm((prev) => ({ ...prev, dokter: val }))}
                                >
                                    <SelectTrigger id="skm-dokter" className="h-8 w-full text-xs">
                                        <SelectValue placeholder="Pilih dokter pemeriksa" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {dokterItems.map((dokter) => (
                                            <SelectItem key={dokter} value={dokter} className="text-xs">
                                                {dokter}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div className="flex flex-col gap-1">
                                <Label htmlFor="skm-tgl-meninggal" className="text-xs font-medium">
                                    Tanggal Meninggal
                                </Label>
                                <DatePicker
                                    id="skm-tgl-meninggal"
                                    value={form.tanggalMeninggal}
                                    onChange={(tanggalMeninggal) => setForm((prev) => ({ ...prev, tanggalMeninggal }))}
                                    className="w-full"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <Label htmlFor="skm-jam-meninggal" className="text-xs font-medium">
                                    Jam
                                </Label>
                                <Input
                                    id="skm-jam-meninggal"
                                    type="text"
                                    value={form.jamMeninggal}
                                    onChange={(e) => setForm((prev) => ({ ...prev, jamMeninggal: e.target.value }))}
                                    className="h-8 font-mono text-xs"
                                />
                            </div>
                        </div>

                        <Separator />

                        <div className="flex items-center gap-1.5 font-semibold">
                            <ClipboardList className="size-3.5 text-muted-foreground" />
                            <span>Penyebab &amp; Keterangan</span>
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="skm-penyebab" className="text-xs font-medium">
                                Penyebab Kematian
                            </Label>
                            <Textarea
                                id="skm-penyebab"
                                value={form.penyebabKematian}
                                onChange={(e) => setForm((prev) => ({ ...prev, penyebabKematian: e.target.value }))}
                                placeholder="Tuliskan penyebab kematian pasien..."
                                rows={3}
                                className="min-h-16 resize-y text-xs leading-relaxed"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="skm-keterangan" className="text-xs font-medium">
                                Keterangan
                            </Label>
                            <Textarea
                                id="skm-keterangan"
                                value={form.keterangan}
                                onChange={(e) => setForm((prev) => ({ ...prev, keterangan: e.target.value }))}
                                placeholder="Tuliskan catatan atau keterangan tambahan..."
                                rows={3}
                                className="min-h-16 resize-y text-xs leading-relaxed"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                        <div className="flex-1 space-y-3 rounded-xl border bg-muted/30 p-4">
                            <div className="flex items-center justify-between pb-1">
                                <div className="flex items-center gap-2">
                                    <FileText className="size-4 text-emerald-700" />
                                    <p className="text-xs font-semibold">Ringkasan Surat Kematian</p>
                                </div>
                                <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                                    {form.noSurat || 'SKM'}
                                </Badge>
                            </div>

                            <div className="space-y-2 rounded-md border bg-background p-3">
                                <Info label="No. Surat" className="font-mono">
                                    {form.noSurat || '-'}
                                </Info>
                                <Info label="Mulai Rawat">
                                    {form.mulaiRawat ? formatTanggal(form.mulaiRawat) : '-'}
                                </Info>
                                <Info label="Unit Rawat">{form.unitRawat || '-'}</Info>
                                <Info label="Dokter">{form.dokter || '-'}</Info>
                                <Separator />
                                <Info label="Waktu Meninggal" className="font-mono">
                                    {form.tanggalMeninggal ? formatTanggal(form.tanggalMeninggal) : '-'} ·{' '}
                                    {form.jamMeninggal || '-'}
                                </Info>
                                <Info label="Penyebab Kematian" className="whitespace-pre-line">
                                    {form.penyebabKematian || '-'}
                                </Info>
                                <Info label="Keterangan" className="whitespace-pre-line">
                                    {form.keterangan || '-'}
                                </Info>
                            </div>

                            {pesan && <p className="text-[11px] font-medium text-emerald-700">{pesan}</p>}

                            <div className="grid grid-cols-2 gap-2 pt-1">
                                {topActions.map(({ label, icon: Icon, iconClass, className, onClick }) => (
                                    <Button
                                        key={label}
                                        type="button"
                                        variant="outline"
                                        onClick={onClick}
                                        className={cn(
                                            'h-14 flex-col gap-1 bg-background text-xs font-medium',
                                            className,
                                        )}
                                    >
                                        <Icon className={cn('size-4', iconClass)} />
                                        <span>{label}</span>
                                    </Button>
                                ))}
                            </div>

                            <Separator />

                            <div className="flex items-center justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={onBack}
                                    className="h-8 gap-1 px-3 text-xs font-medium"
                                >
                                    <X className="size-3.5 text-muted-foreground" />
                                    <span>Selesai</span>
                                </Button>
                                <Button
                                    type="button"
                                    size="xs"
                                    onClick={handleSimpan}
                                    className="h-8 gap-1.5 px-4 text-xs font-medium text-white"
                                >
                                    <Save className="size-3.5" />
                                    <span>Simpan</span>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ScrollArea>
    )
}

export default function SuratKematian() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const isNewSkm = searchParams.get('new-skm') === 'true'

    const handleBack = () => {
        setSearchParams((old) => {
            const next = Object.fromEntries(old)
            delete next['new-skm']
            return next
        })
    }

    if (isNewSkm) {
        return <FormBuatSuratKematian onBack={handleBack} />
    }

    return <SuratKematianTable />
}
