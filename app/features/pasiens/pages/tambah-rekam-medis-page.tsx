import { ArrowLeft, Plus, Save, Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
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

const vitalSignFields = [
    { label: 'Tensi', value: '149/50', unit: 'mmHg' },
    { label: 'Suhu', value: '38', unit: '°C' },
    { label: 'Nadi', value: '', unit: 'x/m' },
    { label: 'Resp', value: '18', unit: 'x/m' },
    { label: 'KU', value: '', unit: '' },
    { label: 'BB', value: '89', unit: 'kg' },
    { label: 'TB', value: '117', unit: 'cm' },
    { label: 'Nyeri', value: '', unit: '1-10' },
    { label: 'LK', value: '', unit: 'cm' },
    { label: 'Kesadaran', value: '', unit: '' },
    { label: 'Saturasi', value: '', unit: '%' },
]

const subjektifFields = [
    { label: 'Riw. Penyakit Sekarang', value: 'Nyeri kepala berdenyut, memberat saat aktivitas' },
    { label: 'Keluhan Utama', value: 'Nyeri kepala berulang sejak 1 minggu' },
    { label: 'Riw. Penyakit Dahulu', value: 'Hipertensi (+) sejak 3 tahun, DM (-)' },
    { label: 'Riw. Penyakit Keluarga', value: 'Hipertensi (+)' },
    { label: 'Alergi & Info Lain', value: 'Riwayat alergi obat disangkal' },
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

const aturanObatOptions = ['1x1', '1x2', '1x3', '2x1', '2x2', '2x3', '3x1', '3x2', '3x3']

const getStatusBadgeClass = (status: string) => {
    switch (status.toUpperCase().trim()) {
        case 'IGD':
            return 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300'
        case 'RAWAT JALAN':
            return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
        case 'KONSUL':
            return 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300'
        default:
            return 'bg-muted text-foreground'
    }
}

type Masalah = { masalah: string; sasaran: string }
type Diagnosis = { ps: 'P' | 'S' | 'DD'; diagnosis: string }
type Obat = { nama: string; jumlah: string; aturan: string; catatan: string }

const cardBaseClass = 'gap-0 border-border/70 bg-card py-0 shadow-none'
const cardHeaderClass = 'flex flex-row items-center justify-between space-y-0 border-b border-border/60 px-3 py-1.5 [.border-b]:pb-1.5'
const cardTitleClass = 'text-[11px] font-semibold tracking-tight text-foreground'
const microLabelClass = 'text-[10px] font-medium text-muted-foreground'
const cleanInputClass = 'h-6 border-border/70 bg-background px-2 text-[11px] shadow-none focus-visible:ring-1'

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
    const [sasaranUtama, setSasaranUtama] = useState('Gejala dan keluhan pusing membaik, denging bagian telinga')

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
        const ringkasan = daftarObat.map((o) => `R/ ${o.nama}, Jumlah: ${o.jumlah} (${o.aturan})`).join('\n')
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

    const hapusObat = (indexToRemove: number) => {
        setDaftarObat(daftarObat.filter((_, index) => index !== indexToRemove))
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
        <div className="flex min-h-screen w-full flex-col gap-2 overflow-y-auto bg-muted/30 p-2.5 text-xs select-none xl:h-screen xl:overflow-hidden">
            {/* Top Bar Clean */}
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-card px-3 py-1.5">
                <div className="flex items-center gap-2.5">
                    <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => navigate(`/dashboard/pasien/${rmId}`)}
                        className="h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                        Kembali
                    </Button>
                    <div className="h-3.5 w-px bg-border" />
                    <h1 className="text-[13px] font-semibold tracking-tight text-foreground">
                        Tambah Rekam Medis Pasien
                    </h1>
                </div>

                <div className="flex items-center gap-2 text-[11px]">
                    <span className="text-muted-foreground">dr. Airin Angelina, Sp. S</span>
                    <span className="text-border">•</span>
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-foreground">
                        KLINIK SYARAF
                    </span>
                </div>
            </header>

            {/* Grid Utama 4 Kolom Presisi 1 Layar */}
            <form
                onSubmit={handleSimpan}
                className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-4"
            >
                {/* ========================================================= */}
                {/* KOLOM 1: IDENTITAS PASIEN & ANAMNESA                      */}
                {/* ========================================================= */}
                <div className="flex flex-col gap-2 xl:min-h-0">
                    {/* Identitas Pasien Ringkas */}
                    <Card className={`${cardBaseClass} shrink-0`}>
                        <CardHeader className={cardHeaderClass}>
                            <div className="flex items-center gap-2">
                                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-foreground">
                                    {rmId}
                                </span>
                                <CardTitle className="truncate uppercase">{nama}</CardTitle>
                            </div>
                            <CardAction>
                                {statusKunjungan ? (
                                    <Badge
                                        variant="outline"
                                        className={`h-4.5 px-1.5 text-[9.5px] font-semibold ${getStatusBadgeClass(statusKunjungan)}`}
                                    >
                                        {statusKunjungan}
                                    </Badge>
                                ) : null}
                            </CardAction>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-2 px-3 py-2">
                            <div className="flex items-center gap-1.5">
                                <Label className={`${microLabelClass} shrink-0`}>Tgl Input</Label>
                                <Input
                                    type="date"
                                    value={tanggal}
                                    onChange={(e) => setTanggal(e.target.value)}
                                    className={cleanInputClass}
                                />
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Label className={`${microLabelClass} shrink-0`}>Jam</Label>
                                <Input
                                    type="time"
                                    value={jam}
                                    onChange={(e) => setJam(e.target.value)}
                                    className={cleanInputClass}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Anamnesa */}
                    <Card className={`${cardBaseClass} flex flex-col xl:min-h-0 xl:flex-1`}>
                        <CardHeader className={`${cardHeaderClass} shrink-0`}>
                            <CardTitle className={cardTitleClass}>Anamnesa</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col justify-between gap-2 px-3 py-2 xl:min-h-0 xl:flex-1">
                            {/* Subjektif */}
                            <div className="flex flex-col gap-1 xl:min-h-0 xl:flex-[4.2]">
                                <span className="text-[9.5px] font-bold uppercase tracking-wider text-primary/80">
                                    Subjektif
                                </span>
                                <div className="flex flex-col gap-1 xl:min-h-0 xl:flex-1 xl:justify-between">
                                    {subjektifFields.map((field) => (
                                        <div
                                            key={field.label}
                                            className="grid grid-cols-[92px_1fr] items-start gap-2 xl:min-h-0 xl:flex-1"
                                        >
                                            <Label className="pt-1 text-[10px] leading-tight text-muted-foreground">
                                                {field.label}
                                            </Label>
                                            <Textarea
                                                rows={1}
                                                defaultValue={field.value}
                                                className="h-full min-h-[28px] resize-none border-border/70 bg-muted/20 px-2 py-1 text-[10.5px] leading-tight shadow-none focus-visible:bg-background focus-visible:ring-1"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="h-px shrink-0 bg-border/60" />

                            {/* Objektif */}
                            <div className="flex flex-col gap-1 xl:min-h-0 xl:flex-[5.8]">
                                <div className="flex items-center justify-between">
                                    <span className="text-[9.5px] font-bold uppercase tracking-wider text-primary/80">
                                        Obyektif • Pemeriksaan Fisik
                                    </span>
                                </div>
                                <div className="flex flex-col gap-1 xl:min-h-0 xl:flex-1 xl:justify-between">
                                    {objektifFields.map((field) => (
                                        <div
                                            key={field.label}
                                            className="grid grid-cols-[92px_1fr] items-center gap-2"
                                        >
                                            <Label className="truncate text-[10px] text-muted-foreground">
                                                {field.label}
                                            </Label>
                                            <Input
                                                defaultValue={field.value}
                                                className="h-5.5 border-border/70 bg-muted/20 px-2 text-[10.5px] shadow-none focus-visible:bg-background focus-visible:ring-1"
                                            />
                                        </div>
                                    ))}

                                    <div className="grid grid-cols-[92px_1fr] items-center gap-2 pt-0.5">
                                        <Label className="truncate text-[10px] text-muted-foreground">
                                            Pemeriksaan
                                        </Label>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                size="xs"
                                                className="h-5.5 px-2 text-[10px] font-medium"
                                            >
                                                Pemeriksaan Lain
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                size="xs"
                                                className="h-5.5 px-2 text-[10px] font-medium"
                                            >
                                                Status Mental
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ========================================================= */}
                {/* KOLOM 2: VITAL SIGN, MASALAH MEDIS, DIAGNOSIS & PROSEDUR  */}
                {/* ========================================================= */}
                <div className="flex flex-col gap-2 xl:min-h-0">
                    {/* Vital Sign Grid 4 Kolom Rapi */}
                    <Card className={`${cardBaseClass} shrink-0`}>
                        <CardHeader className={cardHeaderClass}>
                            <CardTitle className={cardTitleClass}>Vital Sign</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-4 gap-1.5 px-3 py-2">
                            {vitalSignFields.map((field) => (
                                <div key={field.label} className="flex flex-col gap-0.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[9.5px] font-medium text-muted-foreground">
                                            {field.label}
                                        </span>
                                        {field.unit ? (
                                            <span className="text-[8.5px] text-muted-foreground/70">{field.unit}</span>
                                        ) : null}
                                    </div>
                                    <Input
                                        defaultValue={field.value}
                                        placeholder="-"
                                        className="h-5.5 border-border/70 bg-muted/20 px-1.5 font-mono text-[10.5px] shadow-none focus-visible:bg-background focus-visible:ring-1"
                                    />
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Permasalahan Medis & Sasaran */}
                    <Card className={`${cardBaseClass} flex flex-col xl:min-h-0 xl:flex-1`}>
                        <CardHeader className={`${cardHeaderClass} shrink-0`}>
                            <CardTitle className={cardTitleClass}>
                                Permasalahan Medis & Indikasi Rawat Inap
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 px-3 py-2 xl:min-h-0 xl:flex-1">
                            <div className="flex shrink-0 gap-1.5">
                                <Input
                                    placeholder="Masalah medis"
                                    value={masalah}
                                    onChange={(e) => setMasalah(e.target.value)}
                                    className={cleanInputClass}
                                />
                                <Input
                                    placeholder="Sasaran"
                                    value={sasaran}
                                    onChange={(e) => setSasaran(e.target.value)}
                                    className={cleanInputClass}
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="xs"
                                    onClick={tambahMasalah}
                                    className="h-6 shrink-0 px-2 text-[10.5px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Tambah
                                </Button>
                            </div>

                            <div className="max-h-32 overflow-y-auto rounded-md border border-border/70 xl:max-h-none xl:min-h-0 xl:flex-1">
                                <Table>
                                    <TableHeader className="sticky top-0 bg-muted/60">
                                        <TableRow className="h-5 border-border/60 hover:bg-transparent">
                                            <TableHead className="h-5 px-2 text-[9.5px] font-semibold">
                                                Nama Masalah
                                            </TableHead>
                                            <TableHead className="h-5 px-2 text-[9.5px] font-semibold">
                                                Sasaran
                                            </TableHead>
                                            <TableHead className="h-5 w-7 px-1" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {daftarMasalah.length ? (
                                            daftarMasalah.map((item, index) => (
                                                <TableRow
                                                    key={`${item.masalah}-${index}`}
                                                    className="h-6 border-border/50"
                                                >
                                                    <TableCell className="px-2 py-0.5 text-[10.5px] font-medium">
                                                        {item.masalah}
                                                    </TableCell>
                                                    <TableCell className="px-2 py-0.5 text-[10px] text-muted-foreground whitespace-normal">
                                                        {item.sasaran || '-'}
                                                    </TableCell>
                                                    <TableCell className="px-1 py-0.5 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => hapusMasalah(index)}
                                                            className="inline-flex h-4.5 w-4.5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={3}
                                                    className="py-2 text-center text-[10px] text-muted-foreground"
                                                >
                                                    Belum ada permasalahan medis
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="shrink-0 space-y-1">
                                <div className="flex items-center justify-between">
                                    <span className={microLabelClass}>Sasaran Utama</span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="xs"
                                        className="h-4.5 px-1.5 text-[9.5px] text-primary hover:text-primary"
                                    >
                                        + Template
                                    </Button>
                                </div>
                                <Textarea
                                    rows={2}
                                    value={sasaranUtama}
                                    onChange={(e) => setSasaranUtama(e.target.value)}
                                    className="h-10 min-h-[40px] resize-none border-border/70 bg-muted/20 p-1.5 text-[10.5px] leading-tight shadow-none focus-visible:bg-background focus-visible:ring-1"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Diagnosis Dokter */}
                    <Card className={`${cardBaseClass} flex flex-col xl:min-h-0 xl:flex-1`}>
                        <CardHeader className={`${cardHeaderClass} shrink-0`}>
                            <CardTitle className={cardTitleClass}>Diagnosa Dokter</CardTitle>
                            <CardAction className="flex items-center gap-1.5">
                                <div className="flex rounded-md bg-muted p-0.5">
                                    {(['baru', 'lama'] as const).map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => setKasus(item)}
                                            className={`rounded px-1.5 py-0.5 text-[9.5px] font-medium capitalize transition-colors ${
                                                kasus === item
                                                    ? 'bg-background text-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                                <div className="flex rounded-md bg-muted p-0.5">
                                    {(
                                        [
                                            { id: 'primary', label: 'Primary' },
                                            { id: 'secondary', label: 'Secondary' },
                                            { id: 'dd', label: 'DD' },
                                        ] as const
                                    ).map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setPrioritas(item.id)}
                                            className={`rounded px-1.5 py-0.5 text-[9.5px] font-medium transition-colors ${
                                                prioritas === item.id
                                                    ? 'bg-background text-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 px-3 py-2 xl:min-h-0 xl:flex-1">
                            <div className="flex shrink-0 gap-1.5">
                                <Input
                                    placeholder="Cari kode ICD-10 atau nama diagnosis..."
                                    value={diagnosa}
                                    onChange={(e) => setDiagnosa(e.target.value)}
                                    className={cleanInputClass}
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="xs"
                                    onClick={tambahDiagnosa}
                                    className="h-6 shrink-0 px-2 text-[10.5px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Tambah
                                </Button>
                            </div>

                            <div className="max-h-32 overflow-y-auto rounded-md border border-border/70 xl:max-h-none xl:min-h-0 xl:flex-1">
                                <Table>
                                    <TableHeader className="sticky top-0 bg-muted/60">
                                        <TableRow className="h-5 border-border/60 hover:bg-transparent">
                                            <TableHead className="h-5 w-11 px-2 text-[9.5px] font-semibold">
                                                Tipe
                                            </TableHead>
                                            <TableHead className="h-5 px-2 text-[9.5px] font-semibold">
                                                Diagnosis
                                            </TableHead>
                                            <TableHead className="h-5 w-7 px-1" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {daftarDiagnosa.length ? (
                                            daftarDiagnosa.map((item, index) => (
                                                <TableRow
                                                    key={`${item.diagnosis}-${index}`}
                                                    className="h-6 border-border/50"
                                                >
                                                    <TableCell className="px-2 py-0.5">
                                                        <span className="inline-flex rounded bg-muted px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-foreground">
                                                            {item.ps}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="px-2 py-0.5 text-[10.5px] whitespace-normal">
                                                        {item.diagnosis}
                                                    </TableCell>
                                                    <TableCell className="px-1 py-0.5 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => hapusDiagnosa(index)}
                                                            className="inline-flex h-4.5 w-4.5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={3}
                                                    className="py-2 text-center text-[10px] text-muted-foreground"
                                                >
                                                    Belum ada diagnosis
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Prosedur ICD 9 CM */}
                    <Card className={`${cardBaseClass} shrink-0`}>
                        <CardHeader className={cardHeaderClass}>
                            <CardTitle className={cardTitleClass}>Prosedur (ICD-9-CM)</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 px-3 py-2">
                            <div className="flex gap-1.5">
                                <Input
                                    placeholder="Kode / nama prosedur..."
                                    value={prosedur}
                                    onChange={(e) => setProsedur(e.target.value)}
                                    className={cleanInputClass}
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="xs"
                                    onClick={tambahProsedur}
                                    className="h-6 shrink-0 px-2 text-[10.5px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Tambah
                                </Button>
                            </div>
                            <div className="max-h-11 min-h-[26px] overflow-y-auto rounded-md border border-border/70 bg-muted/20 px-2 py-1 text-[10px]">
                                {daftarProsedur.length ? (
                                    <div className="flex flex-wrap gap-1">
                                        {daftarProsedur.map((item, index) => (
                                            <Badge
                                                key={`${item}-${index}`}
                                                variant="secondary"
                                                className="h-4 gap-1 bg-background pr-1 pl-1.5 text-[9.5px] font-normal"
                                            >
                                                <span>{item}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => hapusProsedur(index)}
                                                    className="inline-flex h-3 w-3 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                                                >
                                                    <X className="h-2.5 w-2.5" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground">Belum ada prosedur</span>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ========================================================= */}
                {/* KOLOM 3: TULIS RESEP, TATALAKSANA & BILLING TINDAKAN      */}
                {/* ========================================================= */}
                <div className="flex flex-col gap-2 xl:min-h-0">
                    {/* Resep */}
                    <Card className={`${cardBaseClass} flex flex-col xl:min-h-0 xl:flex-[1.2]`}>
                        <CardHeader className={`${cardHeaderClass} shrink-0`}>
                            <CardTitle className={cardTitleClass}>Resep Obat</CardTitle>
                            <CardAction className="flex gap-1">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="xs"
                                    className="h-5 px-1.5 text-[9.5px] text-muted-foreground hover:text-foreground"
                                >
                                    Template
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="xs"
                                    className="h-5 px-1.5 text-[9.5px] text-muted-foreground hover:text-foreground"
                                >
                                    Copy
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="xs"
                                    className="h-5 px-1.5 text-[9.5px] text-primary hover:text-primary"
                                >
                                    Simpan Template
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 px-3 py-2 xl:min-h-0 xl:flex-1">
                            <div className="grid shrink-0 grid-cols-[1fr_52px_74px] gap-1.5">
                                <Input
                                    placeholder="Nama obat & dosis..."
                                    value={namaObat}
                                    onChange={(e) => setNamaObat(e.target.value)}
                                    className={cleanInputClass}
                                />
                                <Input
                                    placeholder="Jml"
                                    value={jumlahObat}
                                    onChange={(e) => setJumlahObat(e.target.value)}
                                    className={`${cleanInputClass} text-center font-mono`}
                                />
                                <Select value={aturanObat} onValueChange={(value) => setAturanObat(value ?? '')}>
                                    <SelectTrigger className="!h-6 w-full border-border/70 px-2 font-mono text-[11px] shadow-none">
                                        <SelectValue placeholder="Aturan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {aturanObatOptions.map((opsi) => (
                                            <SelectItem key={opsi} value={opsi} className="font-mono text-[11px]">
                                                {opsi}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex shrink-0 gap-1.5">
                                <Input
                                    placeholder="Catatan pemakaian (opsional)..."
                                    value={catatanObat}
                                    onChange={(e) => setCatatanObat(e.target.value)}
                                    className={cleanInputClass}
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="xs"
                                    onClick={() => tambahObat(false)}
                                    className="h-6 shrink-0 px-2 text-[10px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Obat
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => tambahObat(true)}
                                    className="h-6 shrink-0 border-border/70 px-2 text-[10px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Racikan
                                </Button>
                            </div>

                            <div className="max-h-36 overflow-y-auto rounded-md border border-border/70 xl:max-h-none xl:min-h-0 xl:flex-1">
                                <Table>
                                    <TableHeader className="sticky top-0 bg-muted/60">
                                        <TableRow className="h-5 border-border/60 hover:bg-transparent">
                                            <TableHead className="h-5 px-2 text-[9.5px] font-semibold">Nama</TableHead>
                                            <TableHead className="h-5 w-10 px-1 text-center text-[9.5px] font-semibold">
                                                Jml
                                            </TableHead>
                                            <TableHead className="h-5 w-12 px-1 text-center text-[9.5px] font-semibold">
                                                Aturan
                                            </TableHead>
                                            <TableHead className="h-5 px-2 text-[9.5px] font-semibold">
                                                Catatan
                                            </TableHead>
                                            <TableHead className="h-5 w-7 px-1" />
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {daftarObat.map((item, index) => (
                                            <TableRow key={`${item.nama}-${index}`} className="h-6 border-border/50">
                                                <TableCell className="px-2 py-0.5 text-[10.5px] font-medium whitespace-normal">
                                                    {item.nama}
                                                </TableCell>
                                                <TableCell className="px-1 py-0.5 text-center font-mono text-[10.5px]">
                                                    {item.jumlah}
                                                </TableCell>
                                                <TableCell className="px-1 py-0.5 text-center font-mono text-[10.5px]">
                                                    {item.aturan}
                                                </TableCell>
                                                <TableCell className="px-2 py-0.5 text-[10px] text-muted-foreground whitespace-normal">
                                                    {item.catatan || '-'}
                                                </TableCell>
                                                <TableCell className="px-1 py-0.5 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => hapusObat(index)}
                                                        className="inline-flex h-4.5 w-4.5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                    >
                                                        <Trash2 className="h-2.5 w-2.5" />
                                                    </button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tata Laksana */}
                    <Card className={`${cardBaseClass} flex flex-col xl:min-h-0 xl:flex-1`}>
                        <CardHeader className={`${cardHeaderClass} shrink-0`}>
                            <CardTitle className={cardTitleClass}>Tata Laksana</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col justify-between gap-1.5 px-3 py-2 xl:min-h-0 xl:flex-1">
                            <div className="grid grid-cols-[68px_1fr] items-center gap-2">
                                <Label className={microLabelClass}>Preventif</Label>
                                <Input
                                    value={preventif}
                                    onChange={(e) => setPreventif(e.target.value)}
                                    className={cleanInputClass}
                                />
                            </div>
                            <div className="grid grid-cols-[68px_1fr] items-center gap-2">
                                <Label className={microLabelClass}>Promotif</Label>
                                <Input
                                    value={promotif}
                                    onChange={(e) => setPromotif(e.target.value)}
                                    className={cleanInputClass}
                                />
                            </div>
                            <div className="grid grid-cols-[68px_1fr] items-center gap-2">
                                <Label className={microLabelClass}>Rehabilitatif</Label>
                                <Input
                                    value={rehabilitatif}
                                    onChange={(e) => setRehabilitatif(e.target.value)}
                                    className={cleanInputClass}
                                />
                            </div>
                            <div className="grid grid-cols-[68px_1fr] items-center gap-2">
                                <Label className={microLabelClass}>Kuratif</Label>
                                <Input
                                    value={kuratifCatatan}
                                    onChange={(e) => setKuratifCatatan(e.target.value)}
                                    className={cleanInputClass}
                                />
                            </div>
                            <div className="grid grid-cols-[68px_1fr] items-start gap-2">
                                <span />
                                <Textarea
                                    rows={2}
                                    value={kuratifResep}
                                    onChange={(e) => setKuratifResep(e.target.value)}
                                    className="h-10 min-h-[40px] resize-none border-border/70 bg-muted/30 p-1.5 font-mono text-[10px] leading-tight text-muted-foreground shadow-none focus-visible:bg-background focus-visible:text-foreground focus-visible:ring-1"
                                />
                            </div>
                            <div className="grid grid-cols-[68px_1fr] items-start gap-2">
                                <Label className={`${microLabelClass} pt-1`}>Penunjang</Label>
                                <Textarea
                                    rows={1}
                                    value={penunjangText}
                                    onChange={(e) => setPenunjangText(e.target.value)}
                                    className="h-8 min-h-[32px] resize-none border-border/70 bg-background p-1.5 text-[10.5px] leading-tight shadow-none focus-visible:ring-1"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tindakan Dokter (Billing) */}
                    <Card className={`${cardBaseClass} shrink-0`}>
                        <CardHeader className={cardHeaderClass}>
                            <CardTitle className={cardTitleClass}>Tindakan Billing</CardTitle>
                            <CardAction>
                                <div className="flex rounded-md bg-muted p-0.5">
                                    {(['dokter', 'perawat'] as const).map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => setPeran(item)}
                                            className={`rounded px-2 py-0.5 text-[9.5px] font-medium capitalize transition-colors ${
                                                peran === item
                                                    ? 'bg-background text-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 px-3 py-2">
                            <div className="flex gap-1.5">
                                <Input
                                    placeholder="Nama tindakan..."
                                    value={tindakan}
                                    onChange={(e) => setTindakan(e.target.value)}
                                    className={cleanInputClass}
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="xs"
                                    onClick={tambahTindakan}
                                    className="h-6 shrink-0 px-2 text-[10.5px]"
                                >
                                    <Plus className="mr-0.5 h-3 w-3" />
                                    Tambah
                                </Button>
                            </div>
                            <div className="max-h-20 overflow-y-auto rounded-md border border-border/70">
                                <Table>
                                    <TableBody>
                                        {daftarTindakan.length ? (
                                            daftarTindakan.map((item, index) => (
                                                <TableRow key={`${item}-${index}`} className="h-6 border-border/50">
                                                    <TableCell className="px-2 py-0.5 text-[10.5px] whitespace-normal">
                                                        {item}
                                                    </TableCell>
                                                    <TableCell className="w-7 px-1 py-0.5 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => hapusTindakan(index)}
                                                            className="inline-flex h-4.5 w-4.5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={2}
                                                    className="px-2 py-1.5 text-center text-[10px] text-muted-foreground"
                                                >
                                                    Belum ada tindakan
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
                <div className="flex flex-col gap-2 xl:min-h-0">
                    {/* Catatan Penting */}
                    <Card className="shrink-0 gap-0 border-red-200 bg-red-50/40 py-0 shadow-none dark:border-red-900/60 dark:bg-red-950/20">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-red-200/70 px-3 py-1.5 [.border-b]:pb-1.5 dark:border-red-900/50">
                            <CardTitle className="text-[11px] font-semibold text-red-700 dark:text-red-300">
                                Catatan Penting
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="px-3 py-2">
                            <Textarea
                                rows={3}
                                placeholder="Tulis peringatan klinis atau alergi khusus..."
                                className="h-14 min-h-[56px] resize-none border-red-200/80 bg-background p-1.5 text-[10.5px] leading-tight shadow-none focus-visible:ring-1 dark:border-red-900/60"
                            />
                        </CardContent>
                    </Card>

                    {/* Status Pasien */}
                    <Card className={`${cardBaseClass} shrink-0`}>
                        <CardContent className="flex items-center justify-between px-3 py-2">
                            <span className={cardTitleClass}>Status Pasien</span>
                            <div className="flex rounded-md bg-muted p-0.5">
                                {(['akut', 'kronis'] as const).map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => setStatusPasien(item)}
                                        className={`rounded px-3 py-0.5 text-[10.5px] font-medium capitalize transition-colors ${
                                            statusPasien === item
                                                ? 'bg-background text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {item}
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Penunjang & Menu Lain */}
                    <Card className={`${cardBaseClass} flex flex-col xl:min-h-0 xl:flex-1`}>
                        <CardHeader className={`${cardHeaderClass} shrink-0`}>
                            <div className="grid w-full grid-cols-2 rounded-md bg-muted p-0.5">
                                {(
                                    [
                                        { id: 'penunjang', label: 'Penunjang' },
                                        { id: 'menu-lain', label: 'Menu Lain & Histori' },
                                    ] as const
                                ).map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setMenuTab(tab.id)}
                                        className={`rounded py-0.5 text-[10.5px] font-medium transition-colors ${
                                            menuTab === tab.id
                                                ? 'bg-background text-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2 px-3 py-2 xl:min-h-0 xl:flex-1">
                            {menuTab === 'penunjang' ? (
                                <Textarea
                                    placeholder="Tulis hasil atau permintaan pemeriksaan penunjang..."
                                    className="min-h-[120px] resize-none border-border/70 bg-muted/20 p-2 text-[11px] shadow-none focus-visible:bg-background focus-visible:ring-1 xl:min-h-0 xl:flex-1"
                                />
                            ) : (
                                <>
                                    <div className="grid shrink-0 grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <p className={microLabelClass}>Surat Keterangan</p>
                                            <div className="grid grid-cols-2 gap-1">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    className="h-6 border-border/70 px-1.5 text-[10px]"
                                                >
                                                    Sakit
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    className="h-6 border-border/70 px-1.5 text-[10px]"
                                                >
                                                    Sehat
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <p className={microLabelClass}>Konsultasi</p>
                                            <div className="grid grid-cols-2 gap-1">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    className="h-6 border-border/70 px-1.5 text-[10px]"
                                                >
                                                    Lihat
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    className="h-6 border-border/70 px-1.5 text-[10px]"
                                                >
                                                    Konsul
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5 xl:min-h-0 xl:flex-1">
                                        <p className={`${microLabelClass} shrink-0`}>Histori Resep</p>
                                        <div className="h-24 shrink-0 overflow-y-auto rounded-md border border-border/70">
                                            <Table>
                                                <TableHeader className="sticky top-0 bg-muted/60">
                                                    <TableRow className="h-5 border-border/60 hover:bg-transparent">
                                                        <TableHead className="h-5 w-20 px-2 text-[9.5px] font-semibold">
                                                            Tgl Periksa
                                                        </TableHead>
                                                        <TableHead className="h-5 px-2 text-[9.5px] font-semibold">
                                                            Keterangan
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {riwayatResep.map((item, idx) => (
                                                        <TableRow
                                                            key={item.tanggal}
                                                            onClick={() => setSelectedHistoriIdx(idx)}
                                                            className={`h-5.5 cursor-pointer border-border/50 transition-colors ${
                                                                selectedHistoriIdx === idx
                                                                    ? 'bg-primary/10 font-medium text-foreground'
                                                                    : 'text-muted-foreground hover:text-foreground'
                                                            }`}
                                                        >
                                                            <TableCell className="px-2 py-0.5 text-[9.5px] whitespace-nowrap">
                                                                {item.tanggal}
                                                            </TableCell>
                                                            <TableCell className="truncate px-2 py-0.5 text-[9.5px]">
                                                                {item.keterangan}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        <div className="min-h-[44px] overflow-y-auto rounded-md border border-border/70 bg-muted/30 p-2 font-mono text-[10px] leading-relaxed whitespace-pre-line xl:min-h-0 xl:flex-1">
                                            {riwayatResep[selectedHistoriIdx]?.detail ?? '-'}
                                        </div>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Checkbox & Tombol Aksi Simpan */}
                    <Card className={`${cardBaseClass} shrink-0`}>
                        <CardContent className="flex flex-col gap-2 px-3 py-2">
                            <div className="flex flex-col gap-1.5">
                                <Label className="flex cursor-pointer items-center gap-2 text-[10.5px] font-normal">
                                    <Checkbox
                                        checked={sendToCppt}
                                        onCheckedChange={(checked) => setSendToCppt(checked === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Send to CPPT
                                </Label>
                                <Label className="flex cursor-pointer items-center gap-2 text-[10.5px] font-normal leading-tight">
                                    <Checkbox
                                        checked={catatRiwayat}
                                        onCheckedChange={(checked) => setCatatRiwayat(checked === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Catat di Riwayat Medis Penting (PRMRJ)
                                </Label>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-0.5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => navigate(`/dashboard/pasien/${rmId}`)}
                                    className="h-8 border-border/70 text-xs"
                                >
                                    Tutup Form
                                </Button>
                                <Button type="submit" size="sm" className="h-8 text-xs font-semibold">
                                    <Save className="mr-1.5 h-3.5 w-3.5" />
                                    Simpan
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