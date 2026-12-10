import { ArrowLeft, ClipboardList, FileText, Printer, RefreshCw, Save, Stethoscope, Trash2, X } from 'lucide-react'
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
import { SuratPerintahMondokTable } from './tables/table'

const ASAL_RUJUKAN_OPTIONS = [
    'IGD RSUD Sleman',
    'Rawat Jalan Poliklinik',
    'Rujukan FKTP / Puskesmas',
    'Rujukan Antar RS',
]

type SpmFormState = {
    tanggalRujukan: string
    rujukan: string
    ruang: string
    kondisiPasien: string
    indikasiMondok: string
    kronologis: string
    diagnosa: string
}

const INITIAL_SPM_FORM: SpmFormState = {
    tanggalRujukan: '2026-12-09',
    rujukan: '',
    ruang: 'dr. ANDRI RAIS, SP.PD',
    kondisiPasien: 'lemas, E2V1M4',
    indikasiMondok: 'gangguan pernapasan',
    kronologis: '-',
    diagnosa: 'Pneumonia ()',
}

function Info({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
    return (
        <div>
            <span className="text-[11px] text-muted-foreground">{label}: </span>
            <span className={cn('font-medium', className)}>{children}</span>
        </div>
    )
}

function FormBuatSuratPerintahMondok({ onBack }: { onBack: () => void }) {
    const [form, setForm] = useState<SpmFormState>(INITIAL_SPM_FORM)
    const [pesan, setPesan] = useState<string | null>(null)

    const rujukanItems =
        form.rujukan && !ASAL_RUJUKAN_OPTIONS.includes(form.rujukan)
            ? [...ASAL_RUJUKAN_OPTIONS, form.rujukan]
            : ASAL_RUJUKAN_OPTIONS

    const handleRefresh = () => {
        setForm(INITIAL_SPM_FORM)
        setPesan('Formulir Surat Perintah Mondok dikembalikan ke awal.')
    }

    const handleSimpan = () => {
        logFn()({ action: 'simpan_surat_perintah_mondok', data: form })
        setPesan('Surat Perintah Mondok berhasil disimpan.')
    }

    const handleHapusSurat = () => {
        setForm((prev) => ({ ...prev, kronologis: '', diagnosa: '' }))
        setPesan('Kronologis dan diagnosa dikosongkan.')
    }

    const handleCetak = () => {
        logFn()({ action: 'cetak_surat_perintah_mondok', data: form })
        setPesan('Menyiapkan cetakan Surat Perintah Mondok...')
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
                        <h2 className="text-sm font-semibold text-foreground">Buat Surat Perintah Mondok</h2>
                        <p className="text-[11px] text-muted-foreground">
                            Lengkapi data rujukan, ruang perawatan, kondisi pasien, dan diagnosa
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
                            <Stethoscope className="size-3.5 text-muted-foreground" />
                            <span>Rujukan &amp; Ruang Rawat</span>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div className="flex flex-col gap-1">
                                <Label htmlFor="spm-tgl-rujukan" className="text-xs font-medium">
                                    Tanggal Rujukan
                                </Label>
                                <DatePicker
                                    id="spm-tgl-rujukan"
                                    value={form.tanggalRujukan}
                                    onChange={(tanggalRujukan) => setForm((prev) => ({ ...prev, tanggalRujukan }))}
                                    className="w-full"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <Label htmlFor="spm-rujukan" className="text-xs font-medium">
                                    Rujukan
                                </Label>
                                <Select
                                    value={form.rujukan}
                                    onValueChange={(val) => setForm((prev) => ({ ...prev, rujukan: val ?? '' }))}
                                >
                                    <SelectTrigger id="spm-rujukan" className="h-8 w-full text-xs">
                                        <SelectValue placeholder="Pilih asal rujukan (opsional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {rujukanItems.map((item) => (
                                            <SelectItem key={item} value={item} className="text-xs">
                                                {item}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="spm-ruang" className="text-xs font-medium">
                                Ruang
                            </Label>
                            <Input
                                id="spm-ruang"
                                type="text"
                                value={form.ruang}
                                onChange={(e) => setForm((prev) => ({ ...prev, ruang: e.target.value }))}
                                className="h-8 text-xs font-medium"
                            />
                        </div>

                        <Separator />

                        <div className="flex items-center gap-1.5 font-semibold">
                            <ClipboardList className="size-3.5 text-muted-foreground" />
                            <span>Kondisi &amp; Diagnosa</span>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div className="flex flex-col gap-1">
                                <Label htmlFor="spm-kondisi" className="text-xs font-medium">
                                    Kondisi Pasien
                                </Label>
                                <Input
                                    id="spm-kondisi"
                                    type="text"
                                    value={form.kondisiPasien}
                                    onChange={(e) => setForm((prev) => ({ ...prev, kondisiPasien: e.target.value }))}
                                    className="h-8 text-xs"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <Label htmlFor="spm-indikasi" className="text-xs font-medium">
                                    Indikasi Mondok
                                </Label>
                                <Input
                                    id="spm-indikasi"
                                    type="text"
                                    value={form.indikasiMondok}
                                    onChange={(e) => setForm((prev) => ({ ...prev, indikasiMondok: e.target.value }))}
                                    className="h-8 text-xs"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="spm-kronologis" className="text-xs font-medium">
                                Kronologis
                            </Label>
                            <Textarea
                                id="spm-kronologis"
                                value={form.kronologis}
                                onChange={(e) => setForm((prev) => ({ ...prev, kronologis: e.target.value }))}
                                rows={3}
                                className="min-h-16 resize-y text-xs leading-relaxed"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="spm-diagnosa" className="text-xs font-medium">
                                Diagnosa
                            </Label>
                            <Textarea
                                id="spm-diagnosa"
                                value={form.diagnosa}
                                onChange={(e) => setForm((prev) => ({ ...prev, diagnosa: e.target.value }))}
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
                                    <p className="text-xs font-semibold">Ringkasan Surat Perintah Mondok</p>
                                </div>
                                <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                                    SPM
                                </Badge>
                            </div>

                            <div className="space-y-2 rounded-md border bg-background p-3">
                                <Info label="Tanggal Rujukan">
                                    {form.tanggalRujukan ? formatTanggal(form.tanggalRujukan) : '-'}
                                </Info>
                                <Info label="Rujukan">{form.rujukan || 'Opsional / Belum dipilih'}</Info>
                                <Info label="Ruang">{form.ruang || '-'}</Info>
                                <Separator />
                                <Info label="Kondisi Pasien">{form.kondisiPasien || '-'}</Info>
                                <Info label="Indikasi Mondok">{form.indikasiMondok || '-'}</Info>
                                <Info label="Kronologis" className="whitespace-pre-line">
                                    {form.kronologis || '-'}
                                </Info>
                                <Info label="Diagnosa" className="whitespace-pre-line">
                                    {form.diagnosa || '-'}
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

export default function SuratPerintahMondok() {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const isNewSpm = searchParams.get('new-spm') === 'true'

    const handleBack = () => {
        setSearchParams((old) => {
            const next = Object.fromEntries(old)
            delete next['new-spm']
            return next
        })
    }

    if (isNewSpm) {
        return <FormBuatSuratPerintahMondok onBack={handleBack} />
    }

    return <SuratPerintahMondokTable />
}
