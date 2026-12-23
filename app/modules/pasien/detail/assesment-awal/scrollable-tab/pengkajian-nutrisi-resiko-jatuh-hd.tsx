import { useMemo } from 'react'
import { Plus, Save, ShieldAlert, Stethoscope, Trash2 } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { cn } from '~/lib/utils'

export type YaTidak = 'Ya' | 'Tidak'
export type PenurunanBbOpsi = '0.5-5' | '5-10' | '10-15' | '>15'
export type AlatBantuOpsi = 'normal' | 'penopang' | 'furnitur'
export type CaraBerjalanOpsi = 'normal' | 'lemah' | 'terganggu'
export type StatusMentalOpsi = 'sesuai' | 'lupa'

export type IntervensiHdItem = {
    id: string
    uraian: string
}

export type HemodialisisAssessmentData = {
    perubahan_bb: YaTidak
    jumlah_penurunan_bb: PenurunanBbOpsi
    intake_kurang: YaTidak
    riwayat_jatuh: YaTidak
    diagnosis_sekunder: YaTidak
    alat_bantu_jalan: AlatBantuOpsi
    terapi_heparin: YaTidak
    cara_berjalan: CaraBerjalanOpsi
    status_mental: StatusMentalOpsi
    skor_nutrisi: number
    status_nutrisi: string
    skor_risiko_jatuh: number
    kategori_risiko_jatuh: string
    intervensi_input: string
    daftar_intervensi: IntervensiHdItem[]
}

export type PengkajianNutrisiResikoJatuhHdProps = {
    value: HemodialisisAssessmentData
    onChange: (next: HemodialisisAssessmentData) => void
    onSave?: () => void
    isSaving?: boolean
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

function YaTidakTabs({
    value,
    onValueChange,
}: {
    value: YaTidak
    onValueChange: (val: YaTidak) => void
}) {
    return (
        <Tabs
            value={value}
            onValueChange={(v) => onValueChange(v === 'Ya' ? 'Ya' : 'Tidak')}
            className="shrink-0"
        >
            <TabsList className="h-6">
                <TabsTrigger value="Ya" className="h-5 px-2 text-xs">
                    Ya
                </TabsTrigger>
                <TabsTrigger value="Tidak" className="h-5 px-2 text-xs">
                    Tidak
                </TabsTrigger>
            </TabsList>
        </Tabs>
    )
}

export function PengkajianNutrisiResikoJatuhHdModal({
    value,
    onChange,
    onSave,
    isSaving = false,
}: PengkajianNutrisiResikoJatuhHdProps) {
    const computed = useMemo(() => {
        const bbScore = PENURUNAN_BB_OPTIONS.find((o) => o.value === value.jumlah_penurunan_bb)?.score ?? 1
        const skorNutrisi =
            (value.perubahan_bb === 'Ya' ? 2 + bbScore : 0) + (value.intake_kurang === 'Ya' ? 1 : 0)
        const perluKonsulGizi = skorNutrisi >= 4
        const statusNutrisi = perluKonsulGizi
            ? 'Perlu konsultasi dengan ahli gizi'
            : 'Tidak perlu konsultasi dengan ahli gizi'

        const alatScore = ALAT_BANTU_OPTIONS.find((o) => o.value === value.alat_bantu_jalan)?.score ?? 0
        const jalanScore = CARA_BERJALAN_OPTIONS.find((o) => o.value === value.cara_berjalan)?.score ?? 0
        const mentalScore = STATUS_MENTAL_OPTIONS.find((o) => o.value === value.status_mental)?.score ?? 0

        const skorRisikoJatuh =
            (value.riwayat_jatuh === 'Ya' ? 25 : 0) +
            (value.diagnosis_sekunder === 'Ya' ? 15 : 0) +
            alatScore +
            (value.terapi_heparin === 'Ya' ? 25 : 0) +
            jalanScore +
            mentalScore

        const kategoriRisikoJatuh =
            skorRisikoJatuh > 44
                ? 'Risiko Tinggi'
                : skorRisikoJatuh > 24
                  ? 'Risiko Rendah'
                  : 'Tidak Berisiko'

        return {
            skorNutrisi,
            perluKonsulGizi,
            statusNutrisi,
            skorRisikoJatuh,
            kategoriRisikoJatuh,
        }
    }, [value])

    const patch = (partial: Partial<HemodialisisAssessmentData>) => {
        onChange({ ...value, ...partial })
    }

    const handleAddIntervensi = () => {
        const text = value.intervensi_input.trim()
        if (!text) return
        patch({
            intervensi_input: '',
            daftar_intervensi: [
                ...value.daftar_intervensi,
                { id: `int-${Date.now()}`, uraian: text },
            ],
        })
    }

    const handleRemoveIntervensi = (id: string) => {
        patch({
            daftar_intervensi: value.daftar_intervensi.filter((item) => item.id !== id),
        })
    }

    return (
        <DialogContent className="flex h-[94dvh] max-h-[94dvh] flex-col gap-2 overflow-hidden p-3 text-xs sm:max-w-6xl">
            <DialogHeader className="flex shrink-0 flex-row items-center justify-between gap-2 space-y-0 pr-7">
                <DialogTitle className="text-sm font-semibold">
                    Asesmen HD · Pengkajian Nutrisi &amp; Risiko Jatuh
                </DialogTitle>
                <Badge
                    variant="outline"
                    className="shrink-0 rounded-md border-emerald-200 bg-emerald-50 px-2 py-0 text-[11px] font-medium text-emerald-700"
                >
                    Hemodialisis
                </Badge>
            </DialogHeader>

            <div className="grid min-h-0 flex-1 grid-cols-1 divide-y overflow-hidden rounded-lg border bg-background lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                <div className="grid min-h-0 grid-rows-[auto_1fr] divide-y">
                    <section className="grid gap-1.5 p-2.5">
                        <div className="flex items-center justify-between gap-2 border-b pb-1.5">
                            <div className="flex items-center gap-1.5 font-semibold text-foreground">
                                <Stethoscope className="size-3.5 shrink-0 text-emerald-700" />
                                <span>Pengkajian Nutrisi</span>
                            </div>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'rounded px-1.5 py-0 font-mono text-[11px] font-medium',
                                    computed.perluKonsulGizi
                                        ? 'border-amber-200 bg-amber-50 text-amber-700'
                                        : 'border-emerald-200 bg-emerald-50 text-emerald-700',
                                )}
                            >
                                Skor: {computed.skorNutrisi}
                            </Badge>
                        </div>

                        <div className="grid grid-cols-[1fr_auto] items-center gap-2 py-0.5">
                            <span className="leading-tight font-medium text-foreground">
                                a. Adakah perubahan berat badan signifikan dalam 3 bulan terakhir
                            </span>
                            <YaTidakTabs
                                value={value.perubahan_bb}
                                onValueChange={(perubahan_bb) => patch({ perubahan_bb })}
                            />
                        </div>

                        <div className="grid gap-1 py-0.5">
                            <span className="font-medium text-foreground">b. Jumlah penurunan berat badan</span>
                            <div className="grid grid-cols-4 gap-1">
                                {PENURUNAN_BB_OPTIONS.map((opsi) => {
                                    const active = opsi.value === value.jumlah_penurunan_bb
                                    return (
                                        <Button
                                            key={opsi.value}
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            disabled={value.perubahan_bb !== 'Ya'}
                                            onClick={() => patch({ jumlah_penurunan_bb: opsi.value })}
                                            className={cn(
                                                'h-6 justify-center px-1.5 text-[11px] font-medium',
                                                active &&
                                                    value.perubahan_bb === 'Ya' &&
                                                    'border-emerald-700 bg-emerald-700 font-semibold text-white hover:bg-emerald-800 hover:text-white',
                                            )}
                                        >
                                            {opsi.label}
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-[1fr_auto] items-center gap-2 py-0.5">
                            <span className="leading-tight font-medium text-foreground">
                                c. Intake makanan kurang karena tidak ada nafsu makan
                            </span>
                            <YaTidakTabs
                                value={value.intake_kurang}
                                onValueChange={(intake_kurang) => patch({ intake_kurang })}
                            />
                        </div>

                        <div className="mt-0.5 flex items-center justify-between gap-2 rounded border bg-muted/30 px-2 py-1">
                            <div className="flex flex-wrap items-center gap-x-1.5">
                                <span className="font-semibold text-foreground">
                                    Skor nutrisi : {computed.skorNutrisi}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    ({computed.statusNutrisi})
                                </span>
                            </div>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'shrink-0 rounded px-1.5 py-0 text-[11px] font-medium',
                                    computed.perluKonsulGizi
                                        ? 'border-amber-200 bg-amber-50 text-amber-700'
                                        : 'border-emerald-200 bg-emerald-50 text-emerald-700',
                                )}
                            >
                                {computed.perluKonsulGizi ? 'Konsul Gizi' : 'Normal'}
                            </Badge>
                        </div>
                    </section>

                    <section className="grid min-h-0 grid-rows-[auto_auto_1fr] gap-1.5 p-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-foreground">Isi Intervensi Keperawatan</span>
                            <span className="font-mono text-[11px] text-muted-foreground">
                                {value.daftar_intervensi.length} item
                            </span>
                        </div>

                        <div className="grid grid-cols-[1fr_auto] gap-1.5">
                            <Input
                                value={value.intervensi_input}
                                onChange={(e) => patch({ intervensi_input: e.target.value })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault()
                                        handleAddIntervensi()
                                    }
                                }}
                                placeholder="Ketik intervensi keperawatan..."
                                className="h-7 text-xs"
                            />
                            <Button
                                type="button"
                                size="xs"
                                onClick={handleAddIntervensi}
                                className="h-7 gap-1 bg-emerald-700 px-2.5 text-xs font-medium text-white hover:bg-emerald-800"
                            >
                                <Plus className="size-3.5" />
                                Tambah
                            </Button>
                        </div>

                        <div className="min-h-0 overflow-y-auto rounded border">
                            <Table>
                                <TableHeader className="sticky top-0 z-10 bg-muted/40">
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="h-6 px-2 text-[11px] font-semibold text-foreground">
                                            Intervensi
                                        </TableHead>
                                        <TableHead className="h-6 w-7 px-1" />
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {value.daftar_intervensi.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="px-2 py-1 text-xs leading-snug whitespace-normal">
                                                {item.uraian}
                                            </TableCell>
                                            <TableCell className="px-1 py-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    onClick={() => handleRemoveIntervensi(item.id)}
                                                    aria-label="Hapus intervensi"
                                                >
                                                    <Trash2 className="size-3 text-muted-foreground hover:text-destructive" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </section>
                </div>

                <section className="grid min-h-0 grid-rows-[auto_1fr_auto] gap-1.5 p-2.5">
                    <div className="flex items-center justify-between gap-2 border-b pb-1.5">
                        <div className="flex items-center gap-1.5 font-semibold text-foreground">
                            <ShieldAlert className="size-3.5 shrink-0 text-emerald-700" />
                            <span>Resiko Jatuh Asesmen HD</span>
                        </div>
                        <Badge
                            variant="outline"
                            className={cn(
                                'rounded px-1.5 py-0 font-mono text-[11px] font-medium',
                                computed.kategoriRisikoJatuh === 'Risiko Tinggi'
                                    ? 'border-red-200 bg-red-50 text-red-700'
                                    : computed.kategoriRisikoJatuh === 'Risiko Rendah'
                                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                                      : 'border-emerald-200 bg-emerald-50 text-emerald-700',
                            )}
                        >
                            Hasil : {computed.skorRisikoJatuh} · {computed.kategoriRisikoJatuh}
                        </Badge>
                    </div>

                    <div className="grid min-h-0 content-start gap-1.5 overflow-y-auto pr-0.5">
                        <div className="grid grid-cols-[1fr_auto] items-center gap-2 border-b border-dashed pb-1">
                            <span className="leading-tight font-medium text-foreground">
                                a. Riwayat jatuh yang baru atau dalam bulan terakhir
                            </span>
                            <YaTidakTabs
                                value={value.riwayat_jatuh}
                                onValueChange={(riwayat_jatuh) => patch({ riwayat_jatuh })}
                            />
                        </div>

                        <div className="grid grid-cols-[1fr_auto] items-center gap-2 border-b border-dashed pb-1">
                            <span className="leading-tight font-medium text-foreground">
                                b. Diagnosis medis sekunder &gt; 2
                            </span>
                            <YaTidakTabs
                                value={value.diagnosis_sekunder}
                                onValueChange={(diagnosis_sekunder) => patch({ diagnosis_sekunder })}
                            />
                        </div>

                        <div className="grid gap-1 border-b border-dashed pb-1.5">
                            <span className="font-medium text-foreground">c. Alat bantu jalan</span>
                            <div className="grid grid-cols-3 gap-1">
                                {ALAT_BANTU_OPTIONS.map((opsi) => {
                                    const active = opsi.value === value.alat_bantu_jalan
                                    return (
                                        <Button
                                            key={opsi.value}
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() => patch({ alat_bantu_jalan: opsi.value })}
                                            className={cn(
                                                'h-6 justify-start px-2 text-left text-[11px] font-medium',
                                                active &&
                                                    'border-emerald-700 bg-emerald-700 font-semibold text-white hover:bg-emerald-800 hover:text-white',
                                            )}
                                        >
                                            <span className="truncate">{opsi.label}</span>
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-[1fr_auto] items-center gap-2 border-b border-dashed pb-1">
                            <span className="leading-tight font-medium text-foreground">
                                d. Memakai terapi heparin lock/iv
                            </span>
                            <YaTidakTabs
                                value={value.terapi_heparin}
                                onValueChange={(terapi_heparin) => patch({ terapi_heparin })}
                            />
                        </div>

                        <div className="grid gap-1 border-b border-dashed pb-1.5">
                            <span className="font-medium text-foreground">e. Cara berjalan/berpindah</span>
                            <div className="grid grid-cols-3 gap-1">
                                {CARA_BERJALAN_OPTIONS.map((opsi) => {
                                    const active = opsi.value === value.cara_berjalan
                                    return (
                                        <Button
                                            key={opsi.value}
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() => patch({ cara_berjalan: opsi.value })}
                                            className={cn(
                                                'h-6 justify-start px-2 text-left text-[11px] font-medium',
                                                active &&
                                                    'border-emerald-700 bg-emerald-700 font-semibold text-white hover:bg-emerald-800 hover:text-white',
                                            )}
                                        >
                                            <span className="truncate">{opsi.label}</span>
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="grid gap-1">
                            <span className="font-medium text-foreground">f. Status mental</span>
                            <div className="grid grid-cols-2 gap-1">
                                {STATUS_MENTAL_OPTIONS.map((opsi) => {
                                    const active = opsi.value === value.status_mental
                                    return (
                                        <Button
                                            key={opsi.value}
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() => patch({ status_mental: opsi.value })}
                                            className={cn(
                                                'h-6 justify-start px-2 text-left text-[11px] font-medium',
                                                active &&
                                                    'border-emerald-700 bg-emerald-700 font-semibold text-white hover:bg-emerald-800 hover:text-white',
                                            )}
                                        >
                                            <span className="truncate">{opsi.label}</span>
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded border bg-muted/30 px-2 py-1">
                        <div className="flex flex-wrap items-center gap-x-1.5">
                            <span className="font-semibold text-foreground">
                                Hasil : {computed.skorRisikoJatuh}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                                (Kategori penilaian risiko jatuh pasien HD)
                            </span>
                        </div>
                        <Badge
                            variant="outline"
                            className={cn(
                                'shrink-0 rounded px-1.5 py-0 text-[11px] font-medium',
                                computed.kategoriRisikoJatuh === 'Risiko Tinggi'
                                    ? 'border-red-200 bg-red-50 text-red-700'
                                    : computed.kategoriRisikoJatuh === 'Risiko Rendah'
                                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                                      : 'border-emerald-200 bg-emerald-50 text-emerald-700',
                            )}
                        >
                            {computed.kategoriRisikoJatuh}
                        </Badge>
                    </div>
                </section>
            </div>

            <DialogFooter className="shrink-0">
                <DialogClose>
                    <Button type="button" variant="outline" size="xs" className="h-7 px-3 text-xs font-medium">
                        Tutup
                    </Button>
                </DialogClose>
                <Button
                    type="button"
                    size="xs"
                    disabled={isSaving}
                    onClick={onSave}
                    className="h-7 gap-1.5 bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                >
                    <Save className="size-3.5" />
                    {isSaving ? 'Menyimpan...' : 'Simpan Pengkajian HD'}
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}