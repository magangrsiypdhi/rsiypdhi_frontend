import { Calendar, CheckCircle2, FileCheck2, FileText, Printer, Save, Trash2, User, X } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import { cn, logFn } from '~/lib/utils'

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

type SuratKeteranganSehatModalProps = {
    initialData?: Partial<SuratKeteranganSehatData>
    onClose?: () => void
    onSaved?: (data: SuratKeteranganSehatData) => void
}

const PEKERJAAN_OPTIONS = [
    'Belum/ Tidak Bekerja',
    'PNS / ASN',
    'Karyawan Swasta',
    'Wiraswasta',
    'Pelajar / Mahasiswa',
    'Ibu Rumah Tangga',
    'Pensiunan',
    'Lainnya',
] as const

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

function formatTanggalIndo(isoDate: string): string {
    if (!isoDate) return '-'
    const parts = isoDate.split('-')
    if (parts.length !== 3) return isoDate
    const [year, month, day] = parts
    return `${day}/${month}/${year}`
}

export default function SuratKeteranganSehatTab({
    initialData,
    onClose,
    onSaved,
}: SuratKeteranganSehatModalProps = {}) {
    const [formData, setFormData] = useState<SuratKeteranganSehatData>({
        ...DEFAULT_SURAT_DATA,
        ...initialData,
    })
    const [statusPesan, setStatusPesan] = useState<string | null>(null)

    function updateField<K extends keyof SuratKeteranganSehatData>(key: K, value: SuratKeteranganSehatData[K]) {
        setStatusPesan(null)
        setFormData((prev) => ({ ...prev, [key]: value }))
    }

    function handleSimpan() {
        logFn()({ action: 'simpan_surat_keterangan_sehat', data: formData })
        setStatusPesan('Data surat keterangan sehat berhasil disimpan.')
        onSaved?.(formData)
    }

    function handleCetakSurat() {
        logFn()({ action: 'cetak_surat_keterangan_sehat', data: formData })
        setStatusPesan('Menyiapkan cetakan surat keterangan sehat...')
        if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print()
        }
    }

    function handleHapus() {
        setFormData((prev) => ({
            ...prev,
            keperluan: '',
            hasil: '',
            kesimpulan: 'SEHAT',
        }))
        setStatusPesan('Isian keperluan dan hasil pemeriksaan dikosongkan.')
    }

    function handleSelesai() {
        logFn()({ action: 'selesai_surat_keterangan_sehat', data: formData })
        onClose?.()
    }

    return (
        <Card className="gap-0 overflow-hidden py-0 shadow-none">
            {/* Window / Header Bar */}
            <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-2">
                    <FileCheck2 className="size-4 text-emerald-700" />
                    <div>
                        <CardTitle className="text-sm font-semibold">Surat Keterangan Sehat</CardTitle>
                        <CardDescription className="text-[11px]">
                            Pengisian data pemeriksaan medis, kesimpulan status kesehatan, dan cetak surat
                        </CardDescription>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Badge
                        variant="outline"
                        className={cn(
                            'rounded-md px-2 py-0.5 text-[11px] font-semibold',
                            formData.kesimpulan === 'SEHAT' ? 'text-emerald-700' : 'text-red-700',
                        )}
                    >
                        {formData.kesimpulan}
                    </Badge>
                    {onClose && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={handleSelesai}
                            aria-label="Tutup Surat Keterangan Sehat"
                        >
                            <X className="size-4 text-muted-foreground" />
                        </Button>
                    )}
                </div>
            </CardHeader>

            <CardContent className="grid grid-cols-1 gap-3 p-3 text-xs lg:grid-cols-12">
                {/* Kolom Kiri: Form Input Surat Keterangan Sehat */}
                <div className="space-y-2.5 rounded-lg border p-3 lg:col-span-6">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
                        <Label htmlFor="sks-nama" className="text-xs font-medium">
                            Nama Pasien
                        </Label>
                        <Input
                            id="sks-nama"
                            value={formData.namaPasien}
                            onChange={(e) => updateField('namaPasien', e.target.value)}
                            className="h-8 text-xs font-medium uppercase"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
                        <Label htmlFor="sks-norm" className="text-xs font-medium">
                            No RM.
                        </Label>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_auto_1fr] sm:items-center">
                            <Input
                                id="sks-norm"
                                value={formData.noRm}
                                onChange={(e) => updateField('noRm', e.target.value)}
                                className="h-8 font-mono text-xs"
                            />
                            <Label htmlFor="sks-usia" className="text-xs font-medium sm:text-right">
                                Usia :
                            </Label>
                            <Input
                                id="sks-usia"
                                value={formData.usia}
                                onChange={(e) => updateField('usia', e.target.value)}
                                className="h-8 text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
                        <span className="text-xs font-medium">Jenis Kelamin</span>
                        <Tabs
                            value={formData.jenisKelamin}
                            onValueChange={(val) => updateField('jenisKelamin', val as JenisKelaminSurat)}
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

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
                        <Label htmlFor="sks-pekerjaan" className="text-xs font-medium">
                            Pekerjaan
                        </Label>
                        <select
                            id="sks-pekerjaan"
                            value={formData.pekerjaan}
                            onChange={(e) => updateField('pekerjaan', e.target.value)}
                            className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs text-foreground shadow-xs focus:border-ring focus:outline-none"
                        >
                            {PEKERJAAN_OPTIONS.map((job) => (
                                <option key={job} value={job}>
                                    {job}
                                </option>
                            ))}
                            {!PEKERJAAN_OPTIONS.includes(formData.pekerjaan as (typeof PEKERJAAN_OPTIONS)[number]) && (
                                <option value={formData.pekerjaan}>{formData.pekerjaan}</option>
                            )}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-start">
                        <Label htmlFor="sks-alamat" className="pt-1 text-xs font-medium">
                            Alamat
                        </Label>
                        <Textarea
                            id="sks-alamat"
                            value={formData.alamat}
                            onChange={(e) => updateField('alamat', e.target.value)}
                            rows={2}
                            className="min-h-14 resize-y text-xs uppercase"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
                        <Label htmlFor="sks-tgl" className="text-xs font-medium">
                            Tgl Periksa
                        </Label>
                        <div className="relative w-fit">
                            <Input
                                id="sks-tgl"
                                type="date"
                                value={formData.tglPeriksa}
                                onChange={(e) => updateField('tglPeriksa', e.target.value)}
                                className="h-8 w-44 text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
                        <Label htmlFor="sks-poli" className="text-xs font-medium">
                            Poliklinik
                        </Label>
                        <Input
                            id="sks-poli"
                            value={formData.poliklinik}
                            onChange={(e) => updateField('poliklinik', e.target.value)}
                            className="h-8 text-xs uppercase"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-start">
                        <Label htmlFor="sks-keperluan" className="pt-1 text-xs font-medium">
                            Keperluan
                        </Label>
                        <Textarea
                            id="sks-keperluan"
                            value={formData.keperluan}
                            onChange={(e) => updateField('keperluan', e.target.value)}
                            placeholder="Tuliskan keperluan surat keterangan sehat..."
                            rows={2}
                            className="min-h-14 resize-y text-xs"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-start">
                        <Label htmlFor="sks-hasil" className="pt-1 text-xs font-medium">
                            Hasil
                        </Label>
                        <Textarea
                            id="sks-hasil"
                            value={formData.hasil}
                            onChange={(e) => updateField('hasil', e.target.value)}
                            rows={4}
                            className="min-h-24 resize-y text-xs leading-relaxed"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr] sm:items-center">
                        <span className="text-xs font-medium">Kesimpulan</span>
                        <Tabs
                            value={formData.kesimpulan}
                            onValueChange={(val) => updateField('kesimpulan', val as KesimpulanSehat)}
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

                {/* Kolom Kanan: Preview Dokumen & Panel Aksi */}
                <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                    <div className="flex-1 space-y-3 rounded-lg border bg-muted/20 p-4">
                        <div className="flex items-center justify-between border-b pb-2.5">
                            <div className="flex items-center gap-2">
                                <FileText className="size-4 text-emerald-700" />
                                <div>
                                    <p className="text-xs font-semibold text-foreground">
                                        Pratinjau Surat Keterangan Sehat
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        {formData.poliklinik || 'Poliklinik'} · Tgl{' '}
                                        {formatTanggalIndo(formData.tglPeriksa)}
                                    </p>
                                </div>
                            </div>
                            <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                                RM: {formData.noRm || '-'}
                            </Badge>
                        </div>

                        <div className="space-y-2 rounded-md border bg-background p-3 text-xs">
                            <div className="flex items-center gap-1.5 font-semibold text-foreground">
                                <User className="size-3.5 text-muted-foreground" />
                                <span>Identitas Pasien</span>
                            </div>
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                <div>
                                    <span className="text-[11px] text-muted-foreground">Nama Pasien: </span>
                                    <span className="font-medium">{formData.namaPasien || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-[11px] text-muted-foreground">Usia / JK: </span>
                                    <span className="font-medium">
                                        {formData.usia || '-'} · {formData.jenisKelamin}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-[11px] text-muted-foreground">Pekerjaan: </span>
                                    <span className="font-medium">{formData.pekerjaan || '-'}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="size-3 text-muted-foreground" />
                                    <span className="text-[11px] text-muted-foreground">Periksa: </span>
                                    <span className="font-medium">{formatTanggalIndo(formData.tglPeriksa)}</span>
                                </div>
                            </div>
                            <div>
                                <span className="text-[11px] text-muted-foreground">Alamat: </span>
                                <span className="whitespace-pre-line font-medium">{formData.alamat || '-'}</span>
                            </div>
                        </div>

                        <div className="space-y-2 rounded-md border bg-background p-3 text-xs">
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Keperluan</p>
                                <p className="mt-0.5 whitespace-pre-line text-foreground">
                                    {formData.keperluan.trim() ? formData.keperluan : 'Belum diisi'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Hasil Pemeriksaan</p>
                                <p className="mt-0.5 whitespace-pre-line leading-relaxed text-foreground">
                                    {formData.hasil.trim() ? formData.hasil : 'Belum diisi'}
                                </p>
                            </div>
                            <Separator />
                            <div className="flex items-center justify-between pt-0.5">
                                <span className="text-[11px] font-semibold text-muted-foreground">Kesimpulan</span>
                                <span
                                    className={cn(
                                        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                                        formData.kesimpulan === 'SEHAT'
                                            ? 'border-emerald-600/30 bg-emerald-50 text-emerald-700'
                                            : 'border-red-600/30 bg-red-50 text-red-700',
                                    )}
                                >
                                    <CheckCircle2 className="size-3" />
                                    {formData.kesimpulan}
                                </span>
                            </div>
                        </div>

                        {statusPesan && <p className="text-[11px] font-medium text-emerald-700">{statusPesan}</p>}
                    </div>

                    {/* Tombol Aksi Bawah */}
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleSimpan}
                            className="h-14 flex-col gap-1 text-xs font-medium"
                        >
                            <Save className="size-4 text-emerald-700" />
                            <span>Simpan</span>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCetakSurat}
                            className="h-14 flex-col gap-1 text-xs font-medium"
                        >
                            <Printer className="size-4 text-emerald-700" />
                            <span>Cetak Surat</span>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleHapus}
                            className="h-14 flex-col gap-1 text-xs font-medium"
                        >
                            <Trash2 className="size-4 text-muted-foreground" />
                            <span>Hapus</span>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleSelesai}
                            className="h-14 flex-col gap-1 border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 hover:text-red-800"
                        >
                            <X className="size-4 text-red-600" />
                            <span>Selesai</span>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
