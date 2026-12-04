import { useState } from 'react'
import {
    Activity,
    AlertTriangle,
    CalendarClock,
    CheckCircle2,
    ClipboardCheck,
    Copy,
    FileCheck2,
    FileText,
    FlaskConical,
    History,
    Maximize2,
    Pill,
    ShieldCheck,
    Stethoscope,
} from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Textarea } from '~/components/ui/textarea'
import AssesmentAwalTab from './assesment-awal-tab'
import {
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
    diagnosaCoding: ['K30 - Functional dyspepsia', 'K21.9 - Gastro-esophageal reflux disease without esophagitis'],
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
        tarifCbg: 40000,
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
    onSelectTrx?: (trxId: string) => void
    nmDokter?: string
    isSameDoctor?: boolean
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
    onCopyToEntry: (mode: 'subjektif' | 'fisik' | 'diagnosa' | 'procedure' | 'resep') => void
    onOpenModal: (data: FrBesarModalData) => void
    onNotify?: (text: string, variant?: 'success' | 'error') => void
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
    onSelectTrx,
    isSameDoctor = true,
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
    onCopyToEntry,
    onOpenModal,
    onNotify,
    formatPemeriksaanText,
    formatTindakanText,
    formatLabText,
    formatRadText,
    formatPenunjangText,
}: RekamMedisTabProps) {
    const [diagnosisTab, setDiagnosisTab] = useState<TabType>('dokter')
    const [procedureTab, setProcedureTab] = useState<TabType>('dokter')
    const [internalSelectedTrxId, setInternalSelectedTrxId] = useState<string>('')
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
    const activeRiwayatList = riwayatList?.length ? riwayatList : DUMMY_RIWAYAT_LIST
    const activeCpptList = cpptList?.length ? cpptList : DUMMY_CPPT_LIST
    const activeFileScanList = fileScanList?.length ? fileScanList : DUMMY_FILE_SCAN_LIST

    const currentSelectedTrxId =
        selectedTrxId || internalSelectedTrxId || activeRiwayatList[0]?.TRX_ID || 'RJ-20261130-0014'

    const selectedRiwayatItem =
        activeRiwayatList.find((item) => item.TRX_ID === currentSelectedTrxId) || activeRiwayatList[0]

    const handleSelectKunjungan = (trxId: string) => {
        setInternalSelectedTrxId(trxId)
        onSelectTrx?.(trxId)
        onSelectSection('ringkasan')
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
    const activeProsedurList = procedureTab === 'dokter' ? activeKlinis.prosedurDokter : activeKlinis.prosedurCoding

    const rekamMedisMenus: {
        id: RekamMedisSectionType
        title: string
        summary?: string
        hasData: boolean
        icon: typeof History
    }[] = [
        {
            id: 'riwayat',
            title: 'Riwayat Kunjungan',
            summary: `${activeRiwayatList.length}`,
            hasData: activeRiwayatList.length > 0,
            icon: CalendarClock,
        },
        {
            id: 'ringkasan',
            title: 'Ringkasan Kunjungan',
            summary: selectedRiwayatItem?.RAWAT || 'RJ',
            hasData: Boolean(activeKlinis.pemeriksaan),
            icon: History,
        },
        {
            id: 'assesment_awal',
            title: 'Asesmen Awal',
            summary: selectedRiwayatItem?.RAWAT || 'RJ',
            hasData: true,
            icon: ClipboardCheck,
        },
        {
            id: 'penunjang',
            title: 'Lab & Radiologi',
            summary: `${activeKlinis.lab.length + activeKlinis.rad.length}`,
            hasData: activeKlinis.lab.length + activeKlinis.rad.length > 0,
            icon: FlaskConical,
        },
        {
            id: 'cppt',
            title: 'CPPT',
            summary: `${activeCpptList.length}`,
            hasData: activeCpptList.length > 0,
            icon: FileText,
        },
        {
            id: 'filescan',
            title: 'File Scan',
            summary: `${activeFileScanList.length}`,
            hasData: activeFileScanList.length > 0,
            icon: FileCheck2,
        },
        {
            id: 'icare',
            title: 'iCare BPJS',
            summary: activeIdentitas.asuransi === 'BPJS Kesehatan' ? 'JKN' : 'Umum',
            hasData: Boolean(activeIdentitas.ASURANSI_POLIS),
            icon: ShieldCheck,
        },
    ]

    const handlePrintResume = () => {
        const printElement = document.getElementById('resume-medis-print-area')
        if (!printElement) return

        const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
            .map((node) => node.outerHTML)
            .join('\n')

        const iframe = document.createElement('iframe')
        iframe.style.position = 'fixed'
        iframe.style.right = '0'
        iframe.style.bottom = '0'
        iframe.style.width = '0'
        iframe.style.height = '0'
        iframe.style.border = '0'
        document.body.appendChild(iframe)

        const doc = iframe.contentWindow?.document
        if (!doc) return

        doc.open()
        doc.write(`
            <!DOCTYPE html>
            <html lang="id">
            <head>
                <meta charset="UTF-8" />
                <title>Resume Medis - ${currentSelectedTrxId || ''}</title>
                ${styles}
                <style>
                    @page {
                        size: A4 portrait;
                        margin: 10mm 12mm;
                    }
                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #ffffff !important;
                        color: #0F172A !important;
                        font-size: 12.5px !important;
                        line-height: 1.45 !important;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    #resume-medis-print-area {
                        width: 100% !important;
                        max-width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: none !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                    }
                    #resume-medis-print-area h2 {
                        font-size: 16px !important;
                    }
                    #resume-medis-print-area h3 {
                        font-size: 12.5px !important;
                    }
                    #resume-medis-print-area .text-xs {
                        font-size: 12px !important;
                        line-height: 1.45 !important;
                    }
                    #resume-medis-print-area .text-\\[11px\\] {
                        font-size: 11px !important;
                    }
                </style>
            </head>
            <body>
                ${printElement.outerHTML}
            </body>
            </html>
        `)
        doc.close()

        setTimeout(() => {
            iframe.contentWindow?.focus()
            iframe.contentWindow?.print()
            setTimeout(() => {
                if (document.body.contains(iframe)) {
                    document.body.removeChild(iframe)
                }
            }, 1000)
        }, 300)
    }

    return (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 overflow-hidden">
            {/* SUB NAV MENU DALAM BENTUK TABLE LIST */}
            <aside className="shrink-0 w-full lg:w-64 bg-[#F9FBFA] border border-[#9FB3AE] rounded-lg overflow-hidden shadow-xs flex flex-col">
                <div className="px-3 py-2 bg-[#EEF4F2] border-b border-[#DCE6E3] flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                        Berkas Rekam Medis
                    </span>
                    {currentSelectedTrxId && (
                        <Badge
                            variant="outline"
                            className="h-5 px-1.5 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]"
                        >
                            {currentSelectedTrxId}
                        </Badge>
                    )}
                </div>

                <div className="overflow-x-auto lg:overflow-y-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[#DCE6E3] bg-[#F0F5F4] text-[11px] font-semibold text-[#475569]">
                                <th className="py-1.5 px-3">Menu Berkas</th>
                                <th className="py-1.5 px-2.5 text-right">Info</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DCE6E3] text-xs">
                            {rekamMedisMenus.map((menu) => {
                                const Icon = menu.icon
                                const isSelected = activeSection === menu.id
                                return (
                                    <tr
                                        key={menu.id}
                                        onClick={() => onSelectSection(menu.id)}
                                        className={`cursor-pointer transition-colors ${
                                            isSelected
                                                ? 'bg-[#0F766E] text-white font-semibold'
                                                : 'text-[#0F172A] hover:bg-[#EEF4F2]'
                                        }`}
                                    >
                                        <td className="py-2.5 px-3">
                                            <div className="flex items-center gap-2">
                                                <Icon
                                                    className={`h-3.5 w-3.5 shrink-0 ${
                                                        isSelected ? 'text-white' : 'text-[#0F766E]'
                                                    }`}
                                                />
                                                <span className="truncate">{menu.title}</span>
                                            </div>
                                        </td>
                                        <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                                            {menu.summary && (
                                                <span
                                                    className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                        isSelected
                                                            ? 'bg-white/20 text-white'
                                                            : menu.hasData
                                                              ? 'bg-[#CCFBF1] text-[#0F766E]'
                                                              : 'bg-[#E2E8F0] text-[#475569]'
                                                    }`}
                                                >
                                                    {menu.summary}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </aside>

            {/* MODAL RESUME MEDIS */}
            {frame8Visible && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] z-30 flex items-center justify-center p-3 sm:p-5">
                    <div className="w-full max-w-4xl h-full max-h-[92vh] bg-[#F9FBFA] rounded-xl border border-[#9FB3AE] flex flex-col overflow-hidden shadow-2xl">
                        {/* HEADER MODAL */}
                        <div className="shrink-0 flex items-center justify-between border-b border-[#DCE6E3] bg-[#EEF4F2] px-4 py-3">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-[#0F766E]">
                                    RESUME MEDIS ({currentSelectedTrxId})
                                </span>
                                <Badge
                                    variant="outline"
                                    className="text-[11px] font-semibold bg-white border-[#0F766E]/30 text-[#0F766E]"
                                >
                                    {selectedRiwayatItem?.RAWAT || 'RJ'}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="bg-white border-[#9FB3AE] text-[#0F172A] hover:bg-[#F0F5F4]"
                                    onClick={handlePrintResume}
                                >
                                    Cetak Resume
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    className="bg-[#DC2626] hover:bg-[#B91C1C] text-white"
                                    onClick={onCloseFrame8}
                                >
                                    Tutup
                                </Button>
                            </div>
                        </div>

                        {/* ISI DOKUMEN RESUME MEDIS */}
                        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-[#F0F5F4]">
                            <div
                                id="resume-medis-print-area"
                                className="mx-auto max-w-3xl bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-7 shadow-xs space-y-5 text-[#0F172A]"
                            >
                                {/* KOP DOKUMEN */}
                                <div className="border-b-2 border-[#0F172A] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-base font-bold tracking-tight uppercase">
                                            Ringkasan Pulang / Resume Medis
                                        </h2>
                                        <p className="text-xs text-[#475569]">
                                            Unit Pelayanan: {selectedRiwayatItem?.TEMPAT || activePosisi.POLI}
                                        </p>
                                    </div>
                                    <div className="text-left sm:text-right text-xs">
                                        <p className="font-semibold font-mono">{currentSelectedTrxId || '-'}</p>
                                        <p className="text-[#475569]">No. SEP: {activeKlinis.nomorSep || '-'}</p>
                                    </div>
                                </div>

                                {/* IDENTITAS PASIEN */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3.5">
                                    <div className="grid grid-cols-[110px_1fr] gap-1">
                                        <span className="text-[#475569]">No. Rekam Medis</span>
                                        <span className="font-bold">: {activeIdentitas.NO_RM || '-'}</span>
                                    </div>
                                    <div className="grid grid-cols-[110px_1fr] gap-1">
                                        <span className="text-[#475569]">Tanggal Periksa</span>
                                        <span className="font-semibold">: {selectedRiwayatItem?.TANGGAL || '-'}</span>
                                    </div>
                                    <div className="grid grid-cols-[110px_1fr] gap-1">
                                        <span className="text-[#475569]">Nama Pasien</span>
                                        <span className="font-bold">: {activeIdentitas.NAME || '-'}</span>
                                    </div>
                                    <div className="grid grid-cols-[110px_1fr] gap-1">
                                        <span className="text-[#475569]">Penjamin</span>
                                        <span className="font-semibold">
                                            : {activeIdentitas.asuransi || '-'} ({activeIdentitas.ASURANSI_POLIS || '-'})
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-[110px_1fr] gap-1">
                                        <span className="text-[#475569]">Tgl Lahir / Umur</span>
                                        <span>
                                            : {activeIdentitas.TGL_LAHIR || '-'} ({activeIdentitas.UMUR || '-'})
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-[110px_1fr] gap-1">
                                        <span className="text-[#475569]">Jenis Kelamin</span>
                                        <span>: {activeIdentitas.GENDER === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                                    </div>
                                    <div className="grid grid-cols-[110px_1fr] gap-1 sm:col-span-2">
                                        <span className="text-[#475569]">Alamat</span>
                                        <span>: {activeIdentitas.ADDRESS || '-'}</span>
                                    </div>
                                    <div className="grid grid-cols-[110px_1fr] gap-1 sm:col-span-2">
                                        <span className="text-[#475569]">Riwayat Alergi</span>
                                        <span className="font-semibold text-[#B91C1C]">
                                            : {activeIdentitas.ALERGI || 'Tidak ada riwayat alergi'}
                                        </span>
                                    </div>
                                </div>

                                {/* 1. ANAMNESIS & PEMERIKSAAN FISIK (SOAP) */}
                                <div className="space-y-1.5">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E] border-b border-[#E2E8F0] pb-1">
                                        1. Anamnesis &amp; Pemeriksaan Klinis
                                    </h3>
                                    <div className="text-xs leading-relaxed whitespace-pre-wrap bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3">
                                        {activeKlinis.pemeriksaan?.PEMERIKSAAN || getPemeriksaanText()}
                                    </div>
                                </div>

                                {/* 2. DIAGNOSIS & PROSEDUR */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E] border-b border-[#E2E8F0] pb-1">
                                            2. Diagnosis (ICD-10)
                                        </h3>
                                        <div className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3 space-y-1">
                                            {activeKlinis.diagnosa.length ? (
                                                activeKlinis.diagnosa.map((diag, idx) => (
                                                    <p key={idx} className="font-medium">
                                                        {idx + 1}. {diag}
                                                    </p>
                                                ))
                                            ) : (
                                                <p className="text-[#64748B]">Tidak ada data diagnosis</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E] border-b border-[#E2E8F0] pb-1">
                                            3. Tindakan / Prosedur (ICD-9)
                                        </h3>
                                        <div className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3 space-y-1">
                                            {activeKlinis.prosedurDokter.length ? (
                                                activeKlinis.prosedurDokter.map((proc, idx) => (
                                                    <p key={idx} className="font-medium">
                                                        {idx + 1}. {proc.NAMA} {proc.ICD9 ? `(${proc.ICD9})` : ''}
                                                    </p>
                                                ))
                                            ) : (
                                                <p className="text-[#64748B]">Tidak ada prosedur khusus</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* 4. HASIL PEMERIKSAAN PENUNJANG */}
                                <div className="space-y-1.5">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E] border-b border-[#E2E8F0] pb-1">
                                        4. Pemeriksaan Penunjang (Lab &amp; Radiologi)
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3 space-y-1">
                                            <p className="font-bold text-[#334155]">Laboratorium:</p>
                                            {activeKlinis.lab.length ? (
                                                activeKlinis.lab.map((item, idx) => (
                                                    <div key={idx} className="pb-1 last:pb-0">
                                                        <p className="font-semibold">{item.NAME}</p>
                                                        <p className="text-[#475569]">{item.NOTE}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-[#64748B]">Tidak ada pemeriksaan lab</p>
                                            )}
                                        </div>
                                        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3 space-y-1">
                                            <p className="font-bold text-[#334155]">Radiologi:</p>
                                            {activeKlinis.rad.length ? (
                                                activeKlinis.rad.map((item, idx) => (
                                                    <div key={idx} className="pb-1 last:pb-0">
                                                        <p className="font-semibold">{item.NAME}</p>
                                                        <p className="text-[#475569]">{item.NOTE}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-[#64748B]">Tidak ada pemeriksaan radiologi</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* 5. TERAPI / OBAT PULANG */}
                                <div className="space-y-1.5">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E] border-b border-[#E2E8F0] pb-1">
                                        5. Terapi / Obat-obatan (e-Resep)
                                    </h3>
                                    <div className="text-xs font-mono leading-relaxed whitespace-pre-wrap bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3">
                                        {activeKlinis.resep || 'Tidak ada terapi obat'}
                                    </div>
                                </div>

                                {/* 6. INSTRUKSI TINDAK LANJUT & TANDA TANGAN DPJP */}
                                <div className="pt-2 border-t border-[#E2E8F0] flex flex-col sm:flex-row justify-between gap-4 text-xs">
                                    <div className="space-y-1 max-w-md">
                                        <p className="font-bold text-[#334155]">Catatan / Instruksi Khusus:</p>
                                        <p className="text-[#475569]">
                                            {currentCatatanPenting || 'Kontrol sesuai jadwal DPJP.'}
                                        </p>
                                    </div>

                                    <div className="text-center sm:min-w-[210px] space-y-12">
                                        <div>
                                            <p className="text-[#475569]">Dokter Penanggung Jawab Pelayanan,</p>
                                        </div>
                                        <div>
                                            <p className="font-bold underline">
                                                {selectedRiwayatItem?.DOKTER || activePosisi.DPJP || '-'}
                                            </p>
                                            <p className="text-[11px] text-[#475569]">
                                                Kode BPJS: {activePosisi.ID_BPJS_DR || '-'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* KONTEN 1 MENU 1 HALAMAN */}
            <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
                {/* MENU 1: RIWAYAT KUNJUNGAN */}
                {activeSection === 'riwayat' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <CalendarClock className="h-4 w-4 text-[#0F766E]" />
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Riwayat Kunjungan Pasien ({activeIdentitas.NO_RM || '-'})
                                </CardTitle>
                            </div>
                            <Badge variant="outline" className="text-xs bg-white text-[#0F766E] border-[#0F766E]/30">
                                Total: {activeRiwayatList.length} Kunjungan
                            </Badge>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 p-0 overflow-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead className="sticky top-0 bg-[#F0F5F4] border-b border-[#DCE6E3] text-[#475569] font-semibold">
                                    <tr>
                                        <th className="py-2.5 px-3">No. Transaksi</th>
                                        <th className="py-2.5 px-3">Tanggal</th>
                                        <th className="py-2.5 px-3">Jenis</th>
                                        <th className="py-2.5 px-3">Unit / Poli</th>
                                        <th className="py-2.5 px-3">Dokter</th>
                                        <th className="py-2.5 px-3 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#DCE6E3]">
                                    {activeRiwayatList.length ? (
                                        activeRiwayatList.map((item) => {
                                            const isCurrentTrx = item.TRX_ID === currentSelectedTrxId
                                            return (
                                                <tr
                                                    key={item.TRX_ID}
                                                    onClick={() => handleSelectKunjungan(item.TRX_ID)}
                                                    className={`cursor-pointer transition-colors ${
                                                        isCurrentTrx
                                                            ? 'bg-[#CCFBF1]/60 font-semibold text-[#0F172A]'
                                                            : 'hover:bg-[#EEF4F2] text-[#0F172A]'
                                                    }`}
                                                >
                                                    <td className="py-2.5 px-3 font-mono text-[#0F766E] font-bold">
                                                        {item.TRX_ID}
                                                    </td>
                                                    <td className="py-2.5 px-3 whitespace-nowrap">{item.TANGGAL}</td>
                                                    <td className="py-2.5 px-3">
                                                        <Badge variant="outline" className="text-[11px] bg-white">
                                                            {item.RAWAT}
                                                        </Badge>
                                                    </td>
                                                    <td className="py-2.5 px-3">{item.TEMPAT}</td>
                                                    <td className="py-2.5 px-3">{item.DOKTER}</td>
                                                    <td className="py-2.5 px-3 text-right">
                                                        {isCurrentTrx ? (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0F766E] text-white text-[11px]">
                                                                <CheckCircle2 className="h-3 w-3" /> Aktif
                                                            </span>
                                                        ) : (
                                                            <span className="text-[11px] text-[#0F766E] underline">
                                                                Lihat Ringkasan
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            )
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="py-8 text-center text-[#475569]">
                                                Belum ada riwayat kunjungan pasien
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                )}

                {/* MENU 2: RINGKASAN KUNJUNGAN */}
                {activeSection === 'ringkasan' && (
                    <div className="flex-1 min-h-0 overflow-y-auto pr-1">
                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
                            <div className="xl:col-span-7 flex flex-col gap-3">
                                {/* PEMERIKSAAN & SOAP */}
                                <Card className="border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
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
                                    <CardContent className="p-3 flex flex-col">
                                        <div className="max-h-72 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                            {getPemeriksaanText()}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* TINDAKAN MEDIS */}
                                <Card className="border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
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
                                    <CardContent className="p-3 flex flex-col">
                                        <div className="max-h-56 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                            {getTindakanText()}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* E RESEP */}
                                <Card className="border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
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
                                    <CardContent className="p-3 flex flex-col">
                                        <div className="max-h-56 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                            {activeKlinis.resep || 'Tidak Ada Resep'}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="xl:col-span-5 flex flex-col gap-3">
                                {/* CATATAN PENTING */}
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
                                <Card className="border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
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
                                    <CardContent className="p-3 space-y-1.5">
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
                                <Card className="border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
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
                                    <CardContent className="p-3 space-y-1.5">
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

                {/* MENU 3: ASESMEN AWAL */}
                {activeSection === 'assesment_awal' && (
                    <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
                        <div className="flex items-center gap-2 px-1">
                            <ClipboardCheck className="h-4 w-4 text-[#0F766E]" />
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                                Asesmen Awal Keperawatan &amp; Medis
                            </h3>
                        </div>
                        <AssesmentAwalTab
                            key={currentSelectedTrxId}
                            pasienId={activeIdentitas.NO_RM}
                            perawatan={selectedRiwayatItem?.RAWAT || 'RJ'}
                            identitas={activeIdentitas}
                            posisi={activePosisi}
                            onSaveSuccess={() => {
                                onSelectSection('ringkasan')
                                onNotify?.('Data asesmen awal berhasil disimpan.', 'success')
                            }}
                            onCancel={() => onSelectSection('ringkasan')}
                            onOpenLab={() => onSelectSection('penunjang')}
                            onNotify={onNotify}
                        />
                    </div>
                )}

                {/* MENU 4: LAB & RADIOLOGI */}
                {activeSection === 'penunjang' && (
                    <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
                        <div className="flex items-center gap-2 px-1">
                            <FlaskConical className="h-4 w-4 text-[#0F766E]" />
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                                Pemeriksaan Penunjang (Lab &amp; Radiologi)
                            </h3>
                        </div>
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
                            <Card className="border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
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
                                <CardContent className="p-3 flex flex-col">
                                    <div className="min-h-[160px] max-h-96 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {getLabText()}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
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
                                <CardContent className="p-3 flex flex-col">
                                    <div className="min-h-[160px] max-h-96 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {getRadText()}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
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
                                <CardContent className="p-3 flex flex-col">
                                    <div className="min-h-[160px] max-h-96 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {getPenunjangText()}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}

                {/* MENU 5: CPPT */}
                {activeSection === 'cppt' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center gap-2">
                            <FileText className="h-4 w-4 text-[#0F766E]" />
                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                Catatan Perkembangan Pasien Terintegrasi (CPPT)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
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

                {/* MENU 6: FILE SCAN */}
                {activeSection === 'filescan' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center gap-2">
                            <FileCheck2 className="h-4 w-4 text-[#0F766E]" />
                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                Berkas Scan Rekam Medis ({activeIdentitas.NO_RM || '-'})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 overflow-y-auto p-4">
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

                {/* MENU 7: ICARE BPJS */}
                {activeSection === 'icare' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                Riwayat Pelayanan BPJS Kesehatan (iCare JKN)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 text-sm">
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