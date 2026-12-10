import { parseISO } from 'date-fns'
import { FileText, Printer, Save, Trash2, User, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import DatePicker from '~/components/ui/date-picker'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import { cn, formatTanggal, logFn } from '~/lib/utils'

export type JenisKelaminSuratSakit = 'Laki-laki' | 'Perempuan'
export type SuratKeteranganSakitData = {
    namaPasien: string
    noRm: string
    usia: string
    jenisKelamin: JenisKelaminSuratSakit
    alamat: string
    pekerjaan: string
    tglPeriksa: string
    diagnosa: string
    poliklinik: string
    tglRawatMulai: string
    tglRawatSelesai: string
    keterangan: string
}
type SuratKeteranganSakitProps = {
    initialData?: Partial<SuratKeteranganSakitData>
    onClose?: () => void
    onSaved?: (data: SuratKeteranganSakitData) => void
}
type State = SuratKeteranganSakitData & { pesan: string | null }
type TextKey = Exclude<keyof SuratKeteranganSakitData, 'jenisKelamin'>

const PEKERJAAN_OPTIONS = [
    'Belum/ Tidak Bekerja',
    'PNS / ASN',
    'Karyawan Swasta',
    'Wiraswasta',
    'Pelajar / Mahasiswa',
    'Ibu Rumah Tangga',
    'Pensiunan',
    'Lainnya',
]

const DEFAULT_DATA: SuratKeteranganSakitData = {
    namaPasien: 'SAYUTI BINTI SYAKIRIN, NY',
    noRm: '165123',
    usia: '80 Thn, 9 Bln, 28 Hr',
    jenisKelamin: 'Perempuan',
    alamat: 'SOROGENEN II 1/1 PURWOMARTANI\nKALASAN SLEMAN',
    pekerjaan: 'Belum/ Tidak Bekerja',
    tglPeriksa: '2026-07-12',
    diagnosa: 'CKD st 3, gastritis kronis',
    poliklinik: 'KLINIK PENYAKIT DALAM',
    tglRawatMulai: '2026-08-12',
    tglRawatSelesai: '2026-08-12',
    keterangan: '',
}

function hitungDurasiHari(startIso: string, endIso: string) {
    if (!startIso || !endIso) return 1
    const days = Math.round((parseISO(endIso).getTime() - parseISO(startIso).getTime()) / 86_400_000) + 1
    return Number.isNaN(days) || days < 1 ? 1 : days
}

function Info({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
    return (
        <div>
            <span className="text-[11px] text-muted-foreground">{label}: </span>
            <span className={cn('font-medium', className)}>{children}</span>
        </div>
    )
}

export default function KeteranganSakit({ initialData, onClose, onSaved }: SuratKeteranganSakitProps = {}) {
    const [state, setState] = useState<State>({ ...DEFAULT_DATA, ...initialData, pesan: null })
    const { pesan, ...formData } = state

    const durasiHari = hitungDurasiHari(formData.tglRawatMulai, formData.tglRawatSelesai)
    const pekerjaanItems = PEKERJAAN_OPTIONS.includes(formData.pekerjaan)
        ? PEKERJAAN_OPTIONS
        : [...PEKERJAAN_OPTIONS, formData.pekerjaan]

    const patch = (next: Partial<State>) => setState((prev) => ({ ...prev, pesan: null, ...next }))
    const text = (key: TextKey) => ({
        value: formData[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => patch({ [key]: e.target.value }),
    })

    const handleSelesai = () => {
        logFn()({ action: 'selesai_surat_keterangan_sakit', data: formData })
        onClose?.()
    }

    const actions = [
        {
            label: 'Simpan',
            icon: Save,
            iconClass: 'text-emerald-700',
            onClick: () => {
                logFn()({ action: 'simpan_surat_keterangan_sakit', data: formData })
                patch({ pesan: 'Data surat keterangan sakit berhasil disimpan.' })
                onSaved?.(formData)
            },
        },
        {
            label: 'Cetak Surat',
            icon: Printer,
            iconClass: 'text-emerald-700',
            onClick: () => {
                logFn()({ action: 'cetak_surat_keterangan_sakit', data: formData })
                patch({ pesan: 'Menyiapkan cetakan surat keterangan sakit...' })
                window.print()
            },
        },
        {
            label: 'Hapus',
            icon: Trash2,
            iconClass: 'text-muted-foreground',
            onClick: () => patch({ diagnosa: '', keterangan: '', pesan: 'Isian diagnosa dan keterangan dikosongkan.' }),
        },
        {
            label: 'Selesai',
            icon: X,
            iconClass: 'text-red-600',
            className: 'border-red-200 font-semibold text-red-700 hover:bg-red-50 hover:text-red-800',
            onClick: handleSelesai,
        },
    ]

    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="grid grid-cols-1 gap-3 text-xs lg:grid-cols-12">
                {/* Kolom Kiri: Form */}
                <div className="space-y-3 rounded-xl border bg-muted/30 p-3 lg:col-span-6">
                    <div className="flex flex-col gap-1">
                        <Label htmlFor="nama" className="text-xs font-medium">
                            Nama Pasien
                        </Label>
                        <Input id="nama" {...text('namaPasien')} className="h-8 text-xs font-medium uppercase" />
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="norm" className="text-xs font-medium">
                                No RM.
                            </Label>
                            <Input id="norm" {...text('noRm')} className="h-8 font-mono text-xs" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="usia" className="text-xs font-medium">
                                Usia
                            </Label>
                            <Input id="usia" {...text('usia')} className="h-8 text-xs" />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium">Jenis Kelamin</span>
                        <Tabs
                            value={formData.jenisKelamin}
                            onValueChange={(val) => patch({ jenisKelamin: val as JenisKelaminSuratSakit })}
                            className="shrink-0"
                        >
                            <TabsList variant="line">
                                {(['Laki-laki', 'Perempuan'] as const).map((jk) => (
                                    <TabsTrigger key={jk} value={jk}>
                                        <span className="text-xs tracking-tight">{jk}</span>
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="alamat" className="text-xs font-medium">
                            Alamat
                        </Label>
                        <Textarea
                            id="alamat"
                            {...text('alamat')}
                            rows={2}
                            className="min-h-14 resize-y text-xs uppercase"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="pekerjaan" className="text-xs font-medium">
                            Pekerjaan
                        </Label>
                        <Select value={formData.pekerjaan} onValueChange={(val) => val && patch({ pekerjaan: val })}>
                            <SelectTrigger id="pekerjaan" className="h-8 w-full text-xs">
                                <SelectValue placeholder="Pilih pekerjaan" />
                            </SelectTrigger>
                            <SelectContent>
                                {pekerjaanItems.map((job) => (
                                    <SelectItem key={job} value={job} className="text-xs">
                                        {job}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="tgl-periksa" className="text-xs font-medium">
                                Tgl Periksa
                            </Label>
                            <DatePicker
                                id="tgl-periksa"
                                value={formData.tglPeriksa}
                                onChange={(tglPeriksa) => patch({ tglPeriksa })}
                                className="w-full"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="poli" className="text-xs font-medium">
                                Poliklinik
                            </Label>
                            <Input id="poli" {...text('poliklinik')} className="h-8 text-xs uppercase" />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="diagnosa" className="text-xs font-medium">
                            Diagnosa
                        </Label>
                        <Textarea
                            id="diagnosa"
                            {...text('diagnosa')}
                            placeholder="Tuliskan diagnosa medis..."
                            rows={3}
                            className="min-h-20 resize-y text-xs leading-relaxed"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="rawat-mulai" className="text-xs font-medium">
                            Tgl Rawat
                        </Label>
                        <div className="flex flex-wrap items-center gap-2">
                            <DatePicker
                                id="rawat-mulai"
                                value={formData.tglRawatMulai}
                                onChange={(tglRawatMulai) => patch({ tglRawatMulai })}
                                className="w-36"
                            />
                            <span className="text-xs font-medium text-muted-foreground">s/d</span>
                            <DatePicker
                                value={formData.tglRawatSelesai}
                                onChange={(tglRawatSelesai) => patch({ tglRawatSelesai })}
                                className="w-36"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="keterangan" className="text-xs font-medium">
                            Keterangan
                        </Label>
                        <Textarea
                            id="keterangan"
                            {...text('keterangan')}
                            placeholder="Tuliskan keterangan tambahan..."
                            rows={2}
                            className="min-h-14 resize-y text-xs"
                        />
                    </div>
                </div>

                {/* Kolom Kanan: Preview & Aksi */}
                <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                    <div className="flex-1 space-y-3 rounded-xl border bg-muted/30 p-4">
                        <div className="flex items-center justify-between pb-2.5">
                            <div className="flex items-center gap-2">
                                <FileText className="size-4 text-emerald-700" />
                                <div>
                                    <p className="text-xs font-semibold">Pratinjau Surat Keterangan Sakit</p>
                                    <p className="text-[11px] text-muted-foreground">
                                        {formData.poliklinik || 'Poliklinik'} · Tgl {formatTanggal(formData.tglPeriksa)}
                                    </p>
                                </div>
                            </div>
                            <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                                RM: {formData.noRm || '-'}
                            </Badge>
                        </div>

                        <div className="space-y-2 rounded-md border p-3">
                            <div className="flex items-center gap-1.5 font-semibold">
                                <User className="size-3.5 text-muted-foreground" />
                                <span>Identitas Pasien</span>
                            </div>
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                <Info label="Nama Pasien">{formData.namaPasien || '-'}</Info>
                                <Info label="Usia / JK">
                                    {formData.usia || '-'} · {formData.jenisKelamin}
                                </Info>
                                <Info label="Pekerjaan">{formData.pekerjaan || '-'}</Info>
                                <Info label="Periksa">{formatTanggal(formData.tglPeriksa)}</Info>
                            </div>
                            <Info label="Alamat" className="whitespace-pre-line">
                                {formData.alamat || '-'}
                            </Info>
                        </div>

                        <div className="space-y-2 rounded-md border p-3">
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Diagnosa</p>
                                <p className="mt-0.5 whitespace-pre-line leading-relaxed">
                                    {formData.diagnosa.trim() || 'Belum diisi'}
                                </p>
                            </div>
                            <Separator />
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-muted-foreground">Masa Rawat</span>
                                <span className="font-medium">
                                    {formatTanggal(formData.tglRawatMulai)} s/d{' '}
                                    {formatTanggal(formData.tglRawatSelesai)} ({durasiHari} hari)
                                </span>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Keterangan</p>
                                <p className="mt-0.5 whitespace-pre-line">
                                    {formData.keterangan.trim() || 'Tidak ada keterangan tambahan'}
                                </p>
                            </div>
                        </div>

                        {pesan && <p className="text-[11px] font-medium text-emerald-700">{pesan}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {actions.map(({ label, icon: Icon, iconClass, className, onClick }) => (
                            <Button
                                key={label}
                                type="button"
                                variant="outline"
                                onClick={onClick}
                                className={cn('h-14 flex-col gap-1 bg-muted/30 text-xs font-medium', className)}
                            >
                                <Icon className={cn('size-4', iconClass)} />
                                <span>{label}</span>
                            </Button>
                        ))}
                    </div>
                </div>
            </div>
        </ScrollArea>
    )
}
