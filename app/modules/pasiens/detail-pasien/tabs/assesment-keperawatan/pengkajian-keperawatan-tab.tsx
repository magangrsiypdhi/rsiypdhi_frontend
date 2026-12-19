import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDownToLine, ClipboardCheck, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { apiInternal } from '~/lib/axios'
import { FormAlergi } from '../../components/form-alergi'
import type { PengkajianKeperawatanState } from './types'

type PengkajianKeperawatanSectionProps = {
    noRm?: string
    medisId?: string
    registerGetter?: (getter: () => PengkajianKeperawatanState) => void
}

type BannerCacheShape = {
    patient?: {
        pasienId?: string
        allergies?: string[]
    }
    visit?: {
        transactionNo?: string
    }
}

type PengkajianApiResponse = {
    pasienId?: string
    medisId?: string
    keluhanUtama?: string
    rps?: string
    rpdList?: Array<{ id: string; penyakit: string; keterangan: string }>
    rpkList?: Array<{ id: string; penyakit: string; keterangan: string }>
    alergi?: string
    informasiLain?: string
    metodeAnamnesa?: PengkajianKeperawatanState['metodeAnamnesa']
    sumberAnamnesa?: string
    alatBantu?: PengkajianKeperawatanState['alatBantu']
    cacatAdl?: PengkajianKeperawatanState['cacatAdl']
    cacatAdlKeterangan?: string
}

export function PengkajianKeperawatanSection({ noRm, registerGetter }: PengkajianKeperawatanSectionProps) {
    const queryClient = useQueryClient()
    const params = useParams<{ rmId?: string; pasienId?: string }>()
    const [searchParams] = useSearchParams()

    const targetId = noRm || params.rmId || params.pasienId || ''
    const medisIdParam = searchParams.get('medisId') ?? searchParams.get('medis_id') ?? undefined

    const bannerCache = queryClient.getQueryData<BannerCacheShape>(['banner-pasien', targetId])
    const medisId = medisIdParam || bannerCache?.visit?.transactionNo || undefined
    const pasienId = bannerCache?.patient?.pasienId || targetId

    const [pengkajian, setPengkajian] = useState<PengkajianKeperawatanState>({
        keluhanUtama: '',
        riwayatSekarang: '',
        rpdList: [],
        isAddingRpd: false,
        rpdPenyakit: '',
        rpdKeterangan: '',
        rpkList: [],
        isAddingRpk: false,
        rpkPenyakit: '',
        rpkKeterangan: '',
        alergi: '',
        informasiLain: '',
        metodeAnamnesa: 'Auto Anamnesa',
        sumberAnamnesa: '',
        alatBantu: 'Tidak',
        cacatAdl: 'Tidak',
        cacatAdlKeterangan: '',
    })

    useEffect(() => {
        if (registerGetter) {
            registerGetter(() => pengkajian)
        }
    }, [pengkajian, registerGetter])

    const { data, isFetching, refetch } = useQuery({
        queryKey: ['pengkajian-keperawatan', pasienId, medisId],
        enabled: Boolean(pasienId && medisId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${pasienId}/pengkajian-keperawatan`, {
                params: { medis_id: medisId },
                signal,
            })
            return (res?.data?.data ?? res?.data ?? res) as PengkajianApiResponse
        },
    })

    useEffect(() => {
        const bannerAlergi = bannerCache?.patient?.allergies?.join(', ') ?? ''
        if (!data) return
        setPengkajian((prev) => ({
            ...prev,
            keluhanUtama: data.keluhanUtama ?? '',
            riwayatSekarang: data.rps ?? '',
            rpdList: data.rpdList ?? [],
            rpkList: data.rpkList ?? [],
            alergi: data.alergi ?? bannerAlergi,
            informasiLain: data.informasiLain ?? '',
            metodeAnamnesa: data.metodeAnamnesa ?? prev.metodeAnamnesa,
            sumberAnamnesa: data.sumberAnamnesa ?? '',
            alatBantu: data.alatBantu ?? prev.alatBantu,
            cacatAdl: data.cacatAdl ?? prev.cacatAdl,
            cacatAdlKeterangan: data.cacatAdlKeterangan ?? '',
        }))
    }, [data, bannerCache?.patient?.allergies])

    const handleAlergiChange = useCallback((alergi: string) => setPengkajian((prev) => ({ ...prev, alergi })), [])

    function handleSimpanRpd() {
        if (!pengkajian.rpdPenyakit.trim()) return
        setPengkajian((prev) => ({
            ...prev,
            rpdList: [
                ...prev.rpdList,
                {
                    id: crypto.randomUUID(),
                    penyakit: prev.rpdPenyakit.trim(),
                    keterangan: prev.rpdKeterangan.trim() || '-',
                },
            ],
            rpdPenyakit: '',
            rpdKeterangan: '',
            isAddingRpd: false,
        }))
    }

    function handleSimpanRpk() {
        if (!pengkajian.rpkPenyakit.trim()) return
        setPengkajian((prev) => ({
            ...prev,
            rpkList: [
                ...prev.rpkList,
                {
                    id: crypto.randomUUID(),
                    penyakit: prev.rpkPenyakit.trim(),
                    keterangan: prev.rpkKeterangan.trim() || '-',
                },
            ],
            rpkPenyakit: '',
            rpkKeterangan: '',
            isAddingRpk: false,
        }))
    }

    async function handleTarikSubjektifTerakhir() {
        if (!pasienId || !medisId) return
        const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${pasienId}/pengkajian-keperawatan`, {
            params: { medis_id: medisId },
        })
        const latest = (res?.data?.data ?? res?.data ?? res) as PengkajianApiResponse
        if (!latest) return

        setPengkajian((prev) => ({
            ...prev,
            keluhanUtama: latest.keluhanUtama ?? prev.keluhanUtama,
            riwayatSekarang: latest.rps ?? prev.riwayatSekarang,
            rpdList: latest.rpdList?.length ? latest.rpdList : prev.rpdList,
            rpkList: latest.rpkList?.length ? latest.rpkList : prev.rpkList,
            alergi: latest.alergi ?? prev.alergi,
            informasiLain: latest.informasiLain ?? prev.informasiLain,
        }))
    }

    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="flex flex-col gap-3 border-b px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-2.5">
                    <ClipboardCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <CardTitle className="text-sm font-semibold sm:text-base">
                        Pengkajian Keperawatan &amp; Riwayat Alergi
                    </CardTitle>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:w-auto lg:justify-end">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <span className="text-xs font-medium text-muted-foreground">Metode anamnesis</span>
                        <RadioGroup
                            value={pengkajian.metodeAnamnesa}
                            onValueChange={(v) =>
                                setPengkajian((prev) => ({
                                    ...prev,
                                    metodeAnamnesa: v as PengkajianKeperawatanState['metodeAnamnesa'],
                                }))
                            }
                            className="flex w-auto flex-wrap items-center gap-3"
                        >
                            {(['Auto Anamnesa', 'Allo Anamnesa'] as const).map((metode) => {
                                const id = metode === 'Auto Anamnesa' ? 'metode-auto-anamnesa' : 'metode-allo-anamnesa'
                                const label = metode === 'Auto Anamnesa' ? 'Autoanamnesis' : 'Alloanamnesis'
                                return (
                                    <div key={metode} className="flex items-center gap-1.5">
                                        <RadioGroupItem value={metode} id={id} />
                                        <Label htmlFor={id} className="cursor-pointer text-xs font-normal">
                                            {label}
                                        </Label>
                                    </div>
                                )
                            })}
                        </RadioGroup>
                        {pengkajian.metodeAnamnesa === 'Allo Anamnesa' && (
                            <Input
                                aria-label="Sumber alloanamnesis"
                                value={pengkajian.sumberAnamnesa}
                                onChange={(e) =>
                                    setPengkajian((prev) => ({
                                        ...prev,
                                        sumberAnamnesa: e.target.value,
                                    }))
                                }
                                placeholder="Sumber anamnesa"
                                className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:w-44"
                            />
                        )}
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isFetching}
                        onClick={handleTarikSubjektifTerakhir}
                        className="h-9 w-full shrink-0 border-teal-700 text-sm text-teal-800 hover:bg-teal-50 hover:text-teal-900 sm:w-auto"
                    >
                        {isFetching ? 'Memuat...' : 'Subjektif terakhir'}
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="space-y-5 p-4 sm:p-5">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label htmlFor="keluhan-utama" className="text-sm font-medium">
                            Keluhan utama <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            id="keluhan-utama"
                            value={pengkajian.keluhanUtama}
                            onChange={(e) => setPengkajian((prev) => ({ ...prev, keluhanUtama: e.target.value }))}
                            placeholder={isFetching ? 'Memuat keluhan utama...' : 'Keluhan utama pasien'}
                            className="min-h-24 resize-y text-sm placeholder:text-muted-foreground/60"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="riwayat-sekarang" className="text-sm font-medium">
                            Riwayat penyakit sekarang <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            id="riwayat-sekarang"
                            value={pengkajian.riwayatSekarang}
                            onChange={(e) => setPengkajian((prev) => ({ ...prev, riwayatSekarang: e.target.value }))}
                            placeholder="Kronologi keluhan saat ini"
                            className="min-h-24 resize-y text-sm placeholder:text-muted-foreground/60"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <section className="space-y-3 border-t pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-foreground">Riwayat Penyakit Dahulu</h3>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                                >
                                    <ArrowDownToLine className="size-3.5" />
                                    Tarik data
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpd: true }))}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-teal-800 hover:underline"
                                >
                                    <Plus className="size-3.5" />
                                    Tambah
                                </button>
                            </div>
                        </div>

                        {pengkajian.isAddingRpd && (
                            <div className="grid grid-cols-1 gap-2 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto_auto]">
                                <Input
                                    aria-label="Nama penyakit dahulu"
                                    value={pengkajian.rpdPenyakit}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, rpdPenyakit: e.target.value }))
                                    }
                                    placeholder="Nama penyakit"
                                    className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:min-w-36"
                                />
                                <Input
                                    aria-label="Keterangan penyakit dahulu"
                                    value={pengkajian.rpdKeterangan}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, rpdKeterangan: e.target.value }))
                                    }
                                    placeholder="Keterangan"
                                    className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:min-w-36"
                                />
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleSimpanRpd}
                                        className="h-9 bg-teal-700 px-3 text-sm text-white hover:bg-teal-800"
                                    >
                                        Simpan
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-sm"
                                        onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpd: false }))}
                                        aria-label="Tutup form RPD"
                                        className="size-9 shrink-0"
                                    >
                                        <X className="size-3.5" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="h-9 px-3 text-xs font-normal text-muted-foreground">
                                            Penyakit
                                        </TableHead>
                                        <TableHead className="h-9 px-3 text-xs font-normal text-muted-foreground">
                                            Keterangan
                                        </TableHead>
                                        {pengkajian.rpdList.length > 0 && <TableHead className="h-9 w-8 px-1" />}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pengkajian.rpdList.length > 0 ? (
                                        pengkajian.rpdList.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="px-3 py-2.5 text-sm font-medium">
                                                    {item.penyakit}
                                                </TableCell>
                                                <TableCell className="px-3 py-2.5 text-sm text-muted-foreground">
                                                    {item.keterangan}
                                                </TableCell>
                                                <TableCell className="px-1 py-2">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() =>
                                                            setPengkajian((prev) => ({
                                                                ...prev,
                                                                rpdList: prev.rpdList.filter((r) => r.id !== item.id),
                                                            }))
                                                        }
                                                        aria-label={`Hapus riwayat ${item.penyakit}`}
                                                    >
                                                        <Trash2 className="size-4 text-destructive" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={2}
                                                className="py-5 text-center text-sm text-muted-foreground"
                                            >
                                                Belum ada riwayat penyakit dahulu
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </section>

                    <section className="space-y-3 border-t pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-foreground">Riwayat Penyakit Keluarga</h3>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                                >
                                    <ArrowDownToLine className="size-3.5" />
                                    Tarik data
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpk: true }))}
                                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-teal-800 hover:underline"
                                >
                                    <Plus className="size-3.5" />
                                    Tambah
                                </button>
                            </div>
                        </div>

                        {pengkajian.isAddingRpk && (
                            <div className="grid grid-cols-1 gap-2 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto_auto]">
                                <Input
                                    aria-label="Nama penyakit keluarga"
                                    value={pengkajian.rpkPenyakit}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, rpkPenyakit: e.target.value }))
                                    }
                                    placeholder="Nama penyakit"
                                    className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:min-w-36"
                                />
                                <Input
                                    aria-label="Keterangan penyakit keluarga"
                                    value={pengkajian.rpkKeterangan}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, rpkKeterangan: e.target.value }))
                                    }
                                    placeholder="Keterangan"
                                    className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:min-w-36"
                                />
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleSimpanRpk}
                                        className="h-9 bg-teal-700 px-3 text-sm text-white hover:bg-teal-800"
                                    >
                                        Simpan
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-sm"
                                        onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpk: false }))}
                                        aria-label="Tutup form RPK"
                                        className="size-9 shrink-0"
                                    >
                                        <X className="size-3.5" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="h-9 px-3 text-xs font-normal text-muted-foreground">
                                            Penyakit
                                        </TableHead>
                                        <TableHead className="h-9 px-3 text-xs font-normal text-muted-foreground">
                                            Keterangan
                                        </TableHead>
                                        {pengkajian.rpkList.length > 0 && <TableHead className="h-9 w-8 px-1" />}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pengkajian.rpkList.length > 0 ? (
                                        pengkajian.rpkList.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="px-3 py-2.5 text-sm font-medium">
                                                    {item.penyakit}
                                                </TableCell>
                                                <TableCell className="px-3 py-2.5 text-sm text-muted-foreground">
                                                    {item.keterangan}
                                                </TableCell>
                                                <TableCell className="px-1 py-2">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() =>
                                                            setPengkajian((prev) => ({
                                                                ...prev,
                                                                rpkList: prev.rpkList.filter((r) => r.id !== item.id),
                                                            }))
                                                        }
                                                        aria-label="Hapus riwayat keluarga"
                                                    >
                                                        <Trash2 className="size-4 text-destructive" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={2}
                                                className="py-5 text-center text-sm text-muted-foreground"
                                            >
                                                Belum ada riwayat penyakit keluarga
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </section>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t pt-4 lg:grid-cols-2">
                    <FormAlergi value={pengkajian.alergi} onChange={handleAlergiChange} />
                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Informasi lain</Label>
                        <Textarea
                            rows={3}
                            placeholder="Informasi tambahan"
                            value={pengkajian.informasiLain}
                            onChange={(e) => setPengkajian((prev) => ({ ...prev, informasiLain: e.target.value }))}
                            className="min-h-24 resize-y text-sm placeholder:text-muted-foreground/60"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t pt-4 lg:grid-cols-2">
                    <section className="space-y-2">
                        <h3 className="text-sm font-medium text-foreground">Alat bantu</h3>
                        <div className="flex flex-wrap gap-1.5">
                            {(['Tidak', 'Tongkat', 'Kursi Roda'] as const).map((item) => (
                                <Button
                                    key={item}
                                    type="button"
                                    size="sm"
                                    aria-pressed={pengkajian.alatBantu === item}
                                    variant={pengkajian.alatBantu === item ? 'default' : 'outline'}
                                    onClick={() => setPengkajian((prev) => ({ ...prev, alatBantu: item }))}
                                    className="h-9 text-sm"
                                >
                                    {item}
                                </Button>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-foreground">
                                Cacat tubuh dan status fungsional (ADL)
                            </h3>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-9 shrink-0 border-teal-700 px-3 text-sm text-teal-800 hover:bg-teal-50 hover:text-teal-900"
                            >
                                Isi ADL
                            </Button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="flex flex-wrap gap-1.5">
                                {(['Tidak', 'Ada'] as const).map((opsi) => (
                                    <Button
                                        key={opsi}
                                        type="button"
                                        size="sm"
                                        aria-pressed={pengkajian.cacatAdl === opsi}
                                        variant={pengkajian.cacatAdl === opsi ? 'default' : 'outline'}
                                        onClick={() => setPengkajian((prev) => ({ ...prev, cacatAdl: opsi }))}
                                        className="h-9 text-sm"
                                    >
                                        {opsi}
                                    </Button>
                                ))}
                            </div>
                            {pengkajian.cacatAdl === 'Ada' && (
                                <Input
                                    value={pengkajian.cacatAdlKeterangan}
                                    onChange={(event) =>
                                        setPengkajian((prev) => ({
                                            ...prev,
                                            cacatAdlKeterangan: event.target.value,
                                        }))
                                    }
                                    placeholder="Keterangan kondisi atau ADL"
                                    aria-label="Keterangan cacat tubuh dan ADL"
                                    className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:w-56"
                                />
                            )}
                        </div>
                    </section>
                </div>
            </CardContent>
        </Card>
    )
}
