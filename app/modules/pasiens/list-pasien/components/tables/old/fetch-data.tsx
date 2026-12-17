import { apiInternal } from '~/lib/axios'
import type { Pasien } from './columns'

export type FetchPasienParams = {
    periksa?: string
    search?: string
    page?: number
    perPage?: number
    poliId?: string
    drId?: string
    tanggal?: string
}

export type FetchPasienResponse = {
    data: Pasien[]
    counts: {
        belum: number
        sudah: number
        mutasi: number
        semua: number
    }
    meta: {
        current_page: number
        last_page: number
        per_page: number
        total: number
    }
}

export async function fetchData(params: FetchPasienParams, signal?: AbortSignal): Promise<FetchPasienResponse> {
    const query = new URLSearchParams()
    query.set('status_periksa', params.periksa ?? 'belum')
    query.set('page', String(params.page ?? 1))
    query.set('per_page', String(params.perPage ?? 300))

    if (params.search?.trim()) query.set('search', params.search.trim())
    if (params.poliId && params.poliId !== 'undefined' && params.poliId !== 'null') {
        query.set('poli_id', params.poliId)
    }
    if (params.drId && params.drId !== 'undefined' && params.drId !== 'null') {
        query.set('dr_id', params.drId)
    }
    if (params.tanggal && params.tanggal !== 'undefined' && params.tanggal !== 'null') {
        query.set('tanggal', params.tanggal)
    }

    const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/list?${query.toString()}`, {
        signal,
    })

    // Tangani baik axios raw response (res.data) maupun unwrapped response (res)
    const payload = res && typeof res === 'object' && 'counts' in res ? res : res?.data

    if (!payload || typeof payload !== 'object' || !('counts' in payload)) {
        throw new Error('Format response server tidak valid')
    }

    return {
        data: Array.isArray(payload.data) ? payload.data : [],
        counts: {
            belum: Number(payload.counts?.belum ?? 0),
            sudah: Number(payload.counts?.sudah ?? 0),
            mutasi: Number(payload.counts?.mutasi ?? 0),
            semua: Number(payload.counts?.semua ?? 0),
        },
        meta: {
            current_page: Number(payload.meta?.current_page ?? 1),
            last_page: Number(payload.meta?.last_page ?? 1),
            per_page: Number(payload.meta?.per_page ?? 300),
            total: Number(payload.meta?.total ?? 0),
        },
    }
}
