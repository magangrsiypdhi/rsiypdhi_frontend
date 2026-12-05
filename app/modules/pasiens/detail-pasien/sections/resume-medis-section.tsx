import { Activity, AlertTriangle, Maximize2, Pill, Stethoscope } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { cn } from '~/lib/utils'

const kunjunganData = {
    noKunjungan: 'RJ-20261130-0014',
    tanggal: '2026-11-30 08:05',
    unit: 'Poli Penyakit Dalam',
    dokter: 'dr. Hendra Wijaya, Sp.PD',
    soap: {
        s: 'Nyeri ulu hati sejak 3 hari lalu disertai mual dan cepat kenyang setelah makan.',
        o: 'TD: 128/82 mmHg | Nadi: 84 x/mnt | Suhu: 36.7 °C | RR: 18 x/mnt | SpO2: 99% | Nyeri tekan epigastrium (+).',
        a: '[P] K30 Functional dyspepsia; [S] K21.9 Gastro-esophageal reflux disease without esophagitis',
        p: 'Edukasi pola makan porsi kecil tapi sering, hindari kopi/pedas, terapi PPI oral.',
    },
    catatanTambahan: {
        anjuranRehabilitasi: 'Tidak diperlukan',
        evaluasi: '-',
        suspekPak: 'Tidak',
        frekuensiSiklus: '-',
        tindakanRehabilitasi: '-',
    },
}

const tindakanMedisData = [
    {
        id: '1',
        nama: 'Pemeriksaan Dokter Spesialis Penyakit Dalam (TND-001)',
        petugas: 'dr. Hendra Wijaya, Sp.PD',
        keterangan: 'Konsultasi & pemeriksaan fisik lengkap',
        waktu: '2026-11-30 08:25',
    },
    {
        id: '2',
        nama: 'Pemeriksaan EKG 12 Lead (TND-014)',
        petugas: 'Ns. Rina Kartika, S.Kep',
        keterangan: 'Irama sinus normal, HR 82 bpm',
        waktu: '2026-11-30 08:15',
    },
]

const eResepData = [
    {
        id: 'rx-1',
        resep: 'R/ Omeprazole 20 mg Caps No. XX',
        signa: 'S 2 dd 1 caps (30 menit sebelum makan)',
    },
    {
        id: 'rx-2',
        resep: 'R/ Sucralfate Suspensi 100 mL Fls No. I',
        signa: 'S 3 dd 1 Cth (1 jam sebelum makan)',
    },
    {
        id: 'rx-3',
        resep: 'R/ Domperidone 10 mg Tab No. XV',
        signa: 'S 3 dd 1 tab (bila mual)',
    },
]

const catatanPentingData =
    'Alergi Amoxicillin (ruam kulit & gatal). Hindari obat golongan NSAID tanpa proteksi lambung karena riwayat gastritis erosif.'

const diagnosisData = [
    {
        urutan: 1,
        kode: 'K30',
        nama: 'Functional dyspepsia',
        tipe: 'Primary',
    },
    {
        urutan: 2,
        kode: 'K21.9',
        nama: 'Gastro-esophageal reflux disease without esophagitis',
        tipe: 'Secondary',
    },
]

const prosedurData = {
    nama: 'Electrocardiogram',
    kode: '89.52',
}

const sepData = {
    nomor: '1102R0011126V004829',
    tarifRs: 'Rp 485.000',
    tarifInaCbg: 'Rp 40.000',
}

type ResumeMedisSectionProps = {
    visit?: {
        number: string
        visitedAt: string
        unit: string
        doctor: string
    }
}

export default function ResumeMedisSection({ visit }: ResumeMedisSectionProps) {
    const visitInfo = visit ?? {
        number: kunjunganData.noKunjungan,
        visitedAt: kunjunganData.tanggal,
        unit: kunjunganData.unit,
        doctor: kunjunganData.dokter,
    }

    return (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.45fr_1fr]">
            {/* KOLOM KIRI */}
            <div className="flex min-w-0 flex-col gap-3">
                {/* Card Pemeriksaan & SOAP */}
                <Card className="gap-0 overflow-hidden py-0 shadow-none bg-muted/20">
                    <CardHeader className="flex flex-row items-start justify-between gap-2 px-2 py-2">
                        <div className="flex items-start gap-2.5">
                            <Stethoscope className="mt-1 size-4 shrink-0 text-muted-foreground" />

                            <div className="space-y-0.5">
                                <CardTitle className="text-sm font-semibold">
                                    Pemeriksaan &amp; SOAP ({visitInfo.number})
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    {visitInfo.visitedAt.replace('T', ' ')} · {visitInfo.unit} · {visitInfo.doctor}
                                </CardDescription>
                            </div>
                        </div>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label="Perbesar SOAP">
                            <Maximize2 className="size-3.5 text-muted-foreground" />
                        </Button>
                    </CardHeader>

                    <CardContent className="p-2">
                        <div className="space-y-3 rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed">
                            <p className="font-semibold uppercase tracking-wide text-muted-foreground">
                                DOKTER: {visitInfo.doctor}
                            </p>

                            <div className="space-y-1">
                                <p>
                                    <span className="font-medium">S:</span> {kunjunganData.soap.s}
                                </p>
                                <p>
                                    <span className="font-medium">O:</span> {kunjunganData.soap.o}
                                </p>
                                <p>
                                    <span className="font-medium">A:</span> {kunjunganData.soap.a}
                                </p>
                                <p>
                                    <span className="font-medium">P:</span> {kunjunganData.soap.p}
                                </p>
                            </div>

                            <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                                <li>
                                    Anjuran Rehabilitasi:{' '}
                                    <span className="text-foreground">
                                        {kunjunganData.catatanTambahan.anjuranRehabilitasi}
                                    </span>
                                </li>
                                <li>
                                    Evaluasi:{' '}
                                    <span className="text-foreground">{kunjunganData.catatanTambahan.evaluasi}</span>
                                </li>
                                <li>
                                    Suspek Penyakit Akibat Kerja:{' '}
                                    <span className="text-foreground">{kunjunganData.catatanTambahan.suspekPak}</span>
                                </li>
                                <li>
                                    Frekuensi per Siklus:{' '}
                                    <span className="text-foreground">
                                        {kunjunganData.catatanTambahan.frekuensiSiklus}
                                    </span>
                                </li>
                                <li>
                                    Tindakan Rehabilitasi:{' '}
                                    <span className="text-foreground">
                                        {kunjunganData.catatanTambahan.tindakanRehabilitasi}
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </CardContent>
                </Card>

                {/* Card Tindakan Medis */}
                <Card className="gap-0 overflow-hidden py-0 shadow-none bg-muted/20">
                    <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                        <Activity className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Tindakan Medis</CardTitle>
                    </CardHeader>

                    <CardContent className="p-2">
                        <div className="space-y-3 rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed">
                            {tindakanMedisData.map((item, index) => (
                                <div key={item.id} className="space-y-1">
                                    <p className="font-semibold text-foreground">
                                        {index + 1}. {item.nama}
                                    </p>
                                    <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                        <li>
                                            Petugas : <span className="text-foreground">{item.petugas}</span>
                                        </li>
                                        <li>
                                            Ket : <span className="text-foreground">{item.keterangan}</span>
                                        </li>
                                        <li>
                                            Waktu : <span className="text-foreground">{item.waktu}</span>
                                        </li>
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Card e Resep */}
                <Card className="gap-0 overflow-hidden py-0 shadow-none bg-muted/20">
                    <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                        <Pill className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">e Resep</CardTitle>
                    </CardHeader>

                    <CardContent className="p-2">
                        <div className="space-y-3 rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed">
                            {eResepData.map((item) => (
                                <div key={item.id} className="space-y-0.5">
                                    <p className="font-medium text-foreground">{item.resep}</p>
                                    <p className="pl-4 text-muted-foreground">{item.signa}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* KOLOM KANAN */}
            <div className="flex min-w-0 flex-col gap-3">
                {/* Card Catatan Penting */}
                <Card className="gap-0 overflow-hidden border-red-200/80 py-0 shadow-none bg-muted/20">
                    <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                        <AlertTriangle className="size-4 shrink-0 text-red-600" />
                        <CardTitle className="text-sm font-semibold text-red-700">Catatan Penting</CardTitle>
                    </CardHeader>

                    <CardContent className="p-2">
                        <div className="rounded-lg border border-red-200/80 bg-red-50/40 p-3 text-xs leading-relaxed text-red-900">
                            {catatanPentingData}
                        </div>
                    </CardContent>
                </Card>

                {/* Card Diagnosis */}
                <Card className="gap-0 overflow-hidden py-0 shadow-none bg-muted/20">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                        <CardTitle className="text-sm font-semibold">Diagnosis</CardTitle>
                        <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="rounded-md text-[11px] font-medium">
                                Dokter
                            </Badge>
                            <Badge variant="secondary" className="rounded-md text-[11px] font-medium">
                                Coding
                            </Badge>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-2 p-2">
                        {diagnosisData.map((diag) => (
                            <div
                                key={`${diag.urutan}-${diag.kode}`}
                                className="flex items-center gap-2.5 rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed"
                            >
                                <Badge
                                    variant="secondary"
                                    className={cn(
                                        'h-5 shrink-0 rounded px-1.5 font-mono text-[11px] font-semibold',
                                        diag.urutan === 1
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-muted text-muted-foreground',
                                    )}
                                >
                                    #{diag.urutan}
                                </Badge>
                                <span className="truncate font-medium text-foreground">
                                    {diag.kode} - {diag.nama} ({diag.tipe})
                                </span>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Card Prosedur (ICD 9) */}
                <Card className="gap-0 overflow-hidden py-0 shadow-none bg-muted/20">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                        <CardTitle className="text-sm font-semibold">Prosedur (ICD 9)</CardTitle>
                        <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="rounded-md text-[11px] font-medium">
                                Dokter
                            </Badge>
                            <Badge variant="secondary" className="rounded-md text-[11px] font-medium">
                                Coding
                            </Badge>
                        </div>
                    </CardHeader>

                    <CardContent className="p-2">
                        <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed">
                            <span className="font-medium text-foreground">{prosedurData.nama}</span>
                            <Badge
                                variant="secondary"
                                className="rounded bg-slate-100 font-mono text-[11px] font-semibold text-slate-700"
                            >
                                {prosedurData.kode}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                {/* Card SEP & Tarif */}
                <Card className="gap-0 overflow-hidden py-0 shadow-none bg-muted/20">
                    <CardHeader className="px-2 py-2">
                        <CardTitle className="font-mono text-xs font-semibold tracking-tight text-foreground">
                            SEP: {sepData.nomor}
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-2">
                        <div className="rounded-lg border bg-muted/50 p-3">
                            <p className="text-[11px] text-muted-foreground">Tarif Rumah Sakit</p>
                            <p className="mt-0.5 text-sm font-bold text-foreground">{sepData.tarifRs}</p>
                        </div>

                        <div className="rounded-lg border border-red-200/80 bg-red-50/40 p-3">
                            <p className="text-[11px] text-red-700/80">Tarif InaCBG&apos;s</p>
                            <p className="mt-0.5 text-sm font-bold text-red-600">{sepData.tarifInaCbg}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
