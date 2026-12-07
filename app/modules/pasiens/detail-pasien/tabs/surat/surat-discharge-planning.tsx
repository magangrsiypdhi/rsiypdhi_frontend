import { CalendarClock, ClipboardList, FlaskConical, Printer, RefreshCw, Save, Trash2, UserSquare2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Textarea } from '~/components/ui/textarea'
import { logFn } from '~/lib/utils'
import { dokterOptions, poliklinikOptions } from './consts'
import type { KeteranganPasienState, KontrolState } from './types'

type DischargePlanningKeteranganState = {
    diagnosa: string
    terapi: string
    plan: string
}

const DIAGNOSA_CANDIDATES = [
    'CKD st 3 (N18.3)',
    'Gastritis kronis (K29.5)',
    'Hipertensi esensial (I10)',
    'Diabetes melitus tipe 2 (E11.9)',
]

const initialKeteranganPasien: KeteranganPasienState = {
    namaNoRm: 'CHOIRUL KURNIAWAN, TN/ 245074',
    noKartuBpjs: '',
    statusPasien: '',
    noSep: '',
}

const initialKontrol: KontrolState = {
    poliklinik: 'KLINIK PENYAKIT DALAM',
    namaDokter: 'dr. ANDRI RAIS, SP.PD',
    tanggal: '12/07/2026',
    jam: '09:51:44',
}

const initialKeterangan: DischargePlanningKeteranganState = {
    diagnosa: 'CKD st 3 (), gastritis kronis ()',
    terapi: '',
    plan: '',
}

export default function SuratDischargePlanningTab() {
    const [keteranganPasien, setKeteranganPasien] = useState<KeteranganPasienState>(initialKeteranganPasien)
    const [kontrol, setKontrol] = useState<KontrolState>(initialKontrol)
    const [keterangan, setKeterangan] = useState<DischargePlanningKeteranganState>(initialKeterangan)
    const [showPilihDiagnosa, setShowPilihDiagnosa] = useState(false)

    const handlePilihDiagnosa = (item: string) => {
        setKeterangan((prev) => ({
            ...prev,
            diagnosa: prev.diagnosa.trim() ? `${prev.diagnosa.trim()}, ${item}` : item,
        }))
        setShowPilihDiagnosa(false)
    }

    const handleRefresh = () => {
        setKeteranganPasien(initialKeteranganPasien)
        setKontrol(initialKontrol)
        setKeterangan(initialKeterangan)
        setShowPilihDiagnosa(false)
    }

    const handleSimpan = () => {
        logFn()({
            jenisSurat: 'Discharge Planning',
            keteranganPasien,
            kontrol,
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
                            <Label htmlFor="dp-kp-nama-rm" className="text-xs font-medium text-foreground">
                                Nama/ No. RM :
                            </Label>
                            <Input
                                id="dp-kp-nama-rm"
                                type="text"
                                value={keteranganPasien.namaNoRm}
                                onChange={(e) => setKeteranganPasien((prev) => ({ ...prev, namaNoRm: e.target.value }))}
                                className="h-8 bg-background text-xs font-medium"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="dp-kp-bpjs" className="text-xs font-medium text-foreground">
                                No. Kartu BPJS :
                            </Label>
                            <Input
                                id="dp-kp-bpjs"
                                type="text"
                                value={keteranganPasien.noKartuBpjs}
                                onChange={(e) =>
                                    setKeteranganPasien((prev) => ({ ...prev, noKartuBpjs: e.target.value }))
                                }
                                className="h-8 bg-background font-mono text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="dp-kp-status" className="text-xs font-medium text-foreground">
                                Status Pasien :
                            </Label>
                            <Input
                                id="dp-kp-status"
                                type="text"
                                value={keteranganPasien.statusPasien}
                                onChange={(e) =>
                                    setKeteranganPasien((prev) => ({ ...prev, statusPasien: e.target.value }))
                                }
                                className="h-8 bg-background text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="dp-kp-sep" className="text-xs font-medium text-foreground">
                                NO SEP :
                            </Label>
                            <Input
                                id="dp-kp-sep"
                                type="text"
                                value={keteranganPasien.noSep}
                                onChange={(e) => setKeteranganPasien((prev) => ({ ...prev, noSep: e.target.value }))}
                                className="h-8 bg-background font-mono text-xs"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* KONTEN BAWAH: KONTROL & KETERANGAN (KIRI) + RINGKASAN & AKSI (KANAN) */}
            <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
                {/* KOLOM KIRI: KONTROL & KETERANGAN */}
                <div className="flex min-w-0 flex-col gap-3">
                    <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                            <CalendarClock className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-semibold">Kontrol</CardTitle>
                        </CardHeader>

                        <CardContent className="p-2">
                            <div className="space-y-2.5 rounded-lg border bg-muted/30 p-3 leading-relaxed">
                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[105px_1fr]">
                                    <Label
                                        htmlFor="dp-kontrol-poliklinik"
                                        className="text-xs font-medium text-foreground"
                                    >
                                        Poliklinik :
                                    </Label>
                                    <Select
                                        value={kontrol.poliklinik}
                                        onValueChange={(val) =>
                                            setKontrol((prev) => ({ ...prev, poliklinik: val as string }))
                                        }
                                    >
                                        <SelectTrigger id="dp-kontrol-poliklinik" className="h-8 bg-background text-xs">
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

                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[105px_1fr]">
                                    <Label htmlFor="dp-kontrol-dokter" className="text-xs font-medium text-foreground">
                                        Nama Dokter :
                                    </Label>
                                    <Select
                                        value={kontrol.namaDokter}
                                        onValueChange={(val) =>
                                            setKontrol((prev) => ({ ...prev, namaDokter: val as string }))
                                        }
                                    >
                                        <SelectTrigger id="dp-kontrol-dokter" className="h-8 bg-background text-xs">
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

                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[105px_1fr]">
                                    <Label htmlFor="dp-kontrol-tanggal" className="text-xs font-medium text-foreground">
                                        Tanggal :
                                    </Label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Input
                                            id="dp-kontrol-tanggal"
                                            type="text"
                                            value={kontrol.tanggal}
                                            onChange={(e) =>
                                                setKontrol((prev) => ({ ...prev, tanggal: e.target.value }))
                                            }
                                            className="h-8 w-32 bg-background font-mono text-xs"
                                        />
                                        <Label htmlFor="dp-kontrol-jam" className="text-xs font-medium text-foreground">
                                            Jam :
                                        </Label>
                                        <Input
                                            id="dp-kontrol-jam"
                                            type="text"
                                            value={kontrol.jam}
                                            onChange={(e) => setKontrol((prev) => ({ ...prev, jam: e.target.value }))}
                                            className="h-8 w-24 bg-background font-mono text-xs"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            className="h-8 bg-background px-2.5 text-xs font-medium"
                                        >
                                            Lihat Jadwal
                                        </Button>
                                    </div>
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
                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[105px_1fr]">
                                    <Label
                                        htmlFor="dp-ket-diagnosa"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Diagnosa :
                                    </Label>
                                    <Textarea
                                        id="dp-ket-diagnosa"
                                        value={keterangan.diagnosa}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, diagnosa: e.target.value }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[105px_1fr]">
                                    <Label
                                        htmlFor="dp-ket-terapi"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Terapi :
                                    </Label>
                                    <Textarea
                                        id="dp-ket-terapi"
                                        value={keterangan.terapi}
                                        onChange={(e) => setKeterangan((prev) => ({ ...prev, terapi: e.target.value }))}
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[105px_1fr]">
                                    <div className="flex flex-col items-start gap-1.5 pt-1">
                                        <Label htmlFor="dp-ket-plan" className="text-xs font-medium text-foreground">
                                            Plan :
                                        </Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() => setShowPilihDiagnosa((prev) => !prev)}
                                            className="h-auto bg-background px-2 py-1 text-[11px] font-medium leading-tight"
                                        >
                                            Pilih Diagnosa
                                        </Button>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Textarea
                                            id="dp-ket-plan"
                                            value={keterangan.plan}
                                            onChange={(e) =>
                                                setKeterangan((prev) => ({ ...prev, plan: e.target.value }))
                                            }
                                            className="min-h-20 bg-background text-xs"
                                        />

                                        {showPilihDiagnosa && (
                                            <div className="flex flex-wrap gap-1.5 rounded-md border bg-background p-2">
                                                {DIAGNOSA_CANDIDATES.map((dx) => (
                                                    <Button
                                                        key={dx}
                                                        type="button"
                                                        variant="outline"
                                                        size="xs"
                                                        onClick={() => handlePilihDiagnosa(dx)}
                                                        className="h-6 px-2 text-[11px] font-normal"
                                                    >
                                                        + {dx}
                                                    </Button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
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
                                    Ringkasan Discharge Planning &amp; Keterangan
                                </p>
                                <p className="mt-1">
                                    {kontrol.poliklinik} · {kontrol.namaDokter} ({kontrol.tanggal} {kontrol.jam})
                                </p>
                                <p className="mt-1">Diagnosa: {keterangan.diagnosa || '-'}</p>
                                <p className="mt-0.5 whitespace-pre-line">Terapi: {keterangan.terapi || '-'}</p>
                                <p className="mt-0.5 whitespace-pre-line">Plan: {keterangan.plan || '-'}</p>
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
