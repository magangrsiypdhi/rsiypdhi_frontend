import type { AnamnesaData, AnamnesaFormValues } from './types'

export const initialValues: AnamnesaFormValues = {
    subjektif: {
        keluhanUtama: '',
        rps: '',
        rpd: '',
        rpk: '',
        alergi: '',
        informasiLain: '',
    },
    objektif: {
        kepala: '',
        leher: '',
        thorax: '',
        cor: '',
        pulmo: '',
        abdomen: '',
        ekstremitas: '',
        statusLokalis: '',
        statusMental: '',
        pemeriksaanLain: '',
    },
}

export function mapAnamnesa(data: AnamnesaData): AnamnesaFormValues {
    return {
        subjektif: {
            keluhanUtama: data.keluhan_utama ?? '',
            rps: data.rps ?? '',
            rpd: data.rpd ?? '',
            rpk: data.rpk ?? '',
            alergi: '',
            informasiLain: data.informasi_lain ?? '',
        },
        objektif: {
            kepala: data.kepala ?? '',
            leher: data.leher ?? '',
            thorax: data.thorax ?? '',
            cor: data.cor ?? '',
            pulmo: data.pulmo ?? '',
            abdomen: data.abdomen ?? '',
            ekstremitas: data.ekstremitas ?? '',
            statusLokalis: data.status_lokalis ?? '',
            statusMental: data.status_mental ?? '',
            pemeriksaanLain: data.pemeriksaan_lain ?? '',
        },
    }
}
