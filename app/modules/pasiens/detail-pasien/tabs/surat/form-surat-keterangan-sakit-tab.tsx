import { Calendar, ClipboardList, FileText, Printer, Save, Trash2, User, X } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import { cn, logFn } from '~/lib/utils'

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

const DEFAULT_SURAT_SAKIT_DATA: SuratKeteranganSakitData = {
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

function formatTanggalIndo(isoDate: string): string {
    if (!isoDate) return '-'
    const parts = isoDate.split('-')
    if (parts.length !== 3) return isoDate
    const [year, month, day] = parts
    return `${day}/${month}/${year}`
}

function hitungDurasiHari(startIso: string, endIso: string): number {
    if (!startIso || !endIso) return 1
    const start = new Date(`${startIso}T00:00:00`)
    const end = new Date(`${endIso}T00:00:00`)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1
    const diffMs = end.getTime() - start.getTime()
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1
    return days > 0 ? days : 1
}

export default function SuratKeteranganSakitTab({ initialData, onClose, onSaved }: SuratKeteranganSakitProps = {}) {
    const [formData, setFormData] = useState<SuratKeteranganSakitData>({
        ...DEFAULT_SURAT_SAKIT_DATA,
        ...initialData,
    })
    const [statusPesan, setStatusPesan] = useState<string | null>(null)

    const durasiHari = hitungDurasiHari(formData.tglRawatMulai, formData.tglRawatSelesai)

    function updateField<K extends keyof SuratKeteranganSakitData>(key: K, value: SuratKeteranganSakitData[K]) {
        setStatusPesan(null)
        setFormData((prev) => ({ ...prev, [key]: value }))
    }

    function handleSimpan() {
        logFn()({ action: 'simpan_surat_keterangan_sakit', data: formData })
        setStatusPesan('Data surat keterangan sakit berhasil disimpan.')
        onSaved?.(formData)
    }

    function handleCetakSurat() {
        logFn()({ action: 'cetak_surat_keterangan_sakit', data: formData })
        setStatusPesan('Menyiapkan cetakan surat keterangan sakit...')
        if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print()
        }
    }

    function handleHapus() {
        setFormData((prev) => ({
            ...prev,
            diagnosa: '',
            keterangan: '',
        }))
        setStatusPesan('Isian diagnosa dan keterangan dikosongkan.')
    }

    function handleSelesai() {
        logFn()({ action: 'selesai_surat_keterangan_sakit', data: formData })
        onClose?.()
    }

    return (
        <Card className="gap-0 overflow-hidden py-0 shadow-none">
            {/* Header Bar */}
            <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-2">
                    <ClipboardList className="size-4 text-emerald-700" />
                    <div>
                        <CardTitle className="text-sm font-semibold">Surat Keterangan Sakit</CardTitle>
                        <CardDescription className="text-[11px]">
                            Pengisian diagnosa medis, masa istirahat/rawat, keterangan tambahan, dan cetak surat
                        </CardDescription>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Badge
                        variant="outline"
                        className="rounded-md px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
                    >
                        {durasiHari} Hari Rawat
                    </Badge>
                    {onClose && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={handleSelesai}
                            aria-label="Tutup Surat Keterangan Sakit"
                        >
                            <X className="size-4 text-muted-foreground" />
                        </Button>
                    )}
                </div>
            </CardHeader>

            <CardContent className="grid grid-cols-1 gap-3 p-3 text-xs lg:grid-cols-12">
                {/* Kolom Kiri: Form Input Surat Keterangan Sakit */}
                <div className="space-y-2.5 rounded-lg border p-3 lg:col-span-6">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-center">
                        <Label htmlFor="sksakit-nama" className="text-xs font-medium">
                            Nama Pasien
                        </Label>
                        <Input
                            id="sksakit-nama"
                            value={formData.namaPasien}
                            onChange={(e) => updateField('namaPasien', e.target.value)}
                            className="h-8 text-xs font-medium uppercase"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-center">
                        <Label htmlFor="sksakit-norm" className="text-xs font-medium">
                            No RM.
                        </Label>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_auto_1fr] sm:items-center">
                            <Input
                                id="sksakit-norm"
                                value={formData.noRm}
                                onChange={(e) => updateField('noRm', e.target.value)}
                                className="h-8 font-mono text-xs"
                            />
                            <Label htmlFor="sksakit-usia" className="text-xs font-medium sm:text-right">
                                Usia :
                            </Label>
                            <Input
                                id="sksakit-usia"
                                value={formData.usia}
                                onChange={(e) => updateField('usia', e.target.value)}
                                className="h-8 text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-center">
                        <span className="text-xs font-medium">Jenis Kelamin</span>
                        <Tabs
                            value={formData.jenisKelamin}
                            onValueChange={(val) => updateField('jenisKelamin', val as JenisKelaminSuratSakit)}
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

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-start">
                        <Label htmlFor="sksakit-alamat" className="pt-1 text-xs font-medium">
                            Alamat
                        </Label>
                        <Textarea
                            id="sksakit-alamat"
                            value={formData.alamat}
                            onChange={(e) => updateField('alamat', e.target.value)}
                            rows={2}
                            className="min-h-14 resize-y text-xs uppercase"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-center">
                        <Label htmlFor="sksakit-pekerjaan" className="text-xs font-medium">
                            Pekerjaan
                        </Label>
                        <select
                            id="sksakit-pekerjaan"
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

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-center">
                        <Label htmlFor="sksakit-tgl" className="text-xs font-medium">
                            Tgl Periksa
                        </Label>
                        <Input
                            id="sksakit-tgl"
                            type="date"
                            value={formData.tglPeriksa}
                            onChange={(e) => updateField('tglPeriksa', e.target.value)}
                            className="h-8 w-44 text-xs"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-start">
                        <Label htmlFor="sksakit-diagnosa" className="pt-1 text-xs font-medium">
                            Diagnosa
                        </Label>
                        <Textarea
                            id="sksakit-diagnosa"
                            value={formData.diagnosa}
                            onChange={(e) => updateField('diagnosa', e.target.value)}
                            placeholder="Tuliskan diagnosa medis..."
                            rows={3}
                            className="min-h-20 resize-y text-xs leading-relaxed"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-center">
                        <Label htmlFor="sksakit-poli" className="text-xs font-medium">
                            Poliklinik
                        </Label>
                        <Input
                            id="sksakit-poli"
                            value={formData.poliklinik}
                            onChange={(e) => updateField('poliklinik', e.target.value)}
                            className="h-8 text-xs uppercase"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-center">
                        <Label htmlFor="sksakit-rawat-mulai" className="text-xs font-medium">
                            Tgl Rawat
                        </Label>
                        <div className="flex flex-wrap items-center gap-2">
                            <Input
                                id="sksakit-rawat-mulai"
                                type="date"
                                value={formData.tglRawatMulai}
                                onChange={(e) => updateField('tglRawatMulai', e.target.value)}
                                className="h-8 w-36 text-xs"
                            />
                            <span className="text-xs font-medium text-muted-foreground">s/d</span>
                            <Input
                                id="sksakit-rawat-selesai"
                                type="date"
                                value={formData.tglRawatSelesai}
                                onChange={(e) => updateField('tglRawatSelesai', e.target.value)}
                                className="h-8 w-36 text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_1fr] sm:items-start">
                        <Label htmlFor="sksakit-keterangan" className="pt-1 text-xs font-medium">
                            Keterangan
                        </Label>
                        <Textarea
                            id="sksakit-keterangan"
                            value={formData.keterangan}
                            onChange={(e) => updateField('keterangan', e.target.value)}
                            placeholder="Tuliskan keterangan tambahan..."
                            rows={2}
                            className="min-h-14 resize-y text-xs"
                        />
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
                                        Pratinjau Surat Keterangan Sakit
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
                                <p className="text-[11px] font-semibold text-muted-foreground">Diagnosa</p>
                                <p className="mt-0.5 whitespace-pre-line leading-relaxed text-foreground">
                                    {formData.diagnosa.trim() ? formData.diagnosa : 'Belum diisi'}
                                </p>
                            </div>
                            <Separator />
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-muted-foreground">Masa Rawat</span>
                                <span className="font-medium text-foreground">
                                    {formatTanggalIndo(formData.tglRawatMulai)} s/d{' '}
                                    {formatTanggalIndo(formData.tglRawatSelesai)} ({durasiHari} hari)
                                </span>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Keterangan</p>
                                <p className="mt-0.5 whitespace-pre-line text-foreground">
                                    {formData.keterangan.trim() ? formData.keterangan : 'Tidak ada keterangan tambahan'}
                                </p>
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
