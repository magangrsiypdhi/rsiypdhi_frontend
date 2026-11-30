import { useState } from 'react'
import { Activity, AlertTriangle, Copy, History, Maximize2, Pill, Stethoscope } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import {
    entryCardBaseClass,
    entryCardHeaderClass,
    type CpptItem,
    type FileScanItem,
    type FrBesarModalData,
    type IdentitasPasien,
    type KlinisData,
    type PosisiPasien,
    type RekamMedisSectionType,
    type RiwayatKunjunganItem,
    type TabType,
} from '../type/detail-pasien.types'

const DUMMY_IDENTITAS: IdentitasPasien = {
    NO_RM: '00-48-29-10',
    NAME: 'BUDI SANTOSO',
    TGL_LAHIR: '1982-05-14',
    UMUR: '44 Th 6 Bln',
    ADDRESS: 'Jl. Kaliurang Km 8, Sleman, Yogyakarta',
    GENDER: 'L',
    asuransi: 'BPJS Kesehatan',
    ASURANSI_POLIS: '0001482910456',
    ALERGI: '[Obat] AMOXICILLIN (RUAM KULIT & GATAL)',
}

const DUMMY_POSISI: PosisiPasien = {
    ANTRIAN: 'A-014',
    KAMAR_ID: '-',
    DPJP: 'dr. Hendra Wijaya, Sp.PD',
    DOKTER: 'dr. Hendra Wijaya, Sp.PD',
    POLI: 'Poli Penyakit Dalam',
    POLI_ID: 'INT',
    ID_BPJS_DR: '112233',
}

const DUMMY_KLINIS: KlinisData = {
    pemeriksaan: {
        NAME: 'dr. Hendra Wijaya, Sp.PD',
        PEMERIKSAAN:
            'S: Nyeri ulu hati sejak 3 hari lalu disertai mual dan cepat kenyang setelah makan.\n' +
            'O: TD: 128/82 mmHg | Nadi: 84 x/mnt | Suhu: 36.7 °C | RR: 18 x/mnt | SpO2: 99% | Nyeri tekan epigastrium (+).\n' +
            'A: [P] K30 Functional dyspepsia; [S] K21.9 Gastro-esophageal reflux disease without esophagitis\n' +
            'P: Edukasi pola makan porsi kecil tapi sering, hindari kopi/pedas, terapi PPI oral.',
        REHAB_ANJURAN: 'Tidak diperlukan',
        REHAB_EVALUASI: '-',
        REHAB_SUSPEK_PENYAKIT_KERJA: 'Tidak',
        REHAB_FREKUENSI_TINDAKAN_SIKLUS: '-',
        REHAB_TINDAKAN: '-',
    },
    tindakan: [
        {
            TINDAKAN_NAME: 'Pemeriksaan Dokter Spesialis Penyakit Dalam',
            TINDAKAN: 'TND-001',
            PETUGAS_NAME: 'dr. Hendra Wijaya, Sp.PD',
            NOTE: 'Konsultasi & pemeriksaan fisik lengkap',
            DATE_TIME: '2026-11-30 08:25',
        },
        {
            TINDAKAN_NAME: 'Pemeriksaan EKG 12 Lead',
            TINDAKAN: 'TND-014',
            PETUGAS_NAME: 'Ns. Rina Kartika, S.Kep',
            NOTE: 'Irama sinus normal, HR 82 bpm',
            DATE_TIME: '2026-11-30 08:15',
        },
    ],
    diagnosa: [
        'K30 - Functional dyspepsia (Primary)',
        'K21.9 - Gastro-esophageal reflux disease without esophagitis (Secondary)',
    ],
    diagnosaCoding: [
        'K30 - Functional dyspepsia',
        'K21.9 - Gastro-esophageal reflux disease without esophagitis',
    ],
    prosedurDokter: [{ ICD9: '89.52', NAMA: 'Electrocardiogram' }],
    prosedurCoding: [{ ICD9: '89.52', NAMA: 'Electrocardiogram' }],
    lab: [
        {
            NAME: 'Darah Lengkap Otomatis (CBC)',
            LAB_CODE: 'LAB-01',
            SEQ_NO: '1',
            NOTE: 'Hb: 14.2 g/dL (N), Leukosit: 7.400 /uL (N), Trombosit: 265.000 /uL (N), Hematokrit: 42.1%',
            DOKTER_NAME: 'dr. Ratna Sari, Sp.PK',
            MODIDATE: '2026-11-30 08:10',
        },
        {
            NAME: 'Gula Darah Sewaktu (GDS)',
            LAB_CODE: 'LAB-09',
            SEQ_NO: '2',
            NOTE: 'GDS: 108 mg/dL (Normal < 200)',
            DOKTER_NAME: 'dr. Ratna Sari, Sp.PK',
            MODIDATE: '2026-11-30 08:10',
        },
    ],
    rad: [
        {
            NAME: 'Foto Thorax PA',
            RADIO_ID: 'RAD-20261130-01',
            SEQ_NO: '1',
            NOTE: 'Cor: bentuk dan ukuran normal (CTR < 50%). Pulmo: tak tampak infiltrat maupun efusi pleura.',
            DOKTER_NAME: 'dr. Dimas Prakoso, Sp.Rad',
            PERAWAT_NAME: 'Arif Setiawan, A.Md.Rad',
            MODIDATE: '2026-11-30 08:20',
        },
    ],
    penunjangLain: [
        {
            TINDAKAN: 'USG Abdomen Atas',
            KESIMPULAN: 'Hepar, vesika fellea, pankreas, dan lien dalam batas normal. Tidak tampak batu empedu.',
            DR_PENGIRIM: 'dr. Hendra Wijaya, Sp.PD',
            DR_PERIKSA: 'dr. Hendra Wijaya, Sp.PD',
            TGL_PERIKSA: '2026-10-12 09:40',
        },
    ],
    resep:
        'R/ Omeprazole 20 mg Caps No. XX\n' +
        '   S 2 dd 1 caps (30 menit sebelum makan)\n\n' +
        'R/ Sucralfate Suspensi 100 mL Fls No. I\n' +
        '   S 3 dd 1 Cth (1 jam sebelum makan)\n\n' +
        'R/ Domperidone 10 mg Tab No. XV\n' +
        '   S 3 dd 1 tab (bila mual)',
    hasResep: true,
    hasOperasi: false,
    teleRadBaseUrl: 'https://pacs.rs-simrs.local/',
    nomorSep: '1102R0011126V004829',
    tarif: {
        tarifRs: 485000,
        tarifCbg: 540000,
    },
}

const DUMMY_RIWAYAT_LIST: RiwayatKunjunganItem[] = [
    {
        TRX_ID: 'RJ-20261130-0014',
        TANGGAL: '2026-11-30 08:05',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Hendra Wijaya, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'RJ-20261012-0089',
        TANGGAL: '2026-10-12 09:15',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Hendra Wijaya, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'RI-20260718-0005',
        TANGGAL: '2026-07-18 14:30',
        RAWAT: 'RI',
        TEMPAT: 'Bangsal Cempaka 3B',
        DOKTER: 'dr. Hendra Wijaya, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'RJ-20260718-0002',
        TANGGAL: '2026-07-18 11:10',
        RAWAT: 'RJ',
        TEMPAT: 'UGD',
        DOKTER: 'dr. Reza Mahendra',
        DR_ID: 'DR012',
        KONSUL: true,
    },
]

const DUMMY_CPPT_LIST: CpptItem[] = [
    {
        waktu: '2026-11-30 08:28',
        profesi: 'DOKTER',
        petugas: 'dr. Hendra Wijaya, Sp.PD',
        isi: 'S: Nyeri epigastrium berkurang dibanding kunjungan lalu, mual kadang muncul.\nO: KU baik, CM, TD 128/82 mmHg, N 84x/m, S 36.7°C.\nA: Dispepsia fungsional + GERD.\nP: Lanjut PPI 2x20 mg, sucralfate 3x1 Cth, kontrol 2 minggu.',
    },
    {
        waktu: '2026-11-30 08:08',
        profesi: 'PERAWAT',
        petugas: 'Ns. Rina Kartika, S.Kep',
        isi: 'S: Pasien mengeluh perih di perut bagian atas sejak 3 hari.\nO: BB 68 kg, TB 170 cm, IMT 23.5, Skala Nyeri 4 (NRS), Risiko jatuh rendah.\nA: Nyeri akut b.d iritasi mukosa lambung.\nP: Kolaborasi DPJP, edukasi teknik relaksasi napas dalam.',
    },
]

const DUMMY_FILE_SCAN_LIST: FileScanItem[] = [
    {
        judul: 'Hasil Endoskopi Saluran Cerna Atas',
        tgl: '2026-07-20',
        unit: 'Unit Endoskopi',
        ket: 'Gastritis erosif ringan antrum, tidak tampak ulkus maupun massa.',
    },
    {
        judul: 'Surat Rujukan FKTP Puskesmas Depok',
        tgl: '2026-10-12',
        unit: 'Pendaftaran JKN',
        ket: 'Rujukan tingkat pertama untuk evaluasi dispepsia berulang.',
    },
    {
        judul: 'General Consent & Persetujuan Tindakan',
        tgl: '2026-11-30',
        unit: 'Admisi Rawat Jalan',
        ket: 'Dokumen persetujuan umum pelayanan rawat jalan tertandatangani.',
    },
]

type RekamMedisTabProps = {
    activeSection: RekamMedisSectionType
    onSelectSection: (section: RekamMedisSectionType) => void
    activeTrxId?: string
    selectedTrxId?: string
    isSameDoctor?: boolean
    justMyDoctor: boolean
    onToggleJustMyDoctor: (checked: boolean) => void
    identitas?: IdentitasPasien
    posisi?: PosisiPasien
    klinis?: KlinisData
    riwayatList?: RiwayatKunjunganItem[]
    cpptList?: CpptItem[]
    fileScanList?: FileScanItem[]
    catatanPenting?: string
    onChangeCatatanPenting?: (value: string) => void
    frame8Visible?: boolean
    onCloseFrame8?: () => void
    onSelectRiwayatRow: (row: RiwayatKunjunganItem) => void
    onCopyToEntry: (mode: 'subjektif' | 'fisik' | 'diagnosa' | 'procedure' | 'resep') => void
    onOpenModal: (data: FrBesarModalData) => void
    formatPemeriksaanText?: () => string
    formatTindakanText?: () => string
    formatLabText?: () => string
    formatRadText?: () => string
    formatPenunjangText?: () => string
}

export default function RekamMedisTab({
    activeSection,
    onSelectSection,
    activeTrxId = 'RJ-20261130-0014',
    selectedTrxId,
    isSameDoctor = true,
    justMyDoctor,
    onToggleJustMyDoctor,
    identitas,
    posisi,
    klinis,
    riwayatList,
    cpptList,
    fileScanList,
    catatanPenting,
    onChangeCatatanPenting,
    frame8Visible = false,
    onCloseFrame8 = () => {},
    onSelectRiwayatRow,
    onCopyToEntry,
    onOpenModal,
    formatPemeriksaanText,
    formatTindakanText,
    formatLabText,
    formatRadText,
    formatPenunjangText,
}: RekamMedisTabProps) {
    const [diagnosisTab, setDiagnosisTab] = useState<TabType>('dokter')
    const [procedureTab, setProcedureTab] = useState<TabType>('dokter')
    const [internalCatatanPenting, setInternalCatatanPenting] = useState(
        'Alergi Amoxicillin (ruam kulit & gatal). Hindari obat golongan NSAID tanpa proteksi lambung karena riwayat gastritis erosif.',
    )

    const currentCatatanPenting = catatanPenting !== undefined ? catatanPenting : internalCatatanPenting
    const handleCatatanPentingChange = (value: string) => {
        setInternalCatatanPenting(value)
        onChangeCatatanPenting?.(value)
    }

    const activeIdentitas = identitas?.NO_RM ? identitas : DUMMY_IDENTITAS
    const activePosisi = posisi?.POLI ? posisi : DUMMY_POSISI
    const activeKlinis = klinis?.pemeriksaan ? klinis : DUMMY_KLINIS
    const rawRiwayatList = riwayatList?.length ? riwayatList : DUMMY_RIWAYAT_LIST
    const activeCpptList = cpptList?.length ? cpptList : DUMMY_CPPT_LIST
    const activeFileScanList = fileScanList?.length ? fileScanList : DUMMY_FILE_SCAN_LIST

    const activeRiwayatList = justMyDoctor
        ? rawRiwayatList.filter((item) => item.DOKTER === activePosisi.DOKTER)
        : rawRiwayatList

    const todayDateStr = new Date().toISOString().slice(0, 10)
    const todayVisit =
        activeRiwayatList.find((item) => item.TANGGAL.startsWith(todayDateStr)) || activeRiwayatList[0]

    const [internalSelectedTrxId, setInternalSelectedTrxId] = useState<string>(
        () => todayVisit?.TRX_ID || 'RJ-20261130-0014',
    )

    const currentSelectedTrxId = selectedTrxId || internalSelectedTrxId
    const selectedRiwayatItem =
        activeRiwayatList.find((item) => item.TRX_ID === currentSelectedTrxId) || todayVisit

    const handleChangeRiwayatSelect = (trxId: string | null) => {
        if (!trxId) return
        setInternalSelectedTrxId(trxId)
        const foundRow = activeRiwayatList.find((item) => item.TRX_ID === trxId)
        if (foundRow) {
            onSelectRiwayatRow(foundRow)
        }
    }

    const getPemeriksaanText = () => {
        if (klinis?.pemeriksaan && formatPemeriksaanText) return formatPemeriksaanText()
        const p = activeKlinis.pemeriksaan
        if (!p) return 'Tidak ada pemeriksaan atau dokter tidak mengentry'
        return (
            `DOKTER: ${p.NAME || ''}\n\n${p.PEMERIKSAAN || ''}\n\n` +
            `• Anjuran Rehabilitasi: ${p.REHAB_ANJURAN || '-'}\n` +
            `• Evaluasi: ${p.REHAB_EVALUASI || '-'}\n` +
            `• Suspek Penyakit Akibat Kerja: ${p.REHAB_SUSPEK_PENYAKIT_KERJA || '-'}\n` +
            `• Frekuensi per Siklus: ${p.REHAB_FREKUENSI_TINDAKAN_SIKLUS || '-'}\n` +
            `• Tindakan Rehabilitasi: ${p.REHAB_TINDAKAN || '-'}`
        )
    }

    const getTindakanText = () => {
        if (klinis?.tindakan.length && formatTindakanText) return formatTindakanText()
        if (!activeKlinis.tindakan.length) return 'Tidak Ada Tindakan'
        return activeKlinis.tindakan
            .map(
                (t, i) =>
                    `${i + 1}. ${t.TINDAKAN_NAME} (${t.TINDAKAN})\n• Petugas : ${t.PETUGAS_NAME}\n• Ket : ${t.NOTE || '-'}\n• Waktu : ${t.DATE_TIME}`,
            )
            .join('\n\n')
    }

    const getLabText = () => {
        if (klinis?.lab.length && formatLabText) return formatLabText()
        if (!activeKlinis.lab.length) return 'Tidak ada pemeriksaan Laboratorium'
        return activeKlinis.lab
            .map(
                (l, i) =>
                    `${i + 1}. ${l.NAME} (${l.LAB_CODE})\n• HASIL :\n${(l.NOTE || '').split(',').join('\n')}\n• Dokter : ${l.DOKTER_NAME || '-'}\n• Waktu : ${l.MODIDATE}`,
            )
            .join('\n\n')
    }

    const getRadText = () => {
        if (klinis?.rad.length && formatRadText) return formatRadText()
        if (!activeKlinis.rad.length) return 'Tidak ada pemeriksaan Radiologi'
        return activeKlinis.rad
            .map(
                (r, i) =>
                    `${i + 1}. ${r.NAME} (${r.RADIO_ID})\n• HASIL :\n${r.NOTE || '-'}\n• Dokter : ${r.DOKTER_NAME || '-'}\n• Radiografer : ${r.PERAWAT_NAME || '-'}\n• Waktu : ${r.MODIDATE}`,
            )
            .join('\n\n')
    }

    const getPenunjangText = () => {
        if (klinis?.penunjangLain.length && formatPenunjangText) return formatPenunjangText()
        if (!activeKlinis.penunjangLain.length) return 'Tidak Ada Penunjang Lain.'
        return activeKlinis.penunjangLain
            .map(
                (p, i) =>
                    `${i + 1}. ${p.TINDAKAN}\n• KESIMPULAN :\n${p.KESIMPULAN || '-'}\n• Dokter Pengirim : ${p.DR_PENGIRIM || '-'}\n• Dokter Periksa : ${p.DR_PERIKSA || '-'}\n• Waktu : ${p.TGL_PERIKSA}`,
            )
            .join('\n\n')
    }

    const tRS = activeKlinis.tarif.tarifRs || 0
    const tCB = activeKlinis.tarif.tarifCbg || 0
    const cbgBadgeClass =
        tRS > tCB
            ? 'bg-[#DC2626]/10 text-[#B91C1C] border-[#DC2626]/25'
            : tRS < tCB
              ? 'bg-[#16A34A]/10 text-[#15803D] border-[#16A34A]/25'
              : 'bg-[#F0F5F4] text-[#475569] border-[#DCE6E3]'

    const activeDiagnosaList = diagnosisTab === 'dokter' ? activeKlinis.diagnosa : activeKlinis.diagnosaCoding
    const activeProsedurList =
        procedureTab === 'dokter' ? activeKlinis.prosedurDokter : activeKlinis.prosedurCoding

    const currentSection: RekamMedisSectionType = activeSection === 'riwayat' ? 'ringkasan' : activeSection

    const rekamMedisNavList: {
        id: RekamMedisSectionType
        title: string
        summary: string
        hasData: boolean
    }[] = [
        {
            id: 'ringkasan',
            title: 'Ringkasan & Riwayat',
            summary: `${activeRiwayatList.length} kunjungan`,
            hasData: Boolean(activeKlinis.pemeriksaan) || activeRiwayatList.length > 0,
        },
        {
            id: 'penunjang',
            title: 'Lab & Radiologi',
            summary: `${activeKlinis.lab.length + activeKlinis.rad.length} hasil`,
            hasData: activeKlinis.lab.length + activeKlinis.rad.length > 0,
        },
        {
            id: 'cppt',
            title: 'CPPT',
            summary: `${activeCpptList.length} catatan`,
            hasData: activeCpptList.length > 0,
        },
        {
            id: 'filescan',
            title: 'File Scan',
            summary: `${activeFileScanList.length} berkas`,
            hasData: activeFileScanList.length > 0,
        },
        {
            id: 'icare',
            title: 'iCare BPJS',
            summary: activeIdentitas.asuransi === 'BPJS Kesehatan' ? 'JKN' : 'Umum',
            hasData: Boolean(activeIdentitas.ASURANSI_POLIS),
        },
    ]

    return (
        <div className="flex-1 min-h-0 grid grid-cols-1 gap-3 overflow-y-auto md:grid-cols-[260px_1fr] xl:overflow-hidden">
            {/* TABLE LIST NAVIGASI REKAM MEDIS */}
            <Card className={`${entryCardBaseClass} flex flex-col overflow-hidden min-h-[200px] md:min-h-0`}>
                <CardHeader className={entryCardHeaderClass}>
                    <CardTitle className="text-xs font-bold text-[#0F172A]">Berkas Rekam Medis</CardTitle>
                    {currentSelectedTrxId && (
                        <Badge
                            variant="outline"
                            className="h-5 px-1.5 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]"
                        >
                            {currentSelectedTrxId}
                        </Badge>
                    )}
                </CardHeader>
                <div className="flex-1 overflow-y-auto">
                    <Table>
                        <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                            <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                <TableHead className="h-7 px-3 text-[11px] font-bold text-[#0F172A]">
                                    Kategori
                                </TableHead>
                                <TableHead className="h-7 px-3 text-right text-[11px] font-bold text-[#0F172A]">
                                    Info
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rekamMedisNavList.map((row) => {
                                const isSelected = currentSection === row.id
                                return (
                                    <TableRow
                                        key={row.id}
                                        onClick={() => onSelectSection(row.id)}
                                        className={`h-9 cursor-pointer border-[#DCE6E3] transition-colors ${
                                            isSelected
                                                ? 'bg-[#CCFBF1]/80 font-semibold text-[#0F766E]'
                                                : 'hover:bg-[#F0F5F4] text-[#0F172A]'
                                        }`}
                                    >
                                        <TableCell className="px-3 py-1.5 text-[11px]">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`h-2 w-2 rounded-full ${
                                                        row.hasData ? 'bg-[#0F766E]' : 'bg-[#CBD5E1]'
                                                    }`}
                                                />
                                                {row.title}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-3 py-1.5 text-right text-[10px] text-[#475569]">
                                            {row.summary}
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            {/* KONTEN SUB-MENU AKTIF */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                {currentSection === 'ringkasan' && (
                    <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-hidden">
                        {frame8Visible && (
                            <div className="fixed inset-4 bg-[#F9FBFA] rounded-xl border border-[#9FB3AE] z-30 flex flex-col p-4 shadow-2xl">
                                <div className="flex items-center justify-between border-b border-[#DCE6E3] pb-3 mb-3">
                                    <span className="font-bold text-sm text-[#0F766E]">
                                        RESUME MEDIS RAWAT INAP ({currentSelectedTrxId})
                                    </span>
                                    <Button
                                        type="button"
                                        size="sm"
                                        className="bg-[#DC2626] hover:bg-[#B91C1C] text-white"
                                        onClick={onCloseFrame8}
                                    >
                                        Tutup
                                    </Button>
                                </div>
                                <div className="flex-1 w-full border border-[#DCE6E3] rounded-lg p-5 bg-[#F0F5F4] overflow-y-auto font-sans text-[13px] leading-relaxed text-[#0F172A] whitespace-pre-wrap">
                                    {getPemeriksaanText()}
                                </div>
                            </div>
                        )}

                        <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 gap-3 overflow-y-auto xl:overflow-hidden pr-0.5 xl:pr-0">
                            <div className="xl:col-span-7 flex flex-col gap-3 xl:min-h-0">
                                {/* INPUT LIST RIWAYAT KUNJUNGAN (DEFAULT HARI INI) */}
                                <Card className="shrink-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 overflow-hidden">
                                    <CardContent className="p-2.5 flex flex-col sm:flex-row sm:items-center gap-2 bg-[#EEF4F2]">
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                                <History className="h-4 w-4" />
                                            </div>
                                            <span className="text-xs font-bold text-[#0F172A]">Riwayat Kunjungan</span>
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <Select
                                                value={currentSelectedTrxId}
                                                onValueChange={handleChangeRiwayatSelect}
                                            >
                                                <SelectTrigger className="h-8 w-full bg-white border-[#DCE6E3] text-xs font-medium text-[#0F172A] shadow-none">
                                                    <SelectValue placeholder="Pilih riwayat kunjungan..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {activeRiwayatList.map((row) => {
                                                        const isToday = row.TANGGAL.startsWith(todayDateStr)
                                                        return (
                                                            <SelectItem
                                                                key={row.TRX_ID}
                                                                value={row.TRX_ID}
                                                                className="text-xs"
                                                            >
                                                                {isToday ? '[Hari Ini] ' : ''}
                                                                {row.TANGGAL} • [{row.RAWAT}] {row.TEMPAT} ({row.TRX_ID})
                                                                — {row.DOKTER}
                                                            </SelectItem>
                                                        )
                                                    })}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <label className="flex items-center gap-1.5 text-[11px] text-[#475569] bg-white px-2.5 h-8 rounded-md border border-[#DCE6E3] cursor-pointer shrink-0">
                                            <Checkbox
                                                checked={justMyDoctor}
                                                onCheckedChange={(val) => onToggleJustMyDoctor(Boolean(val))}
                                                className="h-3.5 w-3.5"
                                            />
                                            <span>Dokter Saya</span>
                                        </label>
                                    </CardContent>
                                </Card>

                                {/* PEMERIKSAAN & SOAP */}
                                <Card className="xl:flex-[1.3] xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                    <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center shrink-0">
                                                <Stethoscope className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <CardTitle className="text-sm font-bold text-[#0F172A] truncate">
                                                    Pemeriksaan &amp; SOAP ({currentSelectedTrxId || '-'})
                                                </CardTitle>
                                                {selectedRiwayatItem && (
                                                    <p className="text-[11px] text-[#475569] truncate">
                                                        {selectedRiwayatItem.TANGGAL} • {selectedRiwayatItem.TEMPAT} •{' '}
                                                        {selectedRiwayatItem.DOKTER}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            {activeTrxId !== '' && (
                                                <>
                                                    <Button
                                                        type="button"
                                                        size="xs"
                                                        variant="outline"
                                                        className="h-7 text-xs bg-white"
                                                        onClick={() => onCopyToEntry('subjektif')}
                                                    >
                                                        <Copy className="h-3 w-3 mr-1" /> Subjektif
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="xs"
                                                        variant="outline"
                                                        className="h-7 text-xs bg-white"
                                                        onClick={() => onCopyToEntry('fisik')}
                                                    >
                                                        <Copy className="h-3 w-3 mr-1" /> Fisik
                                                    </Button>
                                                </>
                                            )}
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="ghost"
                                                className="h-7 w-7 p-0 text-[#475569] hover:text-[#0F766E]"
                                                onClick={() =>
                                                    onOpenModal({
                                                        title: 'PEMERIKSAAN',
                                                        text: getPemeriksaanText(),
                                                    })
                                                }
                                            >
                                                <Maximize2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                        <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                            {getPemeriksaanText()}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* TINDAKAN MEDIS */}
                                <Card className="xl:flex-1 xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                    <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                                <Activity className="h-4 w-4" />
                                            </div>
                                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                                Tindakan Medis
                                            </CardTitle>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                        <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                            {getTindakanText()}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* E RESEP */}
                                <Card className="xl:flex-1 xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                    <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                                <Pill className="h-4 w-4" />
                                            </div>
                                            <CardTitle className="text-sm font-bold text-[#0F172A]">e Resep</CardTitle>
                                        </div>
                                        {activeTrxId !== '' && activeKlinis.hasResep && (
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                className="h-7 text-xs bg-[#CCFBF1]/70 border-[#0F766E]/30 text-[#0F766E]"
                                                onClick={() => onCopyToEntry('resep')}
                                            >
                                                <Copy className="h-3 w-3 mr-1" /> Gunakan Resep
                                            </Button>
                                        )}
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                        <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                            {activeKlinis.resep || 'Tidak Ada Resep'}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="xl:col-span-5 flex flex-col gap-3 xl:min-h-0">
                                {/* CATATAN PENTING (BACKGROUND MERAH) */}
                                <Card className="shrink-0 border-[#DC2626]/40 shadow-sm bg-[#FEF2F2] py-0 gap-0 overflow-hidden">
                                    <CardHeader className="shrink-0 px-4 py-2 border-b border-[#FECACA] bg-[#FEE2E2] flex flex-row items-center gap-2">
                                        <AlertTriangle className="h-4 w-4 text-[#B91C1C] shrink-0" />
                                        <CardTitle className="text-sm font-bold text-[#991B1B]">
                                            Catatan Penting
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-2.5 bg-[#FEF2F2]">
                                        <Textarea
                                            rows={2}
                                            value={currentCatatanPenting}
                                            onChange={(e) => handleCatatanPentingChange(e.target.value)}
                                            placeholder="Tulis catatan penting, peringatan klinis, atau risiko khusus pasien..."
                                            className="resize-none border-[#FCA5A5] bg-[#FEE2E2]/80 text-xs font-medium text-[#7F1D1D] placeholder:text-[#B91C1C]/60 shadow-none focus-visible:border-[#DC2626] focus-visible:bg-[#FEE2E2]"
                                        />
                                    </CardContent>
                                </Card>

                                {/* DIAGNOSIS */}
                                <Card className="xl:flex-1 xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                    <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-wrap items-center justify-between gap-2">
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">Diagnosis</CardTitle>
                                        <div className="flex items-center gap-1.5">
                                            {activeTrxId !== '' && isSameDoctor && (
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="h-7 text-xs bg-white"
                                                    onClick={() => onCopyToEntry('diagnosa')}
                                                >
                                                    <Copy className="h-3 w-3 mr-1" /> Salin
                                                </Button>
                                            )}
                                            <ButtonGroup>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={diagnosisTab === 'dokter' ? 'secondary' : 'ghost'}
                                                    className="h-7 text-xs px-2"
                                                    onClick={() => setDiagnosisTab('dokter')}
                                                >
                                                    Dokter
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={diagnosisTab === 'coding' ? 'secondary' : 'ghost'}
                                                    className="h-7 text-xs px-2"
                                                    onClick={() => setDiagnosisTab('coding')}
                                                >
                                                    Coding
                                                </Button>
                                            </ButtonGroup>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-3 overflow-y-auto space-y-1.5">
                                        {activeDiagnosaList.length ? (
                                            activeDiagnosaList.map((d, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-start gap-2.5 p-2 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] text-[13px]"
                                                >
                                                    <span className="px-2 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E] font-semibold text-xs shrink-0">
                                                        #{i + 1}
                                                    </span>
                                                    <span className="text-[#0F172A] font-medium leading-snug">{d}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-xs text-[#475569]">
                                                Tidak ada diagnosa atau dokter tidak mengentry
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* PROSEDUR */}
                                <Card className="xl:flex-1 xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                    <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-wrap items-center justify-between gap-2">
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">
                                            Prosedur (ICD 9)
                                        </CardTitle>
                                        <div className="flex items-center gap-1.5">
                                            {activeTrxId !== '' && isSameDoctor && (
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="h-7 text-xs bg-white"
                                                    onClick={() => onCopyToEntry('procedure')}
                                                >
                                                    <Copy className="h-3 w-3 mr-1" /> Salin
                                                </Button>
                                            )}
                                            <ButtonGroup>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={procedureTab === 'dokter' ? 'secondary' : 'ghost'}
                                                    className="h-7 text-xs px-2"
                                                    onClick={() => setProcedureTab('dokter')}
                                                >
                                                    Dokter
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant={procedureTab === 'coding' ? 'secondary' : 'ghost'}
                                                    className="h-7 text-xs px-2"
                                                    onClick={() => setProcedureTab('coding')}
                                                >
                                                    Coding
                                                </Button>
                                            </ButtonGroup>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1 min-h-0 p-3 overflow-y-auto space-y-1.5">
                                        {activeProsedurList.length ? (
                                            activeProsedurList.map((p, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] text-[13px]"
                                                >
                                                    <span className="text-[#0F172A] font-medium">{p.NAMA}</span>
                                                    {p.ICD9 && (
                                                        <Badge variant="outline" className="text-xs font-semibold">
                                                            {p.ICD9}
                                                        </Badge>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-xs text-[#475569]">Tidak ada data prosedur</p>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* SEP & TARIF */}
                                <Card className="shrink-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 overflow-hidden">
                                    <CardHeader className="px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">
                                            SEP: {activeKlinis.nomorSep || '-'}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-3 grid grid-cols-2 gap-2">
                                        <div className="p-2 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3]">
                                            <p className="text-xs text-[#475569]">Tarif Rumah Sakit</p>
                                            <p className="text-sm font-bold text-[#0F172A]">
                                                Rp {Number(tRS).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                        <div className={`p-2 rounded-lg border ${cbgBadgeClass}`}>
                                            <p className="text-xs opacity-85">Tarif InaCBG&apos;s</p>
                                            <p className="text-sm font-bold">
                                                Rp {Number(tCB).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                )}

                {currentSection === 'penunjang' && (
                    <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-3 gap-3 overflow-y-auto xl:overflow-hidden pr-0.5 xl:pr-0">
                        <Card className="xl:h-full xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">Laboratorium</CardTitle>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-7 text-xs bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                    onClick={() =>
                                        onOpenModal({
                                            title: `HASIL LABORATORIUM (${currentSelectedTrxId || '-'})`,
                                            text: getLabText(),
                                        })
                                    }
                                >
                                    Cetak Hasil Lab
                                </Button>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                    {getLabText()}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="xl:h-full xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">Radiologi</CardTitle>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-7 text-xs bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                    onClick={() =>
                                        onOpenModal({
                                            title: 'HASIL RADIOLOGI & CITRA PACS',
                                            text: getRadText(),
                                            showRadGrid: true,
                                        })
                                    }
                                >
                                    Lihat PACS
                                </Button>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                    {getRadText()}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="xl:h-full xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">Penunjang Lain</CardTitle>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-7 text-xs bg-white"
                                    onClick={() =>
                                        onOpenModal({
                                            title: `RIWAYAT PENUNJANG PASIEN (${activeIdentitas.NO_RM || '-'})`,
                                            text: getPenunjangText(),
                                        })
                                    }
                                >
                                    Riwayat Penunjang
                                </Button>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                    {getPenunjangText()}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {currentSection === 'cppt' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2]">
                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                Catatan Perkembangan Pasien Terintegrasi (CPPT)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto space-y-3">
                            {activeCpptList.length ? (
                                activeCpptList.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] space-y-1.5"
                                    >
                                        <div className="flex items-center justify-between border-b border-[#DCE6E3] pb-1.5">
                                            <div className="flex items-center gap-2">
                                                <Badge className="bg-[#CCFBF1] text-[#0F766E] text-xs">
                                                    {item.profesi}
                                                </Badge>
                                                <span className="text-xs font-bold">{item.petugas}</span>
                                            </div>
                                            <span className="text-xs text-[#475569]">{item.waktu}</span>
                                        </div>
                                        <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{item.isi}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-[#475569] text-center py-8">Belum ada catatan CPPT</p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {currentSection === 'filescan' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2]">
                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                Berkas Scan Rekam Medis ({activeIdentitas.NO_RM || '-'})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto">
                            {activeFileScanList.length ? (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {activeFileScanList.map((doc, idx) => (
                                        <div
                                            key={idx}
                                            className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] space-y-1"
                                        >
                                            <p className="text-xs font-semibold text-[#0F766E]">{doc.tgl}</p>
                                            <h3 className="text-sm font-bold">{doc.judul}</h3>
                                            <p className="text-xs text-[#475569]">{doc.ket}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-[#475569] text-center py-8">
                                    Belum ada berkas scan tersimpan
                                </p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {currentSection === 'icare' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2]">
                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                Riwayat Pelayanan BPJS Kesehatan (iCare JKN)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto space-y-3 text-sm">
                            <div className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] space-y-1">
                                <p className="font-bold text-[#0F766E]">
                                    Penjamin: {activeIdentitas.asuransi || 'Belum terdata'}
                                </p>
                                <p>No. Kartu JKN: {activeIdentitas.ASURANSI_POLIS || '-'}</p>
                                <p>Kode BPJS DPJP: {activePosisi.ID_BPJS_DR || '-'}</p>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    )
}