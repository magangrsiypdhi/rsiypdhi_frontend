// export type VisitType = 'RI' | 'RJ' | 'UGD'

// export type Visit = {
//     id: string
//     visitedAt: string
//     unit: string
//     doctor: string
//     number: string
//     type: VisitType
//     isMyDoctor?: boolean
// }

export type VisitType = 'RI' | 'RJ' | 'UGD'

export interface Visit {
    id: string
    visitedAt: string
    unit: string
    doctor: string
    number: string
    type: VisitType
    isMyDoctor?: boolean
}

export interface VisitDetail {
    kunjunganData: {
        noKunjungan: string
        tanggal: string
        unit: string
        dokter: string
        soap: {
            s: string
            o: string
            a: string
            p: string
        }
        catatanTambahan: {
            anjuranRehabilitasi: string
            evaluasi: string
            suspekPak: string
            frekuensiSiklus: string
            tindakanRehabilitasi: string
        }
    }
    tindakanMedisData: Array<{
        id: string
        nama: string
        petugas: string
        keterangan: string
        waktu: string
    }>
    eResepData: Array<{
        id: string
        resep: string
        signa: string
    }>
    catatanPentingData: string
    diagnosisData: Array<{
        urutan: number
        kode: string
        nama: string
        tipe: string
    }>
    prosedurData: {
        nama: string
        kode: string
    }
    sepData: {
        nomor: string
        tarifRs: string
        tarifInaCbg: string
    }
}