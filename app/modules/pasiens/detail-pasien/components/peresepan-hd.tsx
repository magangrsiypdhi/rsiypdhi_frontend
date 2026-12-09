import { FileText, Plus, Save, Trash2, User } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Dialog, DialogContent } from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Table, TableBody, TableCell, TableRow } from '~/components/ui/table'
import { cn } from '~/lib/utils'

export type JenisHdOpsi = 'Inisiasi' | 'Akut' | 'Rutin'
export type DialisatOpsi = 'Asetat' | 'Bikarbonat'
export type AksesVaskularOpsi = 'AV SHUNT' | 'SUBCLAVIA' | 'HD CATH' | 'JUGULARIS' | 'FEMORAL'

export type ListItemHd = {
    id: string
    uraian: string
}

export type PeresepanHdState = {
    namaPasien: string
    noRm: string
    tglLahir: string
    umur: string
    dokter: string
    tglJamMasuk: string

    hdKe: string
    noMesin: string
    tipeDialsiser: string
    lindungan: string

    jenisHd: JenisHdOpsi
    preOp: 'Ya' | 'Tidak'
    sled: 'Ya' | 'Tidak'

    bbKering: string
    bbPreHd: string
    bbPostHd: string

    transfusiDarah: 'Ya' | 'Tidak'
    jenisDarah: string
    golonganDarah: string
    jumlahKolf: string
    jumlahCc: string
    masalahTransfusi: string

    tipeHeparin: string
    indikasiFreeHeparin: string
    bilasNacl: 'Ya' | 'Tidak'
    dosisSirkulasi: string
    dosisAwal: string
    tipeMaintenance: 'Intermiten' | 'Continous'
    dosisMaintenance: string

    instruksiInput: string
    daftarInstruksi: ListItemHd[]
    sasaranInput: string
    daftarSasaran: ListItemHd[]

    dialisat: DialisatOpsi
    conductivity: string
    temperatur: string
    profiling: string
    profilingNa: string
    startingNa: string

    lamaHd: string
    qd: string
    qb: string
    ufIdeal: string
    ufGoalTipe: 'SU' | 'TMP'
    ufGoalNilai: string
    ufTercapai: string
    ktv: string
    akses: AksesVaskularOpsi

    kirimKeCppt: boolean
}

export type PeresepanHdModalProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    initialData?: Partial<PeresepanHdState>
    onSimpan?: (data: PeresepanHdState) => void
    onCetakPengantar?: (data: PeresepanHdState) => void
}

const TEMPLATE_INSTRUKSI_DEFAULT = [
    'OBSERVASI K/V DAN VITAL SIGN',
    'MONITOR TANDA-TANDA INFEKSI',
    'BATASI INTAKE CAIRAN',
    'EDUKASI PENCAPAIAN BB KERING',
    'EDUKASI PERAWATAN AKSES VASKULER',
]

const TEMPLATE_SASARAN_DEFAULT = [
    'TEKANAN DARAH DALAM BATAS NORMAL',
    'EDEMA BERKURANG',
    'TIDAK ADA TANDA-TANDA INFEKSI',
]

const AKSES_OPTIONS: AksesVaskularOpsi[] = ['AV SHUNT', 'SUBCLAVIA', 'HD CATH', 'JUGULARIS', 'FEMORAL']

type ExclusiveCheckboxGroupProps<T extends string> = {
    name: string
    options: readonly T[]
    value: T
    onChange: (value: T) => void
    className?: string
}

function ExclusiveCheckboxGroup<T extends string>({
    name,
    options,
    value,
    onChange,
    className,
}: ExclusiveCheckboxGroupProps<T>) {
    return (
        <div className={cn('flex w-auto shrink-0 items-center gap-1.5', className)}>
            {options.map((option, index) => {
                const id = `${name}-${index}`
                return (
                    <div key={option} className="flex items-center gap-1">
                        <Checkbox
                            id={id}
                            checked={value === option}
                            onCheckedChange={(checked) => {
                                if (checked === true) {
                                    onChange(option)
                                }
                            }}
                        />
                        <Label htmlFor={id} className="cursor-pointer text-[11px]">
                            {option}
                        </Label>
                    </div>
                )
            })}
        </div>
    )
}

export function PeresepanHdModal({
    open,
    onOpenChange,
    initialData,
    onSimpan,
    onCetakPengantar,
}: PeresepanHdModalProps) {
    const [form, setForm] = useState<PeresepanHdState>({
        namaPasien: initialData?.namaPasien ?? 'SRI MARSANTI, NY',
        noRm: initialData?.noRm ?? '185193',
        tglLahir: initialData?.tglLahir ?? '08 November 1965',
        umur: initialData?.umur ?? '61 Tahun',
        dokter: initialData?.dokter ?? 'dr. Andri Rais, Sp.PD',
        tglJamMasuk: initialData?.tglJamMasuk ?? '12/07/2026 08:56:21',

        hdKe: initialData?.hdKe ?? '694',
        noMesin: initialData?.noMesin ?? '16',
        tipeDialsiser: initialData?.tipeDialsiser ?? 'F8HPS',
        lindungan: initialData?.lindungan ?? 'Infuse NaCl 0,9%',

        jenisHd: initialData?.jenisHd ?? 'Rutin',
        preOp: initialData?.preOp ?? 'Tidak',
        sled: initialData?.sled ?? 'Tidak',

        bbKering: initialData?.bbKering ?? '58',
        bbPreHd: initialData?.bbPreHd ?? '63.3',
        bbPostHd: initialData?.bbPostHd ?? '',

        transfusiDarah: initialData?.transfusiDarah ?? 'Tidak',
        jenisDarah: initialData?.jenisDarah ?? '',
        golonganDarah: initialData?.golonganDarah ?? 'B',
        jumlahKolf: initialData?.jumlahKolf ?? '',
        jumlahCc: initialData?.jumlahCc ?? '',
        masalahTransfusi: initialData?.masalahTransfusi ?? '',

        tipeHeparin: initialData?.tipeHeparin ?? 'STANDAR',
        indikasiFreeHeparin: initialData?.indikasiFreeHeparin ?? '',
        bilasNacl: initialData?.bilasNacl ?? 'Tidak',
        dosisSirkulasi: initialData?.dosisSirkulasi ?? '0',
        dosisAwal: initialData?.dosisAwal ?? '2000',
        tipeMaintenance: initialData?.tipeMaintenance ?? 'Intermiten',
        dosisMaintenance: initialData?.dosisMaintenance ?? '600',

        instruksiInput: '',
        daftarInstruksi: initialData?.daftarInstruksi ?? [
            { id: 'ins-1', uraian: 'OBSERVASI K/V DAN VITAL SIGN' },
            { id: 'ins-2', uraian: 'MONITOR TANDA-TANDA INFEKSI' },
            { id: 'ins-3', uraian: 'BATASI INTAKE CAIRAN' },
            { id: 'ins-4', uraian: 'EDUKASI PENCAPAIAN BB KERING' },
            { id: 'ins-5', uraian: 'EDUKASI PERAWARAN AKSES VASKULER' },
        ],
        sasaranInput: '',
        daftarSasaran: initialData?.daftarSasaran ?? [
            { id: 'sas-1', uraian: 'TEKANAN DARAH DALAM BATAS NORMAL' },
            { id: 'sas-2', uraian: 'EDEMA BERKURANG' },
            { id: 'sas-3', uraian: 'TIDAK ADA TANDA-TANDA INFEKSI' },
        ],

        dialisat: initialData?.dialisat ?? 'Bikarbonat',
        conductivity: initialData?.conductivity ?? '13.5-14.5',
        temperatur: initialData?.temperatur ?? '36.5',
        profiling: initialData?.profiling ?? '0',
        profilingNa: initialData?.profilingNa ?? '',
        startingNa: initialData?.startingNa ?? '',

        lamaHd: initialData?.lamaHd ?? '5',
        qd: initialData?.qd ?? '500',
        qb: initialData?.qb ?? '200',
        ufIdeal: initialData?.ufIdeal ?? '3000',
        ufGoalTipe: initialData?.ufGoalTipe ?? 'TMP',
        ufGoalNilai: initialData?.ufGoalNilai ?? '2000',
        ufTercapai: initialData?.ufTercapai ?? '2000',
        ktv: initialData?.ktv ?? '',
        akses: initialData?.akses ?? 'AV SHUNT',

        kirimKeCppt: initialData?.kirimKeCppt ?? false,
    })

    function handleTambahInstruksi(teks?: string) {
        const nilai = (teks ?? form.instruksiInput).trim()
        if (!nilai) return
        setForm((prev) => ({
            ...prev,
            daftarInstruksi: [...prev.daftarInstruksi, { id: crypto.randomUUID(), uraian: nilai }],
            instruksiInput: teks ? prev.instruksiInput : '',
        }))
    }

    function handleTambahSasaran(teks?: string) {
        const nilai = (teks ?? form.sasaranInput).trim()
        if (!nilai) return
        setForm((prev) => ({
            ...prev,
            daftarSasaran: [...prev.daftarSasaran, { id: crypto.randomUUID(), uraian: nilai }],
            sasaranInput: teks ? prev.sasaranInput : '',
        }))
    }

    function handleSimpan() {
        onSimpan?.(form)
        onOpenChange(false)
    }

    const cardHeaderClass = 'shrink-0 border-b px-2.5 py-1'
    const cardTitleClass = 'text-xs font-semibold tracking-tight text-foreground'
    const labelClass = 'text-[11px] font-medium text-foreground'
    const inputClass =
        'h-6 rounded-md px-2 text-xs font-medium text-foreground focus-visible:border-emerald-500 focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50'
    const inputNumberClass = cn(inputClass, 'text-right tabular-nums')
    const unitClass = 'text-[11px] text-muted-foreground'
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex h-[96dvh] max-h-[96dvh] flex-col gap-2 overflow-hidden p-2.5 font-sans text-xs antialiased sm:max-w-[96vw] xl:max-w-7xl">
                {/* HEADER IDENTITAS PASIEN HD */}
                <Card className="shrink-0 gap-0 py-0 shadow-none">
                    <CardContent className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 pr-8">
                        <div className="flex min-w-0 items-center gap-2">
                            <User className="size-3.5 shrink-0 text-muted-foreground" />
                            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="text-xs font-semibold text-foreground">{form.namaPasien}</span>
                                <span className="font-mono text-[11px] font-medium text-emerald-500">
                                    RM: {form.noRm}
                                </span>
                                <span className="text-[11px] text-muted-foreground">{form.umur}</span>
                                                               <span className="text-[11px] text-muted-foreground tabular-nums">
                                Tgl Lahir: {form.tglLahir} · Masuk: {form.tglJamMasuk}
                                </span>
                                 <Badge
                                    variant="outline"
                                    className="rounded-md px-1.5 py-0 text-[11px] font-medium text-emerald-500"
                                >
                                    {form.dokter}
                                </Badge>
                            </div>
                        </div>

                        <Badge
                            variant="outline"
                            className="shrink-0 rounded-md px-2 py-0 font-mono text-[11px] font-medium text-emerald-500"
                        >
                            Mesin {form.noMesin} · {form.tipeDialsiser}
                        </Badge>
                    </CardContent>
                </Card>

                {/* GRID UTAMA 3 KOLOM */}
                <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-3">
                    {/* KOLOM 1 */}
                    <div className="flex min-h-0 flex-col justify-between gap-2">
                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className={cardHeaderClass}>
                                <CardTitle className={cardTitleClass}>Informasi Mesin &amp; Dialiser</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1.5 p-2">
                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label htmlFor="hd-ke" className={labelClass}>
                                        HD Ke
                                    </Label>
                                    <Input
                                        id="hd-ke"
                                        value={form.hdKe}
                                        onChange={(e) => setForm((prev) => ({ ...prev, hdKe: e.target.value }))}
                                        className={cn(inputClass, 'font-mono')}
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label htmlFor="no-mesin" className={labelClass}>
                                        No. Mesin
                                    </Label>
                                    <Input
                                        id="no-mesin"
                                        value={form.noMesin}
                                        onChange={(e) => setForm((prev) => ({ ...prev, noMesin: e.target.value }))}
                                        className={cn(inputClass, 'font-mono')}
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label htmlFor="tipe-dialiser" className={labelClass}>
                                        Tipe Dialsiser
                                    </Label>
                                    <Input
                                        id="tipe-dialiser"
                                        value={form.tipeDialsiser}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, tipeDialsiser: e.target.value }))
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label htmlFor="lindungan" className={labelClass}>
                                        Lindungan
                                    </Label>
                                    <Input
                                        id="lindungan"
                                        value={form.lindungan}
                                        onChange={(e) => setForm((prev) => ({ ...prev, lindungan: e.target.value }))}
                                        className={inputClass}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className={cardHeaderClass}>
                                <CardTitle className={cardTitleClass}>Instruksi Medik</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1.5 p-2">
                                <div className="flex items-center justify-between gap-1.5">
                                    <span className={labelClass}>Jenis HD</span>
                                    <ExclusiveCheckboxGroup
                                        name="jenis-hd"
                                        options={['Inisiasi', 'Akut', 'Rutin'] as const}
                                        value={form.jenisHd}
                                        onChange={(jenisHd) => setForm((prev) => ({ ...prev, jenisHd }))}
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-1.5">
                                    <span className={labelClass}>Pre OP</span>
                                    <ExclusiveCheckboxGroup
                                        name="pre-op"
                                        options={['Ya', 'Tidak'] as const}
                                        value={form.preOp}
                                        onChange={(preOp) => setForm((prev) => ({ ...prev, preOp }))}
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-1.5">
                                    <span className={labelClass}>SLED</span>
                                    <ExclusiveCheckboxGroup
                                        name="sled"
                                        options={['Ya', 'Tidak'] as const}
                                        value={form.sled}
                                        onChange={(sled) => setForm((prev) => ({ ...prev, sled }))}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className={cardHeaderClass}>
                                <CardTitle className={cardTitleClass}>Data HD Pasien</CardTitle>
                            </CardHeader>
                            <CardContent className="p-2">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-1">
                                        <Label htmlFor="bb-kering" className={labelClass}>
                                            BB Kering
                                        </Label>
                                        <div className="flex items-center gap-1">
                                            <Input
                                                id="bb-kering"
                                                value={form.bbKering}
                                                onChange={(e) =>
                                                    setForm((prev) => ({ ...prev, bbKering: e.target.value }))
                                                }
                                                className={cn(inputNumberClass, 'px-1.5')}
                                            />
                                            <span className={unitClass}>Kg</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <Label htmlFor="bb-pre" className={labelClass}>
                                            BB Pre HD
                                        </Label>
                                        <div className="flex items-center gap-1">
                                            <Input
                                                id="bb-pre"
                                                value={form.bbPreHd}
                                                onChange={(e) =>
                                                    setForm((prev) => ({ ...prev, bbPreHd: e.target.value }))
                                                }
                                                className={cn(inputNumberClass, 'px-1.5')}
                                            />
                                            <span className={unitClass}>Kg</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <Label htmlFor="bb-post" className={labelClass}>
                                            BB Post HD
                                        </Label>
                                        <div className="flex items-center gap-1">
                                            <Input
                                                id="bb-post"
                                                value={form.bbPostHd}
                                                onChange={(e) =>
                                                    setForm((prev) => ({ ...prev, bbPostHd: e.target.value }))
                                                }
                                                placeholder="0.0"
                                                className={cn(inputNumberClass, 'px-1.5')}
                                            />
                                            <span className={unitClass}>Kg</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className={cardHeaderClass}>
                                <CardTitle className={cardTitleClass}>Transfusi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1.5 p-2">
                                <div className="flex items-center justify-between gap-1.5">
                                    <span className={labelClass}>Transfusi Darah</span>
                                    <ExclusiveCheckboxGroup
                                        name="transfusi-darah"
                                        options={['Ya', 'Tidak'] as const}
                                        value={form.transfusiDarah}
                                        onChange={(transfusiDarah) =>
                                            setForm((prev) => ({ ...prev, transfusiDarah }))
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label htmlFor="jenis-darah" className={labelClass}>
                                        Jenis Darah
                                    </Label>
                                    <Input
                                        id="jenis-darah"
                                        disabled={form.transfusiDarah !== 'Ya'}
                                        value={form.jenisDarah}
                                        onChange={(e) => setForm((prev) => ({ ...prev, jenisDarah: e.target.value }))}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label htmlFor="gol-darah" className={labelClass}>
                                        Golongan Darah
                                    </Label>
                                    <Input
                                        id="gol-darah"
                                        value={form.golonganDarah}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, golonganDarah: e.target.value }))
                                        }
                                        className={cn(inputClass, 'w-14 text-center font-semibold uppercase')}
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label htmlFor="jml-kolf" className={labelClass}>
                                        Jumlah KOLF
                                    </Label>
                                    <Input
                                        id="jml-kolf"
                                        disabled={form.transfusiDarah !== 'Ya'}
                                        value={form.jumlahKolf}
                                        onChange={(e) => setForm((prev) => ({ ...prev, jumlahKolf: e.target.value }))}
                                        className={inputNumberClass}
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label htmlFor="jml-cc" className={labelClass}>
                                        Jumlah CC
                                    </Label>
                                    <Input
                                        id="jml-cc"
                                        disabled={form.transfusiDarah !== 'Ya'}
                                        value={form.jumlahCc}
                                        onChange={(e) => setForm((prev) => ({ ...prev, jumlahCc: e.target.value }))}
                                        className={inputNumberClass}
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-1.5">
                                    <Label className={labelClass}>Masalah</Label>
                                    <Select
                                        disabled={form.transfusiDarah !== 'Ya'}
                                        value={form.masalahTransfusi}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, masalahTransfusi: v ?? '' }))
                                        }
                                    >
                                        <SelectTrigger className="h-6 rounded-md px-2 text-xs font-medium">
                                            <SelectValue placeholder="Pilih masalah..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Tidak Ada" className="text-xs">
                                                Tidak Ada
                                            </SelectItem>
                                            <SelectItem value="Reaksi Alergi" className="text-xs">
                                                Reaksi Alergi
                                            </SelectItem>
                                            <SelectItem value="Demam" className="text-xs">
                                                Demam
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* KOLOM 2 */}
                    <div className="flex min-h-0 flex-col gap-2">
                        <Card className="shrink-0 gap-0 py-0 shadow-none">
                            <CardHeader className={cardHeaderClass}>
                                <CardTitle className={cardTitleClass}>Heparinisasi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1.5 p-2">
                                <div className="grid grid-cols-[115px_1fr] items-center gap-1.5">
                                    <Label className={labelClass}>Tipe Heparin</Label>
                                    <Select
                                        value={form.tipeHeparin}
                                        onValueChange={(v) => setForm((prev) => ({ ...prev, tipeHeparin: v ?? '' }))}
                                    >
                                        <SelectTrigger className="h-6 rounded-md px-2 text-xs font-medium">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="STANDAR" className="text-xs">
                                                STANDAR
                                            </SelectItem>
                                            <SelectItem value="MINIMAL" className="text-xs">
                                                MINIMAL
                                            </SelectItem>
                                            <SelectItem value="FREE HEPARIN" className="text-xs">
                                                FREE HEPARIN
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-[115px_1fr] items-center gap-1.5">
                                    <Label htmlFor="indikasi-free" className={labelClass}>
                                        Indikasi Free Heparin
                                    </Label>
                                    <Input
                                        id="indikasi-free"
                                        disabled={form.tipeHeparin !== 'FREE HEPARIN'}
                                        value={form.indikasiFreeHeparin}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, indikasiFreeHeparin: e.target.value }))
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-1.5">
                                    <span className={labelClass}>Bilas NACL</span>
                                    <ExclusiveCheckboxGroup
                                        name="bilas-nacl"
                                        options={['Ya', 'Tidak'] as const}
                                        value={form.bilasNacl}
                                        onChange={(bilasNacl) => setForm((prev) => ({ ...prev, bilasNacl }))}
                                    />
                                </div>

                                <div className="grid grid-cols-[115px_1fr] items-center gap-1.5">
                                    <Label htmlFor="dosis-sirkulasi" className={labelClass}>
                                        Dosis Sirkulasi
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="dosis-sirkulasi"
                                            value={form.dosisSirkulasi}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, dosisSirkulasi: e.target.value }))
                                            }
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-9')}>ui</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[115px_1fr] items-center gap-1.5">
                                    <Label htmlFor="dosis-awal" className={labelClass}>
                                        Dosis Awal
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="dosis-awal"
                                            value={form.dosisAwal}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, dosisAwal: e.target.value }))
                                            }
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-9')}>ui</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-1.5">
                                    <span className={labelClass}>Tipe Maintenance</span>
                                    <ExclusiveCheckboxGroup
                                        name="tipe-maintenance"
                                        options={['Intermiten', 'Continous'] as const}
                                        value={form.tipeMaintenance}
                                        onChange={(tipeMaintenance) =>
                                            setForm((prev) => ({ ...prev, tipeMaintenance }))
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-[115px_1fr] items-center gap-1.5">
                                    <Label htmlFor="dosis-maintenance" className={labelClass}>
                                        Dosis Maintenance
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="dosis-maintenance"
                                            value={form.dosisMaintenance}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, dosisMaintenance: e.target.value }))
                                            }
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-9')}>ui/jam</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="flex min-h-0 flex-1 flex-col gap-0 py-0 shadow-none">
                            <CardHeader
                                className={cn(cardHeaderClass, 'flex flex-row items-center justify-between gap-1.5')}
                            >
                                <CardTitle className={cardTitleClass}>Instruksi HD</CardTitle>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            daftarInstruksi: TEMPLATE_INSTRUKSI_DEFAULT.map((uraian, idx) => ({
                                                id: `tpl-ins-${idx}`,
                                                uraian,
                                            })),
                                        }))
                                    }
                                    className="h-5 rounded-md px-2 text-[11px] font-medium text-emerald-500 hover:bg-muted/50"
                                >
                                    Template Instruksi
                                </Button>
                            </CardHeader>
                            <CardContent className="flex min-h-0 flex-1 flex-col gap-1.5 p-2">
                                <div className="flex shrink-0 items-center gap-1.5">
                                    <Input
                                        value={form.instruksiInput}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, instruksiInput: e.target.value }))
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault()
                                                handleTambahInstruksi()
                                            }
                                        }}
                                        placeholder="Ketik instruksi HD..."
                                        className={cn(inputClass, 'flex-1')}
                                    />
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={() => handleTambahInstruksi()}
                                        className="h-6 gap-1 rounded-md bg-emerald-500 px-2 text-xs font-medium text-white hover:bg-emerald-800"
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="min-h-0 flex-1 overflow-y-auto rounded-md border">
                                    <Table>
                                        <TableBody>
                                            {form.daftarInstruksi.length > 0 ? (
                                                form.daftarInstruksi.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-2 py-1 text-[11px] leading-tight whitespace-normal text-foreground">
                                                            {item.uraian}
                                                        </TableCell>
                                                        <TableCell className="w-7 px-1 py-1 text-right">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                onClick={() =>
                                                                    setForm((prev) => ({
                                                                        ...prev,
                                                                        daftarInstruksi: prev.daftarInstruksi.filter(
                                                                            (row) => row.id !== item.id,
                                                                        ),
                                                                    }))
                                                                }
                                                                aria-label="Hapus instruksi"
                                                            >
                                                                <Trash2 className="size-3 text-muted-foreground" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow className="hover:bg-transparent">
                                                    <TableCell
                                                        colSpan={2}
                                                        className="py-3 text-center text-[11px] text-muted-foreground"
                                                    >
                                                        Belum ada instruksi HD
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="flex min-h-0 flex-1 flex-col gap-0 py-0 shadow-none">
                            <CardHeader
                                className={cn(cardHeaderClass, 'flex flex-row items-center justify-between gap-1.5')}
                            >
                                <CardTitle className={cardTitleClass}>Sasaran</CardTitle>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            daftarSasaran: TEMPLATE_SASARAN_DEFAULT.map((uraian, idx) => ({
                                                id: `tpl-sas-${idx}`,
                                                uraian,
                                            })),
                                        }))
                                    }
                                    className="h-5 rounded-md px-2 text-[11px] font-medium text-emerald-500 hover:bg-muted/50"
                                >
                                    Template Sasaran
                                </Button>
                            </CardHeader>
                            <CardContent className="flex min-h-0 flex-1 flex-col gap-1.5 p-2">
                                <div className="flex shrink-0 items-center gap-1.5">
                                    <Input
                                        value={form.sasaranInput}
                                        onChange={(e) => setForm((prev) => ({ ...prev, sasaranInput: e.target.value }))}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault()
                                                handleTambahSasaran()
                                            }
                                        }}
                                        placeholder="Ketik sasaran terapi..."
                                        className={cn(inputClass, 'flex-1')}
                                    />
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={() => handleTambahSasaran()}
                                        className="h-6 gap-1 rounded-md bg-emerald-500 px-2 text-xs font-medium text-white hover:bg-emerald-800"
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="min-h-0 flex-1 overflow-y-auto rounded-md border">
                                    <Table>
                                        <TableBody>
                                            {form.daftarSasaran.length > 0 ? (
                                                form.daftarSasaran.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-2 py-1 text-[11px] leading-tight whitespace-normal text-foreground">
                                                            {item.uraian}
                                                        </TableCell>
                                                        <TableCell className="w-7 px-1 py-1 text-right">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                onClick={() =>
                                                                    setForm((prev) => ({
                                                                        ...prev,
                                                                        daftarSasaran: prev.daftarSasaran.filter(
                                                                            (row) => row.id !== item.id,
                                                                        ),
                                                                    }))
                                                                }
                                                                aria-label="Hapus sasaran"
                                                            >
                                                                <Trash2 className="size-3 text-muted-foreground" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow className="hover:bg-transparent">
                                                    <TableCell
                                                        colSpan={2}
                                                        className="py-3 text-center text-[11px] text-muted-foreground"
                                                    >
                                                        Belum ada sasaran terapi
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* KOLOM 3: RESEP HD 1, RESEP HD 2 & AKSI */}
                    <div className="flex min-h-0 flex-col justify-between gap-2">
                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className={cardHeaderClass}>
                                <CardTitle className={cardTitleClass}>Resep HD 1</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1.5 p-2">
                                <div className="flex items-center justify-between gap-1.5">
                                    <span className={labelClass}>Dialisat</span>
                                    <ExclusiveCheckboxGroup
                                        name="dialisat"
                                        options={['Asetat', 'Bikarbonat'] as const}
                                        value={form.dialisat}
                                        onChange={(dialisat) => setForm((prev) => ({ ...prev, dialisat }))}
                                    />
                                </div>

                                <div className="grid grid-cols-[90px_1fr] items-center gap-1.5">
                                    <Label htmlFor="conductivity" className={labelClass}>
                                        Conductivity
                                    </Label>
                                    <Input
                                        id="conductivity"
                                        value={form.conductivity}
                                        onChange={(e) => setForm((prev) => ({ ...prev, conductivity: e.target.value }))}
                                        className={inputNumberClass}
                                    />
                                </div>

                                <div className="grid grid-cols-[90px_1fr] items-center gap-1.5">
                                    <Label htmlFor="temperatur" className={labelClass}>
                                        Temperatur
                                    </Label>
                                    <Input
                                        id="temperatur"
                                        value={form.temperatur}
                                        onChange={(e) => setForm((prev) => ({ ...prev, temperatur: e.target.value }))}
                                        className={inputNumberClass}
                                    />
                                </div>

                                <div className="grid grid-cols-[90px_1fr] items-center gap-1.5">
                                    <Label className={labelClass}>Profiling</Label>
                                    <Select
                                        value={form.profiling}
                                        onValueChange={(v) => setForm((prev) => ({ ...prev, profiling: v ?? '' }))}
                                    >
                                        <SelectTrigger className="h-6 rounded-md px-2 text-xs font-medium">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="0" className="text-xs">
                                                0
                                            </SelectItem>
                                            <SelectItem value="1" className="text-xs">
                                                1
                                            </SelectItem>
                                            <SelectItem value="2" className="text-xs">
                                                2
                                            </SelectItem>
                                            <SelectItem value="3" className="text-xs">
                                                3
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-[90px_1fr] items-center gap-1.5">
                                    <Label htmlFor="profiling-na" className={labelClass}>
                                        Profiling NA
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="profiling-na"
                                            value={form.profilingNa}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, profilingNa: e.target.value }))
                                            }
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-11')}>mmol/ltr</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[90px_1fr] items-center gap-1.5">
                                    <Label htmlFor="starting-na" className={labelClass}>
                                        Starting NA
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="starting-na"
                                            value={form.startingNa}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, startingNa: e.target.value }))
                                            }
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-11')}>mmol/ltr</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className={cardHeaderClass}>
                                <CardTitle className={cardTitleClass}>Resep HD 2</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-1.5 p-2">
                                <div className="grid grid-cols-[85px_1fr] items-center gap-1.5">
                                    <Label htmlFor="lama-hd" className={labelClass}>
                                        Lama HD
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="lama-hd"
                                            value={form.lamaHd}
                                            onChange={(e) => setForm((prev) => ({ ...prev, lamaHd: e.target.value }))}
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-10')}>jam</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[85px_1fr] items-center gap-1.5">
                                    <Label htmlFor="qd" className={labelClass}>
                                        Qd
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="qd"
                                            value={form.qd}
                                            onChange={(e) => setForm((prev) => ({ ...prev, qd: e.target.value }))}
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-10')}>ml/mnt</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[85px_1fr] items-center gap-1.5">
                                    <Label htmlFor="qb" className={labelClass}>
                                        Qb
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="qb"
                                            value={form.qb}
                                            onChange={(e) => setForm((prev) => ({ ...prev, qb: e.target.value }))}
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-10')}>ml/mnt</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[85px_1fr] items-center gap-1.5">
                                    <Label htmlFor="uf-ideal" className={labelClass}>
                                        UF Ideal
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="uf-ideal"
                                            value={form.ufIdeal}
                                            onChange={(e) => setForm((prev) => ({ ...prev, ufIdeal: e.target.value }))}
                                            className={inputNumberClass}
                                        />
                                        <span className={cn(unitClass, 'w-10')}>ml</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[85px_1fr] items-center gap-1.5">
                                    <Label htmlFor="uf-goal" className={labelClass}>
                                        UF Goal
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <ExclusiveCheckboxGroup
                                            name="uf-goal-type"
                                            options={['SU', 'TMP'] as const}
                                            value={form.ufGoalTipe}
                                            onChange={(ufGoalTipe) =>
                                                setForm((prev) => ({ ...prev, ufGoalTipe }))
                                            }
                                            className="gap-1"
                                        />
                                        <Input
                                            id="uf-goal"
                                            value={form.ufGoalNilai}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, ufGoalNilai: e.target.value }))
                                            }
                                            className={cn(inputNumberClass, 'min-w-12 flex-1 px-1.5')}
                                        />
                                        <span className={unitClass}>cc</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[85px_1fr] items-center gap-1.5">
                                    <Label htmlFor="uf-tercapai" className={labelClass}>
                                        UF Tercapai
                                    </Label>
                                    <Input
                                        id="uf-tercapai"
                                        value={form.ufTercapai}
                                        onChange={(e) => setForm((prev) => ({ ...prev, ufTercapai: e.target.value }))}
                                        className={inputNumberClass}
                                    />
                                </div>

                                <div className="grid grid-cols-[85px_1fr] items-center gap-1.5">
                                    <Label htmlFor="ktv" className={labelClass}>
                                        KT/V
                                    </Label>
                                    <Input
                                        id="ktv"
                                        value={form.ktv}
                                        onChange={(e) => setForm((prev) => ({ ...prev, ktv: e.target.value }))}
                                        className={inputNumberClass}
                                    />
                                </div>

                                <div className="space-y-1">
                                    <span className={cn(labelClass, 'block')}>Akses</span>
                                    <div className="grid grid-cols-3 gap-1">
                                        {AKSES_OPTIONS.map((item) => {
                                            const active = form.akses === item
                                            return (
                                                <button
                                                    key={item}
                                                    type="button"
                                                    onClick={() => setForm((prev) => ({ ...prev, akses: item }))}
                                                    className={cn(
                                                        'cursor-pointer rounded-md border px-2 py-1 text-left text-[11px] font-medium transition-colors',
                                                        active
                                                            ? 'border-emerald-500 bg-emerald-500 font-semibold text-white'
                                                            : 'text-foreground hover:bg-muted/50',
                                                    )}
                                                >
                                                    {item}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* PANEL AKSI 2 KOLOM */}
                        <div className="grid shrink-0 grid-cols-2 gap-1.5">
                            <label
                                htmlFor="kirim-cppt"
                                className="flex h-6 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs font-medium text-foreground hover:bg-muted/50"
                            >
                                <Checkbox
                                    id="kirim-cppt"
                                    checked={form.kirimKeCppt}
                                    onCheckedChange={(v) => setForm((prev) => ({ ...prev, kirimKeCppt: v === true }))}
                                    className="cursor-pointer data-[state=checked]:border-emerald-500 data-[state=checked]:bg-emerald-500 "
                                />
                                <span>Kirim ke CPPT</span>
                            </label>

                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => onCetakPengantar?.(form)}
                                className="h-6 w-full justify-center gap-1.5 rounded-md px-2 text-xs font-medium text-emerald-500 hover:bg-muted/50"
                            >
                                <FileText className="size-3.5" />
                                Cetak Pengantar HD
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => onOpenChange(false)}
                                className="h-6 w-full justify-center rounded-md px-2 text-xs font-medium"
                            >
                                Tutup
                            </Button>

                            <Button
                                type="button"
                                size="xs"
                                onClick={handleSimpan}
                                className="h-6 w-full justify-center gap-1.5 rounded-md bg-emerald-500 px-2 text-xs font-medium text-white hover:bg-emerald-800"
                            >
                                <Save className="size-3.5" />
                                Simpan Peresepan
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}