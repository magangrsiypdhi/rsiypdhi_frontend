import { ArrowLeft, Save } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate, useParams, type ClientLoaderFunctionArgs } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Field, FieldContent, FieldTitle } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { ROLE, requireRoles } from '~/lib/guards'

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

const subjektifFields = [
    { label: 'Keluhan Utama', value: 'Gigi depan bawah goyang' },
    { label: 'Riwayat Penyakit Sekarang', value: 'Di bawah lidah terdapat benjolan kecil terasa sakit' },
    { label: 'Riwayat Penyakit Dahulu', value: 'Disangkal' },
    { label: 'Riwayat Penyakit Keluarga', value: 'Disangkal' },
    { label: 'Alergi dan Informasi Lain', value: 'Disangkal' },
]

const vitalSignFields = [
    { label: 'Tensi', value: '136/78', unit: 'mmHg' },
    { label: 'Suhu', value: '36', unit: '°C' },
    { label: 'Nadi', value: '76', unit: 'x/menit' },
    { label: 'Resp', value: '20', unit: 'x/menit' },
    { label: 'BB', value: '', unit: 'KG' },
    { label: 'TB', value: '', unit: 'CM' },
    { label: 'LK', value: '', unit: 'CM' },
    { label: 'SpO2', value: '', unit: '%' },
    { label: 'Keadaan Umum', value: 'Baik', unit: '' },
    { label: 'Kesadaran', value: 'Compos mentis', unit: '' },
]

const spiritualTambahan = [
    'Kondisi Emosional dan Psikis berat',
    'Hambatan thoharoh',
    'Hambatan Ibadah',
    'Kebutuhan konseling spiritual',
    'Fase terminal dalam waktu lama',
    'Kondisi sekaratul maut',
]

const giziQuestions = [
    'Apakah pasien terlihat kurus?',
    'Apakah pakaian anda terasa lebih longgar?',
    'Apakah akhir-akhir ini anda kehilangan berat badan secara tidak sengaja (3-6 bulan terakhir)?',
    'Apakah anda mengalami penurunan asupan makan selama 1 minggu terakhir?',
    'Apakah anda merasakan lemah, lelah, tidak bertenaga?',
    'Apakah anda menderita penyakit yang mengakibatkan adanya perubahan jumlah/jenis makanan yang anda makan?',
]

const risikoJatuhQuestions = [
    'Apakah pasien memegang pinggiran kursi/meja/benda lain sebagai penopang saat akan duduk?',
    'Cara berjalan pasien saat akan duduk di kursi. Apakah pasien tampak tidak seimbang/sempoyongan/limbung?',
]

type DiagnosisKeperawatan = { kode: string; diagnosis: string }

export async function clientLoader({ request }: ClientLoaderFunctionArgs) {
    return requireRoles(request, [ROLE.Admin, ROLE.Perawat])
}

function AssesmentAwalPage() {
    const { rmId } = useParams()
    const navigate = useNavigate()

    const nama = namaPasien[rmId ?? ''] ?? 'Pasien Tanpa Nama'

    const [risikoTinggi, setRisikoTinggi] = useState(false)
    const [metodeAnamnesa, setMetodeAnamnesa] = useState<'auto' | 'allo'>('auto')
    const [alatBantu, setAlatBantu] = useState<'tidak' | 'tongkat' | 'kursi-roda'>('tidak')
    const [cacatTubuh, setCacatTubuh] = useState<'tidak' | 'ada'>('tidak')

    const [nyeri, setNyeri] = useState<'tidak' | 'ya'>('tidak')
    const [edukasi, setEdukasi] = useState<'tidak' | 'ada'>('tidak')
    const [edukasiDetail, setEdukasiDetail] = useState('')

    const [sholat, setSholat] = useState<'berdiri' | 'duduk' | 'berbaring'>('berbaring')
    const [diagnosaSpiritual, setDiagnosaSpiritual] = useState<'standar' | 'bimbingan' | 'lainnya'>('standar')
    const [spiritualLainnya, setSpiritualLainnya] = useState('')

    const [psikologis, setPsikologis] = useState<'tenang' | 'cemas' | 'takut' | 'marah' | 'sedih'>('tenang')
    const [bunuhDiri, setBunuhDiri] = useState(false)
    const [masalahPerilaku, setMasalahPerilaku] = useState(false)

    const [tinggal, setTinggal] = useState<'sendiri' | 'keluarga' | 'lainnya'>('keluarga')
    const [tinggalLainnya, setTinggalLainnya] = useState('')
    const [ekonomi, setEkonomi] = useState<'baik' | 'cukup' | 'kurang'>('baik')

    const [kondisiKhusus, setKondisiKhusus] = useState(false)
    const [rujukAhliGizi, setRujukAhliGizi] = useState(false)

    const [kodeDiagnosa, setKodeDiagnosa] = useState('')
    const [diagnosaKeperawatan, setDiagnosaKeperawatan] = useState('')
    const [daftarDiagnosa, setDaftarDiagnosa] = useState<DiagnosisKeperawatan[]>([
        { kode: '-', diagnosis: 'Tidak terpenuhinya kondisi gigi geligi yang baik' },
    ])

    const tambahDiagnosa = () => {
        if (!diagnosaKeperawatan.trim()) return
        setDaftarDiagnosa([...daftarDiagnosa, { kode: kodeDiagnosa || '-', diagnosis: diagnosaKeperawatan }])
        setKodeDiagnosa('')
        setDiagnosaKeperawatan('')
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
                        <h1 className="text-xl font-semibold tracking-tight">Asesmen Awal Rawat Jalan</h1>
                        <Badge variant={risikoTinggi ? 'destructive' : 'secondary'}>
                            {risikoTinggi ? 'Risiko Tinggi' : 'Risiko Rendah'}
                        </Badge>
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

            {/* Banner Pasien */}
            <Card className="gap-0 overflow-hidden bg-primary/5 py-0">
                <CardHeader className="gap-3 bg-primary p-5 text-primary-foreground">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold tracking-wider">ASESMEN AWAL RAWAT JALAN</p>
                        <Badge variant="outline" className="border-primary-foreground/40 text-primary-foreground">
                            Rawat Jalan
                        </Badge>
                    </div>
                    <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <p className="text-xs opacity-70">No. RM</p>
                            <p className="font-semibold">{rmId}</p>
                        </div>
                        <div>
                            <p className="text-xs opacity-70">Nama Pasien</p>
                            <p className="font-semibold">{nama}</p>
                        </div>
                        <div>
                            <p className="text-xs opacity-70">Tgl Lahir / Umur</p>
                            <p className="font-semibold">18 October 1975 · 51 Tahun</p>
                        </div>
                        <div>
                            <p className="text-xs opacity-70">Tanggal & Jam Masuk</p>
                            <p className="font-semibold">24/11/2026 09:57:31</p>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <form onSubmit={handleSimpan} className="flex flex-col gap-6">
                <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                    {/* Kolom 1 */}
                    <div className="flex flex-col gap-4">
                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Asesmen Awal Rawat Jalan</CardTitle>
                                <CardDescription>Status awal dan rekonsiliasi obat</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-row flex-wrap items-center justify-between gap-3 p-4">
                                <Label className="flex items-center gap-2 text-sm font-normal">
                                    <Checkbox
                                        checked={risikoTinggi}
                                        onCheckedChange={(checked) => setRisikoTinggi(checked === true)}
                                    />
                                    <span className="font-medium text-destructive">Risiko Tinggi</span>
                                </Label>
                                <Button type="button" variant="outline" size="sm">
                                    Rekonsiliasi Obat
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Pengkajian Keperawatan</CardTitle>
                                <CardDescription>Anamnesa dan pemeriksaan fisik</CardDescription>
                                <CardAction>
                                    <Button type="button" variant="outline" size="xs">
                                        Subjektif Terakhir
                                    </Button>
                                </CardAction>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 p-4">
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

                                <Separator />

                                <Field className="gap-2">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Metode Anamnesa
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <ButtonGroup>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={metodeAnamnesa === 'auto' ? 'secondary' : 'ghost'}
                                                onClick={() => setMetodeAnamnesa('auto')}
                                            >
                                                Auto Anamnesa
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={metodeAnamnesa === 'allo' ? 'secondary' : 'ghost'}
                                                onClick={() => setMetodeAnamnesa('allo')}
                                            >
                                                Allo Anamnesa
                                            </Button>
                                        </ButtonGroup>
                                        {metodeAnamnesa === 'allo' ? (
                                            <Input className="flex-1" placeholder="Sebutkan sumber anamnesa" />
                                        ) : null}
                                    </div>
                                </Field>

                                <div className="rounded-lg border bg-background/70 p-4">
                                    <p className="text-sm font-semibold">Vital Sign</p>
                                    <div className="mt-3 grid grid-cols-2 gap-3">
                                        {vitalSignFields.map((field) => (
                                            <Field key={field.label} className="gap-1">
                                                <FieldTitle className="text-xs font-normal text-muted-foreground">
                                                    {field.label}
                                                </FieldTitle>
                                                <div className="flex items-center gap-1.5">
                                                    <Input defaultValue={field.value} placeholder="-" />
                                                    {field.unit ? (
                                                        <span className="shrink-0 text-xs text-muted-foreground">
                                                            {field.unit}
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </Field>
                                        ))}
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex flex-col gap-3">
                                    <Field className="gap-2">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Alat Bantu
                                        </FieldTitle>
                                        <ButtonGroup className="w-full">
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={alatBantu === 'tidak' ? 'secondary' : 'ghost'}
                                                className="flex-1"
                                                onClick={() => setAlatBantu('tidak')}
                                            >
                                                Tidak
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={alatBantu === 'tongkat' ? 'secondary' : 'ghost'}
                                                className="flex-1"
                                                onClick={() => setAlatBantu('tongkat')}
                                            >
                                                Tongkat
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={alatBantu === 'kursi-roda' ? 'secondary' : 'ghost'}
                                                className="flex-1"
                                                onClick={() => setAlatBantu('kursi-roda')}
                                            >
                                                Kursi Roda
                                            </Button>
                                        </ButtonGroup>
                                    </Field>

                                    <Field className="gap-2">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Cacat Tubuh
                                        </FieldTitle>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <ButtonGroup>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={cacatTubuh === 'tidak' ? 'secondary' : 'ghost'}
                                                    onClick={() => setCacatTubuh('tidak')}
                                                >
                                                    Tidak
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={cacatTubuh === 'ada' ? 'secondary' : 'ghost'}
                                                    onClick={() => setCacatTubuh('ada')}
                                                >
                                                    Ada
                                                </Button>
                                            </ButtonGroup>
                                            {cacatTubuh === 'ada' ? (
                                                <Input className="flex-1" placeholder="Sebutkan cacat tubuh" />
                                            ) : null}
                                            <Button type="button" variant="outline" size="xs">
                                                Isi ADL
                                            </Button>
                                        </div>
                                    </Field>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Asesmen Spiritual Tambahan</CardTitle>
                                <CardDescription>Kebutuhan spiritual pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-4">
                                {spiritualTambahan.map((item) => (
                                    <Label key={item} className="flex items-start gap-2 text-sm font-normal">
                                        <Checkbox />
                                        {item}
                                    </Label>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Kolom 2 */}
                    <div className="flex flex-col gap-4">
                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Nyeri & Kebutuhan Edukasi</CardTitle>
                                <CardDescription>Penilaian nyeri dan edukasi pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 p-4">
                                <Field className="gap-2">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Nyeri
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <ButtonGroup>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={nyeri === 'tidak' ? 'secondary' : 'ghost'}
                                                onClick={() => setNyeri('tidak')}
                                            >
                                                Tidak
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={nyeri === 'ya' ? 'secondary' : 'ghost'}
                                                onClick={() => setNyeri('ya')}
                                            >
                                                Ya
                                            </Button>
                                        </ButtonGroup>
                                        <Button type="button" variant="outline" size="xs">
                                            Tampilkan Nyeri
                                        </Button>
                                    </div>
                                </Field>

                                <Separator />

                                <Field className="gap-2">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Kebutuhan Edukasi
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <ButtonGroup>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={edukasi === 'tidak' ? 'secondary' : 'ghost'}
                                                onClick={() => setEdukasi('tidak')}
                                            >
                                                Tidak
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={edukasi === 'ada' ? 'secondary' : 'ghost'}
                                                onClick={() => setEdukasi('ada')}
                                            >
                                                Ada
                                            </Button>
                                        </ButtonGroup>
                                        {edukasi === 'ada' ? (
                                            <Input
                                                className="flex-1"
                                                placeholder="Sebutkan kebutuhan edukasi"
                                                value={edukasiDetail}
                                                onChange={(event) => setEdukasiDetail(event.target.value)}
                                            />
                                        ) : null}
                                    </div>
                                </Field>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Pengkajian Spiritual</CardTitle>
                                <CardDescription>Ibadah dan bimbingan spiritual</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 p-4">
                                <div className="flex flex-col gap-2.5">
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox defaultChecked />
                                        Baligh
                                    </Label>
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox defaultChecked />
                                        Thoharoh dengan Berwudhu
                                    </Label>
                                </div>

                                <Field className="gap-2">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Sholat
                                    </FieldTitle>
                                    <ButtonGroup className="w-full">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={sholat === 'berdiri' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setSholat('berdiri')}
                                        >
                                            Berdiri
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={sholat === 'duduk' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setSholat('duduk')}
                                        >
                                            Duduk
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={sholat === 'berbaring' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setSholat('berbaring')}
                                        >
                                            Berbaring
                                        </Button>
                                    </ButtonGroup>
                                </Field>

                                <Field className="gap-2">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Diagnosis Spiritual
                                    </FieldTitle>
                                    <div className="grid gap-2">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={diagnosaSpiritual === 'standar' ? 'secondary' : 'ghost'}
                                            className="justify-start"
                                            onClick={() => setDiagnosaSpiritual('standar')}
                                        >
                                            Bisa Melakukan Ibadah Standar
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={diagnosaSpiritual === 'bimbingan' ? 'secondary' : 'ghost'}
                                            className="justify-start"
                                            onClick={() => setDiagnosaSpiritual('bimbingan')}
                                        >
                                            Perlu Bimbingan
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={diagnosaSpiritual === 'lainnya' ? 'secondary' : 'ghost'}
                                            className="justify-start"
                                            onClick={() => setDiagnosaSpiritual('lainnya')}
                                        >
                                            Lainnya
                                        </Button>
                                    </div>
                                    {diagnosaSpiritual === 'lainnya' ? (
                                        <Input
                                            placeholder="Sebutkan diagnosis spiritual"
                                            value={spiritualLainnya}
                                            onChange={(event) => setSpiritualLainnya(event.target.value)}
                                        />
                                    ) : null}
                                </Field>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Asesmen Psikologis</CardTitle>
                                <CardDescription>Kondisi emosional pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 p-4">
                                <ButtonGroup className="w-full flex-wrap">
                                    {[
                                        { value: 'tenang', label: 'Tenang' },
                                        { value: 'cemas', label: 'Cemas' },
                                        { value: 'takut', label: 'Takut' },
                                        { value: 'marah', label: 'Marah' },
                                        { value: 'sedih', label: 'Sedih' },
                                    ].map((option) => (
                                        <Button
                                            key={option.value}
                                            type="button"
                                            size="xs"
                                            variant={psikologis === option.value ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() =>
                                                setPsikologis(option.value as typeof psikologis)
                                            }
                                        >
                                            {option.label}
                                        </Button>
                                    ))}
                                </ButtonGroup>

                                <div className="flex flex-col gap-2.5">
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox
                                            checked={bunuhDiri}
                                            onCheckedChange={(checked) => setBunuhDiri(checked === true)}
                                        />
                                        Kecenderungan Bunuh Diri
                                    </Label>
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox
                                            checked={masalahPerilaku}
                                            onCheckedChange={(checked) => setMasalahPerilaku(checked === true)}
                                        />
                                        Masalah Perilaku
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Status Psikososial dan Ekonomi</CardTitle>
                                <CardDescription>Dukungan sosial dan ekonomi pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 p-4">
                                <Label className="flex items-center gap-2 text-sm font-normal">
                                    <Checkbox defaultChecked />
                                    Hubungan pasien dengan keluarga baik
                                </Label>

                                <Field className="gap-2">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Tinggal di Rumah
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <ButtonGroup>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={tinggal === 'sendiri' ? 'secondary' : 'ghost'}
                                                onClick={() => setTinggal('sendiri')}
                                            >
                                                Sendiri
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={tinggal === 'keluarga' ? 'secondary' : 'ghost'}
                                                onClick={() => setTinggal('keluarga')}
                                            >
                                                Keluarga
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={tinggal === 'lainnya' ? 'secondary' : 'ghost'}
                                                onClick={() => setTinggal('lainnya')}
                                            >
                                                Lainnya
                                            </Button>
                                        </ButtonGroup>
                                        {tinggal === 'lainnya' ? (
                                            <Input
                                                className="flex-1"
                                                placeholder="Sebutkan"
                                                value={tinggalLainnya}
                                                onChange={(event) => setTinggalLainnya(event.target.value)}
                                            />
                                        ) : null}
                                    </div>
                                </Field>

                                <div className="flex flex-col gap-2.5">
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox defaultChecked />
                                        Bimbingan Spiritual: Motivasi Kesembuhan
                                    </Label>
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox defaultChecked />
                                        Bimbingan Ibadah
                                    </Label>
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox defaultChecked />
                                        Nilai Keyakinan / Kebudayaan: Tidak
                                    </Label>
                                </div>

                                <Field className="gap-2">
                                    <FieldTitle className="text-xs font-normal text-muted-foreground">
                                        Status Ekonomi
                                    </FieldTitle>
                                    <ButtonGroup className="w-full">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={ekonomi === 'baik' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setEkonomi('baik')}
                                        >
                                            Baik
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={ekonomi === 'cukup' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setEkonomi('cukup')}
                                        >
                                            Cukup
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={ekonomi === 'kurang' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setEkonomi('kurang')}
                                        >
                                            Kurang
                                        </Button>
                                    </ButtonGroup>
                                </Field>

                                <div className="flex flex-col gap-2.5">
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox />
                                        Riwayat Gangguan Jiwa
                                    </Label>
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox />
                                        Riwayat Keluarga Gangguan Jiwa
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Skrining Gizi pada Dewasa</CardTitle>
                                <CardDescription>Penilaian risiko malnutrisi</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                {giziQuestions.map((question) => (
                                    <Label key={question} className="flex items-start gap-2 text-sm font-normal">
                                        <Checkbox />
                                        {question}
                                    </Label>
                                ))}

                                <Separator />

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Hasil Skrining Gizi</p>
                                        <p className="text-sm font-semibold">0 · Tidak Beresiko Malnutrisi</p>
                                    </div>
                                    <Badge variant="secondary">Tidak Beresiko</Badge>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Label className="flex items-center gap-2 text-sm font-normal">
                                        <Checkbox
                                            checked={kondisiKhusus}
                                            onCheckedChange={(checked) => setKondisiKhusus(checked === true)}
                                        />
                                        Pasien Kondisi Khusus
                                    </Label>
                                    {kondisiKhusus ? <Input className="w-20" defaultValue="0" /> : null}
                                </div>

                                <Label className="flex items-center gap-2 text-sm font-normal">
                                    <Checkbox
                                        checked={rujukAhliGizi}
                                        onCheckedChange={(checked) => setRujukAhliGizi(checked === true)}
                                    />
                                    Rekomendasi Rujuk Ahli Gizi
                                </Label>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Kolom 3 */}
                    <div className="flex flex-col gap-4">
                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Risiko Jatuh</CardTitle>
                                <CardDescription>Penilaian risiko jatuh pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                {risikoJatuhQuestions.map((question) => (
                                    <Label key={question} className="flex items-start gap-2 text-sm font-normal">
                                        <Checkbox />
                                        {question}
                                    </Label>
                                ))}
                                <Label className="flex items-start gap-2 text-sm font-normal">
                                    <Checkbox />
                                    Apakah pasien memakai alat bantu berjalan (tongkat/kursi roda)?
                                </Label>
                                <div className="flex items-center justify-between rounded-md border bg-background/70 px-3 py-2">
                                    <span className="text-sm text-muted-foreground">Hasil</span>
                                    <Badge variant="secondary">Tidak Beresiko</Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Tindakan Keperawatan Mandiri</CardTitle>
                                <CardDescription>Rencana tindakan perawat</CardDescription>
                            </CardHeader>
                            <CardContent className="p-4">
                                <Textarea
                                    rows={5}
                                    defaultValue="Anamnesa, vital sign"
                                    className="resize-none text-sm"
                                />
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Asesmen Lanjutan</CardTitle>
                                <CardDescription>Rencana pencegahan risiko jatuh</CardDescription>
                                <CardAction>
                                    <Button type="button" variant="outline" size="xs">
                                        Primary Survey
                                    </Button>
                                </CardAction>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 p-4">
                                <p className="text-xs font-normal text-muted-foreground">
                                    Langkah Pencegahan Risiko Jatuh
                                </p>
                                <Textarea rows={5} placeholder="Tulis langkah pencegahan..." className="resize-none text-sm" />
                            </CardContent>
                        </Card>

                        <Card className="gap-0 bg-primary/5 py-0">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">Isi Diagnosa Keperawatan</CardTitle>
                                <CardDescription>Diagnosa keperawatan pasien</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                <div className="grid grid-cols-[7rem_1fr_auto] items-end gap-2">
                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Kode
                                        </FieldTitle>
                                        <Input
                                            value={kodeDiagnosa}
                                            onChange={(event) => setKodeDiagnosa(event.target.value)}
                                            placeholder="-"
                                        />
                                    </Field>
                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-normal text-muted-foreground">
                                            Diagnosis
                                        </FieldTitle>
                                        <Input
                                            value={diagnosaKeperawatan}
                                            onChange={(event) => setDiagnosaKeperawatan(event.target.value)}
                                            placeholder="Nama diagnosis"
                                        />
                                    </Field>
                                    <Button type="button" variant="outline" size="sm" onClick={tambahDiagnosa}>
                                        Tambah
                                    </Button>
                                </div>

                                <div className="overflow-hidden rounded-md border">
                                    <Table>
                                        <TableHeader className="bg-muted/50">
                                            <TableRow>
                                                <TableHead className="h-8 w-24 px-2 text-xs">Kode</TableHead>
                                                <TableHead className="h-8 px-2 text-xs">Diagnosis</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {daftarDiagnosa.map((item, index) => (
                                                <TableRow key={`${item.diagnosis}-${index}`}>
                                                    <TableCell className="px-2 py-2 text-xs">{item.kode}</TableCell>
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
                                <CardTitle className="text-sm">Hasil Skrining Gizi</CardTitle>
                                <CardDescription>Ringkasan status gizi</CardDescription>
                            </CardHeader>
                            <CardContent className="flex items-center justify-between p-4">
                                <span className="text-sm text-muted-foreground">0, Tidak Beresiko Malnutrisi</span>
                                <Badge variant="secondary">Aman</Badge>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Aksi */}
                <Card className="gap-0 bg-primary/5 py-0">
                    <CardFooter className="flex flex-wrap items-center justify-end gap-2 p-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate(`/dashboard/pasien/${rmId}`)}
                        >
                            Tutup
                        </Button>
                        <Button type="button" variant="outline">
                            Laboratorium
                        </Button>
                        <Button type="submit">
                            <Save data-icon="inline-start" />
                            Simpan
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    )
}

export default AssesmentAwalPage
