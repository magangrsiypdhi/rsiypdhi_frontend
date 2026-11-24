import { ArrowLeft, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Field, FieldContent, FieldGroup, FieldTitle } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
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

const vitalSignFields = [
    { label: 'Tensi', value: '149/50', unit: 'mmHg' },
    { label: 'Suhu', value: '38', unit: '°C' },
    { label: 'Nadi', value: '88', unit: 'x/menit' },
    { label: 'Resp', value: '18', unit: 'x/menit' },
    { label: 'KU', value: '', unit: '' },
    { label: 'BB', value: '89', unit: 'KG' },
    { label: 'TB', value: '117', unit: 'CM' },
    { label: 'LK', value: '', unit: 'CM' },
    { label: 'Kesadaran', value: '', unit: '' },
    { label: 'Saturasi', value: '', unit: '%' },
    { label: 'Nyeri', value: '', unit: '1-10' },
]

const subjektifFields = [
    { label: 'Keluhan Utama', value: 'Nyeri kepala berulang sejak 1 minggu' },
    {
        label: 'Riwayat Penyakit Sekarang',
        value: 'Nyeri kepala berdenyut, memberat saat aktivitas, mual (-), muntah (-)',
    },
    { label: 'Riwayat Penyakit Dahulu', value: 'Hipertensi (+) sejak 3 tahun, DM (-)' },
    { label: 'Riwayat Penyakit Keluarga', value: 'Hipertensi (+)' },
    { label: 'Alergi dan Informasi Lain', value: 'Riwayat alergi obat disangkal' },
]

const objektifFields = [
    { label: 'Kepala', value: 'Normocephal, nyeri tekan (-)' },
    { label: 'Leher', value: 'Kaku kuduk (-), JVP tidak meningkat' },
    { label: 'Thorax', value: 'Simetris, retraksi (-)' },
    { label: 'Cor', value: 'S1S2 reguler, bising (-)' },
    { label: 'Pulmo', value: 'Vesikuler +/+, ronki -/-, wheezing -/-' },
    { label: 'Abdomen', value: 'Supel, BU (+), NT (-), organomegali (-)' },
    { label: 'Ekstremitas', value: 'Akral hangat, CRT < 2 detik' },
    { label: 'Status Lokalis', value: '-' },
    { label: 'Status Mental', value: 'Compos mentis' },
]

const tatalaksanaFields = [
    { label: 'Preventif', value: 'Edukasi pola makan rendah garam dan olahraga teratur' },
    { label: 'Promotif', value: 'Kontrol tekanan darah rutin setiap bulan' },
    { label: 'Rehabilitatif', value: '-' },
    { label: 'Kuratif', value: 'Terapi nyeri kepala dan antihipertensi' },
    { label: 'Penunjang', value: 'Pemeriksaan laboratorium darah rutin' },
]

const riwayatResep = [
    { tanggal: '23 Nov 2026', keterangan: 'dr. Airin Angelina, Sp. S - KLINIK SYARAF' },
    { tanggal: '07 Apr 2026', keterangan: 'dr. Airin Angelina, Sp. S - TIDAK JADI PERIKSA' },
    { tanggal: '05 Mar 2026', keterangan: 'dr. Airin Angelina, Sp. S - KLINIK SYARAF' },
]

type Masalah = { masalah: string; sasaran: string }
type Diagnosis = { ps: 'P' | 'S' | 'DD'; diagnosis: string }
type Obat = { nama: string; jumlah: string; aturan: string; catatan: string }

function TambahRekamMedisPage() {
    const { rmId } = useParams()
    const navigate = useNavigate()

    const nama = namaPasien[rmId ?? ''] ?? 'Pasien Tanpa Nama'

    const [tanggal, setTanggal] = useState('2026-11-24')
    const [jam, setJam] = useState('09:40')

    const [masalah, setMasalah] = useState('')
    const [sasaran, setSasaran] = useState('')
    const [daftarMasalah, setDaftarMasalah] = useState<Masalah[]>([
        { masalah: 'pusing', sasaran: 'Gejala dan keluhan pusing membaik, dengan bagian telinga' },
    ])
    const [sasaranUtama, setSasaranUtama] = useState(
        'Gejala dan keluhan pusing membaik, dengan bagian telinga',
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

    const [prosedur, setProsedur] = useState('')
    const [daftarProsedur, setDaftarProsedur] = useState<string[]>([])

    const [tindakan, setTindakan] = useState('')
    const [daftarTindakan, setDaftarTindakan] = useState<string[]>([])
    const [peran, setPeran] = useState<'dokter' | 'perawat'>('dokter')

    const [statusPasien, setStatusPasien] = useState<'akut' | 'kronis'>('akut')
    const [menuTab, setMenuTab] = useState<'penunjang' | 'menu-lain'>('menu-lain')
    const [sendToCppt, setSendToCppt] = useState(false)
    const [catatRiwayat, setCatatRiwayat] = useState(false)

    const tambahMasalah = () => {
        if (!masalah.trim()) return
        setDaftarMasalah([...daftarMasalah, { masalah, sasaran }])
        setMasalah('')
        setSasaran('')
    }

    const tambahDiagnosa = () => {
        if (!diagnosa.trim()) return
        const ps = prioritas === 'primary' ? 'P' : prioritas === 'secondary' ? 'S' : 'DD'
        setDaftarDiagnosa([...daftarDiagnosa, { ps, diagnosis: diagnosa }])
        setDiagnosa('')
    }

    const tambahObat = () => {
        if (!namaObat.trim()) return
        setDaftarObat([
            ...daftarObat,
            { nama: namaObat, jumlah: jumlahObat, aturan: aturanObat, catatan: catatanObat },
        ])
        setNamaObat('')
        setCatatanObat('')
    }

    const tambahProsedur = () => {
        if (!prosedur.trim()) return
        setDaftarProsedur([...daftarProsedur, prosedur])
        setProsedur('')
    }

    const tambahTindakan = () => {
        if (!tindakan.trim()) return
        setDaftarTindakan([...daftarTindakan, tindakan])
        setTindakan('')
    }

    const handleSimpan = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        navigate(`/dashboard/pasien/${rmId}`)
    }

    return (
        <div className="flex flex-col gap-6 p-4">
            {/* Judul Halaman */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-semibold tracking-tight">Tambah Rekam Medis</h1>
                        <Badge variant="secondary">Rawat Jalan</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        No. RM {rmId} · {nama}
                    </p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/dashboard/pasien/${rmId}`)}
                >
                    <ArrowLeft data-icon="inline-start" />
                    Kembali
                </Button>
            </div>

            <form onSubmit={handleSimpan} className="flex flex-col gap-6">
                <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                    {/* Kolom 1 */}
                    <div className="flex flex-col gap-4">
                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Keterangan Pasien</CardTitle>
                                <CardDescription>Identitas kunjungan saat ini</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 p-4">
                                <FieldGroup className="gap-3">
                                    <Field
                                        orientation="horizontal"
                                        className="*:data-[slot=field-label]:w-24"
                                    >
                                        <FieldTitle className="text-muted-foreground">No. RM</FieldTitle>
                                        <FieldContent className="items-end">
                                            <p className="text-sm font-medium">{rmId}</p>
                                        </FieldContent>
                                    </Field>
                                    <Field
                                        orientation="horizontal"
                                        className="*:data-[slot=field-label]:w-24"
                                    >
                                        <FieldTitle className="text-muted-foreground">Nama</FieldTitle>
                                        <FieldContent className="items-end">
                                            <p className="text-right text-sm font-medium">{nama}</p>
                                        </FieldContent>
                                    </Field>
                                    <Field
                                        orientation="horizontal"
                                        className="*:data-[slot=field-label]:w-24"
                                    >
                                        <FieldTitle className="text-muted-foreground">Dokter</FieldTitle>
                                        <FieldContent className="items-end">
                                            <p className="text-right text-sm font-medium">dr. Airin Angelina, Sp. S</p>
                                        </FieldContent>
                                    </Field>
                                    <Field
                                        orientation="horizontal"
                                        className="*:data-[slot=field-label]:w-24"
                                    >
                                        <FieldTitle className="text-muted-foreground">Klinik</FieldTitle>
                                        <FieldContent className="items-end">
                                            <p className="text-sm font-medium">KLINIK SYARAF</p>
                                        </FieldContent>
                                    </Field>
                                </FieldGroup>

                                <Separator />

                                <div className="grid grid-cols-2 gap-3">
                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Tanggal Input
                                        </FieldTitle>
                                        <Input
                                            type="date"
                                            value={tanggal}
                                            onChange={(event) => setTanggal(event.target.value)}
                                        />
                                    </Field>
                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Jam
                                        </FieldTitle>
                                        <Input type="time" value={jam} onChange={(event) => setJam(event.target.value)} />
                                    </Field>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Subjektif</CardTitle>
                                <CardDescription>Anamnesa dan keluhan pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                {subjektifFields.map((field) => (
                                    <Field key={field.label} className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            {field.label}
                                        </FieldTitle>
                                        <Textarea
                                            rows={2}
                                            defaultValue={field.value}
                                            className="resize-none text-sm"
                                        />
                                    </Field>
                                ))}
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Objektif</CardTitle>
                                <CardDescription>Pemeriksaan fisik</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                {objektifFields.map((field) => (
                                    <Field key={field.label} className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            {field.label}
                                        </FieldTitle>
                                        <Input defaultValue={field.value} />
                                    </Field>
                                ))}
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" size="xs">
                                        Lihat Pemeriksaan Lain
                                    </Button>
                                    <Button type="button" variant="outline" size="xs">
                                        Isi Status Mental
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Prosedur (ICD 9 CM)</CardTitle>
                                <CardDescription>Kode dan nama prosedur</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Kode / nama prosedur"
                                        value={prosedur}
                                        onChange={(event) => setProsedur(event.target.value)}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={tambahProsedur}
                                    >
                                        <Plus data-icon="inline-start" />
                                        Tambah
                                    </Button>
                                </div>
                                {daftarProsedur.length ? (
                                    <div className="divide-y rounded-md border text-sm">
                                        {daftarProsedur.map((item, index) => (
                                            <p key={`${item}-${index}`} className="px-3 py-2">
                                                {item}
                                            </p>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">Belum ada prosedur.</p>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Tindakan Dokter (Billing)</CardTitle>
                                <CardDescription>Tindakan yang dikerjakan</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                <ButtonGroup className="w-full">
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={peran === 'dokter' ? 'secondary' : 'ghost'}
                                        className="flex-1"
                                        onClick={() => setPeran('dokter')}
                                    >
                                        Dokter
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={peran === 'perawat' ? 'secondary' : 'ghost'}
                                        className="flex-1"
                                        onClick={() => setPeran('perawat')}
                                    >
                                        Perawat
                                    </Button>
                                </ButtonGroup>
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Nama tindakan"
                                        value={tindakan}
                                        onChange={(event) => setTindakan(event.target.value)}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={tambahTindakan}
                                    >
                                        <Plus data-icon="inline-start" />
                                        Tambah
                                    </Button>
                                </div>
                                {daftarTindakan.length ? (
                                    <div className="divide-y rounded-md border text-sm">
                                        {daftarTindakan.map((item, index) => (
                                            <p key={`${item}-${index}`} className="px-3 py-2">
                                                {item}
                                            </p>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">Belum ada tindakan.</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Kolom 2 */}
                    <div className="flex flex-col gap-4">
                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Vital Sign</CardTitle>
                                <CardDescription>Pemeriksaan tanda vital</CardDescription>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-3 p-4">
                                {vitalSignFields.map((field) => (
                                    <Field key={field.label} className="gap-1">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            {field.label}
                                        </FieldTitle>
                                        <div className="flex items-center gap-2">
                                            <Input defaultValue={field.value} placeholder="-" />
                                            {field.unit ? (
                                                <span className="shrink-0 text-xs text-muted-foreground">
                                                    {field.unit}
                                                </span>
                                            ) : null}
                                        </div>
                                    </Field>
                                ))}
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Permasalahan Medis</CardTitle>
                                <CardDescription>Indikasi rawat inap & sasaran</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                <Field className="gap-1.5">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Nama Masalah
                                    </FieldTitle>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Masalah medis"
                                            value={masalah}
                                            onChange={(event) => setMasalah(event.target.value)}
                                        />
                                        <Input
                                            placeholder="Sasaran"
                                            value={sasaran}
                                            onChange={(event) => setSasaran(event.target.value)}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={tambahMasalah}
                                        >
                                            Tambah
                                        </Button>
                                    </div>
                                </Field>

                                <div className="overflow-hidden rounded-md border">
                                    <Table>
                                        <TableHeader className="bg-muted/50">
                                            <TableRow>
                                                <TableHead className="h-8 px-2 text-xs">Nama Masalah</TableHead>
                                                <TableHead className="h-8 px-2 text-xs">Sasaran</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {daftarMasalah.map((item, index) => (
                                                <TableRow key={`${item.masalah}-${index}`}>
                                                    <TableCell className="px-2 py-2 text-xs">
                                                        {item.masalah}
                                                    </TableCell>
                                                    <TableCell className="px-2 py-2 text-xs whitespace-normal">
                                                        {item.sasaran}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Sasaran
                                    </FieldTitle>
                                    <Textarea
                                        rows={3}
                                        value={sasaranUtama}
                                        onChange={(event) => setSasaranUtama(event.target.value)}
                                        className="resize-none text-sm"
                                    />
                                </Field>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Diagnosis</CardTitle>
                                <CardDescription>Diagnosis dokter</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <ButtonGroup>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={kasus === 'baru' ? 'secondary' : 'ghost'}
                                            onClick={() => setKasus('baru')}
                                        >
                                            Kasus Baru
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={kasus === 'lama' ? 'secondary' : 'ghost'}
                                            onClick={() => setKasus('lama')}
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
                                        >
                                            Primary
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={prioritas === 'secondary' ? 'secondary' : 'ghost'}
                                            onClick={() => setPrioritas('secondary')}
                                        >
                                            Secondary
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={prioritas === 'dd' ? 'secondary' : 'ghost'}
                                            onClick={() => setPrioritas('dd')}
                                        >
                                            DD
                                        </Button>
                                    </ButtonGroup>
                                </div>

                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Nama diagnosis"
                                        value={diagnosa}
                                        onChange={(event) => setDiagnosa(event.target.value)}
                                    />
                                    <Button type="button" variant="outline" size="sm" onClick={tambahDiagnosa}>
                                        <Plus data-icon="inline-start" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="overflow-hidden rounded-md border">
                                    <Table>
                                        <TableHeader className="bg-muted/50">
                                            <TableRow>
                                                <TableHead className="h-8 w-14 px-2 text-xs">PS</TableHead>
                                                <TableHead className="h-8 px-2 text-xs">Diagnosis</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {daftarDiagnosa.map((item, index) => (
                                                <TableRow key={`${item.diagnosis}-${index}`}>
                                                    <TableCell className="px-2 py-2">
                                                        <Badge variant="secondary">{item.ps}</Badge>
                                                    </TableCell>
                                                    <TableCell className="px-2 py-2 text-xs whitespace-normal">
                                                        {item.diagnosis}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Resep</CardTitle>
                                <CardDescription>Obat yang diberikan</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" size="xs">
                                        Template
                                    </Button>
                                    <Button type="button" variant="outline" size="xs">
                                        Copy Resep
                                    </Button>
                                    <Button type="button" variant="outline" size="xs">
                                        Jadikan Template
                                    </Button>
                                </div>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Nama Obat dan Dosis
                                    </FieldTitle>
                                    <Input
                                        placeholder="Nama obat"
                                        value={namaObat}
                                        onChange={(event) => setNamaObat(event.target.value)}
                                    />
                                </Field>

                                <div className="grid grid-cols-2 gap-3">
                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Jumlah
                                        </FieldTitle>
                                        <Input
                                            value={jumlahObat}
                                            onChange={(event) => setJumlahObat(event.target.value)}
                                        />
                                    </Field>
                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Aturan
                                        </FieldTitle>
                                        <Input
                                            value={aturanObat}
                                            onChange={(event) => setAturanObat(event.target.value)}
                                        />
                                    </Field>
                                </div>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Catatan
                                    </FieldTitle>
                                    <Input
                                        placeholder="Catatan resep"
                                        value={catatanObat}
                                        onChange={(event) => setCatatanObat(event.target.value)}
                                    />
                                </Field>

                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" size="sm" onClick={tambahObat}>
                                        <Plus data-icon="inline-start" />
                                        Obat
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" onClick={tambahObat}>
                                        <Plus data-icon="inline-start" />
                                        Racikan
                                    </Button>
                                </div>

                                <div className="overflow-hidden rounded-md border">
                                    <Table>
                                        <TableHeader className="bg-muted/50">
                                            <TableRow>
                                                <TableHead className="h-8 px-2 text-xs">Nama</TableHead>
                                                <TableHead className="h-8 px-2 text-xs">Jumlah</TableHead>
                                                <TableHead className="h-8 px-2 text-xs">Aturan</TableHead>
                                                <TableHead className="h-8 px-2 text-xs">Catatan</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {daftarObat.map((item, index) => (
                                                <TableRow key={`${item.nama}-${index}`}>
                                                    <TableCell className="px-2 py-2 text-xs whitespace-normal">
                                                        {item.nama}
                                                    </TableCell>
                                                    <TableCell className="px-2 py-2 text-xs">{item.jumlah}</TableCell>
                                                    <TableCell className="px-2 py-2 text-xs">{item.aturan}</TableCell>
                                                    <TableCell className="px-2 py-2 text-xs whitespace-normal">
                                                        {item.catatan || '-'}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Kolom 3 */}
                    <div className="flex flex-col gap-4">
                        <Card className="gap-0 bg-primary/5 py-0 ring-destructive/40">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm text-destructive">Catatan Penting</CardTitle>
                                <CardDescription>Informasi penting untuk pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="p-4">
                                <Textarea
                                    rows={7}
                                    placeholder="Tulis catatan penting..."
                                    className="resize-none text-sm"
                                />
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Status Pasien</CardTitle>
                                <CardDescription>Klasifikasi kondisi pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="p-4">
                                <ButtonGroup className="w-full">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={statusPasien === 'akut' ? 'secondary' : 'ghost'}
                                        className="flex-1"
                                        onClick={() => setStatusPasien('akut')}
                                    >
                                        Akut
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={statusPasien === 'kronis' ? 'secondary' : 'ghost'}
                                        className="flex-1"
                                        onClick={() => setStatusPasien('kronis')}
                                    >
                                        Kronis
                                    </Button>
                                </ButtonGroup>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Tatalaksana</CardTitle>
                                <CardDescription>Rencana penanganan pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                {tatalaksanaFields.map((field) => (
                                    <Field key={field.label} className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            {field.label}
                                        </FieldTitle>
                                        <Textarea
                                            rows={2}
                                            defaultValue={field.value}
                                            className="resize-none text-sm"
                                        />
                                    </Field>
                                ))}
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Penunjang & Menu Lain</CardTitle>
                                <CardDescription>Surat keterangan, konsultasi, dan riwayat</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 p-4">
                                <ButtonGroup className="w-full">
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={menuTab === 'penunjang' ? 'secondary' : 'ghost'}
                                        className="flex-1"
                                        onClick={() => setMenuTab('penunjang')}
                                    >
                                        Penunjang
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={menuTab === 'menu-lain' ? 'secondary' : 'ghost'}
                                        className="flex-1"
                                        onClick={() => setMenuTab('menu-lain')}
                                    >
                                        Menu Lain
                                    </Button>
                                </ButtonGroup>

                                {menuTab === 'penunjang' ? (
                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Pemeriksaan Penunjang
                                        </FieldTitle>
                                        <Textarea
                                            rows={6}
                                            placeholder="Tulis pemeriksaan penunjang..."
                                            className="resize-none text-sm"
                                        />
                                    </Field>
                                ) : (
                                    <>
                                        <div className="flex flex-col gap-2">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Buat Surat Keterangan
                                            </p>
                                            <div className="grid grid-cols-2 gap-2">
                                                <Button type="button" variant="outline" size="sm">
                                                    Ket Sakit
                                                </Button>
                                                <Button type="button" variant="outline" size="sm">
                                                    Ket Sehat
                                                </Button>
                                            </div>
                                        </div>

                                        <Separator />

                                        <div className="flex flex-col gap-2">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Konsultasi
                                            </p>
                                            <div className="grid grid-cols-2 gap-2">
                                                <Button type="button" variant="outline" size="sm">
                                                    Lihat Konsul
                                                </Button>
                                                <Button type="button" variant="outline" size="sm">
                                                    Konsul Pasien
                                                </Button>
                                            </div>
                                        </div>

                                        <Separator />

                                        <div className="flex flex-col gap-2">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Histori Resep
                                            </p>
                                            <div className="overflow-hidden rounded-md border">
                                                <Table>
                                                    <TableHeader className="bg-muted/50">
                                                        <TableRow>
                                                            <TableHead className="h-8 px-2 text-xs">
                                                                Tgl Periksa
                                                            </TableHead>
                                                            <TableHead className="h-8 px-2 text-xs">
                                                                Keterangan
                                                            </TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {riwayatResep.map((item) => (
                                                            <TableRow key={item.tanggal}>
                                                                <TableCell className="px-2 py-2 text-xs whitespace-nowrap">
                                                                    {item.tanggal}
                                                                </TableCell>
                                                                <TableCell className="px-2 py-2 text-xs whitespace-normal">
                                                                    {item.keterangan}
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </div>

                                        <Field className="gap-1.5">
                                            <FieldTitle className="text-xs font-normal text-muted-foreground">
                                                Catatan Tambahan
                                            </FieldTitle>
                                            <Textarea
                                                rows={4}
                                                placeholder="Catatan tambahan..."
                                                className="resize-none text-sm"
                                            />
                                        </Field>

                                        <div className="flex flex-col gap-2">
                                            <Label className="flex items-center gap-2 text-sm font-normal">
                                                <Checkbox
                                                    checked={sendToCppt}
                                                    onCheckedChange={(checked) => setSendToCppt(checked === true)}
                                                />
                                                Send to CPPT
                                            </Label>
                                            <Label className="flex items-center gap-2 text-sm font-normal">
                                                <Checkbox
                                                    checked={catatRiwayat}
                                                    onCheckedChange={(checked) => setCatatRiwayat(checked === true)}
                                                />
                                                Catat di Riwayat Medis Penting (PRMRJ)
                                            </Label>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Aksi */}
                <Card className="gap-0 bg-primary/5 py-0">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <p className="text-sm text-muted-foreground">
                            Periksa kembali data sebelum menyimpan rekam medis.
                        </p>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => navigate(`/dashboard/pasien/${rmId}`)}
                            >
                                Tutup Form
                            </Button>
                            <Button type="submit">Simpan</Button>
                        </div>
                    </CardContent>
                </Card>
            </form>
        </div>
    )
}

export default TambahRekamMedisPage
