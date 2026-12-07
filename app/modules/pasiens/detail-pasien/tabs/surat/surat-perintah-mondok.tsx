import { BedDouble, ClipboardList, FlaskConical, Printer, RefreshCw, Save, Trash2, UserSquare2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Textarea } from '~/components/ui/textarea'
import { logFn } from '~/lib/utils'
import { dokterOptions } from './consts'
import type { KeteranganPasienState } from './types'

type SuratMondokDetailState = {
    dpjp: string
    kelas: string
    ruang: string
    asalRujukan: string
}

type SuratMondokKeteranganState = {
    diagnosa: string
    kondisiPasien: string
    indikasiMondok: string
    kronologiKll: string
    obyektif: string
}

const KELAS_OPTIONS = ['VIP', 'Kelas I', 'Kelas II', 'Kelas III', 'HCU / ICU']

const RUANG_OPTIONS = [
    'Ruang Rawat Inap Melati',
    'Ruang Rawat Inap Anggrek',
    'Ruang Rawat Inap Mawar',
    'Ruang Rawat Inap Dahlia',
]

const initialKeteranganPasien: KeteranganPasienState = {
    namaNoRm: 'CHOIRUL KURNIAWAN, TN/ 245074',
    noKartuBpjs: '',
    statusPasien: '',
    noSep: '',
}

const initialMondok: SuratMondokDetailState = {
    dpjp: '',
    kelas: '',
    ruang: '',
    asalRujukan: '',
}

const initialKeterangan: SuratMondokKeteranganState = {
    diagnosa: 'DMT2 uncontrolled (), HT sekunder (), OA genu S ()',
    kondisiPasien: '',
    indikasiMondok: '',
    kronologiKll: '',
    obyektif: '',
}

export default function SuratPerintahMondokTab() {
    const [keteranganPasien, setKeteranganPasien] = useState<KeteranganPasienState>(initialKeteranganPasien)
    const [mondok, setMondok] = useState<SuratMondokDetailState>(initialMondok)
    const [keterangan, setKeterangan] = useState<SuratMondokKeteranganState>(initialKeterangan)

    const handleRefresh = () => {
        setKeteranganPasien(initialKeteranganPasien)
        setMondok(initialMondok)
        setKeterangan(initialKeterangan)
    }

    const handleSimpan = () => {
        logFn()({
            keteranganPasien,
            mondok,
            keterangan,
        })
    }

    return (
        <div className="flex w-full flex-col gap-3 text-xs">
            {/* HEADER FULL-WIDTH: KETERANGAN PASIEN */}
            <Card className="w-full gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                    <UserSquare2 className="size-4 shrink-0 text-muted-foreground" />
                    <CardTitle className="text-sm font-semibold">Keterangan Pasien</CardTitle>
                </CardHeader>

                <CardContent className="p-2">
                    <div className="grid grid-cols-1 gap-2.5 rounded-lg border bg-muted/30 p-3 leading-relaxed sm:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-1">
                            <Label htmlFor="mondok-kp-nama-rm" className="text-xs font-medium text-foreground">
                                Nama/ No. RM :
                            </Label>
                            <Input
                                id="mondok-kp-nama-rm"
                                type="text"
                                value={keteranganPasien.namaNoRm}
                                onChange={(e) => setKeteranganPasien((prev) => ({ ...prev, namaNoRm: e.target.value }))}
                                className="h-8 bg-background text-xs font-medium"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="mondok-kp-bpjs" className="text-xs font-medium text-foreground">
                                No. Kartu BPJS :
                            </Label>
                            <Input
                                id="mondok-kp-bpjs"
                                type="text"
                                value={keteranganPasien.noKartuBpjs}
                                onChange={(e) =>
                                    setKeteranganPasien((prev) => ({ ...prev, noKartuBpjs: e.target.value }))
                                }
                                className="h-8 bg-background font-mono text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="mondok-kp-status" className="text-xs font-medium text-foreground">
                                Status Pasien :
                            </Label>
                            <Input
                                id="mondok-kp-status"
                                type="text"
                                value={keteranganPasien.statusPasien}
                                onChange={(e) =>
                                    setKeteranganPasien((prev) => ({ ...prev, statusPasien: e.target.value }))
                                }
                                className="h-8 bg-background text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="mondok-kp-sep" className="text-xs font-medium text-foreground">
                                NO SEP :
                            </Label>
                            <Input
                                id="mondok-kp-sep"
                                type="text"
                                value={keteranganPasien.noSep}
                                onChange={(e) => setKeteranganPasien((prev) => ({ ...prev, noSep: e.target.value }))}
                                className="h-8 bg-background font-mono text-xs"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* KONTEN BAWAH: SURAT KETERANGAN MONDOK & KETERANGAN (KIRI) + RINGKASAN & AKSI (KANAN) */}
            <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
                {/* KOLOM KIRI: SURAT KETERANGAN MONDOK & KETERANGAN */}
                <div className="flex min-w-0 flex-col gap-3">
                    <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                            <BedDouble className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-semibold">Surat Keterangan Mondok</CardTitle>
                        </CardHeader>

                        <CardContent className="p-2">
                            <div className="space-y-2.5 rounded-lg border bg-muted/30 p-3 leading-relaxed">
                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[115px_1fr]">
                                    <Label htmlFor="mondok-dpjp" className="text-xs font-medium text-foreground">
                                        DPJP :
                                    </Label>
                                    <Select
                                        value={mondok.dpjp}
                                        onValueChange={(val) =>
                                            setMondok((prev) => ({ ...prev, dpjp: (val as string) ?? '' }))
                                        }
                                    >
                                        <SelectTrigger id="mondok-dpjp" className="h-8 bg-background text-xs">
                                            <SelectValue placeholder="Pilih DPJP" />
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

                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[115px_1fr]">
                                    <Label htmlFor="mondok-kelas" className="text-xs font-medium text-foreground">
                                        Kelas :
                                    </Label>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <Select
                                            value={mondok.kelas}
                                            onValueChange={(val) =>
                                                setMondok((prev) => ({ ...prev, kelas: (val as string) ?? '' }))
                                            }
                                        >
                                            <SelectTrigger id="mondok-kelas" className="h-8 bg-background text-xs">
                                                <SelectValue placeholder="Pilih kelas" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {KELAS_OPTIONS.map((kelas) => (
                                                    <SelectItem key={kelas} value={kelas} className="text-xs">
                                                        {kelas}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <div className="flex items-center gap-2">
                                            <Label
                                                htmlFor="mondok-ruang"
                                                className="shrink-0 text-xs font-medium text-foreground"
                                            >
                                                Ruang :
                                            </Label>
                                            <Select
                                                value={mondok.ruang}
                                                onValueChange={(val) =>
                                                    setMondok((prev) => ({ ...prev, ruang: (val as string) ?? '' }))
                                                }
                                            >
                                                <SelectTrigger id="mondok-ruang" className="h-8 bg-background text-xs">
                                                    <SelectValue placeholder="Pilih ruang" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {RUANG_OPTIONS.map((ruang) => (
                                                        <SelectItem key={ruang} value={ruang} className="text-xs">
                                                            {ruang}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[115px_1fr]">
                                    <Label
                                        htmlFor="mondok-asal-rujukan"
                                        className="text-xs font-medium text-foreground"
                                    >
                                        Asal Rujukan :
                                    </Label>
                                    <Input
                                        id="mondok-asal-rujukan"
                                        type="text"
                                        value={mondok.asalRujukan}
                                        onChange={(e) =>
                                            setMondok((prev) => ({ ...prev, asalRujukan: e.target.value }))
                                        }
                                        placeholder="Masukkan asal rujukan..."
                                        className="h-8 bg-background text-xs"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                            <ClipboardList className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-semibold">Keterangan</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-2.5 p-2">
                            <div className="space-y-2.5 rounded-lg border bg-muted/30 p-3 leading-relaxed">
                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[115px_1fr]">
                                    <Label
                                        htmlFor="mondok-ket-diagnosa"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Diagnosa :
                                    </Label>
                                    <Textarea
                                        id="mondok-ket-diagnosa"
                                        value={keterangan.diagnosa}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, diagnosa: e.target.value }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[115px_1fr]">
                                    <Label
                                        htmlFor="mondok-ket-kondisi"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Kondisi Pasien :
                                    </Label>
                                    <Textarea
                                        id="mondok-ket-kondisi"
                                        value={keterangan.kondisiPasien}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, kondisiPasien: e.target.value }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[115px_1fr]">
                                    <Label
                                        htmlFor="mondok-ket-indikasi"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Indikasi Mondok :
                                    </Label>
                                    <Textarea
                                        id="mondok-ket-indikasi"
                                        value={keterangan.indikasiMondok}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, indikasiMondok: e.target.value }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[115px_1fr]">
                                    <Label
                                        htmlFor="mondok-ket-kronologi"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Kronologi KLL :
                                    </Label>
                                    <Textarea
                                        id="mondok-ket-kronologi"
                                        value={keterangan.kronologiKll}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, kronologiKll: e.target.value }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[115px_1fr]">
                                    <Label
                                        htmlFor="mondok-ket-obyektif"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Obyektif :
                                    </Label>
                                    <Textarea
                                        id="mondok-ket-obyektif"
                                        value={keterangan.obyektif}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, obyektif: e.target.value }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* KOLOM KANAN: RINGKASAN & TOMBOL AKSI */}
                <div className="flex min-w-0 flex-col gap-3">
                    <Card className="flex flex-1 flex-col justify-between gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                        <CardContent className="flex flex-1 flex-col justify-between gap-3 p-2">
                            <div className="min-h-44 space-y-1 rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
                                <p className="font-medium text-foreground">
                                    Ringkasan Surat Perintah Mondok &amp; Keterangan
                                </p>
                                <p className="mt-1">DPJP: {mondok.dpjp || '-'}</p>
                                <p className="mt-0.5">
                                    Kelas / Ruang: {mondok.kelas || '-'} · {mondok.ruang || '-'}
                                </p>
                                <p className="mt-0.5">Asal Rujukan: {mondok.asalRujukan || '-'}</p>
                                <p className="mt-1">Diagnosa: {keterangan.diagnosa || '-'}</p>
                                <p className="mt-0.5 whitespace-pre-line">
                                    Kondisi Pasien: {keterangan.kondisiPasien || '-'}
                                </p>
                                <p className="mt-0.5 whitespace-pre-line">
                                    Indikasi Mondok: {keterangan.indikasiMondok || '-'}
                                </p>
                                <p className="mt-0.5 whitespace-pre-line">
                                    Kronologi KLL: {keterangan.kronologiKll || '-'}
                                </p>
                                <p className="mt-0.5 whitespace-pre-line">Obyektif: {keterangan.obyektif || '-'}</p>
                            </div>

                            <div className="space-y-2.5 rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3">
                                <div className="grid grid-cols-2 gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        onClick={() => window.print()}
                                        className="h-auto flex-col gap-1 bg-background py-2 text-[11px] font-medium"
                                    >
                                        <Printer className="size-3.5 text-emerald-700" />
                                        <span>Cetak Surat</span>
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        onClick={() => window.print()}
                                        className="h-auto flex-col gap-1 bg-background py-2 text-[11px] font-medium"
                                    >
                                        <Printer className="size-3.5 text-emerald-700" />
                                        <span className="leading-tight">Cetak Surat Kontrol Rehab</span>
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className="h-auto flex-col gap-1 bg-background py-2 text-[11px] font-medium"
                                    >
                                        <Trash2 className="size-3.5 text-red-600" />
                                        <span className="leading-tight">Hapus Pendaftaran</span>
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className="h-auto flex-col gap-1 bg-background py-2 text-[11px] font-medium"
                                    >
                                        <FlaskConical className="size-3.5 text-emerald-700" />
                                        <span className="leading-tight">Tambahkan Pengantar Cek Lab</span>
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        onClick={handleRefresh}
                                        className="col-span-2 h-auto flex-col gap-1 bg-background py-2 text-[11px] font-medium"
                                    >
                                        <RefreshCw className="size-3.5 text-emerald-700" />
                                        <span>Refresh</span>
                                    </Button>
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-1">
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={handleSimpan}
                                        className="h-8 gap-1.5 bg-emerald-700 px-4 text-xs font-medium text-white hover:bg-emerald-800"
                                    >
                                        <Save className="size-3.5" />
                                        Simpan
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className="h-8 bg-background px-4 text-xs font-medium"
                                    >
                                        Selesai
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
