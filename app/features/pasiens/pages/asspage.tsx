import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Textarea } from '~/components/ui/textarea'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { Badge } from '~/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog'
import { Trash2, Plus, Save, Copy, Activity, FileText } from 'lucide-react'

interface PatientHeader {
    noRm: string
    nama: string
    tglLahir: string
    umur: number
    tglMasuk: string
    poliId: string
    dokter: string
    trxId: string
    pasienId: string
}

interface DiagnosaItem {
    seqNo: number
    penyakitId: string
    diagnosa: string
}

interface IntervensiItem {
    seqNo: number
    intervensi: string
}

interface RekonsiliasiObatItem {
    idObat: string
    namaObat: string
    dosis: string
    penggunaanTerakhir: string
}

// --- DATA DUMMY ---
const DUMMY_PATIENT: PatientHeader = {
    noRm: '00-48-21-90',
    nama: 'Budi Santoso, Tn.',
    tglLahir: '14 Agustus 1978',
    umur: 48,
    tglMasuk: '02 Des 2026 08:30',
    poliId: 'POLI PENYAKIT DALAM', // Ubah ke 'HEMODIALIS' untuk menguji mode HD
    dokter: 'dr. Hendra Wijaya, Sp.PD',
    trxId: 'RJ202612020045',
    pasienId: 'PSN009812',
}

const DUMMY_MASTER_DIAGNOSA = [
    { id: 'D.0077', kode: 'D.0077', nama: 'Nyeri Akut' },
    { id: 'D.0022', kode: 'D.0022', nama: 'Hipervolemia (Kelebihan Volume Cairan)' },
    { id: 'D.0056', kode: 'D.0056', nama: 'Intoleransi Aktivitas' },
    { id: 'D.0019', kode: 'D.0019', nama: 'Defisit Nutrisi' },
    { id: 'D.0143', kode: 'D.0143', nama: 'Risiko Jatuh' },
]

const DUMMY_MASTER_INTERVENSI = [
    { id: 'I.08238', nama: 'Manajemen Nyeri (Identifikasi lokasi, karakteristik, durasi, skala nyeri)' },
    { id: 'I.03114', nama: 'Manajemen Hipervolemia (Periksa tanda dan gejala hipervolemia)' },
    { id: 'I.05178', nama: 'Manajemen Energi (Monitor kelelahan fisik dan emosional)' },
    { id: 'I.14539', nama: 'Pencegahan Jatuh (Identifikasi faktor risiko jatuh & pasang penanda)' },
    { id: 'I.12383', nama: 'Edukasi Kesehatan (Jelaskan faktor risiko yang dapat mempengaruhi kesehatan)' },
]

const DUMMY_INITIAL_DIAGNOSA: DiagnosaItem[] = [{ seqNo: 1, penyakitId: 'D.0077', diagnosa: 'Nyeri Akut' }]

const DUMMY_INITIAL_INTERVENSI: IntervensiItem[] = [
    { seqNo: 1, intervensi: 'Manajemen Nyeri (Identifikasi lokasi, karakteristik, durasi, skala nyeri)' },
]

const DUMMY_INITIAL_OBAT: RekonsiliasiObatItem[] = [
    { idObat: 'OBT001', namaObat: 'Amlodipine 10 mg Tab', dosis: '1 x 1 Tab', penggunaanTerakhir: '02 Des 2026 06:00' },
    { idObat: 'OBT002', namaObat: 'Metformin 500 mg Tab', dosis: '2 x 1 Tab', penggunaanTerakhir: '01 Des 2026 19:00' },
]

export default function AsesmenAwalRawatJalanPage() {
    const [patient] = useState<PatientHeader>(DUMMY_PATIENT)

    const isAnak = patient.umur < 17
    const isAnakJatuh = patient.umur <= 18
    const isHD = patient.poliId === 'HEMODIALIS'

    // 1. Anamnesa & Tanda Vital (Pre-filled dengan contoh data klinis)
    const [anamnesa, setAnamnesa] = useState({
        metode: 'auto anamnesa',
        ketAnamnesa: '',
        keluhanUtama: 'Nyeri ulu hati disertai mual sejak 2 hari yang lalu',
        rps: 'Pasien mengeluh nyeri ulu hati terasa perih dan melilit, memberat saat telat makan. Mual (+), muntah 1x tadi pagi.',
        rpd: 'Hipertensi terkontrol sejak 3 tahun lalu, riwayat maag (+)',
        rpk: 'Ayah memiliki riwayat Diabetes Melitus',
        informasiLain: 'Alergi obat golongan Sulfa',
        riwayatPengobatan: true,
    })

    const [vitalSigns, setVitalSigns] = useState({
        tensi: '135/85',
        suhu: '36.7',
        nadi: '84',
        resp: '20',
        spo2: '98',
        bb: '68',
        tb: '170',
        lk: '-',
        keadaanUmum: 'Sedang',
        kesadaran: 'Compos Mentis',
    })

    // 2. Pengkajian Nyeri
    const [nyeri, setNyeri] = useState({
        adaNyeri: 'ya',
        metode: 'numeric',
        numericScore: 4,
        wbIndex: 2,
        flacc: { wajah: 0, kaki: 0, aktivitas: 0, menangis: 0, konsolabilitas: 0 },
        nips: { wajah: 0, tangis: 0, nafas: 0, tungkai: 0, sadar: 0 },
        lokasi: 'Epigastrium (Ulu Hati)',
        p: 'gerakan',
        q: 'berdenyut',
        r: 'tidak',
        s: 'sedang',
        t: 'hilang timbul',
        jenisNyeri: 'akut',
        lamaNyeri: '< 30 menit',
    })

    const hasilNyeri = useMemo(() => {
        if (nyeri.adaNyeri === 'tidak') return { skor: 0, ket: 'Tidak Nyeri' }

        if (nyeri.metode === 'numeric') {
            const s = Number(nyeri.numericScore) || 0
            if (s === 0) return { skor: 0, ket: 'Tidak Nyeri' }
            if (s <= 3) return { skor: s, ket: 'Nyeri Ringan' }
            if (s <= 6) return { skor: s, ket: 'Nyeri Sedang' }
            return { skor: s, ket: 'Nyeri Berat' }
        }

        if (nyeri.metode === 'wongbaker') {
            const mapWB = [
                { skor: 0, ket: 'Tidak Sakit' },
                { skor: 2, ket: 'Sedikit Sakit' },
                { skor: 4, ket: 'Agak Mengganggu' },
                { skor: 6, ket: 'Mengganggu Aktivitas' },
                { skor: 8, ket: 'Sangat Mengganggu' },
                { skor: 10, ket: 'Tak Tertahankan' },
            ]
            return mapWB[nyeri.wbIndex] || mapWB[0]
        }

        if (nyeri.metode === 'flacc') {
            const total =
                nyeri.flacc.wajah +
                nyeri.flacc.kaki +
                nyeri.flacc.aktivitas +
                nyeri.flacc.menangis +
                nyeri.flacc.konsolabilitas
            if (total === 0) return { skor: 0, ket: 'Tidak Nyeri' }
            if (total < 4) return { skor: total, ket: 'Nyeri' }
            if (total < 7) return { skor: total, ket: 'Nyeri Sedang' }
            return { skor: total, ket: 'Nyeri Berat' }
        }

        if (nyeri.metode === 'nips') {
            const total =
                nyeri.nips.wajah + nyeri.nips.tangis + nyeri.nips.nafas + nyeri.nips.tungkai + nyeri.nips.sadar
            let ket = 'tidak perlu intervensi'
            if (total >= 1 && total <= 3) ket = 'intervensi non-farmakologis'
            else if (total >= 4 && total <= 5) ket = 'terapi analgetik non-opioid'
            else if (total >= 6) ket = 'terapi opioid'
            return { skor: total, ket }
        }

        return { skor: 0, ket: 'tidak nyeri' }
    }, [nyeri])

    // 3. Skrining Gizi
    const [giziAnak, setGiziAnak] = useState({ ga1: false, ga2: false, ga3: false, ga4: false })
    const [giziDewasa, setGiziDewasa] = useState({
        gd1: false,
        gd2: true,
        gd3: false,
        gd4: true,
        gd5: false,
        gd6: false,
    })
    const [giziExtra, setGiziExtra] = useState({ kondisiKhusus: false, rujukAhliGizi: false })

    const hasilGizi = useMemo(() => {
        if (isAnak) {
            const skor =
                (giziAnak.ga1 ? 2 : 0) + (giziAnak.ga2 ? 1 : 0) + (giziAnak.ga3 ? 1 : 0) + (giziAnak.ga4 ? 1 : 0)

            if (skor === 0) {
                return {
                    skor,
                    status: 'Resiko Rendah',
                    kesimpulan:
                        'Tidak ada intervensi gizi yang diperlukan. Periksa berat badan secara teratur dan evaluasi risiko gizi setiap minggu (atau menurut kebijakan RS)',
                }
            }
            if (skor < 4) {
                return {
                    skor,
                    status: 'Resiko Sedang',
                    kesimpulan:
                        'Konsultasikan dg dokter untuk diagnosa lengkap, pertimbangkan intervensi gizi dg ahli gizi. periksa BB 2x seminggu & evaluasi risiko gizi tiap minggu.',
                }
            }
            return {
                skor,
                status: 'Resiko Tinggi',
                kesimpulan:
                    'Konsultasikan kpd dokter dan ahli gizi untuk diagnosis lengkap, serta konsultasikan kpd ahli gizi untuk rekomendasi gizi individu & tindak lanjut',
            }
        } else {
            const skor = Object.values(giziDewasa).filter(Boolean).length
            if (skor < 3) {
                return {
                    skor,
                    status: 'Pasien tidak berisiko malnutrisi',
                    kesimpulan:
                        'Pasien tidak beresiko malnutrisi, tidak dirujuk ahli gizi untuk dilanjutkan asesmen gizi',
                }
            }
            return {
                skor,
                status: 'Pasien berisiko malnutrisi',
                kesimpulan: 'Pasien bersisiko malnutrisi, rujuk ahli gizi untuk dilanjutkan assesmen gizi',
            }
        }
    }, [isAnak, giziAnak, giziDewasa])

    // 4. Risiko Jatuh
    const [jatuhDewasa, setJatuhDewasa] = useState({ rjd1: false, rjd2: false })
    const [jatuhHumpty, setJatuhHumpty] = useState<'tinggi' | 'rendah' | ''>('')
    const [jatuhHD, setJatuhHD] = useState({
        riwayatJatuh: '0',
        diagnosaSekunder: '1',
        alatBantu: 'Normal',
        terapiHeparin: '1',
        caraJalan: 'Normal/bedrest/imobilitas',
        statusMental: 'Orientasi Sesuai Kemampuan',
    })
    const [nutrisiHD, setNutrisiHD] = useState({
        perubahanBB: '0',
        jumlahBBTurun: '0,5-5 kg',
        intakeMakanan: '0',
    })

    const hasilJatuh = useMemo(() => {
        if (isHD) {
            const t1 = jatuhHD.riwayatJatuh === '1' ? 25 : 0
            const t2 = jatuhHD.diagnosaSekunder === '1' ? 15 : 0
            const t3 = jatuhHD.alatBantu === 'Normal' ? 0 : jatuhHD.alatBantu === 'Penopang, tongkat' ? 15 : 30
            const t4 = jatuhHD.terapiHeparin === '1' ? 25 : 0
            const t5 = jatuhHD.caraJalan === 'Normal/bedrest/imobilitas' ? 0 : jatuhHD.caraJalan === 'Lemah' ? 15 : 30
            const t6 = jatuhHD.statusMental === 'Orientasi Sesuai Kemampuan' ? 0 : 15
            const skor = t1 + t2 + t3 + t4 + t5 + t6

            let ket = 'Tidak Berisiko'
            if (skor > 24 && skor < 44) ket = 'Risiko Rendah'
            else if (skor >= 44) ket = 'Risiko Tinggi'

            return { skor, ket, tindakan: '' }
        }

        if (isAnakJatuh) {
            if (jatuhHumpty === 'tinggi') {
                return {
                    skor: '>=12',
                    ket: 'Risiko Tinggi',
                    tindakan:
                        'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi. Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan. Dan memasangkan tanda resiko jatuh (kalung kuning).',
                }
            }
            if (jatuhHumpty === 'rendah') {
                return {
                    skor: '<12',
                    ket: 'Risiko Rendah',
                    tindakan:
                        'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi. Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan.',
                }
            }
            return { skor: '-', ket: 'Belum Dinilai', tindakan: '' }
        }

        if (jatuhDewasa.rjd1 && jatuhDewasa.rjd2) {
            return {
                skor: '2',
                ket: 'Risiko Tinggi',
                tindakan:
                    'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi. Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan. Dan memasangkan tanda resiko jatuh (kalung kuning) serta menjelaskan bahwa kalung tersebut harus selalu dipakai hingga selesai administrasi rawat jalan.',
            }
        }
        if (!jatuhDewasa.rjd1 && !jatuhDewasa.rjd2) {
            return { skor: '0', ket: 'Tidak Berisiko', tindakan: '' }
        }
        return {
            skor: '1',
            ket: 'Risiko Rendah',
            tindakan:
                'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi. Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan.',
        }
    }, [isHD, isAnakJatuh, jatuhDewasa, jatuhHumpty, jatuhHD])

    const hasilNutrisiHD = useMemo(() => {
        const n1 = nutrisiHD.perubahanBB === '1' ? 2 : 0
        const n2 =
            nutrisiHD.jumlahBBTurun === '0,5-5 kg'
                ? 1
                : nutrisiHD.jumlahBBTurun === '> 5 - 10 kg'
                  ? 2
                  : nutrisiHD.jumlahBBTurun === '10 - 15 kg'
                    ? 3
                    : 4
        const n3 = nutrisiHD.intakeMakanan === '1' ? 1 : 0
        const skor = n1 + n2 + n3
        return {
            skor,
            ket: skor >= 4 ? 'Perlu konsultasi dengan ahli gizi' : 'Tidak perlu konsultasi dengan ahli gizi',
        }
    }, [nutrisiHD])

    // 5. Psikososial, Spiritual & Fungsional
    const [psikososial, setPsikososial] = useState({
        assPsikologis: 'tenang',
        masalahPerilakuAda: false,
        ketMasalahPerilaku: '',
        gangguanJiwa: false,
        keluargaGangguanJiwa: false,
        hubKeluargaBaik: true,
        tempatTinggal: 'tinggal di rumah sendiri',
        ketTempatTinggal: '',
        statusEkonomi: 'baik',
        nilaiKeyakinanAda: false,
        ketNilaiKeyakinan: '',
        wajibIbadah: true,
        halangan: false,
        thoharoh: true,
        sholat: 'berdiri',
        diagnosaSpiritual: 'bisa melakukan ibadah standar',
        ketDiagnosaSpiritual: '',
        bimbinganMotivasi: true,
        bimbinganIbadah: true,
        alatBantu: 'tidak',
        cacatTubuh: 'tidak',
        ketCacatTubuh: '',
        kebEdukasi: 'ya',
        ketKebEdukasi: 'Edukasi pola makan rendah asam dan manajemen stres',
    })

    // 6. Diagnosa, Intervensi & Rekonsiliasi Obat
    const [diagnosaList, setDiagnosaList] = useState<DiagnosaItem[]>(DUMMY_INITIAL_DIAGNOSA)
    const [inputDiagnosa, setInputDiagnosa] = useState('')
    const [intervensiList, setIntervensiList] = useState<IntervensiItem[]>(DUMMY_INITIAL_INTERVENSI)
    const [inputIntervensi, setInputIntervensi] = useState('')
    const [tindakanMandiri, setTindakanMandiri] = useState(
        'Menganjurkan pasien makan porsi kecil tapi sering dan menghindari makanan pedas/asam.',
    )
    const [rekonsiliasiList] = useState<RekonsiliasiObatItem[]>(DUMMY_INITIAL_OBAT)

    const sanitizeColon = (val: string) => val.replace(/:/g, '=')

    const handleAddDiagnosa = (preset?: { kode: string; nama: string }) => {
        const namaDiag = preset ? preset.nama : inputDiagnosa.trim()
        const kodeDiag = preset ? preset.kode : 'MANUAL'
        if (!namaDiag) return

        if (diagnosaList.some((d) => d.diagnosa.toLowerCase() === namaDiag.toLowerCase())) {
            alert('Diagnosa sudah diinput')
            return
        }
        const nextSeq = diagnosaList.length > 0 ? Math.max(...diagnosaList.map((d) => d.seqNo)) + 1 : 1
        setDiagnosaList([...diagnosaList, { seqNo: nextSeq, penyakitId: kodeDiag, diagnosa: namaDiag }])
        setInputDiagnosa('')
    }

    const handleAddIntervensi = (presetNama?: string) => {
        const namaInt = presetNama ? presetNama : inputIntervensi.trim()
        if (!namaInt) return

        if (intervensiList.some((i) => i.intervensi.toLowerCase() === namaInt.toLowerCase())) {
            alert('Intervensi keperawatan sudah diinput')
            return
        }
        const nextSeq = intervensiList.length > 0 ? Math.max(...intervensiList.map((i) => i.seqNo)) + 1 : 1
        setIntervensiList([...intervensiList, { seqNo: nextSeq, intervensi: namaInt }])
        setInputIntervensi('')
    }

    const handleCopyLastAnamnesa = () => {
        setAnamnesa({
            ...anamnesa,
            keluhanUtama: 'Kontrol rutin tekanan darah dan keluhan nyeri lambung berkurang',
            rps: 'Pasien datang kontrol sesuai jadwal, keluhan pusing berkurang setelah minum Amlodipine.',
            rpd: 'Hipertensi sejak 2023, Dispepsia',
            rpk: 'Diabetes Melitus (Ayah)',
            informasiLain: 'Riwayat alergi Sulfa',
        })
        alert('Data anamnesa kunjungan sebelumnya berhasil disalin.')
    }

    const handleCopyLastDiagnosa = () => {
        setDiagnosaList([
            { seqNo: 1, penyakitId: 'D.0077', diagnosa: 'Nyeri Akut' },
            { seqNo: 2, penyakitId: 'D.0019', diagnosa: 'Defisit Nutrisi' },
        ])
        alert('Data diagnosa kunjungan sebelumnya berhasil disalin.')
    }

    const handleSubmit = () => {
        const payload = {
            trxId: patient.trxId,
            anamnesa,
            vitalSigns,
            nyeri: { ...nyeri, hasil: hasilNyeri },
            gizi: { isAnak, giziAnak, giziDewasa, giziExtra, hasil: hasilGizi },
            risikoJatuh: {
                isHD,
                isAnakJatuh,
                jatuhDewasa,
                jatuhHumpty,
                jatuhHD,
                nutrisiHD,
                hasil: hasilJatuh,
                hasilNutrisiHD,
            },
            psikososial,
            diagnosaList,
            intervensiList,
            tindakanMandiri,
        }
        console.log('Payload Tersimpan:', payload)
        alert('Data Asesmen Awal Rawat Jalan Tersimpan (cek console browser untuk detail payload).')
    }

    return (
        <div className="max-w-7xl mx-auto p-4 space-y-4 bg-slate-50/50 min-h-screen">
            {/* Header Identitas Pasien & Aksi Cepat */}
            <Card className="border-l-4 border-l-primary shadow-sm">
                <CardContent className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-1 text-sm">
                        <div>
                            <span className="text-muted-foreground block text-xs">No. RM</span>
                            <span className="font-semibold">{patient.noRm}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Nama Pasien</span>
                            <span className="font-semibold">{patient.nama}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Tgl Lahir / Umur</span>
                            <span className="font-medium">
                                {patient.tglLahir} ({patient.umur} Thn)
                            </span>
                        </div>
                        <div>
                            <span className="text-muted-foreground block text-xs">Poli / Waktu Masuk</span>
                            <span className="font-medium">
                                {patient.poliId} • {patient.tglMasuk}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" onClick={handleCopyLastAnamnesa}>
                            <Copy className="w-3.5 h-3.5 mr-1.5" />
                            Salin Anamnesa Lalu
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleCopyLastDiagnosa}>
                            <Copy className="w-3.5 h-3.5 mr-1.5" />
                            Salin Diagnosa Lalu
                        </Button>
                        {isHD && (
                            <Button variant="secondary" size="sm">
                                <Activity className="w-3.5 h-3.5 mr-1.5" />
                                Asesmen Awal HD
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Navigasi Tab Asesmen */}
            <Tabs defaultValue="anamnesa" className="w-full">
                <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto p-1 bg-muted/80">
                    <TabsTrigger value="anamnesa" className="py-2 text-xs md:text-sm">
                        1. Anamnesa & Vital Sign
                    </TabsTrigger>
                    <TabsTrigger value="nyeri" className="py-2 text-xs md:text-sm">
                        2. Pengkajian Nyeri
                    </TabsTrigger>
                    <TabsTrigger value="gizi-jatuh" className="py-2 text-xs md:text-sm">
                        3. Gizi & Risiko Jatuh
                    </TabsTrigger>
                    <TabsTrigger value="psikososial" className="py-2 text-xs md:text-sm">
                        4. Psikososial & Fungsional
                    </TabsTrigger>
                    <TabsTrigger value="diagnosa" className="py-2 text-xs md:text-sm">
                        5. Diagnosa & Intervensi
                    </TabsTrigger>
                </TabsList>

                {/* TAB 1: ANAMNESA & VITAL SIGN */}
                <TabsContent value="anamnesa" className="space-y-4 mt-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <Card className="lg:col-span-2">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">Anamnesa & Riwayat Penyakit</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    <RadioGroup
                                        value={anamnesa.metode}
                                        onValueChange={(v) => setAnamnesa({ ...anamnesa, metode: v })}
                                        className="flex gap-4"
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="auto anamnesa" id="auto" />
                                            <Label htmlFor="auto">Auto Anamnesa</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="allo anamnesa" id="allo" />
                                            <Label htmlFor="allo">Allo Anamnesa</Label>
                                        </div>
                                    </RadioGroup>
                                    {anamnesa.metode === 'allo anamnesa' && (
                                        <Input
                                            placeholder="Hubungan dengan pasien..."
                                            value={anamnesa.ketAnamnesa}
                                            onChange={(e) => setAnamnesa({ ...anamnesa, ketAnamnesa: e.target.value })}
                                            className="max-w-xs h-8 text-sm"
                                        />
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="space-y-1.5 md:col-span-2">
                                        <Label>Keluhan Utama</Label>
                                        <Textarea
                                            rows={2}
                                            value={anamnesa.keluhanUtama}
                                            onChange={(e) =>
                                                setAnamnesa({
                                                    ...anamnesa,
                                                    keluhanUtama: sanitizeColon(e.target.value),
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Riwayat Penyakit Sekarang (RPS)</Label>
                                        <Textarea
                                            rows={2}
                                            value={anamnesa.rps}
                                            onChange={(e) =>
                                                setAnamnesa({ ...anamnesa, rps: sanitizeColon(e.target.value) })
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Riwayat Penyakit Dahulu (RPD)</Label>
                                        <Textarea
                                            rows={2}
                                            value={anamnesa.rpd}
                                            onChange={(e) =>
                                                setAnamnesa({ ...anamnesa, rpd: sanitizeColon(e.target.value) })
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Riwayat Penyakit Keluarga (RPK)</Label>
                                        <Textarea
                                            rows={2}
                                            value={anamnesa.rpk}
                                            onChange={(e) =>
                                                setAnamnesa({ ...anamnesa, rpk: sanitizeColon(e.target.value) })
                                            }
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Informasi Lain</Label>
                                        <Textarea
                                            rows={2}
                                            value={anamnesa.informasiLain}
                                            onChange={(e) =>
                                                setAnamnesa({
                                                    ...anamnesa,
                                                    informasiLain: sanitizeColon(e.target.value),
                                                })
                                            }
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">Pemeriksaan Fisik & Vital Sign</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="grid grid-cols-2 gap-2.5">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Tensi (mmHg)</Label>
                                        <Input
                                            value={vitalSigns.tensi}
                                            onChange={(e) => setVitalSigns({ ...vitalSigns, tensi: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Nadi (x/mnt)</Label>
                                        <Input
                                            value={vitalSigns.nadi}
                                            onChange={(e) => setVitalSigns({ ...vitalSigns, nadi: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Suhu (°C)</Label>
                                        <Input
                                            value={vitalSigns.suhu}
                                            onChange={(e) => setVitalSigns({ ...vitalSigns, suhu: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Respirasi (x/mnt)</Label>
                                        <Input
                                            value={vitalSigns.resp}
                                            onChange={(e) => setVitalSigns({ ...vitalSigns, resp: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">SpO2 (%)</Label>
                                        <Input
                                            value={vitalSigns.spo2}
                                            onChange={(e) => setVitalSigns({ ...vitalSigns, spo2: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Berat Badan (kg)</Label>
                                        <Input
                                            value={vitalSigns.bb}
                                            onChange={(e) => setVitalSigns({ ...vitalSigns, bb: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Tinggi Badan (cm)</Label>
                                        <Input
                                            value={vitalSigns.tb}
                                            onChange={(e) => setVitalSigns({ ...vitalSigns, tb: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Lingkar Kepala (cm)</Label>
                                        <Input
                                            value={vitalSigns.lk}
                                            onChange={(e) => setVitalSigns({ ...vitalSigns, lk: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Keadaan Umum</Label>
                                    <Input
                                        value={vitalSigns.keadaanUmum}
                                        onChange={(e) => setVitalSigns({ ...vitalSigns, keadaanUmum: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Kesadaran</Label>
                                    <Input
                                        value={vitalSigns.kesadaran}
                                        onChange={(e) => setVitalSigns({ ...vitalSigns, kesadaran: e.target.value })}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* TAB 2: PENGKAJIAN NYERI */}
                <TabsContent value="nyeri" className="space-y-4 mt-4">
                    <Card>
                        <CardHeader className="pb-3 flex flex-row items-center justify-between">
                            <CardTitle className="text-base">Skrining & Penilaian Skala Nyeri</CardTitle>
                            <Badge variant={hasilNyeri.skor > 0 ? 'destructive' : 'secondary'}>
                                Skor: {hasilNyeri.skor} ({hasilNyeri.ket})
                            </Badge>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-6">
                                <Label className="font-medium">Apakah pasien merasakan nyeri?</Label>
                                <RadioGroup
                                    value={nyeri.adaNyeri}
                                    onValueChange={(v) => setNyeri({ ...nyeri, adaNyeri: v })}
                                    className="flex gap-4"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="tidak" id="nyeri-tidak" />
                                        <Label htmlFor="nyeri-tidak">Tidak</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="ya" id="nyeri-ya" />
                                        <Label htmlFor="nyeri-ya">Ya</Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            {nyeri.adaNyeri === 'ya' && (
                                <div className="space-y-4 pt-2 border-t">
                                    <div className="space-y-2">
                                        <Label>Metode Pengkajian Nyeri</Label>
                                        <RadioGroup
                                            value={nyeri.metode}
                                            onValueChange={(v) => setNyeri({ ...nyeri, metode: v })}
                                            className="grid grid-cols-2 md:grid-cols-4 gap-2"
                                        >
                                            <div className="flex items-center space-x-2 border rounded-md p-2.5">
                                                <RadioGroupItem value="numeric" id="m-numeric" />
                                                <Label htmlFor="m-numeric">Numeric (NRS)</Label>
                                            </div>
                                            <div className="flex items-center space-x-2 border rounded-md p-2.5">
                                                <RadioGroupItem value="wongbaker" id="m-wb" />
                                                <Label htmlFor="m-wb">Wong-Baker Faces</Label>
                                            </div>
                                            <div className="flex items-center space-x-2 border rounded-md p-2.5">
                                                <RadioGroupItem value="flacc" id="m-flacc" />
                                                <Label htmlFor="m-flacc">FLACC (Anak)</Label>
                                            </div>
                                            <div className="flex items-center space-x-2 border rounded-md p-2.5">
                                                <RadioGroupItem value="nips" id="m-nips" />
                                                <Label htmlFor="m-nips">NIPS (Neonatus)</Label>
                                            </div>
                                        </RadioGroup>
                                    </div>

                                    {nyeri.metode === 'numeric' && (
                                        <div className="max-w-xs space-y-1.5">
                                            <Label>Nilai Nyeri (0 - 10)</Label>
                                            <Input
                                                type="number"
                                                min={0}
                                                max={10}
                                                value={nyeri.numericScore}
                                                onChange={(e) =>
                                                    setNyeri({ ...nyeri, numericScore: Number(e.target.value) })
                                                }
                                            />
                                        </div>
                                    )}

                                    {nyeri.metode === 'wongbaker' && (
                                        <RadioGroup
                                            value={String(nyeri.wbIndex)}
                                            onValueChange={(v) => setNyeri({ ...nyeri, wbIndex: Number(v) })}
                                            className="grid grid-cols-2 md:grid-cols-6 gap-2"
                                        >
                                            {[
                                                '0 - Tidak Sakit',
                                                '2 - Sedikit',
                                                '4 - Agak Mengganggu',
                                                '6 - Mengganggu',
                                                '8 - Sangat',
                                                '10 - Tak Tertahankan',
                                            ].map((label, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-center space-x-2 border rounded-md p-2"
                                                >
                                                    <RadioGroupItem value={String(idx)} id={`wb-${idx}`} />
                                                    <Label htmlFor={`wb-${idx}`} className="text-xs">
                                                        {label}
                                                    </Label>
                                                </div>
                                            ))}
                                        </RadioGroup>
                                    )}

                                    {nyeri.metode === 'flacc' && (
                                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                                            {(
                                                ['wajah', 'kaki', 'aktivitas', 'menangis', 'konsolabilitas'] as const
                                            ).map((field) => (
                                                <div key={field} className="border rounded-md p-2.5 space-y-1.5">
                                                    <Label className="capitalize text-xs font-semibold">{field}</Label>
                                                    <RadioGroup
                                                        value={String(nyeri.flacc[field])}
                                                        onValueChange={(v) =>
                                                            setNyeri({
                                                                ...nyeri,
                                                                flacc: { ...nyeri.flacc, [field]: Number(v) },
                                                            })
                                                        }
                                                    >
                                                        {[0, 1, 2].map((val) => (
                                                            <div key={val} className="flex items-center space-x-2">
                                                                <RadioGroupItem
                                                                    value={String(val)}
                                                                    id={`flacc-${field}-${val}`}
                                                                />
                                                                <Label
                                                                    htmlFor={`flacc-${field}-${val}`}
                                                                    className="text-xs"
                                                                >
                                                                    Skor {val}
                                                                </Label>
                                                            </div>
                                                        ))}
                                                    </RadioGroup>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {nyeri.metode === 'nips' && (
                                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                                            {[
                                                { key: 'wajah', label: 'Ekspresi Wajah', max: 1 },
                                                { key: 'tangis', label: 'Menangis', max: 2 },
                                                { key: 'nafas', label: 'Pola Nafas', max: 1 },
                                                { key: 'tungkai', label: 'Lengan / Tungkai', max: 1 },
                                                { key: 'sadar', label: 'Keadaan Terangsang', max: 1 },
                                            ].map((item) => (
                                                <div key={item.key} className="border rounded-md p-2.5 space-y-1.5">
                                                    <Label className="text-xs font-semibold">{item.label}</Label>
                                                    <RadioGroup
                                                        value={String(nyeri.nips[item.key as keyof typeof nyeri.nips])}
                                                        onValueChange={(v) =>
                                                            setNyeri({
                                                                ...nyeri,
                                                                nips: { ...nyeri.nips, [item.key]: Number(v) },
                                                            })
                                                        }
                                                    >
                                                        {Array.from({ length: item.max + 1 }, (_, i) => i).map(
                                                            (val) => (
                                                                <div key={val} className="flex items-center space-x-2">
                                                                    <RadioGroupItem
                                                                        value={String(val)}
                                                                        id={`nips-${item.key}-${val}`}
                                                                    />
                                                                    <Label
                                                                        htmlFor={`nips-${item.key}-${val}`}
                                                                        className="text-xs"
                                                                    >
                                                                        Skor {val}
                                                                    </Label>
                                                                </div>
                                                            ),
                                                        )}
                                                    </RadioGroup>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Lokasi Nyeri</Label>
                                            <Input
                                                value={nyeri.lokasi}
                                                onChange={(e) => setNyeri({ ...nyeri, lokasi: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">P (Pemicu)</Label>
                                            <Input
                                                value={nyeri.p}
                                                onChange={(e) => setNyeri({ ...nyeri, p: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Q (Kualitas)</Label>
                                            <Input
                                                value={nyeri.q}
                                                onChange={(e) => setNyeri({ ...nyeri, q: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">R (Menjalar)</Label>
                                            <Input
                                                value={nyeri.r}
                                                onChange={(e) => setNyeri({ ...nyeri, r: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">T (Frekuensi & Lama)</Label>
                                            <Input
                                                value={nyeri.t}
                                                onChange={(e) => setNyeri({ ...nyeri, t: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Jenis Nyeri</Label>
                                            <Input
                                                value={nyeri.jenisNyeri}
                                                onChange={(e) => setNyeri({ ...nyeri, jenisNyeri: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* TAB 3: GIZI & RISIKO JATUH */}
                <TabsContent value="gizi-jatuh" className="space-y-4 mt-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader className="pb-3 flex flex-row items-center justify-between">
                                <CardTitle className="text-base">
                                    Skrining Gizi ({isAnak ? 'Strong Kidz < 17 Thn' : 'Dewasa'})
                                </CardTitle>
                                <Badge variant={hasilGizi.skor >= 3 ? 'destructive' : 'outline'}>
                                    Skor: {hasilGizi.skor} • {hasilGizi.status}
                                </Badge>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {isAnak ? (
                                    <div className="space-y-2.5">
                                        {[
                                            {
                                                key: 'ga1',
                                                label: 'Penyakit/keadaan yang mengakibatkan malnutrisi (Skor 2)',
                                            },
                                            { key: 'ga2', label: 'Tampak kurus secara klinis (Skor 1)' },
                                            {
                                                key: 'ga3',
                                                label: 'Terdapat penurunan BB / tidak ada kenaikan BB (Skor 1)',
                                            },
                                            { key: 'ga4', label: 'Diare >= 5x/hari atau muntah > 3x/hari (Skor 1)' },
                                        ].map((item) => (
                                            <div key={item.key} className="flex items-start space-x-2">
                                                <Checkbox
                                                    id={item.key}
                                                    checked={giziAnak[item.key as keyof typeof giziAnak]}
                                                    onCheckedChange={(c) =>
                                                        setGiziAnak({ ...giziAnak, [item.key]: Boolean(c) })
                                                    }
                                                />
                                                <Label htmlFor={item.key} className="text-sm leading-snug">
                                                    {item.label}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="space-y-2.5">
                                        {[
                                            {
                                                key: 'gd1',
                                                label: 'Penurunan berat badan yang tidak diinginkan dalam 6 bulan terakhir',
                                            },
                                            { key: 'gd2', label: 'Asupan makan berkurang karena nafsu makan menurun' },
                                            {
                                                key: 'gd3',
                                                label: 'Pasien dengan diagnosa khusus (DM, Ginjal, Hati, Jantung, Paru, Stroke)',
                                            },
                                            {
                                                key: 'gd4',
                                                label: 'Gangguan gastrointestinal (mual, muntah, diare, sulit menelan)',
                                            },
                                            {
                                                key: 'gd5',
                                                label: 'Usia lanjut (> 60 tahun) dengan penurunan kondisi fisik',
                                            },
                                            { key: 'gd6', label: 'Keluhan perubahan rasa kecap / kesulitan mengunyah' },
                                        ].map((item) => (
                                            <div key={item.key} className="flex items-start space-x-2">
                                                <Checkbox
                                                    id={item.key}
                                                    checked={giziDewasa[item.key as keyof typeof giziDewasa]}
                                                    onCheckedChange={(c) =>
                                                        setGiziDewasa({ ...giziDewasa, [item.key]: Boolean(c) })
                                                    }
                                                />
                                                <Label htmlFor={item.key} className="text-sm leading-snug">
                                                    {item.label}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="p-3 rounded-md bg-muted text-xs space-y-1">
                                    <span className="font-semibold block">Kesimpulan & Tindak Lanjut:</span>
                                    <p className="text-muted-foreground">{hasilGizi.kesimpulan}</p>
                                </div>

                                <div className="flex gap-4 pt-1">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="kondisiKhusus"
                                            checked={giziExtra.kondisiKhusus}
                                            onCheckedChange={(c) =>
                                                setGiziExtra({ ...giziExtra, kondisiKhusus: Boolean(c) })
                                            }
                                        />
                                        <Label htmlFor="kondisiKhusus" className="text-xs">
                                            Kondisi Khusus
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="rujukAG"
                                            checked={giziExtra.rujukAhliGizi}
                                            onCheckedChange={(c) =>
                                                setGiziExtra({ ...giziExtra, rujukAhliGizi: Boolean(c) })
                                            }
                                        />
                                        <Label htmlFor="rujukAG" className="text-xs">
                                            Rujuk Ahli Gizi
                                        </Label>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3 flex flex-row items-center justify-between">
                                <CardTitle className="text-base">
                                    Asesmen Risiko Jatuh (
                                    {isHD ? 'Morse / HD' : isAnakJatuh ? 'Humpty Dumpty' : 'Get Up & Go Dewasa'})
                                </CardTitle>
                                <Badge variant={hasilJatuh.ket.includes('Tinggi') ? 'destructive' : 'secondary'}>
                                    {hasilJatuh.ket}
                                </Badge>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {isHD ? (
                                    <div className="space-y-2.5 text-sm">
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <Label className="text-xs">Riwayat Jatuh (3 bln terakhir)</Label>
                                                <RadioGroup
                                                    value={jatuhHD.riwayatJatuh}
                                                    onValueChange={(v) => setJatuhHD({ ...jatuhHD, riwayatJatuh: v })}
                                                    className="flex gap-3 mt-1"
                                                >
                                                    <div className="flex items-center space-x-1">
                                                        <RadioGroupItem value="0" id="hd-rj0" />
                                                        <Label htmlFor="hd-rj0" className="text-xs">
                                                            Tidak (0)
                                                        </Label>
                                                    </div>
                                                    <div className="flex items-center space-x-1">
                                                        <RadioGroupItem value="1" id="hd-rj1" />
                                                        <Label htmlFor="hd-rj1" className="text-xs">
                                                            Ya (25)
                                                        </Label>
                                                    </div>
                                                </RadioGroup>
                                            </div>
                                            <div>
                                                <Label className="text-xs">Diagnosa Sekunder</Label>
                                                <RadioGroup
                                                    value={jatuhHD.diagnosaSekunder}
                                                    onValueChange={(v) =>
                                                        setJatuhHD({ ...jatuhHD, diagnosaSekunder: v })
                                                    }
                                                    className="flex gap-3 mt-1"
                                                >
                                                    <div className="flex items-center space-x-1">
                                                        <RadioGroupItem value="0" id="hd-ds0" />
                                                        <Label htmlFor="hd-ds0" className="text-xs">
                                                            Tidak (0)
                                                        </Label>
                                                    </div>
                                                    <div className="flex items-center space-x-1">
                                                        <RadioGroupItem value="1" id="hd-ds1" />
                                                        <Label htmlFor="hd-ds1" className="text-xs">
                                                            Ya (15)
                                                        </Label>
                                                    </div>
                                                </RadioGroup>
                                            </div>
                                        </div>
                                        <p className="text-xs font-medium text-primary">
                                            Total Skor Jatuh HD: {hasilJatuh.skor}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Skor Nutrisi HD: {hasilNutrisiHD.skor} ({hasilNutrisiHD.ket})
                                        </p>
                                    </div>
                                ) : isAnakJatuh ? (
                                    <RadioGroup
                                        value={jatuhHumpty}
                                        onValueChange={(v) => setJatuhHumpty(v as 'tinggi' | 'rendah')}
                                        className="space-y-2"
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="tinggi" id="hd-tinggi" />
                                            <Label htmlFor="hd-tinggi">Skor &gt;= 12 (Risiko Tinggi)</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="rendah" id="hd-rendah" />
                                            <Label htmlFor="hd-rendah">Skor &lt; 12 (Risiko Rendah)</Label>
                                        </div>
                                    </RadioGroup>
                                ) : (
                                    <div className="space-y-2.5">
                                        <div className="flex items-start space-x-2">
                                            <Checkbox
                                                id="rjd1"
                                                checked={jatuhDewasa.rjd1}
                                                onCheckedChange={(c) =>
                                                    setJatuhDewasa({ ...jatuhDewasa, rjd1: Boolean(c) })
                                                }
                                            />
                                            <Label htmlFor="rjd1" className="text-sm leading-snug">
                                                a. Cara berjalan pasien tidak seimbang / sempoyongan / limbung
                                            </Label>
                                        </div>
                                        <div className="flex items-start space-x-2">
                                            <Checkbox
                                                id="rjd2"
                                                checked={jatuhDewasa.rjd2}
                                                onCheckedChange={(c) =>
                                                    setJatuhDewasa({ ...jatuhDewasa, rjd2: Boolean(c) })
                                                }
                                            />
                                            <Label htmlFor="rjd2" className="text-sm leading-snug">
                                                b. Pasien memegang pinggiran kursi / meja / benda lain sebagai penopang
                                                saat akan duduk
                                            </Label>
                                        </div>
                                    </div>
                                )}

                                {hasilJatuh.tindakan && (
                                    <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                                        <span className="font-semibold block">Tindakan Pencegahan Risiko Jatuh:</span>
                                        <p>{hasilJatuh.tindakan}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* TAB 4: PSIKOSOSIAL, SPIRITUAL & FUNGSIONAL */}
                <TabsContent value="psikososial" className="space-y-4 mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm">Status Psikologis</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <RadioGroup
                                    value={psikososial.assPsikologis}
                                    onValueChange={(v) => setPsikososial({ ...psikososial, assPsikologis: v })}
                                    className="grid grid-cols-2 gap-2"
                                >
                                    {['tenang', 'cemas', 'takut', 'marah', 'sedih', 'kecenderungan bunuh diri'].map(
                                        (item) => (
                                            <div key={item} className="flex items-center space-x-2">
                                                <RadioGroupItem value={item} id={`psi-${item}`} />
                                                <Label htmlFor={`psi-${item}`} className="capitalize text-xs">
                                                    {item}
                                                </Label>
                                            </div>
                                        ),
                                    )}
                                </RadioGroup>
                                <div className="pt-2 border-t space-y-2">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="gj1"
                                            checked={psikososial.gangguanJiwa}
                                            onCheckedChange={(c) =>
                                                setPsikososial({ ...psikososial, gangguanJiwa: Boolean(c) })
                                            }
                                        />
                                        <Label htmlFor="gj1" className="text-xs">
                                            Riwayat Gangguan Jiwa
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="gj2"
                                            checked={psikososial.keluargaGangguanJiwa}
                                            onCheckedChange={(c) =>
                                                setPsikososial({ ...psikososial, keluargaGangguanJiwa: Boolean(c) })
                                            }
                                        />
                                        <Label htmlFor="gj2" className="text-xs">
                                            Keluarga Gangguan Jiwa
                                        </Label>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm">Spiritual & Bimbingan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2.5 text-sm">
                                <div className="flex gap-4">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="baligh"
                                            checked={psikososial.wajibIbadah}
                                            onCheckedChange={(c) =>
                                                setPsikososial({ ...psikososial, wajibIbadah: Boolean(c) })
                                            }
                                        />
                                        <Label htmlFor="baligh" className="text-xs">
                                            Baligh
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="halangan"
                                            checked={psikososial.halangan}
                                            onCheckedChange={(c) =>
                                                setPsikososial({ ...psikososial, halangan: Boolean(c) })
                                            }
                                        />
                                        <Label htmlFor="halangan" className="text-xs">
                                            Halangan
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="wudhu"
                                            checked={psikososial.thoharoh}
                                            onCheckedChange={(c) =>
                                                setPsikososial({ ...psikososial, thoharoh: Boolean(c) })
                                            }
                                        />
                                        <Label htmlFor="wudhu" className="text-xs">
                                            Berwudhu
                                        </Label>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Cara Sholat</Label>
                                    <RadioGroup
                                        value={psikososial.sholat}
                                        onValueChange={(v) => setPsikososial({ ...psikososial, sholat: v })}
                                        className="flex gap-3"
                                    >
                                        {['berdiri', 'duduk', 'berbaring'].map((s) => (
                                            <div key={s} className="flex items-center space-x-1.5">
                                                <RadioGroupItem value={s} id={`sholat-${s}`} />
                                                <Label htmlFor={`sholat-${s}`} className="capitalize text-xs">
                                                    {s}
                                                </Label>
                                            </div>
                                        ))}
                                    </RadioGroup>
                                </div>

                                <div className="space-y-1 pt-1 border-t">
                                    <Label className="text-xs">Kebutuhan Bimbingan</Label>
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="bim-motivasi"
                                                checked={psikososial.bimbinganMotivasi}
                                                onCheckedChange={(c) =>
                                                    setPsikososial({ ...psikososial, bimbinganMotivasi: Boolean(c) })
                                                }
                                            />
                                            <Label htmlFor="bim-motivasi" className="text-xs">
                                                Motivasi Kesembuhan
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="bim-ibadah"
                                                checked={psikososial.bimbinganIbadah}
                                                onCheckedChange={(c) =>
                                                    setPsikososial({ ...psikososial, bimbinganIbadah: Boolean(c) })
                                                }
                                            />
                                            <Label htmlFor="bim-ibadah" className="text-xs">
                                                Bimbingan Ibadah
                                            </Label>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm">Fungsional & Kebutuhan Edukasi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div className="space-y-1">
                                    <Label className="text-xs">Alat Bantu</Label>
                                    <RadioGroup
                                        value={psikososial.alatBantu}
                                        onValueChange={(v) => setPsikososial({ ...psikososial, alatBantu: v })}
                                        className="flex gap-3"
                                    >
                                        {['tidak', 'tongkat', 'kursi roda'].map((ab) => (
                                            <div key={ab} className="flex items-center space-x-1.5">
                                                <RadioGroupItem value={ab} id={`ab-${ab}`} />
                                                <Label htmlFor={`ab-${ab}`} className="capitalize text-xs">
                                                    {ab}
                                                </Label>
                                            </div>
                                        ))}
                                    </RadioGroup>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Cacat Tubuh</Label>
                                    <div className="flex items-center gap-3">
                                        <RadioGroup
                                            value={psikososial.cacatTubuh}
                                            onValueChange={(v) => setPsikososial({ ...psikososial, cacatTubuh: v })}
                                            className="flex gap-3"
                                        >
                                            <div className="flex items-center space-x-1.5">
                                                <RadioGroupItem value="tidak" id="ct-tidak" />
                                                <Label htmlFor="ct-tidak" className="text-xs">
                                                    Tidak
                                                </Label>
                                            </div>
                                            <div className="flex items-center space-x-1.5">
                                                <RadioGroupItem value="ya" id="ct-ya" />
                                                <Label htmlFor="ct-ya" className="text-xs">
                                                    Ya
                                                </Label>
                                            </div>
                                        </RadioGroup>
                                        {psikososial.cacatTubuh === 'ya' && (
                                            <Input
                                                placeholder="Keterangan..."
                                                value={psikososial.ketCacatTubuh}
                                                onChange={(e) =>
                                                    setPsikososial({ ...psikososial, ketCacatTubuh: e.target.value })
                                                }
                                                className="h-7 text-xs"
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Kebutuhan Edukasi</Label>
                                    <div className="flex items-center gap-3">
                                        <RadioGroup
                                            value={psikososial.kebEdukasi}
                                            onValueChange={(v) => setPsikososial({ ...psikososial, kebEdukasi: v })}
                                            className="flex gap-3"
                                        >
                                            <div className="flex items-center space-x-1.5">
                                                <RadioGroupItem value="tidak" id="ke-tidak" />
                                                <Label htmlFor="ke-tidak" className="text-xs">
                                                    Tidak
                                                </Label>
                                            </div>
                                            <div className="flex items-center space-x-1.5">
                                                <RadioGroupItem value="ya" id="ke-ya" />
                                                <Label htmlFor="ke-ya" className="text-xs">
                                                    Ya
                                                </Label>
                                            </div>
                                        </RadioGroup>
                                        {psikososial.kebEdukasi === 'ya' && (
                                            <Input
                                                placeholder="Topik edukasi..."
                                                value={psikososial.ketKebEdukasi}
                                                onChange={(e) =>
                                                    setPsikososial({ ...psikososial, ketKebEdukasi: e.target.value })
                                                }
                                                className="h-7 text-xs"
                                            />
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* TAB 5: DIAGNOSA, INTERVENSI & OBAT */}
                <TabsContent value="diagnosa" className="space-y-4 mt-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Diagnosa Keperawatan */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">Diagnosa Keperawatan (SDKI)</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Ketik diagnosa keperawatan..."
                                        value={inputDiagnosa}
                                        onChange={(e) => setInputDiagnosa(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddDiagnosa()}
                                    />
                                    <Button size="sm" onClick={() => handleAddDiagnosa()}>
                                        <Plus className="w-4 h-4 mr-1" /> Tambah
                                    </Button>
                                </div>

                                {/* Pilihan Cepat Master Dummy */}
                                <div className="flex flex-wrap gap-1.5">
                                    {DUMMY_MASTER_DIAGNOSA.map((m) => (
                                        <Badge
                                            key={m.id}
                                            variant="outline"
                                            className="cursor-pointer hover:bg-primary/10 text-[11px]"
                                            onClick={() => handleAddDiagnosa(m)}
                                        >
                                            + {m.kode} {m.nama}
                                        </Badge>
                                    ))}
                                </div>

                                <div className="border rounded-md">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-24">Kode</TableHead>
                                                <TableHead>Diagnosa</TableHead>
                                                <TableHead className="w-12"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {diagnosaList.length === 0 ? (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={3}
                                                        className="text-center text-xs text-muted-foreground py-4"
                                                    >
                                                        Belum ada diagnosa keperawatan
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                diagnosaList.map((item) => (
                                                    <TableRow key={item.seqNo}>
                                                        <TableCell className="text-xs font-mono">
                                                            {item.penyakitId}
                                                        </TableCell>
                                                        <TableCell className="text-xs">{item.diagnosa}</TableCell>
                                                        <TableCell>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-7 w-7 text-destructive"
                                                                onClick={() =>
                                                                    setDiagnosaList(
                                                                        diagnosaList.filter(
                                                                            (d) => d.seqNo !== item.seqNo,
                                                                        ),
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Intervensi Keperawatan & Tindakan Mandiri */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">Intervensi (SIKI) & Tindakan Keperawatan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Tambah intervensi keperawatan..."
                                        value={inputIntervensi}
                                        onChange={(e) => setInputIntervensi(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddIntervensi()}
                                    />
                                    <Button size="sm" onClick={() => handleAddIntervensi()}>
                                        <Plus className="w-4 h-4 mr-1" /> Tambah
                                    </Button>
                                </div>

                                {/* Pilihan Cepat Master Dummy */}
                                <div className="flex flex-wrap gap-1.5">
                                    {DUMMY_MASTER_INTERVENSI.map((m) => (
                                        <Badge
                                            key={m.id}
                                            variant="outline"
                                            className="cursor-pointer hover:bg-primary/10 text-[11px]"
                                            onClick={() => handleAddIntervensi(m.nama)}
                                        >
                                            + {m.id}
                                        </Badge>
                                    ))}
                                </div>

                                <div className="border rounded-md">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Intervensi</TableHead>
                                                <TableHead className="w-12"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {intervensiList.length === 0 ? (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={2}
                                                        className="text-center text-xs text-muted-foreground py-4"
                                                    >
                                                        Belum ada intervensi keperawatan
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                intervensiList.map((item) => (
                                                    <TableRow key={item.seqNo}>
                                                        <TableCell className="text-xs">{item.intervensi}</TableCell>
                                                        <TableCell>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-7 w-7 text-destructive"
                                                                onClick={() =>
                                                                    setIntervensiList(
                                                                        intervensiList.filter(
                                                                            (i) => i.seqNo !== item.seqNo,
                                                                        ),
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>

                                <div className="space-y-1.5 pt-2">
                                    <Label className="text-xs">Tindakan Keperawatan Mandiri</Label>
                                    <Textarea
                                        rows={2}
                                        value={tindakanMandiri}
                                        onChange={(e) => setTindakanMandiri(e.target.value)}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>

            {/* Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t bg-background p-3 rounded-lg shadow-sm">
                <div className="flex flex-wrap gap-2">
                    <Dialog>
                        <DialogTrigger>
                            <Button variant="outline" size="sm">
                                <FileText className="w-4 h-4 mr-1.5" />
                                Asesmen Lanjutan & Rekonsiliasi Obat ({rekonsiliasiList.length})
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                            <DialogHeader>
                                <DialogTitle>Rekonsiliasi Obat & Form Lanjutan</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 pt-2">
                                <div className="border rounded-md">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="text-xs">Nama Obat</TableHead>
                                                <TableHead className="text-xs">Dosis</TableHead>
                                                <TableHead className="text-xs">Terakhir Pakai</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {rekonsiliasiList.map((obat) => (
                                                <TableRow key={obat.idObat}>
                                                    <TableCell className="text-xs font-medium">
                                                        {obat.namaObat}
                                                    </TableCell>
                                                    <TableCell className="text-xs">{obat.dosis}</TableCell>
                                                    <TableCell className="text-xs">{obat.penggunaanTerakhir}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <Button variant="secondary" size="sm">
                                        Asesmen Kebidanan
                                    </Button>
                                    <Button variant="secondary" size="sm">
                                        Asesmen Neonatus
                                    </Button>
                                    <Button variant="secondary" size="sm">
                                        Asesmen Geriatri
                                    </Button>
                                    <Button variant="secondary" size="sm">
                                        Primary Survey
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                <Button onClick={handleSubmit} className="min-w-[140px]">
                    <Save className="w-4 h-4 mr-1.5" />
                    Simpan Asesmen
                </Button>
            </div>
        </div>
    )
}
