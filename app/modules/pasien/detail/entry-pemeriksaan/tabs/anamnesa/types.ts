export type AnamnesaFormValues = {
    subjektif: {
        keluhanUtama: string
        rps: string
        rpd: string
        rpk: string
        alergi: string
        informasiLain: string
    }
    objektif: {
        kepala: string
        leher: string
        thorax: string
        cor: string
        pulmo: string
        abdomen: string
        ekstremitas: string
        statusLokalis: string
        statusMental: string
        pemeriksaanLain: string
    }
}

export type AnamnesaData = {
    source: string
    trx_id: string
    keluhan_utama: string
    rps: string
    rpd: string
    rpk: string
    informasi_lain: string
    kepala: string
    leher: string
    thorax: string
    cor: string
    pulmo: string
    abdomen: string
    ekstremitas: string
    status_lokalis: string
    pemeriksaan_lain: string
    status_mental: string
}

export type AnamnesaResponseData = {
    anamnesa_data: AnamnesaData
}

export type GetAnamnesaResponse = {
    ok: boolean
    status_code: number
    message: string
    data: AnamnesaResponseData
    meta: Record<string, never>
}
