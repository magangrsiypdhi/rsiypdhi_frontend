export type RawatType = 'RJ' | 'RI' | 'RM'
export type TabType = 'dokter' | 'coding'
export type MainTabType = 'entry' | 'rekam_medis' | 'surat'
export type RekamMedisSectionType = 'riwayat' | 'ringkasan' | 'penunjang' | 'cppt' | 'filescan' | 'icare' | 'assesment_awal'
export type SuratSectionType = 'sakit' | 'sehat' | 'rujukan'


export type DiagnosisEntry = {
    ps: 'P' | 'S' | 'DD'
    diagnosis: string
    penyakitId?: string
}

export type ObatEntry = {
    nama: string
    jumlah: string
    aturan: string
    catatan: string
}

export type MasalahEntry = {
    masalah: string
    sasaran: string
}

export type PasienAntrianItem = {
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

export type IdentitasPasien = {
    NO_RM: string
    NAME: string
    TGL_LAHIR: string
    UMUR: string
    ADDRESS: string
    GENDER: 'L' | 'P' | ''
    asuransi: string
    ASURANSI_POLIS: string
    ALERGI: string
}

export type PosisiPasien = {
    ANTRIAN: string
    KAMAR_ID: string
    DPJP: string
    DOKTER: string
    POLI: string
    POLI_ID: string
    ID_BPJS_DR: string
}

export type RiwayatKunjunganItem = {
    TRX_ID: string
    TANGGAL: string
    RAWAT: RawatType
    TEMPAT: string
    DOKTER: string
    DR_ID: string
    KONSUL: boolean
}

export type CpptItem = {
    waktu: string
    profesi: string
    petugas: string
    isi: string
}

export type FileScanItem = {
    judul: string
    tgl: string
    unit: string
    ket: string
    url?: string
}

export type KlinisData = {
    pemeriksaan?: {
        NAME?: string
        PEMERIKSAAN?: string
        REHAB_ANJURAN?: string
        REHAB_EVALUASI?: string
        REHAB_SUSPEK_PENYAKIT_KERJA?: string
        REHAB_FREKUENSI_TINDAKAN_SIKLUS?: string
        REHAB_TINDAKAN?: string
    }
    tindakan: {
        TINDAKAN_NAME: string
        TINDAKAN: string
        PETUGAS_NAME: string
        NOTE: string
        DATE_TIME: string
    }[]
    diagnosa: string[]
    diagnosaCoding: string[]
    prosedurDokter: { NAMA: string; ICD9?: string }[]
    prosedurCoding: { NAMA: string; ICD9?: string }[]
    lab: {
        NAME: string
        LAB_CODE: string
        SEQ_NO: string
        NOTE: string
        DOKTER_NAME: string
        MODIDATE: string
    }[]
    rad: {
        NAME: string
        RADIO_ID: string
        SEQ_NO: string
        NOTE: string
        DOKTER_NAME: string
        PERAWAT_NAME: string
        MODIDATE: string
    }[]
    penunjangLain: {
        TINDAKAN: string
        KESIMPULAN: string
        DR_PENGIRIM: string
        DR_PERIKSA: string
        TGL_PERIKSA: string
    }[]
    resep: string
    hasResep: boolean
    hasOperasi: boolean
    teleRadBaseUrl: string
    nomorSep: string
    tarif: {
        tarifRs: number
        tarifCbg: number
    }
}

export type FrBesarModalData = {
    title: string
    text: string
    showRadGrid?: boolean
}

export const EMPTY_KLINIS: KlinisData = {
    pemeriksaan: undefined,
    tindakan: [],
    diagnosa: [],
    diagnosaCoding: [],
    prosedurDokter: [],
    prosedurCoding: [],
    lab: [],
    rad: [],
    penunjangLain: [],
    resep: '',
    hasResep: false,
    hasOperasi: false,
    teleRadBaseUrl: '',
    nomorSep: '',
    tarif: {
        tarifRs: 0,
        tarifCbg: 0,
    },
}


export const entryCardBaseClass = 'gap-0 border-[#9FB3AE] bg-[#F9FBFA] py-0 shadow-xs'
export const entryCardHeaderClass =
    'flex flex-row items-center justify-between space-y-0 border-b border-[#DCE6E3] bg-[#EEF4F2] px-3.5 py-2 [.border-b]:pb-2'