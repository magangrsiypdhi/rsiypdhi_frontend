import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '~/components/ui/card'
import { Field, FieldContent, FieldGroup, FieldTitle } from '~/components/ui/field'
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

const identitasPasien = [
    ['Tgl Lahir', '18 October 1994'],
    ['Umur', '32 Thn, 1 Bln, 5 Hr'],
    ['Asuransi', 'UMUM'],
    ['No Asuransi', '0000097264179'],
]

const subjektif = [
    ['Keluhan Utama', 'Nyeri kepala berulang sejak 1 minggu'],
    ['Riwayat Penyakit Sekarang', 'Nyeri kepala berdenyut, memberat saat aktivitas, mual (-), muntah (-)'],
    ['Riwayat Penyakit Dahulu', 'Hipertensi (+) sejak 3 tahun, DM (-)'],
    ['Riwayat Penyakit Keluarga', 'Hipertensi (+)'],
    ['Informasi Lain', 'Riwayat alergi obat disangkal'],
]

const objektif = [
    ['Kepala', 'Normocephal, nyeri tekan (-)'],
    ['Leher', 'Kaku kuduk (-), JVP tidak meningkat'],
    ['Thorax', 'Simetris, retraksi (-)'],
    ['Cor', 'S1S2 reguler, bising (-)'],
    ['Pulmo', 'Vesikuler +/+, ronki -/-, wheezing -/-'],
    ['Abdomen', 'Supel, BU (+), NT (-), organomegali (-)'],
    ['Ekstremitas', 'Akral hangat, CRT < 2 detik'],
    ['Status Lokalis', '-'],
    ['Pemeriksaan Lain', '-'],
    ['Status Mental', 'Compos mentis'],
]

const vitalSigns = [
    ['TD', '149/50 mmHg'],
    ['HR', '88 x/menit'],
    ['RR', '18 x/menit'],
    ['SpO2', '98%'],
    ['Suhu', '36.7 °C'],
]

const diagnosis = {
    dokter: '1. Nyeri kepala kronis\n2. Hipertensi stage 1',
    coding: '1. G44.2 - Tension-type headache\n2. I10 - Essential (primary) hypertension',
}

const procedure = {
    dokter: 'Tidak ada tindakan/prosedur',
    coding: 'Tidak ada kode prosedur',
}

const resep = [
    { nama: 'Paracetamol 500 mg', jumlah: 10, aturan: '3 x 1 tablet setelah makan' },
    { nama: 'Amlodipine 5 mg', jumlah: 10, aturan: '1 x 1 tablet malam' },
    { nama: 'Vitamin B Complex', jumlah: 10, aturan: '1 x 1 tablet pagi' },
]

const riwayatPemeriksaan = [
    { tanggal: '23-Nov-2026', rwt: 'RJ', keterangan: 'KLINIK SYARAF (dr. Airin Angelina, Sp. S)' },
    { tanggal: '30-Oct-2026', rwt: 'RJ', keterangan: 'MEDICAL CHECK UP (dr. Sania Rifa Zaharadina)' },
    { tanggal: '07-Apr-2026', rwt: 'RJ', keterangan: 'TIDAK JADI PERIKSA KLINIK (dr. Yuni Asnaini, M.K.M.)' },
    { tanggal: '07-Apr-2026', rwt: 'RJ', keterangan: 'TIDAK JADI PERIKSA KLINIK (dr. Airin Angelina, Sp. S) - KONSUL' },
    { tanggal: '05-Mar-2026', rwt: 'RJ', keterangan: 'KLINIK SYARAF (dr. Airin Angelina, Sp. S)' },
]

const penunjang = [
    {
        judul: 'Tindakan',
        deskripsi: 'Tindakan medis yang dilakukan',
        aksi: null,
        isi: 'Tidak Ada Tindakan',
    },
    {
        judul: 'Laboratorium',
        deskripsi: 'Hasil pemeriksaan laboratorium',
        aksi: 'Cetak',
        isi: 'Tidak ada pemeriksaan Laboratorium',
    },
    {
        judul: 'Radiologi',
        deskripsi: 'Hasil pemeriksaan radiologi',
        aksi: 'Cetak',
        isi: 'Tidak ada pemeriksaan Radiologi',
    },
    {
        judul: 'Penunjang Lain',
        deskripsi: 'Pemeriksaan penunjang lainnya',
        aksi: null,
        isi: 'Tidak Ada Penunjang Lain.',
    },
]

function DetailPasienPage() {
    const { rmId } = useParams()
    const navigate = useNavigate()
    const [diagnosisTab, setDiagnosisTab] = useState<'dokter' | 'coding'>('dokter')
    const [procedureTab, setProcedureTab] = useState<'dokter' | 'coding'>('dokter')

    const nama = namaPasien[rmId ?? ''] ?? 'Pasien Tanpa Nama'

    return (
        <div className="flex flex-col gap-6 p-4">
            {/* Judul Halaman */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-semibold tracking-tight">Rekam Medis Pasien</h1>
                        <Badge variant="secondary">Rawat Jalan</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        No. RM {rmId} · {nama}
                    </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => navigate('/dashboard/pasien/list')}>
                    <ArrowLeft data-icon="inline-start" />
                    Kembali
                </Button>
            </div>

            <div className="grid gap-4 xl:grid-cols-[24rem_minmax(0,1fr)]">
                {/* Sidebar Pasien */}
                <div className="flex flex-col gap-4">
                    <Card className="gap-0 overflow-hidden bg-primary/5 py-0">
                        <CardHeader className="gap-3 bg-primary p-5 text-primary-foreground">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold tracking-wider">RAWAT JALAN</p>
                                <Badge
                                    variant="outline"
                                    className="border-primary-foreground/40 text-primary-foreground"
                                >
                                    Antrian 3B
                                </Badge>
                            </div>

                            <div className="flex flex-col gap-1">
                                <p className="text-lg leading-snug font-semibold">{nama}</p>
                                <p className="text-sm opacity-80">No. RM {rmId}</p>
                            </div>

                            <div className="flex flex-col gap-2 text-xs">
                                <div className="flex items-center justify-between gap-3">
                                    <p className="opacity-70">Dokter</p>
                                    <p className="text-right text-sm font-semibold">dr. Airin Angelina, Sp. S</p>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                    <p className="opacity-70">Klinik</p>
                                    <p className="text-right text-sm font-semibold">KLINIK SYARAF</p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="p-4">
                            <FieldGroup className="gap-3">
                                {identitasPasien.map(([label, value]) => (
                                    <Field
                                        key={label}
                                        orientation="horizontal"
                                        className="*:data-[slot=field-label]:w-28"
                                    >
                                        <FieldTitle className="text-muted-foreground">{label}</FieldTitle>
                                        <FieldContent className="items-end">
                                            <p className="text-sm font-medium">{value}</p>
                                        </FieldContent>
                                    </Field>
                                ))}
                            </FieldGroup>

                            <Separator className="my-4" />

                            <Field className="gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-4">
                                <div className="flex items-center justify-between gap-4">
                                    <FieldTitle className="text-xs text-destructive">Catatan</FieldTitle>
                                    <Badge variant="destructive">CTT</Badge>
                                </div>
                                <FieldContent>
                                    <p className="text-sm">Tidak ada catatan penting.</p>
                                </FieldContent>
                            </Field>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 bg-primary/5 py-0">
                        <CardHeader className="border-b p-4">
                            <CardTitle className="text-sm">Pemeriksaan Terakhir</CardTitle>
                            <CardDescription>08 November 2025</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 text-sm">
                            <p className="font-medium">KLINIK UMUM</p>
                            <p className="text-muted-foreground">dr. Dayu Laras Wening, MARS.</p>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 bg-primary/5 py-0">
                        <CardHeader className="border-b p-4">
                            <CardTitle className="text-sm">Riwayat Pemeriksaan</CardTitle>
                            <CardDescription>{riwayatPemeriksaan.length} kunjungan terakhir</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 p-4">
                            <Button type="button" variant="outline" size="sm" className="w-full">
                                Tampilkan Riwayat Pemeriksaan Lain
                            </Button>
                            <div className="max-h-80 overflow-y-auto rounded-md border">
                                <Table>
                                    <TableHeader className="bg-muted/50">
                                        <TableRow>
                                            <TableHead className="h-8 px-2 text-xs">Tanggal</TableHead>
                                            <TableHead className="h-8 px-2 text-xs">RWT</TableHead>
                                            <TableHead className="h-8 px-2 text-xs">Keterangan</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {riwayatPemeriksaan.map((item) => (
                                            <TableRow key={`${item.tanggal}-${item.keterangan}`}>
                                                <TableCell className="px-2 py-2 text-xs">{item.tanggal}</TableCell>
                                                <TableCell className="px-2 py-2">
                                                    <Badge variant="secondary">{item.rwt}</Badge>
                                                </TableCell>
                                                <TableCell className="px-2 py-2 text-xs whitespace-normal">
                                                    {item.keterangan}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Konten Pemeriksaan */}
                <div className="flex flex-col gap-6">
                    <Card className="gap-0 bg-primary/5 py-0">
                        <CardHeader className="border-b p-4">
                            <CardTitle>Pemeriksaan</CardTitle>
                            <CardDescription>dr. Airin Angelina, Sp. S</CardDescription>
                            <CardAction>
                                <Badge variant="secondary">23 November 2026</Badge>
                            </CardAction>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-4 p-4 text-sm">
                            <div className="grid gap-4 md:grid-cols-2">
                                {[
                                    { judul: 'Subyektif', isi: subjektif },
                                    { judul: 'Objektif', isi: objektif },
                                ].map((bagian) => (
                                    <div key={bagian.judul} className="flex flex-col gap-2">
                                        <h3 className="font-semibold">{bagian.judul}</h3>
                                        <FieldGroup className="gap-0 divide-y rounded-lg border bg-background/70">
                                            {bagian.isi.map(([label, value]) => (
                                                <Field
                                                    key={label}
                                                    orientation="horizontal"
                                                    className="items-start px-3 py-2.5 *:data-[slot=field-label]:w-36 *:data-[slot=field-label]:flex-none"
                                                >
                                                    <FieldTitle className="text-muted-foreground">{label}</FieldTitle>
                                                    <FieldContent>
                                                        <p>{value}</p>
                                                    </FieldContent>
                                                </Field>
                                            ))}
                                        </FieldGroup>
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-lg border bg-background/70 p-4">
                                <h3 className="font-semibold">Vital Signs</h3>
                                <FieldGroup className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                                    {vitalSigns.map(([label, value]) => (
                                        <Field key={label} className="gap-0.5 rounded-md bg-muted/50 p-2.5">
                                            <FieldTitle className="text-xs font-normal text-muted-foreground">
                                                {label}
                                            </FieldTitle>
                                            <FieldContent>
                                                <p className="font-medium">{value}</p>
                                            </FieldContent>
                                        </Field>
                                    ))}
                                </FieldGroup>
                            </div>
                        </CardContent>
                    </Card>

                    <section className="flex flex-col gap-3">
                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Diagnosis & Catatan
                        </h2>
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {/* Diagnosis */}
                            <Card className="gap-0 bg-primary/5 py-0">
                                <CardHeader className="border-b p-4">
                                    <CardTitle className="text-sm">Diagnosis</CardTitle>
                                    <CardDescription>Diagnosis dokter & kode ICD-10</CardDescription>
                                    <CardAction>
                                        <Button type="button" size="xs" variant="outline">
                                            Gunakan
                                        </Button>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-3 p-4">
                                    <ButtonGroup className="w-full">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={diagnosisTab === 'dokter' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setDiagnosisTab('dokter')}
                                        >
                                            Dokter
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={diagnosisTab === 'coding' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setDiagnosisTab('coding')}
                                        >
                                            Coding
                                        </Button>
                                    </ButtonGroup>
                                    <Textarea
                                        readOnly
                                        rows={6}
                                        className="resize-none text-sm"
                                        value={diagnosis[diagnosisTab]}
                                    />
                                </CardContent>
                            </Card>

                            {/* Procedure */}
                            <Card className="gap-0 bg-primary/5 py-0">
                                <CardHeader className="border-b p-4">
                                    <CardTitle className="text-sm">Procedure</CardTitle>
                                    <CardDescription>Tindakan & kode prosedur</CardDescription>
                                    <CardAction>
                                        <Button type="button" size="xs" variant="outline">
                                            Gunakan
                                        </Button>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-3 p-4">
                                    <ButtonGroup className="w-full">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={procedureTab === 'dokter' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setProcedureTab('dokter')}
                                        >
                                            Dokter
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant={procedureTab === 'coding' ? 'secondary' : 'ghost'}
                                            className="flex-1"
                                            onClick={() => setProcedureTab('coding')}
                                        >
                                            Coding
                                        </Button>
                                    </ButtonGroup>
                                    <Textarea
                                        readOnly
                                        rows={6}
                                        className="resize-none text-sm"
                                        value={procedure[procedureTab]}
                                    />
                                </CardContent>
                            </Card>

                            {/* Catatan Penting */}
                            <Card className="gap-0 bg-primary/5 py-0 ring-destructive/40">
                                <CardHeader className="border-b p-4">
                                    <CardTitle className="text-sm text-destructive">Catatan Penting</CardTitle>
                                    <CardDescription>Informasi penting untuk pasien</CardDescription>
                                </CardHeader>
                                <CardContent className="p-4">
                                    <Textarea
                                        readOnly
                                        rows={8}
                                        className="resize-none text-sm"
                                        value="Pasien disarankan kontrol 1 minggu, hindari pemicu nyeri kepala, dan monitoring tekanan darah."
                                    />
                                </CardContent>
                            </Card>
                        </div>
                    </section>

                    <section className="flex flex-col gap-3">
                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Resep & Penunjang
                        </h2>
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {/* Resep */}
                            <Card className="gap-0 bg-primary/5 py-0">
                                <CardHeader className="border-b p-4">
                                    <CardTitle className="text-sm">Resep</CardTitle>
                                    <CardDescription>{resep.length} item obat</CardDescription>
                                    <CardAction>
                                        <Button type="button" size="xs" variant="outline">
                                            Gunakan
                                        </Button>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="divide-y p-0">
                                    {resep.map((item) => (
                                        <div key={item.nama} className="flex flex-col gap-1 p-4 text-sm">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="font-medium">R/{item.nama}</p>
                                                <Badge variant="outline">Jumlah: {item.jumlah}</Badge>
                                            </div>
                                            <p className="text-muted-foreground">{item.aturan}</p>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Tindakan, Laboratorium, Radiologi, Penunjang Lain */}
                            {penunjang.map((item) => (
                                <Card key={item.judul} className="gap-0 bg-primary/5 py-0">
                                    <CardHeader className="border-b p-4">
                                        <CardTitle className="text-sm">{item.judul}</CardTitle>
                                        <CardDescription>{item.deskripsi}</CardDescription>
                                        {item.aksi ? (
                                            <CardAction>
                                                <Button type="button" size="xs" variant="outline">
                                                    {item.aksi}
                                                </Button>
                                            </CardAction>
                                        ) : null}
                                    </CardHeader>
                                    <CardContent className="p-4 text-sm text-muted-foreground">{item.isi}</CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>

                    {/* Aksi Bawah */}
                    <Card className="gap-0 bg-primary/5 py-0">
                        <CardHeader className="border-b p-4">
                            <CardTitle className="text-sm">Aksi</CardTitle>
                            <CardDescription>Kelola pemeriksaan dan tindakan lanjutan</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-row flex-wrap items-center gap-2 p-4">
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => navigate(`/dashboard/pasien/${rmId}/tambah-rekam-medis`)}
                            >
                                Edit Pemeriksaan
                            </Button>
                            <Button type="button" size="sm" variant="outline">
                                Lihat File Scan
                            </Button>
                            <Button type="button" size="sm" variant="outline">
                                Tarif RS: 0
                            </Button>
                            <Button type="button" size="sm" variant="outline">
                                Tarif InaCBG's: 0
                            </Button>
                            <Button type="button" size="sm" variant="outline">
                                Riwayat Penunjang
                            </Button>
                            <Button type="button" size="sm" variant="outline">
                                ICare
                            </Button>
                            <Button type="button" size="sm" variant="outline">
                                HASIL MCU
                            </Button>
                            <Button type="button" size="sm" variant="outline">
                                CPPT
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => navigate(`/dashboard/pasien/${rmId}/assesment-awal`)}
                            >
                                Asesmen Awal
                            </Button>
                            <Button type="button" size="sm" variant="outline">
                                Jadwal OP
                            </Button>
                        </CardContent>
                        <CardFooter className="justify-end border-t p-4">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => navigate('/dashboard/pasien/list')}
                            >
                                Tutup
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export default DetailPasienPage
