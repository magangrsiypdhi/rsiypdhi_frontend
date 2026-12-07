import { CalendarClock, ClipboardList, FlaskConical, Printer, RefreshCw, Save, Trash2, UserSquare2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Textarea } from '~/components/ui/textarea'
import { logFn } from '~/lib/utils'
import { dokterOptions, poliklinikOptions } from './consts'
import type { KeteranganPasienState, KontrolState } from './types'

type RujukInternalKeteranganState = {
    emergency: boolean
    diagnosa: string
    terapiDanTindakan: string
    kondisiKhususPasien: string
    rekRencanaTindakLanjut: string
    alasan: string
    tglSuratRujukan: string
}

type RiwayatTabOption = 'SKDP' | 'SKDP ONLINE' | 'SKDP RS' | 'RIWAYAT SEP' | 'RUJUKAN FKTP'

const RIWAYAT_TABS: RiwayatTabOption[] = ['SKDP', 'SKDP ONLINE', 'SKDP RS', 'RIWAYAT SEP', 'RUJUKAN FKTP']

const initialKeteranganPasien: KeteranganPasienState = {
    namaNoRm: 'NURCHOLISAH CHOIRIL BARIAH, NY/ 284948',
    noKartuBpjs: '0000557345182',
    statusPasien: '',
    noSep: '0179R0081226V003711',
}

const initialKontrol: KontrolState = {
    poliklinik: 'KLINIK PENYAKIT DALAM',
    namaDokter: 'dr. ANDRI RAIS, SP.PD',
    tanggal: '12/07/2026',
    jam: '09:21:03',
}

const initialKeterangan: RujukInternalKeteranganState = {
    emergency: false,
    diagnosa: 'DMT2 uncontrolled (), HT sekunder (), OA genu S ()',
    terapiDanTindakan: 'R/PIOGLITAZONE 30MG TABLET, Jumlah: 31\n   1x1,\n_______________________________',
    kondisiKhususPasien: 'Tidak Ada Tindakan',
    rekRencanaTindakLanjut: '',
    alasan: '',
    tglSuratRujukan: '12/07/2026',
}

export default function SuratRujukInternalTab() {
    const [keteranganPasien, setKeteranganPasien] = useState<KeteranganPasienState>(initialKeteranganPasien)
    const [kontrol, setKontrol] = useState<KontrolState>(initialKontrol)
    const [keterangan, setKeterangan] = useState<RujukInternalKeteranganState>(initialKeterangan)
    const [activeRiwayatTab, setActiveRiwayatTab] = useState<RiwayatTabOption>('SKDP')

    const handleRefresh = () => {
        setKeteranganPasien(initialKeteranganPasien)
        setKontrol(initialKontrol)
        setKeterangan(initialKeterangan)
        setActiveRiwayatTab('SKDP')
    }

    const handleSimpan = () => {
        logFn()({
            keteranganPasien,
            kontrol,
            keterangan,
            activeRiwayatTab,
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
                            <Label htmlFor="rujuk-kp-nama-rm" className="text-xs font-medium text-foreground">
                                Nama/ No. RM :
                            </Label>
                            <Input
                                id="rujuk-kp-nama-rm"
                                type="text"
                                value={keteranganPasien.namaNoRm}
                                onChange={(e) => setKeteranganPasien((prev) => ({ ...prev, namaNoRm: e.target.value }))}
                                className="h-8 bg-background text-xs font-medium"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="rujuk-kp-bpjs" className="text-xs font-medium text-foreground">
                                No. Kartu BPJS :
                            </Label>
                            <Input
                                id="rujuk-kp-bpjs"
                                type="text"
                                value={keteranganPasien.noKartuBpjs}
                                onChange={(e) =>
                                    setKeteranganPasien((prev) => ({ ...prev, noKartuBpjs: e.target.value }))
                                }
                                className="h-8 bg-background font-mono text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="rujuk-kp-status" className="text-xs font-medium text-foreground">
                                Status Pasien :
                            </Label>
                            <Input
                                id="rujuk-kp-status"
                                type="text"
                                value={keteranganPasien.statusPasien}
                                onChange={(e) =>
                                    setKeteranganPasien((prev) => ({ ...prev, statusPasien: e.target.value }))
                                }
                                className="h-8 bg-background text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="rujuk-kp-sep" className="text-xs font-medium text-foreground">
                                NO SEP :
                            </Label>
                            <Input
                                id="rujuk-kp-sep"
                                type="text"
                                value={keteranganPasien.noSep}
                                onChange={(e) => setKeteranganPasien((prev) => ({ ...prev, noSep: e.target.value }))}
                                className="h-8 bg-background font-mono text-xs"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* KONTEN BAWAH: KONTROL & KETERANGAN (KIRI) + RIWAYAT & AKSI (KANAN) */}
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
                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[125px_1fr]">
                                    <Label
                                        htmlFor="rujuk-kontrol-poliklinik"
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
                                        <SelectTrigger
                                            id="rujuk-kontrol-poliklinik"
                                            className="h-8 bg-background text-xs"
                                        >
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

                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[125px_1fr]">
                                    <Label
                                        htmlFor="rujuk-kontrol-dokter"
                                        className="text-xs font-medium text-foreground"
                                    >
                                        Nama Dokter :
                                    </Label>
                                    <Select
                                        value={kontrol.namaDokter}
                                        onValueChange={(val) =>
                                            setKontrol((prev) => ({ ...prev, namaDokter: val as string }))
                                        }
                                    >
                                        <SelectTrigger id="rujuk-kontrol-dokter" className="h-8 bg-background text-xs">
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

                                <div className="grid grid-cols-1 items-center gap-1.5 sm:grid-cols-[125px_1fr]">
                                    <Label
                                        htmlFor="rujuk-kontrol-tanggal"
                                        className="text-xs font-medium text-foreground"
                                    >
                                        Tanggal :
                                    </Label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Input
                                            id="rujuk-kontrol-tanggal"
                                            type="text"
                                            value={kontrol.tanggal}
                                            onChange={(e) =>
                                                setKontrol((prev) => ({ ...prev, tanggal: e.target.value }))
                                            }
                                            className="h-8 w-32 bg-background font-mono text-xs"
                                        />
                                        <Label
                                            htmlFor="rujuk-kontrol-jam"
                                            className="text-xs font-medium text-foreground"
                                        >
                                            Jam :
                                        </Label>
                                        <Input
                                            id="rujuk-kontrol-jam"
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
                        <CardHeader className="flex flex-row items-center justify-between gap-2.5 px-2 py-2">
                            <div className="flex items-center gap-2.5">
                                <ClipboardList className="size-4 shrink-0 text-muted-foreground" />
                                <CardTitle className="text-sm font-semibold">Keterangan</CardTitle>
                            </div>

                            <div className="flex items-center gap-1.5 pr-1">
                                <Checkbox
                                    id="rujuk-ket-emergency"
                                    checked={keterangan.emergency}
                                    onCheckedChange={(checked) =>
                                        setKeterangan((prev) => ({ ...prev, emergency: Boolean(checked) }))
                                    }
                                    className="size-3.5"
                                />
                                <Label
                                    htmlFor="rujuk-ket-emergency"
                                    className="cursor-pointer text-xs font-medium text-foreground"
                                >
                                    Emergency
                                </Label>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-2.5 p-2">
                            <div className="space-y-2.5 rounded-lg border bg-muted/30 p-3 leading-relaxed">
                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[125px_1fr]">
                                    <Label
                                        htmlFor="rujuk-ket-diagnosa"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Diagnosa :
                                    </Label>
                                    <Textarea
                                        id="rujuk-ket-diagnosa"
                                        value={keterangan.diagnosa}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, diagnosa: e.target.value }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[125px_1fr]">
                                    <Label
                                        htmlFor="rujuk-ket-terapi-tindakan"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Terapi dan Tindakan :
                                    </Label>
                                    <Textarea
                                        id="rujuk-ket-terapi-tindakan"
                                        value={keterangan.terapiDanTindakan}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, terapiDanTindakan: e.target.value }))
                                        }
                                        className="min-h-20 bg-background font-mono text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[125px_1fr]">
                                    <Label
                                        htmlFor="rujuk-ket-kondisi-khusus"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Kondisi Khusus Pasien :
                                    </Label>
                                    <Textarea
                                        id="rujuk-ket-kondisi-khusus"
                                        value={keterangan.kondisiKhususPasien}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({ ...prev, kondisiKhususPasien: e.target.value }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[125px_1fr]">
                                    <Label
                                        htmlFor="rujuk-ket-rencana-tindak-lanjut"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Rek. Rencana Tindak Lanjut:
                                    </Label>
                                    <Textarea
                                        id="rujuk-ket-rencana-tindak-lanjut"
                                        value={keterangan.rekRencanaTindakLanjut}
                                        onChange={(e) =>
                                            setKeterangan((prev) => ({
                                                ...prev,
                                                rekRencanaTindakLanjut: e.target.value,
                                            }))
                                        }
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[125px_1fr]">
                                    <Label
                                        htmlFor="rujuk-ket-alasan"
                                        className="pt-1.5 text-xs font-medium text-foreground"
                                    >
                                        Alasan:
                                    </Label>
                                    <Textarea
                                        id="rujuk-ket-alasan"
                                        value={keterangan.alasan}
                                        onChange={(e) => setKeterangan((prev) => ({ ...prev, alasan: e.target.value }))}
                                        className="min-h-16 bg-background text-xs"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2 px-1">
                                <Label
                                    htmlFor="rujuk-tgl-surat-rujukan"
                                    className="text-xs font-medium text-foreground"
                                >
                                    Tgl Surat Rujukan :
                                </Label>
                                <Input
                                    id="rujuk-tgl-surat-rujukan"
                                    type="text"
                                    value={keterangan.tglSuratRujukan}
                                    onChange={(e) =>
                                        setKeterangan((prev) => ({ ...prev, tglSuratRujukan: e.target.value }))
                                    }
                                    className="h-8 w-36 bg-background font-mono text-xs"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* KOLOM KANAN: TAB RIWAYAT & TOMBOL AKSI */}
                <div className="flex min-w-0 flex-col gap-3">
                    <Card className="flex flex-1 flex-col justify-between gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                        <CardContent className="flex flex-1 flex-col justify-between gap-3 p-2">
                            <div className="flex min-h-56 flex-col overflow-hidden rounded-lg border bg-muted/30">
                                <div className="flex flex-wrap border-b bg-background">
                                    {RIWAYAT_TABS.map((tab) => {
                                        const isActive = activeRiwayatTab === tab
                                        return (
                                            <button
                                                key={tab}
                                                type="button"
                                                onClick={() => setActiveRiwayatTab(tab)}
                                                className={`border-r px-3 py-1.5 text-[11px] font-medium transition-colors last:border-r-0 ${
                                                    isActive
                                                        ? 'bg-muted font-semibold text-foreground'
                                                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                                                }`}
                                            >
                                                {tab}
                                            </button>
                                        )
                                    })}
                                </div>

                                <div className="flex-1 bg-muted/60 p-3 text-xs text-muted-foreground">
                                    <p className="font-medium text-foreground">Data {activeRiwayatTab}</p>
                                    <p className="mt-1">
                                        {kontrol.poliklinik} · {kontrol.namaDokter} ({kontrol.tanggal} {kontrol.jam})
                                    </p>
                                    <p className="mt-1">
                                        Status Emergency: {keterangan.emergency ? 'Ya' : 'Tidak'} · Tgl Rujukan:{' '}
                                        {keterangan.tglSuratRujukan || '-'}
                                    </p>
                                    <p className="mt-1">Diagnosa: {keterangan.diagnosa || '-'}</p>
                                    <p className="mt-0.5 whitespace-pre-line">
                                        Terapi dan Tindakan: {keterangan.terapiDanTindakan || '-'}
                                    </p>
                                    <p className="mt-0.5">
                                        Kondisi Khusus Pasien: {keterangan.kondisiKhususPasien || '-'}
                                    </p>
                                    <p className="mt-0.5 whitespace-pre-line">
                                        Rek. Rencana Tindak Lanjut: {keterangan.rekRencanaTindakLanjut || '-'}
                                    </p>
                                    <p className="mt-0.5 whitespace-pre-line">Alasan: {keterangan.alasan || '-'}</p>
                                </div>
                            </div>

                            <div className="space-y-2.5 rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3">
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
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
                                        className="col-span-2 h-auto flex-col gap-1 bg-background py-2 text-[11px] font-medium sm:col-span-1"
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
