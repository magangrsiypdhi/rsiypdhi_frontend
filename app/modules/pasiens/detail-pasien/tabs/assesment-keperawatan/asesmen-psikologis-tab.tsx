import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { apiInternal } from '~/lib/axios'
import type { PsikososialState } from './types'

type AsesmenPsikologisSectionProps = {
    noRm: string
    medisId?: string
    registerGetter: (
        getter: () => {
            psikososial: PsikososialState
            riwayatPengobatan: boolean
            obatDipakai: string
        },
    ) => void
}

type BannerCacheShape = {
    patient?: {
        pasienId?: string
    }
    visit?: {
        transactionNo?: string
    }
}

type AsesmenPsikososialApiResponse = {
    meta?: {
        pasienId?: string
        medisId?: string
    }
    assPsikologis?: string
    masalahPerilaku?: boolean
    masalahPerilakuKeterangan?: string
    gangguanJiwa?: boolean
    keluargaGangguanJiwa?: boolean
    hubDenganKeluarga?: string
    tempatTinggal?: string
    tempatTinggalKeterangan?: string
    statusEkonomi?: string
    bimbinganSpiritual?: boolean
    bimbinganIbadah?: boolean
    nilaiKeyakinan?: boolean
    nilaiKeyakinanKeterangan?: string
    riwayatPengobatan?: boolean
    obatDipakai?: string
}

const EMOSI_OPTIONS = [
    'Tenang',
    'Cemas',
    'Takut',
    'Marah',
    'Sedih',
    'Kecenderungan Bunuh Diri',
] as const

const TEMPAT_TINGGAL_OPTIONS = ['Sendiri', 'Keluarga', 'Lainnya'] as const
const EKONOMI_OPTIONS = ['Baik', 'Cukup', 'Kurang'] as const

function mapEmosiFromApi(val?: string): PsikososialState['emosi'] {
    const lower = (val ?? '').trim().toLowerCase()
    const found = EMOSI_OPTIONS.find((item) => item.toLowerCase() === lower)
    return found ?? 'Tenang'
}

function mapTempatTinggalFromApi(val?: string): PsikososialState['tempatTinggal'] {
    const lower = (val ?? '').trim().toLowerCase()
    if (lower === 'sendiri' || lower.startsWith('tinggal di rumah sendiri')) return 'Sendiri'
    if (lower.startsWith('lainnya')) return 'Lainnya'
    return 'Keluarga'
}

function mapEkonomiFromApi(val?: string): PsikososialState['statusEkonomi'] {
    const lower = (val ?? '').trim().toLowerCase()
    const found = EKONOMI_OPTIONS.find((item) => item.toLowerCase() === lower)
    return found ?? 'Baik'
}

export function AsesmenPsikologisSection({
    noRm,
    medisId: medisIdProp,
    registerGetter,
}: AsesmenPsikologisSectionProps) {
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

    const [psikososial, setPsikososial] = useState<PsikososialState>({
        isOpen: true,
        emosi: 'Tenang',
        masalahPerilaku: false,
        masalahPerilakuKeterangan: '',
        hubunganKeluargaBaik: true,
        tempatTinggal: 'Keluarga',
        tempatTinggalKeterangan: '',
        bimbinganSpiritual: true,
        bimbinganIbadah: true,
        nilaiKebudayaanKhusus: false,
        nilaiKebudayaanKhususKeterangan: '',
        statusEkonomi: 'Baik',
        riwayatGangguanJiwa: false,
        riwayatGangguanJiwaKeterangan: '',
        riwayatKeluargaGangguanJiwa: false,
    })

    const [riwayatPengobatan, setRiwayatPengobatan] = useState(false)
    const [obatDipakai, setObatDipakai] = useState('')

    useEffect(() => {
        registerGetter(() => ({
            psikososial,
            riwayatPengobatan,
            obatDipakai,
        }))
    }, [psikososial, riwayatPengobatan, obatDipakai, registerGetter])

    const { data: apiData, isFetching } = useQuery({
        queryKey: ['asesmen-psikososial', pasienId, medisId],
        enabled: Boolean(pasienId && medisId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${pasienId}/asesmen-psikososial`, {
                params: { medis_id: medisId },
                signal,
            })
            return (res?.data?.data ?? res?.data ?? res) as AsesmenPsikososialApiResponse
        },
    })

    useEffect(() => {
        if (!apiData) return
        setPsikososial((prev) => ({
            ...prev,
            emosi: mapEmosiFromApi(apiData.assPsikologis),
            masalahPerilaku: Boolean(apiData.masalahPerilaku),
            masalahPerilakuKeterangan: apiData.masalahPerilakuKeterangan ?? '',
            hubunganKeluargaBaik: (apiData.hubDenganKeluarga ?? 'baik').trim().toLowerCase() !== 'tidak baik',
            tempatTinggal: mapTempatTinggalFromApi(apiData.tempatTinggal),
            tempatTinggalKeterangan: apiData.tempatTinggalKeterangan ?? '',
            bimbinganSpiritual: apiData.bimbinganSpiritual ?? prev.bimbinganSpiritual,
            bimbinganIbadah: apiData.bimbinganIbadah ?? prev.bimbinganIbadah,
            nilaiKebudayaanKhusus: Boolean(apiData.nilaiKeyakinan),
            nilaiKebudayaanKhususKeterangan: apiData.nilaiKeyakinanKeterangan ?? '',
            statusEkonomi: mapEkonomiFromApi(apiData.statusEkonomi),
            riwayatGangguanJiwa: Boolean(apiData.gangguanJiwa),
            riwayatKeluargaGangguanJiwa: Boolean(apiData.keluargaGangguanJiwa),
        }))
        setRiwayatPengobatan(Boolean(apiData.riwayatPengobatan))
        setObatDipakai(apiData.obatDipakai ?? '')
    }, [apiData])

    const saveMutation = useMutation({
        mutationFn: async () => {
            if (!pasienId || !medisId) return
            await apiInternal.post(`/webservice/rawat-jalan/pasien/${pasienId}/asesmen-psikososial`, {
                medisId,
                assPsikologis: psikososial.emosi.toLowerCase(),
                masalahPerilaku: psikososial.masalahPerilaku,
                masalahPerilakuKeterangan: psikososial.masalahPerilakuKeterangan,
                gangguanJiwa: psikososial.riwayatGangguanJiwa,
                keluargaGangguanJiwa: psikososial.riwayatKeluargaGangguanJiwa,
                hubDenganKeluarga: psikososial.hubunganKeluargaBaik ? 'baik' : 'tidak baik',
                tempatTinggal: psikososial.tempatTinggal.toLowerCase(),
                tempatTinggalKeterangan: psikososial.tempatTinggalKeterangan,
                statusEkonomi: psikososial.statusEkonomi.toLowerCase(),
                bimbinganSpiritual: psikososial.bimbinganSpiritual,
                bimbinganIbadah: psikososial.bimbinganIbadah,
                nilaiKeyakinan: psikososial.nilaiKebudayaanKhusus,
                nilaiKeyakinanKeterangan: psikososial.nilaiKebudayaanKhususKeterangan,
                riwayatPengobatan,
                obatDipakai,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asesmen-psikososial', pasienId, medisId] })
        },
    })

    return (
        <Card className="gap-0 py-0 shadow-none">
            {psikososial.isOpen && (
                <CardContent className="grid grid-cols-1 gap-5 p-4 sm:p-5 lg:grid-cols-2">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-foreground">Asesmen psikologis</h3>
                            <span className="text-xs text-muted-foreground">
                                {isFetching
                                    ? 'Memuat...'
                                    : `Emosi: ${psikososial.emosi} · Ekonomi: ${psikososial.statusEkonomi}`}
                            </span>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-sm font-medium">Status emosional saat ini</span>
                            <div className="flex flex-wrap gap-1.5">
                                {EMOSI_OPTIONS.map((emosi) => (
                                    <Button
                                        key={emosi}
                                        type="button"
                                        size="sm"
                                        variant={psikososial.emosi === emosi ? 'default' : 'outline'}
                                        onClick={() => setPsikososial((prev) => ({ ...prev, emosi }))}
                                        className="h-9 text-sm"
                                    >
                                        {emosi}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 pt-0.5 sm:flex-row sm:flex-wrap sm:items-center">
                            <div className="flex min-w-0 items-center gap-2">
                                <Checkbox
                                    id="psiko-perilaku"
                                    checked={psikososial.masalahPerilaku}
                                    onCheckedChange={(v) =>
                                        setPsikososial((prev) => ({
                                            ...prev,
                                            masalahPerilaku: v === true,
                                        }))
                                    }
                                    className="cursor-pointer"
                                />
                                <Label htmlFor="psiko-perilaku" className="cursor-pointer text-sm font-normal">
                                    Masalah perilaku
                                </Label>
                            </div>
                            {psikososial.masalahPerilaku && (
                                <Input
                                    aria-label="Keterangan masalah perilaku"
                                    value={psikososial.masalahPerilakuKeterangan}
                                    onChange={(e) =>
                                        setPsikososial((prev) => ({
                                            ...prev,
                                            masalahPerilakuKeterangan: e.target.value,
                                        }))
                                    }
                                    placeholder="Jelaskan masalah perilaku"
                                    className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:w-56"
                                />
                            )}
                        </div>

                        <Separator className="my-1" />

                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-foreground">Status psikososial dan ekonomi</h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="sosial-keluarga-baik"
                                checked={psikososial.hubunganKeluargaBaik}
                                onCheckedChange={(v) =>
                                    setPsikososial((prev) => ({ ...prev, hubunganKeluargaBaik: v === true }))
                                }
                                className="cursor-pointer"
                            />
                            <Label htmlFor="sosial-keluarga-baik" className="cursor-pointer text-sm font-normal">
                                Hubungan pasien dengan keluarga baik
                            </Label>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-foreground">Tempat Tinggal</h3>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                            <div className="flex flex-wrap gap-1.5">
                                {TEMPAT_TINGGAL_OPTIONS.map((tempat) => (
                                    <Button
                                        key={tempat}
                                        type="button"
                                        size="sm"
                                        variant={psikososial.tempatTinggal === tempat ? 'default' : 'outline'}
                                        onClick={() => setPsikososial((prev) => ({ ...prev, tempatTinggal: tempat }))}
                                        className="h-9 text-sm"
                                    >
                                        {tempat}
                                    </Button>
                                ))}
                            </div>
                            {psikososial.tempatTinggal === 'Lainnya' && (
                                <Input
                                    value={psikososial.tempatTinggalKeterangan}
                                    onChange={(e) =>
                                        setPsikososial((prev) => ({
                                            ...prev,
                                            tempatTinggalKeterangan: e.target.value,
                                        }))
                                    }
                                    placeholder="Jelaskan tempat tinggal"
                                    aria-label="Keterangan tempat tinggal lainnya"
                                    className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:w-56"
                                />
                            )}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-end">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={!medisId || saveMutation.isPending}
                                onClick={() => saveMutation.mutate()}
                                className="h-8 px-3 text-xs"
                            >
                                {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Psikososial'}
                            </Button>
                        </div>

                        <div className="space-y-2.5">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="sosial-spiritual"
                                    checked={psikososial.bimbinganSpiritual}
                                    onCheckedChange={(v) =>
                                        setPsikososial((prev) => ({ ...prev, bimbinganSpiritual: v === true }))
                                    }
                                    className="cursor-pointer"
                                />
                                <Label htmlFor="sosial-spiritual" className="cursor-pointer text-sm font-normal">
                                    Bimbingan Spiritual: Motivasi Kesembuhan
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="sosial-ibadah"
                                    checked={psikososial.bimbinganIbadah}
                                    onCheckedChange={(v) =>
                                        setPsikososial((prev) => ({ ...prev, bimbinganIbadah: v === true }))
                                    }
                                    className="cursor-pointer"
                                />
                                <Label htmlFor="sosial-ibadah" className="cursor-pointer text-sm font-normal">
                                    Bimbingan Ibadah
                                </Label>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                                <div className="flex min-w-0 items-center gap-2">
                                    <Checkbox
                                        id="sosial-budaya"
                                        checked={psikososial.nilaiKebudayaanKhusus}
                                        onCheckedChange={(v) =>
                                            setPsikososial((prev) => ({
                                                ...prev,
                                                nilaiKebudayaanKhusus: v === true,
                                            }))
                                        }
                                        className="cursor-pointer"
                                    />
                                    <Label htmlFor="sosial-budaya" className="cursor-pointer text-sm font-normal">
                                        Ada Nilai Keyakinan / Kebudayaan Khusus
                                    </Label>
                                </div>
                                {psikososial.nilaiKebudayaanKhusus && (
                                    <Input
                                        aria-label="Keterangan nilai keyakinan atau kebudayaan khusus"
                                        value={psikososial.nilaiKebudayaanKhususKeterangan}
                                        onChange={(e) =>
                                            setPsikososial((prev) => ({
                                                ...prev,
                                                nilaiKebudayaanKhususKeterangan: e.target.value,
                                            }))
                                        }
                                        placeholder="Jelaskan nilai keyakinan atau kebudayaan"
                                        className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:w-56"
                                    />
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-sm font-medium">Status ekonomi</span>
                            <div className="flex flex-wrap gap-3">
                                {EKONOMI_OPTIONS.map((ekonomi, index) => (
                                    <div key={ekonomi} className="flex items-center gap-2">
                                        <Checkbox
                                            id={`status-ekonomi-${index}`}
                                            checked={psikososial.statusEkonomi === ekonomi}
                                            onCheckedChange={(checked) =>
                                                checked === true &&
                                                setPsikososial((prev) => ({ ...prev, statusEkonomi: ekonomi }))
                                            }
                                        />
                                        <Label htmlFor={`status-ekonomi-${index}`} className="text-sm font-normal">
                                            {ekonomi}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2.5 pt-0.5">
                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                                <div className="flex min-w-0 items-center gap-2">
                                    <Checkbox
                                        id="jiwa-diri"
                                        checked={psikososial.riwayatGangguanJiwa}
                                        onCheckedChange={(v) =>
                                            setPsikososial((prev) => ({
                                                ...prev,
                                                riwayatGangguanJiwa: v === true,
                                            }))
                                        }
                                        className="cursor-pointer"
                                    />
                                    <Label htmlFor="jiwa-diri" className="cursor-pointer text-sm font-normal">
                                        Riwayat Gangguan Jiwa
                                    </Label>
                                </div>
                                {psikososial.riwayatGangguanJiwa && (
                                    <Input
                                        aria-label="Keterangan riwayat gangguan jiwa"
                                        value={psikososial.riwayatGangguanJiwaKeterangan}
                                        onChange={(e) =>
                                            setPsikososial((prev) => ({
                                                ...prev,
                                                riwayatGangguanJiwaKeterangan: e.target.value,
                                            }))
                                        }
                                        placeholder="Jelaskan riwayat gangguan jiwa"
                                        className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:w-56"
                                    />
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="jiwa-keluarga"
                                    checked={psikososial.riwayatKeluargaGangguanJiwa}
                                    onCheckedChange={(v) =>
                                        setPsikososial((prev) => ({
                                            ...prev,
                                            riwayatKeluargaGangguanJiwa: v === true,
                                        }))
                                    }
                                    className="cursor-pointer"
                                />
                                <Label htmlFor="jiwa-keluarga" className="cursor-pointer text-sm font-normal">
                                    Riwayat Keluarga Gangguan Jiwa
                                </Label>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                                <div className="flex min-w-0 items-center gap-2">
                                    <Checkbox
                                        id="riwayat-pengobatan"
                                        checked={riwayatPengobatan}
                                        onCheckedChange={(v) => setRiwayatPengobatan(v === true)}
                                        className="cursor-pointer"
                                    />
                                    <Label htmlFor="riwayat-pengobatan" className="cursor-pointer text-sm font-normal">
                                        Riwayat Pengobatan
                                    </Label>
                                </div>
                                {riwayatPengobatan && (
                                    <Input
                                        aria-label="Obat yang dipakai"
                                        value={obatDipakai}
                                        onChange={(e) => setObatDipakai(e.target.value)}
                                        placeholder="Sebutkan obat yang dipakai"
                                        className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:w-56"
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            )}
        </Card>
    )
}