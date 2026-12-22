import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronUp, ClipboardCheck, Pill, Plus, Trash2, X } from 'lucide-react'
import { type Dispatch, type ReactNode, type SetStateAction, useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { toast } from '~/components/ui/toast'
import { apiInternal } from '~/lib/axios'
import { AsesmenLanjutanSection } from './asesmen-lanjutan-tab'
import { AsesmenPsikologisSection } from './asesmen-psikologis-tab'
import { PengkajianKeperawatanSection } from './pengkajian-keperawatan-tab'
import { PengkajianSpiritualSection } from './pengkajian-spiritual-tab'
import { RisikoJatuhDewasaSection } from './risiko-jatuh-dewasa-tab'
import type {
    AsesmenAwalSectionId,
    AsesmenLanjutanState,
    PengkajianKeperawatanState,
    PsikososialState,
    RisikoJatuhState,
    SpiritualState,
} from './types'
import type { RisikoJatuhSectionOutput } from './risiko-jatuh-dewasa-tab'

type SectionObserverProps = {
    id: AsesmenAwalSectionId
    root: Element | null
    onActive?: (id: AsesmenAwalSectionId) => void
    children: ReactNode
}

type AssesmentKeperawatanTabProps = {
    scrollRoot?: Element | null
    onActiveSectionChange?: (sectionId: AsesmenAwalSectionId) => void
    onRegisterSave?: (handler: () => Promise<void>) => void
    onSavingChange?: Dispatch<SetStateAction<boolean>>
    rmId?: string
    medisId?: string
}

type AsesmenPsikologisGetterValue = {
    psikososial: PsikososialState
    riwayatPengobatan: boolean
    obatDipakai: string
}

type BannerCacheShape = {
    patient?: {
        pasienId?: string
    }
    visit?: {
        transactionNo?: string
        isHd?: boolean
        poliId?: string
    }
}

type DiagnosaItem = {
    penyakitId: string
    diagnosa: string
    seqNo: number
    perawatId: string
    namaPerawat: string
    dtDiagnosa: string
}

type RekonsiliasiItem = {
    idObat: number
    namaObat: string
    dosis: string
    penggunaanTerakhir: string
}

type MasterObatItem = {
    itemCode: string
    itemName: string
    qtyStock: number
    itemPrice: number
}

type AsesmenKeperawatanApiResponse = {
    meta?: {
        pasienId?: string
        medisId?: string
    }
    tindakanKeperawatanMandiri?: string
    resikoTinggi?: boolean
    kondisiKhusus?: string
    diagnosaList?: DiagnosaItem[]
    rekonsiliasiList?: RekonsiliasiItem[]
}

type MasterDiagnosaItem = {
    id: string
    name: string
    kodeDiagnosa: string
    idTemplate: string
}

function SectionObserver({ id, root, onActive, children }: SectionObserverProps) {
    const ref = useRef<HTMLElement>(null)

    useEffect(() => {
        const el = ref.current
        if (!el || !onActive) return

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    onActive(id)
                }
            },
            { root, rootMargin: '-15% 0px -70% 0px', threshold: 0 },
        )

        observer.observe(el)
        return () => observer.disconnect()
    }, [id, root, onActive])

    return (
        <section ref={ref} id={id} className="scroll-mt-3">
            {children}
        </section>
    )
}

function getRegisteredState<T>(getter: (() => T) | null, sectionName: string): T {
    if (!getter) {
        throw new Error(`State ${sectionName} belum siap disimpan.`)
    }

    return getter()
}

export default function AssesmentKeperawatanTab({
    scrollRoot = null,
    onActiveSectionChange,
    onRegisterSave,
    onSavingChange,
    rmId: rmIdProp,
    medisId: medisIdProp,
}: AssesmentKeperawatanTabProps = {}) {
    const queryClient = useQueryClient()
    const { rmId: rmIdParam = '' } = useParams<{ rmId: string }>()
    const rmId = rmIdProp || rmIdParam
    const [sp] = useSearchParams()
    const medisIdParam = sp.get('medisId') ?? sp.get('medis_id') ?? undefined

    const { data: rawBannerCache } = useQuery<BannerCacheShape | { data?: BannerCacheShape }>({
        queryKey: ['banner-pasien', rmId],
        enabled: Boolean(rmId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${rmId}/banner`, {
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

    const pasienId = bannerCache?.patient?.pasienId || rmId
    const medisId = medisIdProp || medisIdParam || bannerCache?.visit?.transactionNo || undefined
    const isHd = bannerCache?.visit?.poliId?.trim().toUpperCase() === 'HEMODIALIS'

    const [risikoJatuh, setRisikoJatuh] = useState<RisikoJatuhState>({
        pegangPenopang: false,
        berjalanTidakSeimbang: false,
        humptyDumptyScore: '',
        langkahPencegahan: '',
    })

    const [resikoTinggi, setResikoTinggi] = useState(false)
    const [tindakanMandiri, setTindakanMandiri] = useState('')
    const [diagnosaList, setDiagnosaList] = useState<DiagnosaItem[]>([])
    const [isAddingDiagnosa, setIsAddingDiagnosa] = useState(false)
    const [keywordDiagnosa, setKeywordDiagnosa] = useState('')
    const [diagnosaError, setDiagnosaError] = useState('')
    const pengkajianGetterRef = useRef<(() => PengkajianKeperawatanState) | null>(null)
    const risikoGetterRef = useRef<(() => RisikoJatuhSectionOutput) | null>(null)
    const psikologisGetterRef = useRef<(() => AsesmenPsikologisGetterValue) | null>(null)
    const spiritualGetterRef = useRef<(() => SpiritualState) | null>(null)
    const asesmenLanjutanGetterRef = useRef<(() => AsesmenLanjutanState) | null>(null)
    const tindakanGetterRef = useRef<(() => string) | null>(null)
    const resikoTinggiGetterRef = useRef<(() => boolean) | null>(null)

    const registerPengkajianGetter = useCallback((getter: () => PengkajianKeperawatanState) => {
        pengkajianGetterRef.current = getter
    }, [])
    const registerRisikoGetter = useCallback((getter: () => RisikoJatuhSectionOutput) => {
        risikoGetterRef.current = getter
    }, [])
    const registerPsikologisGetter = useCallback((getter: () => AsesmenPsikologisGetterValue) => {
        psikologisGetterRef.current = getter
    }, [])
    const registerSpiritualGetter = useCallback((getter: () => SpiritualState) => {
        spiritualGetterRef.current = getter
    }, [])
    const registerAsesmenLanjutanGetter = useCallback((getter: () => AsesmenLanjutanState) => {
        asesmenLanjutanGetterRef.current = getter
    }, [])
    const registerTindakanGetter = useCallback((getter: () => string) => {
        tindakanGetterRef.current = getter
    }, [])
    const registerResikoTinggiGetter = useCallback((getter: () => boolean) => {
        resikoTinggiGetterRef.current = getter
    }, [])

    useEffect(() => {
        registerTindakanGetter(() => tindakanMandiri)
        registerResikoTinggiGetter(() => resikoTinggi)
    }, [tindakanMandiri, resikoTinggi, registerTindakanGetter, registerResikoTinggiGetter])

    const [isRekonsiliasiOpen, setIsRekonsiliasiOpen] = useState(false)
    const [rekonsiliasiList, setRekonsiliasiList] = useState<RekonsiliasiItem[]>([])
    const [keywordObat, setKeywordObat] = useState('')
    const [namaObat, setNamaObat] = useState('')
    const [dosisObat, setDosisObat] = useState('')
    const [penggunaanTerakhir, setPenggunaanTerakhir] = useState('')

    const { data: asesmenData, isFetching: isFetchingAsesmen } = useQuery({
        queryKey: ['asesmen-keperawatan', pasienId, medisId],
        enabled: Boolean(pasienId && medisId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${pasienId}/asesmen-keperawatan`, {
                params: { medis_id: medisId },
                signal,
            })
            return (res?.data?.data ?? res?.data ?? res) as AsesmenKeperawatanApiResponse
        },
    })

    useEffect(() => {
        if (!asesmenData) return
        setResikoTinggi(Boolean(asesmenData.resikoTinggi))
        setTindakanMandiri(asesmenData.tindakanKeperawatanMandiri ?? '')
        setDiagnosaList(Array.isArray(asesmenData.diagnosaList) ? asesmenData.diagnosaList : [])
        setRekonsiliasiList(Array.isArray(asesmenData.rekonsiliasiList) ? asesmenData.rekonsiliasiList : [])
    }, [asesmenData])

    const [debouncedKeywordDiagnosa, setDebouncedKeywordDiagnosa] = useState('')
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedKeywordDiagnosa(keywordDiagnosa.trim())
        }, 300)
        return () => clearTimeout(timer)
    }, [keywordDiagnosa])

    const { data: masterDiagnosaList = [], isFetching: isFetchingMaster } = useQuery({
        queryKey: ['master-diagnosa-keperawatan', debouncedKeywordDiagnosa],
        enabled: isAddingDiagnosa,
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get('/webservice/rawat-jalan/master-diagnosa-keperawatan', {
                params: debouncedKeywordDiagnosa ? { q: debouncedKeywordDiagnosa } : undefined,
                signal,
            })
            const payload = res?.data?.data ?? res?.data ?? res
            return Array.isArray(payload) ? (payload as MasterDiagnosaItem[]) : []
        },
    })

    const { data: masterObatList = [], isFetching: isFetchingObat } = useQuery({
        queryKey: ['master-obat', keywordObat],
        enabled: isRekonsiliasiOpen && keywordObat.trim().length > 0,
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get('/webservice/rawat-jalan/master-obat', {
                params: { q: keywordObat.trim() },
                signal,
            })
            const payload = res?.data?.data ?? res?.data ?? res
            return Array.isArray(payload) ? (payload as MasterObatItem[]) : []
        },
    })

    const saveResikoTinggiMutation = useMutation({
        mutationFn: async (checked: boolean) => {
            if (!pasienId || !medisId) return
            await apiInternal.post(`/webservice/rawat-jalan/pasien/${pasienId}/asesmen-keperawatan/resiko-tinggi`, {
                medisId,
                resikoTinggi: checked,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asesmen-keperawatan', pasienId, medisId] })
            queryClient.invalidateQueries({ queryKey: ['risiko-jatuh-gizi', pasienId, medisId] })
        },
    })

    const addRekonsiliasiMutation = useMutation({
        mutationFn: async () => {
            if (!pasienId || !medisId || !namaObat.trim()) return
            await apiInternal.post(`/webservice/rawat-jalan/pasien/${pasienId}/asesmen-keperawatan/rekonsiliasi-obat`, {
                medisId,
                namaObat: namaObat.trim(),
                dosis: dosisObat.trim(),
                penggunaanTerakhir: penggunaanTerakhir.trim(),
            })
        },
        onSuccess: () => {
            setNamaObat('')
            setDosisObat('')
            setPenggunaanTerakhir('')
            setKeywordObat('')
            queryClient.invalidateQueries({ queryKey: ['asesmen-keperawatan', pasienId, medisId] })
            queryClient.invalidateQueries({ queryKey: ['asesmen-psikososial', pasienId, medisId] })
        },
    })

    const deleteRekonsiliasiMutation = useMutation({
        mutationFn: async (idObat: number) => {
            if (!pasienId || !medisId) return
            await apiInternal.delete(
                `/webservice/rawat-jalan/pasien/${pasienId}/asesmen-keperawatan/rekonsiliasi-obat/${idObat}`,
                {
                    params: { medis_id: medisId },
                },
            )
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asesmen-keperawatan', pasienId, medisId] })
            queryClient.invalidateQueries({ queryKey: ['asesmen-psikososial', pasienId, medisId] })
        },
    })

    const saveTindakanMutation = useMutation({
        mutationFn: async () => {
            if (!pasienId || !medisId) return
            await apiInternal.post(`/webservice/rawat-jalan/pasien/${pasienId}/asesmen-keperawatan/tindakan-mandiri`, {
                medisId,
                tindakanKeperawatanMandiri: tindakanMandiri,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asesmen-keperawatan', pasienId, medisId] })
        },
    })

    const addDiagnosaMutation = useMutation({
        mutationFn: async (item: MasterDiagnosaItem) => {
            if (!pasienId || !medisId) throw new Error('medisId belum tersedia.')
            const res = await apiInternal.post(
                `/webservice/rawat-jalan/pasien/${pasienId}/asesmen-keperawatan/diagnosa`,
                {
                    medisId,
                    diagnosa: item.name,
                    penyakitId: item.id,
                    idTemplate: item.idTemplate || item.id,
                    isHd,
                },
            )
            return res?.data?.data ?? res?.data ?? res
        },
        onSuccess: () => {
            setDiagnosaError('')
            setIsAddingDiagnosa(false)
            setKeywordDiagnosa('')
            queryClient.invalidateQueries({ queryKey: ['asesmen-keperawatan', pasienId, medisId] })
        },
        onError: (err: unknown) => {
            const message =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                'Gagal menambahkan diagnosa keperawatan.'
            setDiagnosaError(message)
        },
    })

    const deleteDiagnosaMutation = useMutation({
        mutationFn: async (seqNo: number) => {
            if (!pasienId || !medisId) return
            await apiInternal.delete(
                `/webservice/rawat-jalan/pasien/${pasienId}/asesmen-keperawatan/diagnosa/${seqNo}`,
                {
                    params: { medis_id: medisId },
                },
            )
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['asesmen-keperawatan', pasienId, medisId] })
        },
    })

    const saveAllMutation = useMutation({
        mutationFn: async () => {
            if (!pasienId || !medisId) {
                throw new Error('ID pasien atau medis belum tersedia.')
            }

            const pengkajian = getRegisteredState(pengkajianGetterRef.current, 'pengkajian keperawatan')
            const risiko = getRegisteredState(risikoGetterRef.current, 'risiko jatuh dan gizi')
            const psikologis = getRegisteredState(psikologisGetterRef.current, 'asesmen psikologis')
            const spiritual = getRegisteredState(spiritualGetterRef.current, 'pengkajian spiritual')
            const asesmenLanjutan = getRegisteredState(asesmenLanjutanGetterRef.current, 'asesmen lanjutan')
            const tindakan = getRegisteredState(tindakanGetterRef.current, 'tindakan mandiri')
            const risikoTinggi = getRegisteredState(resikoTinggiGetterRef.current, 'risiko tinggi')

            await apiInternal.post(`/webservice/rawat-jalan/pasien/${pasienId}/asesmen-keperawatan/simpan-semua`, {
                medisId,
                isHd,
                ...(isHd ? { asesmenHd: risiko.asesmenHd } : {}),
                pengkajianKeperawatan: pengkajian,
                risikoJatuhGizi: {
                    risikoJatuh: {
                        ...risiko.risikoJatuh,
                        tindakan: risiko.risikoJatuh.langkahPencegahan,
                    },
                    skriningGizi: {
                        ...risiko.skriningGizi,
                        ...risiko.giziAssessment,
                    },
                    nyeri: {
                        nyeri: risiko.nyeriEdukasi.keluhanNyeri === 'Ada Nyeri' ? 'ya' : 'tidak',
                        metode: risiko.nyeriEdukasi.metodeSkala,
                        nilai: String(risiko.nyeriEdukasi.skorNyeri),
                        keterangan: '',
                    },
                    kebutuhanEdukasi: {
                        ada: risiko.nyeriEdukasi.kebutuhanEdukasi === 'Ada Kebutuhan' ? 'ada' : 'tidak',
                        keterangan: risiko.nyeriEdukasi.kebutuhanEdukasiKeterangan,
                    },
                },
                asesmenPsikologis: {
                    assPsikologis: psikologis.psikososial.emosi.toLowerCase(),
                    masalahPerilaku: psikologis.psikososial.masalahPerilaku,
                    masalahPerilakuKeterangan: psikologis.psikososial.masalahPerilakuKeterangan,
                    riwayatGangguanJiwa: psikologis.psikososial.riwayatGangguanJiwa,
                    riwayatKeluargaGangguanJiwa: psikologis.psikososial.riwayatKeluargaGangguanJiwa,
                    hubunganKeluargaBaik: psikologis.psikososial.hubunganKeluargaBaik,
                    tempatTinggal: psikologis.psikososial.tempatTinggal.toLowerCase(),
                    tempatTinggalKeterangan: psikologis.psikososial.tempatTinggalKeterangan,
                    statusEkonomi: psikologis.psikososial.statusEkonomi.toLowerCase(),
                    bimbinganSpiritual: psikologis.psikososial.bimbinganSpiritual,
                    bimbinganIbadah: psikologis.psikososial.bimbinganIbadah,
                    nilaiKebudayaanKhusus: psikologis.psikososial.nilaiKebudayaanKhusus,
                    nilaiKeyakinanKeterangan: psikologis.psikososial.nilaiKebudayaanKhususKeterangan,
                    riwayatPengobatan: psikologis.riwayatPengobatan,
                    obatDipakai: psikologis.obatDipakai,
                },
                pengkajianSpiritual: spiritual,
                asesmenLanjutan: {
                    ...asesmenLanjutan,
                    tindakanResikoJatuh: risiko.risikoJatuh.langkahPencegahan,
                },
                tindakanMandiri: tindakan,
                resikoTinggi: risikoTinggi,
            })
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['asesmen-keperawatan', pasienId, medisId] }),
                queryClient.invalidateQueries({ queryKey: ['pengkajian-keperawatan', pasienId, medisId] }),
                queryClient.invalidateQueries({ queryKey: ['risiko-jatuh-gizi', pasienId, medisId] }),
                queryClient.invalidateQueries({ queryKey: ['asesmen-psikososial', pasienId, medisId] }),
                queryClient.invalidateQueries({ queryKey: ['pengkajian-spiritual', pasienId, medisId] }),
                queryClient.invalidateQueries({ queryKey: ['asesmen-lanjutan', pasienId, medisId] }),
            ])
            toast.add({ type: 'success', description: 'Asesmen awal rawat jalan berhasil disimpan.' })
        },
        onError: (error: unknown) => {
            const message =
                (error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
                (error instanceof Error ? error.message : 'Gagal menyimpan asesmen awal rawat jalan.')
            toast.add({ type: 'error', description: message })
        },
    })

    useEffect(() => {
        onRegisterSave?.(() => {
            saveAllMutation.mutate()
            return Promise.resolve()
        })
    }, [onRegisterSave, saveAllMutation.mutate])

    useEffect(() => {
        onSavingChange?.(saveAllMutation.isPending)
    }, [onSavingChange, saveAllMutation.isPending])

    return (
        <div className="space-y-3 text-xs">
            <Card className="gap-0 py-0 shadow-none">
                <CardContent className="flex flex-wrap items-center justify-end gap-3 p-3">
                    <div className="flex items-center gap-1.5">
                        <Checkbox
                            id="hdr-risiko-tinggi"
                            checked={resikoTinggi}
                            disabled={!medisId || saveResikoTinggiMutation.isPending}
                            onCheckedChange={(checked) => {
                                const val = checked === true
                                setResikoTinggi(val)
                                saveResikoTinggiMutation.mutate(val)
                            }}
                            className="cursor-pointer"
                        />
                        <Label htmlFor="hdr-risiko-tinggi" className="cursor-pointer text-xs font-medium">
                            Risiko Tinggi
                        </Label>
                    </div>

                    <Button
                        type="button"
                        variant={isRekonsiliasiOpen ? 'default' : 'outline'}
                        size="xs"
                        onClick={() => setIsRekonsiliasiOpen((prev) => !prev)}
                        className="h-7 gap-1.5 px-2.5 text-xs font-medium"
                    >
                        <Pill className={isRekonsiliasiOpen ? 'size-3.5 text-white' : 'size-3.5 text-emerald-700'} />
                        Rekonsiliasi Obat ({rekonsiliasiList.length})
                    </Button>
                </CardContent>

                {isRekonsiliasiOpen && (
                    <CardContent className="space-y-3 border-t p-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-foreground">Rekonsiliasi Obat Rawat Jalan</span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => setIsRekonsiliasiOpen(false)}
                                aria-label="Tutup rekonsiliasi obat"
                            >
                                <X className="size-3.5" />
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                            <div className="relative space-y-1">
                                <Input
                                    value={namaObat}
                                    onChange={(e) => {
                                        setNamaObat(e.target.value)
                                        setKeywordObat(e.target.value)
                                    }}
                                    placeholder="Cari nama obat..."
                                    className="h-8 text-xs"
                                />
                                {keywordObat.trim().length > 0 && (
                                    <div className="absolute z-10 mt-1 max-h-40 w-full overflow-y-auto rounded border bg-background shadow">
                                        {isFetchingObat ? (
                                            <p className="p-2 text-center text-[11px] text-muted-foreground">
                                                Mencari obat...
                                            </p>
                                        ) : masterObatList.length === 0 ? (
                                            <p className="p-2 text-center text-[11px] text-muted-foreground">
                                                Obat tidak ditemukan
                                            </p>
                                        ) : (
                                            masterObatList.map((item) => (
                                                <button
                                                    key={item.itemCode}
                                                    type="button"
                                                    onClick={() => {
                                                        setNamaObat(item.itemName)
                                                        setKeywordObat('')
                                                    }}
                                                    className="flex w-full cursor-pointer items-center justify-between gap-2 border-b px-2 py-1.5 text-left text-xs last:border-b-0 hover:bg-muted/60"
                                                >
                                                    <span>{item.itemName}</span>
                                                    <span className="text-[11px] text-muted-foreground">
                                                        Stok: {item.qtyStock}
                                                    </span>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                            <Input
                                value={dosisObat}
                                onChange={(e) => setDosisObat(e.target.value)}
                                placeholder="Dosis"
                                className="h-8 text-xs"
                            />
                            <Input
                                value={penggunaanTerakhir}
                                onChange={(e) => setPenggunaanTerakhir(e.target.value)}
                                placeholder="Penggunaan terakhir"
                                className="h-8 text-xs"
                            />
                            <Button
                                type="button"
                                size="xs"
                                disabled={!medisId || !namaObat.trim() || addRekonsiliasiMutation.isPending}
                                onClick={() => addRekonsiliasiMutation.mutate()}
                                className="h-8 gap-1.5 text-xs"
                            >
                                <Plus className="size-3.5" />
                                {addRekonsiliasiMutation.isPending ? 'Menambah...' : 'Tambah Obat'}
                            </Button>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="h-8 px-2 text-xs font-medium text-muted-foreground">
                                        Nama Obat
                                    </TableHead>
                                    <TableHead className="h-8 px-2 text-xs font-medium text-muted-foreground">
                                        Dosis
                                    </TableHead>
                                    <TableHead className="h-8 px-2 text-xs font-medium text-muted-foreground">
                                        Penggunaan Terakhir
                                    </TableHead>
                                    <TableHead className="h-8 w-8 px-1" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rekonsiliasiList.length > 0 ? (
                                    rekonsiliasiList.map((item) => (
                                        <TableRow key={item.idObat}>
                                            <TableCell className="px-2 py-2 text-xs">{item.namaObat}</TableCell>
                                            <TableCell className="px-2 py-2 text-xs">{item.dosis}</TableCell>
                                            <TableCell className="px-2 py-2 text-xs">
                                                {item.penggunaanTerakhir}
                                            </TableCell>
                                            <TableCell className="px-1 py-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    disabled={deleteRekonsiliasiMutation.isPending}
                                                    onClick={() => deleteRekonsiliasiMutation.mutate(item.idObat)}
                                                    aria-label={`Hapus ${item.namaObat}`}
                                                >
                                                    <Trash2 className="size-3.5 text-destructive" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell
                                            colSpan={4}
                                            className="py-4 text-center text-xs text-muted-foreground"
                                        >
                                            Belum ada daftar obat rekonsiliasi
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                )}
            </Card>

            <SectionObserver
                id="pengkajian-keperawatan-riwayat-alergi"
                root={scrollRoot}
                onActive={onActiveSectionChange}
            >
                <PengkajianKeperawatanSection noRm={rmId} medisId={medisId} registerGetter={registerPengkajianGetter} />
            </SectionObserver>

            <SectionObserver id="risiko-jatuh-nyeri-edukasi" root={scrollRoot} onActive={onActiveSectionChange}>
                <RisikoJatuhDewasaSection
                    noRm={rmId}
                    medisId={medisId}
                    umurPasien={sp.get('umur') ?? ''}
                    poliId={sp.get('poli-id') ?? ''}
                    risikoJatuh={risikoJatuh}
                    setRisikoJatuh={setRisikoJatuh}
                    registerGetter={registerRisikoGetter}
                    resikoTinggi={resikoTinggi}
                    onKondisiKhususChange={(checked) => setResikoTinggi(checked)}
                />
            </SectionObserver>

            <SectionObserver id="tindakan-diagnosa-keperawatan" root={scrollRoot} onActive={onActiveSectionChange}>
                <Card className="gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <ClipboardCheck className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-medium">
                                Tindakan Keperawatan Mandiri &amp; Diagnosis Keperawatan
                            </CardTitle>
                            <span className="text-[11px] text-muted-foreground">
                                {isFetchingAsesmen ? 'Memuat...' : `${diagnosaList.length} Diagnosa`}
                            </span>
                        </div>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label="Toggle Tindakan & Diagnosa">
                            <ChevronUp className="size-4 text-muted-foreground" />
                        </Button>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 divide-y p-0 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                        <div className="space-y-3 p-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="block text-xs font-medium text-foreground">
                                    Tindakan keperawatan mandiri
                                </span>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    disabled={!medisId || saveTindakanMutation.isPending}
                                    onClick={() => saveTindakanMutation.mutate()}
                                    className="h-7 px-2.5 text-xs"
                                >
                                    {saveTindakanMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="uraian-tindakan" className="text-xs font-medium">
                                    Uraian tindakan
                                </Label>
                                <Textarea
                                    id="uraian-tindakan"
                                    value={tindakanMandiri}
                                    onChange={(e) => setTindakanMandiri(e.target.value)}
                                    placeholder={isFetchingAsesmen ? 'Memuat tindakan...' : 'Anamnesa'}
                                    className="min-h-20 text-xs"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="catatan-masalah" className="text-xs font-medium">
                                    Catatan masalah keperawatan
                                </Label>
                                <Input
                                    id="catatan-masalah"
                                    placeholder="Catatan tambahan masalah keperawatan"
                                    className="h-8 text-xs"
                                />
                            </div>
                        </div>

                        <div className="space-y-3 p-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-foreground">Diagnosis keperawatan</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsAddingDiagnosa((prev) => !prev)
                                        setDiagnosaError('')
                                    }}
                                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-emerald-700 hover:underline"
                                >
                                    {isAddingDiagnosa ? (
                                        <>
                                            <X className="size-3" />
                                            Tutup
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="size-3" />
                                            Tambah
                                        </>
                                    )}
                                </button>
                            </div>

                            {isAddingDiagnosa && (
                                <div className="space-y-2 rounded-md border p-2.5">
                                    <Input
                                        value={keywordDiagnosa}
                                        onChange={(e) => setKeywordDiagnosa(e.target.value)}
                                        placeholder="Cari kode atau nama diagnosa keperawatan..."
                                        className="h-8 text-xs"
                                    />
                                    {diagnosaError && <p className="text-[11px] text-destructive">{diagnosaError}</p>}
                                    <div className="max-h-40 overflow-y-auto rounded border">
                                        {isFetchingMaster ? (
                                            <p className="p-2 text-center text-[11px] text-muted-foreground">
                                                Mencari master diagnosa...
                                            </p>
                                        ) : masterDiagnosaList.length === 0 ? (
                                            <p className="p-2 text-center text-[11px] text-muted-foreground">
                                                Diagnosa tidak ditemukan
                                            </p>
                                        ) : (
                                            masterDiagnosaList.map((item) => (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    disabled={addDiagnosaMutation.isPending}
                                                    onClick={() => addDiagnosaMutation.mutate(item)}
                                                    className="flex w-full cursor-pointer items-center justify-between gap-2 border-b px-2.5 py-1.5 text-left text-xs last:border-b-0 hover:bg-muted/60"
                                                >
                                                    <span className="font-medium">{item.name}</span>
                                                    <span className="shrink-0 text-[11px] text-muted-foreground">
                                                        {item.kodeDiagnosa || item.id}
                                                    </span>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}

                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="h-8 w-24 px-2 text-xs font-medium text-muted-foreground">
                                            Kode
                                        </TableHead>
                                        <TableHead className="h-8 px-2 text-xs font-medium text-muted-foreground">
                                            Diagnosis
                                        </TableHead>
                                        {diagnosaList.length > 0 && <TableHead className="h-8 w-8 px-1" />}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {diagnosaList.length > 0 ? (
                                        diagnosaList.map((item) => (
                                            <TableRow key={item.seqNo}>
                                                <TableCell className="px-2 py-2 text-xs font-medium">
                                                    {item.penyakitId || item.seqNo}
                                                </TableCell>
                                                <TableCell className="px-2 py-2 text-xs">{item.diagnosa}</TableCell>
                                                <TableCell className="px-1 py-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-xs"
                                                        disabled={deleteDiagnosaMutation.isPending}
                                                        onClick={() => deleteDiagnosaMutation.mutate(item.seqNo)}
                                                        aria-label={`Hapus ${item.diagnosa}`}
                                                    >
                                                        <Trash2 className="size-3.5 text-destructive" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={2}
                                                className="py-5 text-center text-xs text-muted-foreground"
                                            >
                                                Belum ada diagnosis keperawatan yang dipilih
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </SectionObserver>

            <SectionObserver
                id="asesmen-psikologis-psikososial-ekonomi"
                root={scrollRoot}
                onActive={onActiveSectionChange}
            >
                <AsesmenPsikologisSection noRm={rmId} medisId={medisId} registerGetter={registerPsikologisGetter} />
            </SectionObserver>

            <SectionObserver id="pengkajian-spiritual-tambahan" root={scrollRoot} onActive={onActiveSectionChange}>
                <PengkajianSpiritualSection noRm={rmId} medisId={medisId} registerGetter={registerSpiritualGetter} />
            </SectionObserver>

            <SectionObserver id="asesmen-lanjutan-pencegahan-risiko" root={scrollRoot} onActive={onActiveSectionChange}>
                <AsesmenLanjutanSection
                    noRm={rmId}
                    medisId={medisId}
                    risikoJatuh={risikoJatuh}
                    setRisikoJatuh={setRisikoJatuh}
                    registerGetter={registerAsesmenLanjutanGetter}
                />
            </SectionObserver>
        </div>
    )
}
