import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useState } from 'react'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '~/components/ui/combobox'
import DatePicker from '~/components/ui/date-picker'
import { api, type ApiSuccessResponse } from '~/lib/axios'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'

type DokterListItem = {
    dr_id?: string
    name?: string
    poli_id?: string | null
    // getPasienListDokter selects B.DR_ID / B.NAME / B.POLI_ID without aliases,
    // so the API may return uppercase keys depending on the SQL Server column case.
    DR_ID?: string
    NAME?: string
    POLI_ID?: string | null
}

type DokterOption = {
    dokterId: string
    label: string
    poliId: string | null
}

export function PerawatFilter() {
    const [tanggal, setTanggal] = useState(() => format(new Date(), 'yyyy-MM-dd'))
    const [dokterId, setDokterId] = useState<string | null>(null)
    const { setSearchParams } = useReduceQueryParams()

    const { data: dokterList, isLoading } = useQuery({
        queryKey: ['pasien-list-dokter', tanggal],
        queryFn: async () => {
            const response = (await api.get('/api/rawat_jalan/pasien/list_dokter', {
                params: { tanggal },
            })) as ApiSuccessResponse<DokterListItem[]>

            return (response.data ?? []).map((dokter) => ({
                dr_id: dokter.DR_ID ?? dokter.dr_id ?? '',
                name: dokter.NAME ?? dokter.name ?? '',
                poli_id: dokter.POLI_ID ?? dokter.poli_id ?? null,
            }))
        },
        enabled: Boolean(tanggal),
        staleTime: 30 * 1000,
        placeholderData: keepPreviousData,
    })

    const options: DokterOption[] = (dokterList ?? []).map((dokter) => ({
        dokterId: dokter.dr_id,
        label: dokter.name,
        poliId: dokter.poli_id,
    }))

    function handleTanggalChange(date: string) {
        setTanggal(date)
        setDokterId(null)

        setSearchParams((old) => {
            const next = new URLSearchParams(old)
            next.set('tanggal', date)
            next.delete('dokter_id')
            next.delete('poli_id')
            return next
        })
    }

    function handleDokterChange(value: string | null) {
        setDokterId(value)
        const selectedDokter = options.find((item) => item.dokterId === value) ?? null

        setSearchParams((old) => {
            const next = new URLSearchParams(old)

            if (selectedDokter) {
                next.set('dokter_id', selectedDokter.dokterId)
                if (selectedDokter.poliId) next.set('poli_id', selectedDokter.poliId)
                else next.delete('poli_id')
            } else {
                next.delete('dokter_id')
                next.delete('poli_id')
            }

            return next
        })
    }

    return (
        <div className="flex flex-col gap-3 rounded-lg border p-2">
            <div className="flex flex-col gap-0.5">
                <p className="text-sm font-semibold text-foreground">Anda login sebagai Perawat</p>
                <p className="text-xs text-muted-foreground">Mohon pilih tanggal dan dokter untuk menampilkan daftar pasien.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <DatePicker value={tanggal} onChange={handleTanggalChange} className="w-40" />

                <Combobox items={options} value={dokterId} onValueChange={handleDokterChange}>
                    <ComboboxInput placeholder={isLoading ? 'Memuat dokter...' : 'Pilih dokter'} disabled={isLoading} className="h-8 w-64 text-xs" />
                    <ComboboxContent>
                        <ComboboxList>
                            {(item: DokterOption) => (
                                <ComboboxItem key={item.dokterId} value={item.dokterId}>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-medium">{item.label}</span>
                                        <span className="text-[10px] text-muted-foreground">Poli: {item.poliId ?? '-'}</span>
                                    </div>
                                </ComboboxItem>
                            )}
                        </ComboboxList>
                        <ComboboxEmpty>Tidak ada dokter.</ComboboxEmpty>
                    </ComboboxContent>
                </Combobox>
            </div>
        </div>
    )
}
