import { useQuery, useQueryClient } from '@tanstack/react-query'
import { memo, useMemo } from 'react'
import { useParams, useSearchParams } from 'react-router'

import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar'
import { Badge } from '~/components/ui/badge'
import { ButtonGroup, ButtonGroupText } from '~/components/ui/button-group'
import { Card, CardContent } from '~/components/ui/card'
import { Field, FieldContent, FieldGroup, FieldLabel } from '~/components/ui/field'
import { apiInternal } from '~/lib/axios'

type BannerResponse = {
    patient: {
        pasienId: string
        name: string
        rmNumber: string
        address: string
        avatarUrl: string
        religion: string
        weightKg: number
        heightCm: number
        insurance: string
        cardNo: string
        birthDate: string
        age: string
        gender: string
        allergies: string[]
    }
    visit: {
        unit: string
        noSep: string
        date: string
        doctor: string
    }
}

const SummaryField = memo(function SummaryField({ label, value }: { label: string; value: string }) {
    return (
        <Field orientation="horizontal" className="justify-between gap-3 whitespace-nowrap">
            <FieldLabel className="flex-none! text-xs font-normal text-muted-foreground">{label}</FieldLabel>
            <FieldContent className="flex-none text-xs font-medium">{value}</FieldContent>
        </Field>
    )
})

export const PatientBanner = memo(function PatientBanner() {
    const params = useParams<{ rmId?: string; pasienId?: string }>()
    const [searchParams] = useSearchParams()
    const targetId = params.rmId ?? params.pasienId
    const medisId = searchParams.get('medisId') ?? searchParams.get('medis_id') ?? undefined
    const queryClient = useQueryClient()

    const placeholderData = useMemo<BannerResponse | undefined>(() => {
        if (!targetId) return undefined

        const cachedLists = queryClient.getQueriesData<{ data?: Array<Record<string, any>> }>({
            queryKey: ['pasien-list'],
        })

        for (const [, listResponse] of cachedLists) {
            const found = listResponse?.data?.find(
                (item) => String(item.noRm) === targetId || String(item.pasienId) === targetId,
            )
            if (found) {
                const alergiText = found.catatanKlinis?.teks?.replace(/^Alergi:\s*/i, '')
                return {
                    patient: {
                        pasienId: String(found.pasienId ?? targetId),
                        name: String(found.nama ?? 'Memuat...'),
                        rmNumber: String(found.noRm ?? targetId),
                        avatarUrl: '',
                        religion: '...',
                        weightKg: 0,
                        address: '...',
                        heightCm: 0,
                        insurance: String(found.penjamin ?? 'UMUM'),
                        cardNo: '',
                        birthDate: '...',
                        age: String(found.umur ?? '0 th'),
                        gender: '...',
                        allergies: alergiText ? [alergiText] : [],
                    },
                    visit: {
                        unit: 'Poli Anak',
                        noSep: '-',
                        date: '1 Des 2026',
                        doctor: 'dr. Andi Wijaya, Sp.PD',
                    },
                }
            }
        }
        return undefined
    }, [queryClient, targetId])

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ['banner-pasien', targetId, medisId],
        enabled: Boolean(targetId),
        placeholderData,
        staleTime: 5 * 60_000,
        gcTime: 15 * 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${targetId}/banner`, {
                params: medisId ? { medis_id: medisId } : undefined,
                signal,
            })
            const payload = res?.data?.data ?? res?.data ?? res
            return payload as BannerResponse
        },
    })

    if (!targetId) {
        return (
            <Card className="gap-0 border-destructive/40 bg-destructive/5 py-3 shadow-none">
                <CardContent className="px-3 text-xs text-destructive">
                    Parameter ID pasien tidak ditemukan pada URL route.
                </CardContent>
            </Card>
        )
    }

    if (isLoading && !data) {
        return <div className="h-22 animate-pulse rounded-xl border bg-muted/40" />
    }

    if ((isError && !data) || !data?.patient) {
        return (
            <Card className="gap-0 border-destructive/40 bg-destructive/5 py-3 shadow-none">
                <CardContent className="px-3 text-xs text-destructive">
                    Gagal memuat data identitas pasien
                    {error instanceof Error ? `: ${error.message}` : '.'}
                </CardContent>
            </Card>
        )
    }

    const { patient, visit } = data

    const initials = patient.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()

    return (
        <Card className="gap-0 py-2 shadow-none">
            <CardContent className="flex flex-col justify-between gap-3 px-3 text-xs lg:flex-row lg:items-center">
                {/* Avatar + BB/TB */}
                <div className="flex shrink-0 flex-col items-center gap-1">
                    <div className="relative">
                        <Avatar className="size-12">
                            <AvatarImage src={patient.avatarUrl} alt={patient.name} />
                            <AvatarFallback className="text-xs">{initials || 'PS'}</AvatarFallback>
                        </Avatar>
                        <Badge className="absolute -bottom-1.5 left-1/2 h-4 -translate-x-1/2 px-1.5 text-[10px] text-white">
                            {patient.religion}
                        </Badge>
                    </div>
                    <ButtonGroup className="mt-1">
                        <ButtonGroupText className="h-5 px-1.5 text-[10px]">{patient.weightKg}kg</ButtonGroupText>
                        <ButtonGroupText className="h-5 px-1.5 text-[10px]">{patient.heightCm}cm</ButtonGroupText>
                    </ButtonGroup>
                </div>

                {/* Identitas */}
                <div className="flex min-w-0 flex-[1.5] flex-col gap-1.5 xl:max-w-180">
                    {/* Baris 1: Nama, RM, Alergi */}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-foreground capitalize">{patient.name} </span>
                        <span className="font-mono font-normal text-muted-foreground">({patient.rmNumber})</span>

                        <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">
                            Alergi:{' '}
                            {patient.allergies.length > 0 ? patient.allergies.join(', ') : 'Tidak ada data alergi'}
                        </Badge>
                    </div>

                    {/* Baris 2: Demografi */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">{patient.gender}</span>
                        <span>•</span>
                        <span>
                            {patient.birthDate} ({patient.age})
                        </span>
                    </div>

                    {/* Baris 3: Alamat */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-semibold text-foreground capitalize">{patient.address}</span>
                    </div>
                </div>

                {/* Penjamin & SEP */}
                <div className="flex shrink-0 flex-col gap-1.5">
                    <span className="font-mono font-medium text-foreground">
                        {patient.insurance} {patient.cardNo}
                    </span>
                    <span className="font-mono font-medium text-foreground">SEP: {visit.noSep}</span>
                    
                </div>

                {/* Ringkasan transaksi */}
                <div className="shrink-0 rounded-md border bg-background/60 px-2.5 py-1.5 lg:w-60">
                    <FieldGroup className="gap-0.5">
                        <SummaryField label="Tanggal" value={visit.date} />
                        <SummaryField label="Dokter" value={visit.doctor} />
                        <SummaryField label="Poli" value={visit.unit} />
                    </FieldGroup>
                </div>
            </CardContent>
        </Card>
    )
})