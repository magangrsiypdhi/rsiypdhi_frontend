export type DashboardRsMenu = {
    group_id: string | null
    group_name: string | null
    menu_id: string
    parent_menu: string | null
    menu_name: string
    menu_form: string | null
    menu_url: string | null
    menu_no: string | null
    menu_image: string | null
    menu_level: string | number | null
    menu_active_status: string | null
    menu_setting_user: string | null
    menu_dir: string | null
    menu_modidate: string | null
    menu_modiby: string | null
    children: DashboardRsMenu[]
}

export type UserGroup = {
    id: string
    name: string
    description: string
    modiby: string | null
    modidate: string | null
}

export type User = {
    id: string
    user_id: string
    group_id: string
    user_name: string
    login_status: string
    last_login: string | null
    lock_status: string
    change_password: string
    password_date: string | null
    user_rule: string
    modiby: string | null
    modidate: string | null
    default_poli: string
    default_bangsal: string
    dr_id: string
    perawat_id: string
    nik_karyawan: string | null
    user_asli: string | null
    menu_user: string | null
    username: string
    groups: UserGroup[]
}
// types/pemeriksaan.ts
export type BagianPengisianId =
    | 'anamnesa'
    | 'vital-sign'
    | 'permasalahan-medis'
    | 'diagnosa-prosedur'
    | 'resep-obat'
    | 'tata-laksana'
    | 'tindakan-billing'
    | 'catatan-penting-status'
    | 'penunjang-histori'

export type DiagnosaItem = {
    seqNo: number
    penyakitId: string // ICD 10
    diagnosa: string
    ps: 1 | 0 | 2 // 1: Primer, 0: Sekunder, 2: Banding/Fungsi
}

export type ProsedurItem = {
    id?: number
    icd9: string
    nama: string
}

export type MasalahMedisItem = {
    id?: number
    namaMasalah: string
    sasaran: string
}

export type ResepItem = {
    id?: number
    kodeItem: string
    nama: string
    jumlah: string
    aturanPakai: string
    catatan: string
    jenisObat: '0' | '1' // 0: Satuan, 1: Racikan
    tipeRacik?: string
    deskripsi: string
}

export type TindakanItem = {
    seqNo: number
    tindakanId: string
    nama: string
    tindakanMode: '0' | '1'
    harga: number
    note: string
}

export type PemeriksaanFormState = {
    // Konteks Kunjungan (dari VB6 Public Vars)
    trxId: string
    pasienId: string
    noRm: string
    namaPasien: string
    perawatan: 'RJ' | 'RI'
    poliId: string
    nmPoli: string
    drId: string
    tanggal: string
    jam: string
    konsulId: string
    keperluanKonsul: string
    isPrb: boolean
    isLocked: boolean // true jika ASURANSI=True atau STATUS_BAYAR=1

    // 1. Anamnesa (Subyektif & Pemeriksaan Fisik)
    keluhanUtama: string
    rps: string
    rpd: string
    rpk: string
    informasiLain: string
    keadaanUmum: string
    kesadaran: string
    pfKepala: string
    pfLeher: string
    pfThorax: string
    pfCor: string
    pfPulmo: string
    pfAbdomen: string
    pfEkstremitas: string
    pfStatusLokalis: string
    pfStatusMental: string
    pfPemLain: string

    // 2. Vital Sign
    tensi: string
    nadi: string
    resp: string
    suhu: string
    spo2: string
    nyeri: string
    bb: string
    tb: string
    lk: string

    // 3. Permasalahan Medis
    masalahList: MasalahMedisItem[]
    tolakUkur: string

    // 4. Diagnosa & Prosedur
    diagnosaList: DiagnosaItem[]
    prosedurList: ProsedurItem[]

    // 5. Resep Obat
    resepList: ResepItem[]
    isResepDiprosesFarmasi: boolean // StatusResep = False jika PROSES = 1
    isIter: boolean
    tglIter: string

    // 6. Tata Laksana & Edukasi
    preventif: string
    promotif: string
    rehabilitatif: string
    kuratifTambahan: string
    penunjangPlan: string
    intervensiSpiritual: string
    ketIntSpiritual: string
    ketPulang: string
    ketPulangDetail: string
    edukasiKepada: 'pasien' | 'keluarga' | 'tidak'
    namaKeluarga: string
    hubunganKeluarga: string
    alasanEdukasi: string
    // Khusus Rehab Medis (PO10, PO17, PO23, PO19)
    terapiFT: boolean
    terapiOT: boolean
    terapiTW: boolean
    rehabAnjuran: string
    rehabEvaluasi: string
    rehabTindakan: string
    rehabFrekuensi: string
    rehabSuspekPenyakitKerja: string

    // 7. Tindakan Billing
    tindakanList: TindakanItem[]

    // 8. Catatan Penting & Status
    catatanPenting: string
    statusKasus: 0 | 1 | null // 0: Baru (kb), 1: Lama (kl)
    statusKronisAkut: 0 | 1 // 0: Akut, 1: Kronis
    prmrj: boolean
    statusCovid: '0' | '1' | '2' | '3' | '4'
    jenisKewaspadaan: string[]
    tingkatPenularan: 'tidak menular' | 'menular' | 'mudah menular' | ''
    ruangIsolasi: 'ya' | 'tidak' | ''
    sendToCppt: boolean
}
