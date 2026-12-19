import { useQuery } from '@tanstack/react-query'
import { Activity, Baby, HeartPulse, Stethoscope, UserCheck } from 'lucide-react'
import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Label } from '~/components/ui/label'
import { Textarea } from '~/components/ui/textarea'
import { apiInternal } from '~/lib/axios'
import { cn } from '~/lib/utils'
import type { AsesmenLanjutanState, RisikoJatuhState } from './types'

type AsesmenLanjutanSectionProps = {
    noRm: string
    medisId?: string
    risikoJatuh: RisikoJatuhState
    setRisikoJatuh: Dispatch<SetStateAction<RisikoJatuhState>>
    registerGetter: (getter: () => AsesmenLanjutanState) => void
}

type BannerCacheShape = {
    patient?: {
        pasienId?: string
    }
    visit?: {
        transactionNo?: string
    }
}

type AsesmenLanjutanApiResponse = {
    meta?: {
        pasienId?: string
        medisId?: string
    }
    isSaved?: boolean
    jenisResikoJatuh?: string
    nilaiResikoJatuh?: string
    ketResikoJatuh?: string
    tindakanResikoJatuh?: string
}

const TEKS_RISIKO_RENDAH = [
    'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi.',
    'Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan.',
].join('\n')

const TEKS_RISIKO_TINGGI = [
    'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi.',
    'Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan.',
    'Dan memasangkan tanda resiko jatuh (kalung kuning) serta menjelaskan bahwa kalung tersebut harus selalu dipakai hingga selesai administrasi rawat jalan',
].join('\n')

function buildAutoLangkahPencegahan(risikoJatuh: RisikoJatuhState): string {
    const scoreRaw = String(risikoJatuh.humptyDumptyScore ?? '').trim()
    if (scoreRaw !== '') {
        const score = Number(scoreRaw)
        if (!Number.isNaN(score)) {
            return score >= 12 ? TEKS_RISIKO_TINGGI : TEKS_RISIKO_RENDAH
        }
    }

    const checkedCount =
        (risikoJatuh.pegangPenopang ? 1 : 0) + (risikoJatuh.berjalanTidakSeimbang ? 1 : 0)

    if (checkedCount === 2) return TEKS_RISIKO_TINGGI
    if (checkedCount === 1) return TEKS_RISIKO_RENDAH
    return ''
}

export function AsesmenLanjutanSection({
    noRm,
    medisId: medisIdProp,
    risikoJatuh,
    setRisikoJatuh,
    registerGetter,
}: AsesmenLanjutanSectionProps) {
    const params = useParams<{ rmId?: string; pasienId?: string }>()
    const [searchParams] = useSearchParams()

    const targetId = noRm || params.rmId || params.pasienId || ''
    const medisIdParam = searchParams.get('medisId') ?? searchParams.get('medis_id') ?? undefined

    const { data: rawBannerCache } = useQuery<BannerCacheShape | { data?: BannerCacheShape }>({
        queryKey: ['banner-pasien', targetId],
        enabled: Boolean(targetId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${targetId}/banner`, {
                params: medisIdParam ? { medis_id: medisIdParam } : undefined,
                signal,
            })
            return (res?.data?.data ?? res?.data ?? res) as BannerCacheShape
        },
    })

    const bannerCache: BannerCacheShape | undefined =
        rawBannerCache && 'data' in rawBannerCache && rawBannerCache.data
            ? rawBannerCache.data
            : (rawBannerCache as BannerCacheShape | undefined)

    const pasienId = bannerCache?.patient?.pasienId || targetId
    const medisId = medisIdProp || medisIdParam || bannerCache?.visit?.transactionNo || undefined

    const [asesmenLanjutan, setAsesmenLanjutan] = useState<AsesmenLanjutanState>({
        subAsesmenAktif: null,
    })

    useEffect(() => {
        registerGetter(() => asesmenLanjutan)
    }, [asesmenLanjutan, registerGetter])

    const { data: apiData, isFetching } = useQuery({
        queryKey: ['asesmen-lanjutan', pasienId, medisId],
        enabled: Boolean(pasienId && medisId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${pasienId}/asesmen-lanjutan`, {
                params: { medis_id: medisId },
                signal,
            })
            return (res?.data?.data ?? res?.data ?? res) as AsesmenLanjutanApiResponse
        },
    })

    useEffect(() => {
        if (!apiData) return
        if (apiData.tindakanResikoJatuh !== undefined) {
            setRisikoJatuh((prev) => ({
                ...prev,
                langkahPencegahan: apiData.tindakanResikoJatuh ?? '',
            }))
        }
    }, [apiData, setRisikoJatuh])

    useEffect(() => {
        const autoText = buildAutoLangkahPencegahan(risikoJatuh)
        if (autoText !== '' && risikoJatuh.langkahPencegahan !== autoText) {
            setRisikoJatuh((prev) => ({
                ...prev,
                langkahPencegahan: autoText,
            }))
        }
    }, [risikoJatuh.pegangPenopang, risikoJatuh.berjalanTidakSeimbang, risikoJatuh.humptyDumptyScore, setRisikoJatuh])

    const isSubAsesmenEnabled = apiData?.isSaved === true

    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardContent className="space-y-5 p-4 sm:p-5">
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-medium text-foreground">Formulir sub-asesmen spesialis</h3>
                        {!isSubAsesmenEnabled && (
                            <span className="text-xs text-muted-foreground">
                                {isFetching ? 'Memuat status...' : 'Simpan asesmen terlebih dahulu untuk mengaktifkan'}
                            </span>
                        )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        {(
                            [
                                ['Kebidanan', Stethoscope],
                                ['Neonatus', Baby],
                                ['Geriatri', UserCheck],
                                ['UGD', Activity],
                                ['Primary Survey', HeartPulse],
                            ] as const
                        ).map(([label, Icon]) => {
                            const active = asesmenLanjutan.subAsesmenAktif === label
                            return (
                                <Button
                                    key={label}
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={!isSubAsesmenEnabled}
                                    onClick={() =>
                                        setAsesmenLanjutan((prev) => ({
                                            ...prev,
                                            subAsesmenAktif:
                                                prev.subAsesmenAktif === label
                                                    ? null
                                                    : (label as AsesmenLanjutanState['subAsesmenAktif']),
                                        }))
                                    }
                                    className={cn(
                                        'h-9 justify-center gap-2 px-2.5 text-sm font-normal',
                                        active && 'border-teal-700 bg-teal-50 text-teal-900',
                                    )}
                                >
                                    <Icon
                                        className={cn(
                                            'size-4 shrink-0',
                                            active ? 'text-teal-800' : 'text-muted-foreground',
                                        )}
                                    />
                                    <span className="truncate">{label}</span>
                                </Button>
                            )
                        })}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Label htmlFor="langkah-pencegahan" className="text-sm font-medium">
                            Langkah pencegahan risiko jatuh
                        </Label>
                        <span className="text-xs text-muted-foreground">
                            Terisi otomatis saat risiko dipilih
                        </span>
                    </div>
                    <Textarea
                        id="langkah-pencegahan"
                        value={risikoJatuh.langkahPencegahan}
                        onChange={(e) => setRisikoJatuh((prev) => ({ ...prev, langkahPencegahan: e.target.value }))}
                        placeholder="Terisi saat risiko jatuh dipilih, atau tulis langkah pencegahan"
                        className="min-h-24 resize-y text-sm placeholder:text-muted-foreground/60"
                    />
                </div>
            </CardContent>
        </Card>
    )
}