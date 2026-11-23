import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '~/components/ui/card'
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

function DetailPasienPage() {
    const { rmId } = useParams()
    const navigate = useNavigate()
    const [diagnosisTab, setDiagnosisTab] = useState<'dokter' | 'coding'>('dokter')
    const [procedureTab, setProcedureTab] = useState<'dokter' | 'coding'>('dokter')

    const nama = namaPasien[rmId ?? ''] ?? 'Pasien Tanpa Nama'

    return (
        <div className="flex flex-col gap-4 p-4">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-lg font-semibold">Rekam Medis Pasien</h1>
                    <p className="text-sm text-muted-foreground">No. RM {rmId}</p>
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
                        <CardHeader className="gap-1 bg-primary p-4 text-primary-foreground">
                            <p className="text-xs font-semibold tracking-wider">RAWAT JALAN</p>

                            <p className="mt-2 text-xs opacity-70">DOKTER</p>
                            <p className="text-sm font-semibold">dr. Airin Angelina, Sp. S</p>

                            <p className="mt-2 text-xs opacity-70">KLINIK SYARAF</p>
                            <p className="text-sm font-semibold">ANTRIAN: 3B</p>

                            <p className="mt-4 text-2xl font-bold">{rmId}</p>
                            <p className="text-base font-semibold">{nama}</p>
                        </CardHeader>

                        <CardContent className="p-4">
                            <FieldGroup className="gap-4">
                                <Field orientation="horizontal" className="*:data-[slot=field-label]:w-24">
                                    <FieldTitle className="text-muted-foreground">Tgl Lahir</FieldTitle>
                                    <FieldContent className="items-end">
                                        <p className="text-sm font-medium">18 October 1994</p>
                                    </FieldContent>
                                </Field>
                                <Field orientation="horizontal" className="*:data-[slot=field-label]:w-24">
                                    <FieldTitle className="text-muted-foreground">Umur</FieldTitle>
                                    <FieldContent className="items-end">
                                        <p className="text-sm font-medium">32 Thn, 1 Bln, 5 Hr</p>
                                    </FieldContent>
                                </Field>
                                <Field orientation="horizontal" className="*:data-[slot=field-label]:w-24">
                                    <FieldTitle className="text-muted-foreground">Asuransi</FieldTitle>
                                    <FieldContent className="items-end">
                                        <p className="text-sm font-medium">UMUM</p>
                                    </FieldContent>
                                </Field>
                                <Field orientation="horizontal" className="*:data-[slot=field-label]:w-24">
                                    <FieldTitle className="text-muted-foreground">No Asuransi</FieldTitle>
                                    <FieldContent className="items-end">
                                        <p className="text-sm font-medium">0000097264179</p>
                                    </FieldContent>
                                </Field>
                            </FieldGroup>

                            <Field className="mt-3 gap-1 rounded-md border border-destructive/50 bg-destructive/10 p-4">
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

                    <Card className="gap-0 py-0 bg-primary/5">
                        <CardHeader className="flex flex-row items-center gap-2 border-b p-3">
                            <Badge variant="destructive">Pemeriksaan Terakhir</Badge>
                            <CardTitle className="text-sm">08 November 2025</CardTitle>
                        </CardHeader>
                        <CardContent className="p-3 text-sm">
                            RJ: KLINIK UMUM (dr. Dayu Laras Wening, MARS.)
                        </CardContent>
                    </Card>

                    <Card className="gap-0 py-0 bg-primary/5">
                        <CardHeader className="border-b p-3">
                            <CardTitle className="text-sm">Riwayat Pemeriksaan Lain</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 p-3">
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
                <div className="flex flex-col gap-4">
                    <Card className="gap-0 py-0 bg-primary/5">
                        <CardHeader className="flex flex-row items-center justify-between border-b p-4">
                            <CardTitle className="text-sm">PEMERIKSAAN</CardTitle>
                            <Badge variant="secondary">Tgl: 23 November 2026</Badge>
                        </CardHeader>
                        <CardContent className="p-4 text-sm">
                            <p>
                                <span className="font-semibold">DOKTER:</span> dr. Airin Angelina, Sp. S
                            </p>

                            <Separator className="my-3" />

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <p className="mb-2 font-semibold">Subyektif</p>
                                    <FieldGroup className="gap-1.5">
                                        {subjektif.map(([label, value]) => (
                                            <Field
                                                key={label}
                                                orientation="horizontal"
                                                className="items-start *:data-[slot=field-label]:w-40 *:data-[slot=field-label]:flex-none"
                                            >
                                                <FieldTitle className="text-muted-foreground">{label}</FieldTitle>
                                                <FieldContent>
                                                    <p>{value}</p>
                                                </FieldContent>
                                            </Field>
                                        ))}
                                    </FieldGroup>
                                </div>

                                <div>
                                    <p className="mb-2 font-semibold">Objektif</p>
                                    <FieldGroup className="gap-1.5">
                                        {objektif.map(([label, value]) => (
                                            <Field
                                                key={label}
                                                orientation="horizontal"
                                                className="items-start *:data-[slot=field-label]:w-40 *:data-[slot=field-label]:flex-none"
                                            >
                                                <FieldTitle className="text-muted-foreground">{label}</FieldTitle>
                                                <FieldContent>
                                                    <p>{value}</p>
                                                </FieldContent>
                                            </Field>
                                        ))}
                                    </FieldGroup>
                                </div>
                            </div>

                            <div className="mt-4 rounded-md bg-muted/50 p-3">
                                <p className="font-semibold">Vital Signs</p>
                                <FieldGroup className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                                    {vitalSigns.map(([label, value]) => (
                                        <Field key={label} className="gap-0.5">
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

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {/* Diagnosis */}
                        <Card className="gap-0 py-0 bg-primary/5">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={diagnosisTab === 'dokter' ? 'secondary' : 'ghost'}
                                        onClick={() => setDiagnosisTab('dokter')}
                                    >
                                        Diagnosis Dokter
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={diagnosisTab === 'coding' ? 'secondary' : 'ghost'}
                                        onClick={() => setDiagnosisTab('coding')}
                                    >
                                        Diagnosis Coding
                                    </Button>
                                </div>
                                <Button type="button" size="xs" variant="outline">
                                    Gunakan Diagnosis
                                </Button>
                            </div>
                            <CardContent className="p-4">
                                <Textarea
                                    readOnly
                                    rows={7}
                                    className="resize-none text-sm"
                                    value={diagnosis[diagnosisTab]}
                                />
                            </CardContent>
                        </Card>

                        {/* Procedure */}
                        <Card className="gap-0 py-0 bg-primary/5">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={procedureTab === 'dokter' ? 'secondary' : 'ghost'}
                                        onClick={() => setProcedureTab('dokter')}
                                    >
                                        Procedure Dokter
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant={procedureTab === 'coding' ? 'secondary' : 'ghost'}
                                        onClick={() => setProcedureTab('coding')}
                                    >
                                        Procedure Coding
                                    </Button>
                                </div>
                                <Button type="button" size="xs" variant="outline">
                                    Gunakan Procedure
                                </Button>
                            </div>
                            <CardContent className="p-4">
                                <Textarea
                                    readOnly
                                    rows={7}
                                    className="resize-none text-sm"
                                    value={procedure[procedureTab]}
                                />
                            </CardContent>
                        </Card>

                        {/* Catatan Penting */}
                        <Card className="gap-0 py-0 bg-primary/5 ring-destructive/40">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm text-destructive">Catatan Penting</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4">
                                <Textarea
                                    readOnly
                                    rows={7}
                                    className="resize-none text-sm"
                                    value="Pasien disarankan kontrol 1 minggu, hindari pemicu nyeri kepala, dan monitoring tekanan darah."
                                />
                            </CardContent>
                        </Card>

                        {/* Resep */}
                        <Card className="gap-0 py-0 bg-primary/5">
                            <CardHeader className="flex flex-row items-center justify-between border-b p-4">
                                <CardTitle className="text-sm">RESEP</CardTitle>
                                <Button type="button" size="xs" variant="outline">
                                    Gunakan Resep
                                </Button>
                            </CardHeader>
                            <CardContent className="max-h-64 divide-y overflow-y-auto p-0">
                                {resep.map((item) => (
                                    <div key={item.nama} className="p-3 text-sm">
                                        <p className="font-medium">
                                            R/{item.nama}, Jumlah: {item.jumlah}
                                        </p>
                                        <p className="mt-1 pl-2 text-muted-foreground">{item.aturan}</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Tindakan */}
                        <Card className="gap-0 py-0 bg-primary/5">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">TINDAKAN</CardTitle>
                            </CardHeader>
                            <CardContent className="p-3 text-sm text-muted-foreground">Tidak Ada Tindakan</CardContent>
                        </Card>

                        {/* Laboratorium */}
                        <Card className="gap-0 py-0 bg-primary/5">
                            <CardHeader className="flex flex-row items-center justify-between border-b p-4">
                                <CardTitle className="text-sm">LABORATORIUM</CardTitle>
                                <Button type="button" size="xs" variant="outline">
                                    Cetak
                                </Button>
                            </CardHeader>
                            <CardContent className="p-3 text-sm text-muted-foreground">
                                Tidak ada pemeriksaan Laboratorium
                            </CardContent>
                        </Card>

                        {/* Radiologi */}
                        <Card className="gap-0 py-0 bg-primary/5">
                            <CardHeader className="flex flex-row items-center justify-between border-b p-4">
                                <CardTitle className="text-sm">RADIOLOGI</CardTitle>
                                <Button type="button" size="xs" variant="outline">
                                    Cetak
                                </Button>
                            </CardHeader>
                            <CardContent className="p-3 text-sm text-muted-foreground">
                                Tidak ada pemeriksaan Radiologi
                            </CardContent>
                        </Card>

                        {/* Penunjang Lain */}
                        <Card className="gap-0 py-0 bg-primary/5">
                            <CardHeader className="border-b p-4">
                                <CardTitle className="text-sm">PENUNJANG LAIN</CardTitle>
                            </CardHeader>
                            <CardContent className="p-3 text-sm text-muted-foreground">
                                Tidak Ada Penunjang Lain.
                            </CardContent>
                        </Card>
                    </div>

                    {/* Aksi Bawah */}
                    <Card className="gap-0 py-0 bg-primary/5">
                        <CardContent className="flex flex-row flex-wrap items-center gap-2 p-3">
                            <Button type="button" size="sm">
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
                            <Button type="button" size="sm" variant="outline">
                                Jadwal OP
                            </Button>
                        </CardContent>
                        <CardFooter className="justify-end border-t p-3">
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
