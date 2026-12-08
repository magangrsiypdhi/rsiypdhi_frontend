import { FileText, Plus, Save, Trash2, User } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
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
            { id: 'ins-5', uraian: 'EDUKASI PERAWARAN AKSES VASKUNDER' },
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[92vh] overflow-y-auto text-xs sm:max-w-6xl">
               

                {/* HEADER IDENTITAS PASIEN HD */}
                <Card className="gap-0 py-0 shadow-none">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <User className="size-4 shrink-0 text-muted-foreground" />
                            <div className="min-w-0 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-sm font-semibold text-foreground">{form.namaPasien}</span>
                                    <span className="font-mono text-[11px] font-semibold text-emerald-700">
                                        RM: {form.noRm}
                                    </span>
                                    <span className="text-[11px] text-muted-foreground">{form.umur}</span>
                                    <Badge
                                        variant="outline"
                                        className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                                    >
                                        {form.dokter}
                                    </Badge>
                                </div>
                                <p className="text-[11px] text-muted-foreground">
                                    Tgl Lahir: {form.tglLahir} · Masuk: {form.tglJamMasuk}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Badge
                                variant="outline"
                                className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                            >
                                Mesin {form.noMesin} · {form.tipeDialsiser}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* GRID UTAMA 3 KOLOM */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                    {/* KOLOM 1: IDENTITAS HD, INSTRUKSI MEDIK, DATA HD PASIEN, TRANSFUSI */}
                    <div className="space-y-3">
                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Informasi Mesin &amp; Dialiser</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 p-3">
                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="hd-ke" className="text-xs font-medium">
                                        HD Ke
                                    </Label>
                                    <Input
                                        id="hd-ke"
                                        value={form.hdKe}
                                        onChange={(e) => setForm((prev) => ({ ...prev, hdKe: e.target.value }))}
                                        className="h-7 text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="no-mesin" className="text-xs font-medium">
                                        No. Mesin
                                    </Label>
                                    <Input
                                        id="no-mesin"
                                        value={form.noMesin}
                                        onChange={(e) => setForm((prev) => ({ ...prev, noMesin: e.target.value }))}
                                        className="h-7 text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="tipe-dialiser" className="text-xs font-medium">
                                        Tipe Dialsiser
                                    </Label>
                                    <Input
                                        id="tipe-dialiser"
                                        value={form.tipeDialsiser}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, tipeDialsiser: e.target.value }))
                                        }
                                        className="h-7 text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="lindungan" className="text-xs font-medium">
                                        Lindungan
                                    </Label>
                                    <Input
                                        id="lindungan"
                                        value={form.lindungan}
                                        onChange={(e) => setForm((prev) => ({ ...prev, lindungan: e.target.value }))}
                                        className="h-7 text-xs"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Instruksi Medik</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2.5 p-3">
                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium">Jenis HD</span>
                                    <Tabs
                                        value={form.jenisHd}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, jenisHd: v as JenisHdOpsi }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            {(['Inisiasi', 'Akut', 'Rutin'] as const).map((jenis) => (
                                                <TabsTrigger key={jenis} value={jenis}>
                                                    <span className="text-xs tracking-tight">{jenis}</span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium">Pre OP</span>
                                    <Tabs
                                        value={form.preOp}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, preOp: v as 'Ya' | 'Tidak' }))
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

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium">SLED</span>
                                    <Tabs
                                        value={form.sled}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, sled: v as 'Ya' | 'Tidak' }))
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
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Data HD Pasien</CardTitle>
                            </CardHeader>
                            <CardContent className="p-3">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-1">
                                        <Label htmlFor="bb-kering" className="text-[11px] font-medium">
                                            BB Kering
                                        </Label>
                                        <div className="flex items-center gap-1">
                                            <Input
                                                id="bb-kering"
                                                value={form.bbKering}
                                                onChange={(e) =>
                                                    setForm((prev) => ({ ...prev, bbKering: e.target.value }))
                                                }
                                                className="h-7 px-2 text-right text-xs"
                                            />
                                            <span className="text-[11px] text-muted-foreground">Kg</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <Label htmlFor="bb-pre" className="text-[11px] font-medium">
                                            BB Pre HD
                                        </Label>
                                        <div className="flex items-center gap-1">
                                            <Input
                                                id="bb-pre"
                                                value={form.bbPreHd}
                                                onChange={(e) =>
                                                    setForm((prev) => ({ ...prev, bbPreHd: e.target.value }))
                                                }
                                                className="h-7 px-2 text-right text-xs"
                                            />
                                            <span className="text-[11px] text-muted-foreground">Kg</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <Label htmlFor="bb-post" className="text-[11px] font-medium">
                                            BB Post HD
                                        </Label>
                                        <div className="flex items-center gap-1">
                                            <Input
                                                id="bb-post"
                                                value={form.bbPostHd}
                                                onChange={(e) =>
                                                    setForm((prev) => ({ ...prev, bbPostHd: e.target.value }))
                                                }
                                                placeholder="-"
                                                className="h-7 px-2 text-right text-xs"
                                            />
                                            <span className="text-[11px] text-muted-foreground">Kg</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Transfusi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium">Transfusi Darah</span>
                                    <Tabs
                                        value={form.transfusiDarah}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, transfusiDarah: v as 'Ya' | 'Tidak' }))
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

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="jenis-darah" className="text-xs font-medium">
                                        Jenis Darah
                                    </Label>
                                    <Input
                                        id="jenis-darah"
                                        disabled={form.transfusiDarah !== 'Ya'}
                                        value={form.jenisDarah}
                                        onChange={(e) => setForm((prev) => ({ ...prev, jenisDarah: e.target.value }))}
                                        className="h-7 text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="gol-darah" className="text-xs font-medium">
                                        Golongan Darah
                                    </Label>
                                    <Input
                                        id="gol-darah"
                                        value={form.golonganDarah}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, golonganDarah: e.target.value }))
                                        }
                                        className="h-7 w-16 text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="jml-kolf" className="text-xs font-medium">
                                        Jumlah KOLF
                                    </Label>
                                    <Input
                                        id="jml-kolf"
                                        disabled={form.transfusiDarah !== 'Ya'}
                                        value={form.jumlahKolf}
                                        onChange={(e) => setForm((prev) => ({ ...prev, jumlahKolf: e.target.value }))}
                                        className="h-7 text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="jml-cc" className="text-xs font-medium">
                                        Jumlah CC
                                    </Label>
                                    <Input
                                        id="jml-cc"
                                        disabled={form.transfusiDarah !== 'Ya'}
                                        value={form.jumlahCc}
                                        onChange={(e) => setForm((prev) => ({ ...prev, jumlahCc: e.target.value }))}
                                        className="h-7 text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label className="text-xs font-medium">Masalah</Label>
                                    <Select
                                        disabled={form.transfusiDarah !== 'Ya'}
                                        value={form.masalahTransfusi}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, masalahTransfusi: v ?? '' }))
                                        }
                                    >
                                        <SelectTrigger className="h-7 text-xs">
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

                    {/* KOLOM 2: HEPARINISASI, INSTRUKSI HD, SASARAN */}
                    <div className="space-y-3">
                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Heparinisasi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 p-3">
                                <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                                    <Label className="text-xs font-medium">Tipe Heparin</Label>
                                    <Select
                                        value={form.tipeHeparin}
                                        onValueChange={(v) => setForm((prev) => ({ ...prev, tipeHeparin: v ?? '' }))}
                                    >
                                        <SelectTrigger className="h-7 text-xs">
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

                                <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                                    <Label htmlFor="indikasi-free" className="text-xs font-medium">
                                        Indikasi Free Heparin
                                    </Label>
                                    <Input
                                        id="indikasi-free"
                                        disabled={form.tipeHeparin !== 'FREE HEPARIN'}
                                        value={form.indikasiFreeHeparin}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, indikasiFreeHeparin: e.target.value }))
                                        }
                                        className="h-7 text-xs"
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium">Bilas NACL</span>
                                    <Tabs
                                        value={form.bilasNacl}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, bilasNacl: v as 'Ya' | 'Tidak' }))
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

                                <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                                    <Label htmlFor="dosis-sirkulasi" className="text-xs font-medium">
                                        Dosis Sirkulasi
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="dosis-sirkulasi"
                                            value={form.dosisSirkulasi}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, dosisSirkulasi: e.target.value }))
                                            }
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-10 text-[11px] text-muted-foreground">ui</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                                    <Label htmlFor="dosis-awal" className="text-xs font-medium">
                                        Dosis Awal
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="dosis-awal"
                                            value={form.dosisAwal}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, dosisAwal: e.target.value }))
                                            }
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-10 text-[11px] text-muted-foreground">ui</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium">Tipe Maintenance</span>
                                    <Tabs
                                        value={form.tipeMaintenance}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                tipeMaintenance: v as 'Intermiten' | 'Continous',
                                            }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            <TabsTrigger value="Intermiten">
                                                <span className="text-xs tracking-tight">Intermiten</span>
                                            </TabsTrigger>
                                            <TabsTrigger value="Continous">
                                                <span className="text-xs tracking-tight">Continous</span>
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="grid grid-cols-[115px_1fr] items-center gap-2">
                                    <Label htmlFor="dosis-maintenance" className="text-xs font-medium">
                                        Dosis Maintenance
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="dosis-maintenance"
                                            value={form.dosisMaintenance}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, dosisMaintenance: e.target.value }))
                                            }
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-10 text-[11px] text-muted-foreground">ui/jam</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Instruksi HD</CardTitle>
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
                                    className="h-6 px-2 text-[11px] font-medium text-emerald-700"
                                >
                                    Template Instruksi
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-2 p-3">
                                <div className="flex items-center gap-1.5">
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
                                        className="h-7 flex-1 text-xs"
                                    />
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={() => handleTambahInstruksi()}
                                        className="h-7 gap-1 bg-emerald-700 px-2.5 text-[11px] text-white hover:bg-emerald-800"
                                    >
                                        <Plus className="size-3" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="max-h-36 overflow-y-auto rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-7 px-2.5 text-xs font-semibold text-foreground">
                                                    Instruksi HD
                                                </TableHead>
                                                <TableHead className="h-7 w-7 px-1" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {form.daftarInstruksi.length > 0 ? (
                                                form.daftarInstruksi.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-2.5 py-1.5 text-[11px] whitespace-normal">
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
                                                        className="py-4 text-center text-xs text-muted-foreground"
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

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Sasaran</CardTitle>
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
                                    className="h-6 px-2 text-[11px] font-medium text-emerald-700"
                                >
                                    Template Sasaran
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-2 p-3">
                                <div className="flex items-center gap-1.5">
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
                                        className="h-7 flex-1 text-xs"
                                    />
                                    <Button
                                        type="button"
                                        size="xs"
                                        onClick={() => handleTambahSasaran()}
                                        className="h-7 gap-1 bg-emerald-700 px-2.5 text-[11px] text-white hover:bg-emerald-800"
                                    >
                                        <Plus className="size-3" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="max-h-32 overflow-y-auto rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-7 px-2.5 text-xs font-semibold text-foreground">
                                                    Sasaran
                                                </TableHead>
                                                <TableHead className="h-7 w-7 px-1" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {form.daftarSasaran.length > 0 ? (
                                                form.daftarSasaran.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-2.5 py-1.5 text-[11px] whitespace-normal">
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
                                                        className="py-4 text-center text-xs text-muted-foreground"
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

                    {/* KOLOM 3: RESEP HD 1 & RESEP HD 2 */}
                    <div className="space-y-3">
                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Resep HD 1</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium">Dialisat</span>
                                    <Tabs
                                        value={form.dialisat}
                                        onValueChange={(v) =>
                                            setForm((prev) => ({ ...prev, dialisat: v as DialisatOpsi }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            <TabsTrigger value="Asetat">
                                                <span className="text-xs tracking-tight">Asetat</span>
                                            </TabsTrigger>
                                            <TabsTrigger value="Bikarbonat">
                                                <span className="text-xs tracking-tight">Bikarbonat</span>
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="conductivity" className="text-xs font-medium">
                                        Conductivity
                                    </Label>
                                    <Input
                                        id="conductivity"
                                        value={form.conductivity}
                                        onChange={(e) => setForm((prev) => ({ ...prev, conductivity: e.target.value }))}
                                        className="h-7 text-right text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="temperatur" className="text-xs font-medium">
                                        Temperatur
                                    </Label>
                                    <Input
                                        id="temperatur"
                                        value={form.temperatur}
                                        onChange={(e) => setForm((prev) => ({ ...prev, temperatur: e.target.value }))}
                                        className="h-7 text-right text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label className="text-xs font-medium">Profiling</Label>
                                    <Select
                                        value={form.profiling}
                                        onValueChange={(v) => setForm((prev) => ({ ...prev, profiling: v ?? '' }))}
                                    >
                                        <SelectTrigger className="h-7 text-xs">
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

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="profiling-na" className="text-xs font-medium">
                                        Profiling NA
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="profiling-na"
                                            value={form.profilingNa}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, profilingNa: e.target.value }))
                                            }
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-12 text-[11px] text-muted-foreground">mmol/ltr</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                    <Label htmlFor="starting-na" className="text-xs font-medium">
                                        Starting NA
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="starting-na"
                                            value={form.startingNa}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, startingNa: e.target.value }))
                                            }
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-12 text-[11px] text-muted-foreground">mmol/ltr</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Resep HD 2</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 p-3">
                                <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                                    <Label htmlFor="lama-hd" className="text-xs font-medium">
                                        Lama HD
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="lama-hd"
                                            value={form.lamaHd}
                                            onChange={(e) => setForm((prev) => ({ ...prev, lamaHd: e.target.value }))}
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-12 text-[11px] text-muted-foreground">jam</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                                    <Label htmlFor="qd" className="text-xs font-medium">
                                        Qd
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="qd"
                                            value={form.qd}
                                            onChange={(e) => setForm((prev) => ({ ...prev, qd: e.target.value }))}
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-12 text-[11px] text-muted-foreground">ml/mnt</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                                    <Label htmlFor="qb" className="text-xs font-medium">
                                        Qb
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="qb"
                                            value={form.qb}
                                            onChange={(e) => setForm((prev) => ({ ...prev, qb: e.target.value }))}
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-12 text-[11px] text-muted-foreground">ml/mnt</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                                    <Label htmlFor="uf-ideal" className="text-xs font-medium">
                                        UF Ideal
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="uf-ideal"
                                            value={form.ufIdeal}
                                            onChange={(e) => setForm((prev) => ({ ...prev, ufIdeal: e.target.value }))}
                                            className="h-7 text-right text-xs"
                                        />
                                        <span className="w-12 text-[11px] text-muted-foreground">ml</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                                    <Label htmlFor="uf-goal" className="text-xs font-medium">
                                        UF Goal
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Tabs
                                            value={form.ufGoalTipe}
                                            onValueChange={(v) =>
                                                setForm((prev) => ({ ...prev, ufGoalTipe: v as 'SU' | 'TMP' }))
                                            }
                                            className="shrink-0"
                                        >
                                            <TabsList variant="line">
                                                <TabsTrigger value="SU">
                                                    <span className="text-[11px] tracking-tight">SU</span>
                                                </TabsTrigger>
                                                <TabsTrigger value="TMP">
                                                    <span className="text-[11px] tracking-tight">TMP</span>
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        <Input
                                            id="uf-goal"
                                            value={form.ufGoalNilai}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, ufGoalNilai: e.target.value }))
                                            }
                                            className="h-7 min-w-14 flex-1 text-right text-xs"
                                        />
                                        <span className="text-[11px] text-muted-foreground">cc</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                                    <Label htmlFor="uf-tercapai" className="text-xs font-medium">
                                        UF Tercapai
                                    </Label>
                                    <Input
                                        id="uf-tercapai"
                                        value={form.ufTercapai}
                                        onChange={(e) => setForm((prev) => ({ ...prev, ufTercapai: e.target.value }))}
                                        className="h-7 text-right text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-[95px_1fr] items-center gap-2">
                                    <Label htmlFor="ktv" className="text-xs font-medium">
                                        KT/V
                                    </Label>
                                    <Input
                                        id="ktv"
                                        value={form.ktv}
                                        onChange={(e) => setForm((prev) => ({ ...prev, ktv: e.target.value }))}
                                        className="h-7 text-right text-xs"
                                    />
                                </div>

                                <div className="space-y-1.5 pt-1">
                                    <span className="block text-xs font-medium">Akses</span>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {AKSES_OPTIONS.map((item) => {
                                            const active = form.akses === item
                                            return (
                                                <button
                                                    key={item}
                                                    type="button"
                                                    onClick={() => setForm((prev) => ({ ...prev, akses: item }))}
                                                    className={cn(
                                                        'cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors',
                                                        active
                                                            ? 'border-emerald-700 bg-emerald-700 font-semibold text-white'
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
                    </div>
                </div>

                <DialogFooter className="flex-wrap items-center justify-between gap-2 sm:justify-between">
                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="kirim-cppt"
                            checked={form.kirimKeCppt}
                            onCheckedChange={(v) => setForm((prev) => ({ ...prev, kirimKeCppt: v === true }))}
                            className="cursor-pointer"
                        />
                        <Label htmlFor="kirim-cppt" className="cursor-pointer text-xs font-medium">
                            Kirim ke CPPT
                        </Label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => onCetakPengantar?.(form)}
                            className="h-7 gap-1.5 px-3 text-xs font-medium text-emerald-700"
                        >
                            <FileText className="size-3.5" />
                            Cetak Pengantar HD
                        </Button>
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
                            Simpan Peresepan
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
