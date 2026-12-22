import { Plus, Save, ShieldAlert, Stethoscope, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import {
    Dialog,
    DialogContent,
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
    kategoriRisikoJatuh: 'Tidak Berisiko' | 'Risiko Rendah' | 'Risiko Tinggi'
}

export type PengkajianNutrisiResikoJatuhHdProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    initialData?: Partial<PengkajianNutrisiResikoJatuhHdState>
    onSimpan?: (data: PengkajianNutrisiResikoJatuhHdState) => void
    onChange?: (data: PengkajianNutrisiResikoJatuhHdState) => void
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
    { value: 'lemah', label: 'Lemah', score: 15 },
    { value: 'terganggu', label: 'Terganggu', score: 30 },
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
            ? 2 + (PENURUNAN_BB_OPTIONS.find((item) => item.value === state.jumlahPenurunanBb)?.score ?? 1)
            : 0
    const skorIntake = state.intakeKurang === 'Ya' ? 1 : 0
    const skor = skorPerubahan + skorIntake

    return {
        skor,
        status:
            skor >= 4
                ? 'Perlu konsultasi dengan ahli gizi'
                : 'Tidak perlu konsultasi dengan ahli gizi',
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
    const skorHeparin = state.terapiHeparin === 'Ya' ? 25 : 0
    const skorBerjalan = CARA_BERJALAN_OPTIONS.find((item) => item.value === state.caraBerjalan)?.score ?? 0
    const skorMental = STATUS_MENTAL_OPTIONS.find((item) => item.value === state.statusMental)?.score ?? 0

    const skor = skorRiwayat + skorDiagnosis + skorAlatBantu + skorHeparin + skorBerjalan + skorMental
    const kategori: PengkajianNutrisiResikoJatuhHdState['kategoriRisikoJatuh'] =
        skor > 44 ? 'Risiko Tinggi' : skor > 24 ? 'Risiko Rendah' : 'Tidak Berisiko'

    return { skor, kategori }
}

export function PengkajianNutrisiResikoJatuhHdModal({
    open,
    onOpenChange,
    initialData,
    onSimpan,
    onChange,
}: PengkajianNutrisiResikoJatuhHdProps) {
    const [form, setForm] = useState<
        Omit<
            PengkajianNutrisiResikoJatuhHdState,
            'skorNutrisi' | 'statusNutrisi' | 'skorRisikoJatuh' | 'kategoriRisikoJatuh'
        >
    >({
        perubahanBb: initialData?.perubahanBb ?? 'Tidak',
        jumlahPenurunanBb: initialData?.jumlahPenurunanBb ?? '0.5-5',
        intakeKurang: initialData?.intakeKurang ?? 'Tidak',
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

    useEffect(() => {
        onChange?.({
            ...form,
            skorNutrisi: nutrisi.skor,
            statusNutrisi: nutrisi.status,
            skorRisikoJatuh: risikoJatuh.skor,
            kategoriRisikoJatuh: risikoJatuh.kategori,
        })
    }, [form, nutrisi.skor, nutrisi.status, risikoJatuh.skor, risikoJatuh.kategori, onChange])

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
            <DialogContent className="flex h-[95dvh] max-h-[95dvh] flex-col gap-2.5 overflow-hidden p-3 text-xs sm:max-w-6xl sm:p-4">
                <DialogHeader className="flex shrink-0 flex-row items-center justify-between gap-2 space-y-0 pr-7">
                    <DialogTitle className="text-sm font-semibold">
                        Asesmen HD · Pengkajian Nutrisi &amp; Risiko Jatuh
                    </DialogTitle>
                    <Badge
                        variant="outline"
                        className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-500"
                    >
                        Hemodialisis
                    </Badge>
                </DialogHeader>

                <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 lg:grid-cols-2">
                    {/* KOLOM KIRI: PENGKAJIAN NUTRISI & INTERVENSI KEPERAWATAN */}
                    <div className="flex min-h-0 flex-col gap-2.5">
                        <Card className="shrink-0 gap-0 py-0 shadow-none">
                            <CardHeader className="flex flex-row items-center justify-between gap-2 border-b px-3 py-1.5">
                                <div className="flex items-center gap-2">
                                    <Stethoscope className="size-3.5 shrink-0 text-muted-foreground" />
                                    <CardTitle className="text-xs font-semibold">Pengkajian Nutrisi</CardTitle>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'shrink-0 rounded-md px-2 py-0 text-[11px] font-medium',
                                        nutrisi.skor >= 4 ? 'text-amber-700' : 'text-emerald-500',
                                    )}
                                >
                                    Skor: {nutrisi.skor}
                                </Badge>
                            </CardHeader>

                            <CardContent className="space-y-2 p-2.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs leading-tight font-medium text-foreground">
                                        a. Adakah perubahan berat badan signifikan dalam 3 bulan terakhir
                                    </span>
                                    <Tabs
                                        value={form.perubahanBb}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, perubahanBb: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line" className="h-7">
                                            <TabsTrigger value="Ya" className="h-6 px-2 text-xs">
                                                Ya
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak" className="h-6 px-2 text-xs">
                                                Tidak
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-1">
                                    <span className="block text-xs font-medium text-foreground">
                                        b. Jumlah penurunan berat badan
                                    </span>
                                    <div className="grid grid-cols-4 gap-1.5">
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
                                                        'cursor-pointer rounded-md border px-2 py-1 text-center text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                                                        active
                                                            ? 'border-emerald-500 bg-emerald-500 font-semibold text-white'
                                                            : 'text-foreground hover:bg-muted/50',
                                                    )}
                                                >
                                                    {opsi.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs leading-tight font-medium text-foreground">
                                        c. Intake makanan kurang karena tidak ada nafsu makan
                                    </span>
                                    <Tabs
                                        value={form.intakeKurang}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, intakeKurang: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line" className="h-7">
                                            <TabsTrigger value="Ya" className="h-6 px-2 text-xs">
                                                Ya
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak" className="h-6 px-2 text-xs">
                                                Tidak
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/20 px-2.5 py-1.5">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                        <span className="font-semibold text-foreground">
                                            Skor nutrisi : {nutrisi.skor}
                                        </span>
                                        <span className="text-[11px] text-muted-foreground">
                                            ({nutrisi.status})
                                        </span>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            'shrink-0 rounded-md px-2 py-0 text-[11px] font-medium',
                                            nutrisi.skor >= 4 ? 'text-amber-700' : 'text-emerald-500',
                                        )}
                                    >
                                        {nutrisi.skor >= 4 ? 'Konsul Gizi' : 'Normal'}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="flex min-h-0 flex-1 flex-col gap-0 py-0 shadow-none">
                            <CardHeader className="shrink-0 border-b px-3 py-1.5">
                                <CardTitle className="text-xs font-semibold">Isi Intervensi Keperawatan</CardTitle>
                            </CardHeader>

                            <CardContent className="flex min-h-0 flex-1 flex-col gap-2 p-2.5">
                                <div className="flex shrink-0 items-center gap-1.5">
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
                                        className="h-7 flex-1 text-xs"
                                    />
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={handleTambahIntervensi}
                                        className="h-7 gap-1 bg-emerald-500 px-2.5 text-xs font-medium text-white hover:bg-emerald-800"
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="min-h-0 flex-1 overflow-y-auto rounded-md border">
                                    <Table>
                                        <TableHeader className="sticky top-0 z-10 bg-background">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-7 px-2.5 text-xs font-semibold text-foreground">
                                                    Intervensi
                                                </TableHead>
                                                <TableHead className="h-7 w-8 px-1" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {form.daftarIntervensi.length > 0 ? (
                                                form.daftarIntervensi.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-2.5 py-1.5 text-xs leading-snug whitespace-normal">
                                                            {item.uraian}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-1.5">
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
                                                        className="py-4 text-center text-xs text-muted-foreground"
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
                    <Card className="flex min-h-0 flex-col gap-0 py-0 shadow-none">
                        <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 border-b px-3 py-1.5">
                            <div className="flex items-center gap-2">
                                <ShieldAlert className="size-3.5 shrink-0 text-muted-foreground" />
                                <CardTitle className="text-xs font-semibold">Resiko Jatuh Asesmen HD</CardTitle>
                            </div>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'shrink-0 rounded-md px-2 py-0 text-[11px] font-medium',
                                    risikoJatuh.kategori === 'Risiko Tinggi'
                                        ? 'text-red-700'
                                        : risikoJatuh.kategori === 'Risiko Rendah'
                                          ? 'text-amber-700'
                                          : 'text-emerald-500',
                                )}
                            >
                                Hasil : {risikoJatuh.skor} · {risikoJatuh.kategori}
                            </Badge>
                        </CardHeader>

                        <CardContent className="flex min-h-0 flex-1 flex-col justify-between gap-2 p-2.5">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs leading-tight font-medium text-foreground">
                                        a. Riwayat jatuh yang baru atau dalam bulan terakhir
                                    </span>
                                    <Tabs
                                        value={form.riwayatJatuh}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, riwayatJatuh: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line" className="h-7">
                                            <TabsTrigger value="Ya" className="h-6 px-2 text-xs">
                                                Ya
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak" className="h-6 px-2 text-xs">
                                                Tidak
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs leading-tight font-medium text-foreground">
                                        b. Diagnosis medis sekunder &gt; 2
                                    </span>
                                    <Tabs
                                        value={form.diagnosisSekunder}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, diagnosisSekunder: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line" className="h-7">
                                            <TabsTrigger value="Ya" className="h-6 px-2 text-xs">
                                                Ya
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak" className="h-6 px-2 text-xs">
                                                Tidak
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-1">
                                    <span className="block text-xs font-medium text-foreground">
                                        c. Alat bantu jalan
                                    </span>
                                    <div className="grid grid-cols-3 gap-1.5">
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
                                                        'cursor-pointer rounded-md border px-2 py-1 text-left text-xs font-medium transition-colors',
                                                        active
                                                            ? 'border-emerald-500 bg-emerald-500 font-semibold text-white'
                                                            : 'text-foreground hover:bg-muted/50',
                                                    )}
                                                >
                                                    {opsi.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs leading-tight font-medium text-foreground">
                                        d. Memakai terapi heparin lock/iv
                                    </span>
                                    <Tabs
                                        value={form.terapiHeparin}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, terapiHeparin: v as 'Ya' | 'Tidak' }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line" className="h-7">
                                            <TabsTrigger value="Ya" className="h-6 px-2 text-xs">
                                                Ya
                                            </TabsTrigger>
                                            <TabsTrigger value="Tidak" className="h-6 px-2 text-xs">
                                                Tidak
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-1">
                                    <span className="block text-xs font-medium text-foreground">
                                        e. Cara berjalan/berpindah
                                    </span>
                                    <div className="grid grid-cols-3 gap-1.5">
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
                                                        'cursor-pointer rounded-md border px-2 py-1 text-left text-xs font-medium transition-colors',
                                                        active
                                                            ? 'border-emerald-500 bg-emerald-500 font-semibold text-white'
                                                            : 'text-foreground hover:bg-muted/50',
                                                    )}
                                                >
                                                    {opsi.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <span className="block text-xs font-medium text-foreground">f. Status mental</span>
                                    <div className="grid grid-cols-2 gap-1.5">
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
                                                        'cursor-pointer rounded-md border px-2 py-1 text-left text-xs font-medium transition-colors',
                                                        active
                                                            ? 'border-emerald-500 bg-emerald-500 font-semibold text-white'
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

                            <div className="flex shrink-0 items-center justify-between gap-2 rounded-md border bg-muted/20 px-2.5 py-1.5">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                    <span className="font-semibold text-foreground">Hasil : {risikoJatuh.skor}</span>
                                    <span className="text-[11px] text-muted-foreground">
                                        (Kategori penilaian risiko jatuh pasien HD)
                                    </span>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'shrink-0 rounded-md px-2 py-0 text-[11px] font-medium',
                                        risikoJatuh.kategori === 'Risiko Tinggi'
                                            ? 'text-red-700'
                                            : risikoJatuh.kategori === 'Risiko Rendah'
                                              ? 'text-amber-700'
                                              : 'text-emerald-500',
                                    )}
                                >
                                    {risikoJatuh.kategori}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <DialogFooter className="shrink-0">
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
                        className="h-7 gap-1.5 bg-emerald-500 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                        <Save className="size-3.5" />
                        Simpan Pengkajian HD
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}