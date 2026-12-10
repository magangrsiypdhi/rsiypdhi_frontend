import { CalendarClock, ClipboardList, FileText, FlaskConical, Printer, RefreshCw, Save, Trash2 } from 'lucide-react'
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
import { cn, formatTanggal, logFn } from '~/lib/utils'
import { dokterOptions, poliklinikOptions } from '../consts'
import type { KeteranganPasienState, KontrolState } from '../types'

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
    tanggal: '2026-07-12',
    jam: '09:51:44',
}

const initialKeterangan: DischargePlanningKeteranganState = {
    diagnosa: 'CKD st 3 (), gastritis kronis ()',
    terapi: '',
    plan: '',
}

function Info({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
    return (
        <div>
            <span className="text-[11px] text-muted-foreground">{label}: </span>
            <span className={cn('font-medium', className)}>{children}</span>
        </div>
    )
}

export default function DischargePlanning() {
    const [keteranganPasien, setKeteranganPasien] = useState<KeteranganPasienState>(initialKeteranganPasien)
    const [kontrol, setKontrol] = useState<KontrolState>(initialKontrol)
    const [keterangan, setKeterangan] = useState<DischargePlanningKeteranganState>(initialKeterangan)
    const [showPilihDiagnosa, setShowPilihDiagnosa] = useState(false)
    const [pesan, setPesan] = useState<string | null>(null)

    const handlePilihDiagnosa = (item: string) => {
        setKeterangan((prev) => ({
            ...prev,
            plan: prev.plan.trim() ? `${prev.plan.trim()}, ${item}` : item,
        }))
        setShowPilihDiagnosa(false)
        setPesan(`Diagnosa "${item}" ditambahkan ke Plan.`)
    }

    const handleRefresh = () => {
        setKeteranganPasien(initialKeteranganPasien)
        setKontrol(initialKontrol)
        setKeterangan(initialKeterangan)
        setShowPilihDiagnosa(false)
        setPesan('Data discharge planning dikembalikan ke awal.')
    }

    const handleSimpan = () => {
        logFn()({
            jenisSurat: 'Discharge Planning',
            keteranganPasien,
            kontrol,
            keterangan,
        })
        setPesan('Data discharge planning berhasil disimpan.')
    }

    const handleCetak = (jenis: 'surat' | 'rehab') => {
        logFn()({
            action: jenis === 'surat' ? 'cetak_discharge_planning' : 'cetak_surat_kontrol_rehab',
            keteranganPasien,
            kontrol,
            keterangan,
        })
        setPesan(
            jenis === 'surat'
                ? 'Menyiapkan cetakan discharge planning...'
                : 'Menyiapkan cetakan surat kontrol rehab...',
        )
        window.print()
    }

    const actions = [
        {
            label: 'Simpan',
            icon: Save,
            iconClass: 'text-emerald-700',
            onClick: handleSimpan,
        },
        {
            label: 'Cetak Surat',
            icon: Printer,
            iconClass: 'text-emerald-700',
            onClick: () => handleCetak('surat'),
        },
        {
            label: 'Cetak Kontrol Rehab',
            icon: Printer,
            iconClass: 'text-emerald-700',
            onClick: () => handleCetak('rehab'),
        },
        {
            label: 'Cek Lab',
            icon: FlaskConical,
            iconClass: 'text-emerald-700',
            onClick: () => {
                logFn()({ action: 'tambah_pengantar_cek_lab_discharge_planning', keteranganPasien, kontrol })
                setPesan('Pengantar cek lab ditambahkan.')
            },
        },
        {
            label: 'Refresh',
            icon: RefreshCw,
            iconClass: 'text-muted-foreground',
            onClick: handleRefresh,
        },
        {
            label: 'Hapus Pendaftaran',
            icon: Trash2,
            iconClass: 'text-red-600',
            className: 'border-red-200 font-semibold text-red-700 hover:bg-red-50 hover:text-red-800',
            onClick: () => {
                logFn()({ action: 'hapus_pendaftaran_discharge_planning', keteranganPasien })
                setPesan('Permintaan hapus pendaftaran dicatat.')
            },
        },
    ]

    return (
        <ScrollArea className="min-h-0 flex-1">
            <div className="grid grid-cols-1 gap-3 text-xs lg:grid-cols-12">
                {/* KOLOM KIRI: KONTROL & KETERANGAN */}
                <div className="space-y-3 rounded-xl border bg-muted/30 p-3 lg:col-span-6">
                    <div className="flex items-center gap-1.5 font-semibold">
                        <CalendarClock className="size-3.5 text-muted-foreground" />
                        <span>Jadwal Kontrol</span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="dp-kontrol-poliklinik" className="text-xs font-medium">
                                Poliklinik
                            </Label>
                            <Select
                                value={kontrol.poliklinik}
                                onValueChange={(val) => val && setKontrol((prev) => ({ ...prev, poliklinik: val }))}
                            >
                                <SelectTrigger id="dp-kontrol-poliklinik" className="h-8 w-full text-xs">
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

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="dp-kontrol-dokter" className="text-xs font-medium">
                                Nama Dokter
                            </Label>
                            <Select
                                value={kontrol.namaDokter}
                                onValueChange={(val) => val && setKontrol((prev) => ({ ...prev, namaDokter: val }))}
                            >
                                <SelectTrigger id="dp-kontrol-dokter" className="h-8 w-full text-xs">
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
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="dp-kontrol-tanggal" className="text-xs font-medium">
                            Tanggal &amp; Jam Kontrol
                        </Label>
                        <div className="flex flex-wrap items-center gap-2">
                            <DatePicker
                                id="dp-kontrol-tanggal"
                                value={kontrol.tanggal}
                                onChange={(tanggal) => setKontrol((prev) => ({ ...prev, tanggal }))}
                                className="w-36"
                            />
                            <Input
                                id="dp-kontrol-jam"
                                type="text"
                                value={kontrol.jam}
                                onChange={(e) => setKontrol((prev) => ({ ...prev, jam: e.target.value }))}
                                className="h-8 w-24 font-mono text-xs"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                className="h-8 px-2.5 text-xs font-medium"
                            >
                                Lihat Jadwal
                            </Button>
                        </div>
                    </div>

                    <Separator />

                    <div className="flex items-center gap-1.5 font-semibold">
                        <ClipboardList className="size-3.5 text-muted-foreground" />
                        <span>Keterangan Discharge Planning</span>
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="dp-ket-diagnosa" className="text-xs font-medium">
                            Diagnosa
                        </Label>
                        <Textarea
                            id="dp-ket-diagnosa"
                            value={keterangan.diagnosa}
                            onChange={(e) => setKeterangan((prev) => ({ ...prev, diagnosa: e.target.value }))}
                            rows={2}
                            className="min-h-14 resize-y text-xs leading-relaxed"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <Label htmlFor="dp-ket-terapi" className="text-xs font-medium">
                            Terapi
                        </Label>
                        <Textarea
                            id="dp-ket-terapi"
                            value={keterangan.terapi}
                            onChange={(e) => setKeterangan((prev) => ({ ...prev, terapi: e.target.value }))}
                            placeholder="Tuliskan terapi lanjutan..."
                            rows={2}
                            className="min-h-14 resize-y text-xs leading-relaxed"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                            <Label htmlFor="dp-ket-plan" className="text-xs font-medium">
                                Plan
                            </Label>
                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => setShowPilihDiagnosa((prev) => !prev)}
                                className="h-6 px-2 text-[11px] font-medium"
                            >
                                Pilih Diagnosa
                            </Button>
                        </div>

                        <Textarea
                            id="dp-ket-plan"
                            value={keterangan.plan}
                            onChange={(e) => setKeterangan((prev) => ({ ...prev, plan: e.target.value }))}
                            placeholder="Tuliskan rencana discharge planning..."
                            rows={3}
                            className="min-h-20 resize-y text-xs leading-relaxed"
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

                {/* KOLOM KANAN: PRATINJAU & AKSI */}
                <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                    <div className="flex-1 space-y-3 rounded-xl border bg-muted/30 p-4">
                        <div className="flex items-center justify-between pb-2.5">
                            <div className="flex items-center gap-2">
                                <FileText className="size-4 text-emerald-700" />
                                <div>
                                    <p className="text-xs font-semibold">Pratinjau Discharge Planning</p>
                                    <p className="text-[11px] text-muted-foreground">
                                        {kontrol.poliklinik || 'Poliklinik'} ·{' '}
                                        {kontrol.tanggal ? formatTanggal(kontrol.tanggal) : '-'} {kontrol.jam}
                                    </p>
                                </div>
                            </div>
                            <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                                {keteranganPasien.namaNoRm || 'Discharge Planning'}
                            </Badge>
                        </div>

                        <div className="space-y-2 rounded-md border p-3">
                            <div className="flex items-center gap-1.5 font-semibold">
                                <CalendarClock className="size-3.5 text-muted-foreground" />
                                <span>Kontrol &amp; Dokter</span>
                            </div>
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                <Info label="Poliklinik">{kontrol.poliklinik || '-'}</Info>
                                <Info label="Dokter">{kontrol.namaDokter || '-'}</Info>
                                <Info label="Jadwal">
                                    {kontrol.tanggal ? formatTanggal(kontrol.tanggal) : '-'} · {kontrol.jam || '-'}
                                </Info>
                                <Info label="No. SEP" className="font-mono">
                                    {keteranganPasien.noSep || '-'}
                                </Info>
                            </div>
                        </div>

                        <div className="space-y-2 rounded-md border p-3">
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Diagnosa</p>
                                <p className="mt-0.5 whitespace-pre-line leading-relaxed">
                                    {keterangan.diagnosa.trim() || 'Belum diisi'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Terapi</p>
                                <p className="mt-0.5 whitespace-pre-line leading-relaxed">
                                    {keterangan.terapi.trim() || 'Belum diisi'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-[11px] font-semibold text-muted-foreground">Plan</p>
                                <p className="mt-0.5 whitespace-pre-line leading-relaxed">
                                    {keterangan.plan.trim() || 'Belum diisi'}
                                </p>
                            </div>
                        </div>

                        {pesan && <p className="text-[11px] font-medium text-emerald-700">{pesan}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {actions.map(({ label, icon: Icon, iconClass, className, onClick }) => (
                            <Button
                                key={label}
                                type="button"
                                variant="outline"
                                onClick={onClick}
                                className={cn('h-14 flex-col gap-1 bg-muted/30 text-xs font-medium', className)}
                            >
                                <Icon className={cn('size-4', iconClass)} />
                                <span className="text-center leading-tight">{label}</span>
                            </Button>
                        ))}
                    </div>
                </div>
            </div>
        </ScrollArea>
    )
}
