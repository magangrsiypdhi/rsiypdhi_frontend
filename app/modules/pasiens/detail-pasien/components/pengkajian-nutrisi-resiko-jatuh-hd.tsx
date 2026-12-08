import { Plus, Save, ShieldAlert, Stethoscope, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { cn } from '~/lib/utils'

export type PenurunanBbOpsi = '0.5-5' | '5-10' | '10-15' | '>15'
export type AlatBantuOpsi = 'normal' | 'penopang' | 'furnitur'
export type CaraBerjalanOpsi = 'normal' | 'lemah' | 'terganggu'
export type StatusMentalOpsi = 'sesuai' | 'lupa'

export type IntervensiHdItem = {
    id: string
    uraian: string
}

export type PengkajianNutrisiResikoJatuhHdState = {
    perubahanBb: 'Ya' | 'Tidak'
    jumlahPenurunanBb: PenurunanBbOpsi
    intakeKurang: 'Ya' | 'Tidak'
    skorNutrisi: number
    statusNutrisi: string
    intervensiInput: string
    daftarIntervensi: IntervensiHdItem[]
    riwayatJatuh: 'Ya' | 'Tidak'
    diagnosisSekunder: 'Ya' | 'Tidak'
    alatBantuJalan: AlatBantuOpsi
    terapiHeparin: 'Ya' | 'Tidak'
    caraBerjalan: CaraBerjalanOpsi
    statusMental: StatusMentalOpsi
    skorRisikoJatuh: number
    kategoriRisikoJatuh: 'Risiko Rendah' | 'Risiko Sedang' | 'Risiko Tinggi'
}

export type PengkajianNutrisiResikoJatuhHdProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    initialData?: Partial<PengkajianNutrisiResikoJatuhHdState>
    onSimpan?: (data: PengkajianNutrisiResikoJatuhHdState) => void
}

const PENURUNAN_BB_OPTIONS: Array<{ value: PenurunanBbOpsi; label: string; score: number }> = [
    { value: '0.5-5', label: '0,5-5 kg', score: 1 },
    { value: '5-10', label: '> 5 - 10 kg', score: 2 },
    { value: '10-15', label: '10 - 15 kg', score: 3 },
    { value: '>15', label: '> 15 kg', score: 4 },
]

const ALAT_BANTU_OPTIONS: Array<{ value: AlatBantuOpsi; label: string; score: number }> = [
    { value: 'normal', label: 'Normal', score: 0 },
    { value: 'penopang', label: 'Penopang, tongkat', score: 15 },
    { value: 'furnitur', label: 'Furnitur', score: 30 },
]

const CARA_BERJALAN_OPTIONS: Array<{ value: CaraBerjalanOpsi; label: string; score: number }> = [
    { value: 'normal', label: 'Normal/bedrest/imobilitas', score: 0 },
    { value: 'lemah', label: 'Lemah', score: 10 },
    { value: 'terganggu', label: 'Terganggu', score: 20 },
]

const STATUS_MENTAL_OPTIONS: Array<{ value: StatusMentalOpsi; label: string; score: number }> = [
    { value: 'sesuai', label: 'Orientasi Sesuai Kemampuan', score: 0 },
    { value: 'lupa', label: 'Lupa keterbatasan', score: 15 },
]

function hitungSkorNutrisi(
    state: Pick<PengkajianNutrisiResikoJatuhHdState, 'perubahanBb' | 'jumlahPenurunanBb' | 'intakeKurang'>,
) {
    const skorPerubahan =
        state.perubahanBb === 'Ya'
            ? (PENURUNAN_BB_OPTIONS.find((item) => item.value === state.jumlahPenurunanBb)?.score ?? 1)
            : 0
    const skorIntake = state.intakeKurang === 'Ya' ? 1 : 0
    const skor = skorPerubahan + skorIntake

    return {
        skor,
        status: skor >= 2 ? 'Perlu konsultasi dengan ahli gizi' : 'Tidak berisiko malnutrisi',
    }
}

function hitungSkorRisikoJatuh(
    state: Pick<
        PengkajianNutrisiResikoJatuhHdState,
        'riwayatJatuh' | 'diagnosisSekunder' | 'alatBantuJalan' | 'terapiHeparin' | 'caraBerjalan' | 'statusMental'
    >,
) {
    const skorRiwayat = state.riwayatJatuh === 'Ya' ? 25 : 0
    const skorDiagnosis = state.diagnosisSekunder === 'Ya' ? 15 : 0
    const skorAlatBantu = ALAT_BANTU_OPTIONS.find((item) => item.value === state.alatBantuJalan)?.score ?? 0
    const skorHeparin = state.terapiHeparin === 'Ya' ? 20 : 0
    const skorBerjalan = CARA_BERJALAN_OPTIONS.find((item) => item.value === state.caraBerjalan)?.score ?? 0
    const skorMental = STATUS_MENTAL_OPTIONS.find((item) => item.value === state.statusMental)?.score ?? 0

    const skor = skorRiwayat + skorDiagnosis + skorAlatBantu + skorHeparin + skorBerjalan + skorMental
    const kategori: PengkajianNutrisiResikoJatuhHdState['kategoriRisikoJatuh'] =
        skor >= 45 ? 'Risiko Tinggi' : skor >= 25 ? 'Risiko Sedang' : 'Risiko Rendah'

    return { skor, kategori }
}

export function PengkajianNutrisiResikoJatuhHdModal({
    open,
    onOpenChange,
    initialData,
    onSimpan,
}: PengkajianNutrisiResikoJatuhHdProps) {
    const [form, setForm] = useState<
        Omit<
            PengkajianNutrisiResikoJatuhHdState,
            'skorNutrisi' | 'statusNutrisi' | 'skorRisikoJatuh' | 'kategoriRisikoJatuh'
        >
    >({
        perubahanBb: initialData?.perubahanBb ?? 'Ya',
        jumlahPenurunanBb: initialData?.jumlahPenurunanBb ?? '10-15',
        intakeKurang: initialData?.intakeKurang ?? 'Ya',
        intervensiInput: '',
        daftarIntervensi: initialData?.daftarIntervensi ?? [
            { id: 'int-1', uraian: 'Mengangkat balutan dan plester perekat' },
            { id: 'int-2', uraian: 'Memonitor karakteristik luka, termasuk drainase, warna ukuran dan bau.' },
            { id: 'int-3', uraian: 'Membersihkan dengan normal saline yang tepat' },
            { id: 'int-4', uraian: 'Memberikan rawatan insisi pada luka, yang diperlukan' },
        ],
        riwayatJatuh: initialData?.riwayatJatuh ?? 'Tidak',
        diagnosisSekunder: initialData?.diagnosisSekunder ?? 'Tidak',
        alatBantuJalan: initialData?.alatBantuJalan ?? 'normal',
        terapiHeparin: initialData?.terapiHeparin ?? 'Tidak',
        caraBerjalan: initialData?.caraBerjalan ?? 'normal',
        statusMental: initialData?.statusMental ?? 'sesuai',
    })

    const nutrisi = hitungSkorNutrisi(form)
    const risikoJatuh = hitungSkorRisikoJatuh(form)

    function handleTambahIntervensi() {
        const nilai = form.intervensiInput.trim()
        if (!nilai) return
        setForm((prev) => ({
            ...prev,
            daftarIntervensi: [...prev.daftarIntervensi, { id: crypto.randomUUID(), uraian: nilai }],
            intervensiInput: '',
        }))
    }

    function handleSimpan() {
        onSimpan?.({
            ...form,
            skorNutrisi: nutrisi.skor,
            statusNutrisi: nutrisi.status,
            skorRisikoJatuh: risikoJatuh.skor,
            kategoriRisikoJatuh: risikoJatuh.kategori,
        })
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto text-xs sm:max-w-5xl">
                <DialogHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pr-6">
                    <div className="space-y-0.5">
                        <DialogTitle className="text-sm font-semibold">
                            Asesmen HD · Pengkajian Nutrisi &amp; Risiko Jatuh
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Skrining nutrisi, rencana intervensi keperawatan, dan penilaian risiko jatuh Morse Fall Scale
                        </DialogDescription>
                    </div>
                    <Badge
                        variant="outline"
                        className="shrink-0 rounded-md px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                    >
                        Hemodialisis
                    </Badge>
                </DialogHeader>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {/* KOLOM KIRI: PENGKAJIAN NUTRISI & INTERVENSI KEPERAWATAN */}
                    <div className="space-y-3">
                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="flex flex-row items-start justify-between gap-2 px-3 py-2.5">
                                <div className="flex items-start gap-2.5">
                                    <Stethoscope className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <div className="space-y-0.5">
                                        <CardTitle className="text-sm font-semibold">Pengkajian Nutrisi</CardTitle>
                                        <CardDescription className="text-xs">
                                            Skrining malnutrisi pasien hemodialisis (MST)
                                        </CardDescription>
                                    </div>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium',
                                        nutrisi.skor >= 2 ? 'text-amber-700' : 'text-emerald-700',
                                    )}
                                >
                                    Skor: {nutrisi.skor}
                                </Badge>
                            </CardHeader>

                            <CardContent className="space-y-3 p-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="max-w-60 text-xs font-medium text-foreground">
                                        a. Adakah perubahan berat badan signifikan dalam 3 bulan terakhir
                                    </span>
                                    <Tabs
                                        value={form.perubahanBb}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, perubahanBb: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            <TabsTrigger value="Ya">
                                                <span className="text-xs tracking-tight">Ya</span>
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak">
                                                <span className="text-xs tracking-tight">Tidak</span>
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-foreground">
                                        b. Jumlah penurunan berat badan
                                    </span>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {PENURUNAN_BB_OPTIONS.map((opsi) => {
                                            const active =
                                                form.perubahanBb === 'Ya' && form.jumlahPenurunanBb === opsi.value
                                            return (
                                                <button
                                                    key={opsi.value}
                                                    type="button"
                                                    disabled={form.perubahanBb !== 'Ya'}
                                                    onClick={() =>
                                                        setForm((prev) => ({ ...prev, jumlahPenurunanBb: opsi.value }))
                                                    }
                                                    className={cn(
                                                        'cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                                                        active
                                                            ? 'border-emerald-700 bg-emerald-700 font-semibold text-white'
                                                            : 'text-foreground hover:bg-muted/50',
                                                    )}
                                                >
                                                    {opsi.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="max-w-60 text-xs font-medium text-foreground">
                                        c. Intake makanan kurang karena tidak ada nafsu makan
                                    </span>
                                    <Tabs
                                        value={form.intakeKurang}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, intakeKurang: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            <TabsTrigger value="Ya">
                                                <span className="text-xs tracking-tight">Ya</span>
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak">
                                                <span className="text-xs tracking-tight">Tidak</span>
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
                                    <div className="space-y-0.5">
                                        <p className="font-semibold text-foreground">Skor nutrisi : {nutrisi.skor}</p>
                                        <p className="text-[11px] text-muted-foreground">{nutrisi.status}</p>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium',
                                            nutrisi.skor >= 2 ? 'text-amber-700' : 'text-emerald-700',
                                        )}
                                    >
                                        {nutrisi.skor >= 2 ? 'Konsul Gizi' : 'Normal'}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Isi Intervensi Keperawatan</CardTitle>
                                <CardDescription className="text-xs">
                                    Daftar tindakan keperawatan hemodialisis
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-2.5 p-3">
                                <div className="flex items-center gap-1.5">
                                    <Input
                                        value={form.intervensiInput}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, intervensiInput: e.target.value }))
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault()
                                                handleTambahIntervensi()
                                            }
                                        }}
                                        placeholder="Ketik intervensi keperawatan..."
                                        className="h-8 flex-1 text-xs"
                                    />
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={handleTambahIntervensi}
                                        className="h-8 gap-1 bg-emerald-700 px-2.5 text-xs font-medium text-white hover:bg-emerald-800"
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="max-h-48 overflow-y-auto rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-foreground">
                                                    Intervensi
                                                </TableHead>
                                                <TableHead className="h-8 w-8 px-1" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {form.daftarIntervensi.length > 0 ? (
                                                form.daftarIntervensi.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-3 py-2 text-xs whitespace-normal">
                                                            {item.uraian}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-2">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                onClick={() =>
                                                                    setForm((prev) => ({
                                                                        ...prev,
                                                                        daftarIntervensi: prev.daftarIntervensi.filter(
                                                                            (row) => row.id !== item.id,
                                                                        ),
                                                                    }))
                                                                }
                                                                aria-label="Hapus intervensi"
                                                            >
                                                                <Trash2 className="size-3.5 text-muted-foreground" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow className="hover:bg-transparent">
                                                    <TableCell
                                                        colSpan={2}
                                                        className="py-5 text-center text-xs text-muted-foreground"
                                                    >
                                                        Belum ada intervensi keperawatan
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* KOLOM KANAN: RESIKO JATUH ASESMEN HD */}
                    <Card className="flex flex-col gap-0 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-start justify-between gap-2 px-3 py-2.5">
                            <div className="flex items-start gap-2.5">
                                <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <CardTitle className="text-sm font-semibold">Resiko Jatuh Asesmen HD</CardTitle>
                                    <CardDescription className="text-xs">
                                        Penilaian skala risiko jatuh pasien hemodialisis
                                    </CardDescription>
                                </div>
                            </div>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium',
                                    risikoJatuh.kategori === 'Risiko Tinggi'
                                        ? 'text-red-700'
                                        : risikoJatuh.kategori === 'Risiko Sedang'
                                          ? 'text-amber-700'
                                          : 'text-emerald-700',
                                )}
                            >
                                Hasil : {risikoJatuh.skor} · {risikoJatuh.kategori}
                            </Badge>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
                            <div className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="max-w-56 text-xs font-medium text-foreground">
                                        a. Riwayat jatuh yang baru atau dalam bulan terakhir
                                    </span>
                                    <Tabs
                                        value={form.riwayatJatuh}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, riwayatJatuh: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            <TabsTrigger value="Ya">
                                                <span className="text-xs tracking-tight">Ya</span>
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak">
                                                <span className="text-xs tracking-tight">Tidak</span>
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="max-w-56 text-xs font-medium text-foreground">
                                        b. Diagnosis medis sekunder &gt; 2
                                    </span>
                                    <Tabs
                                        value={form.diagnosisSekunder}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, diagnosisSekunder: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            <TabsTrigger value="Ya">
                                                <span className="text-xs tracking-tight">Ya</span>
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak">
                                                <span className="text-xs tracking-tight">Tidak</span>
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-foreground">
                                        c. Alat bantu jalan
                                    </span>
                                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                                        {ALAT_BANTU_OPTIONS.map((opsi) => {
                                            const active = form.alatBantuJalan === opsi.value
                                            return (
                                                <button
                                                    key={opsi.value}
                                                    type="button"
                                                    onClick={() =>
                                                        setForm((prev) => ({ ...prev, alatBantuJalan: opsi.value }))
                                                    }
                                                    className={cn(
                                                        'cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
                                                        active
                                                            ? 'border-emerald-700 bg-emerald-700 font-semibold text-white'
                                                            : 'text-foreground hover:bg-muted/50',
                                                    )}
                                                >
                                                    {opsi.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="max-w-56 text-xs font-medium text-foreground">
                                        d. Memakai terapi heparin lock/iv
                                    </span>
                                    <Tabs
                                        value={form.terapiHeparin}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, terapiHeparin: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            <TabsTrigger value="Ya">
                                                <span className="text-xs tracking-tight">Ya</span>
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak">
                                                <span className="text-xs tracking-tight">Tidak</span>
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-foreground">
                                        e. Cara berjalan/berpindah
                                    </span>
                                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                                        {CARA_BERJALAN_OPTIONS.map((opsi) => {
                                            const active = form.caraBerjalan === opsi.value
                                            return (
                                                <button
                                                    key={opsi.value}
                                                    type="button"
                                                    onClick={() =>
                                                        setForm((prev) => ({ ...prev, caraBerjalan: opsi.value }))
                                                    }
                                                    className={cn(
                                                        'cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
                                                        active
                                                            ? 'border-emerald-700 bg-emerald-700 font-semibold text-white'
                                                            : 'text-foreground hover:bg-muted/50',
                                                    )}
                                                >
                                                    {opsi.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-foreground">f. Status mental</span>
                                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                        {STATUS_MENTAL_OPTIONS.map((opsi) => {
                                            const active = form.statusMental === opsi.value
                                            return (
                                                <button
                                                    key={opsi.value}
                                                    type="button"
                                                    onClick={() =>
                                                        setForm((prev) => ({ ...prev, statusMental: opsi.value }))
                                                    }
                                                    className={cn(
                                                        'cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
                                                        active
                                                            ? 'border-emerald-700 bg-emerald-700 font-semibold text-white'
                                                            : 'text-foreground hover:bg-muted/50',
                                                    )}
                                                >
                                                    {opsi.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
                                <div className="space-y-0.5">
                                    <p className="font-semibold text-foreground">Hasil : {risikoJatuh.skor}</p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Kategori penilaian risiko jatuh pasien HD
                                    </p>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium',
                                        risikoJatuh.kategori === 'Risiko Tinggi'
                                            ? 'text-red-700'
                                            : risikoJatuh.kategori === 'Risiko Sedang'
                                              ? 'text-amber-700'
                                              : 'text-emerald-700',
                                    )}
                                >
                                    {risikoJatuh.kategori}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => onOpenChange(false)}
                        className="h-7 px-3 text-xs font-medium"
                    >
                        Tutup
                    </Button>
                    <Button
                        type="button"
                        size="xs"
                        onClick={handleSimpan}
                        className="h-7 gap-1.5 bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                        <Save className="size-3.5" />
                        Simpan Pengkajian HD
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}