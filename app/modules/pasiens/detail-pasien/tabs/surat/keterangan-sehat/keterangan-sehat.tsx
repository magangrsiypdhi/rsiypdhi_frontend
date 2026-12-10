import { CheckCircle2, FileText, Printer, Save, Trash2, User, X } from 'lucide-react'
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

export type JenisKelaminSurat = 'Laki-laki' | 'Perempuan'
export type KesimpulanSehat = 'SEHAT' | 'TIDAK SEHAT'

export type SuratKeteranganSehatData = {
    namaPasien: string
    noRm: string
    usia: string
    jenisKelamin: JenisKelaminSurat
    pekerjaan: string
    alamat: string
    tglPeriksa: string
    poliklinik: string
    keperluan: string
    hasil: string
    kesimpulan: KesimpulanSehat
}

type SuratKeteranganSehatProps = {
    initialData?: Partial<SuratKeteranganSehatData>
    onClose?: () => void
    onSaved?: (data: SuratKeteranganSehatData) => void
}

type State = SuratKeteranganSehatData & { pesan: string | null }
type TextKey = Exclude<keyof SuratKeteranganSehatData, 'jenisKelamin' | 'kesimpulan'>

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

const DEFAULT_SURAT_DATA: SuratKeteranganSehatData = {
    namaPasien: 'SAYUTI BINTI SYAKIRIN, NY',
    noRm: '165123',
    usia: '80 Thn, 9 Bln, 28 Hr',
    jenisKelamin: 'Perempuan',
    pekerjaan: 'Belum/ Tidak Bekerja',
    alamat: 'SOROGENEN II 1/1 PURWOMARTANI\nKALASAN SLEMAN',
    tglPeriksa: '2026-07-12',
    poliklinik: 'KLINIK PENYAKIT DALAM',
    keperluan: '',
    hasil: 'Tensi : 110/56 mmHg, Suhu : 36 C, Nadi : 89 x/menit, Resp : 21 x/menit, BB : - kg, TB : - cm',
    kesimpulan: 'SEHAT',
}

function Info({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
    return (
        <div>
            <span className="text-[11px] text-muted-foreground">{label}: </span>
            <span className={cn('font-medium', className)}>{children}</span>
        </div>
    )
}

export default function KeteranganSehat({ initialData, onClose, onSaved }: SuratKeteranganSehatProps = {}) {
    const [state, setState] = useState<State>({ ...DEFAULT_SURAT_DATA, ...initialData, pesan: null })
    const { pesan, ...formData } = state

    const pekerjaanItems = PEKERJAAN_OPTIONS.includes(formData.pekerjaan)
        ? PEKERJAAN_OPTIONS
        : [...PEKERJAAN_OPTIONS, formData.pekerjaan]

    // update sebagian state, pesan otomatis di-reset kecuali ikut diisi
    const patch = (next: Partial<State>) => setState((prev) => ({ ...prev, pesan: null, ...next }))

    // props untuk Input / Textarea teks biasa
    const text = (key: TextKey) => ({
        value: formData[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => patch({ [key]: e.target.value }),
    })

    const handleSelesai = () => {
        logFn()({ action: 'selesai_surat_keterangan_sehat', data: formData })
        onClose?.()
    }

    const actions = [
        {
            label: 'Simpan',
            icon: Save,
            iconClass: 'text-emerald-700',
            onClick: () => {
                logFn()({ action: 'simpan_surat_keterangan_sehat', data: formData })
                patch({ pesan: 'Data surat keterangan sehat berhasil disimpan.' })
                onSaved?.(formData)
            },
        },
        {
            label: 'Cetak Surat',
            icon: Printer,
            iconClass: 'text-emerald-700',
            onClick: () => {
                logFn()({ action: 'cetak_surat_keterangan_sehat', data: formData })
                patch({ pesan: 'Menyiapkan cetakan surat keterangan sehat...' })
                window.print()
            },
        },
        {
            label: 'Hapus',
            icon: Trash2,
            iconClass: 'text-muted-foreground',
            onClick: () =>
                patch({
                    keperluan: '',
                    hasil: '',
                    kesimpulan: 'SEHAT',
                    pesan: 'Isian keperluan dan hasil pemeriksaan dikosongkan.',
                }),
        },
        {
            label: 'Selesai',
            icon: X,
            iconClass: 'text-red-600',
            className: 'border-red-200 font-semibold text-red-700 hover:bg-red-50 hover:text-red-800',
            onClick: handleSelesai,
        },
    ]

    const isSehat = formData.kesimpulan === 'SEHAT'

    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="grid grid-cols-1 gap-3 text-xs lg:grid-cols-12">
                {/* Kolom Kiri: Form */}
                <div className="space-y-3 rounded-xl border bg-muted/30 p-3 lg:col-span-6">
                    <div className="flex flex-col gap-1">
                        <Label htmlFor="sks-nama" className="text-xs font-medium">
                            Nama Pasien
                        </Label>
                        <Input id="sks-nama" {...text('namaPasien')} className="h-8 text-xs font-medium uppercase" />
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="sks-norm" className="text-xs font-medium">
                                No RM.
                            </Label>
                            <Input id="sks-norm" {...text('noRm')} className="h-8 font-mono text-xs" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="sks-usia" className="text-xs font-medium">
                                Usia
                            </Label>
                            <Input id="sks-usia" {...text('usia')} className="h-8 text-xs" />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium">Jenis Kelamin</span>
                        <Tabs
                            value={formData.jenisKelamin}
                            onValueChange={(val) => patch({ jenisKelamin: val as JenisKelaminSurat })}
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
                        <Label htmlFor="sks-pekerjaan" className="text-xs font-medium">
                            Pekerjaan
                        </Label>
                        <Select value={formData.pekerjaan} onValueChange={(val) => val && patch({ pekerjaan: val })}>
                            <SelectTrigger id="sks-pekerjaan" className="h-8 w-full text-xs">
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

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="sks-alamat" className="text-xs font-medium">
                            Alamat
                        </Label>
                        <Textarea
                            id="sks-alamat"
                            {...text('alamat')}
                            rows={2}
                            className="min-h-14 resize-y text-xs uppercase"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="sks-tgl" className="text-xs font-medium">
                                Tgl Periksa
                            </Label>
                            <DatePicker
                                id="sks-tgl"
                                value={formData.tglPeriksa}
                                onChange={(tglPeriksa) => patch({ tglPeriksa })}
                                className="w-full"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="sks-poli" className="text-xs font-medium">
                                Poliklinik
                            </Label>
                            <Input id="sks-poli" {...text('poliklinik')} className="h-8 text-xs uppercase" />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="sks-keperluan" className="text-xs font-medium">
                            Keperluan
                        </Label>
                        <Textarea
                            id="sks-keperluan"
                            {...text('keperluan')}
                            placeholder="Tuliskan keperluan surat keterangan sehat..."
                            rows={2}
                            className="min-h-14 resize-y text-xs"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="sks-hasil" className="text-xs font-medium">
                            Hasil
                        </Label>
                        <Textarea
                            id="sks-hasil"
                            {...text('hasil')}
                            rows={4}
                            className="min-h-24 resize-y text-xs leading-relaxed"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium">Kesimpulan</span>
                        <Tabs
                            value={formData.kesimpulan}
                            onValueChange={(val) => patch({ kesimpulan: val as KesimpulanSehat })}
                            className="shrink-0"
                        >
                            <TabsList variant="line">
                                {(['SEHAT', 'TIDAK SEHAT'] as const).map((status) => (
                                    <TabsTrigger key={status} value={status}>
                                        <span className="text-xs font-semibold tracking-tight">{status}</span>
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>
                    </div>
                </div>

                {/* Kolom Kanan: Preview & Aksi */}
                <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                    <div className="flex-1 space-y-3 rounded-xl border bg-muted/30 p-4">
                        <div className="flex items-center justify-between pb-2.5">
                            <div className="flex items-center gap-2">
                                <FileText className="size-4 text-emerald-700" />
                                <div>
                                    <p className="text-xs font-semibold">Pratinjau Surat Keterangan Sehat</p>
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
                                <p className="text-[11px] font-semibold text-muted-foreground">Keperluan</p>
                                <p className="mt-0.5 whitespace-pre-line">
                                    {formData.keperluan.trim() || 'Belum diisi'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Hasil Pemeriksaan</p>
                                <p className="mt-0.5 whitespace-pre-line leading-relaxed">
                                    {formData.hasil.trim() || 'Belum diisi'}
                                </p>
                            </div>
                            <Separator />
                            <div className="flex items-center justify-between pt-0.5">
                                <span className="text-[11px] font-semibold text-muted-foreground">Kesimpulan</span>
                                <span
                                    className={cn(
                                        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                                        isSehat
                                            ? 'border-emerald-600/30 bg-emerald-50 text-emerald-700'
                                            : 'border-red-600/30 bg-red-50 text-red-700',
                                    )}
                                >
                                    <CheckCircle2 className="size-3" />
                                    {formData.kesimpulan}
                                </span>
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
