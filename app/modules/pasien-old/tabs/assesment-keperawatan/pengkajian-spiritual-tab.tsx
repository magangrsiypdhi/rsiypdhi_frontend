import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, HeartHandshake } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { apiInternal } from '~/lib/axios'
import { cn } from '~/lib/utils'
import type { SpiritualState } from './types'

type PengkajianSpiritualSectionProps = {
    noRm: string
    medisId?: string
    registerGetter: (getter: () => SpiritualState) => void
}

type BannerCacheShape = {
    patient?: {
        pasienId?: string
    }
    visit?: {
        transactionNo?: string
    }
}

type PengkajianSpiritualApiResponse = {
    meta?: {
        pasienId?: string
        medisId?: string
    }
    baligh?: boolean
    halanganIbadah?: boolean
    thoharohBerwudhu?: boolean
    posisiSholat?: string
    diagnosaSpiritual?: string
    diagnosaSpiritualLainnya?: string
    tambahanSpiritual?: string[]
    raw?: {
        SHOLAT?: string
    }
}

const TAMBAHAN_OPTIONS = [
    ['kondisiEmosionalBerat', 'Kondisi Emosional dan Psikis berat'],
    ['hambatanThoharoh', 'Hambatan thoharoh'],
    ['hambatanIbadah', 'Hambatan Ibadah'],
    ['kebutuhanKonseling', 'Kebutuhan konseling spiritual'],
    ['faseTerminal', 'Fase terminal dalam waktu lama'],
    ['kondisiSekaratulMaut', 'Kondisi sekaratul maut'],
] as const

const POSISI_SHOLAT_OPTIONS = ['Berdiri', 'Duduk', 'Berbaring'] as const

function mapPosisiSholatFromApi(val?: string | null): SpiritualState['posisiSholat'] {
    const normalized = String(val ?? '')
        .trim()
        .toLowerCase()
    if (normalized === 'berdiri') return 'Berdiri'
    if (normalized === 'duduk') return 'Duduk'
    if (normalized === 'berbaring') return 'Berbaring'
    return 'Berbaring'
}

function mapDiagnosisFromApi(val?: string): SpiritualState['diagnosisSpiritual'] {
    const lower = (val ?? '').trim().toLowerCase()
    if (lower === 'bimbingan' || lower === 'perlu bimbingan') return 'Perlu Bimbingan'
    if (lower === 'lainnya') return 'Lainnya'
    return 'Bisa Melakukan Ibadah Standar'
}

function mapDiagnosisToApi(val: SpiritualState['diagnosisSpiritual']): string {
    if (val === 'Perlu Bimbingan') return 'bimbingan'
    if (val === 'Lainnya') return 'lainnya'
    return 'standar'
}

export function PengkajianSpiritualSection({
    noRm,
    medisId: medisIdProp,
    registerGetter,
}: PengkajianSpiritualSectionProps) {
    const queryClient = useQueryClient()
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

    const [spiritual, setSpiritual] = useState<SpiritualState>({
        isOpen: true,
        baligh: true,
        halanganIbadah: false,
        thoharohBerwudhu: true,
        posisiSholat: 'Berbaring',
        diagnosisSpiritual: 'Bisa Melakukan Ibadah Standar',
        diagnosisSpiritualLainnya: '',
        kondisiEmosionalBerat: false,
        hambatanThoharoh: false,
        hambatanIbadah: false,
        kebutuhanKonseling: false,
        faseTerminal: false,
        kondisiSekaratulMaut: false,
    })

    useEffect(() => {
        registerGetter(() => spiritual)
    }, [spiritual, registerGetter])

    const { data: apiData, isFetching } = useQuery({
        queryKey: ['pengkajian-spiritual', pasienId, medisId],
        enabled: Boolean(pasienId && medisId),
        staleTime: 0,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${pasienId}/pengkajian-spiritual`, {
                params: { medis_id: medisId },
                signal,
            })
            const root = res?.data ?? res
            return (root?.data ?? root) as PengkajianSpiritualApiResponse
        },
    })

    useEffect(() => {
        if (!apiData) return

        const posisiRaw =
            (apiData as { posisiSholat?: string; raw?: { SHOLAT?: string; sholat?: string } }).posisiSholat ??
            (apiData as { raw?: { SHOLAT?: string; sholat?: string } }).raw?.SHOLAT ??
            (apiData as { raw?: { SHOLAT?: string; sholat?: string } }).raw?.sholat

        const tambahanLower = (apiData.tambahanSpiritual ?? []).map((item) => item.trim().toLowerCase())
        const hasTambahan = (label: string) => tambahanLower.includes(label.toLowerCase())

        setSpiritual((prev) => ({
            ...prev,
            baligh: apiData.baligh ?? prev.baligh,
            halanganIbadah: Boolean(apiData.halanganIbadah),
            thoharohBerwudhu: apiData.thoharohBerwudhu ?? prev.thoharohBerwudhu,
            posisiSholat: mapPosisiSholatFromApi(posisiRaw),
            diagnosisSpiritual: mapDiagnosisFromApi(apiData.diagnosaSpiritual),
            diagnosisSpiritualLainnya: apiData.diagnosaSpiritualLainnya ?? '',
            kondisiEmosionalBerat: hasTambahan('Kondisi Emosional dan Psikis berat'),
            hambatanThoharoh: hasTambahan('Hambatan thoharoh'),
            hambatanIbadah: hasTambahan('Hambatan Ibadah'),
            kebutuhanKonseling: hasTambahan('Kebutuhan konseling spiritual'),
            faseTerminal: hasTambahan('Fase terminal dalam waktu lama'),
            kondisiSekaratulMaut: hasTambahan('Kondisi sekaratul maut'),
        }))
    }, [apiData])

    const saveMutation = useMutation({
        mutationFn: async () => {
            if (!pasienId || !medisId) return

            const tambahanSpiritual = TAMBAHAN_OPTIONS.filter(([key]) => spiritual[key]).map(([, label]) => label)

            await apiInternal.post(`/webservice/rawat-jalan/pasien/${pasienId}/pengkajian-spiritual`, {
                medisId,
                baligh: spiritual.baligh,
                halanganIbadah: spiritual.halanganIbadah,
                thoharohBerwudhu: spiritual.thoharohBerwudhu,
                posisiSholat: spiritual.posisiSholat.toLowerCase(),
                diagnosaSpiritual: mapDiagnosisToApi(spiritual.diagnosisSpiritual),
                diagnosaSpiritualLainnya: spiritual.diagnosisSpiritualLainnya,
                tambahanSpiritual,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pengkajian-spiritual', pasienId, medisId] })
        },
    })

    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="flex flex-row items-start justify-between gap-3 px-4 py-4 sm:items-center sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                    <HeartHandshake className="size-4 shrink-0 text-muted-foreground" />
                    <CardTitle className="text-sm font-medium sm:text-base">Pengkajian spiritual</CardTitle>
                    <span className="text-xs text-muted-foreground">
                        {isFetching
                            ? 'Memuat...'
                            : `Sholat: ${spiritual.posisiSholat} · ${spiritual.thoharohBerwudhu ? 'Berwudhu' : 'Tayamum'}`}
                    </span>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="shrink-0"
                    onClick={() => setSpiritual((prev) => ({ ...prev, isOpen: !prev.isOpen }))}
                    aria-label="Toggle Pengkajian Spiritual"
                >
                    {spiritual.isOpen ? (
                        <ChevronUp className="size-4 text-muted-foreground" />
                    ) : (
                        <ChevronDown className="size-4 text-muted-foreground" />
                    )}
                </Button>
            </CardHeader>

            {spiritual.isOpen && (
                <CardContent className="grid grid-cols-1 gap-4 px-4 pb-4 sm:px-5 sm:pb-5 lg:grid-cols-2 lg:gap-5">
                    <div className="space-y-4 border-b pb-4 lg:border-b-0 lg:pb-0">
                        <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                            <span className="text-sm font-medium text-foreground">Kemampuan ibadah</span>
                            <span className="text-xs text-muted-foreground">Asesmen kebutuhan spiritual</span>
                        </div>

                        <div className="space-y-2.5">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="spr-baligh"
                                    checked={spiritual.baligh}
                                    onCheckedChange={(v) => setSpiritual((prev) => ({ ...prev, baligh: v === true }))}
                                    className="cursor-pointer"
                                />
                                <Label htmlFor="spr-baligh" className="cursor-pointer text-sm font-normal">
                                    Baligh
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="spr-halangan"
                                    checked={spiritual.halanganIbadah}
                                    onCheckedChange={(v) =>
                                        setSpiritual((prev) => ({ ...prev, halanganIbadah: v === true }))
                                    }
                                    className="cursor-pointer"
                                />
                                <Label htmlFor="spr-halangan" className="cursor-pointer text-sm font-normal">
                                    Halangan Ibadah
                                </Label>
                            </div>

                            <div className="flex items-start gap-2">
                                <Checkbox
                                    id="spr-wudhu"
                                    checked={spiritual.thoharohBerwudhu}
                                    onCheckedChange={(v) =>
                                        setSpiritual((prev) => ({ ...prev, thoharohBerwudhu: v === true }))
                                    }
                                    className="mt-0.5 cursor-pointer"
                                />
                                <Label
                                    htmlFor="spr-wudhu"
                                    className="cursor-pointer text-sm font-normal leading-relaxed"
                                >
                                    Thoharoh dengan Berwudhu (Tidak dicentang = Tayamum)
                                </Label>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-sm font-medium">Posisi sholat</span>
                            <div className="flex flex-wrap gap-1.5">
                                {POSISI_SHOLAT_OPTIONS.map((posisi) => (
                                    <Button
                                        key={posisi}
                                        type="button"
                                        size="sm"
                                        variant={spiritual.posisiSholat === posisi ? 'default' : 'outline'}
                                        onClick={() => setSpiritual((prev) => ({ ...prev, posisiSholat: posisi }))}
                                        className="h-9 text-sm"
                                    >
                                        {posisi}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-sm font-medium">Diagnosis spiritual</span>
                            <div className="grid grid-cols-2 gap-2">
                                {(['Bisa Melakukan Ibadah Standar', 'Perlu Bimbingan', 'Lainnya'] as const).map(
                                    (diag, index) => (
                                        <div
                                            key={diag}
                                            className={cn(
                                                'flex min-w-0 items-center gap-2',
                                                diag === 'Lainnya' &&
                                                    spiritual.diagnosisSpiritual === 'Lainnya' &&
                                                    'col-span-2',
                                            )}
                                        >
                                            <Checkbox
                                                id={`spr-diagnosis-${index}`}
                                                checked={spiritual.diagnosisSpiritual === diag}
                                                onCheckedChange={(checked) =>
                                                    checked === true &&
                                                    setSpiritual((prev) => ({
                                                        ...prev,
                                                        diagnosisSpiritual: diag,
                                                    }))
                                                }
                                            />
                                            <Label htmlFor={`spr-diagnosis-${index}`} className="text-sm font-normal">
                                                {diag}
                                            </Label>
                                            {diag === 'Lainnya' && spiritual.diagnosisSpiritual === 'Lainnya' && (
                                                <Input
                                                    value={spiritual.diagnosisSpiritualLainnya}
                                                    onChange={(event) =>
                                                        setSpiritual((prev) => ({
                                                            ...prev,
                                                            diagnosisSpiritualLainnya: event.target.value,
                                                        }))
                                                    }
                                                    placeholder="Jelaskan diagnosis lainnya"
                                                    aria-label="Diagnosis spiritual lainnya"
                                                    className="h-9 min-w-0 flex-1 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-teal-700"
                                                />
                                            )}
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 border-t pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">Asesmen tambahan</span>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={!medisId || saveMutation.isPending}
                                onClick={() => saveMutation.mutate()}
                                className="h-8 px-3 text-xs"
                            >
                                {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Spiritual'}
                            </Button>
                        </div>

                        <div className="space-y-2.5 pt-0.5">
                            {TAMBAHAN_OPTIONS.map(([key, label]) => (
                                <div key={key} className="flex items-center gap-2">
                                    <Checkbox
                                        id={`spr-tambahan-${key}`}
                                        checked={spiritual[key]}
                                        onCheckedChange={(v) =>
                                            setSpiritual((prev) => ({ ...prev, [key]: v === true }))
                                        }
                                        className="cursor-pointer"
                                    />
                                    <Label
                                        htmlFor={`spr-tambahan-${key}`}
                                        className="cursor-pointer text-sm font-normal"
                                    >
                                        {label}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            )}
        </Card>
    )
}
