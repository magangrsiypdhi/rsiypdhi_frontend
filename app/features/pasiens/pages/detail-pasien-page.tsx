import { useState, useEffect, useCallback, type FormEvent } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router'
import {
    ArrowLeft,
    Plus,
    FileText,
    Printer,
    Hand,
    Pill,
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
    Trash2,
    X,
    CheckCircle2,
    Scissors,
    Image as ImageIcon,
    Users,
    Search,
} from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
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
import { Label } from '~/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'

type RawatType = 'RJ' | 'RI' | 'RM'
type TabType = 'dokter' | 'coding'
type MainTabType = 'ringkasan' | 'penunjang' | 'riwayat' | 'filescan' | 'cppt' | 'icare' | 'entry'

type DiagnosisEntry = { ps: 'P' | 'S' | 'DD'; diagnosis: string; penyakitId?: string }
type ObatEntry = { nama: string; jumlah: string; aturan: string; catatan: string }
type MasalahEntry = { masalah: string; sasaran: string }

type PasienAntrianItem = {
    NO_RM: string
    NAME: string
    TGL_LAHIR: string
    UMUR: string
    ADDRESS: string
    GENDER: 'L' | 'P'
    asuransi: string
    ASURANSI_POLIS: string
    ALERGI: string
    ANTRIAN: string
    KAMAR_ID: string
    DPJP: string
    DOKTER: string
    POLI: string
    POLI_ID: string
    ID_BPJS_DR: string
    TRX_ID: string
    RAWAT: RawatType
    TANGGAL: string
    STATUS_LAYANAN: 'Menunggu' | 'Diperiksa' | 'Selesai'
}

type PageState = {
    activeTrxId: string
    selectedTrxId: string
    perawatan: RawatType
    selectedRawat: RawatType
    tanggal: string
    doctorId: string
    selectedDrPemeriksa: string
    poliId: string
    nmPoli: string
    sKonsulID: string
    statusAntri: 0 | 1 | 2 | 3
    taskBpjsLog: string[]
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
}

const DUMMY_LIST_PASIEN: PasienAntrianItem[] = [
    {
        NO_RM: '00482915',
        NAME: 'Andi Kurniawan Pratama',
        TGL_LAHIR: '14 Mei 1988',
        UMUR: '38 Thn 6 Bln',
        ADDRESS: 'Jl. Kaliurang Km 8, Sleman, Yogyakarta',
        GENDER: 'L',
        asuransi: 'BPJS Kesehatan',
        ASURANSI_POLIS: '0001482910492',
        ALERGI: '[Obat] Amoxicillin 500mg (Ruam kemerahan dan gatal pada kulit)\n[Makanan] Udang Laut (Sesak ringan)',
        ANTRIAN: 'A014',
        KAMAR_ID: 'Melati 302',
        DPJP: 'dr. Sari Putri, Sp.PD',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        POLI: 'Poli Penyakit Dalam',
        POLI_ID: 'PO01',
        ID_BPJS_DR: '123456',
        TRX_ID: 'RJ202611280014',
        RAWAT: 'RJ',
        TANGGAL: '28 Nov 2026 09:45',
        STATUS_LAYANAN: 'Diperiksa',
    },
    {
        NO_RM: '00483021',
        NAME: 'Siti Rahmawati',
        TGL_LAHIR: '22 Agustus 1994',
        UMUR: '32 Thn 3 Bln',
        ADDRESS: 'Jl. Affandi No. 19, Depok, Sleman, Yogyakarta',
        GENDER: 'P',
        asuransi: 'BPJS Kesehatan',
        ASURANSI_POLIS: '0001482998211',
        ALERGI: '[Obat] Ibuprofen (Urtikaria)',
        ANTRIAN: 'A015',
        KAMAR_ID: 'Anggrek 104',
        DPJP: 'dr. Sari Putri, Sp.PD',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        POLI: 'Poli Penyakit Dalam',
        POLI_ID: 'PO01',
        ID_BPJS_DR: '123456',
        TRX_ID: 'RJ202611280015',
        RAWAT: 'RJ',
        TANGGAL: '28 Nov 2026 10:10',
        STATUS_LAYANAN: 'Menunggu',
    },
    {
        NO_RM: '00483109',
        NAME: 'Budi Santoso',
        TGL_LAHIR: '03 Januari 1975',
        UMUR: '51 Thn 10 Bln',
        ADDRESS: 'Jl. Wates Km 5, Kasihan, Bantul, Yogyakarta',
        GENDER: 'L',
        asuransi: 'Umum',
        ASURANSI_POLIS: 'UMM2026112809',
        ALERGI: '',
        ANTRIAN: 'A016',
        KAMAR_ID: 'Melati 205',
        DPJP: 'dr. Sari Putri, Sp.PD',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        POLI: 'Poli Penyakit Dalam',
        POLI_ID: 'PO01',
        ID_BPJS_DR: '123456',
        TRX_ID: 'RJ202611280016',
        RAWAT: 'RJ',
        TANGGAL: '28 Nov 2026 10:30',
        STATUS_LAYANAN: 'Selesai',
    },
]

const DUMMY_IDENTITAS = {
    NO_RM: '00482915',
    NAME: 'Andi Kurniawan Pratama',
    TGL_LAHIR: '14 Mei 1988',
    UMUR: '38 Thn 6 Bln',
    ADDRESS: 'Jl. Kaliurang Km 8, Sleman, Yogyakarta',
    GENDER: 'L',
    asuransi: 'BPJS Kesehatan',
    ASURANSI_POLIS: '0001482910492',
    ALERGI: '[Obat] Amoxicillin 500mg (Ruam kemerahan dan gatal pada kulit)\n[Makanan] Udang Laut (Sesak ringan)',
}

const DUMMY_POSISI = {
    ANTRIAN: 'A014',
    KAMAR_ID: 'Melati 302',
    DPJP: 'dr. Sari Putri, Sp.PD',
    DOKTER: 'dr. Sari Putri, Sp.PD',
    POLI: 'Poli Penyakit Dalam',
    POLI_ID: 'PO01',
    ID_BPJS_DR: '123456',
}

const DUMMY_RIWAYAT = [
    {
        TRX_ID: 'RJ202611280014',
        TANGGAL: '28 Nov 2026 09:45',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'RJ202610120089',
        TANGGAL: '12 Okt 2026 10:15',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'UGD202608040007',
        TANGGAL: '04 Agu 2026 22:10',
        RAWAT: 'RJ',
        TEMPAT: 'UGD',
        DOKTER: 'dr. Hendra Wijaya',
        DR_ID: 'DR009',
        KONSUL: true,
    },
    {
        TRX_ID: 'RI202605190031',
        TANGGAL: '19 Mei 2026 14:30',
        RAWAT: 'RI',
        TEMPAT: 'Bangsal Melati',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
]

const DUMMY_KLINIS_MAP: Record<string, any> = {
    RJ202611280014: {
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
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '0',
            REHAB_TINDAKAN: '0',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Pemeriksaan Dokter Spesialis',
                TINDAKAN: 'TND001',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Konsultasi dan pemeriksaan fisik lengkap',
                DATE_TIME: '28 Nov 2026 09:50',
            },
            {
                TINDAKAN_NAME: 'Rekam Jantung (EKG 12 Lead)',
                TINDAKAN: 'TND042',
                PETUGAS_NAME: 'Ns. Rina Marlina, S.Kep',
                NOTE: 'Irama sinus normal, HR 82 bpm',
                DATE_TIME: '28 Nov 2026 10:02',
            },
        ],
        diagnosa: ['K30 Functional dyspepsia', 'I10 Essential (primary) hypertension'],
        diagnosaCoding: ['K30 Dispepsia (Utama)', 'I10 Hipertensi Esensial (Sekunder)'],
        prosedurDokter: [
            { NAMA: 'Electrocardiogram', ICD9: '89.52' },
            { NAMA: 'General Physical Examination', ICD9: '89.7' },
        ],
        prosedurCoding: [{ NAMA: 'Electrocardiogram (EKG)', ICD9: '89.52' }],
        lab: [
            {
                NAME: 'Darah Lengkap Otomatis',
                LAB_CODE: 'LABDL01',
                SEQ_NO: '1',
                NOTE: 'Hemoglobin: 14.2 g/dL, Leukosit: 7.800 /uL, Trombosit: 265.000 /uL, Hematokrit: 42%',
                DOKTER_NAME: 'dr. Bambang Sutrisno, Sp.PK',
                MODIDATE: '28 Nov 2026 10:25',
            },
            {
                NAME: 'Gula Darah Sewaktu (GDS)',
                LAB_CODE: 'LABGD02',
                SEQ_NO: '2',
                NOTE: 'Glukosa Sewaktu: 108 mg/dL (Normal di bawah 140)',
                DOKTER_NAME: 'dr. Bambang Sutrisno, Sp.PK',
                MODIDATE: '28 Nov 2026 10:25',
            },
        ],
        rad: [
            {
                NAME: 'Rontgen Thorax PA',
                RADIO_ID: 'RADTHX01',
                SEQ_NO: '1',
                NOTE: 'Cor: Bentuk dan ukuran normal. Pulmo: Tidak tampak infiltrat maupun efusi pleura. Kesan: Thorax dalam batas normal.',
                DOKTER_NAME: 'dr. Ratna Dewi, Sp.Rad',
                PERAWAT_NAME: 'Ahmad Fauzi, Amd.Rad',
                MODIDATE: '28 Nov 2026 10:40',
            },
        ],
        penunjangLain: [
            {
                TINDAKAN: 'USG Abdomen Atas',
                KESIMPULAN: 'Hepar, kandung empedu, pankreas, dan lien dalam batas normal. Tidak tampak batu empedu.',
                DR_PENGIRIM: 'dr. Sari Putri, Sp.PD',
                DR_PERIKSA: 'dr. Ratna Dewi, Sp.Rad',
                TGL_PERIKSA: '28 Nov 2026 11:00',
            },
        ],
        resep:
            'R/ Omeprazole 20 mg Caps No. XIV\n   S 2 dd 1 caps a.c. (30 menit sebelum makan)\n\n' +
            'R/ Sucralfate Suspensi 500mg/5ml Fls No. I\n   S 3 dd 1 Cth a.c.\n\n' +
            'R/ Amlodipine 5 mg Tab No. XXX\n   S 1 dd 1 tab (pagi hari)',
        hasResep: true,
        hasOperasi: false,
        teleRadBaseUrl: 'https://pacs.rs.simulasi.local/',
        nomorSep: '0123R0011126V004821',
        tarif: {
            tarifRs: 485000,
            tarifCbg: 560000,
        },
    },
    RJ202611280015: {
        pemeriksaan: {
            NAME: 'dr. Sari Putri, Sp.PD',
            PEMERIKSAAN:
                'S: Pasien mengeluh cepat lelah dan pusing ringan sejak 2 hari terakhir.\n' +
                'O: KU: Baik, Compos Mentis | TD: 118/76 mmHg | Nadi: 80 x/mnt | Suhu: 36,6 °C | RR: 18 x/mnt.\n' +
                'A: Anemia defisiensi besi ringan.\n' +
                'P: Cek darah lengkap, suplementasi zat besi oral, evaluasi 1 minggu.',
            REHAB_ANJURAN: '0',
            REHAB_EVALUASI: 'Stabil',
            REHAB_SUSPEK_PENYAKIT_KERJA: 'Tidak',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '0',
            REHAB_TINDAKAN: '0',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Pemeriksaan Dokter Spesialis',
                TINDAKAN: 'TND001',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Pemeriksaan awal pasien rawat jalan',
                DATE_TIME: '28 Nov 2026 10:15',
            },
        ],
        diagnosa: ['D50.9 Iron deficiency anemia, unspecified'],
        diagnosaCoding: ['D50.9 Anemia Defisiensi Besi'],
        prosedurDokter: [{ NAMA: 'General Physical Examination', ICD9: '89.7' }],
        prosedurCoding: [{ NAMA: 'General Physical Examination', ICD9: '89.7' }],
        lab: [],
        rad: [],
        penunjangLain: [],
        resep: 'R/ Ferrous Sulfate 200 mg Tab No. XX\n   S 2 dd 1 tab',
        hasResep: true,
        hasOperasi: false,
        teleRadBaseUrl: 'https://pacs.rs.simulasi.local/',
        nomorSep: '0123R0011126V004822',
        tarif: {
            tarifRs: 265000,
            tarifCbg: 295000,
        },
    },
    RJ202611280016: {
        pemeriksaan: {
            NAME: 'dr. Sari Putri, Sp.PD',
            PEMERIKSAAN:
                'S: Kontrol rutin gula darah dan tekanan darah.\n' +
                'O: KU: Baik, Compos Mentis | TD: 132/82 mmHg | Nadi: 76 x/mnt | Suhu: 36,5 °C.\n' +
                'A: Diabetes melitus tipe 2 tanpa komplikasi.\n' +
                'P: Lanjutkan terapi oral, kontrol gula darah puasa.',
            REHAB_ANJURAN: '0',
            REHAB_EVALUASI: 'Stabil',
            REHAB_SUSPEK_PENYAKIT_KERJA: 'Tidak',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '0',
            REHAB_TINDAKAN: '0',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Kontrol Rawat Jalan Spesialis',
                TINDAKAN: 'TND002',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Kontrol berkala',
                DATE_TIME: '28 Nov 2026 10:35',
            },
        ],
        diagnosa: ['E11.9 Type 2 diabetes mellitus without complications'],
        diagnosaCoding: ['E11.9 Diabetes Melitus Tipe 2'],
        prosedurDokter: [],
        prosedurCoding: [],
        lab: [],
        rad: [],
        penunjangLain: [],
        resep: 'R/ Metformin 500 mg Tab No. LX\n   S 2 dd 1 tab sesudah makan',
        hasResep: true,
        hasOperasi: false,
        teleRadBaseUrl: 'https://pacs.rs.simulasi.local/',
        nomorSep: '',
        tarif: {
            tarifRs: 225000,
            tarifCbg: 240000,
        },
    },
    RJ202610120089: {
        pemeriksaan: {
            NAME: 'dr. Sari Putri, Sp.PD',
            PEMERIKSAAN:
                'S: Kontrol rutin hipertensi, keluhan pusing berkurang.\n' +
                'O: TD: 130/80 mmHg | Nadi: 78 x/mnt | Suhu: 36,5 °C.\n' +
                'A: Hipertensi terkontrol.\n' +
                'P: Lanjutkan Amlodipine 5 mg 1x1.',
            REHAB_ANJURAN: '0',
            REHAB_EVALUASI: '0',
            REHAB_SUSPEK_PENYAKIT_KERJA: '0',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '0',
            REHAB_TINDAKAN: '0',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Pemeriksaan Dokter Spesialis',
                TINDAKAN: 'TND001',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Kontrol rutin',
                DATE_TIME: '12 Okt 2026 10:20',
            },
        ],
        diagnosa: ['I10 Essential (primary) hypertension'],
        diagnosaCoding: ['I10 Hipertensi Esensial'],
        prosedurDokter: [],
        prosedurCoding: [],
        lab: [],
        rad: [],
        penunjangLain: [],
        resep: 'R/ Amlodipine 5 mg Tab No. XXX\n   S 1 dd 1 tab',
        hasResep: true,
        hasOperasi: false,
        teleRadBaseUrl: 'https://pacs.rs.simulasi.local/',
        nomorSep: '0123R0011026V003112',
        tarif: {
            tarifRs: 210000,
            tarifCbg: 195000,
        },
    },
    UGD202608040007: {
        pemeriksaan: {
            NAME: 'dr. Hendra Wijaya',
            PEMERIKSAAN:
                'S: Nyeri ulu hati mendadak disertai mual muntah 2x.\n' +
                'O: TD: 130/85 mmHg | Nadi: 92 x/mnt | Suhu: 36,8 °C | Nyeri tekan epigastrium (+).\n' +
                'A: Kolik Abdomen / Gastritis Akut.\n' +
                'P: Injeksi Omeprazole 40 mg IV, Ondansetron 4 mg IV, observasi 2 jam membaik, rawat jalan.',
            REHAB_ANJURAN: '0',
            REHAB_EVALUASI: '0',
            REHAB_SUSPEK_PENYAKIT_KERJA: '0',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '0',
            REHAB_TINDAKAN: '0',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Pemeriksaan Dokter Jaga UGD',
                TINDAKAN: 'TNDUGD01',
                PETUGAS_NAME: 'dr. Hendra Wijaya',
                NOTE: 'Penanganan gawat darurat non bedah',
                DATE_TIME: '04 Agu 2026 22:15',
            },
        ],
        diagnosa: ['K29.7 Gastritis, unspecified'],
        diagnosaCoding: ['K29.7 Gastritis Akut'],
        prosedurDokter: [],
        prosedurCoding: [],
        lab: [],
        rad: [],
        penunjangLain: [],
        resep: 'R/ Lansoprazole 30 mg Caps No. X\n   S 2 dd 1 caps a.c.',
        hasResep: true,
        hasOperasi: false,
        teleRadBaseUrl: 'https://pacs.rs.simulasi.local/',
        nomorSep: '0123R0010826V002210',
        tarif: {
            tarifRs: 340000,
            tarifCbg: 365000,
        },
    },
    RI202605190031: {
        pemeriksaan: {
            NAME: 'dr. Sari Putri, Sp.PD',
            PEMERIKSAAN:
                'Resume Medis Rawat Inap:\n' +
                'Keluhan Masuk: Demam tinggi 4 hari disertai nyeri epigastrium dan trombositopenia.\n' +
                'Diagnosa Pulang: A91 Dengue haemorrhagic fever.\n' +
                'Keadaan Pulang: Membaik, bebas demam lebih dari 48 jam, trombosit 148.000 /uL.',
            REHAB_ANJURAN: '0',
            REHAB_EVALUASI: 'Membaik',
            REHAB_SUSPEK_PENYAKIT_KERJA: 'Tidak',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '0',
            REHAB_TINDAKAN: '0',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Visite Dokter Spesialis Rawat Inap',
                TINDAKAN: 'TNDRI01',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Visite harian bangsal Melati',
                DATE_TIME: '19 Mei 2026 08:30',
            },
        ],
        diagnosa: ['A91 Dengue haemorrhagic fever'],
        diagnosaCoding: ['A91 Demam Berdarah Dengue'],
        prosedurDokter: [],
        prosedurCoding: [],
        lab: [],
        rad: [],
        penunjangLain: [],
        resep: 'R/ Paracetamol 500 mg Tab No. X\n   S 3 dd 1 tab p.r.n.',
        hasResep: true,
        hasOperasi: true,
        teleRadBaseUrl: 'https://pacs.rs.simulasi.local/',
        nomorSep: '0123R0010526V001109',
        tarif: {
            tarifRs: 2850000,
            tarifCbg: 3120000,
        },
    },
}

const initialVitalSignFields = [
    { label: 'Tensi', value: '125/80', unit: 'mmHg' },
    { label: 'Nadi', value: '84', unit: 'x/mnt' },
    { label: 'Suhu', value: '36.7', unit: '°C' },
    { label: 'Resp', value: '18', unit: 'x/mnt' },
    { label: 'SpO2', value: '99', unit: '%' },
    { label: 'BB', value: '68', unit: 'kg' },
    { label: 'TB', value: '170', unit: 'cm' },
    { label: 'Nyeri', value: '2', unit: '1 sampai 10' },
]

const initialSubjektifFields = [
    { label: 'Keluhan Utama', value: 'Nyeri ulu hati sejak 3 hari lalu disertai mual setelah makan pedas' },
    { label: 'Riwayat Penyakit Sekarang', value: 'Mual (+), muntah (), demam (), BAB dan BAK normal' },
    { label: 'Riwayat Penyakit Dahulu', value: 'Hipertensi (+) terkontrol, riwayat maag berulang' },
    { label: 'Riwayat Penyakit Keluarga', value: 'Hipertensi (+)' },
]

const initialObjektifFields = [
    { label: 'Keadaan Umum', value: 'Sedang, Compos Mentis (GCS E4V5M6)' },
    { label: 'Kepala & Leher', value: 'CA ( / ), SI ( / ), JVP tidak meningkat' },
    { label: 'Thorax (Cor & Pulmo)', value: 'S1S2 reguler, bising (), SDV (+/+), Rh ( / ), Wh ( / )' },
    { label: 'Abdomen', value: 'Supel, BU (+) normal, nyeri tekan epigastrium (+)' },
    { label: 'Ekstremitas', value: 'Akral hangat, edema ( / ), CRT kurang dari 2 detik' },
    { label: 'Status Lokalis', value: '0' },
]

const riwayatResepEntry = [
    {
        tanggal: '28/11/2026',
        keterangan: 'Poli Penyakit Dalam | dr. Sari Putri, Sp.PD',
        detail:
            'R/ Omeprazole 20 mg Caps No. XIV (2x1 a.c.)\n' +
            'R/ Sucralfate Susp 500mg/5ml Fls No. I (3x1 Cth a.c.)\n' +
            'R/ Amlodipine 5 mg Tab No. XXX (1x1 pagi)',
    },
    {
        tanggal: '12/10/2026',
        keterangan: 'Poli Penyakit Dalam | dr. Sari Putri, Sp.PD',
        detail: 'R/ Amlodipine 5 mg Tab No. XXX (1x1 pagi)',
    },
    {
        tanggal: '04/08/2026',
        keterangan: 'UGD | dr. Hendra Wijaya',
        detail: 'R/ Lansoprazole 30 mg Caps No. X (2x1 a.c.)',
    },
]

const aturanObatOptions = ['1x1', '1x2', '1x3', '2x1', '2x2', '2x3', '3x1', '3x2', '3x3', 'PRN']

const entryCardBaseClass = 'gap-0 border-[#9FB3AE] bg-[#F9FBFA] py-0 shadow-xs'
const entryCardHeaderClass =
    'flex flex-row items-center justify-between space-y-0 border-b border-[#DCE6E3] bg-[#EEF4F2] px-3.5 py-2 [.border-b]:pb-2'

export default function DetailPasienPage() {
    const params = useParams()
    const pasienId = params.pasienId || params.rmId || '00482915'
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()

    const TRX_ID = searchParams.get('trx_id') || 'RJ202611280014'
    const Rawat = (searchParams.get('perawatan') as RawatType) || 'RJ'
    const DR_ID = searchParams.get('dr_id') || 'DR001'
    const NM_DOKTER = searchParams.get('nm_dokter') || 'dr. Sari Putri, Sp.PD'
    const ONPROSES = searchParams.get('on_proses') !== 'false'
    const sKonsulID = searchParams.get('konsul_id') || ''
    const initialTabParam = searchParams.get('tab')

    const defaultMainTab: MainTabType =
        initialTabParam === 'erm' || initialTabParam === 'entry' || (TRX_ID !== '' && ONPROSES)
            ? 'entry'
            : 'ringkasan'

    const [listPasien] = useState<PasienAntrianItem[]>(DUMMY_LIST_PASIEN)
    const [searchPasien, setSearchPasien] = useState('')

    const [state, setState] = useState<PageState>({
        activeTrxId: TRX_ID,
        selectedTrxId: TRX_ID,
        perawatan: Rawat,
        selectedRawat: Rawat,
        tanggal: '28 Nov 2026 09:45',
        doctorId: DR_ID,
        selectedDrPemeriksa: DR_ID,
        poliId: searchParams.get('poli_id') || DUMMY_POSISI.POLI_ID,
        nmPoli: DUMMY_POSISI.POLI,
        sKonsulID,
        statusAntri: ONPROSES && Rawat === 'RJ' ? 1 : 0,
        taskBpjsLog: [],
        justMyDoctor: false,
        diagnosisTab: 'dokter',
        procedureTab: 'dokter',
        activeMainTab: defaultMainTab,
        identitas: { ...DUMMY_IDENTITAS, NO_RM: pasienId },
        posisi: DUMMY_POSISI,
        pemeriksaanTerakhir: {
            TrxID: 'RJ202610120089',
            Rawat: 'RJ',
            DateTime: '12 Okt 2026',
            TEMPAT: 'Poli Penyakit Dalam',
            nmDokter: 'dr. Sari Putri, Sp.PD',
        },
        catatanPasien:
            'Pasien memiliki riwayat alergi berat terhadap golongan Penisilin (Amoxicillin). Hindari peresepan NSAID dosis tinggi karena keluhan dispepsia berulang.',
        riwayatList: DUMMY_RIWAYAT,
        klinis: DUMMY_KLINIS_MAP[TRX_ID] || DUMMY_KLINIS_MAP.RJ202611280014,
        frame8Visible: Rawat === 'RI',
        frBesar: null,
        modalAlergi: false,
        modalCatatan: false,
        inputCatatan: '',
    })

    const [formAlergi, setFormAlergi] = useState({
        jenis: 'Obat',
        agen: '',
        reaksi: '',
        keterangan: '',
    })

    const [activeSection, setActiveSection] = useState<string>('anamnesa')
    const [entryTanggal, setEntryTanggal] = useState('2026-11-28')
    const [entryJam, setEntryJam] = useState('09:45')

    const [subjektifValues, setSubjektifValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(initialSubjektifFields.map((f) => [f.label, f.value])),
    )
    const [objektifValues, setObjektifValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(initialObjektifFields.map((f) => [f.label, f.value])),
    )
    const [vitalValues, setVitalValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(initialVitalSignFields.map((f) => [f.label, f.value])),
    )

    const [masalah, setMasalah] = useState('')
    const [sasaran, setSasaran] = useState('')
    const [daftarMasalah, setDaftarMasalah] = useState<MasalahEntry[]>([
        { masalah: 'Nyeri epigastrium akut berulang', sasaran: 'Nyeri berkurang skala di bawah 2 dalam 3 hari' },
    ])
    const [sasaranUtama, setSasaranUtama] = useState('Keluhan nyeri epigastrium terkontrol, hemodinamik stabil.')

    const [kasus, setKasus] = useState<'baru' | 'lama'>('baru')
    const [prioritas, setPrioritas] = useState<'primary' | 'secondary' | 'dd'>('primary')
    const [diagnosa, setDiagnosa] = useState('')
    const [daftarDiagnosa, setDaftarDiagnosa] = useState<DiagnosisEntry[]>([
        { ps: 'P', penyakitId: 'K30', diagnosis: 'K30 Functional dyspepsia' },
        { ps: 'S', penyakitId: 'I10', diagnosis: 'I10 Essential (primary) hypertension' },
    ])
    const [prosedur, setProsedur] = useState('')
    const [daftarProsedur, setDaftarProsedur] = useState<string[]>(['89.52 Electrocardiogram'])

    const [namaObat, setNamaObat] = useState('')
    const [jumlahObat, setJumlahObat] = useState('10')
    const [aturanObat, setAturanObat] = useState('3x1')
    const [catatanObat, setCatatanObat] = useState('')
    const [daftarObat, setDaftarObat] = useState<ObatEntry[]>([
        { nama: 'OMEPRAZOLE 20 MG CAPS', jumlah: '14', aturan: '2x1', catatan: '30 menit sebelum makan' },
        { nama: 'SUCRALFATE SYR 500MG/5ML', jumlah: '1', aturan: '3x1', catatan: '1 sendok takar a.c.' },
        { nama: 'AMLODIPINE 5 MG TAB', jumlah: '30', aturan: '1x1', catatan: 'Pagi hari' },
    ])

    const [preventif, setPreventif] = useState('Hindari makanan pedas, asam, dan kafein')
    const [promotif, setPromotif] = useState('Edukasi pola makan teratur porsi kecil sering')
    const [rehabilitatif, setRehabilitatif] = useState('0')
    const [kuratifCatatan, setKuratifCatatan] = useState('Terapi medikamentosa oral')
    const [kuratifResep, setKuratifResep] = useState('Omeprazole 2x20mg a.c., Sucralfate 3x1 Cth a.c.')
    const [penunjangText, setPenunjangText] = useState('')

    const [peran, setPeran] = useState<'dokter' | 'perawat'>('dokter')
    const [tindakan, setTindakan] = useState('')
    const [daftarTindakan, setDaftarTindakan] = useState<string[]>([])

    const [catatanPentingEntry, setCatatanPentingEntry] = useState(
        'Alergi Amoxicillin (Ruam kulit). Hindari NSAID dosis tinggi.',
    )
    const [statusPasien, setStatusPasien] = useState<'akut' | 'kronis'>('akut')

    const [menuTab, setMenuTab] = useState<'penunjang' | 'menu-lain'>('penunjang')
    const [selectedHistoriIdx, setSelectedHistoriIdx] = useState(0)

    const [sendToCppt, setSendToCppt] = useState(true)
    const [catatRiwayat, setCatatRiwayat] = useState(false)
    const [saveToast, setSaveToast] = useState<{ text: string; variant?: 'success' | 'error' } | null>(null)

    const {
        activeTrxId,
        selectedTrxId,
        perawatan,
        selectedRawat,
        tanggal: TGLP,
        selectedDrPemeriksa,
        justMyDoctor,
        diagnosisTab,
        procedureTab,
        activeMainTab,
        identitas,
        posisi,
        pemeriksaanTerakhir,
        riwayatList,
        klinis,
        frame8Visible,
        frBesar,
        modalAlergi,
        modalCatatan,
        inputCatatan,
    } = state

    const updateState = (patch: Partial<PageState>) => setState((prev) => ({ ...prev, ...patch }))

    const showNotice = (text: string, variant: 'success' | 'error' = 'success') => {
        setSaveToast({ text, variant })
        setTimeout(() => setSaveToast(null), 3000)
    }

    const handleSelectPasien = (pasien: PasienAntrianItem) => {
        const nextKlinis = DUMMY_KLINIS_MAP[pasien.TRX_ID] || DUMMY_KLINIS_MAP.RJ202611280014
        setState((prev) => ({
            ...prev,
            activeTrxId: pasien.TRX_ID,
            selectedTrxId: pasien.TRX_ID,
            perawatan: pasien.RAWAT,
            selectedRawat: pasien.RAWAT,
            tanggal: pasien.TANGGAL,
            poliId: pasien.POLI_ID,
            nmPoli: pasien.POLI,
            frame8Visible: pasien.RAWAT === 'RI',
            identitas: {
                NO_RM: pasien.NO_RM,
                NAME: pasien.NAME,
                TGL_LAHIR: pasien.TGL_LAHIR,
                UMUR: pasien.UMUR,
                ADDRESS: pasien.ADDRESS,
                GENDER: pasien.GENDER,
                asuransi: pasien.asuransi,
                ASURANSI_POLIS: pasien.ASURANSI_POLIS,
                ALERGI: pasien.ALERGI,
            },
            posisi: {
                ANTRIAN: pasien.ANTRIAN,
                KAMAR_ID: pasien.KAMAR_ID,
                DPJP: pasien.DPJP,
                DOKTER: pasien.DOKTER,
                POLI: pasien.POLI,
                POLI_ID: pasien.POLI_ID,
                ID_BPJS_DR: pasien.ID_BPJS_DR,
            },
            riwayatList: [
                {
                    TRX_ID: pasien.TRX_ID,
                    TANGGAL: pasien.TANGGAL,
                    RAWAT: pasien.RAWAT,
                    TEMPAT: pasien.POLI,
                    DOKTER: pasien.DOKTER,
                    DR_ID: DR_ID,
                    KONSUL: false,
                },
                ...DUMMY_RIWAYAT.filter((r) => r.TRX_ID !== pasien.TRX_ID),
            ],
            klinis: nextKlinis,
        }))
        showNotice(`Pasien aktif: ${pasien.NAME}`)
    }

    useEffect(() => {
        if (ONPROSES && Rawat === 'RJ' && TRX_ID) {
            const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
            setState((prev) => ({
                ...prev,
                statusAntri: 1,
                taskBpjsLog: [...prev.taskBpjsLog, `Task 4 (Mulai Layanan Poli) @ ${nowStr}`],
            }))
        }
    }, [ONPROSES, Rawat, TRX_ID])

    useEffect(() => {
        if (initialTabParam === 'erm' || initialTabParam === 'entry') {
            updateState({ activeMainTab: 'entry' })
        }
    }, [initialTabParam])

    const loadRiwayat = useCallback(
        (filterDokter: boolean) => {
            const filtered = filterDokter ? DUMMY_RIWAYAT.filter((r) => r.DR_ID === DR_ID) : DUMMY_RIWAYAT
            updateState({ riwayatList: filtered })
        },
        [DR_ID],
    )

    const loadDetailKunjungan = useCallback((targetTrxId: string) => {
        const detail = DUMMY_KLINIS_MAP[targetTrxId] || DUMMY_KLINIS_MAP.RJ202611280014
        updateState({ klinis: detail })
    }, [])

    useEffect(() => {
        if (selectedTrxId) {
            loadDetailKunjungan(selectedTrxId)
        }
    }, [selectedTrxId, loadDetailKunjungan])

    const handleRowClick = (row: any) => {
        const isRanap = row.RAWAT === 'RI'
        updateState({
            selectedTrxId: row.TRX_ID,
            tanggal: row.TANGGAL,
            selectedRawat: row.RAWAT,
            selectedDrPemeriksa: row.DR_ID || '',
            frame8Visible: isRanap,
            activeMainTab: 'ringkasan',
        })
    }

    const handleCopyMode = (mode: 'subjektif' | 'fisik' | 'diagnosa' | 'procedure' | 'resep') => {
        if (mode === 'subjektif') {
            setSubjektifValues((prev) => ({
                ...prev,
                'Keluhan Utama':
                    'Pasien mengeluh nyeri ulu hati sejak 3 hari lalu disertai mual terutama setelah makan pedas, demam disangkal.',
            }))
            setActiveSection('anamnesa')
        } else if (mode === 'fisik') {
            setVitalValues((prev) => ({
                ...prev,
                Tensi: '125/80',
                Nadi: '84',
                Suhu: '36.7',
                Resp: '18',
            }))
            setActiveSection('vital')
        } else if (mode === 'diagnosa') {
            if (!klinis?.diagnosa?.length) {
                showNotice('Belum ada data diagnosa sebelumnya', 'error')
                return
            }
            setDaftarDiagnosa(
                klinis.diagnosa.map((d: string, i: number) => ({
                    ps: i === 0 ? 'P' : 'S',
                    diagnosis: d,
                })),
            )
            setActiveSection('diagnosa')
        } else if (mode === 'procedure') {
            if (!klinis?.prosedurDokter?.length) {
                showNotice('Belum ada data prosedur sebelumnya', 'error')
                return
            }
            setDaftarProsedur(klinis.prosedurDokter.map((p: any) => (p.ICD9 ? `${p.ICD9} ${p.NAMA}` : p.NAMA)))
            setActiveSection('diagnosa')
        } else if (mode === 'resep') {
            setDaftarObat([
                { nama: 'OMEPRAZOLE 20 MG CAPS', jumlah: '14', aturan: '2x1', catatan: '30 menit sebelum makan' },
                { nama: 'SUCRALFATE SYR 500MG/5ML', jumlah: '1', aturan: '3x1', catatan: '1 sendok takar a.c.' },
                { nama: 'AMLODIPINE 5 MG TAB', jumlah: '30', aturan: '1x1', catatan: 'Pagi hari' },
            ])
            setActiveSection('resep')
        }
        updateState({ activeMainTab: 'entry' })
        showNotice('Data berhasil disalin ke form pemeriksaan.')
    }

    const tambahMasalah = () => {
        if (!masalah.trim()) return
        setDaftarMasalah([...daftarMasalah, { masalah: masalah.trim(), sasaran: sasaran.trim() }])
        setMasalah('')
        setSasaran('')
    }

    const hapusMasalah = (indexToRemove: number) => {
        setDaftarMasalah(daftarMasalah.filter((_, idx) => idx !== indexToRemove))
    }

    const tambahDiagnosa = () => {
        if (!diagnosa.trim()) return
        const ps = prioritas === 'primary' ? 'P' : prioritas === 'secondary' ? 'S' : 'DD'
        if (ps === 'P' && daftarDiagnosa.some((d) => d.ps === 'P')) {
            showNotice('Diagnosa Primary sudah ada. Gunakan Secondary atau hapus Primary lama.', 'error')
            return
        }
        setDaftarDiagnosa([...daftarDiagnosa, { ps, diagnosis: diagnosa.trim() }])
        setDiagnosa('')
    }

    const hapusDiagnosa = (indexToRemove: number) => {
        setDaftarDiagnosa(daftarDiagnosa.filter((_, index) => index !== indexToRemove))
    }

    const tambahProsedur = () => {
        if (!prosedur.trim()) return
        setDaftarProsedur([...daftarProsedur, prosedur.trim()])
        setProsedur('')
    }

    const hapusProsedur = (indexToRemove: number) => {
        setDaftarProsedur(daftarProsedur.filter((_, index) => index !== indexToRemove))
    }

    const tambahObat = (isRacikan: boolean) => {
        if (!namaObat.trim()) return
        setDaftarObat([
            ...daftarObat,
            {
                nama: isRacikan ? `[RACIKAN] ${namaObat.trim()}` : namaObat.trim(),
                jumlah: jumlahObat || '1',
                aturan: aturanObat || '1x1',
                catatan: catatanObat.trim(),
            },
        ])
        setNamaObat('')
        setCatatanObat('')
    }

    const hapusObat = (indexToRemove: number) => {
        setDaftarObat(daftarObat.filter((_, index) => index !== indexToRemove))
    }

    const tambahTindakan = () => {
        if (!tindakan.trim()) return
        setDaftarTindakan([...daftarTindakan, `[${peran.toUpperCase()}] ${tindakan.trim()}`])
        setTindakan('')
    }

    const hapusTindakan = (indexToRemove: number) => {
        setDaftarTindakan(daftarTindakan.filter((_, index) => index !== indexToRemove))
    }

    const handleSimpanEntryForm = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const rpsText = (subjektifValues['Riwayat Penyakit Sekarang'] || '').trim()
        if (rpsText.length < 10) {
            showNotice('Riwayat Penyakit Sekarang wajib diisi minimal 10 karakter!', 'error')
            setActiveSection('anamnesa')
            return
        }
        if (ONPROSES && perawatan === 'RJ' && daftarDiagnosa.length === 0) {
            showNotice('Diagnosa Pasien wajib diisi sebelum menyelesaikan pemeriksaan!', 'error')
            setActiveSection('diagnosa')
            return
        }

        const keluhanUtama = subjektifValues['Keluhan Utama'] || '0'
        const vitalRingkas = [
            vitalValues['Tensi'] ? `TD: ${vitalValues['Tensi']} mmHg` : '',
            vitalValues['Nadi'] ? `Nadi: ${vitalValues['Nadi']} x/mnt` : '',
            vitalValues['Suhu'] ? `Suhu: ${vitalValues['Suhu']} °C` : '',
            vitalValues['Resp'] ? `RR: ${vitalValues['Resp']} x/mnt` : '',
            vitalValues['SpO2'] ? `SpO2: ${vitalValues['SpO2']}%` : '',
        ]
            .filter(Boolean)
            .join(' | ')

        const fisikRingkas = Object.entries(objektifValues)
            .filter(([, val]) => val && val !== '0')
            .map(([key, val]) => `${key}: ${val}`)
            .join(', ')

        const asesmenRingkas =
            daftarDiagnosa.map((d) => `[${d.ps}] ${d.diagnosis}`).join('; ') || 'Belum ada diagnosis'

        const gabunganSoap =
            `S: ${keluhanUtama} (${rpsText})\n` +
            `O: ${vitalRingkas}${fisikRingkas ? ` | ${fisikRingkas}` : ''}\n` +
            `A: ${asesmenRingkas} (Status: ${statusPasien.toUpperCase()})\n` +
            `P: ${kuratifCatatan}${kuratifResep ? ` | ${kuratifResep}` : ''}`

        const ringkasanResep = daftarObat
            .map((o) => `R/ ${o.nama} No. ${o.jumlah}\n   S ${o.aturan}${o.catatan ? ` (${o.catatan})` : ''}`)
            .join('\n\n')

        const updatedTindakan = [
            ...(klinis?.tindakan || []),
            ...daftarTindakan.map((t, idx) => ({
                TINDAKAN_NAME: t,
                TINDAKAN: `TNDNEW${idx + 1}`,
                PETUGAS_NAME: posisi?.DOKTER || NM_DOKTER,
                NOTE: `Input ${entryTanggal} ${entryJam}`,
                DATE_TIME: `${entryTanggal} ${entryJam}`,
            })),
        ]

        const updatedProsedur = daftarProsedur.map((p) => {
            const parts = p.split(' ')
            return parts.length > 1 ? { ICD9: parts[0], NAMA: parts.slice(1).join(' ') } : { ICD9: '', NAMA: p }
        })

        const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')

        updateState({
            statusAntri: 2,
            taskBpjsLog: [...state.taskBpjsLog, `Task 5 (Selesai Layanan Poli) @ ${nowStr}`],
            klinis: {
                ...klinis,
                pemeriksaan: {
                    ...klinis?.pemeriksaan,
                    NAME: posisi?.DOKTER || NM_DOKTER,
                    PEMERIKSAAN: gabunganSoap,
                },
                diagnosa: daftarDiagnosa.map((d) => `${d.diagnosis} (${d.ps})`),
                prosedurDokter: updatedProsedur,
                tindakan: updatedTindakan,
                resep: ringkasanResep || klinis?.resep,
                hasResep: Boolean(ringkasanResep) || klinis?.hasResep,
            },
            activeMainTab: 'ringkasan',
        })

        showNotice('Data pemeriksaan berhasil disimpan.')
    }

    const handleSimpanAlergi = () => {
        if (!formAlergi.agen.trim() || !formAlergi.reaksi.trim()) {
            showNotice('Nama pemicu alergi dan reaksi klinis wajib diisi.', 'error')
            return
        }

        const formattedAlergi = `[${formAlergi.jenis}] ${formAlergi.agen.toUpperCase()} (${formAlergi.reaksi.toUpperCase()})${
            formAlergi.keterangan ? ` • Ket: ${formAlergi.keterangan}` : ''
        }`
        const alergiGabungan = identitas?.ALERGI ? `${identitas.ALERGI}\n${formattedAlergi}` : formattedAlergi

        setState((prev) => ({
            ...prev,
            identitas: { ...prev.identitas, ALERGI: alergiGabungan },
            modalAlergi: false,
        }))
        setFormAlergi({ jenis: 'Obat', agen: '', reaksi: '', keterangan: '' })
        showNotice('Data alergi pasien berhasil diperbarui.')
    }

    const handleSimpanCatatanDokter = () => {
        updateState({
            catatanPasien: inputCatatan.toUpperCase(),
            modalCatatan: false,
        })
        showNotice('Catatan dokter berhasil disimpan.')
    }

    const formatPemeriksaanText = () => {
        if (!klinis) return ''
        if (klinis.pemeriksaan) {
            const p = klinis.pemeriksaan
            return (
                `DOKTER: ${p.NAME || ''}\n\n${p.PEMERIKSAAN || ''}\n\n` +
                `• Anjuran Rehabilitasi: ${p.REHAB_ANJURAN || '0'}\n` +
                `• Evaluasi: ${p.REHAB_EVALUASI || '0'}\n` +
                `• Suspek Penyakit Akibat Kerja: ${p.REHAB_SUSPEK_PENYAKIT_KERJA || '0'}\n` +
                `• Frekuensi per Siklus: ${p.REHAB_FREKUENSI_TINDAKAN_SIKLUS || '0'}\n` +
                `• Tindakan Rehabilitasi: ${p.REHAB_TINDAKAN || '0'}`
            )
        }
        return 'Tidak ada pemeriksaan atau dokter tidak mengentry'
    }

    const formatTindakanText = () => {
        if (!klinis?.tindakan?.length) return 'Tidak Ada Tindakan'
        return klinis.tindakan
            .map(
                (t: any, i: number) =>
                    `${i + 1}. ${t.TINDAKAN_NAME} (${t.TINDAKAN})\n• Petugas : ${t.PETUGAS_NAME}\n• Ket : ${t.NOTE || '0'}\n• Waktu : ${t.DATE_TIME}`,
            )
            .join('\n\n')
    }

    const formatLabText = () => {
        if (!klinis?.lab?.length) return 'Tidak ada pemeriksaan Laboratorium'
        return klinis.lab
            .map(
                (l: any, i: number) =>
                    `${i + 1}. ${l.NAME} (${l.LAB_CODE})\n• HASIL :\n${(l.NOTE || '').split(',').join('\n')}\n• Dokter : ${l.DOKTER_NAME || '0'}\n• Waktu : ${l.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatRadText = () => {
        if (!klinis?.rad?.length) return 'Tidak ada pemeriksaan Radiologi'
        return klinis.rad
            .map(
                (r: any, i: number) =>
                    `${i + 1}. ${r.NAME} (${r.RADIO_ID})\n• HASIL :\n${r.NOTE || '0'}\n• Dokter : ${r.DOKTER_NAME || '0'}\n• Radiografer : ${r.PERAWAT_NAME || '0'}\n• Waktu : ${r.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatPenunjangText = () => {
        if (!klinis?.penunjangLain?.length) return 'Tidak Ada Penunjang Lain.'
        return klinis.penunjangLain
            .map(
                (p: any, i: number) =>
                    `${i + 1}. ${p.TINDAKAN}\n• KESIMPULAN :\n${p.KESIMPULAN || '0'}\n• Dokter Pengirim : ${p.DR_PENGIRIM || '0'}\n• Dokter Periksa : ${p.DR_PERIKSA || '0'}\n• Waktu : ${p.TGL_PERIKSA}`,
            )
            .join('\n\n')
    }

    const filteredPasien = listPasien.filter((item) => {
        const keyword = searchPasien.trim().toLowerCase()
        if (!keyword) return true
        return (
            item.NAME.toLowerCase().includes(keyword) ||
            item.NO_RM.toLowerCase().includes(keyword) ||
            item.ANTRIAN.toLowerCase().includes(keyword)
        )
    })

    const tRS = klinis?.tarif?.tarifRs || 0
    const tCB = klinis?.tarif?.tarifCbg || 0
    const cbgBadgeClass =
        tRS > tCB
            ? 'bg-[#DC2626]/10 text-[#B91C1C] border-[#DC2626]/25'
            : tRS < tCB
              ? 'bg-[#16A34A]/10 text-[#15803D] border-[#16A34A]/25'
              : 'bg-[#F0F5F4] text-[#475569] border-[#DCE6E3]'

    const activeDiagnosaList = (diagnosisTab === 'dokter' ? klinis?.diagnosa : klinis?.diagnosaCoding) || []
    const activeProsedurList = (procedureTab === 'dokter' ? klinis?.prosedurDokter : klinis?.prosedurCoding) || []
    const isSameDoctor = selectedDrPemeriksa === DR_ID

    const initials = (identitas?.NAME || 'PS')
        .split(' ')
        .slice(0, 2)
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()

    return (
        <div className="h-dvh max-h-full w-full overflow-hidden bg-[#E5EDEB] text-[#0F172A] flex flex-col">
            {/* FIXED TOP HEADER: BANNER PASIEN + NAVIGATION TABS */}
            <div className="shrink-0 z-20 bg-[#E5EDEB] px-4 lg:px-5 pt-3 flex flex-col gap-2">
                <Card className="border-[#C59B27] shadow-sm bg-gradient-to-r from-[#0F766E] via-[#115E59] to-[#134E4A] text-white py-0 gap-0 overflow-hidden">
                    <CardContent className="p-3 lg:px-4 lg:py-2.5">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                            <div className="flex items-start sm:items-center gap-3 min-w-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="h-9 w-9 rounded-lg border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white shrink-0"
                                    onClick={() => navigate(-1)}
                                    title="Kembali ke Daftar Pasien"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>

                                <div className="h-12 w-12 rounded-xl bg-white/15 backdrop-blur-xs text-white flex items-center justify-center text-base font-bold shrink-0 shadow-xs ring-2 ring-[#C59B27]">
                                    {initials}
                                </div>

                                <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base lg:text-lg font-bold text-white truncate">
                                            {identitas?.NAME || 'Memuat data pasien...'}
                                        </h2>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-5 text-[11px] px-2 border-[#C59B27]/80 bg-white/10 text-[#FEF3C7] hover:bg-white/20 hover:text-white"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'DETAIL SURAT ELIGIBILITAS PESERTA (SEP)',
                                                        text: `No. SEP      : ${klinis?.nomorSep || '0123R0011126V004821'}\nTgl. SEP     : ${TGLP}\nNo. Kartu    : ${identitas?.ASURANSI_POLIS}\nNama Peserta : ${identitas?.NAME}\nPoli Tujuan  : ${posisi?.POLI}\nDPJP         : ${posisi?.DOKTER}\nDiagnosa Awal: ${(klinis?.diagnosa || [])[0] || '0'}`,
                                                    },
                                                })
                                            }
                                        >
                                            Detail SEP
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-5 text-[11px] px-2 border-white/30 bg-white/10 text-white hover:bg-white/20"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: `CETAK RESUME MEDIS (${selectedTrxId})`,
                                                        text: `${formatPemeriksaanText()}\n\nDIAGNOSIS:\n${activeDiagnosaList.join('\n')}\n\nTERAPI / E RESEP:\n${klinis?.resep || '0'}`,
                                                    },
                                                })
                                            }
                                        >
                                            <Printer className="h-3 w-3 mr-1" /> Cetak RM
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <User className="h-3.5 w-3.5 text-[#FDE68A]" /> No. RM
                                            </span>
                                            <span className="font-semibold text-white">
                                                : {identitas?.NO_RM || pasienId}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-[#FDE68A]" /> Tgl Lahir
                                            </span>
                                            <span className="font-medium text-white">
                                                : {identitas?.TGL_LAHIR || '0'} ({identitas?.UMUR || '0'})
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <ShieldCheck className="h-3.5 w-3.5 text-[#FDE68A]" /> Penjamin
                                            </span>
                                            <span className="font-medium text-white truncate">
                                                : {identitas?.asuransi || '0'} ({identitas?.ASURANSI_POLIS || '0'})
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <AlertCircle className="h-3.5 w-3.5 text-[#FCA5A5]" /> Alergi
                                            </span>
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <span
                                                    className={`font-medium truncate max-w-[220px] ${
                                                        identitas?.ALERGI
                                                            ? 'text-[#FECACA] font-semibold'
                                                            : 'text-[#CCFBF1]/85'
                                                    }`}
                                                    title={identitas?.ALERGI || 'Tidak ada catatan alergi'}
                                                >
                                                    :{' '}
                                                    {identitas?.ALERGI
                                                        ? identitas.ALERGI.split('\n')[0]
                                                        : 'Tidak ada alergi'}
                                                </span>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="h-5 px-1.5 text-[10px] bg-[#DC2626] border-[#FCA5A5]/70 text-white hover:bg-[#B91C1C]"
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

                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white/15 text-white border border-white/30">
                                    <Activity className="h-3.5 w-3.5 text-[#CCFBF1]" />
                                    {perawatan === 'RI'
                                        ? 'RAWAT INAP'
                                        : perawatan === 'RJ'
                                          ? 'RAWAT JALAN'
                                          : 'REKAM MEDIS'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#CCFBF1] text-[#0F766E] border border-[#CCFBF1]">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    {identitas?.asuransi || 'Umum'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#C59B27] text-white border border-[#FDE68A]/60 shadow-xs">
                                    <Building2 className="h-3.5 w-3.5 text-[#FEF3C7]" />
                                    {perawatan === 'RI'
                                        ? `Kamar ${posisi?.KAMAR_ID || '0'}`
                                        : `${posisi?.POLI || 'Poliklinik'} (${posisi?.ANTRIAN || '0'})`}
                                </span>

                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-7 px-2.5 text-xs bg-white/10 border-white/25 text-white hover:bg-white/20"
                                    onClick={() => showNotice(`Token Jadwal Operasi dibuat untuk ${activeTrxId}.`)}
                                >
                                    <Scissors className="h-3.5 w-3.5 mr-1 text-[#FDE68A]" />
                                    Jadwal OP
                                </Button>

                                {klinis?.hasOperasi && (
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 px-2.5 text-xs bg-white/15 border-[#FDE68A]/60 text-[#FEF3C7] hover:bg-white/25"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: `GAMBAR HASIL OPERASI (${selectedTrxId})`,
                                                    text: `Pasien: ${identitas?.NAME} (${identitas?.NO_RM})\nNo. Transaksi: ${selectedTrxId}\n\nLampiran dokumentasi tindakan operasi tersedia pada arsip digital PACS / Rekam Medis Ranap.`,
                                                },
                                            })
                                        }
                                    >
                                        <ImageIcon className="h-3.5 w-3.5 mr-1" />
                                        Hasil OP
                                    </Button>
                                )}
                            </div>

                            <div className="bg-black/25 backdrop-blur-xs border border-white/20 rounded-xl px-3.5 py-2 text-xs space-y-0.5 shrink-0 min-w-[250px]">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">Trx Aktif / Lihat</span>
                                    <span className="font-semibold text-white">
                                        : {activeTrxId}
                                        {selectedTrxId !== activeTrxId ? ` (${selectedTrxId})` : ''}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">Tanggal</span>
                                    <span className="font-medium text-white">: {TGLP || '0'}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">{perawatan === 'RI' ? 'DPJP' : 'Dokter'}</span>
                                    <span className="font-semibold text-[#FEF3C7] truncate max-w-[165px]">
                                        : {perawatan === 'RI' ? posisi?.DPJP || '0' : posisi?.DOKTER || NM_DOKTER || '0'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* NAVIGATION TABS */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9FB3AE]">
                    <div className="flex items-center gap-1 overflow-x-auto">
                        {activeTrxId !== '' && (
                            <button
                                type="button"
                                onClick={() => updateState({ activeMainTab: 'entry' })}
                                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                    activeMainTab === 'entry'
                                        ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                        : 'border-transparent text-[#0F766E] hover:bg-[#CCFBF1]/40'
                                }`}
                            >
                                <Stethoscope className="h-4 w-4" />
                                {ONPROSES ? 'Entry Pemeriksaan (SOAP)' : 'Edit Pemeriksaan'}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'ringkasan' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'ringkasan'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <ClipboardList className="h-4 w-4" />
                            Ringkasan Klinis
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'penunjang' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'penunjang'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <FileSpreadsheet className="h-4 w-4" />
                            Lab &amp; Radiologi
                            {(klinis?.lab?.length || 0) + (klinis?.rad?.length || 0) > 0 && (
                                <Badge className="h-4 px-1.5 text-[10px] bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]">
                                    {(klinis?.lab?.length || 0) + (klinis?.rad?.length || 0)}
                                </Badge>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'riwayat' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'riwayat'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <History className="h-4 w-4" />
                            Riwayat Kunjungan
                            <Badge variant="secondary" className="h-4 px-1.5 text-[10px] bg-[#CCFBF1] text-[#0F766E]">
                                {riwayatList.length}
                            </Badge>
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'cppt' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'cppt'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <ClipboardList className="h-4 w-4" />
                            CPPT
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'filescan' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'filescan'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <FileText className="h-4 w-4" />
                            File Scan
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'icare' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'icare'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <ExternalLink className="h-4 w-4" />
                            iCare BPJS
                        </button>
                    </div>

                    {saveToast ? (
                        <div
                            className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold text-white shadow-xs ${
                                saveToast.variant === 'error' ? 'bg-[#DC2626]' : 'bg-[#16A34A]'
                            }`}
                        >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{saveToast.text}</span>
                        </div>
                    ) : pemeriksaanTerakhir ? (
                        <button
                            type="button"
                            onClick={() => {
                                const isRanap = pemeriksaanTerakhir.Rawat === 'RI'
                                updateState({
                                    selectedTrxId: pemeriksaanTerakhir.TrxID,
                                    selectedRawat: pemeriksaanTerakhir.Rawat,
                                    tanggal: pemeriksaanTerakhir.DateTime,
                                    frame8Visible: isRanap,
                                    activeMainTab: 'ringkasan',
                                })
                            }}
                            className="text-xs text-[#475569] hover:text-[#0F766E] flex items-center gap-1.5 py-1 px-2.5 rounded-md bg-[#F9FBFA] hover:bg-[#CCFBF1]/50 border border-[#9FB3AE] transition-colors"
                        >
                            <span>Kunjungan Terakhir:</span>
                            <span className="font-semibold text-[#0F172A]">
                                {pemeriksaanTerakhir.Rawat}: {pemeriksaanTerakhir.TEMPAT} ({pemeriksaanTerakhir.DateTime})
                            </span>
                        </button>
                    ) : null}
                </div>
            </div>

            {/* MAIN BODY: TABLE LIST PASIEN DI SAMPING KIRI + KONTEN UTAMA DI KANAN */}
            <div className="flex-1 min-h-0 w-full px-4 lg:px-5 pt-2.5 pb-3 grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-3 overflow-y-auto lg:overflow-hidden">
                {/* TABLE LIST PASIEN (SAMPING KIRI) */}
                <Card className={`${entryCardBaseClass} h-full min-h-[220px] lg:min-h-0 flex flex-col overflow-hidden`}>
                    <CardHeader className={entryCardHeaderClass}>
                        <div className="flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5 text-[#0F766E]" />
                            <CardTitle className="text-xs font-bold text-[#0F172A]">List Pasien</CardTitle>
                        </div>
                        <Badge className="h-5 px-1.5 text-[10px] bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]">
                            {filteredPasien.length}
                        </Badge>
                    </CardHeader>
                    <div className="p-2 border-b border-[#DCE6E3] bg-[#F8FAFC] shrink-0">
                        <div className="relative">
                            <Search className="h-3.5 w-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <Input
                                value={searchPasien}
                                onChange={(e) => setSearchPasien(e.target.value)}
                                placeholder="Cari nama, RM, antrean..."
                                className="h-7 pl-7 text-[11px] bg-white border-[#DCE6E3] text-[#0F172A] shadow-none"
                            />
                        </div>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto">
                        <Table>
                            <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                                <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                    <TableHead className="h-7 px-2 text-[10px] font-bold text-[#0F172A] w-14">
                                        Antrean
                                    </TableHead>
                                    <TableHead className="h-7 px-2 text-[10px] font-bold text-[#0F172A]">
                                        Pasien
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPasien.length ? (
                                    filteredPasien.map((pasien) => {
                                        const isSelected = identitas?.NO_RM === pasien.NO_RM
                                        return (
                                            <TableRow
                                                key={pasien.NO_RM}
                                                onClick={() => handleSelectPasien(pasien)}
                                                className={`cursor-pointer border-[#DCE6E3] transition-colors ${
                                                    isSelected
                                                        ? 'bg-[#CCFBF1]/85 text-[#0F766E]'
                                                        : 'hover:bg-[#F0F5F4] text-[#0F172A]'
                                                }`}
                                            >
                                                <TableCell className="px-2 py-2 align-top">
                                                    <span className="inline-block rounded bg-[#0F766E]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                                                        {pasien.ANTRIAN}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="px-2 py-2">
                                                    <div className="text-[11px] font-bold leading-tight truncate max-w-[165px]">
                                                        {pasien.NAME}
                                                    </div>
                                                    <div className="flex items-center justify-between gap-1 mt-0.5 text-[10px] text-[#475569]">
                                                        <span>RM {pasien.NO_RM}</span>
                                                        <span className="font-medium text-[#0F766E]">
                                                            {pasien.STATUS_LAYANAN}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={2} className="py-6 text-center text-[11px] text-[#475569]">
                                            Pasien tidak ditemukan
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>

                {/* SCROLLABLE / FLEX TAB CONTENT AREA (SAMPING KANAN) */}
                <div className="min-h-0 h-full flex flex-col overflow-hidden">
                    {activeMainTab === 'entry' && (
                        <form
                            onSubmit={handleSimpanEntryForm}
                            className="flex-1 min-h-0 grid grid-cols-1 gap-3 overflow-y-auto md:grid-cols-[280px_1fr] xl:overflow-hidden select-none"
                        >
                            <div className="flex flex-col gap-2 min-h-0">
                                <Card className={`${entryCardBaseClass} shrink-0`}>
                                    <CardHeader className={entryCardHeaderClass}>
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className="rounded bg-[#CCFBF1] px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E] shrink-0">
                                                {identitas?.NO_RM || pasienId}
                                            </span>
                                            <CardTitle className="text-xs font-bold text-[#0F172A] truncate uppercase">
                                                {identitas?.NAME || 'Pasien'}
                                            </CardTitle>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="h-5 px-1.5 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E] shrink-0"
                                        >
                                            {Rawat === 'RI' ? 'RAWAT INAP' : 'RAWAT JALAN'}
                                        </Badge>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-2 gap-2 px-3 py-2">
                                        <div className="flex items-center gap-1.5">
                                            <Label className="text-[11px] font-medium text-[#475569] shrink-0">Tgl</Label>
                                            <Input
                                                type="date"
                                                value={entryTanggal}
                                                onChange={(e) => setEntryTanggal(e.target.value)}
                                                className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                            />
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Label className="text-[11px] font-medium text-[#475569] shrink-0">Jam</Label>
                                            <Input
                                                type="time"
                                                value={entryJam}
                                                onChange={(e) => setEntryJam(e.target.value)}
                                                className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className={`${entryCardBaseClass} flex-1 min-h-0 flex flex-col overflow-hidden`}>
                                    <div className="flex-1 overflow-y-auto">
                                        <Table>
                                            <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                                                <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                                    <TableHead className="h-7 px-3 text-[11px] font-bold text-[#0F172A]">
                                                        Bagian Pengisian
                                                    </TableHead>
                                                    <TableHead className="h-7 px-3 text-right text-[11px] font-bold text-[#0F172A]">
                                                        Ringkasan
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {[
                                                    {
                                                        id: 'anamnesa',
                                                        title: 'Anamnesa & Fisik',
                                                        summary: Object.values(subjektifValues).some(Boolean)
                                                            ? 'Terisi'
                                                            : 'Kosong',
                                                        hasData:
                                                            Object.values(subjektifValues).some(Boolean) ||
                                                            Object.values(objektifValues).some(Boolean),
                                                    },
                                                    {
                                                        id: 'vital',
                                                        title: 'Vital Sign',
                                                        summary: `${Object.values(vitalValues).filter(Boolean).length} parameter`,
                                                        hasData: Object.values(vitalValues).some(Boolean),
                                                    },
                                                    {
                                                        id: 'masalah',
                                                        title: 'Permasalahan Medis',
                                                        summary: `${daftarMasalah.length} item`,
                                                        hasData: daftarMasalah.length > 0 || Boolean(sasaranUtama),
                                                    },
                                                    {
                                                        id: 'diagnosa',
                                                        title: 'Diagnosa & Prosedur',
                                                        summary: `${daftarDiagnosa.length} dx • ${daftarProsedur.length} proc`,
                                                        hasData: daftarDiagnosa.length > 0 || daftarProsedur.length > 0,
                                                    },
                                                    {
                                                        id: 'resep',
                                                        title: 'Resep Obat',
                                                        summary: `${daftarObat.length} obat`,
                                                        hasData: daftarObat.length > 0,
                                                    },
                                                    {
                                                        id: 'tatalaksana',
                                                        title: 'Tata Laksana',
                                                        summary:
                                                            preventif || promotif || rehabilitatif || kuratifCatatan
                                                                ? 'Terisi'
                                                                : 'Kosong',
                                                        hasData: Boolean(
                                                            preventif || promotif || rehabilitatif || kuratifCatatan,
                                                        ),
                                                    },
                                                    {
                                                        id: 'tindakan',
                                                        title: 'Tindakan Billing',
                                                        summary: `${daftarTindakan.length} tindakan`,
                                                        hasData: daftarTindakan.length > 0,
                                                    },
                                                    {
                                                        id: 'catatan',
                                                        title: 'Catatan Penting & Status',
                                                        summary: statusPasien.toUpperCase(),
                                                        hasData: Boolean(catatanPentingEntry),
                                                    },
                                                    {
                                                        id: 'penunjang',
                                                        title: 'Penunjang & Histori',
                                                        summary: menuTab === 'penunjang' ? 'Penunjang' : 'Histori',
                                                        hasData: Boolean(penunjangText),
                                                    },
                                                ].map((row) => {
                                                    const isSelected = activeSection === row.id
                                                    return (
                                                        <TableRow
                                                            key={row.id}
                                                            onClick={() => setActiveSection(row.id)}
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

                                    <div className="border-t border-[#DCE6E3] bg-[#F8FAFC] p-2.5 flex flex-col gap-2 shrink-0">
                                        <div className="flex flex-col gap-1.5">
                                            <Label className="flex cursor-pointer items-center gap-2 text-[11px] font-normal text-[#0F172A]">
                                                <Checkbox
                                                    checked={sendToCppt}
                                                    onCheckedChange={(checked) => setSendToCppt(checked === true)}
                                                    className="h-3.5 w-3.5"
                                                />
                                                Send to CPPT
                                            </Label>
                                            <Label className="flex cursor-pointer items-center gap-2 text-[11px] font-normal leading-tight text-[#0F172A]">
                                                <Checkbox
                                                    checked={catatRiwayat}
                                                    onCheckedChange={(checked) => setCatatRiwayat(checked === true)}
                                                    className="h-3.5 w-3.5"
                                                />
                                                Catat di Riwayat Medis Penting (PRMRJ)
                                            </Label>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => updateState({ activeMainTab: 'ringkasan' })}
                                                className="h-8 border-[#DCE6E3] bg-white text-[11px] font-medium text-[#475569] hover:bg-[#DCE6E3]/60"
                                            >
                                                Tutup Form
                                            </Button>
                                            <Button
                                                type="submit"
                                                size="sm"
                                                className="h-8 bg-[#0F766E] hover:bg-[#115E59] text-white text-[11px] font-semibold"
                                            >
                                                <Save className="mr-1.5 h-3.5 w-3.5" />
                                                Simpan
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            </div>

                            <div className="flex flex-col min-h-0 overflow-y-auto">
                                {activeSection === 'anamnesa' && (
                                    <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <CardTitle className="text-xs font-bold text-[#0F172A]">
                                                Anamnesa &amp; Pemeriksaan Fisik
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-3 p-3">
                                            <div className="space-y-2">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                                                    Subjektif
                                                </span>
                                                <div className="grid grid-cols-1 gap-2">
                                                    {initialSubjektifFields.map((field) => (
                                                        <div
                                                            key={field.label}
                                                            className="grid grid-cols-[120px_1fr] items-start gap-2"
                                                        >
                                                            <Label className="pt-1.5 text-[11px] text-[#475569]">
                                                                {field.label}
                                                            </Label>
                                                            <Textarea
                                                                rows={2}
                                                                value={subjektifValues[field.label] ?? ''}
                                                                onChange={(e) =>
                                                                    setSubjektifValues((prev) => ({
                                                                        ...prev,
                                                                        [field.label]: e.target.value,
                                                                    }))
                                                                }
                                                                className="resize-none border-[#DCE6E3] bg-[#F0F5F4] px-2.5 py-1.5 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="h-px bg-[#DCE6E3]" />

                                            <div className="space-y-2">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                                                    Obyektif • Pemeriksaan Fisik
                                                </span>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                    {initialObjektifFields.map((field) => (
                                                        <div
                                                            key={field.label}
                                                            className="grid grid-cols-[110px_1fr] items-center gap-2"
                                                        >
                                                            <Label className="truncate text-[11px] text-[#475569]">
                                                                {field.label}
                                                            </Label>
                                                            <Input
                                                                value={objektifValues[field.label] ?? ''}
                                                                onChange={(e) =>
                                                                    setObjektifValues((prev) => ({
                                                                        ...prev,
                                                                        [field.label]: e.target.value,
                                                                    }))
                                                                }
                                                                className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="flex gap-2 pt-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F766E]"
                                                    >
                                                        Pemeriksaan Lain
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F766E]"
                                                    >
                                                        Status Mental
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {activeSection === 'vital' && (
                                    <Card className={entryCardBaseClass}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <CardTitle className="text-xs font-bold text-[#0F172A]">Vital Sign</CardTitle>
                                        </CardHeader>
                                        <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3">
                                            {initialVitalSignFields.map((field) => (
                                                <div key={field.label} className="flex flex-col gap-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[11px] font-medium text-[#475569]">
                                                            {field.label}
                                                        </span>
                                                        {field.unit ? (
                                                            <span className="text-[10px] text-[#475569]/75">
                                                                {field.unit}
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                    <Input
                                                        value={vitalValues[field.label] ?? ''}
                                                        onChange={(e) =>
                                                            setVitalValues((prev) => ({
                                                                ...prev,
                                                                [field.label]: e.target.value,
                                                            }))
                                                        }
                                                        placeholder="0"
                                                        className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                    />
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>
                                )}

                                {activeSection === 'masalah' && (
                                    <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <CardTitle className="text-xs font-bold text-[#0F172A]">
                                                Permasalahan Medis &amp; Indikasi Rawat Inap
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-3 p-3 flex-1">
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Masalah medis"
                                                    value={masalah}
                                                    onChange={(e) => setMasalah(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                                <Input
                                                    placeholder="Sasaran"
                                                    value={sasaran}
                                                    onChange={(e) => setSasaran(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={tambahMasalah}
                                                    className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                                >
                                                    <Plus className="mr-1 h-3.5 w-3.5" />
                                                    Tambah
                                                </Button>
                                            </div>

                                            <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                                <Table>
                                                    <TableHeader className="bg-[#EEF4F2]">
                                                        <TableRow className="h-7 border-[#DCE6E3]">
                                                            <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                Nama Masalah
                                                            </TableHead>
                                                            <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                Sasaran
                                                            </TableHead>
                                                            <TableHead className="h-7 w-8 px-1" />
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {daftarMasalah.length ? (
                                                            daftarMasalah.map((item, index) => (
                                                                <TableRow
                                                                    key={`${item.masalah}-${index}`}
                                                                    className="h-7 border-[#DCE6E3]"
                                                                >
                                                                    <TableCell className="px-2.5 py-1 text-[11px] font-medium text-[#0F172A]">
                                                                        {item.masalah}
                                                                    </TableCell>
                                                                    <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                                        {item.sasaran || '0'}
                                                                    </TableCell>
                                                                    <TableCell className="px-1 py-1 text-center">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => hapusMasalah(index)}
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
                                                                    Belum ada permasalahan medis
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>

                                            <div className="space-y-1.5 mt-auto">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[11px] font-medium text-[#475569]">
                                                        Sasaran Utama
                                                    </span>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="xs"
                                                        className="h-5 px-2 text-[10px] text-[#0F766E]"
                                                    >
                                                        + Template
                                                    </Button>
                                                </div>
                                                <Textarea
                                                    rows={3}
                                                    value={sasaranUtama}
                                                    onChange={(e) => setSasaranUtama(e.target.value)}
                                                    className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {activeSection === 'diagnosa' && (
                                    <div className="flex flex-col gap-3">
                                        <Card className={entryCardBaseClass}>
                                            <CardHeader className={entryCardHeaderClass}>
                                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                                    Diagnosa Dokter
                                                </CardTitle>
                                                <CardAction className="flex items-center gap-1.5">
                                                    <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                        {(['baru', 'lama'] as const).map((item) => (
                                                            <button
                                                                key={item}
                                                                type="button"
                                                                onClick={() => setKasus(item)}
                                                                className={`rounded px-2 py-0.5 text-[10px] font-medium capitalize ${
                                                                    kasus === item
                                                                        ? 'bg-[#0F766E] text-white'
                                                                        : 'text-[#475569]'
                                                                }`}
                                                            >
                                                                {item}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                        {(
                                                            [
                                                                { id: 'primary', label: 'Primary' },
                                                                { id: 'secondary', label: 'Secondary' },
                                                                { id: 'dd', label: 'DD' },
                                                            ] as const
                                                        ).map((item) => (
                                                            <button
                                                                key={item.id}
                                                                type="button"
                                                                onClick={() => setPrioritas(item.id)}
                                                                className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                                                                    prioritas === item.id
                                                                        ? 'bg-[#0F766E] text-white'
                                                                        : 'text-[#475569]'
                                                                }`}
                                                            >
                                                                {item.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </CardAction>
                                            </CardHeader>
                                            <CardContent className="flex flex-col gap-2 p-3">
                                                <div className="flex gap-2">
                                                    <Input
                                                        placeholder="Cari kode ICD 10 atau nama diagnosis..."
                                                        value={diagnosa}
                                                        onChange={(e) => setDiagnosa(e.target.value)}
                                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={tambahDiagnosa}
                                                        className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                                    >
                                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                                        Tambah
                                                    </Button>
                                                </div>
                                                <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                                    <Table>
                                                        <TableHeader className="bg-[#EEF4F2]">
                                                            <TableRow className="h-7 border-[#DCE6E3]">
                                                                <TableHead className="h-7 w-14 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                    Tipe
                                                                </TableHead>
                                                                <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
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
                                                                            <span className="inline-flex rounded bg-[#CCFBF1] px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                                                                                {item.ps}
                                                                            </span>
                                                                        </TableCell>
                                                                        <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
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
                                                                        Belum ada diagnosis
                                                                    </TableCell>
                                                                </TableRow>
                                                            )}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card className={entryCardBaseClass}>
                                            <CardHeader className={entryCardHeaderClass}>
                                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                                    Prosedur (ICD 9 CM)
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex flex-col gap-2 p-3">
                                                <div className="flex gap-2">
                                                    <Input
                                                        placeholder="Kode / nama prosedur..."
                                                        value={prosedur}
                                                        onChange={(e) => setProsedur(e.target.value)}
                                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={tambahProsedur}
                                                        className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                                    >
                                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                                        Tambah
                                                    </Button>
                                                </div>
                                                <div className="min-h-[36px] rounded-md border border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px]">
                                                    {daftarProsedur.length ? (
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {daftarProsedur.map((item, index) => (
                                                                <Badge
                                                                    key={`${item}-${index}`}
                                                                    variant="secondary"
                                                                    className="h-5 gap-1 bg-white border border-[#DCE6E3] text-[#0F172A] px-2 text-[10px]"
                                                                >
                                                                    <span>{item}</span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => hapusProsedur(index)}
                                                                        className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[#475569] hover:text-[#DC2626]"
                                                                    >
                                                                        <X className="h-2.5 w-2.5" />
                                                                    </button>
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-[#475569]">Belum ada prosedur</span>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                )}

                                {activeSection === 'resep' && (
                                    <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <CardTitle className="text-xs font-bold text-[#0F172A]">Resep Obat</CardTitle>
                                            <CardAction className="flex gap-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="xs"
                                                    className="h-6 px-2 text-[10px] text-[#475569]"
                                                >
                                                    Template
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="xs"
                                                    className="h-6 px-2 text-[10px] text-[#475569]"
                                                    onClick={() => handleCopyMode('resep')}
                                                >
                                                    Copy
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="xs"
                                                    className="h-6 px-2 text-[10px] text-[#0F766E]"
                                                >
                                                    Simpan Template
                                                </Button>
                                            </CardAction>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-2.5 p-3 flex-1">
                                            <div className="grid grid-cols-[1fr_64px_96px] gap-2">
                                                <Input
                                                    placeholder="Nama obat & dosis..."
                                                    value={namaObat}
                                                    onChange={(e) => setNamaObat(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                                <Input
                                                    placeholder="Jml"
                                                    value={jumlahObat}
                                                    onChange={(e) => setJumlahObat(e.target.value)}
                                                    className="h-7 text-center text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                                <Select
                                                    value={aturanObat}
                                                    onValueChange={(value) => setAturanObat(value ?? '')}
                                                >
                                                    <SelectTrigger className="!h-7 w-full border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] shadow-none">
                                                        <SelectValue placeholder="Aturan" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {aturanObatOptions.map((opsi) => (
                                                            <SelectItem key={opsi} value={opsi} className="text-[11px]">
                                                                {opsi}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Catatan pemakaian (opsional)..."
                                                    value={catatanObat}
                                                    onChange={(e) => setCatatanObat(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => tambahObat(false)}
                                                    className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                                >
                                                    <Plus className="mr-1 h-3.5 w-3.5" />
                                                    Obat
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => tambahObat(true)}
                                                    className="h-7 shrink-0 border-[#DCE6E3] bg-[#F0F5F4] px-2.5 text-[10px] font-medium text-[#0F172A]"
                                                >
                                                    <Plus className="mr-1 h-3.5 w-3.5" />
                                                    Racikan
                                                </Button>
                                            </div>

                                            <div className="rounded-md border border-[#DCE6E3] overflow-hidden flex-1">
                                                <Table>
                                                    <TableHeader className="bg-[#EEF4F2]">
                                                        <TableRow className="h-7 border-[#DCE6E3]">
                                                            <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                Nama
                                                            </TableHead>
                                                            <TableHead className="h-7 w-12 px-1 text-center text-[11px] font-semibold text-[#0F172A]">
                                                                Jml
                                                            </TableHead>
                                                            <TableHead className="h-7 w-16 px-1 text-center text-[11px] font-semibold text-[#0F172A]">
                                                                Aturan
                                                            </TableHead>
                                                            <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                Catatan
                                                            </TableHead>
                                                            <TableHead className="h-7 w-8 px-1" />
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {daftarObat.map((item, index) => (
                                                            <TableRow
                                                                key={`${item.nama}-${index}`}
                                                                className="h-7 border-[#DCE6E3]"
                                                            >
                                                                <TableCell className="px-2.5 py-1 text-[11px] font-medium text-[#0F172A]">
                                                                    {item.nama}
                                                                </TableCell>
                                                                <TableCell className="px-1 py-1 text-center text-[11px] text-[#0F172A]">
                                                                    {item.jumlah}
                                                                </TableCell>
                                                                <TableCell className="px-1 py-1 text-center text-[11px] font-medium text-[#0F766E]">
                                                                    {item.aturan}
                                                                </TableCell>
                                                                <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                                    {item.catatan || '0'}
                                                                </TableCell>
                                                                <TableCell className="px-1 py-1 text-center">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => hapusObat(index)}
                                                                        className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                                    >
                                                                        <Trash2 className="h-3 w-3" />
                                                                    </button>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {activeSection === 'tatalaksana' && (
                                    <Card className={entryCardBaseClass}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <CardTitle className="text-xs font-bold text-[#0F172A]">
                                                Tata Laksana
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-2.5 p-3">
                                            <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                                <Label className="text-[11px] text-[#475569]">Preventif</Label>
                                                <Input
                                                    value={preventif}
                                                    onChange={(e) => setPreventif(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                            </div>
                                            <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                                <Label className="text-[11px] text-[#475569]">Promotif</Label>
                                                <Input
                                                    value={promotif}
                                                    onChange={(e) => setPromotif(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                            </div>
                                            <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                                <Label className="text-[11px] text-[#475569]">Rehabilitatif</Label>
                                                <Input
                                                    value={rehabilitatif}
                                                    onChange={(e) => setRehabilitatif(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                            </div>
                                            <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                                <Label className="text-[11px] text-[#475569]">Kuratif</Label>
                                                <Input
                                                    value={kuratifCatatan}
                                                    onChange={(e) => setKuratifCatatan(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                            </div>
                                            <div className="grid grid-cols-[90px_1fr] items-start gap-2">
                                                <span />
                                                <Textarea
                                                    rows={3}
                                                    value={kuratifResep}
                                                    onChange={(e) => setKuratifResep(e.target.value)}
                                                    className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none"
                                                />
                                            </div>
                                            <div className="grid grid-cols-[90px_1fr] items-start gap-2">
                                                <Label className="pt-1.5 text-[11px] text-[#475569]">Penunjang</Label>
                                                <Textarea
                                                    rows={2}
                                                    value={penunjangText}
                                                    onChange={(e) => setPenunjangText(e.target.value)}
                                                    className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none"
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {activeSection === 'tindakan' && (
                                    <Card className={entryCardBaseClass}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <CardTitle className="text-xs font-bold text-[#0F172A]">
                                                Tindakan Billing
                                            </CardTitle>
                                            <CardAction>
                                                <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                    {(['dokter', 'perawat'] as const).map((item) => (
                                                        <button
                                                            key={item}
                                                            type="button"
                                                            onClick={() => setPeran(item)}
                                                            className={`rounded px-2.5 py-0.5 text-[10px] font-medium capitalize ${
                                                                peran === item
                                                                    ? 'bg-[#0F766E] text-white'
                                                                    : 'text-[#475569]'
                                                            }`}
                                                        >
                                                            {item}
                                                        </button>
                                                    ))}
                                                </div>
                                            </CardAction>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-2.5 p-3">
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Nama tindakan..."
                                                    value={tindakan}
                                                    onChange={(e) => setTindakan(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={tambahTindakan}
                                                    className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                                >
                                                    <Plus className="mr-1 h-3.5 w-3.5" />
                                                    Tambah
                                                </Button>
                                            </div>
                                            <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                                <Table>
                                                    <TableBody>
                                                        {daftarTindakan.length ? (
                                                            daftarTindakan.map((item, index) => (
                                                                <TableRow
                                                                    key={`${item}-${index}`}
                                                                    className="h-7 border-[#DCE6E3]"
                                                                >
                                                                    <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
                                                                        {item}
                                                                    </TableCell>
                                                                    <TableCell className="w-8 px-1 py-1 text-center">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => hapusTindakan(index)}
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
                                                                    colSpan={2}
                                                                    className="px-2.5 py-3 text-center text-[11px] text-[#475569]"
                                                                >
                                                                    Belum ada tindakan
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {activeSection === 'catatan' && (
                                    <div className="flex flex-col gap-3">
                                        <Card className="border-[#DC2626]/30 bg-[#DC2626]/5">
                                            <CardHeader className="border-b border-[#DC2626]/20 px-3 py-2">
                                                <CardTitle className="text-xs font-bold text-[#B91C1C]">
                                                    Catatan Penting
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="p-3">
                                                <Textarea
                                                    rows={4}
                                                    value={catatanPentingEntry}
                                                    onChange={(e) => setCatatanPentingEntry(e.target.value)}
                                                    placeholder="Tulis peringatan klinis atau alergi khusus..."
                                                    className="resize-none border-[#DC2626]/25 bg-white p-2 text-[11px] text-[#0F172A] shadow-none"
                                                />
                                            </CardContent>
                                        </Card>

                                        <Card className={entryCardBaseClass}>
                                            <CardContent className="flex items-center justify-between p-3">
                                                <span className="text-xs font-bold text-[#0F172A]">Status Pasien</span>
                                                <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                    {(['akut', 'kronis'] as const).map((item) => (
                                                        <button
                                                            key={item}
                                                            type="button"
                                                            onClick={() => setStatusPasien(item)}
                                                            className={`rounded px-4 py-1 text-[10px] font-medium capitalize ${
                                                                statusPasien === item
                                                                    ? 'bg-[#0F766E] text-white'
                                                                    : 'text-[#475569]'
                                                            }`}
                                                        >
                                                            {item}
                                                        </button>
                                                    ))}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                )}

                                {activeSection === 'penunjang' && (
                                    <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <div className="grid w-full grid-cols-2 rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                {(
                                                    [
                                                        { id: 'penunjang', label: 'Penunjang' },
                                                        { id: 'menu-lain', label: 'Menu Lain & Histori' },
                                                    ] as const
                                                ).map((tab) => (
                                                    <button
                                                        key={tab.id}
                                                        type="button"
                                                        onClick={() => setMenuTab(tab.id)}
                                                        className={`rounded py-1 text-[11px] font-medium ${
                                                            menuTab === tab.id
                                                                ? 'bg-[#0F766E] text-white'
                                                                : 'text-[#475569]'
                                                        }`}
                                                    >
                                                        {tab.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-3 p-3 flex-1">
                                            {menuTab === 'penunjang' ? (
                                                <Textarea
                                                    value={penunjangText}
                                                    onChange={(e) => setPenunjangText(e.target.value)}
                                                    placeholder="Tulis hasil atau permintaan pemeriksaan penunjang..."
                                                    className="min-h-[180px] resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2.5 text-[11px] text-[#0F172A] shadow-none flex-1"
                                                />
                                            ) : (
                                                <>
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div className="space-y-1">
                                                            <p className="text-[11px] font-medium text-[#475569]">
                                                                Surat Keterangan
                                                            </p>
                                                            <div className="grid grid-cols-2 gap-1.5">
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                                >
                                                                    Sakit
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                                >
                                                                    Sehat
                                                                </Button>
                                                            </div>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-[11px] font-medium text-[#475569]">
                                                                Konsultasi
                                                            </p>
                                                            <div className="grid grid-cols-2 gap-1.5">
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                                >
                                                                    Lihat
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                                >
                                                                    Konsul
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col gap-2 flex-1">
                                                        <p className="text-[11px] font-medium text-[#475569]">
                                                            Histori Resep
                                                        </p>
                                                        <div className="max-h-36 overflow-y-auto rounded-md border border-[#DCE6E3]">
                                                            <Table>
                                                                <TableHeader className="sticky top-0 bg-[#EEF4F2]">
                                                                    <TableRow className="h-7 border-[#DCE6E3]">
                                                                        <TableHead className="h-7 w-24 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                            Tgl Periksa
                                                                        </TableHead>
                                                                        <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                            Keterangan
                                                                        </TableHead>
                                                                    </TableRow>
                                                                </TableHeader>
                                                                <TableBody>
                                                                    {riwayatResepEntry.map((item, idx) => (
                                                                        <TableRow
                                                                            key={item.tanggal}
                                                                            onClick={() => setSelectedHistoriIdx(idx)}
                                                                            className={`h-7 cursor-pointer border-[#DCE6E3] ${
                                                                                selectedHistoriIdx === idx
                                                                                    ? 'bg-[#CCFBF1]/60 font-semibold text-[#0F766E]'
                                                                                    : 'text-[#475569]'
                                                                            }`}
                                                                        >
                                                                            <TableCell className="px-2.5 py-1 text-[11px]">
                                                                                {item.tanggal}
                                                                            </TableCell>
                                                                            <TableCell className="truncate px-2.5 py-1 text-[11px]">
                                                                                {item.keterangan}
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    ))}
                                                                </TableBody>
                                                            </Table>
                                                        </div>
                                                        <div className="min-h-[60px] overflow-y-auto rounded-md border border-[#DCE6E3] bg-[#F0F5F4] p-2.5 text-[11px] text-[#0F172A] whitespace-pre-line flex-1">
                                                            {riwayatResepEntry[selectedHistoriIdx]?.detail ?? '0'}
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </form>
                    )}

                    {activeMainTab === 'ringkasan' && (
                        <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-hidden">
                            {frame8Visible && (
                                <div className="fixed inset-4 bg-[#F9FBFA] rounded-xl border border-[#9FB3AE] z-30 flex flex-col p-4 shadow-2xl">
                                    <div className="flex items-center justify-between border-b border-[#DCE6E3] pb-3 mb-3">
                                        <span className="font-bold text-sm text-[#0F766E]">
                                            RESUME MEDIS RAWAT INAP ({selectedTrxId})
                                        </span>
                                        <Button
                                            type="button"
                                            size="sm"
                                            className="bg-[#DC2626] hover:bg-[#B91C1C] text-white"
                                            onClick={() => updateState({ frame8Visible: false })}
                                        >
                                            Tutup
                                        </Button>
                                    </div>
                                    <div className="flex-1 w-full border border-[#DCE6E3] rounded-lg p-5 bg-[#F0F5F4] overflow-y-auto font-sans text-[13px] leading-relaxed text-[#0F172A] space-y-2">
                                        <p className="font-bold text-sm">RINGKASAN PULANG RAWAT INAP</p>
                                        <p>No. Transaksi : {selectedTrxId}</p>
                                        <p>
                                            Nama Pasien : {identitas?.NAME} ({identitas?.NO_RM})
                                        </p>
                                        <p>Tanggal Masuk : 19 Mei 2026 | Tanggal Keluar : 22 Mei 2026</p>
                                        <p>Diagnosa Akhir: Demam Berdarah Dengue (A91)</p>
                                        <p>Kondisi Pulang: Membaik, trombosit 168.000 /uL, bebas demam 48 jam.</p>
                                    </div>
                                </div>
                            )}
                            <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 gap-3 overflow-y-auto xl:overflow-hidden pr-0.5 xl:pr-0">
                                <div className="xl:col-span-7 flex flex-col gap-3 xl:min-h-0">
                                    <Card className="xl:flex-[1.3] xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                        <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                                    <Stethoscope className="h-4 w-4" />
                                                </div>
                                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                                    Pemeriksaan &amp; SOAP ({selectedTrxId})
                                                </CardTitle>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                {activeTrxId !== '' && (
                                                    <>
                                                        <Button
                                                            type="button"
                                                            size="xs"
                                                            variant="outline"
                                                            className="h-7 text-xs bg-white"
                                                            onClick={() => handleCopyMode('subjektif')}
                                                        >
                                                            <Copy className="h-3 w-3 mr-1" /> Subjektif
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="xs"
                                                            variant="outline"
                                                            className="h-7 text-xs bg-white"
                                                            onClick={() => handleCopyMode('fisik')}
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
                                        <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                            <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                                {formatPemeriksaanText()}
                                            </div>
                                        </CardContent>
                                    </Card>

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
                                                {formatTindakanText()}
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="xl:flex-1 xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                        <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                                    <Pill className="h-4 w-4" />
                                                </div>
                                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                                    e Resep
                                                </CardTitle>
                                            </div>
                                            {activeTrxId !== '' && klinis?.hasResep && (
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="h-7 text-xs bg-[#CCFBF1]/70 border-[#0F766E]/30 text-[#0F766E]"
                                                    onClick={() => handleCopyMode('resep')}
                                                >
                                                    <Copy className="h-3 w-3 mr-1" /> Gunakan Resep
                                                </Button>
                                            )}
                                        </CardHeader>
                                        <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                            <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                                {klinis?.resep || 'Tidak Ada Resep'}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                <div className="xl:col-span-5 flex flex-col gap-3 xl:min-h-0">
                                    <Card className="xl:flex-1 xl:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                        <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-wrap items-center justify-between gap-2">
                                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                                Diagnosis
                                            </CardTitle>
                                            <div className="flex items-center gap-1.5">
                                                {activeTrxId !== '' && isSameDoctor && (
                                                    <Button
                                                        type="button"
                                                        size="xs"
                                                        variant="outline"
                                                        className="h-7 text-xs bg-white"
                                                        onClick={() => handleCopyMode('diagnosa')}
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
                                                        onClick={() => updateState({ diagnosisTab: 'dokter' })}
                                                    >
                                                        Dokter
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="xs"
                                                        variant={diagnosisTab === 'coding' ? 'secondary' : 'ghost'}
                                                        className="h-7 text-xs px-2"
                                                        onClick={() => updateState({ diagnosisTab: 'coding' })}
                                                    >
                                                        Coding
                                                    </Button>
                                                </ButtonGroup>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="flex-1 min-h-0 p-3 overflow-y-auto space-y-1.5">
                                            {activeDiagnosaList.length ? (
                                                activeDiagnosaList.map((d: string, i: number) => (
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
                                                        onClick={() => handleCopyMode('procedure')}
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
                                                        onClick={() => updateState({ procedureTab: 'dokter' })}
                                                    >
                                                        Dokter
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="xs"
                                                        variant={procedureTab === 'coding' ? 'secondary' : 'ghost'}
                                                        className="h-7 text-xs px-2"
                                                        onClick={() => updateState({ procedureTab: 'coding' })}
                                                    >
                                                        Coding
                                                    </Button>
                                                </ButtonGroup>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="flex-1 min-h-0 p-3 overflow-y-auto space-y-1.5">
                                            {activeProsedurList.length ? (
                                                activeProsedurList.map((p: any, i: number) => (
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

                                    <Card className="shrink-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 overflow-hidden">
                                        <CardHeader className="px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                            <CardTitle className="text-sm font-bold text-[#0F172A]">
                                                SEP: {klinis?.nomorSep || '0'}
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

                    {activeMainTab === 'penunjang' && (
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
                                            updateState({
                                                frBesar: {
                                                    title: `HASIL LABORATORIUM (${selectedTrxId})`,
                                                    text: formatLabText(),
                                                },
                                            })
                                        }
                                    >
                                        Cetak Hasil Lab
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                    <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {formatLabText()}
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
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                    <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {formatRadText()}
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
                                            updateState({
                                                frBesar: {
                                                    title: `RIWAYAT PENUNJANG PASIEN (${identitas?.NO_RM})`,
                                                    text: formatPenunjangText(),
                                                },
                                            })
                                        }
                                    >
                                        Riwayat Penunjang
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                    <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {formatPenunjangText()}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {activeMainTab === 'riwayat' && (
                        <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-wrap items-center justify-between gap-2">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Riwayat Kunjungan &amp; Pemeriksaan Pasien
                                </CardTitle>
                                <label className="flex items-center gap-2 text-xs text-[#475569] bg-[#F0F5F4] px-3 py-1.5 rounded-lg border border-[#DCE6E3] cursor-pointer">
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
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-0 overflow-auto">
                                <Table>
                                    <TableHeader className="bg-[#F0F5F4] sticky top-0 z-10">
                                        <TableRow className="border-[#DCE6E3]">
                                            <TableHead className="text-xs font-semibold text-[#0F172A]">
                                                No. Transaksi
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-[#0F172A]">
                                                Tanggal
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-[#0F172A] text-center">
                                                Jenis
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-[#0F172A]">
                                                Unit / Poli
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-[#0F172A]">
                                                Dokter Pemeriksa
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {riwayatList.map((row) => (
                                            <TableRow
                                                key={row.TRX_ID}
                                                onClick={() => handleRowClick(row)}
                                                className={`cursor-pointer border-[#DCE6E3] ${
                                                    row.RAWAT === 'RI'
                                                        ? 'bg-[#DCFCE7]/50 hover:bg-[#DCFCE7]'
                                                        : row.TEMPAT === 'UGD'
                                                          ? 'bg-[#FEE2E2]/40 hover:bg-[#FEE2E2]/70'
                                                          : 'hover:bg-[#CCFBF1]/40'
                                                }`}
                                            >
                                                <TableCell className="text-xs font-medium">{row.TRX_ID}</TableCell>
                                                <TableCell className="text-xs">{row.TANGGAL}</TableCell>
                                                <TableCell className="text-center">
                                                    <Badge className="bg-[#CCFBF1] text-[#0F766E] text-xs">
                                                        {row.RAWAT}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-xs">
                                                    {row.TEMPAT}
                                                    {row.KONSUL ? ' | KONSUL' : ''}
                                                </TableCell>
                                                <TableCell className="text-xs">{row.DOKTER}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {activeMainTab === 'cppt' && (
                        <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2]">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Catatan Perkembangan Pasien Terintegrasi (CPPT)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto space-y-3">
                                {[
                                    {
                                        waktu: '28 Nov 2026 09:55',
                                        profesi: 'Dokter Spesialis Penyakit Dalam',
                                        petugas: 'dr. Sari Putri, Sp.PD',
                                        isi: 'S: Mual dan perih epigastrium setelah makan pedas.\nO: Nyeri tekan epigastrium (+), bising usus normal.\nA: Dispepsia Fungsional.\nP: Omeprazole 2x20mg a.c., Sucralfate 3x1 Cth a.c.',
                                    },
                                    {
                                        waktu: '28 Nov 2026 09:45',
                                        profesi: 'Perawat Poliklinik',
                                        petugas: 'Ns. Rina Marlina, S.Kep',
                                        isi: 'S: Nyeri ulu hati skala 4.\nO: TD 125/80 mmHg, Nadi 84 x/mnt, Suhu 36,7 °C.\nA: Nyeri akut.\nP: Observasi tanda vital.',
                                    },
                                ].map((item, idx) => (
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
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {activeMainTab === 'filescan' && (
                        <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2]">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Berkas Scan Rekam Medis ({identitas?.NO_RM})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-3">
                                {[
                                    {
                                        judul: 'General Consent',
                                        tgl: '28 Nov 2026',
                                        unit: 'Pendaftaran RJ',
                                        ket: 'Ditandatangani pasien saat registrasi.',
                                    },
                                    {
                                        judul: 'Surat Rujukan FKTP',
                                        tgl: '28 Nov 2026',
                                        unit: 'Poli Penyakit Dalam',
                                        ket: 'Rujukan aktif BPJS Kesehatan.',
                                    },
                                ].map((doc, idx) => (
                                    <div
                                        key={idx}
                                        className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] space-y-1"
                                    >
                                        <p className="text-xs font-semibold text-[#0F766E]">{doc.tgl}</p>
                                        <h3 className="text-sm font-bold">{doc.judul}</h3>
                                        <p className="text-xs text-[#475569]">{doc.ket}</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {activeMainTab === 'icare' && (
                        <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2]">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Riwayat Pelayanan BPJS Kesehatan (iCare JKN)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto space-y-3 text-sm">
                                <div className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] space-y-1">
                                    <p className="font-bold text-[#0F766E]">Status Kepesertaan JKN: AKTIF (Kelas 1)</p>
                                    <p>No. Kartu JKN: {identitas?.ASURANSI_POLIS}</p>
                                    <p>Kode BPJS DPJP: {posisi?.ID_BPJS_DR}</p>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            {/* MODAL 1: ZOOM TEKS & PACS RADIOLOGI */}
            <Dialog open={Boolean(frBesar)} onOpenChange={() => updateState({ frBesar: null })}>
                <DialogContent className="max-w-2xl bg-[#F9FBFA] border-[#9FB3AE]">
                    <DialogHeader>
                        <DialogTitle className="text-[#0F172A]">{frBesar?.title}</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        readOnly
                        value={frBesar?.text || ''}
                        className="field-sizing-fixed h-[40vh] font-sans text-sm leading-relaxed text-[#0F172A] bg-[#F0F5F4] border-[#DCE6E3] resize-none overflow-y-auto whitespace-pre-wrap"
                    />
                    {frBesar?.showRadGrid && klinis?.rad?.length > 0 && (
                        <div className="space-y-1.5">
                            <p className="text-xs font-bold text-[#0F766E]">
                                Klik pemeriksaan radiologi untuk membuka PACS Viewer:
                            </p>
                            <div className="rounded-md border border-[#DCE6E3] bg-white overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-[#EEF4F2]">
                                        <TableRow>
                                            <TableHead className="text-xs">ID Rad</TableHead>
                                            <TableHead className="text-xs">Tindakan</TableHead>
                                            <TableHead className="text-xs text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {klinis.rad.map((r: any) => (
                                            <TableRow key={r.RADIO_ID}>
                                                <TableCell className="text-xs font-semibold">{r.RADIO_ID}</TableCell>
                                                <TableCell className="text-xs">{r.NAME}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        type="button"
                                                        size="xs"
                                                        className="bg-[#0F766E] text-white"
                                                        onClick={() =>
                                                            window.open(
                                                                `${klinis.teleRadBaseUrl}index.php/Pemeriksaan/tampilPemeriksaan/${pasienId}/${selectedTrxId}/${r.SEQ_NO}/${identitas?.NO_RM}`,
                                                                '_blank',
                                                            )
                                                        }
                                                    >
                                                        Buka PACS
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* MODAL 2: TAMBAH ALERGI */}
            <Dialog open={modalAlergi} onOpenChange={(open) => updateState({ modalAlergi: open })}>
                <DialogContent className="max-w-lg p-0 overflow-hidden gap-0 bg-[#E5EDEB] border-[#9FB3AE]">
                    <DialogHeader className="bg-[#0F766E] text-white px-5 py-4 flex flex-row items-center gap-3.5 space-y-0">
                        <div className="h-10 w-10 rounded-full bg-white/15 border border-[#C59B27]/60 flex items-center justify-center shrink-0">
                            <Hand className="h-5 w-5 text-[#C59B27]" />
                        </div>
                        <div className="text-left">
                            <DialogTitle className="text-base font-semibold text-white">
                                Tambah Alergi Pasien
                            </DialogTitle>
                            <DialogDescription className="text-xs text-[#CCFBF1] mt-0.5">
                                Pencatatan riwayat pemicu &amp; alergi obat/non obat
                            </DialogDescription>
                        </div>
                    </DialogHeader>

                    <div className="p-4 space-y-3">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#0F172A]">Jenis Alergi *</label>
                            <Select
                                value={formAlergi.jenis}
                                onValueChange={(val) =>
                                    setFormAlergi((prev) => ({ ...prev, jenis: val ?? 'Obat', agen: '' }))
                                }
                            >
                                <SelectTrigger className="h-9 text-xs bg-white border-[#DCE6E3]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Obat">Obat</SelectItem>
                                    <SelectItem value="Makanan">Makanan</SelectItem>
                                    <SelectItem value="Lingkungan">Lingkungan / Debu</SelectItem>
                                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#0F766E]">Nama Pemicu *</label>
                            <Input
                                value={formAlergi.agen}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, agen: e.target.value }))}
                                placeholder="Mis. Amoxicillin, Udang..."
                                className="h-9 text-xs bg-white border-[#DCE6E3]"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#0F172A]">Reaksi Alergi *</label>
                            <Textarea
                                value={formAlergi.reaksi}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, reaksi: e.target.value }))}
                                placeholder="Mis. Ruam kemerahan, gatal, sesak..."
                                className="h-20 text-xs bg-white border-[#DCE6E3] resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter className="px-4 py-3 border-t border-[#9FB3AE] bg-[#F6F9F8] flex-row justify-end gap-2">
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
                            className="bg-[#0F766E] hover:bg-[#115E59] text-white"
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
                <DialogContent className="max-w-md bg-[#F9FBFA] border-[#9FB3AE]">
                    <DialogHeader>
                        <DialogTitle className="text-[#0F172A]">Edit Catatan Penting Dokter</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        value={inputCatatan}
                        onChange={(e) => updateState({ inputCatatan: e.target.value })}
                        className="h-32 bg-white border-[#DCE6E3] text-xs leading-relaxed text-[#0F172A] resize-none"
                    />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => updateState({ modalCatatan: false })}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            className="bg-[#0F766E] hover:bg-[#115E59] text-white"
                            onClick={handleSimpanCatatanDokter}
                        >
                            Simpan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}