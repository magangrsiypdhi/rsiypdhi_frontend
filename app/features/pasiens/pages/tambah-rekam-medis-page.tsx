import { ArrowLeft, Plus, Save, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import {
    Card,
    CardAction,
    CardContent,
    CardHeader,
    CardTitle,
} from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Field, FieldContent, FieldGroup, FieldTitle } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'

const namaPasien: Record<string, string> = {
    '135157': 'Caesari Hidayatun Nurrohmah, NN',
    '135158': 'Siti Aminah',
    '135132': 'Bambang Wijaya',
    '135101': 'Rina Wulandari',
    '135160': 'Dwi Prasetyo',
    '135161': 'Nur Aisyah',
    '135165': 'Joko Susilo',
    '135166': 'Maya Sari',
}

const statusKunjunganPasien: Record<string, string> = {
    '135157': 'KONSUL',
    '135158': 'RAWAT JALAN',
    '135132': 'IGD',
}

const vitalSignCol1 = [
    { label: 'Tensi', value: '149/50', unit: 'mmHg' },
    { label: 'Suhu', value: '38', unit: 'C' },
    { label: 'Nadi', value: '', unit: 'x/menit' },
    { label: 'Resp', value: '18', unit: 'x/menit' },
]

const vitalSignCol2 = [
    { label: 'KU', value: '', unit: '' },
    { label: 'BB', value: '89', unit: 'KG' },
    { label: 'TB', value: '117', unit: 'CM' },
    { label: 'Nyeri', value: '', unit: '1-10' },
]

const vitalSignCol3 = [
    { label: 'LK', value: '', unit: 'CM' },
    { label: 'Kesadaran', value: '', unit: '' },
    { label: 'Saturasi', value: '', unit: '%' },
]

const subjektifFields = [
    { label: 'Riwayat Penyakit Sekarang', value: 'Nyeri kepala berdenyut, memberat saat aktivitas' },
    { label: 'Keluhan Utama', value: 'Nyeri kepala berulang sejak 1 minggu' },
    { label: 'Riwayat Penyakit Dahulu', value: 'Hipertensi (+) sejak 3 tahun, DM (-)' },
    { label: 'Riwayat Penyakit Keluarga', value: 'Hipertensi (+)' },
    { label: 'Alergi dan Informasi Lain', value: 'Riwayat alergi obat disangkal' },
]

const objektifFields = [
    { label: 'Kepala', value: 'CA(-/-) SI(-/-)' },
    { label: 'Leher', value: 'Lnn ttb. JVP tidak meningkat' },
    { label: 'Thorax', value: 'Simetris (+), Jejas (-)' },
    { label: 'Cor', value: 's1s2 Reg, Bising (-)' },
    { label: 'Pulmo', value: 'SDV (+/+) Rh(-/-) Whz(-/-)' },
    { label: 'Abdomen', value: 'supel (+) BU (+) N, NT (-), Hepar & splin ttb' },
    { label: 'Ekstremitas', value: 'akral hangat (+) nadi kuat (+) CRT<2' },
    { label: 'Status Lokalis', value: '-' },
]

const riwayatResep = [
    {
        tanggal: '23 Nov 2026',
        keterangan: 'dr. Airin Angelina, Sp. S - KLINIK SYARAF',
        detail: 'R/ MECOBALAMIN 500 MCG (10) 2x1\nR/ PARACETAMOL 500 MG (10) 3x1',
    },
    {
        tanggal: '07 Apr 2026',
        keterangan: 'dr. Airin Angelina, Sp. S - TIDAK JADI PERIKSA',
        detail: 'R/ BETAHISTINE 6 MG (15) 3x1',
    },
    {
        tanggal: '05 Mar 2026',
        keterangan: 'dr. Airin Angelina, Sp. S - KLINIK SYARAF',
        detail: 'R/ FLUNARIZINE 5 MG (10) 1x1',
    },
]
const arutanObatOptions = ['1x1', '1x2', '1x3', '2x1', '2x2', '2x3', '3x1', '3x2', '3x3']

const getStatusBadgeClass = (status: string) => {
    switch (status.toUpperCase().trim()) {
        case 'IGD':
            return 'border-transparent bg-red-600 text-white hover:bg-red-600'
        case 'RAWAT JALAN':
            return 'border-transparent bg-emerald-600 text-white hover:bg-emerald-600'
        case 'KONSUL':
            return 'border-transparent bg-blue-600 text-white hover:bg-blue-600'
        default:
            return 'bg-background text-foreground'
    }
}

type Masalah = { masalah: string; sasaran: string }
type Diagnosis = { ps: 'P' | 'S' | 'DD'; diagnosis: string }
type Obat = { nama: string; jumlah: string; aturan: string; catatan: string }

// Kelas utilitas agar tinggi header Card super rapat dan konsisten
const compactHeaderClass =
    'flex flex-row items-center justify-between space-y-0 border-b px-2.5 py-1 [.border-b]:pb-1'
const compactTitleClass = 'text-[11px] font-semibold leading-none tracking-tight'

function TambahRekamMedisPage() {
    const { rmId = '135157' } = useParams()
    const navigate = useNavigate()

    const nama = namaPasien[rmId] ?? 'Pasien Tanpa Nama'
    const statusKunjungan = statusKunjunganPasien[rmId] ?? 'KONSUL'

    const [tanggal, setTanggal] = useState('2026-11-24')
    const [jam, setJam] = useState('09:40')

    const [masalah, setMasalah] = useState('')
    const [sasaran, setSasaran] = useState('')
    const [daftarMasalah, setDaftarMasalah] = useState<Masalah[]>([
        { masalah: 'pusing', sasaran: 'Gejala dan keluhan pusing membaik, denging bagian telinga' },
    ])
    const [sasaranUtama, setSasaranUtama] = useState(
        'Gejala dan keluhan pusing membaik, denging bagian telinga',
    )

    const [kasus, setKasus] = useState<'baru' | 'lama'>('baru')
    const [prioritas, setPrioritas] = useState<'primary' | 'secondary' | 'dd'>('primary')
    const [diagnosa, setDiagnosa] = useState('')
    const [daftarDiagnosa, setDaftarDiagnosa] = useState<Diagnosis[]>([
        { ps: 'P', diagnosis: 'Nyeri kepala kronis' },
        { ps: 'S', diagnosis: 'Hipertensi stage 1' },
    ])

    const [namaObat, setNamaObat] = useState('')
    const [jumlahObat, setJumlahObat] = useState('1')
    const [aturanObat, setAturanObat] = useState('1x1')
    const [catatanObat, setCatatanObat] = useState('')
    const [daftarObat, setDaftarObat] = useState<Obat[]>([
        { nama: 'ALKOHOL SWAB', jumlah: '1', aturan: '1x1', catatan: '' },
        { nama: 'SPUIT 3 CC TERUMO', jumlah: '1', aturan: '1x1', catatan: '' },
        { nama: 'LIDOCAIN INJ 20mg/ml', jumlah: '1', aturan: '1x1', catatan: '' },
    ])

    const [preventif, setPreventif] = useState('Edukasi pola makan rendah garam & olahraga')
    const [promotif, setPromotif] = useState('Kontrol tekanan darah rutin setiap bulan')
    const [rehabilitatif, setRehabilitatif] = useState('-')
    const [kuratifCatatan, setKuratifCatatan] = useState('Terapi nyeri kepala dan antihipertensi')
    const [kuratifResep, setKuratifResep] = useState('')
    const [penunjangText, setPenunjangText] = useState('Pemeriksaan Penunjang:')

    useEffect(() => {
        const ringkasan = daftarObat
            .map((o) => `R/ ${o.nama}, Jumlah: ${o.jumlah} (${o.aturan})`)
            .join('\n')
        setKuratifResep(ringkasan)
    }, [daftarObat])

    const [prosedur, setProsedur] = useState('')
    const [daftarProsedur, setDaftarProsedur] = useState<string[]>([])

    const [tindakan, setTindakan] = useState('')
    const [daftarTindakan, setDaftarTindakan] = useState<string[]>([])
    const [peran, setPeran] = useState<'dokter' | 'perawat'>('dokter')

    const [statusPasien, setStatusPasien] = useState<'akut' | 'kronis'>('akut')
    const [menuTab, setMenuTab] = useState<'penunjang' | 'menu-lain'>('menu-lain')
    const [selectedHistoriIdx, setSelectedHistoriIdx] = useState(0)
    const [sendToCppt, setSendToCppt] = useState(false)
    const [catatRiwayat, setCatatRiwayat] = useState(false)

    const tambahMasalah = () => {
        if (!masalah.trim()) return
        setDaftarMasalah([...daftarMasalah, { masalah, sasaran }])
        if (sasaran.trim()) setSasaranUtama(sasaran)
        setMasalah('')
        setSasaran('')
    }
    const hapusMasalah = (indexToRemove: number) => {
        setDaftarMasalah(daftarMasalah.filter((_, index) => index !== indexToRemove))
    }

    const tambahDiagnosa = () => {
        if (!diagnosa.trim()) return
        const ps = prioritas === 'primary' ? 'P' : prioritas === 'secondary' ? 'S' : 'DD'
        setDaftarDiagnosa([...daftarDiagnosa, { ps, diagnosis: diagnosa }])
        setDiagnosa('')
    }
    const hapusDiagnosa = (indexToRemove: number) => {
        setDaftarDiagnosa(daftarDiagnosa.filter((_, index) => index !== indexToRemove))
    }

    const tambahObat = (isRacikan = false) => {
        if (!namaObat.trim()) return
        setDaftarObat([
            ...daftarObat,
            {
                nama: isRacikan ? `[RACIKAN] ${namaObat}` : namaObat,
                jumlah: jumlahObat || '1',
                aturan: aturanObat || '1x1',
                catatan: catatanObat,
            },
        ])
        setNamaObat('')
        setCatatanObat('')
    }

    const tambahProsedur = () => {
        if (!prosedur.trim()) return
        setDaftarProsedur([...daftarProsedur, prosedur])
        setProsedur('')
    }
    const hapusProsedur = (indexToRemove: number) => {
        setDaftarProsedur(daftarProsedur.filter((_, index) => index !== indexToRemove))
    }

    const tambahTindakan = () => {
        if (!tindakan.trim()) return
        setDaftarTindakan([...daftarTindakan, `[${peran.toUpperCase()}] ${tindakan}`])
        setTindakan('')
    }
    const hapusTindakan = (indexToRemove: number) => {
        setDaftarTindakan(daftarTindakan.filter((_, index) => index !== indexToRemove))
    }

    const handleSimpan = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        navigate(`/dashboard/pasien/${rmId}`)
    }

    return (
        /* Desktop (xl): terkunci 1 layar penuh (xl:h-screen xl:overflow-hidden)
           Layar kecil (< xl): bebas scroll alami (min-h-screen overflow-y-auto) */
        <div className="flex min-h-screen w-full flex-col gap-1.5 overflow-y-auto bg-background p-2 text-xs select-none xl:h-screen xl:overflow-hidden">
            {/* Header Bar Ringkas */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b pb-1">
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => navigate(`/dashboard/pasien/${rmId}`)}
                        className="h-6 px-2 text-[11px]"
                    >
                        <ArrowLeft className="mr-1 h-3 w-3" />
                        Kembali
                    </Button>
                    <h1 className="text-sm font-semibold leading-none tracking-tight">
                        Tambah Rekam Medis Pasien
                    </h1>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span>dr. Airin Angelina, Sp. S</span>
                    <span>•</span>
                    <span className="font-medium text-foreground">KLINIK SYARAF</span>
                </div>
            </div>

            {/* Grid Utama: 1 kolom di HP, 2 kolom di Tablet, 4 kolom sama rata pas 1 layar di Desktop (xl) */}
            <form
                onSubmit={handleSimpan}
                className="grid grid-cols-1 gap-1.5 md:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-4"
            >
                {/* ========================================================= */}
                {/* KOLOM 1: KETERANGAN PASIEN, SUBJEKTIF & OBJEKTIF          */}
                {/* ========================================================= */}
                <div className="flex flex-col gap-1.5 xl:min-h-0">
                    {/* Keterangan Pasien */}
                    <Card className="shrink-0 gap-0 bg-primary/5 py-0">
                        <CardHeader className={compactHeaderClass}>
                            <CardTitle className={compactTitleClass}>Keterangan Pasien</CardTitle>
                            <CardAction className="self-center flex items-center">
                                {statusKunjungan ? (
                                    <Badge
                                        variant="outline"
                                        className={`h-4 px-1.5 text-[9.5px] font-bold leading-none ${getStatusBadgeClass(statusKunjungan)}`}
                                    >
                                        {statusKunjungan}
                                    </Badge>
                                ) : null}
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1 p-2">
                            <FieldGroup className="gap-0.5">
                                <Field
                                    orientation="horizontal"
                                    className="items-center justify-between *:data-[slot=field-label]:w-14"
                                >
                                    <FieldTitle className="text-[10.5px] text-muted-foreground">
                                        No. RM
                                    </FieldTitle>
                                    <FieldContent className="items-end">
                                        <p className="font-mono text-[11px] font-bold">{rmId}</p>
                                    </FieldContent>
                                </Field>
                                <Field
                                    orientation="horizontal"
                                    className="items-center justify-between *:data-[slot=field-label]:w-14"
                                >
                                    <FieldTitle className="text-[10.5px] text-muted-foreground">
                                        Nama
                                    </FieldTitle>
                                    <FieldContent className="items-end">
                                        <p className="truncate text-right text-[11px] font-semibold uppercase">
                                            {nama}
                                        </p>
                                    </FieldContent>
                                </Field>
                            </FieldGroup>

                            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                                <Field className="gap-0.5">
                                    <FieldTitle className="text-[10px] font-normal text-muted-foreground">
                                        Tanggal Input
                                    </FieldTitle>
                                    <Input
                                        type="date"
                                        value={tanggal}
                                        onChange={(e) => setTanggal(e.target.value)}
                                        className="h-6 px-1.5 text-[11px]"
                                    />
                                </Field>
                                <Field className="gap-0.5">
                                    <FieldTitle className="text-[10px] font-normal text-muted-foreground">
                                        Jam
                                    </FieldTitle>
                                    <Input
                                        type="time"
                                        value={jam}
                                        onChange={(e) => setJam(e.target.value)}
                                        className="h-6 px-1.5 text-[11px]"
                                    />
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Anamnesa: Subjektif & Objektif */}
                    <Card className="flex flex-col gap-0 bg-primary/5 py-0 xl:min-h-0 xl:flex-1">
                        <CardHeader className={`${compactHeaderClass} shrink-0`}>
                            <CardTitle className={compactTitleClass}>
                                Anamnesa
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col justify-between gap-1.5 p-1.5 xl:min-h-0 xl:flex-1">
                            {/* Subjektif */}
                            <div className="flex flex-col justify-between rounded-md border border-border/60 bg-card/60 p-1.5 xl:min-h-0 xl:flex-[4.2]">
                                <span className="mb-0.5 text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Subjektif
                                </span>
                                <div className="flex flex-col gap-1 xl:min-h-0 xl:flex-1 xl:justify-between">
                                    {subjektifFields.map((field) => (
                                        <div
                                            key={field.label}
                                            className="grid grid-cols-[88px_1fr] items-stretch gap-1.5 xl:min-h-0 xl:flex-1"
                                        >
                                            <Label className="pt-0.5 text-[10px] leading-tight text-muted-foreground">
                                                {field.label}
                                            </Label>
                                            <Textarea
                                                rows={1}
                                                defaultValue={field.value}
                                                className="h-full min-h-[30px] resize-none px-1.5 py-1 text-[10.5px] leading-tight"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Objektif */}
                            <div className="flex flex-col justify-between rounded-md border border-border/60 bg-card/60 p-1.5 xl:min-h-0 xl:flex-[5.8]">
                                <div className="mb-0.5 flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground">
                                    <span>Obyektif :</span>
                                    <span className="font-semibold text-foreground/80">
                                        Pemeriksaan Fisik
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1 xl:min-h-0 xl:flex-1 xl:justify-between">
                                    {objektifFields.map((field) => (
                                        <div
                                            key={field.label}
                                            className="grid grid-cols-[88px_1fr] items-center gap-1.5"
                                        >
                                            <Label className="truncate text-[10px] text-muted-foreground">
                                                {field.label}
                                            </Label>
                                            <Input
                                                defaultValue={field.value}
                                                className="h-5.5 px-1.5 text-[10.5px]"
                                            />
                                        </div>
                                    ))}

                                    {/* Row 9: Pemeriksaan Lain */}
                                    <div className="grid grid-cols-[88px_1fr] items-center gap-1.5">
                                        <Label className="truncate text-[10px] text-muted-foreground">
                                            Pemeriksaan Lain
                                        </Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            className="h-5.5 px-1.5 text-[10px] font-medium justify-center"
                                        >
                                            Lihat Pemeriksaan Lain :
                                        </Button>
                                    </div>

                                    {/* Row 10: Status Mental */}
                                    <div className="grid grid-cols-[88px_1fr] items-center gap-1.5">
                                        <Label className="truncate text-[10px] text-muted-foreground">
                                            Status Mental
                                        </Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            className="h-5.5 px-1.5 text-[10px] font-medium justify-center"
                                        >
                                            Isi Status Mental :
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ========================================================= */}
                {/* KOLOM 2: VITAL SIGN, MASALAH MEDIS, DIAGNOSIS & PROSEDUR  */}
                {/* ========================================================= */}
                <div className="flex flex-col gap-1.5 xl:min-h-0">
                    {/* Vital Sign */}
                    <Card className="shrink-0 gap-0 bg-primary/5 py-0">
                        <CardHeader className={compactHeaderClass}>
                            <CardTitle className={compactTitleClass}>Vital Sign</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-[1fr_0.9fr_1.1fr] gap-x-1.5 gap-y-1 p-2">
                            {/* Kolom 1: Tensi, Suhu, Nadi, Resp */}
                            <div className="flex flex-col gap-1">
                                {vitalSignCol1.map((field) => (
                                    <div key={field.label} className="flex items-center gap-1">
                                        <span className="w-9 shrink-0 text-[10px] text-muted-foreground">
                                            {field.label} :
                                        </span>
                                        <Input
                                            defaultValue={field.value}
                                            placeholder="-"
                                            className="h-5.5 w-11 shrink-0 px-1 font-mono text-[10px] xl:w-12"
                                        />
                                        {field.unit ? (
                                            <span className="shrink-0 text-[8.5px] text-muted-foreground">
                                                {field.unit}
                                            </span>
                                        ) : null}
                                    </div>
                                ))}
                            </div>

                            {/* Kolom 2: KU, BB, TB, Nyeri */}
                            <div className="flex flex-col gap-1">
                                {vitalSignCol2.map((field) => (
                                    <div key={field.label} className="flex items-center gap-1">
                                        <span className="w-9 shrink-0 text-[10px] text-muted-foreground">
                                            {field.label} :
                                        </span>
                                        <Input
                                            defaultValue={field.value}
                                            placeholder="-"
                                            className="h-5.5 w-11 shrink-0 px-1 font-mono text-[10px] xl:w-12"
                                        />
                                        {field.unit ? (
                                            <span className="shrink-0 text-[8.5px] text-muted-foreground">
                                                {field.unit}
                                            </span>
                                        ) : null}
                                    </div>
                                ))}
                            </div>

                            {/* Kolom 3: LK, Kesadaran, Saturasi */}
                            <div className="flex flex-col gap-1">
                                {vitalSignCol3.map((field) => (
                                    <div key={field.label} className="flex items-center gap-1">
                                        <span className="w-[56px] shrink-0 text-[9.5px] tracking-tight text-muted-foreground">
                                            {field.label} :
                                        </span>
                                        <Input
                                            defaultValue={field.value}
                                            placeholder="-"
                                            className="h-5.5 w-11 shrink-0 px-1 font-mono text-[10px] xl:w-12"
                                        />
                                        {field.unit ? (
                                            <span className="shrink-0 text-[8.5px] text-muted-foreground">
                                                {field.unit}
                                            </span>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Permasalahan Medis & Sasaran */}
                    <Card className="flex flex-col gap-0 bg-primary/5 py-0 xl:min-h-0 xl:flex-1">
                        <CardHeader className={`${compactHeaderClass} shrink-0`}>
                            <CardTitle className={compactTitleClass}>
                                Permasalahan Medis & Indikasi Rawat Inap
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 p-2 xl:min-h-0 xl:flex-1">
                            <div className="flex shrink-0 gap-1">
                                <Input
                                    placeholder="Masalah medis"
                                    value={masalah}
                                    onChange={(e) => setMasalah(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                                <Input
                                    placeholder="Sasaran"
                                    value={sasaran}
                                    onChange={(e) => setSasaran(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                               
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={tambahMasalah}
                                    className="h-6 shrink-0 px-2 text-[11px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Tambah
                                </Button>
                            </div>
                            <div className="max-h-32 overflow-y-auto rounded-md border bg-background xl:max-h-none xl:min-h-0 xl:flex-1">
                                <Table>
                                    <TableHeader className="sticky top-0 bg-muted/80">
                                        <TableRow className="h-5">
                                            <TableHead className="h-5 px-2 text-[10px]">
                                                Nama Masalah
                                            </TableHead>
                                            <TableHead className="h-5 px-2 text-[10px]">
                                                Sasaran
                                            </TableHead>
                                            <TableHead className="h-5 w-7 px-1 text-center text-[10px]" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {daftarMasalah.length ? (
                                            daftarMasalah.map((item, index) => (
                                                <TableRow key={`${item.masalah}-${index}`} className="h-6">
                                                    <TableCell className="px-2 py-0.5 text-[11px] font-medium">
                                                        {item.masalah}
                                                    </TableCell>
                                                    <TableCell className="px-2 py-0.5 text-[10.5px] whitespace-normal">
                                                        {item.sasaran || '-'}
                                                    </TableCell>
                                                    <TableCell className="px-1 py-0.5 text-center">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="xs"
                                                            onClick={() => hapusMasalah(index)}
                                                            title="Hapus masalah"
                                                            className="h-5 w-5 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow className="h-6">
                                                <TableCell
                                                    colSpan={3}
                                                    className="px-2 py-1.5 text-center text-[10.5px] text-muted-foreground"
                                                >
                                                    Belum ada permasalahan medis.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="shrink-0 space-y-0.5">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] text-muted-foreground">
                                        Sasaran Utama
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className="h-5 px-1.5 text-[10px]"
                                    >
                                        Template
                                    </Button>
                                </div>
                                <Textarea
                                    rows={2}
                                    value={sasaranUtama}
                                    onChange={(e) => setSasaranUtama(e.target.value)}
                                    className="h-10 min-h-[40px] resize-none p-1.5 text-[11px] leading-tight"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Diagnosis Dokter */}
                    <Card className="flex flex-col gap-0 bg-primary/5 py-0 xl:min-h-0 xl:flex-1">
                        <CardHeader className={`${compactHeaderClass} shrink-0`}>
                            <CardTitle className={compactTitleClass}>Isi Diagnosa Dokter</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 p-2 xl:min-h-0 xl:flex-1">
                            <div className="flex shrink-0 flex-wrap items-center justify-between gap-1">
                                <ButtonGroup>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={kasus === 'baru' ? 'secondary' : 'ghost'}
                                        onClick={() => setKasus('baru')}
                                        className={`h-6 flex-1 text-[11px] ${
                                            kasus === 'baru'
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        Kasus Baru
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={kasus === 'lama' ? 'secondary' : 'ghost'}
                                        onClick={() => setKasus('lama')}
                                        className={`h-6 flex-1 text-[11px] ${
                                            kasus === 'lama'
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        Kasus Lama
                                    </Button>
                                </ButtonGroup>
                                <ButtonGroup>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={prioritas === 'primary' ? 'secondary' : 'ghost'}
                                        onClick={() => setPrioritas('primary')}
                                        className={`h-5 px-1.5 text-[10px] ${
                                            prioritas === 'primary'
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        Primary
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={prioritas === 'secondary' ? 'secondary' : 'ghost'}
                                        onClick={() => setPrioritas('secondary')}
                                        className={`h-5 px-1.5 text-[10px] ${
                                            prioritas === 'secondary'
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        Secondary
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={prioritas === 'dd' ? 'secondary' : 'ghost'}
                                        onClick={() => setPrioritas('dd')}
                                        className={`h-5 px-1.5 text-[10px] ${
                                            prioritas === 'dd'
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        DD
                                    </Button>
                                </ButtonGroup>
                            </div>

                            <div className="flex shrink-0 gap-1">
                                <Input
                                    placeholder="Kode / nama diagnosis"
                                    value={diagnosa}
                                    onChange={(e) => setDiagnosa(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={tambahDiagnosa}
                                    className="h-6 shrink-0 px-2 text-[11px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Tambah
                                </Button>
                            </div>

                            <div className="max-h-32 overflow-y-auto rounded-md border bg-background xl:max-h-none xl:min-h-0 xl:flex-1">
                                <Table>
                                    <TableHeader className="sticky top-0 bg-muted/80">
                                        <TableRow className="h-5">
                                            <TableHead className="h-5 w-12 px-2 text-[10px]">
                                                PS
                                            </TableHead>
                                            <TableHead className="h-5 px-2 text-[10px]">
                                                Diagnosis
                                            </TableHead>
                                            <TableHead className="h-5 w-7 px-1 text-center text-[10px]" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {daftarDiagnosa.length ? (
                                            daftarDiagnosa.map((item, index) => (
                                                <TableRow key={`${item.diagnosis}-${index}`} className="h-6">
                                                    <TableCell className="px-2 py-0.5">
                                                        <Badge
                                                            variant="secondary"
                                                            className="h-4 px-1.5 text-[9.5px]"
                                                        >
                                                            {item.ps}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="px-2 py-0.5 text-[11px] whitespace-normal">
                                                        {item.diagnosis}
                                                    </TableCell>
                                                    <TableCell className="px-1 py-0.5 text-center">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="xs"
                                                            onClick={() => hapusDiagnosa(index)}
                                                            title="Hapus diagnosis"
                                                            className="h-5 w-5 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow className="h-6">
                                                <TableCell
                                                    colSpan={3}
                                                    className="px-2 py-1.5 text-center text-[10.5px] text-muted-foreground"
                                                >
                                                    Belum ada diagnosis.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Prosedur ICD 9 CM */}
                    <Card className="shrink-0 gap-0 bg-primary/5 py-0">
                        <CardHeader className={compactHeaderClass}>
                            <CardTitle className={compactTitleClass}>
                                Prosedur (ICD 9 CM)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1 p-2">
                            <div className="flex gap-1">
                                <Input
                                    placeholder="Kode / nama prosedur"
                                    value={prosedur}
                                    onChange={(e) => setProsedur(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={tambahProsedur}
                                    className="h-6 shrink-0 px-2 text-[11px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Tambah
                                </Button>
                            </div>
                            <div className="max-h-12 min-h-[24px] overflow-y-auto rounded-md border bg-background px-2 py-1 text-[10.5px]">
                                {daftarProsedur.length ? (
                                    <div className="flex flex-wrap gap-1">
                                        {daftarProsedur.map((item, index) => (
                                            <Badge
                                                key={`${item}-${index}`}
                                                variant="outline"
                                                className="h-4 gap-1 pr-1 pl-1.5 text-[10px]"
                                            >
                                                <span>{item}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => hapusProsedur(index)}
                                                    title="Hapus prosedur"
                                                    className="inline-flex h-3 w-3 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                                                >
                                                    <X className="h-2.5 w-2.5" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground">Belum ada prosedur.</span>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ========================================================= */}
                {/* KOLOM 3: TULIS RESEP, TATALAKSANA & BILLING TINDAKAN      */}
                {/* ========================================================= */}
                <div className="flex flex-col gap-1.5 xl:min-h-0">
                    {/* Resep */}
                    <Card className="flex flex-col gap-0 bg-primary/5 py-0 xl:min-h-0 xl:flex-[1.2]">
                        <CardHeader className={`${compactHeaderClass} shrink-0`}>
                            <CardTitle className={compactTitleClass}>Tulis Resep</CardTitle>
                            <CardAction className="flex gap-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className="h-5 px-1.5 text-[9.5px]"
                                >
                                    Template
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className="h-5 px-1.5 text-[9.5px]"
                                >
                                    Copy Resep
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className="h-5 px-1.5 text-[9.5px]"
                                >
                                    Jadikan Template
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 p-2 xl:min-h-0 xl:flex-1">
                            <div className="grid shrink-0 grid-cols-[82px_1fr] items-center gap-1.5">
                                <Label className="text-[10px] text-muted-foreground">
                                    Nama Obat & Dosis
                                </Label>
                                <Input
                                    placeholder="Nama obat"
                                    value={namaObat}
                                    onChange={(e) => setNamaObat(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                            </div>

                            <div className="grid shrink-0 grid-cols-[82px_50px_36px_1fr] items-center gap-1.5">
                                <Label className="text-[10px] text-muted-foreground">
                                    Jumlah
                                </Label>
                                <Input
                                    value={jumlahObat}
                                    onChange={(e) => setJumlahObat(e.target.value)}
                                    className="h-6 px-1.5 font-mono text-[11px]"
                                />
                                <Label className="text-right text-[10px] text-muted-foreground">
                                    Aturan
                                </Label>
                                <Select value={aturanObat} onValueChange={setAturanObat}>
                                    <SelectTrigger className="!h-6 w-full px-2 font-mono text-[11px]">
                                        <SelectValue placeholder="Pilih aturan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {arutanObatOptions.map((opsi) => (
                                            <SelectItem
                                                key={opsi}
                                                value={opsi}
                                                className="font-mono text-[11px]"
                                            >
                                                {opsi}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid shrink-0 grid-cols-[82px_1fr_auto_auto] items-center gap-1">
                                <Label className="text-[10px] text-muted-foreground">
                                    Catatan *
                                </Label>
                                <Input
                                    placeholder="Catatan resep"
                                    value={catatanObat}
                                    onChange={(e) => setCatatanObat(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => tambahObat(false)}
                                    className="h-6 px-2 text-[10px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Obat
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => tambahObat(true)}
                                    className="h-6 px-2 text-[10px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Racikan
                                </Button>
                            </div>

                            <div className="max-h-36 overflow-y-auto rounded-md border bg-background xl:max-h-none xl:min-h-0 xl:flex-1">
                                <Table>
                                    <TableHeader className="sticky top-0 bg-muted/80">
                                        <TableRow className="h-5">
                                            <TableHead className="h-5 px-2 text-[10px]">
                                                Nama
                                            </TableHead>
                                            <TableHead className="h-5 w-11 px-1 text-center text-[10px]">
                                                Jml
                                            </TableHead>
                                            <TableHead className="h-5 w-14 px-1 text-center text-[10px]">
                                                Aturan
                                            </TableHead>
                                            <TableHead className="h-5 px-2 text-[10px]">
                                                Catatan
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {daftarObat.map((item, index) => (
                                            <TableRow key={`${item.nama}-${index}`} className="h-6">
                                                <TableCell className="px-2 py-0.5 text-[11px] font-medium whitespace-normal">
                                                    {item.nama}
                                                </TableCell>
                                                <TableCell className="px-1 py-0.5 text-center font-mono text-[11px]">
                                                    {item.jumlah}
                                                </TableCell>
                                                <TableCell className="px-1 py-0.5 text-center font-mono text-[11px]">
                                                    {item.aturan}
                                                </TableCell>
                                                <TableCell className="px-2 py-0.5 text-[10.5px] whitespace-normal">
                                                    {item.catatan || '-'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tatalaksana */}
                    <Card className="flex flex-col gap-0 bg-primary/5 py-0 xl:min-h-0 xl:flex-1">
                        <CardHeader className={`${compactHeaderClass} shrink-0`}>
                            <CardTitle className={compactTitleClass}>Tata Laksana</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col justify-between gap-1 p-2 xl:min-h-0 xl:flex-1">
                            <div className="grid grid-cols-[70px_1fr] items-center gap-1.5">
                                <Label className="text-[10px] text-muted-foreground">
                                    Preventif
                                </Label>
                                <Input
                                    value={preventif}
                                    onChange={(e) => setPreventif(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                            </div>
                            <div className="grid grid-cols-[70px_1fr] items-center gap-1.5">
                                <Label className="text-[10px] text-muted-foreground">
                                    Promotif
                                </Label>
                                <Input
                                    value={promotif}
                                    onChange={(e) => setPromotif(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                            </div>
                            <div className="grid grid-cols-[70px_1fr] items-center gap-1.5">
                                <Label className="text-[10px] text-muted-foreground">
                                    Rehabilitatif
                                </Label>
                                <Input
                                    value={rehabilitatif}
                                    onChange={(e) => setRehabilitatif(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                            </div>
                            <div className="grid grid-cols-[70px_1fr] items-center gap-1.5">
                                <Label className="text-[10px] text-muted-foreground">
                                    Kuratif
                                </Label>
                                <Input
                                    value={kuratifCatatan}
                                    onChange={(e) => setKuratifCatatan(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                            </div>
                            <div className="grid grid-cols-[70px_1fr] items-start gap-1.5">
                                <span />
                                <Textarea
                                    rows={2}
                                    value={kuratifResep}
                                    onChange={(e) => setKuratifResep(e.target.value)}
                                    className="h-10 min-h-[40px] resize-none bg-background p-1 font-mono text-[10px] leading-tight"
                                />
                            </div>
                            <div className="grid grid-cols-[70px_1fr] items-start gap-1.5">
                                <Label className="pt-1 text-[10px] text-muted-foreground">
                                    Penunjang
                                </Label>
                                <Textarea
                                    rows={1}
                                    value={penunjangText}
                                    onChange={(e) => setPenunjangText(e.target.value)}
                                    className="h-8 min-h-[32px] resize-none p-1 text-[11px] leading-tight"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tindakan Dokter (Billing) */}
                    <Card className="shrink-0 gap-0 bg-primary/5 py-0">
                        <CardHeader className={compactHeaderClass}>
                            <CardTitle className={compactTitleClass}>
                                Tindakan Dokter (Billing)
                            </CardTitle>
                            <CardAction>
                                <ButtonGroup>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={peran === 'dokter' ? 'secondary' : 'ghost'}
                                        onClick={() => setPeran('dokter')}
                                        className={`h-5 px-2 text-[9.5px] font-medium shadow-none ${
                                            peran === 'dokter'
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        Dokter
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={peran === 'perawat' ? 'secondary' : 'ghost'}
                                        onClick={() => setPeran('perawat')}
                                        className={`h-5 px-2 text-[9.5px] font-medium shadow-none ${
                                            peran === 'perawat'
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        Perawat
                                    </Button>
                                </ButtonGroup>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1 p-2">
                            <div className="flex gap-1">
                                <Input
                                    placeholder="Nama tindakan"
                                    value={tindakan}
                                    onChange={(e) => setTindakan(e.target.value)}
                                    className="h-6 px-2 text-[11px]"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={tambahTindakan}
                                    className="h-6 shrink-0 px-2 text-[11px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Tambah
                                </Button>
                            </div>
                            <div className="max-h-20 overflow-y-auto rounded-md border bg-background">
                                <Table>
                                    <TableBody>
                                        {daftarTindakan.length ? (
                                            daftarTindakan.map((item, index) => (
                                                <TableRow key={`${item}-${index}`} className="h-6">
                                                    <TableCell className="px-2 py-0.5 text-[10.5px] whitespace-normal">
                                                        {item}
                                                    </TableCell>
                                                    <TableCell className="w-7 px-1 py-0.5 text-center">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="xs"
                                                            onClick={() => hapusTindakan(index)}
                                                            title="Hapus tindakan"
                                                            className="h-5 w-5 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow className="h-6">
                                                <TableCell
                                                    colSpan={2}
                                                    className="px-2 py-1 text-[10.5px] text-muted-foreground"
                                                >
                                                    Belum ada tindakan.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ========================================================= */}
                {/* KOLOM 4: CATATAN PENTING, STATUS, MENU LAIN & SIMPAN      */}
                {/* ========================================================= */}
                <div className="flex flex-col gap-1.5 xl:min-h-0">
                    {/* Catatan Penting */}
                    <Card className="shrink-0 gap-0 overflow-hidden border-red-600 bg-red-50/60 py-0 dark:bg-red-950/20">
                        <CardHeader className={`${compactHeaderClass}`}>
                            <CardTitle className={`${compactTitleClass} text-red-700 dark:text-red-300`}>
                                Catatan Penting
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-2">
                            <Textarea
                                rows={3}
                                placeholder="Tulis catatan penting..."
                                className="h-14 min-h-[56px] resize-none p-1.5 text-[11px] leading-tight"
                            />
                        </CardContent>
                    </Card>

                    {/* Status Pasien */}
                    <Card className="shrink-0 gap-0 bg-primary/5 py-0">
                        <CardHeader className={compactHeaderClass}>
                            <CardTitle className={compactTitleClass}>Status Pasien</CardTitle>
                        </CardHeader>
                        <CardContent className="p-1.5">
                            <ButtonGroup className="w-full">
                                <Button
                                    type="button"
                                    size="xs"
                                    variant={statusPasien === 'akut' ? 'secondary' : 'ghost'}
                                    className={`h-6 flex-1 text-[11px] ${
                                        statusPasien === 'akut'
                                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                            : 'text-muted-foreground'
                                    }`}
                                    onClick={() => setStatusPasien('akut')}
                                >
                                    Akut
                                </Button>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant={statusPasien === 'kronis' ? 'secondary' : 'ghost'}
                                    className={`h-6 flex-1 text-[11px] ${
                                        statusPasien === 'kronis'
                                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200/80 hover:text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                            : 'text-muted-foreground'
                                    }`}
                                    onClick={() => setStatusPasien('kronis')}
                                >
                                    Kronis
                                </Button>
                            </ButtonGroup>
                        </CardContent>
                    </Card>

                    {/* Penunjang & Menu Lain */}
                    <Card className="flex flex-col gap-0 bg-primary/5 py-0 xl:min-h-0 xl:flex-1">
                        <CardContent className="flex flex-col gap-1.5 p-2 xl:min-h-0 xl:flex-1">
                            <ButtonGroup className="w-full shrink-0">
                                <Button
                                    type="button"
                                    size="xs"
                                    variant={menuTab === 'penunjang' ? 'secondary' : 'ghost'}
                                    className="h-6 flex-1 text-[10.5px]"
                                    onClick={() => setMenuTab('penunjang')}
                                >
                                    Penunjang
                                </Button>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant={menuTab === 'menu-lain' ? 'secondary' : 'ghost'}
                                    className="h-6 flex-1 text-[10.5px]"
                                    onClick={() => setMenuTab('menu-lain')}
                                >
                                    Menu Lain
                                </Button>
                            </ButtonGroup>

                            {menuTab === 'penunjang' ? (
                                <Textarea
                                    placeholder="Tulis pemeriksaan penunjang..."
                                    className="min-h-[120px] resize-none p-2 text-[11px] xl:min-h-0 xl:flex-1"
                                />
                            ) : (
                                <>
                                    <div className="shrink-0 space-y-1">
                                        <p className="text-[10px] font-medium text-muted-foreground">
                                            Buat Surat Keterangan
                                        </p>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="xs"
                                                className="h-6 text-[10.5px]"
                                            >
                                                Ket Sakit
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="xs"
                                                className="h-6 text-[10.5px]"
                                            >
                                                Ket Sehat
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="shrink-0 space-y-1">
                                        <p className="text-[10px] font-medium text-muted-foreground">
                                            Konsultasi
                                        </p>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="xs"
                                                className="h-6 text-[10.5px]"
                                            >
                                                Lihat Konsul
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="xs"
                                                className="h-6 text-[10.5px]"
                                            >
                                                Konsul Pasien
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1 xl:min-h-0 xl:flex-1">
                                        <p className="shrink-0 text-[10px] font-medium text-muted-foreground">
                                            Histori Resep
                                        </p>
                                        <div className="h-24 shrink-0 overflow-y-auto rounded-md border bg-background">
                                            <Table>
                                                <TableHeader className="sticky top-0 bg-muted/80">
                                                    <TableRow className="h-5">
                                                        <TableHead className="h-5 w-20 px-1.5 text-[9.5px]">
                                                            Tgl Periksa
                                                        </TableHead>
                                                        <TableHead className="h-5 px-1.5 text-[9.5px]">
                                                            Keterangan
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {riwayatResep.map((item, idx) => (
                                                        <TableRow
                                                            key={item.tanggal}
                                                            onClick={() => setSelectedHistoriIdx(idx)}
                                                            className={`h-5 cursor-pointer ${
                                                                selectedHistoriIdx === idx
                                                                    ? 'bg-muted font-medium'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <TableCell className="px-1.5 py-0.5 text-[9.5px] whitespace-nowrap">
                                                                {item.tanggal}
                                                            </TableCell>
                                                            <TableCell className="truncate px-1.5 py-0.5 text-[9.5px]">
                                                                {item.keterangan}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        {/* Preview Detail Resep Terpilih */}
                                        <div className="min-h-[44px] overflow-y-auto rounded-md border bg-background p-1.5 font-mono text-[10px] whitespace-pre-line xl:min-h-0 xl:flex-1">
                                            {riwayatResep[selectedHistoriIdx]?.detail ?? '-'}
                                        </div>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Checkbox & Tombol Aksi Simpan */}
                    <Card className="shrink-0 gap-0 bg-primary/5 py-0">
                        <CardContent className="flex flex-col gap-1.5 p-2">
                            <div className="flex flex-col gap-1">
                                <Label className="flex items-center gap-1.5 text-[10.5px] font-normal">
                                    <Checkbox
                                        checked={sendToCppt}
                                        onCheckedChange={(checked) => setSendToCppt(checked === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Send to CPPT
                                </Label>
                                <Label className="flex items-center gap-1.5 text-[10.5px] font-normal leading-tight">
                                    <Checkbox
                                        checked={catatRiwayat}
                                        onCheckedChange={(checked) =>
                                            setCatatRiwayat(checked === true)
                                        }
                                        className="h-3.5 w-3.5"
                                    />
                                    Catat di Riwayat Medis Penting (PRMRJ)
                                </Label>
                            </div>

                            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                                <Button type="submit" size="sm" className="h-8 text-xs font-bold">
                                    <Save className="mr-1 h-3.5 w-3.5" />
                                    Simpan
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => navigate(`/dashboard/pasien/${rmId}`)}
                                    className="h-8 text-xs"
                                >
                                    Tutup Form
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>
        </div>
    )
}

export default TambahRekamMedisPage