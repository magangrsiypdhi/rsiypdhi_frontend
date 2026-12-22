import type { ASESMEN_AWAL_SECTION_IDS } from './consts'

export type RiwayatItem = {
    id: string
    penyakit: string
    keterangan: string
}

export type DiagnosaKepItem = {
    id: string
    kode: string
    diagnosis: string
}

export type HeaderPasienState = {
    namaPasien: string
    noRm: string
    umur: string
    subJudul: string
    triase: string
    risikoTinggi: boolean
    riwayatPengobatan: boolean
    rekonsiliasiAktif: boolean
}

export type PengkajianKeperawatanState = {
    keluhanUtama: string
    riwayatSekarang: string
    rpdList: RiwayatItem[]
    isAddingRpd: boolean
    rpdPenyakit: string
    rpdKeterangan: string
    rpkList: RiwayatItem[]
    isAddingRpk: boolean
    rpkPenyakit: string
    rpkKeterangan: string
    alergi: string
    informasiLain: string
    metodeAnamnesa: 'Auto Anamnesa' | 'Allo Anamnesa'
    sumberAnamnesa: string
    alatBantu: 'Tidak' | 'Tongkat' | 'Kursi Roda'
    cacatAdl: 'Tidak' | 'Ada'
    cacatAdlKeterangan: string
}

export type RisikoJatuhState = {
    pegangPenopang: boolean
    berjalanTidakSeimbang: boolean
    humptyDumptyScore: '>=12' | '<12' | ''
    langkahPencegahan: string
}

export type SkriningGiziState = {
    anakTampakKurus: boolean
    anakPenurunanBeratBadan: boolean
    anakDiareMuntah: boolean
    anakKondisiBerisikoMalnutrisi: boolean
    terlihatKurus: boolean
    pakaianLonggar: boolean
    kehilanganBb: boolean
    penurunanAsupan: boolean
    lemahLelah: boolean
    penyakitPerubahanMakan: boolean
    kondisiKhusus: boolean
    rujukAhliGizi: boolean
}

export type MetodeSkalaNyeri = 'Numeric' | 'Wong-Baker' | 'FLACC' | 'NIPS'

export type FlaccScores = {
    face: 0 | 1 | 2
    legs: 0 | 1 | 2
    activity: 0 | 1 | 2
    cry: 0 | 1 | 2
    consolability: 0 | 1 | 2
}

export type NipsScores = {
    facialExpression: 0 | 1
    cry: 0 | 1 | 2
    breathingPatterns: 0 | 1
    arms: 0 | 1
    legs: 0 | 1
    stateOfArousal: 0 | 1
}

export type NyeriEdukasiState = {
    tampilkanPanelNyeri: boolean
    keluhanNyeri: 'Tidak Nyeri' | 'Ada Nyeri'
    skorNyeri: number
    kebutuhanEdukasi: 'Tidak Ada' | 'Ada Kebutuhan'
    kebutuhanEdukasiKeterangan: string
    modalNyeriOpen: boolean
    metodeSkala: MetodeSkalaNyeri
    numericScore: string
    wongBakerScore: 0 | 2 | 4 | 6 | 8 | 10
    flacc: FlaccScores
    nips: NipsScores
}

export type TindakanDiagnosaState = {
    isOpen: boolean
    uraianTindakan: string
    catatanMasalah: string
    isAddingDiagnosa: boolean
    diagnosisInput: string
    daftarDiagnosa: DiagnosaKepItem[]
}

export type PsikososialState = {
    isOpen: boolean
    emosi: 'Tenang' | 'Cemas' | 'Takut' | 'Marah' | 'Sedih' | 'Kecenderungan Bunuh Diri'
    masalahPerilaku: boolean
    masalahPerilakuKeterangan: string
    hubunganKeluargaBaik: boolean
    tempatTinggal: 'Sendiri' | 'Keluarga' | 'Lainnya'
    tempatTinggalKeterangan: string
    bimbinganSpiritual: boolean
    bimbinganIbadah: boolean
    nilaiKebudayaanKhusus: boolean
    nilaiKebudayaanKhususKeterangan: string
    statusEkonomi: 'Baik' | 'Cukup' | 'Kurang'
    riwayatGangguanJiwa: boolean
    riwayatGangguanJiwaKeterangan: string
    riwayatKeluargaGangguanJiwa: boolean
}

export type SpiritualState = {
    isOpen: boolean
    baligh: boolean
    halanganIbadah: boolean
    thoharohBerwudhu: boolean
    posisiSholat: 'Berdiri' | 'Duduk' | 'Berbaring'
    diagnosisSpiritual: 'Bisa Melakukan Ibadah Standar' | 'Perlu Bimbingan' | 'Lainnya'
    diagnosisSpiritualLainnya: string
    kondisiEmosionalBerat: boolean
    hambatanThoharoh: boolean
    hambatanIbadah: boolean
    kebutuhanKonseling: boolean
    faseTerminal: boolean
    kondisiSekaratulMaut: boolean
}

export type AsesmenLanjutanState = {
    subAsesmenAktif: 'Kebidanan' | 'Neonatus' | 'Geriatri' | null
}

export type AsesmenAwalSectionId = (typeof ASESMEN_AWAL_SECTION_IDS)[number]
