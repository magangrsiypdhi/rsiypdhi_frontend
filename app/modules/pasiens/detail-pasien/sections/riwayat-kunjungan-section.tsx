import { format } from 'date-fns'
import { AlertTriangle, FileSpreadsheet, History } from 'lucide-react'
import { Fragment, useState } from 'react'

import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible'
import { Field, FieldLabel } from '~/components/ui/field'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from '~/components/ui/item'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn } from '~/lib/utils'

import { Activity, FileText, Pill, Receipt, Stethoscope } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog'

type VisitType = 'RI' | 'RJ' | 'UGD'

type Visit = {
    id: string
    visitedAt: string
    unit: string
    doctor: string
    number: string
    type: VisitType
    isMyDoctor?: boolean
}

const visits: Visit[] = [
    {
        id: '1',
        visitedAt: '2026-11-30T08:05',
        unit: 'Poli Penyakit Dalam',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RJ-20261130-0014',
        type: 'RJ',
        isMyDoctor: true,
    },
    {
        id: '2',
        visitedAt: '2026-10-12T09:15',
        unit: 'Poli Umum',
        doctor: 'dr. Sinta Maharani',
        number: 'RJ-20261012-0089',
        type: 'RJ',
    },
    {
        id: '3',
        visitedAt: '2026-07-18T14:30',
        unit: 'Bangsal Cempaka 3B',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RI-20260718-0005',
        type: 'RI',
        isMyDoctor: true,
    },
    {
        id: '4',
        visitedAt: '2026-07-18T11:10',
        unit: 'UGD',
        doctor: 'dr. Reza Mahendra',
        number: 'RJ-20260718-0002',
        type: 'UGD',
    },
    {
        id: '5',
        visitedAt: '2026-06-05T10:20',
        unit: 'Poli Jantung dan Pembuluh Darah',
        doctor: 'dr. Budi Santoso, Sp.JP',
        number: 'RJ-20260605-0031',
        type: 'RJ',
    },
    {
        id: '6',
        visitedAt: '2026-04-22T13:00',
        unit: 'Poli Penyakit Dalam',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RJ-20260422-0040',
        type: 'RJ',
        isMyDoctor: true,
    },
    {
        id: '7',
        visitedAt: '2026-03-14T08:45',
        unit: 'Poli Mata',
        doctor: 'dr. Nadia Kusuma, Sp.M',
        number: 'RJ-20260314-0019',
        type: 'RJ',
    },
    {
        id: '8',
        visitedAt: '2026-02-09T16:20',
        unit: 'UGD',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RJ-20260209-0007',
        type: 'UGD',
        isMyDoctor: true,
    },
    {
        id: '9',
        visitedAt: '2026-02-09T18:05',
        unit: 'Bangsal Melati 2A',
        doctor: 'dr. Hendra Wijaya, Sp.PD',
        number: 'RI-20260209-0003',
        type: 'RI',
        isMyDoctor: true,
    },
    {
        id: '10',
        visitedAt: '2026-01-21T09:50',
        unit: 'Poli Paru',
        doctor: 'dr. Agung Pratama, Sp.P',
        number: 'RJ-20260121-0024',
        type: 'RJ',
    },
]

const legend = [
    { label: 'RI', className: 'bg-emerald-500 border-emerald-500' },
    { label: 'RJ', className: 'bg-background border-border' },
    { label: 'UGD', className: 'bg-red-500 border-red-500' },
    { label: 'Dokter Aktif', className: 'bg-yellow-300 border-amber-400' },
]

const stripe: Record<VisitType, string> = {
    RI: 'border-l-emerald-500',
    RJ: 'border-l-transparent',
    UGD: 'border-l-red-500',
}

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

export function RiwayatKunjunganSection() {
    const [onlyMine, setOnlyMine] = useState(false)
    const data = onlyMine ? visits.filter((v) => v.isMyDoctor) : visits

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden bg-muted/30 py-0 shadow-none">
            {/* Header */}
            <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 px-3 py-2">
                <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
                    <History className="size-4 shrink-0 font-semibold text-muted-foreground" />
                    <span className="font-semibold">Riwayat Kunjungan</span>
                </CardTitle>

                <Field orientation="horizontal" className="w-auto items-center gap-1.5">
                    <Checkbox
                        id="dokter-saya"
                        checked={onlyMine}
                        onCheckedChange={(v) => setOnlyMine(v === true)}
                        className="cursor-pointer"
                    />
                    <FieldLabel htmlFor="dokter-saya" className="w-auto cursor-pointer select-none text-xs font-normal">
                        Dokter Saya
                    </FieldLabel>
                </Field>
            </CardHeader>

            {/* Legend */}
            <div className="flex shrink-0 flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-xs">
                {legend.map((l) => (
                    <span key={l.label} className="flex items-center gap-1">
                        <span className={cn('size-3 rounded-[3px] border', l.className)} />
                        {l.label}
                    </span>
                ))}
            </div>

            {/* Kepala kolom */}
            <div className="flex shrink-0 items-center justify-between border-y px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <span>Tanggal / Unit</span>
                <span>Rawat</span>
            </div>

            {/* Daftar */}
            <ScrollArea className="min-h-0 flex-1">
                <ItemGroup className="gap-0">
                    {data.map((v, i) => (
                        <Fragment key={v.id}>
                            <Collapsible>
                                <CollapsibleTrigger render={<div className="cursor-pointer select-none" />}>
                                    <Item
                                        variant="default"
                                        size="xs"
                                        className={cn(
                                            'items-start rounded-none border-0 border-l-11 px-3 py-2 transition-colors pr-6',
                                            stripe[v.type],
                                            v.isMyDoctor ? 'bg-yellow-300 hover:bg-yellow-300/90' : 'hover:bg-muted/50',
                                        )}
                                    >
                                        <ItemContent className="min-w-0 gap-0.5 py-2">
                                            <div className="flex items-center justify-between">
                                                <div className="">
                                                    <span className="text-sm mb-1 text-muted-foreground underline underline-offset-2">
                                                        {format(new Date(v.visitedAt), 'yyyy-MM-dd HH:mm')}
                                                    </span>
                                                    <ItemTitle className="font-semibold text-foreground">
                                                        {v.unit}
                                                    </ItemTitle>
                                                    <ItemDescription className="text-muted-foreground">
                                                        {v.doctor}
                                                    </ItemDescription>
                                                </div>

                                                <Badge
                                                    variant="outline"
                                                    className="h-5 rounded-full border-emerald-200 bg-emerald-50 px-2 text-xs font-medium text-emerald-700"
                                                >
                                                    {v.number.split('-')[0]}
                                                </Badge>
                                            </div>

                                            <CollapsibleContent className="mt-3 rounded-md bg-[#f7f7f7] px-4 text-xs leading-relaxed text-foreground">
                                                <div className="divide-y divide-border">
                                                    {/* Tombol + Icon Dokumen untuk membuka Dialog */}
                                                    {v.type === 'RI' && (
                                                        <div
                                                            className="flex items-center justify-between py-3"
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <Dialog>
                                                                <DialogTrigger
                                                                    render={
                                                                        <Button
                                                                            className="w-full"
                                                                            variant="outline"
                                                                            size="sm"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation()
                                                                            }}
                                                                        />
                                                                    }
                                                                >
                                                                    <FileText className="size-3.5 shrink-0" />
                                                                    <span>Lihat Dokumen</span>
                                                                </DialogTrigger>

                                                                <DialogContent
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    className="max-h-[85vh] overflow-y-auto sm:max-w-5xl"
                                                                >
                                                                    <DialogHeader className="border-b pb-3 text-left">
                                                                        <div className="flex items-center gap-2">
                                                                            <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                                                                                Rawat Inap
                                                                            </Badge>
                                                                            <span className="font-mono text-xs text-muted-foreground">
                                                                                RI-20260718-0005
                                                                            </span>
                                                                        </div>
                                                                        <DialogTitle className="pt-1 text-base">
                                                                            Resume Medis Rawat Inap
                                                                        </DialogTitle>
                                                                        <DialogDescription className="text-xs">
                                                                            Bangsal Cempaka 3B • DPJP: dr. Hendra
                                                                            Wijaya, Sp.PD
                                                                        </DialogDescription>
                                                                    </DialogHeader>

                                                                    <div className="space-y-2.5 py-2 text-xs leading-relaxed">
                                                                        {/* Card Informasi Masuk, Keluar & Ruang */}
                                                                        <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                                                                            <CardHeader className="px-2 py-2">
                                                                                <CardTitle className="text-sm font-semibold">
                                                                                    Informasi Rawat &amp; Ruang
                                                                                </CardTitle>
                                                                            </CardHeader>
                                                                            <CardContent className="grid grid-cols-2 gap-3 px-3 pb-3 pt-1 sm:grid-cols-3">
                                                                                <div>
                                                                                    <p className="text-muted-foreground">
                                                                                        Tanggal Masuk
                                                                                    </p>
                                                                                    <p className="font-medium text-foreground">
                                                                                        2026-07-18 14:30
                                                                                    </p>
                                                                                </div>
                                                                                <div>
                                                                                    <p className="text-muted-foreground">
                                                                                        Tanggal Keluar
                                                                                    </p>
                                                                                    <p className="font-medium text-foreground">
                                                                                        2026-07-21 10:00
                                                                                    </p>
                                                                                </div>
                                                                                <div>
                                                                                    <p className="text-muted-foreground">
                                                                                        Keadaan Pulang
                                                                                    </p>
                                                                                    <p className="font-medium text-emerald-700">
                                                                                        Membaik
                                                                                    </p>
                                                                                </div>
                                                                                <div className="col-span-2 sm:col-span-3">
                                                                                    <p className="text-muted-foreground">
                                                                                        Ruang / Kamar
                                                                                    </p>
                                                                                    <p className="font-medium text-foreground">
                                                                                        Bangsal Cempaka 3B No. 04
                                                                                    </p>
                                                                                </div>
                                                                            </CardContent>
                                                                        </Card>

                                                                        {/* Card Ringkasan Perjalanan Penyakit */}
                                                                        <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                                                                            <CardHeader className="px-2 py-2">
                                                                                <CardTitle className="text-sm font-semibold">
                                                                                    Ringkasan Perjalanan Penyakit
                                                                                </CardTitle>
                                                                            </CardHeader>
                                                                            <CardContent className="px-3 pb-3 pt-1 text-muted-foreground">
                                                                                Pasien masuk dengan keluhan nyeri ulu
                                                                                hati hebat, mual, dan tidak dapat masuk
                                                                                asupan oral sejak 3 hari lalu. Kondisi
                                                                                membaik setelah terapi cairan, PPI
                                                                                intravena, dan edukasi diet lambung.
                                                                            </CardContent>
                                                                        </Card>

                                                                        {/* Card Diagnosa Masuk & Diagnosa Akhir */}
                                                                        <div className="grid gap-2.5 sm:grid-cols-2">
                                                                            <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                                                                                <CardHeader className="px-2 py-2">
                                                                                    <CardTitle className="text-sm font-semibold">
                                                                                        Diagnosa Masuk
                                                                                    </CardTitle>
                                                                                </CardHeader>
                                                                                <CardContent className="px-3 pb-3 pt-1 text-muted-foreground">
                                                                                    K29.1 Other acute gastritis
                                                                                </CardContent>
                                                                            </Card>

                                                                            <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                                                                                <CardHeader className="px-2 py-2">
                                                                                    <CardTitle className="text-sm font-semibold">
                                                                                        Diagnosa Akhir
                                                                                    </CardTitle>
                                                                                </CardHeader>
                                                                                <CardContent className="px-3 pb-3 pt-1">
                                                                                    <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                                                        <li>
                                                                                            K30 Functional dyspepsia
                                                                                            (Primary)
                                                                                        </li>
                                                                                        <li>
                                                                                            K21.9 Gastro-esophageal
                                                                                            reflux disease without
                                                                                            esophagitis (Secondary)
                                                                                        </li>
                                                                                    </ul>
                                                                                </CardContent>
                                                                            </Card>
                                                                        </div>

                                                                        {/* Card Pemeriksaan Fisik */}
                                                                        <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                                                                            <CardHeader className="px-2 py-2">
                                                                                <CardTitle className="text-sm font-semibold">
                                                                                    Pemeriksaan Fisik
                                                                                </CardTitle>
                                                                            </CardHeader>
                                                                            <CardContent className="px-3 pb-3 pt-1 text-muted-foreground">
                                                                                TD: 128/82 mmHg | Nadi: 84 x/mnt | Suhu:
                                                                                36.7 °C | RR: 18 x/mnt | SpO2: 99% |
                                                                                Nyeri tekan epigastrium (+).
                                                                            </CardContent>
                                                                        </Card>

                                                                        {/* Card Hasil Penunjang */}
                                                                        <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                                                                            <CardHeader className="px-2 py-2">
                                                                                <CardTitle className="text-sm font-semibold">
                                                                                    Hasil Penunjang (Lab / Radiologi)
                                                                                </CardTitle>
                                                                            </CardHeader>
                                                                            <CardContent className="px-3 pb-3 pt-1">
                                                                                <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                                                    <li>
                                                                                        Darah Lengkap: Hb 13.8 g/dL,
                                                                                        Leukosit 7.400/uL, Trombosit
                                                                                        265.000/uL
                                                                                    </li>
                                                                                    <li>
                                                                                        EKG 12 Lead: Sinus rhythm, HR 82
                                                                                        bpm, normal axis
                                                                                    </li>
                                                                                </ul>
                                                                            </CardContent>
                                                                        </Card>

                                                                        {/* Card Tindakan & Prosedur + Terapi / Obat Pulang */}
                                                                        <div className="grid gap-2.5 sm:grid-cols-2">
                                                                            <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                                                                                <CardHeader className="px-2 py-2">
                                                                                    <CardTitle className="text-sm font-semibold">
                                                                                        Tindakan &amp; Prosedur
                                                                                    </CardTitle>
                                                                                </CardHeader>
                                                                                <CardContent className="px-3 pb-3 pt-1">
                                                                                    <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                                                        <li>
                                                                                            Pemeriksaan Dokter Spesialis
                                                                                            Penyakit Dalam (TND-001)
                                                                                        </li>
                                                                                        <li>
                                                                                            Pemeriksaan EKG 12 Lead
                                                                                            (TND-014)
                                                                                        </li>
                                                                                        <li>
                                                                                            [89.52] Electrocardiogram
                                                                                        </li>
                                                                                    </ul>
                                                                                </CardContent>
                                                                            </Card>

                                                                            <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                                                                                <CardHeader className="px-2 py-2">
                                                                                    <CardTitle className="text-sm font-semibold">
                                                                                        Terapi / Obat Pulang
                                                                                    </CardTitle>
                                                                                </CardHeader>
                                                                                <CardContent className="px-3 pb-3 pt-1">
                                                                                    <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                                                                        <li>
                                                                                            R/ Omeprazole 20 mg Caps No.
                                                                                            XX — S 2 dd 1 caps
                                                                                        </li>
                                                                                        <li>
                                                                                            R/ Sucralfate Suspensi 100
                                                                                            mL Fls No. I — S 3 dd 1 Cth
                                                                                        </li>
                                                                                        <li>
                                                                                            R/ Domperidone 10 mg Tab No.
                                                                                            XV — S 3 dd 1 tab
                                                                                        </li>
                                                                                    </ul>
                                                                                </CardContent>
                                                                            </Card>
                                                                        </div>

                                                                        {/* Card Instruksi Pulang & Catatan Penting */}
                                                                        <Card className="gap-0 overflow-hidden border-yellow-200 bg-yellow-50/60 py-0 shadow-none">
                                                                            <CardHeader className="px-2 py-2">
                                                                                <CardTitle className="text-sm font-semibold text-yellow-950">
                                                                                    Instruksi Pulang &amp; Catatan
                                                                                    Penting
                                                                                </CardTitle>
                                                                            </CardHeader>
                                                                            <CardContent className="px-3 pb-3 pt-1 text-yellow-950">
                                                                                Alergi Amoxicillin (ruam kulit &amp;
                                                                                gatal). Hindari obat golongan NSAID
                                                                                tanpa proteksi lambung, makan porsi
                                                                                kecil tapi sering, dan kontrol poli
                                                                                sesuai jadwal.
                                                                            </CardContent>
                                                                        </Card>
                                                                    </div>
                                                                </DialogContent>
                                                            </Dialog>
                                                        </div>
                                                    )}

                                                    {/* SOAP */}
                                                    <section className="py-4">
                                                        <div className="mb-2 flex items-center gap-2">
                                                            <Stethoscope className="size-4 text-muted-foreground" />
                                                            <h4 className="font-semibold">SOAP</h4>
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <p>
                                                                <span className="font-semibold">S:</span>{' '}
                                                                {kunjunganData.soap.s}
                                                            </p>
                                                            <p>
                                                                <span className="font-semibold">O:</span>{' '}
                                                                {kunjunganData.soap.o}
                                                            </p>
                                                            <p>
                                                                <span className="font-semibold">A:</span>{' '}
                                                                {kunjunganData.soap.a}
                                                            </p>
                                                            <p>
                                                                <span className="font-semibold">P:</span>{' '}
                                                                {kunjunganData.soap.p}
                                                            </p>
                                                        </div>
                                                    </section>

                                                    {/* Catatan Penting */}
                                                    <section className="py-4">
                                                        <div className="mb-2 flex items-center gap-2 text-red-700">
                                                            <AlertTriangle className="size-4" />
                                                            <h4 className="font-semibold">Catatan Penting</h4>
                                                        </div>
                                                        <p className="text-foreground">{catatanPentingData}</p>
                                                    </section>

                                                    {/* Diagnosis */}
                                                    <section className="py-4">
                                                        <div className="mb-2 flex items-center gap-2">
                                                            <FileSpreadsheet className="size-4 text-muted-foreground" />
                                                            <h4 className="font-semibold">Diagnosis</h4>
                                                        </div>
                                                        <div className="space-y-1.5">
                                                            {diagnosisData.map((d) => (
                                                                <p key={d.kode}>
                                                                    {d.urutan}. [{d.kode}] {d.nama} ({d.tipe})
                                                                </p>
                                                            ))}
                                                        </div>
                                                    </section>

                                                    {/* Prosedur */}
                                                    <section className="py-4">
                                                        <div className="mb-2 flex items-center gap-2">
                                                            <Activity className="size-4 text-muted-foreground" />
                                                            <h4 className="font-semibold">Prosedur</h4>
                                                        </div>
                                                        <p>
                                                            [{prosedurData.kode}] {prosedurData.nama}
                                                        </p>
                                                    </section>

                                                    {/* Tindakan Medis */}
                                                    <section className="py-4">
                                                        <div className="mb-2 flex items-center gap-2">
                                                            <Activity className="size-4 text-muted-foreground" />
                                                            <h4 className="font-semibold">Tindakan Medis</h4>
                                                        </div>
                                                        <div className="space-y-2">
                                                            {tindakanMedisData.map((t) => (
                                                                <div key={t.id}>
                                                                    <p className="font-medium">{t.nama}</p>
                                                                    <p className="text-[11px] text-muted-foreground">
                                                                        {t.petugas} • {t.waktu}
                                                                    </p>
                                                                    <p className="text-muted-foreground">
                                                                        {t.keterangan}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </section>

                                                    {/* e-Resep */}
                                                    <section className="py-3">
                                                        <div className="mb-2 flex items-center gap-2">
                                                            <Pill className="size-4 text-muted-foreground" />
                                                            <h4 className="font-semibold">e-Resep</h4>
                                                        </div>
                                                        <div className="space-y-2">
                                                            {eResepData.map((rx) => (
                                                                <div key={rx.id}>
                                                                    <p className="font-medium">{rx.resep}</p>
                                                                    <p className="pl-3 text-muted-foreground">
                                                                        {rx.signa}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </section>

                                                    {/* Catatan Tambahan */}
                                                    <section className="py-3">
                                                        <div className="mb-2 flex items-center gap-2">
                                                            <FileText className="size-4 text-muted-foreground" />
                                                            <h4 className="font-semibold">Catatan Tambahan</h4>
                                                        </div>
                                                        <div className="space-y-1.5">
                                                            <p>
                                                                <span className="font-medium">
                                                                    Anjuran Rehabilitasi:
                                                                </span>{' '}
                                                                {kunjunganData.catatanTambahan.anjuranRehabilitasi}
                                                            </p>
                                                            <p>
                                                                <span className="font-medium">Evaluasi:</span>{' '}
                                                                {kunjunganData.catatanTambahan.evaluasi}
                                                            </p>
                                                            <p>
                                                                <span className="font-medium">Suspek PAK:</span>{' '}
                                                                {kunjunganData.catatanTambahan.suspekPak}
                                                            </p>
                                                            <p>
                                                                <span className="font-medium">Frekuensi Siklus:</span>{' '}
                                                                {kunjunganData.catatanTambahan.frekuensiSiklus}
                                                            </p>
                                                            <p>
                                                                <span className="font-medium">
                                                                    Tindakan Rehabilitasi:
                                                                </span>{' '}
                                                                {kunjunganData.catatanTambahan.tindakanRehabilitasi}
                                                            </p>
                                                        </div>
                                                    </section>

                                                    {/* SEP & Tarif */}
                                                    <section className="py-3">
                                                        <div className="mb-2 flex items-center gap-2">
                                                            <Receipt className="size-4 text-muted-foreground" />
                                                            <h4 className="font-semibold">SEP &amp; Tarif</h4>
                                                        </div>
                                                        <div className="space-y-1.5">
                                                            <p className="font-mono text-[11px]">
                                                                No. SEP: {sepData.nomor}
                                                            </p>
                                                            <p>Tarif RS: {sepData.tarifRs}</p>
                                                            <p className="font-semibold text-red-600">
                                                                Tarif INA-CBG: {sepData.tarifInaCbg}
                                                            </p>
                                                        </div>
                                                    </section>
                                                </div>
                                            </CollapsibleContent>
                                        </ItemContent>
                                    </Item>
                                </CollapsibleTrigger>
                            </Collapsible>
                            {i < data.length - 1 && <ItemSeparator className="my-0" />}
                        </Fragment>
                    ))}

                    {data.length === 0 && (
                        <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                            Belum ada kunjungan dari dokter Anda.
                        </p>
                    )}
                </ItemGroup>
            </ScrollArea>
        </Card>
    )
}
