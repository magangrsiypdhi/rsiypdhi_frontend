import { Save, Plus, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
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
import { Field, FieldTitle } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import {
    entryCardBaseClass,
    entryCardHeaderClass,
    type IdentitasPasien,
    type PosisiPasien,
    type RawatType,
} from '../type/detail-pasien.types'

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
    { label: 'Nadi', value: '76', unit: 'x/mnt' },
    { label: 'Resp', value: '20', unit: 'x/mnt' },
    { label: 'BB', value: '', unit: 'kg' },
    { label: 'TB', value: '', unit: 'cm' },
    { label: 'LK', value: '', unit: 'cm' },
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

export type AssesmentAwalData = {
    risikoTinggi: boolean
    metodeAnamnesa: 'auto' | 'allo'
    alatBantu: 'tidak' | 'tongkat' | 'kursi-roda'
    cacatTubuh: 'tidak' | 'ada'
    nyeri: 'tidak' | 'ya'
    edukasi: 'tidak' | 'ada'
    edukasiDetail: string
    sholat: 'berdiri' | 'duduk' | 'berbaring'
    diagnosaSpiritual: 'standar' | 'bimbingan' | 'lainnya'
    spiritualLainnya: string
    psikologis: 'tenang' | 'cemas' | 'takut' | 'marah' | 'sedih'
    bunuhDiri: boolean
    masalahPerilaku: boolean
    tinggal: 'sendiri' | 'keluarga' | 'lainnya'
    tinggalLainnya: string
    ekonomi: 'baik' | 'cukup' | 'kurang'
    kondisiKhusus: boolean
    rujukAhliGizi: boolean
    daftarDiagnosa: DiagnosisKeperawatan[]
}

type AssesmentAwalTabProps = {
    pasienId?: string
    perawatan?: RawatType
    identitas?: IdentitasPasien
    posisi?: PosisiPasien
    onSaveSuccess?: (data: AssesmentAwalData) => void
    onCancel?: () => void
    onOpenLab?: () => void
    onNotify?: (text: string, variant?: 'success' | 'error') => void
}

const inputSurfaceClass =
    'h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white'

const textareaSurfaceClass =
    'resize-none border-[#DCE6E3] bg-[#F0F5F4] px-2.5 py-1.5 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white'

const tealActionOutlineClass =
    'h-7 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]'

const neutralOutlineBtnClass =
    'h-7 border-[#DCE6E3] bg-white px-2.5 text-[10px] font-medium text-[#475569] hover:bg-[#F0F5F4] hover:text-[#0F172A]'

export default function AssesmentAwalTab({
    pasienId,
    perawatan = 'RJ',
    identitas,
    onSaveSuccess,
    onCancel,
    onOpenLab,
    onNotify,
}: AssesmentAwalTabProps) {
    const noRm = identitas?.NO_RM || pasienId || '-'
    const namaPasien = identitas?.NAME || 'Pasien Tanpa Nama'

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
        setDaftarDiagnosa((prev) => [
            ...prev,
            { kode: kodeDiagnosa.trim() || '-', diagnosis: diagnosaKeperawatan.trim() },
        ])
        setKodeDiagnosa('')
        setDiagnosaKeperawatan('')
    }

    const hapusDiagnosa = (indexToRemove: number) => {
        setDaftarDiagnosa((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    }

    const handleSimpan = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const payload: AssesmentAwalData = {
            risikoTinggi,
            metodeAnamnesa,
            alatBantu,
            cacatTubuh,
            nyeri,
            edukasi,
            edukasiDetail,
            sholat,
            diagnosaSpiritual,
            spiritualLainnya,
            psikologis,
            bunuhDiri,
            masalahPerilaku,
            tinggal,
            tinggalLainnya,
            ekonomi,
            kondisiKhusus,
            rujukAhliGizi,
            daftarDiagnosa,
        }

        if (onSaveSuccess) {
            onSaveSuccess(payload)
        } else {
            onNotify?.('Data asesmen awal berhasil disimpan.', 'success')
        }
    }

    return (
        <form onSubmit={handleSimpan} className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden select-none">
            {/* SUB HEADER RINGKAS TAB ASESMEN AWAL */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DCE6E3] bg-[#F9FBFA] px-3 py-1.5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#0F172A]">
                        Asesmen Awal {perawatan === 'RI' ? 'Rawat Inap' : 'Rawat Jalan'}
                    </span>
                    <Badge
                        variant="outline"
                        className={
                            risikoTinggi
                                ? 'h-5 px-2 text-[10px] font-semibold border-[#DC2626]/30 bg-[#DC2626]/10 text-[#B91C1C]'
                                : 'h-5 px-2 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]'
                        }
                    >
                        {risikoTinggi ? 'Risiko Tinggi' : 'Risiko Rendah'}
                    </Badge>
                    <span className="font-mono text-[11px] text-[#475569]">
                        {noRm} · <span className="font-sans font-medium text-[#0F172A]">{namaPasien}</span>
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Label
                        className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md border text-[11px] cursor-pointer transition-colors ${
                            risikoTinggi
                                ? 'border-[#DC2626]/35 bg-[#DC2626]/10 text-[#B91C1C] font-semibold'
                                : 'border-[#DCE6E3] bg-white text-[#475569] font-normal'
                        }`}
                    >
                        <Checkbox
                            checked={risikoTinggi}
                            onCheckedChange={(checked) => setRisikoTinggi(checked === true)}
                            className="h-3.5 w-3.5"
                        />
                        <span>Risiko Tinggi</span>
                    </Label>
                    <Button type="button" variant="outline" size="xs" className={tealActionOutlineClass}>
                        Rekonsiliasi Obat
                    </Button>
                </div>
            </div>

            {/* KONTEN UTAMA SCROLLABLE 3 KOLOM */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
                <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
                    {/* Kolom 1 */}
                    <div className="flex flex-col gap-3">
                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={`${entryCardHeaderClass} flex-row items-center justify-between gap-2`}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Pengkajian Keperawatan
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Anamnesa dan pemeriksaan fisik
                                    </CardDescription>
                                </div>
                                <CardAction>
                                    <Button type="button" variant="outline" size="xs" className={tealActionOutlineClass}>
                                        Subjektif Terakhir
                                    </Button>
                                </CardAction>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3">
                                {subjektifFields.map((field) => (
                                    <Field key={field.label} className="gap-1">
                                        <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                            {field.label}
                                        </FieldTitle>
                                        <Textarea
                                            rows={2}
                                            defaultValue={field.value}
                                            className={textareaSurfaceClass}
                                        />
                                    </Field>
                                ))}

                                <Separator className="bg-[#DCE6E3]" />

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Metode Anamnesa
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Tabs
                                            value={metodeAnamnesa}
                                            onValueChange={(v) => setMetodeAnamnesa(v as 'auto' | 'allo')}
                                        >
                                            <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="auto"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Auto Anamnesa
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="allo"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Allo Anamnesa
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        {metodeAnamnesa === 'allo' ? (
                                            <Input
                                                className={`flex-1 ${inputSurfaceClass}`}
                                                placeholder="Sebutkan sumber anamnesa"
                                            />
                                        ) : null}
                                    </div>
                                </Field>

                                <div className="rounded-md border border-[#DCE6E3] bg-[#EEF4F2]/60 p-2.5">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                                        Vital Sign
                                    </p>
                                    <div className="mt-2 grid grid-cols-2 gap-2">
                                        {vitalSignFields.map((field) => (
                                            <Field key={field.label} className="gap-1">
                                                <div className="flex items-center justify-between">
                                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                                        {field.label}
                                                    </FieldTitle>
                                                    {field.unit ? (
                                                        <span className="text-[10px] text-[#475569]/75">
                                                            {field.unit}
                                                        </span>
                                                    ) : null}
                                                </div>
                                                <Input
                                                    defaultValue={field.value}
                                                    placeholder="-"
                                                    className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px] text-[#0F172A] shadow-none"
                                                />
                                            </Field>
                                        ))}
                                    </div>
                                </div>

                                <Separator className="bg-[#DCE6E3]" />

                                <div className="flex flex-col gap-2.5">
                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                            Alat Bantu
                                        </FieldTitle>
                                        <Tabs
                                            value={alatBantu}
                                            onValueChange={(v) => setAlatBantu(v as typeof alatBantu)}
                                            className="w-full"
                                        >
                                            <TabsList className="grid w-full grid-cols-3 h-7 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="tidak"
                                                    className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Tidak
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="tongkat"
                                                    className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Tongkat
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="kursi-roda"
                                                    className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Kursi Roda
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                    </Field>

                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                            Cacat Tubuh
                                        </FieldTitle>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Tabs
                                                value={cacatTubuh}
                                                onValueChange={(v) => setCacatTubuh(v as 'tidak' | 'ada')}
                                            >
                                                <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                                    <TabsTrigger
                                                        value="tidak"
                                                        className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Tidak
                                                    </TabsTrigger>
                                                    <TabsTrigger
                                                        value="ada"
                                                        className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Ada
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                            {cacatTubuh === 'ada' ? (
                                                <Input
                                                    className={`flex-1 ${inputSurfaceClass}`}
                                                    placeholder="Sebutkan cacat tubuh"
                                                />
                                            ) : null}
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="xs"
                                                className={tealActionOutlineClass}
                                            >
                                                Isi ADL
                                            </Button>
                                        </div>
                                    </Field>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Asesmen Spiritual Tambahan
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Kebutuhan spiritual pasien
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 p-3">
                                {spiritualTambahan.map((item) => (
                                    <Label
                                        key={item}
                                        className="flex items-start gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer"
                                    >
                                        <Checkbox className="mt-0.5 h-3.5 w-3.5" />
                                        <span>{item}</span>
                                    </Label>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Kolom 2 */}
                    <div className="flex flex-col gap-3">
                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Nyeri &amp; Kebutuhan Edukasi
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Penilaian nyeri dan edukasi pasien
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3">
                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">Nyeri</FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Tabs value={nyeri} onValueChange={(v) => setNyeri(v as 'tidak' | 'ya')}>
                                            <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="tidak"
                                                    className="h-6 px-3 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Tidak
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="ya"
                                                    className="h-6 px-3 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Ya
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            className={tealActionOutlineClass}
                                        >
                                            Tampilkan Nyeri
                                        </Button>
                                    </div>
                                </Field>

                                <Separator className="bg-[#DCE6E3]" />

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Kebutuhan Edukasi
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Tabs value={edukasi} onValueChange={(v) => setEdukasi(v as 'tidak' | 'ada')}>
                                            <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="tidak"
                                                    className="h-6 px-3 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Tidak
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="ada"
                                                    className="h-6 px-3 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Ada
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        {edukasi === 'ada' ? (
                                            <Input
                                                className={`flex-1 ${inputSurfaceClass}`}
                                                placeholder="Sebutkan kebutuhan edukasi"
                                                value={edukasiDetail}
                                                onChange={(event) => setEdukasiDetail(event.target.value)}
                                            />
                                        ) : null}
                                    </div>
                                </Field>
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Pengkajian Spiritual
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Ibadah dan bimbingan spiritual
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3">
                                <div className="flex flex-col gap-1.5">
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox defaultChecked className="h-3.5 w-3.5" />
                                        Baligh
                                    </Label>
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox defaultChecked className="h-3.5 w-3.5" />
                                        Thoharoh dengan Berwudhu
                                    </Label>
                                </div>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">Sholat</FieldTitle>
                                    <Tabs
                                        value={sholat}
                                        onValueChange={(v) => setSholat(v as typeof sholat)}
                                        className="w-full"
                                    >
                                        <TabsList className="grid w-full grid-cols-3 h-7 bg-[#DCE6E3]/70 p-0.5">
                                            <TabsTrigger
                                                value="berdiri"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Berdiri
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="duduk"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Duduk
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="berbaring"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Berbaring
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </Field>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Diagnosis Spiritual
                                    </FieldTitle>
                                    <div className="grid gap-1 rounded-md bg-[#DCE6E3]/70 p-0.5">
                                        {(
                                            [
                                                { id: 'standar', label: 'Bisa Melakukan Ibadah Standar' },
                                                { id: 'bimbingan', label: 'Perlu Bimbingan' },
                                                { id: 'lainnya', label: 'Lainnya' },
                                            ] as const
                                        ).map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setDiagnosaSpiritual(opt.id)}
                                                className={`rounded px-2.5 py-1 text-left text-[10px] font-medium transition-colors ${
                                                    diagnosaSpiritual === opt.id
                                                        ? 'bg-[#0F766E] text-white'
                                                        : 'text-[#475569] hover:text-[#0F172A]'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                    {diagnosaSpiritual === 'lainnya' ? (
                                        <Input
                                            className={inputSurfaceClass}
                                            placeholder="Sebutkan diagnosis spiritual"
                                            value={spiritualLainnya}
                                            onChange={(event) => setSpiritualLainnya(event.target.value)}
                                        />
                                    ) : null}
                                </Field>
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Asesmen Psikologis
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Kondisi emosional pasien
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3">
                                <Tabs
                                    value={psikologis}
                                    onValueChange={(v) => setPsikologis(v as typeof psikologis)}
                                    className="w-full"
                                >
                                    <TabsList className="grid w-full grid-cols-5 h-7 bg-[#DCE6E3]/70 p-0.5">
                                        {[
                                            { value: 'tenang', label: 'Tenang' },
                                            { value: 'cemas', label: 'Cemas' },
                                            { value: 'takut', label: 'Takut' },
                                            { value: 'marah', label: 'Marah' },
                                            { value: 'sedih', label: 'Sedih' },
                                        ].map((option) => (
                                            <TabsTrigger
                                                key={option.value}
                                                value={option.value}
                                                className="h-6 px-1 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                {option.label}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </Tabs>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox
                                            checked={bunuhDiri}
                                            onCheckedChange={(checked) => setBunuhDiri(checked === true)}
                                            className="h-3.5 w-3.5"
                                        />
                                        Kecenderungan Bunuh Diri
                                    </Label>
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox
                                            checked={masalahPerilaku}
                                            onCheckedChange={(checked) => setMasalahPerilaku(checked === true)}
                                            className="h-3.5 w-3.5"
                                        />
                                        Masalah Perilaku
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Status Psikososial dan Ekonomi
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Dukungan sosial dan ekonomi pasien
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3">
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox defaultChecked className="h-3.5 w-3.5" />
                                    Hubungan pasien dengan keluarga baik
                                </Label>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Tinggal di Rumah
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Tabs value={tinggal} onValueChange={(v) => setTinggal(v as typeof tinggal)}>
                                            <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="sendiri"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Sendiri
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="keluarga"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Keluarga
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="lainnya"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Lainnya
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        {tinggal === 'lainnya' ? (
                                            <Input
                                                className={`flex-1 ${inputSurfaceClass}`}
                                                placeholder="Sebutkan"
                                                value={tinggalLainnya}
                                                onChange={(event) => setTinggalLainnya(event.target.value)}
                                            />
                                        ) : null}
                                    </div>
                                </Field>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox defaultChecked className="h-3.5 w-3.5" />
                                        Bimbingan Spiritual: Motivasi Kesembuhan
                                    </Label>
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox defaultChecked className="h-3.5 w-3.5" />
                                        Bimbingan Ibadah
                                    </Label>
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox defaultChecked className="h-3.5 w-3.5" />
                                        Nilai Keyakinan / Kebudayaan: Tidak
                                    </Label>
                                </div>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Status Ekonomi
                                    </FieldTitle>
                                    <Tabs
                                        value={ekonomi}
                                        onValueChange={(v) => setEkonomi(v as typeof ekonomi)}
                                        className="w-full"
                                    >
                                        <TabsList className="grid w-full grid-cols-3 h-7 bg-[#DCE6E3]/70 p-0.5">
                                            <TabsTrigger
                                                value="baik"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Baik
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="cukup"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Cukup
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="kurang"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Kurang
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </Field>

                                <div className="flex flex-col gap-1.5">
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox className="h-3.5 w-3.5" />
                                        Riwayat Gangguan Jiwa
                                    </Label>
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox className="h-3.5 w-3.5" />
                                        Riwayat Keluarga Gangguan Jiwa
                                    </Label>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Skrining Gizi pada Dewasa
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Penilaian risiko malnutrisi
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 p-3">
                                {giziQuestions.map((question) => (
                                    <Label
                                        key={question}
                                        className="flex items-start gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer"
                                    >
                                        <Checkbox className="mt-0.5 h-3.5 w-3.5" />
                                        <span>{question}</span>
                                    </Label>
                                ))}

                                <Separator className="bg-[#DCE6E3] my-0.5" />

                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#DCE6E3] bg-[#F0F5F4] px-2.5 py-2">
                                    <div>
                                        <p className="text-[10px] text-[#475569]">Hasil Skrining Gizi</p>
                                        <p className="text-[11px] font-semibold text-[#0F172A]">
                                            0 · Tidak Beresiko Malnutrisi
                                        </p>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="h-5 px-2 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]"
                                    >
                                        Tidak Beresiko
                                    </Badge>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox
                                            checked={kondisiKhusus}
                                            onCheckedChange={(checked) => setKondisiKhusus(checked === true)}
                                            className="h-3.5 w-3.5"
                                        />
                                        Pasien Kondisi Khusus
                                    </Label>
                                    {kondisiKhusus ? (
                                        <Input className={`w-20 text-center ${inputSurfaceClass}`} defaultValue="0" />
                                    ) : null}
                                </div>

                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={rujukAhliGizi}
                                        onCheckedChange={(checked) => setRujukAhliGizi(checked === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Rekomendasi Rujuk Ahli Gizi
                                </Label>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Kolom 3 */}
                    <div className="flex flex-col gap-3">
                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">Risiko Jatuh</CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Penilaian risiko jatuh pasien
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 p-3">
                                {risikoJatuhQuestions.map((question) => (
                                    <Label
                                        key={question}
                                        className="flex items-start gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer"
                                    >
                                        <Checkbox className="mt-0.5 h-3.5 w-3.5" />
                                        <span>{question}</span>
                                    </Label>
                                ))}
                                <Label className="flex items-start gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox className="mt-0.5 h-3.5 w-3.5" />
                                    <span>Apakah pasien memakai alat bantu berjalan (tongkat/kursi roda)?</span>
                                </Label>
                                <div className="flex items-center justify-between rounded-md border border-[#DCE6E3] bg-[#F0F5F4] px-2.5 py-2 mt-0.5">
                                    <span className="text-[11px] text-[#475569]">Hasil Penilaian</span>
                                    <Badge
                                        variant="outline"
                                        className="h-5 px-2 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]"
                                    >
                                        Tidak Beresiko
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Tindakan Keperawatan Mandiri
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Rencana tindakan perawat
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="p-3">
                                <Textarea
                                    rows={4}
                                    defaultValue="Anamnesa, vital sign"
                                    className={textareaSurfaceClass}
                                />
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={`${entryCardHeaderClass} flex-row items-center justify-between gap-2`}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">Asesmen Lanjutan</CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Rencana pencegahan risiko jatuh
                                    </CardDescription>
                                </div>
                                <CardAction>
                                    <Button type="button" variant="outline" size="xs" className={tealActionOutlineClass}>
                                        Primary Survey
                                    </Button>
                                </CardAction>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-1.5 p-3">
                                <p className="text-[11px] font-medium text-[#475569]">
                                    Langkah Pencegahan Risiko Jatuh
                                </p>
                                <Textarea
                                    rows={4}
                                    placeholder="Tulis langkah pencegahan..."
                                    className={textareaSurfaceClass}
                                />
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Isi Diagnosa Keperawatan
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Diagnosa keperawatan pasien
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 p-3">
                                <div className="grid grid-cols-[5rem_1fr_auto] items-end gap-2">
                                    <Field className="gap-1">
                                        <FieldTitle className="text-[11px] font-medium text-[#475569]">Kode</FieldTitle>
                                        <Input
                                            value={kodeDiagnosa}
                                            onChange={(event) => setKodeDiagnosa(event.target.value)}
                                            placeholder="-"
                                            className={`font-mono ${inputSurfaceClass}`}
                                        />
                                    </Field>
                                    <Field className="gap-1">
                                        <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                            Diagnosis
                                        </FieldTitle>
                                        <Input
                                            value={diagnosaKeperawatan}
                                            onChange={(event) => setDiagnosaKeperawatan(event.target.value)}
                                            placeholder="Nama diagnosis"
                                            className={inputSurfaceClass}
                                        />
                                    </Field>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className={tealActionOutlineClass}
                                        onClick={tambahDiagnosa}
                                    >
                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                        Tambah
                                    </Button>
                                </div>

                                <div className="overflow-hidden rounded-md border border-[#DCE6E3]">
                                    <Table>
                                        <TableHeader className="bg-[#EEF4F2]">
                                            <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                                <TableHead className="h-7 w-16 px-2.5 text-[11px] font-bold text-[#0F172A]">
                                                    Kode
                                                </TableHead>
                                                <TableHead className="h-7 px-2.5 text-[11px] font-bold text-[#0F172A]">
                                                    Diagnosis
                                                </TableHead>
                                                <TableHead className="h-7 w-8 px-1" />
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {daftarDiagnosa.length ? (
                                                daftarDiagnosa.map((item, index) => (
                                                    <TableRow
                                                        key={`${item.diagnosis}-${index}`}
                                                        className="h-7 border-[#DCE6E3]"
                                                    >
                                                        <TableCell className="px-2.5 py-1">
                                                            <span className="inline-flex rounded bg-[#CCFBF1] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E]">
                                                                {item.kode}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A] whitespace-normal">
                                                            {item.diagnosis}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-1 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => hapusDiagnosa(index)}
                                                                className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                            </button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={3}
                                                        className="py-3 text-center text-[11px] text-[#475569]"
                                                    >
                                                        Belum ada diagnosa keperawatan
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Hasil Skrining Gizi
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Ringkasan status gizi
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex items-center justify-between p-3">
                                <span className="text-[11px] text-[#475569]">0, Tidak Beresiko Malnutrisi</span>
                                <Badge
                                    variant="outline"
                                    className="h-5 px-2 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]"
                                >
                                    Aman
                                </Badge>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* FOOTER AKSI TETAP DI BAWAH */}
            <Card className="shrink-0 border-[#9FB3AE] shadow-xs bg-[#F9FBFA] py-0 gap-0">
                <CardFooter className="flex flex-wrap items-center justify-end gap-2 px-3.5 py-2 bg-[#EEF4F2]">
                    {onCancel && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className={neutralOutlineBtnClass}
                            onClick={onCancel}
                        >
                            Tutup
                        </Button>
                    )}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={tealActionOutlineClass}
                        onClick={onOpenLab}
                    >
                        Laboratorium
                    </Button>
                    <Button
                        type="submit"
                        size="sm"
                        className="h-7 bg-[#0F766E] hover:bg-[#115E59] text-white px-3 text-[11px] font-semibold"
                    >
                        <Save className="h-3.5 w-3.5 mr-1.5" />
                        Simpan Asesmen
                    </Button>
                </CardFooter>
            </Card>
        </form>
    )
}