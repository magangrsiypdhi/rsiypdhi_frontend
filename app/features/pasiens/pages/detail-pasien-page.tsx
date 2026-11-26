import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router'
import {
    ArrowLeft,
    Plus,
    FileText,
    Printer,
    Hand,
    Pill,
    Info,
    Save,
    User,
    Calendar,
    Stethoscope,
    ShieldCheck,
    Activity,
    ClipboardList,
    FileSpreadsheet,
    History,
    ExternalLink,
    Maximize2,
    Copy,
    AlertCircle,
    Building2,
} from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Checkbox } from '~/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'

type RawatType = 'RJ' | 'RI'
type TabType = 'dokter' | 'coding'
type MainTabType = 'ringkasan' | 'penunjang' | 'riwayat'

type PageState = {
    trxId: string
    rawat: RawatType
    tanggal: string
    doctorId: string
    justMyDoctor: boolean
    diagnosisTab: TabType
    procedureTab: TabType
    activeMainTab: MainTabType
    identitas: any
    posisi: any
    pemeriksaanTerakhir: any
    catatanPasien: string
    riwayatList: any[]
    klinis: any
    frame8Visible: boolean
    frBesar: {
        title: string
        text: string
        showRadGrid?: boolean
    } | null
    modalAlergi: boolean
    modalCatatan: boolean
    inputCatatan: string
    modalUnload: boolean
}

const DUMMY_IDENTITAS = {
    NO_RM: '00-48-29-15',
    NAME: 'Andi Kurniawan Pratama',
    TGL_LAHIR: '14 Mei 1988',
    UMUR: '38 Thn 6 Bln',
    asuransi: 'BPJS Kesehatan',
    ASURANSI_POLIS: '0001482910492',
    ALERGI: '[Obat] Amoxicillin 500mg (Ruam kemerahan dan gatal pada kulit)\n[Makanan] Udang Laut (Sesak ringan)',
}

const DUMMY_POSISI = {
    ANTRIAN: 'A-014',
    KAMAR_ID: 'Melati 302',
    DPJP: 'dr. Sari Putri, Sp.PD',
    DOKTER: 'dr. Sari Putri, Sp.PD',
    POLI: 'Poli Penyakit Dalam',
}

const DUMMY_RIWAYAT = [
    {
        TRX_ID: 'RJ-20261126-0014',
        TANGGAL: '26 Nov 2026 09:45',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'RJ-20261012-0089',
        TANGGAL: '12 Okt 2026 10:15',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'UGD-20260804-0007',
        TANGGAL: '04 Agu 2026 22:10',
        RAWAT: 'RJ',
        TEMPAT: 'UGD',
        DOKTER: 'dr. Hendra Wijaya',
        DR_ID: 'DR009',
        KONSUL: true,
    },
    {
        TRX_ID: 'RI-20260519-0031',
        TANGGAL: '19 Mei 2026 14:30',
        RAWAT: 'RI',
        TEMPAT: 'Bangsal Melati',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
]

const DUMMY_KLINIS_MAP: Record<string, any> = {
    'RJ-20261126-0014': {
        pemeriksaan: {
            NAME: 'dr. Sari Putri, Sp.PD',
            PEMERIKSAAN:
                'S: Pasien mengeluh nyeri ulu hati sejak 3 hari lalu disertai mual terutama setelah makan pedas, demam disangkal.\n' +
                'O: KU: Sedang, Compos Mentis | TD: 125/80 mmHg | Nadi: 84 x/mnt | Suhu: 36,7 °C | RR: 18 x/mnt | Nyeri tekan epigastrium (+).\n' +
                'A: Dispepsia Fungsional + Riwayat Hipertensi Terkontrol.\n' +
                'P: Terapi medikamentosa oral, edukasi pola makan teratur, kontrol ulang 1 minggu.',
            REHAB_ANJURAN: 'Tidak diperlukan',
            REHAB_EVALUASI: 'Stabil',
            REHAB_SUSPEK_PENYAKIT_KERJA: 'Tidak',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '-',
            REHAB_TINDAKAN: '-',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Pemeriksaan Dokter Spesialis',
                TINDAKAN: 'TND-001',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Konsultasi dan pemeriksaan fisik lengkap',
                DATE_TIME: '26 Nov 2026 09:50',
            },
            {
                TINDAKAN_NAME: 'Rekam Jantung (EKG 12 Lead)',
                TINDAKAN: 'TND-042',
                PETUGAS_NAME: 'Ns. Rina Marlina, S.Kep',
                NOTE: 'Irama sinus normal, HR 82 bpm',
                DATE_TIME: '26 Nov 2026 10:02',
            },
        ],
        diagnosa: ['K30 - Functional dyspepsia', 'I10 - Essential (primary) hypertension'],
        diagnosaCoding: ['K30 - Dispepsia (Utama)', 'I10 - Hipertensi Esensial (Sekunder)'],
        prosedurDokter: [
            { NAMA: 'Electrocardiogram', ICD9: '89.52' },
            { NAMA: 'General Physical Examination', ICD9: '89.7' },
        ],
        prosedurCoding: [{ NAMA: 'Electrocardiogram (EKG)', ICD9: '89.52' }],
        lab: [
            {
                NAME: 'Darah Lengkap Otomatis',
                LAB_CODE: 'LAB-DL01',
                NOTE: 'Hemoglobin: 14.2 g/dL, Leukosit: 7.800 /uL, Trombosit: 265.000 /uL, Hematokrit: 42%',
                DOKTER_NAME: 'dr. Bambang Sutrisno, Sp.PK',
                MODIDATE: '26 Nov 2026 10:25',
            },
            {
                NAME: 'Gula Darah Sewaktu (GDS)',
                LAB_CODE: 'LAB-GD02',
                NOTE: 'Glukosa Sewaktu: 108 mg/dL (Normal < 140)',
                DOKTER_NAME: 'dr. Bambang Sutrisno, Sp.PK',
                MODIDATE: '26 Nov 2026 10:25',
            },
        ],
        rad: [
            {
                NAME: 'Rontgen Thorax PA',
                RADIO_ID: 'RAD-THX01',
                SEQ_NO: '1',
                NOTE: 'Cor: Bentuk dan ukuran normal. Pulmo: Tidak tampak infiltrat maupun efusi pleura. Kesan: Thorax dalam batas normal.',
                DOKTER_NAME: 'dr. Ratna Dewi, Sp.Rad',
                PERAWAT_NAME: 'Ahmad Fauzi, Amd.Rad',
                MODIDATE: '26 Nov 2026 10:40',
            },
        ],
        penunjangLain: [
            {
                TINDAKAN: 'USG Abdomen Atas',
                KESIMPULAN: 'Hepar, kandung empedu, pankreas, dan lien dalam batas normal. Tidak tampak batu empedu.',
                DR_PENGIRIM: 'dr. Sari Putri, Sp.PD',
                DR_PERIKSA: 'dr. Ratna Dewi, Sp.Rad',
                TGL_PERIKSA: '26 Nov 2026 11:00',
            },
        ],
        resep:
            'R/ Omeprazole 20 mg Caps No. XIV\n   S 2 dd 1 caps a.c. (30 menit sebelum makan)\n\n' +
            'R/ Sucralfate Suspensi 500mg/5ml Fls No. I\n   S 3 dd 1 Cth a.c.\n\n' +
            'R/ Amlodipine 5 mg Tab No. XXX\n   S 1 dd 1 tab (pagi hari)',
        hasResep: true,
        hasOperasi: true,
        teleRadBaseUrl: 'https://pacs.rs-simulasi.local/',
        tarif: {
            tarifRs: 485000,
            tarifCbg: 560000,
        },
    },
    'RJ-20261012-0089': {
        pemeriksaan: {
            NAME: 'dr. Sari Putri, Sp.PD',
            PEMERIKSAAN:
                'S: Kontrol rutin hipertensi, keluhan pusing berkurang.\n' +
                'O: TD: 130/80 mmHg | Nadi: 78 x/mnt | Suhu: 36,5 °C.\n' +
                'A: Hipertensi terkontrol.\n' +
                'P: Lanjutkan Amlodipine 5 mg 1x1.',
            REHAB_ANJURAN: '-',
            REHAB_EVALUASI: '-',
            REHAB_SUSPEK_PENYAKIT_KERJA: '-',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '-',
            REHAB_TINDAKAN: '-',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Pemeriksaan Dokter Spesialis',
                TINDAKAN: 'TND-001',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Kontrol rutin',
                DATE_TIME: '12 Okt 2026 10:20',
            },
        ],
        diagnosa: ['I10 - Essential (primary) hypertension'],
        diagnosaCoding: ['I10 - Hipertensi Esensial'],
        prosedurDokter: [],
        prosedurCoding: [],
        lab: [],
        rad: [],
        penunjangLain: [],
        resep: 'R/ Amlodipine 5 mg Tab No. XXX\n   S 1 dd 1 tab',
        hasResep: true,
        hasOperasi: false,
        teleRadBaseUrl: 'https://pacs.rs-simulasi.local/',
        tarif: {
            tarifRs: 210000,
            tarifCbg: 195000,
        },
    },
}

export default function DetailPasienPage() {
    const params = useParams()
    const pasienId = params.pasienId || params.rmId || '00-48-29-15'
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()

    const TRX_ID = searchParams.get('trx_id') || 'RJ-20261126-0014'
    const Perawatan = (searchParams.get('perawatan') as RawatType) || 'RJ'
    const DR_ID = searchParams.get('dr_id') || 'DR001'
    const NM_DOKTER = searchParams.get('nm_dokter') || 'dr. Sari Putri, Sp.PD'
    const ONPROSES = searchParams.get('on_proses') !== 'false'

    const [state, setState] = useState<PageState>({
        trxId: TRX_ID,
        rawat: Perawatan,
        tanggal: '26 Nov 2026 09:45',
        doctorId: DR_ID,
        justMyDoctor: false,
        diagnosisTab: 'dokter',
        procedureTab: 'dokter',
        activeMainTab: 'ringkasan',
        identitas: DUMMY_IDENTITAS,
        posisi: DUMMY_POSISI,
        pemeriksaanTerakhir: {
            TrxID: 'RJ-20261012-0089',
            Rawat: 'RJ',
            DateTime: '12 Okt 2026',
            TEMPAT: 'Poli Penyakit Dalam',
            nmDokter: 'dr. Sari Putri, Sp.PD',
        },
        catatanPasien:
            'Pasien memiliki riwayat alergi berat terhadap golongan Penisilin (Amoxicillin). Hindari peresepan NSAID dosis tinggi karena keluhan dispepsia berulang.',
        riwayatList: DUMMY_RIWAYAT,
        klinis: DUMMY_KLINIS_MAP['RJ-20261126-0014'],
        frame8Visible: false,
        frBesar: null,
        modalAlergi: false,
        modalCatatan: false,
        inputCatatan: '',
        modalUnload: false,
    })

    const [formAlergi, setFormAlergi] = useState({
        jenis: 'Obat',
        agen: '',
        reaksi: '',
        keterangan: '',
    })

    const {
        trxId: TrxID,
        rawat: Rawat,
        tanggal: TGLP,
        doctorId: sDrPemeriksa,
        justMyDoctor,
        diagnosisTab,
        procedureTab,
        activeMainTab,
        identitas,
        posisi,
        pemeriksaanTerakhir,
        catatanPasien,
        riwayatList,
        klinis,
        frame8Visible,
        frBesar,
        modalAlergi,
        modalCatatan,
        inputCatatan,
        modalUnload,
    } = state

    const updateState = (patch: Partial<PageState>) => setState((prev) => ({ ...prev, ...patch }))

    const loadRiwayat = useCallback(
        (filterDokter: boolean) => {
            const filtered = filterDokter
                ? DUMMY_RIWAYAT.filter((r) => r.DR_ID === DR_ID)
                : DUMMY_RIWAYAT
            updateState({ riwayatList: filtered })
        },
        [DR_ID],
    )

    const loadDetailKunjungan = useCallback((selectedId: string) => {
        const detail = DUMMY_KLINIS_MAP[selectedId] || DUMMY_KLINIS_MAP['RJ-20261126-0014']
        updateState({ klinis: detail })
    }, [])

    useEffect(() => {
        if (TrxID) {
            loadDetailKunjungan(TrxID)
        }
    }, [TrxID, loadDetailKunjungan])

    const handleRowClick = (row: any) => {
        updateState({
            trxId: row.TRX_ID,
            tanggal: row.TANGGAL,
            rawat: row.RAWAT,
            doctorId: row.DR_ID || '',
            frame8Visible: row.RAWAT === 'RI',
            activeMainTab: 'ringkasan',
        })
    }

    const handleCommand1 = (copyResep = false) => {
        const activeTrxId = TRX_ID || TrxID
        if (!activeTrxId) return
        alert(`Membuka form entry pemeriksaan untuk ${activeTrxId} (Copy Resep: ${copyResep ? 'Ya' : 'Tidak'})`)
        navigate(`/rme/${pasienId}/entry?trx_id=${activeTrxId}&copy_resep=${copyResep}&is_baru=false`)
    }

    const handleCopyMode = (mode: 'subjektif' | 'fisik' | 'diagnosa' | 'procedure') => {
        alert(`Data ${mode.toUpperCase()} dari kunjungan ${TrxID} berhasil disalin ke lembar pemeriksaan aktif.`)
    }

    const handleSimpanAlergi = () => {
        if (!formAlergi.agen.trim() || !formAlergi.reaksi.trim()) {
            alert('Nama pemicu alergi dan reaksi klinis wajib diisi.')
            return
        }

        const formattedAlergi = `[${formAlergi.jenis}] ${formAlergi.agen} (${formAlergi.reaksi})${
            formAlergi.keterangan ? ` • Ket: ${formAlergi.keterangan}` : ''
        }`
        const alergiGabungan = identitas?.ALERGI ? `${identitas.ALERGI}\n${formattedAlergi}` : formattedAlergi

        setState((prev) => ({
            ...prev,
            identitas: { ...prev.identitas, ALERGI: alergiGabungan },
            modalAlergi: false,
        }))
        setFormAlergi({ jenis: 'Obat', agen: '', reaksi: '', keterangan: '' })
    }

    const handleSimpanCatatanDokter = () => {
        updateState({
            catatanPasien: inputCatatan,
            modalCatatan: false,
        })
    }

    const handleCommand16Icare = () => {
        alert(`Simulasi membuka portal BPJS i-Care untuk No. Kartu ${identitas?.ASURANSI_POLIS || '-'}`)
    }

    const handleCommand19JadwalOp = () => {
        alert(`Simulasi membuka jadwal operasi untuk pasien ${identitas?.NAME || '-'}`)
    }

    const handleCmdClose = () => {
        if (ONPROSES) {
            updateState({ modalUnload: true })
        } else {
            navigate(-1)
        }
    }

    const handleConfirmUnload = (action: 'yes' | 'no') => {
        updateState({ modalUnload: false })
        alert(
            action === 'yes'
                ? 'Status pasien ditandai: SUDAH SELESAI DIPERIKSA.'
                : 'Status pasien ditandai: BELUM SELESAI DIPERIKSA.',
        )
    }

    const formatPemeriksaanText = () => {
        if (!klinis) return ''
        if (klinis.pemeriksaan) {
            const p = klinis.pemeriksaan
            return (
                `DOKTER: ${p.NAME || ''}\n\n${p.PEMERIKSAAN || ''}\n\n` +
                `Anjuran Rehabilitasi: ${p.REHAB_ANJURAN || ''}\n` +
                `Evaluasi: ${p.REHAB_EVALUASI || ''}\n` +
                `Suspek Penyakit Akibat Kerja: ${p.REHAB_SUSPEK_PENYAKIT_KERJA || ''}\n` +
                `Frekuensi per Siklus: ${p.REHAB_FREKUENSI_TINDAKAN_SIKLUS || ''}\n` +
                `Tindakan Rehabilitasi: ${p.REHAB_TINDAKAN || ''}`
            )
        }
        return 'Tidak ada pemeriksaan atau dokter tidak mengentry'
    }

    const formatTindakanText = () => {
        if (!klinis?.tindakan?.length) return 'Tidak Ada Tindakan'
        return klinis.tindakan
            .map(
                (t: any, i: number) =>
                    `${i + 1}. ${t.TINDAKAN_NAME} (${t.TINDAKAN})\nPetugas : ${t.PETUGAS_NAME}\nKet : ${t.NOTE || '-'}\nWaktu : ${t.DATE_TIME}`,
            )
            .join('\n\n')
    }

    const formatLabText = () => {
        if (!klinis?.lab?.length) return 'Tidak ada pemeriksaan Laboratorium'
        return klinis.lab
            .map(
                (l: any, i: number) =>
                    `${i + 1}. ${l.NAME} (${l.LAB_CODE})\nHASIL :\n${(l.NOTE || '').split(',').join('\n')}\nDokter : ${l.DOKTER_NAME || '-'}\nWaktu : ${l.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatRadText = () => {
        if (!klinis?.rad?.length) return 'Tidak ada pemeriksaan Radiologi'
        return klinis.rad
            .map(
                (r: any, i: number) =>
                    `${i + 1}. ${r.NAME} (${r.RADIO_ID})\nHASIL :\n${r.NOTE || '-'}\nDokter : ${r.DOKTER_NAME || '-'}\nRadiografer : ${r.PERAWAT_NAME || '-'}\nWaktu : ${r.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatPenunjangText = () => {
        if (!klinis?.penunjangLain?.length) return 'Tidak Ada Penunjang Lain.'
        return klinis.penunjangLain
            .map(
                (p: any, i: number) =>
                    `${i + 1}. ${p.TINDAKAN}\nKESIMPULAN :\n${p.KESIMPULAN || '-'}\nDokter Pengirim : ${p.DR_PENGIRIM || '-'}\nDokter Periksa : ${p.DR_PERIKSA || '-'}\nWaktu : ${p.TGL_PERIKSA}`,
            )
            .join('\n\n')
    }

    const tRS = klinis?.tarif?.tarifRs || 0
    const tCB = klinis?.tarif?.tarifCbg || 0
    const cbgBadgeClass =
        tRS > tCB
            ? 'bg-red-50 text-red-700 border-red-200'
            : tRS < tCB
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-slate-100 text-slate-700 border-slate-200'

    const activeDiagnosaList =
        (diagnosisTab === 'dokter' ? klinis?.diagnosa : klinis?.diagnosaCoding) || []
    const activeProsedurList =
        (procedureTab === 'dokter' ? klinis?.prosedurDokter : klinis?.prosedurCoding) || []

    const initials = (identitas?.NAME || 'PS')
        .split(' ')
        .slice(0, 2)
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()

    return (
        <div className="min-h-screen w-full bg-slate-50/80 text-slate-800 flex flex-col">
            {/* TOP BAR & BREADCRUMB */}
            <header className="bg-white border-b border-slate-200 px-4 lg:px-6 py-3.5 sticky top-0 z-20">
                <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 rounded-lg border-slate-200 text-slate-600 hover:bg-slate-100 shrink-0"
                            onClick={handleCmdClose}
                            title="Kembali"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div className="min-w-0">
                            <h1 className="text-lg font-bold text-slate-900 leading-tight truncate">
                                Rekam Medis Pasien
                            </h1>
                            <p className="text-xs text-slate-500 flex items-center gap-1.5 truncate mt-0.5">
                                <span>{Rawat === 'RI' ? 'Rawat Inap' : 'Rawat Jalan'}</span>
                                <span>&gt;</span>
                                <span>
                                    {Rawat === 'RI'
                                        ? `Ruang ${posisi?.KAMAR_ID || '-'}`
                                        : posisi?.POLI || 'Poliklinik'}
                                </span>
                                <span>&gt;</span>
                                <span className="text-blue-600 font-medium">Rekam Medis</span>
                            </p>
                        </div>
                    </div>

                    {/* AKSI CEPAT HEADER */}
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 text-xs border-slate-200 bg-white hover:bg-slate-50"
                            onClick={() =>
                                updateState({
                                    frBesar: {
                                        title: `BERKAS SCAN REKAM MEDIS (${identitas?.NO_RM})`,
                                        text: 'Simulasi dokumen hasil scan:\n1. Lembar Persetujuan Umum (General Consent)\n2. Surat Rujukan FKTP\n3. Hasil Pemeriksaan Penunjang Luar',
                                    },
                                })
                            }
                        >
                            <FileText className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                            File Scan
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 text-xs border-slate-200 bg-white hover:bg-slate-50"
                            onClick={() =>
                                updateState({
                                    frBesar: {
                                        title: `CATATAN PERKEMBANGAN PASIEN TERINTEGRASI (CPPT) - ${TrxID}`,
                                        text: '[26 Nov 2026 09:45 - Perawat Poli]\nS: Nyeri ulu hati skala 4\nO: TD 125/80 mmHg, N 84x/m, S 36.7 C\nA: Nyeri akut\nP: Observasi TTV, kolaborasi DPJP\n\n[26 Nov 2026 09:55 - dr. Sari Putri, Sp.PD]\nS: Mual dan perih epigastrium\nO: Nyeri tekan epigastrium (+)\nA: Dispepsia Fungsional\nP: Omeprazole 2x20mg, Sucralfate 3x1 Cth',
                                    },
                                })
                            }
                        >
                            <ClipboardList className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                            CPPT
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 text-xs border-slate-200 bg-white hover:bg-slate-50"
                            onClick={handleCommand16Icare}
                        >
                            <ExternalLink className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                            i-Care BPJS
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={!TrxID}
                            className="h-9 text-xs px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                            onClick={() => handleCommand1(false)}
                        >
                            <Plus className="h-4 w-4 mr-1.5" />
                            {ONPROSES ? 'Entry Pemeriksaan' : 'Edit Pemeriksaan'}
                        </Button>
                    </div>
                </div>
            </header>

            <div className="max-w-[1600px] w-full mx-auto px-4 lg:px-6 py-4 space-y-4 flex-1">
                {/* PATIENT BANNER CARD */}
                <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                    <CardContent className="p-4 lg:p-5">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                            {/* KIRI: AVATAR + IDENTITAS PASIEN */}
                            <div className="flex items-start sm:items-center gap-4 min-w-0">
                                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center text-xl font-bold shrink-0 shadow-xs">
                                    {initials}
                                </div>
                                <div className="space-y-1.5 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-lg font-bold text-slate-900 truncate">
                                            {identitas?.NAME || 'Memuat data pasien...'}
                                        </h2>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-6 text-[11px] px-2 border-slate-200 text-slate-600"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'DETAIL SURAT ELIGIBILITAS PESERTA (SEP)',
                                                        text: `No. SEP      : 0123R0011126V004821\nTgl. SEP     : 26 November 2026\nNo. Kartu    : ${identitas?.ASURANSI_POLIS}\nNama Peserta : ${identitas?.NAME}\nPoli Tujuan  : ${posisi?.POLI}\nDPJP         : ${posisi?.DOKTER}\nDiagnosa Awal: K30 - Functional dyspepsia`,
                                                    },
                                                })
                                            }
                                        >
                                            Detail SEP
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="text-slate-400 w-20 shrink-0 flex items-center gap-1">
                                                <User className="h-3.5 w-3.5" /> No. RM
                                            </span>
                                            <span className="font-semibold text-slate-700 font-mono">
                                                : {identitas?.NO_RM || pasienId}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-slate-400 w-20 shrink-0 flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5" /> Tgl Lahir
                                            </span>
                                            <span className="font-medium text-slate-700">
                                                : {identitas?.TGL_LAHIR || '-'} ({identitas?.UMUR || '-'})
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-slate-400 w-20 shrink-0 flex items-center gap-1">
                                                <ShieldCheck className="h-3.5 w-3.5" /> Penjamin
                                            </span>
                                            <span className="font-medium text-slate-700 truncate">
                                                : {identitas?.asuransi || '-'} ({identitas?.ASURANSI_POLIS || '-'})
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-slate-400 w-20 shrink-0 flex items-center gap-1">
                                                <AlertCircle className="h-3.5 w-3.5 text-rose-500" /> Alergi
                                            </span>
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <span
                                                    className={`font-medium truncate max-w-[200px] ${
                                                        identitas?.ALERGI ? 'text-rose-600 font-semibold' : 'text-slate-600'
                                                    }`}
                                                    title={identitas?.ALERGI || 'Tidak ada catatan alergi'}
                                                >
                                                    : {identitas?.ALERGI ? identitas.ALERGI.split('\n')[0] : 'Tidak ada alergi'}
                                                </span>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="h-5 px-1.5 text-[10px] border-rose-200 text-rose-600 hover:bg-rose-50"
                                                    onClick={() => {
                                                        setFormAlergi({
                                                            jenis: 'Obat',
                                                            agen: '',
                                                            reaksi: '',
                                                            keterangan: '',
                                                        })
                                                        updateState({ modalAlergi: true })
                                                    }}
                                                >
                                                    + Alergi
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* TENGAH: STATUS PILLS */}
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                                    <Activity className="h-3.5 w-3.5" />
                                    {Rawat === 'RI' ? 'Rawat Inap' : 'Rawat Jalan'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    {identitas?.asuransi || 'Umum'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200/80">
                                    <Building2 className="h-3.5 w-3.5" />
                                    {Rawat === 'RI'
                                        ? `Kamar ${posisi?.KAMAR_ID || '-'}`
                                        : posisi?.POLI || 'Poliklinik'}
                                </span>
                            </div>

                            {/* KANAN: METADATA KUNJUNGAN */}
                            <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs space-y-1 shrink-0 min-w-[260px]">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400">No. Kunjungan</span>
                                    <span className="font-mono font-semibold text-slate-800">: {TrxID || '-'}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400">Tanggal</span>
                                    <span className="font-medium text-slate-700">: {TGLP || '-'}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-400">{Rawat === 'RI' ? 'DPJP' : 'Dokter'}</span>
                                    <span className="font-semibold text-slate-800 truncate max-w-[165px]">
                                        : {Rawat === 'RI' ? posisi?.DPJP || '-' : posisi?.DOKTER || NM_DOKTER || '-'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4 pt-0.5">
                                    <span className="text-slate-400">Status</span>
                                    <Badge
                                        variant="secondary"
                                        className={`text-[10px] font-semibold px-2 py-0.5 ${
                                            ONPROSES
                                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                                                : 'bg-blue-100 text-blue-800 hover:bg-blue-100'
                                        }`}
                                    >
                                        {ONPROSES
                                            ? 'Dalam Pelayanan'
                                            : Rawat === 'RI'
                                              ? `Kamar ${posisi?.KAMAR_ID || '-'}`
                                              : `Antrian ${posisi?.ANTRIAN || '-'}`}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* NAVIGATION TABS */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200">
                    <div className="flex items-center gap-1 overflow-x-auto">
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'ringkasan' })}
                            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                                activeMainTab === 'ringkasan'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <ClipboardList className="h-4 w-4" />
                            Ringkasan Klinis
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'penunjang' })}
                            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                                activeMainTab === 'penunjang'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <FileSpreadsheet className="h-4 w-4" />
                            Laboratorium &amp; Radiologi
                            {(klinis?.lab?.length || 0) + (klinis?.rad?.length || 0) > 0 && (
                                <Badge className="h-4 px-1.5 text-[10px] bg-blue-100 text-blue-700 hover:bg-blue-100">
                                    {(klinis?.lab?.length || 0) + (klinis?.rad?.length || 0)}
                                </Badge>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'riwayat' })}
                            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                                activeMainTab === 'riwayat'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <History className="h-4 w-4" />
                            Riwayat Kunjungan
                            <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                                {riwayatList.length}
                            </Badge>
                        </button>
                    </div>

                    {pemeriksaanTerakhir && (
                        <button
                            type="button"
                            onClick={() => {
                                updateState({
                                    trxId: pemeriksaanTerakhir.TrxID,
                                    rawat: pemeriksaanTerakhir.Rawat,
                                    tanggal: pemeriksaanTerakhir.DateTime,
                                    activeMainTab: 'ringkasan',
                                })
                            }}
                            className="text-[11px] text-slate-500 hover:text-blue-600 flex items-center gap-1.5 py-1.5 px-2.5 rounded-md hover:bg-blue-50/60 transition-colors"
                        >
                            <span>Kunjungan Terakhir:</span>
                            <span className="font-semibold text-slate-700">
                                {pemeriksaanTerakhir.TEMPAT} ({pemeriksaanTerakhir.DateTime})
                            </span>
                        </button>
                    )}
                </div>

                {/* TAB 1: RINGKASAN KLINIS */}
                {activeMainTab === 'ringkasan' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        {/* KOLOM KIRI */}
                        <div className="lg:col-span-7 space-y-4">
                            <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                                <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                            <Stethoscope className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-slate-800">
                                            Pemeriksaan &amp; SOAP
                                        </CardTitle>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-7 text-[11px] bg-blue-50/70 border-blue-200 text-blue-700 hover:bg-blue-100"
                                            onClick={() => handleCopyMode('subjektif')}
                                        >
                                            <Copy className="h-3 w-3 mr-1" /> Subjektif
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-7 text-[11px] bg-blue-50/70 border-blue-200 text-blue-700 hover:bg-blue-100"
                                            onClick={() => handleCopyMode('fisik')}
                                        >
                                            <Copy className="h-3 w-3 mr-1" /> Objektif
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="ghost"
                                            className="h-7 w-7 p-0 text-slate-500"
                                            title="Perbesar Teks"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'PEMERIKSAAN',
                                                        text: formatPemeriksaanText(),
                                                    },
                                                })
                                            }
                                        >
                                            <Maximize2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4">
                                    <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-mono bg-slate-50/70 rounded-lg p-3.5 border border-slate-100 max-h-60 overflow-y-auto">
                                        {formatPemeriksaanText()}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                                <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                                            <Activity className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-slate-800">
                                            Tindakan Medis
                                        </CardTitle>
                                    </div>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="ghost"
                                        className="h-7 w-7 p-0 text-slate-500"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: 'TINDAKAN',
                                                    text: formatTindakanText(),
                                                },
                                            })
                                        }
                                    >
                                        <Maximize2 className="h-3.5 w-3.5" />
                                    </Button>
                                </CardHeader>
                                <CardContent className="p-4">
                                    <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap max-h-44 overflow-y-auto">
                                        {formatTindakanText()}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                                <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                            <Pill className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-slate-800">e-Resep</CardTitle>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {TRX_ID !== '' && (
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                disabled={!klinis?.hasResep}
                                                className="h-7 text-[11px] bg-blue-50/70 border-blue-200 text-blue-700 hover:bg-blue-100"
                                                onClick={() => handleCommand1(true)}
                                            >
                                                <Copy className="h-3 w-3 mr-1" /> Gunakan Resep
                                            </Button>
                                        )}
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="ghost"
                                            className="h-7 w-7 p-0 text-slate-500"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'RESEP YANG DIBERIKAN',
                                                        text: klinis?.resep || '',
                                                    },
                                                })
                                            }
                                        >
                                            <Maximize2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4">
                                    <div className="text-xs text-slate-700 font-mono whitespace-pre-wrap bg-slate-50/70 rounded-lg p-3.5 border border-slate-100 max-h-52 overflow-y-auto">
                                        {klinis?.resep || 'Tidak ada resep obat pada kunjungan ini.'}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* KOLOM KANAN */}
                        <div className="lg:col-span-5 space-y-4">
                            <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                                <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                            <FileSpreadsheet className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-slate-800">Diagnosis</CardTitle>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <ButtonGroup>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={diagnosisTab === 'dokter' ? 'secondary' : 'ghost'}
                                                className="h-7 text-[11px] px-2"
                                                onClick={() => updateState({ diagnosisTab: 'dokter' })}
                                            >
                                                Dokter
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={diagnosisTab === 'coding' ? 'secondary' : 'ghost'}
                                                className="h-7 text-[11px] px-2"
                                                onClick={() => updateState({ diagnosisTab: 'coding' })}
                                            >
                                                Coding
                                            </Button>
                                        </ButtonGroup>
                                        {TRX_ID !== '' && sDrPemeriksa === DR_ID && (
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                className="h-7 text-[11px] px-2 bg-blue-50/70 border-blue-200 text-blue-700"
                                                onClick={() => handleCopyMode('diagnosa')}
                                            >
                                                Salin
                                            </Button>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4">
                                    {activeDiagnosaList.length > 0 ? (
                                        <div className="space-y-2">
                                            {activeDiagnosaList.map((d: string, i: number) => (
                                                <div
                                                    key={i}
                                                    className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                                                >
                                                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-mono font-semibold text-[11px] shrink-0">
                                                        #{i + 1}
                                                    </span>
                                                    <span className="text-slate-700 font-medium leading-snug">{d}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-400 italic">
                                            Tidak ada diagnosa atau dokter belum mengisi.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                                <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
                                            <ClipboardList className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-slate-800">
                                            Prosedur (ICD 9)
                                        </CardTitle>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <ButtonGroup>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={procedureTab === 'dokter' ? 'secondary' : 'ghost'}
                                                className="h-7 text-[11px] px-2"
                                                onClick={() => updateState({ procedureTab: 'dokter' })}
                                            >
                                                Dokter
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={procedureTab === 'coding' ? 'secondary' : 'ghost'}
                                                className="h-7 text-[11px] px-2"
                                                onClick={() => updateState({ procedureTab: 'coding' })}
                                            >
                                                Coding
                                            </Button>
                                        </ButtonGroup>
                                        {TRX_ID !== '' && sDrPemeriksa === DR_ID && (
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                disabled={!klinis?.prosedurDokter?.length}
                                                className="h-7 text-[11px] px-2 bg-blue-50/70 border-blue-200 text-blue-700"
                                                onClick={() => handleCopyMode('procedure')}
                                            >
                                                Salin
                                            </Button>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4">
                                    {activeProsedurList.length > 0 ? (
                                        <div className="space-y-2">
                                            {activeProsedurList.map((p: any, i: number) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                                                >
                                                    <span className="text-slate-700 font-medium">{p.NAMA}</span>
                                                    {p.ICD9 && (
                                                        <Badge variant="outline" className="font-mono text-[11px]">
                                                            {p.ICD9}
                                                        </Badge>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-400 italic">Tidak ada data prosedur.</p>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                                <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                                            <AlertCircle className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-slate-800">
                                            Catatan Penting &amp; Alergi
                                        </CardTitle>
                                    </div>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 text-[11px] bg-blue-50/70 border-blue-200 text-blue-700"
                                        onClick={() => {
                                            updateState({
                                                inputCatatan: catatanPasien,
                                                modalCatatan: true,
                                            })
                                        }}
                                    >
                                        Edit Catatan
                                    </Button>
                                </CardHeader>
                                <CardContent className="p-4 space-y-3 text-xs">
                                    {identitas?.ALERGI && (
                                        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 whitespace-pre-line">
                                            <p className="font-semibold text-[11px] uppercase tracking-wider text-rose-600 mb-1">
                                                Riwayat Alergi Pasien
                                            </p>
                                            {identitas.ALERGI}
                                        </div>
                                    )}
                                    <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/70 text-slate-700 whitespace-pre-wrap">
                                        {catatanPasien || 'Tidak ada catatan khusus dari dokter.'}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                                <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                                    <CardTitle className="text-sm font-bold text-slate-800">
                                        Informasi Tarif &amp; Berkas
                                    </CardTitle>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 text-[11px]"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: `RINCIAN BILLING / TARIF (${TrxID})`,
                                                    text: `1. Jasa Konsultasi Spesialis : Rp 150.000\n2. Pemeriksaan EKG 12 Lead   : Rp 110.000\n3. Laboratorium Darah & GDS : Rp 125.000\n4. Farmasi & Obat Oral      : Rp 100.000\n----------------------------------------\nTotal Tarif RS              : Rp ${Number(tRS).toLocaleString('id-ID')}\nPaket Klaim InaCBG          : Rp ${Number(tCB).toLocaleString('id-ID')}`,
                                                },
                                            })
                                        }
                                    >
                                        Rincian Tarif
                                    </Button>
                                </CardHeader>
                                <CardContent className="p-4 space-y-3">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                                            <p className="text-[11px] text-slate-400">Tarif Rumah Sakit</p>
                                            <p className="text-sm font-bold font-mono text-slate-800 mt-0.5">
                                                Rp {Number(tRS).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                        <div className={`p-2.5 rounded-lg border ${cbgBadgeClass}`}>
                                            <p className="text-[11px] opacity-80">Tarif InaCBG&apos;s</p>
                                            <p className="text-sm font-bold font-mono mt-0.5">
                                                Rp {Number(tCB).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 pt-1">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-8 text-xs justify-start"
                                            onClick={() => updateState({ activeMainTab: 'penunjang' })}
                                        >
                                            Riwayat Penunjang
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-8 text-xs justify-start"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'HASIL MEDICAL CHECK UP (MCU)',
                                                        text: 'Paket MCU Eksekutif - 10 Jan 2026\nStatus Fisik: Fit to Work\nBMI: 23.4 kg/m2 (Normal)\nKolesterol Total: 188 mg/dL\nAsam Urat: 5.9 mg/dL',
                                                    },
                                                })
                                            }
                                        >
                                            Hasil MCU
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            disabled={!klinis?.hasOperasi}
                                            className="h-8 text-xs justify-start"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'LAPORAN TINDAKAN OPERASI',
                                                        text: 'Tindakan: Appendectomy Laparoscopic (Riwayat 2024)\nOperator: dr. Budi Santoso, Sp.B\nAnestesi: General Anesthesia\nKondisi Pasca OP: Baik, tanpa komplikasi.',
                                                    },
                                                })
                                            }
                                        >
                                            Laporan Operasi
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-8 text-xs justify-start"
                                            onClick={handleCommand19JadwalOp}
                                        >
                                            Jadwal Operasi
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}

                {/* TAB 2: LABORATORIUM, RADIOLOGI & PENUNJANG LAIN */}
                {activeMainTab === 'penunjang' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                            <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                                <CardTitle className="text-sm font-bold text-slate-800">Laboratorium</CardTitle>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-7 text-xs"
                                    onClick={() =>
                                        updateState({
                                            frBesar: {
                                                title: 'CETAK HASIL LABORATORIUM',
                                                text: formatLabText(),
                                            },
                                        })
                                    }
                                >
                                    <Printer className="h-3.5 w-3.5 mr-1" /> Cetak
                                </Button>
                            </CardHeader>
                            <CardContent className="p-4">
                                <div className="text-xs text-slate-700 whitespace-pre-wrap font-mono bg-slate-50 rounded-lg p-3 border border-slate-100 min-h-[260px] max-h-[500px] overflow-y-auto">
                                    {formatLabText()}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                            <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                                <CardTitle className="text-sm font-bold text-slate-800">Radiologi</CardTitle>
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: 'HASIL RADIOLOGI & CITRA PACS',
                                                    text: formatRadText(),
                                                    showRadGrid: true,
                                                },
                                            })
                                        }
                                    >
                                        Lihat PACS
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 text-xs"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: 'CETAK HASIL RADIOLOGI',
                                                    text: formatRadText(),
                                                },
                                            })
                                        }
                                    >
                                        <Printer className="h-3.5 w-3.5 mr-1" /> Cetak
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4">
                                <div className="text-xs text-slate-700 whitespace-pre-wrap font-mono bg-slate-50 rounded-lg p-3 border border-slate-100 min-h-[260px] max-h-[500px] overflow-y-auto">
                                    {formatRadText()}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                            <CardHeader className="px-4 py-3 border-b border-slate-100">
                                <CardTitle className="text-sm font-bold text-slate-800">Penunjang Lain</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4">
                                <div className="text-xs text-slate-700 whitespace-pre-wrap font-mono bg-slate-50 rounded-lg p-3 border border-slate-100 min-h-[260px] max-h-[500px] overflow-y-auto">
                                    {formatPenunjangText()}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* TAB 3: RIWAYAT KUNJUNGAN */}
                {activeMainTab === 'riwayat' && (
                    <Card className="border-slate-200/90 shadow-xs bg-white py-0 overflow-hidden">
                        <CardHeader className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-sm font-bold text-slate-800">
                                    Riwayat Kunjungan &amp; Pemeriksaan Pasien
                                </CardTitle>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Klik salah satu baris kunjungan untuk memuat detail rekam medisnya.
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className="h-8 text-xs"
                                    onClick={() => {
                                        updateState({ justMyDoctor: false })
                                        loadRiwayat(false)
                                    }}
                                >
                                    Tampilkan Semua Dokter
                                </Button>
                                <label className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 cursor-pointer">
                                    <Checkbox
                                        checked={justMyDoctor}
                                        onCheckedChange={(val) => {
                                            const checked = Boolean(val)
                                            updateState({ justMyDoctor: checked })
                                            loadRiwayat(checked)
                                        }}
                                    />
                                    <span>Hanya Dokter Saya</span>
                                </label>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader className="bg-slate-50">
                                        <TableRow>
                                            <TableHead className="text-xs font-semibold">No. Transaksi</TableHead>
                                            <TableHead className="text-xs font-semibold">Tanggal</TableHead>
                                            <TableHead className="text-xs font-semibold text-center">Jenis</TableHead>
                                            <TableHead className="text-xs font-semibold">Unit / Poli</TableHead>
                                            <TableHead className="text-xs font-semibold">Dokter Pemeriksa</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {riwayatList.map((row) => {
                                            const isSelected = row.TRX_ID === TrxID
                                            const isUGD = row.TEMPAT === 'UGD'
                                            const isSameDr = row.DOKTER === NM_DOKTER || row.DR_ID === DR_ID

                                            return (
                                                <TableRow
                                                    key={row.TRX_ID}
                                                    onClick={() => handleRowClick(row)}
                                                    className={`cursor-pointer transition-colors ${
                                                        isSelected ? 'bg-blue-50/80 font-semibold' : 'hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <TableCell className="text-xs font-mono text-slate-700">
                                                        {row.TRX_ID}
                                                    </TableCell>
                                                    <TableCell className="text-xs whitespace-nowrap">
                                                        {row.TANGGAL}
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Badge
                                                            variant={isUGD ? 'destructive' : 'secondary'}
                                                            className="text-[10px]"
                                                        >
                                                            {row.RAWAT}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-xs">
                                                        {row.TEMPAT}
                                                        {row.KONSUL ? ' (KONSUL)' : ''}
                                                    </TableCell>
                                                    <TableCell
                                                        className={`text-xs ${
                                                            isSameDr ? 'text-blue-700 font-medium' : 'text-slate-600'
                                                        }`}
                                                    >
                                                        {row.DOKTER}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* OVERLAY RESUME RAWAT INAP */}
            {frame8Visible && (
                <div className="fixed inset-4 bg-white rounded-xl border border-slate-300 z-30 flex flex-col p-4 shadow-2xl">
                    <div className="flex items-center justify-between border-b pb-3 mb-3">
                        <span className="font-bold text-sm text-blue-700">
                            RESUME MEDIS RAWAT INAP ({TrxID})
                        </span>
                        <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => updateState({ frame8Visible: false })}
                        >
                            Tutup
                        </Button>
                    </div>
                    <div className="flex-1 w-full border rounded-lg p-5 bg-slate-50 overflow-y-auto font-mono text-xs space-y-2">
                        <p className="font-bold text-sm">RINGKASAN PULANG RAWAT INAP</p>
                        <p>No. Transaksi : {TrxID}</p>
                        <p>Nama Pasien   : {identitas?.NAME} ({identitas?.NO_RM})</p>
                        <p>Tanggal Masuk : 19 Mei 2026 | Tanggal Keluar : 22 Mei 2026</p>
                        <p>Diagnosa Akhir: Demam Berdarah Dengue (A91)</p>
                        <p>Kondisi Pulang: Membaik, trombosit 168.000 /uL, bebas demam 48 jam.</p>
                    </div>
                </div>
            )}

            {/* MODAL 1: ZOOM TEKS & LINK PACS RADIOLOGI */}
            <Dialog open={Boolean(frBesar)} onOpenChange={() => updateState({ frBesar: null })}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{frBesar?.title}</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        readOnly
                        value={frBesar?.text || ''}
                        className="field-sizing-fixed h-[45vh] font-mono text-xs resize-none overflow-y-auto break-words whitespace-pre-wrap"
                    />
                    {frBesar?.showRadGrid && klinis?.rad?.length > 0 && (
                        <div className="border rounded-md divide-y text-xs max-h-36 overflow-y-auto">
                            {klinis.rad.map((r: any) => (
                                <div
                                    key={`${r.RADIO_ID}_${r.SEQ_NO}`}
                                    onDoubleClick={() =>
                                        alert(`Membuka viewer PACS untuk ${r.NAME} (${r.RADIO_ID})`)
                                    }
                                    className="p-2 hover:bg-muted cursor-pointer flex justify-between"
                                    title="Klik ganda untuk membuka citra radiologi"
                                >
                                    <span className="font-mono">{r.RADIO_ID}</span>
                                    <span>{r.NAME}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* MODAL 2: TAMBAH CATATAN ALERGI */}
            <Dialog open={modalAlergi} onOpenChange={(open) => updateState({ modalAlergi: open })}>
                <DialogContent className="max-w-lg p-0 overflow-hidden gap-0 bg-muted/30">
                    <DialogHeader className="bg-slate-900 text-white px-5 py-4 flex flex-row items-center gap-3.5 space-y-0">
                        <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                            <Hand className="h-5 w-5 text-amber-400" />
                        </div>
                        <div className="text-left">
                            <DialogTitle className="text-base font-semibold text-white">
                                Tambah Alergi Pasien
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-300 mt-0.5">
                                Pencatatan riwayat pemicu &amp; alergi obat/non obat
                            </DialogDescription>
                        </div>
                    </DialogHeader>

                    <div className="p-4 space-y-3 max-h-[75vh] overflow-y-auto">
                        <div className="rounded-lg border bg-background p-3.5 space-y-3 shadow-xs">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold">
                                    Jenis Alergi <span className="text-destructive">*</span>
                                </label>
                                <Select
                                    value={formAlergi.jenis}
                                    onValueChange={(val) =>
                                        setFormAlergi((prev) => ({ ...prev, jenis: val ?? 'Obat', agen: '' }))
                                    }
                                >
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue placeholder="Pilih jenis alergi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Obat">Obat</SelectItem>
                                        <SelectItem value="Makanan">Makanan</SelectItem>
                                        <SelectItem value="Lingkungan">Lingkungan / Debu / Cuaca</SelectItem>
                                        <SelectItem value="Lainnya">Lainnya</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold flex items-center gap-1.5 text-primary">
                                    <Pill className="h-3.5 w-3.5" />
                                    {formAlergi.jenis === 'Obat'
                                        ? 'Pilih / Ketik Obat / Vaksin'
                                        : `Nama Pemicu (${formAlergi.jenis})`}
                                    <span className="text-destructive">*</span>
                                </label>
                                <Input
                                    value={formAlergi.agen}
                                    onChange={(e) => setFormAlergi((prev) => ({ ...prev, agen: e.target.value }))}
                                    placeholder={
                                        formAlergi.jenis === 'Obat'
                                            ? 'Pilih Obat / Injeksi / Vaksin...'
                                            : 'Mis. Udang, Kacang, Debu...'
                                    }
                                    className="h-9 text-xs"
                                />
                                {formAlergi.jenis === 'Obat' && (
                                    <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                                        <Info className="h-3 w-3 shrink-0" />
                                        Ketik nama obat atau zat aktif untuk mencari.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="rounded-lg border bg-background p-3.5 space-y-1.5 shadow-xs">
                            <label className="text-xs font-semibold">
                                Reaksi Alergi / Catatan Efek Klinis <span className="text-destructive">*</span>
                            </label>
                            <Textarea
                                value={formAlergi.reaksi}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, reaksi: e.target.value }))}
                                placeholder="Mis. Timbul ruam kemerahan, gatal, atau sesak napas"
                                className="field-sizing-fixed h-20 text-xs resize-none"
                            />
                        </div>

                        <div className="rounded-lg border bg-background p-3.5 space-y-1.5 shadow-xs">
                            <label className="text-xs font-semibold">Keterangan Tambahan</label>
                            <Textarea
                                value={formAlergi.keterangan}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, keterangan: e.target.value }))}
                                placeholder="Keterangan tambahan (opsional)..."
                                className="field-sizing-fixed h-16 text-xs resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter className="px-4 py-3 border-t bg-background flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateState({ modalAlergi: false })}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={handleSimpanAlergi}
                        >
                            <Save className="h-3.5 w-3.5 mr-1.5" />
                            Simpan Alergi
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL 3: CATATAN DOKTER */}
            <Dialog open={modalCatatan} onOpenChange={(open) => updateState({ modalCatatan: open })}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Catatan Dokter</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        value={inputCatatan}
                        onChange={(e) => updateState({ inputCatatan: e.target.value })}
                        className="field-sizing-fixed h-32 resize-none overflow-y-auto break-words"
                    />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => updateState({ modalCatatan: false })}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={handleSimpanCatatanDokter}>
                            Simpan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL 4: VALIDASI FORM_UNLOAD */}
            <Dialog open={modalUnload} onOpenChange={(open) => updateState({ modalUnload: open })}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Konfirmasi Keluar</DialogTitle>
                        <DialogDescription>
                            Tekan YES untuk menandai Sebagai Pasien yang Sudah Selesai Diperiksa, atau No untuk Menandai
                            Pasien yang BELUM SELESAI DIPERIKSA.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-2 pt-2">
                        <Button
                            type="button"
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() => handleConfirmUnload('yes')}
                        >
                            Yes (Sudah Selesai Diperiksa)
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => handleConfirmUnload('no')}>
                            No (Belum Selesai Diperiksa)
                        </Button>
                        <Button type="button" variant="outline" onClick={() => updateState({ modalUnload: false })}>
                            Cancel
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}