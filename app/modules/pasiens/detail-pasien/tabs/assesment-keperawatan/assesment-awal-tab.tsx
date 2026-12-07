import {
    ArrowDownToLine,
    Baby,
    Brain,
    ChevronDown,
    ChevronUp,
    ClipboardCheck,
    HeartHandshake,
    Pill,
    Plus,
    Save,
    ShieldAlert,
    Sparkles,
    Stethoscope,
    Trash2,
    User,
    UserCheck,
    X,
} from 'lucide-react'
import { useCallback, useRef, useState, type ReactNode } from 'react'
import { useOnInView } from 'react-intersection-observer'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import { cn, logFn } from '~/lib/utils'
import {
    ASESMEN_AWAL_SECTION_IDS,
    SECTION_OBSERVER_THRESHOLDS,
    flaccGroups,
    nipsGroups,
    wongBakerOptions,
} from './consts'
import type {
    AsesmenAwalSectionId,
    AsesmenLanjutanState,
    HeaderPasienState,
    MetodeSkalaNyeri,
    NyeriEdukasiState,
    PengkajianKeperawatanState,
    PsikososialState,
    RisikoJatuhState,
    SkriningGiziState,
    SpiritualState,
    TindakanDiagnosaState,
} from './types'

type ObservedSectionProps = {
    id: AsesmenAwalSectionId
    root: Element | null
    onIntersectionChange: (id: AsesmenAwalSectionId, entry: IntersectionObserverEntry) => void
    children: ReactNode
}

function ObservedSection({ id, root, onIntersectionChange, children }: ObservedSectionProps) {
    const ref = useOnInView(
        (_inView, entry) => {
            onIntersectionChange(id, entry)
        },
        {
            root,
            threshold: SECTION_OBSERVER_THRESHOLDS,
        },
    )

    return (
        <section ref={ref} id={id} className="scroll-mt-3">
            {children}
        </section>
    )
}

type AssesmentKeperawatanTabProps = {
    scrollRoot?: Element | null
    onActiveSectionChange?: (sectionId: AsesmenAwalSectionId) => void
}

function getCalculatedScore(state: NyeriEdukasiState): {
    score: number
    statusText: string
} {
    if (state.metodeSkala === 'Numeric') {
        const parsed = Number(state.numericScore)
        const hasValue = state.numericScore.trim() !== '' && !Number.isNaN(parsed)
        const score = hasValue ? Math.max(0, Math.min(10, parsed)) : 0
        return {
            score,
            statusText: hasValue ? (score === 0 ? 'Tidak Nyeri' : 'Nyeri') : 'Pilih Skala',
        }
    }

    if (state.metodeSkala === 'Wong-Baker') {
        const option = wongBakerOptions.find((o) => o.score === state.wongBakerScore)
        const label = option ? option.label.split(' - ')[1] : 'Tidak Sakit'
        return {
            score: state.wongBakerScore,
            statusText: label,
        }
    }

    if (state.metodeSkala === 'FLACC') {
        const score =
            state.flacc.face + state.flacc.legs + state.flacc.activity + state.flacc.cry + state.flacc.consolability
        return {
            score,
            statusText: score === 0 ? 'Tidak Nyeri' : 'Ada Nyeri',
        }
    }

    const score =
        state.nips.facialExpression +
        state.nips.cry +
        state.nips.breathingPatterns +
        state.nips.arms +
        state.nips.legs +
        state.nips.stateOfArousal

    return {
        score,
        statusText: score === 0 ? 'Tidak Perlu Intervensi' : 'Perlu Intervensi',
    }
}

export default function AssesmentKeperawatanTab({
    scrollRoot = null,
    onActiveSectionChange,
}: AssesmentKeperawatanTabProps = {}) {
    const sectionEntriesRef = useRef(new Map<AsesmenAwalSectionId, IntersectionObserverEntry>())

    const handleSectionIntersection = useCallback(
        (id: AsesmenAwalSectionId, entry: IntersectionObserverEntry) => {
            sectionEntriesRef.current.set(id, entry)

            const intersecting = ASESMEN_AWAL_SECTION_IDS.filter(
                (sectionId) => sectionEntriesRef.current.get(sectionId)?.isIntersecting,
            )
            if (intersecting.length === 0) return

            let nextActive: AsesmenAwalSectionId = intersecting[0]
            if (scrollRoot && scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 4) {
                nextActive = intersecting[intersecting.length - 1]
            } else {
                for (const sectionId of intersecting) {
                    const sectionEntry = sectionEntriesRef.current.get(sectionId)
                    if (!sectionEntry) continue
                    const rootTop = sectionEntry.rootBounds?.top ?? 0
                    const rootHeight = sectionEntry.rootBounds?.height ?? 0
                    const anchorOffset = Math.min(120, rootHeight * 0.25)
                    if (sectionEntry.boundingClientRect.top <= rootTop + anchorOffset) {
                        nextActive = sectionId
                    }
                }
            }

            onActiveSectionChange?.(nextActive)
        },
        [onActiveSectionChange, scrollRoot],
    )

    const [headerPasien, setHeaderPasien] = useState<HeaderPasienState>({
        namaPasien: 'Pasien Tanpa Nama',
        noRm: '135157',
        umur: '25 Thn',
        subJudul: 'Asesmen Awal Keperawatan · RJ',
        triase: 'Triase Standar',
        risikoTinggi: false,
        riwayatPengobatan: false,
        rekonsiliasiAktif: false,
    })

    const [pengkajian, setPengkajian] = useState<PengkajianKeperawatanState>({
        keluhanUtama: '',
        riwayatSekarang: '',
        rpdList: [],
        isAddingRpd: true,
        rpdPenyakit: '',
        rpdKeterangan: '',
        rpkList: [],
        isAddingRpk: false,
        rpkPenyakit: '',
        rpkKeterangan: '',
        alergiList: [],
        isAddingAlergi: false,
        alergiNama: '',
        alergiPemicu: '',
        alergiKet: '',
        metodeAnamnesa: 'Auto Anamnesa',
        alatBantu: 'Tidak',
        cacatAdl: 'Tidak',
    })

    const [risikoJatuh, setRisikoJatuh] = useState<RisikoJatuhState>({
        pegangPenopang: false,
        berjalanTidakSeimbang: false,
        langkahPencegahan: '',
    })

    const [skriningGizi, setSkriningGizi] = useState<SkriningGiziState>({
        terlihatKurus: false,
        pakaianLonggar: false,
        kehilanganBb: false,
        penurunanAsupan: false,
        lemahLelah: false,
        penyakitPerubahanMakan: false,
        kondisiKhusus: false,
        rujukAhliGizi: false,
    })

    const [nyeriEdukasi, setNyeriEdukasi] = useState<NyeriEdukasiState>({
        tampilkanPanelNyeri: false,
        keluhanNyeri: 'Tidak Nyeri',
        skorNyeri: 0,
        kebutuhanEdukasi: 'Tidak Ada',
        modalNyeriOpen: false,
        metodeSkala: 'Numeric',
        numericScore: '',
        wongBakerScore: 0,
        flacc: {
            face: 0,
            legs: 0,
            activity: 0,
            cry: 0,
            consolability: 0,
        },
        nips: {
            facialExpression: 0,
            cry: 0,
            breathingPatterns: 0,
            arms: 0,
            legs: 0,
            stateOfArousal: 0,
        },
    })

    const [tindakanDiagnosa, setTindakanDiagnosa] = useState<TindakanDiagnosaState>({
        isOpen: true,
        uraianTindakan: 'Anamnesa',
        catatanMasalah: '',
        kodeInput: '-',
        diagnosisInput: '',
        daftarDiagnosa: [],
    })

    const [psikososial, setPsikososial] = useState<PsikososialState>({
        isOpen: true,
        emosi: 'Tenang',
        kecenderunganBunuhDiri: false,
        masalahPerilaku: false,
        hubunganKeluargaBaik: true,
        tempatTinggal: 'Keluarga',
        bimbinganSpiritual: true,
        bimbinganIbadah: true,
        nilaiKebudayaanKhusus: false,
        statusEkonomi: 'Baik',
        riwayatGangguanJiwa: false,
        riwayatKeluargaGangguanJiwa: false,
    })

    const [spiritual, setSpiritual] = useState<SpiritualState>({
        isOpen: true,
        baligh: true,
        halanganIbadah: false,
        thoharohBerwudhu: true,
        posisiSholat: 'Berbaring',
        diagnosisSpiritual: 'Bisa Melakukan Ibadah Standar',
        kondisiEmosionalBerat: false,
        hambatanThoharoh: false,
        hambatanIbadah: false,
        kebutuhanKonseling: false,
        faseTerminal: false,
        kondisiSekaratulMaut: false,
    })

    const [asesmenLanjutan, setAsesmenLanjutan] = useState<AsesmenLanjutanState>({
        subAsesmenAktif: null,
    })

    const isBerisikoJatuh = risikoJatuh.pegangPenopang || risikoJatuh.berjalanTidakSeimbang

    const skorGizi = [
        skriningGizi.terlihatKurus,
        skriningGizi.pakaianLonggar,
        skriningGizi.kehilanganBb,
        skriningGizi.penurunanAsupan,
        skriningGizi.lemahLelah,
        skriningGizi.penyakitPerubahanMakan,
    ].filter(Boolean).length

    const computedNyeri = getCalculatedScore(nyeriEdukasi)

    const handleKeluhanNyeriChange = (value: string) => {
        const nextValue = value === 'Ada Nyeri' ? 'Ada Nyeri' : 'Tidak Nyeri'
        setNyeriEdukasi((prev) => ({
            ...prev,
            keluhanNyeri: nextValue,
            skorNyeri: nextValue === 'Ada Nyeri' ? computedNyeri.score : 0,
            modalNyeriOpen: nextValue === 'Ada Nyeri',
        }))
    }

    const handleSimpanModalNyeri = () => {
        setNyeriEdukasi((prev) => {
            const nextComputed = getCalculatedScore(prev)
            return {
                ...prev,
                skorNyeri: nextComputed.score,
                keluhanNyeri: nextComputed.score > 0 ? 'Ada Nyeri' : prev.keluhanNyeri,
                modalNyeriOpen: false,
            }
        })
    }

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

    function handleSimpanAlergi() {
        if (!pengkajian.alergiNama.trim()) return
        setPengkajian((prev) => ({
            ...prev,
            alergiList: [
                ...prev.alergiList,
                {
                    id: crypto.randomUUID(),
                    alergiInfo: prev.alergiNama.trim(),
                    pemicu: prev.alergiPemicu.trim() || '-',
                    keterangan: prev.alergiKet.trim() || '-',
                },
            ],
            alergiNama: '',
            alergiPemicu: '',
            alergiKet: '',
            isAddingAlergi: false,
        }))
    }

    function handleTarikSubjektifTerakhir() {
        setPengkajian((prev) => ({
            ...prev,
            keluhanUtama: 'Nyeri ulu hati sejak 3 hari lalu disertai mual.',
            riwayatSekarang: 'Keluhan muncul perlahan, memburuk setelah makan porsi besar atau makanan pedas/asam.',
        }))
    }

    function handleToggleRisikoJatuh(field: 'pegangPenopang' | 'berjalanTidakSeimbang', checked: boolean) {
        setRisikoJatuh((prev) => {
            const next = { ...prev, [field]: checked }
            const berisiko = next.pegangPenopang || next.berjalanTidakSeimbang
            return {
                ...next,
                langkahPencegahan: berisiko
                    ? prev.langkahPencegahan ||
                      'Dekatkan bel panggil, pasang pengaman tempat tidur, orientasi lingkungan, dan dampingi saat mobilisasi.'
                    : '',
            }
        })
    }

    function handleTambahDiagnosa() {
        if (!tindakanDiagnosa.diagnosisInput.trim()) return
        setTindakanDiagnosa((prev) => ({
            ...prev,
            daftarDiagnosa: [
                ...prev.daftarDiagnosa,
                {
                    id: crypto.randomUUID(),
                    kode: prev.kodeInput.trim() || '-',
                    diagnosis: prev.diagnosisInput.trim(),
                },
            ],
            kodeInput: '-',
            diagnosisInput: '',
        }))
    }

    function handleSimpanAsesmen() {
        logFn()({
            headerPasien,
            pengkajian,
            risikoJatuh,
            skriningGizi,
            nyeriEdukasi,
            tindakanDiagnosa,
            psikososial,
            spiritual,
            asesmenLanjutan,
        })
    }

    return (
        <div className="space-y-3 text-xs">
            {/* 0. HEADER IDENTITAS PASIEN & AKSI CEPAT */}
            <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                <CardContent className="flex flex-wrap items-center justify-between gap-2 p-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <User className="size-4" />
                        <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-semibold text-foreground">{headerPasien.namaPasien}</span>
                                <span className="font-mono text-[11px] font-semibold text-emerald-700">
                                    RM: {headerPasien.noRm}
                                </span>
                                <span className="text-[11px] text-muted-foreground">{headerPasien.umur}</span>
                                <Badge
                                    variant="outline"
                                    className="rounded-md border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                                >
                                    {headerPasien.triase}
                                </Badge>
                            </div>
                            <p className="text-[11px] text-muted-foreground">{headerPasien.subJudul}</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1.5">
                            <Checkbox
                                id="hdr-risiko-tinggi"
                                checked={headerPasien.risikoTinggi}
                                onCheckedChange={(v) =>
                                    setHeaderPasien((prev) => ({ ...prev, risikoTinggi: v === true }))
                                }
                                className="cursor-pointer"
                            />
                            <Label htmlFor="hdr-risiko-tinggi" className="cursor-pointer text-xs font-medium">
                                Risiko Tinggi
                            </Label>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <Checkbox
                                id="hdr-riwayat-pengobatan"
                                checked={headerPasien.riwayatPengobatan}
                                onCheckedChange={(v) =>
                                    setHeaderPasien((prev) => ({ ...prev, riwayatPengobatan: v === true }))
                                }
                                className="cursor-pointer"
                            />
                            <Label htmlFor="hdr-riwayat-pengobatan" className="cursor-pointer text-xs font-medium">
                                Riwayat Pengobatan
                            </Label>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() =>
                                setHeaderPasien((prev) => ({
                                    ...prev,
                                    rekonsiliasiAktif: !prev.rekonsiliasiAktif,
                                }))
                            }
                            className={cn(
                                'h-7 gap-1.5 bg-background px-2.5 text-xs font-medium',
                                headerPasien.rekonsiliasiAktif &&
                                    'border-emerald-500 bg-emerald-50/70 text-emerald-800',
                            )}
                        >
                            <Pill className="size-3.5 text-emerald-700" />
                            Rekonsiliasi Obat
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* 1. PENGKAJIAN KEPERAWATAN & RIWAYAT ALERGI */}
            <ObservedSection
                id="pengkajian-keperawatan-riwayat-alergi"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-start justify-between gap-2 px-2 py-2">
                        <div className="flex items-start gap-2.5">
                            <ClipboardCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <div className="space-y-0.5">
                                <CardTitle className="text-sm font-semibold">
                                    Pengkajian Keperawatan &amp; Riwayat Alergi
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Anamnesa subjektif, riwayat penyakit, alergi, dan status fungsional pasien
                                </CardDescription>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={handleTarikSubjektifTerakhir}
                            className="h-6 shrink-0 border-emerald-200/80 bg-emerald-50/70 px-2.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100/70"
                        >
                            Subjektif Terakhir
                        </Button>
                    </CardHeader>

                    <CardContent className="space-y-3 p-2 text-xs">
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            <div className="space-y-1.5 rounded-lg border bg-muted/30 p-3">
                                <Label htmlFor="keluhan-utama" className="text-xs font-semibold">
                                    Keluhan Utama <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="keluhan-utama"
                                    value={pengkajian.keluhanUtama}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, keluhanUtama: e.target.value }))
                                    }
                                    placeholder="Tuliskan keluhan utama pasien..."
                                    className="min-h-20 resize-y bg-background text-xs"
                                />
                            </div>

                            <div className="space-y-1.5 rounded-lg border bg-muted/30 p-3">
                                <Label htmlFor="riwayat-sekarang" className="text-xs font-semibold">
                                    Riwayat Penyakit Sekarang <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="riwayat-sekarang"
                                    value={pengkajian.riwayatSekarang}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, riwayatSekarang: e.target.value }))
                                    }
                                    placeholder="Tuliskan kronologi riwayat penyakit sekarang..."
                                    className="min-h-20 resize-y bg-background text-xs"
                                />
                            </div>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            {/* Riwayat Penyakit Dahulu */}
                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-foreground">
                                        Riwayat Penyakit Dahulu
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPengkajian((prev) => ({
                                                    ...prev,
                                                    rpdList: [
                                                        {
                                                            id: 'rpd-1',
                                                            penyakit: 'Gastritis Erosif',
                                                            keterangan: 'Riwayat pengobatan rawat jalan 2025',
                                                        },
                                                    ],
                                                }))
                                            }
                                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-amber-700 hover:underline"
                                        >
                                            <ArrowDownToLine className="size-3" />
                                            Tarik data
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpd: true }))}
                                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-emerald-700 hover:underline"
                                        >
                                            <Plus className="size-3" />
                                            Tambah
                                        </button>
                                    </div>
                                </div>

                                {pengkajian.isAddingRpd && (
                                    <div className="flex flex-wrap items-center gap-1.5 rounded-md">
                                        <Input
                                            value={pengkajian.rpdPenyakit}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, rpdPenyakit: e.target.value }))
                                            }
                                            placeholder="Nama penyakit..."
                                            className="h-7 min-w-36 flex-1 border-emerald-300/80 bg-background text-xs"
                                        />
                                        <Input
                                            value={pengkajian.rpdKeterangan}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, rpdKeterangan: e.target.value }))
                                            }
                                            placeholder="Keterangan..."
                                            className="h-7 min-w-36 flex-1 bg-background text-xs"
                                        />
                                        <Button
                                            type="button"
                                            size="xs"
                                            onClick={handleSimpanRpd}
                                            className="h-7 bg-primary px-2.5 text-[11px] text-white hover:bg-emerald-800"
                                        >
                                            Simpan
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-xs"
                                            onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpd: false }))}
                                            aria-label="Tutup form RPD"
                                            className="size-7 bg-background"
                                        >
                                            <X className="size-3.5" />
                                        </Button>
                                    </div>
                                )}

                                <div className="overflow-hidden rounded-md border border-emerald-200/70 bg-background">
                                    <Table>
                                        <TableHeader className="bg-emerald-50/60">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Penyakit
                                                </TableHead>
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Keterangan
                                                </TableHead>
                                                {pengkajian.rpdList.length > 0 && (
                                                    <TableHead className="h-8 w-8 px-1" />
                                                )}
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {pengkajian.rpdList.length > 0 ? (
                                                pengkajian.rpdList.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-3 py-2 text-xs font-medium">
                                                            {item.penyakit}
                                                        </TableCell>
                                                        <TableCell className="px-3 py-2 text-xs text-muted-foreground">
                                                            {item.keterangan}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-2">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                onClick={() =>
                                                                    setPengkajian((prev) => ({
                                                                        ...prev,
                                                                        rpdList: prev.rpdList.filter(
                                                                            (r) => r.id !== item.id,
                                                                        ),
                                                                    }))
                                                                }
                                                                aria-label="Hapus riwayat"
                                                            >
                                                                <Trash2 className="size-3.5 text-muted-foreground" />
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
                                                        Belum ada riwayat penyakit dahulu
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>

                            {/* Riwayat Penyakit Keluarga */}
                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-foreground">
                                        Riwayat Penyakit Keluarga
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPengkajian((prev) => ({
                                                    ...prev,
                                                    rpkList: [
                                                        {
                                                            id: 'rpk-1',
                                                            penyakit: 'Hipertensi',
                                                            keterangan: 'Ayah kandung',
                                                        },
                                                    ],
                                                }))
                                            }
                                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-amber-700 hover:underline"
                                        >
                                            <ArrowDownToLine className="size-3" />
                                            Tarik data
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpk: true }))}
                                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-emerald-700 hover:underline"
                                        >
                                            <Plus className="size-3" />
                                            Tambah
                                        </button>
                                    </div>
                                </div>

                                {pengkajian.isAddingRpk && (
                                    <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-emerald-200/80 bg-emerald-50/40 p-2">
                                        <Input
                                            value={pengkajian.rpkPenyakit}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, rpkPenyakit: e.target.value }))
                                            }
                                            placeholder="Nama penyakit..."
                                            className="h-7 min-w-36 flex-1 bg-background text-xs"
                                        />
                                        <Input
                                            value={pengkajian.rpkKeterangan}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, rpkKeterangan: e.target.value }))
                                            }
                                            placeholder="Keterangan..."
                                            className="h-7 min-w-36 flex-1 bg-background text-xs"
                                        />
                                        <Button
                                            type="button"
                                            size="xs"
                                            onClick={handleSimpanRpk}
                                            className="h-7 bg-primary px-2.5 text-[11px] text-white hover:bg-emerald-800"
                                        >
                                            Simpan
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-xs"
                                            onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpk: false }))}
                                            aria-label="Tutup form RPK"
                                            className="size-7 bg-background"
                                        >
                                            <X className="size-3.5" />
                                        </Button>
                                    </div>
                                )}

                                <div className="overflow-hidden rounded-md border border-emerald-200/70 bg-background">
                                    <Table>
                                        <TableHeader className="bg-emerald-50/60">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Penyakit
                                                </TableHead>
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Keterangan
                                                </TableHead>
                                                {pengkajian.rpkList.length > 0 && (
                                                    <TableHead className="h-8 w-8 px-1" />
                                                )}
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {pengkajian.rpkList.length > 0 ? (
                                                pengkajian.rpkList.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-3 py-2 text-xs font-medium">
                                                            {item.penyakit}
                                                        </TableCell>
                                                        <TableCell className="px-3 py-2 text-xs text-muted-foreground">
                                                            {item.keterangan}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-2">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                onClick={() =>
                                                                    setPengkajian((prev) => ({
                                                                        ...prev,
                                                                        rpkList: prev.rpkList.filter(
                                                                            (r) => r.id !== item.id,
                                                                        ),
                                                                    }))
                                                                }
                                                                aria-label="Hapus riwayat keluarga"
                                                            >
                                                                <Trash2 className="size-3.5 text-muted-foreground" />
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
                                                        Belum ada riwayat penyakit keluarga
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            {/* Alergi dan Informasi Lain */}
                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-foreground">
                                        Alergi dan Informasi Lain
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPengkajian((prev) => ({
                                                    ...prev,
                                                    alergiList: [
                                                        {
                                                            id: 'alergi-1',
                                                            alergiInfo: 'Alergi Obat',
                                                            pemicu: 'Amoxicillin',
                                                            keterangan: 'Ruam kulit & gatal',
                                                        },
                                                    ],
                                                }))
                                            }
                                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-amber-700 hover:underline"
                                        >
                                            <ArrowDownToLine className="size-3" />
                                            Tarik data
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPengkajian((prev) => ({ ...prev, isAddingAlergi: true }))}
                                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-emerald-700 hover:underline"
                                        >
                                            <Plus className="size-3" />
                                            Tambah
                                        </button>
                                    </div>
                                </div>

                                {pengkajian.isAddingAlergi && (
                                    <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-emerald-200/80 bg-emerald-50/40 p-2">
                                        <Input
                                            value={pengkajian.alergiNama}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, alergiNama: e.target.value }))
                                            }
                                            placeholder="Alergi / Info..."
                                            className="h-7 min-w-28 flex-1 bg-background text-xs"
                                        />
                                        <Input
                                            value={pengkajian.alergiPemicu}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, alergiPemicu: e.target.value }))
                                            }
                                            placeholder="Pemicu..."
                                            className="h-7 min-w-28 flex-1 bg-background text-xs"
                                        />
                                        <Input
                                            value={pengkajian.alergiKet}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, alergiKet: e.target.value }))
                                            }
                                            placeholder="Keterangan..."
                                            className="h-7 min-w-28 flex-1 bg-background text-xs"
                                        />
                                        <Button
                                            type="button"
                                            size="xs"
                                            onClick={handleSimpanAlergi}
                                            className="h-7 bg-primary px-2.5 text-[11px] text-white hover:bg-emerald-800"
                                        >
                                            Simpan
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-xs"
                                            onClick={() =>
                                                setPengkajian((prev) => ({ ...prev, isAddingAlergi: false }))
                                            }
                                            aria-label="Tutup form alergi"
                                            className="size-7 bg-background"
                                        >
                                            <X className="size-3.5" />
                                        </Button>
                                    </div>
                                )}

                                <div className="overflow-hidden rounded-md border border-emerald-200/70 bg-background">
                                    <Table>
                                        <TableHeader className="bg-emerald-50/60">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Alergi / Info
                                                </TableHead>
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Pemicu
                                                </TableHead>
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Keterangan
                                                </TableHead>
                                                {pengkajian.alergiList.length > 0 && (
                                                    <TableHead className="h-8 w-8 px-1" />
                                                )}
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {pengkajian.alergiList.length > 0 ? (
                                                pengkajian.alergiList.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-3 py-2 text-xs font-medium">
                                                            {item.alergiInfo}
                                                        </TableCell>
                                                        <TableCell className="px-3 py-2 text-xs">
                                                            {item.pemicu}
                                                        </TableCell>
                                                        <TableCell className="px-3 py-2 text-xs text-muted-foreground">
                                                            {item.keterangan}
                                                        </TableCell>
                                                        <TableCell className="px-1 py-2">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                onClick={() =>
                                                                    setPengkajian((prev) => ({
                                                                        ...prev,
                                                                        alergiList: prev.alergiList.filter(
                                                                            (r) => r.id !== item.id,
                                                                        ),
                                                                    }))
                                                                }
                                                                aria-label="Hapus alergi"
                                                            >
                                                                <Trash2 className="size-3.5 text-muted-foreground" />
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow className="hover:bg-transparent">
                                                    <TableCell
                                                        colSpan={3}
                                                        className="py-5 text-center text-xs text-muted-foreground"
                                                    >
                                                        Belum ada catatan alergi atau informasi lain
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>

                            {/* Metode Anamnesa */}
                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                                <span className="block text-xs font-semibold text-foreground">Metode Anamnesa</span>
                                <Tabs
                                    value={pengkajian.metodeAnamnesa}
                                    onValueChange={(v) =>
                                        setPengkajian((prev) => ({
                                            ...prev,
                                            metodeAnamnesa: v as PengkajianKeperawatanState['metodeAnamnesa'],
                                        }))
                                    }
                                >
                                    <TabsList className="h-8 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                        {(['Auto Anamnesa', 'Allo Anamnesa'] as const).map((metode) => (
                                            <TabsTrigger
                                                key={metode}
                                                value={metode}
                                                className="h-6 cursor-pointer px-2.5 text-xs"
                                            >
                                                {metode}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </Tabs>
                            </div>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            {/* Alat Bantu */}
                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                                <span className="block text-xs font-semibold text-foreground">Alat Bantu</span>
                                <Tabs
                                    value={pengkajian.alatBantu}
                                    onValueChange={(v) =>
                                        setPengkajian((prev) => ({
                                            ...prev,
                                            alatBantu: v as PengkajianKeperawatanState['alatBantu'],
                                        }))
                                    }
                                >
                                    <TabsList className="grid h-8 w-full grid-cols-3 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                        {(['Tidak', 'Tongkat', 'Kursi Roda'] as const).map((item) => (
                                            <TabsTrigger
                                                key={item}
                                                value={item}
                                                className="h-6 cursor-pointer px-2.5 text-xs"
                                            >
                                                {item}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </Tabs>
                            </div>

                            {/* Cacat Tubuh & Status Fungsional (ADL) */}
                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
                                <span className="block text-xs font-semibold text-foreground">
                                    Cacat Tubuh &amp; Status Fungsional (ADL)
                                </span>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Tabs
                                        value={pengkajian.cacatAdl}
                                        onValueChange={(v) =>
                                            setPengkajian((prev) => ({
                                                ...prev,
                                                cacatAdl: v as PengkajianKeperawatanState['cacatAdl'],
                                            }))
                                        }
                                    >
                                        <TabsList className="h-8 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                            {(['Tidak', 'Ada'] as const).map((opsi) => (
                                                <TabsTrigger
                                                    key={opsi}
                                                    value={opsi}
                                                    className="h-6 cursor-pointer px-2.5 text-xs"
                                                >
                                                    {opsi}
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className="h-7 border-emerald-200/80 bg-emerald-50/70 px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100/70"
                                    >
                                        Isi ADL
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </ObservedSection>

            {/* 2. RISIKO JATUH DEWASA & SKRINING GIZI */}
            <ObservedSection
                id="risiko-jatuh-dewasa"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {/* Risiko Jatuh Dewasa */}
                    <Card className="flex min-w-0 flex-col gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-start justify-between gap-2 px-2 py-2">
                            <div className="flex items-start gap-2.5">
                                <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <CardTitle className="text-sm font-semibold">
                                        Risiko Jatuh Dewasa (Get Up and Go)
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Penilaian risiko jatuh otomatis mengisi langkah pencegahan
                                    </CardDescription>
                                </div>
                            </div>

                            <Badge
                                variant="outline"
                                className={cn(
                                    'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium',
                                    isBerisikoJatuh
                                        ? 'border-red-200 bg-red-50 text-red-700'
                                        : 'border-emerald-200 bg-emerald-50 text-emerald-700',
                                )}
                            >
                                {isBerisikoJatuh ? 'Berisiko' : 'Tidak Berisiko'}
                            </Badge>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col justify-between gap-3 p-2">
                            <div className="space-y-2.5 rounded-lg border bg-muted/30 p-3 leading-relaxed">
                                <div className="flex items-start gap-2">
                                    <Checkbox
                                        id="rj-penopang"
                                        checked={risikoJatuh.pegangPenopang}
                                        onCheckedChange={(v) => handleToggleRisikoJatuh('pegangPenopang', v === true)}
                                        className="mt-0.5 cursor-pointer"
                                    />
                                    <Label htmlFor="rj-penopang" className="cursor-pointer text-xs font-normal">
                                        Apakah pasien memegang pinggiran kursi/meja/benda lain sebagai penopang saat
                                        akan duduk?
                                    </Label>
                                </div>

                                <div className="flex items-start gap-2">
                                    <Checkbox
                                        id="rj-seimbang"
                                        checked={risikoJatuh.berjalanTidakSeimbang}
                                        onCheckedChange={(v) =>
                                            handleToggleRisikoJatuh('berjalanTidakSeimbang', v === true)
                                        }
                                        className="mt-0.5 cursor-pointer"
                                    />
                                    <Label htmlFor="rj-seimbang" className="cursor-pointer text-xs font-normal">
                                        Cara berjalan pasien saat akan duduk di kursi. Apakah pasien tampak tidak
                                        seimbang/sempoyongan/limbung?
                                    </Label>
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3">
                                <div className="space-y-0.5">
                                    <p className="font-semibold text-emerald-900">Kesimpulan Risiko Jatuh</p>
                                    <p className="text-[11px] text-emerald-800/80">
                                        {isBerisikoJatuh
                                            ? 'Ditemukan indikasi risiko jatuh, langkah pencegahan diaktifkan.'
                                            : 'Tidak ditemukan indikasi risiko jatuh saat pengkajian awal.'}
                                    </p>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium',
                                        isBerisikoJatuh
                                            ? 'border-red-200 bg-red-50 text-red-700'
                                            : 'border-emerald-200 bg-background text-emerald-700',
                                    )}
                                >
                                    {isBerisikoJatuh ? 'Berisiko' : 'Tidak Berisiko'}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Skrining Gizi pada Dewasa */}
                    <Card className="flex min-w-0 flex-col gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-start justify-between gap-2 px-2 py-2">
                            <div className="flex items-start gap-2.5">
                                <Stethoscope className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <CardTitle className="text-sm font-semibold">Skrining Gizi pada Dewasa</CardTitle>
                                    <CardDescription className="text-xs">
                                        Kriteria penilaian gizi pasien usia 17 tahun ke atas
                                    </CardDescription>
                                </div>
                            </div>

                            <Badge
                                variant="outline"
                                className="shrink-0 rounded-md border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                            >
                                Skor: {skorGizi}
                            </Badge>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col gap-2.5 p-2">
                            <div className="space-y-2 rounded-lg border bg-muted/30 p-3 leading-relaxed">
                                {(
                                    [
                                        ['terlihatKurus', 'Apakah pasien terlihat kurus?'],
                                        ['pakaianLonggar', 'Apakah pakaian anda terasa lebih longgar?'],
                                        [
                                            'kehilanganBb',
                                            'Apakah akhir-akhir ini anda kehilangan berat badan secara tidak sengaja (3-6 bulan terakhir)?',
                                        ],
                                        [
                                            'penurunanAsupan',
                                            'Apakah anda mengalami penurunan asupan makan selama 1 minggu terakhir?',
                                        ],
                                        ['lemahLelah', 'Apakah anda merasakan lemah, lelah, tidak bertenaga?'],
                                        [
                                            'penyakitPerubahanMakan',
                                            'Apakah anda menderita penyakit yang mengakibatkan adanya perubahan jumlah/jenis makanan yang anda makan?',
                                        ],
                                    ] as const
                                ).map(([key, text]) => (
                                    <div key={key} className="flex items-start gap-2">
                                        <Checkbox
                                            id={`gizi-${key}`}
                                            checked={skriningGizi[key]}
                                            onCheckedChange={(v) =>
                                                setSkriningGizi((prev) => ({ ...prev, [key]: v === true }))
                                            }
                                            className="mt-0.5 cursor-pointer"
                                        />
                                        <Label htmlFor={`gizi-${key}`} className="cursor-pointer text-xs font-normal">
                                            {text}
                                        </Label>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3">
                                <div className="space-y-0.5">
                                    <p className="font-semibold text-emerald-900">
                                        {skorGizi >= 2
                                            ? 'Pasien berisiko malnutrisi'
                                            : 'Pasien tidak berisiko malnutrisi'}
                                    </p>
                                    <p className="text-[11px] text-emerald-800/80">
                                        {skorGizi >= 2
                                            ? 'Disarankan rujuk ke ahli gizi untuk asesmen gizi lanjutan.'
                                            : 'Pasien tidak beresiko malnutrisi, tidak dirujuk ahli gizi untuk dilanjutkan asesmen gizi'}
                                    </p>
                                </div>
                                <Badge
                                    variant="outline"
                                    className="shrink-0 rounded-md border-emerald-200 bg-background px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                                >
                                    {skorGizi >= 2 ? 'Perlu Perhatian' : 'Aman'}
                                </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 px-1">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="gizi-khusus"
                                        checked={skriningGizi.kondisiKhusus}
                                        onCheckedChange={(v) =>
                                            setSkriningGizi((prev) => ({ ...prev, kondisiKhusus: v === true }))
                                        }
                                        className="cursor-pointer"
                                    />
                                    <Label htmlFor="gizi-khusus" className="cursor-pointer text-xs font-normal">
                                        Pasien Kondisi Khusus
                                    </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="gizi-rujuk"
                                        checked={skriningGizi.rujukAhliGizi}
                                        onCheckedChange={(v) =>
                                            setSkriningGizi((prev) => ({ ...prev, rujukAhliGizi: v === true }))
                                        }
                                        className="cursor-pointer"
                                    />
                                    <Label htmlFor="gizi-rujuk" className="cursor-pointer text-xs font-normal">
                                        Rekomendasi Rujuk Ahli Gizi
                                    </Label>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </ObservedSection>

            {/* 3. PENGKAJIAN NYERI & KEBUTUHAN EDUKASI */}
            <ObservedSection
                id="pengkajian-nyeri-kebutuhan-edukasi"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-start justify-between gap-2 px-2 py-2">
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">
                                Pengkajian Nyeri &amp; Kebutuhan Edukasi
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Penilaian keluhan nyeri dan informasi edukasi pasien
                            </CardDescription>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() =>
                                setNyeriEdukasi((prev) => ({
                                    ...prev,
                                    tampilkanPanelNyeri: !prev.tampilkanPanelNyeri,
                                }))
                            }
                            className="h-6 shrink-0 border-emerald-200/80 bg-emerald-50/70 px-2.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100/70"
                        >
                            {nyeriEdukasi.tampilkanPanelNyeri ? 'Sembunyikan Nyeri' : 'Tampilkan Nyeri'}
                        </Button>
                    </CardHeader>

                    <CardContent className="space-y-2.5 p-2">
                        <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/30 p-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
                            <div className="space-y-1.5">
                                <span className="block font-semibold text-foreground">Keluhan Nyeri</span>
                                <Tabs value={nyeriEdukasi.keluhanNyeri} onValueChange={handleKeluhanNyeriChange}>
                                    <TabsList className="h-8 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                        <TabsTrigger value="Tidak Nyeri" className="h-6 cursor-pointer px-2.5 text-xs">
                                            Tidak Nyeri
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="Ada Nyeri"
                                            onClick={() =>
                                                setNyeriEdukasi((prev) => ({
                                                    ...prev,
                                                    keluhanNyeri: 'Ada Nyeri',
                                                    modalNyeriOpen: true,
                                                }))
                                            }
                                            className="h-6 cursor-pointer px-2.5 text-xs"
                                        >
                                            Ada Nyeri
                                        </TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </div>

                            <Badge
                                variant="outline"
                                className="w-fit rounded-md border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                            >
                                Skor {nyeriEdukasi.skorNyeri} · {nyeriEdukasi.keluhanNyeri}
                            </Badge>

                            <div className="space-y-1.5">
                                <span className="block font-semibold text-foreground">
                                    Kebutuhan Edukasi Pasien &amp; Keluarga
                                </span>
                                <Tabs
                                    value={nyeriEdukasi.kebutuhanEdukasi}
                                    onValueChange={(value) =>
                                        setNyeriEdukasi((prev) => ({
                                            ...prev,
                                            kebutuhanEdukasi: value === 'Ada Kebutuhan' ? 'Ada Kebutuhan' : 'Tidak Ada',
                                        }))
                                    }
                                >
                                    <TabsList className="h-8 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                        <TabsTrigger value="Tidak Ada" className="h-6 cursor-pointer px-2.5 text-xs">
                                            Tidak Ada
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="Ada Kebutuhan"
                                            className="h-6 cursor-pointer px-2.5 text-xs"
                                        >
                                            Ada Kebutuhan
                                        </TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </div>
                        </div>

                        {nyeriEdukasi.tampilkanPanelNyeri && (
                            <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 p-3">
                                <span className="text-xs text-muted-foreground">
                                    Metode aktif:{' '}
                                    <strong className="text-foreground">{nyeriEdukasi.metodeSkala}</strong> · Skor:{' '}
                                    <strong className="text-foreground">{nyeriEdukasi.skorNyeri}</strong>
                                </span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => setNyeriEdukasi((prev) => ({ ...prev, modalNyeriOpen: true }))}
                                    className="h-7 border-emerald-200/80 bg-emerald-50/70 px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100/70"
                                >
                                    Atur Skala Nyeri
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* MODAL METODE SKALA NYERI (NUMERIC, WONG-BAKER, FLACC, NIPS) */}
                <Dialog
                    open={nyeriEdukasi.modalNyeriOpen}
                    onOpenChange={(open) => setNyeriEdukasi((prev) => ({ ...prev, modalNyeriOpen: open }))}
                >
                    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
                        <DialogHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pr-6">
                            <div className="space-y-0.5">
                                <DialogTitle className="text-sm font-semibold">Metode Skala Nyeri</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Pilih instrumen pengukuran nyeri yang sesuai dengan usia dan kondisi pasien
                                </DialogDescription>
                            </div>

                            <Badge
                                variant="outline"
                                className="shrink-0 rounded-md border-amber-300 bg-amber-50/80 px-2.5 py-0.5 text-[11px] font-medium text-amber-700"
                            >
                                Skor {computedNyeri.score} · {computedNyeri.statusText}
                            </Badge>
                        </DialogHeader>

                        <Tabs
                            value={nyeriEdukasi.metodeSkala}
                            onValueChange={(val) =>
                                setNyeriEdukasi((prev) => ({
                                    ...prev,
                                    metodeSkala: val as MetodeSkalaNyeri,
                                }))
                            }
                            className="space-y-3"
                        >
                            <TabsList className="grid w-full grid-cols-4 border border-emerald-200/70 bg-emerald-50/40">
                                {(['Numeric', 'Wong-Baker', 'FLACC', 'NIPS'] as const).map((metode) => (
                                    <TabsTrigger
                                        key={metode}
                                        value={metode}
                                        className="cursor-pointer text-xs font-medium"
                                    >
                                        {metode}
                                    </TabsTrigger>
                                ))}
                            </TabsList>

                            {/* 1. NUMERIC */}
                            <TabsContent value="Numeric" className="mt-0">
                                <div className="flex items-center gap-3 rounded-lg border border-emerald-200/70 bg-muted/20 p-1">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={10}
                                        value={nyeriEdukasi.numericScore}
                                        onChange={(e) =>
                                            setNyeriEdukasi((prev) => ({
                                                ...prev,
                                                numericScore: e.target.value,
                                            }))
                                        }
                                        placeholder="0 - 10"
                                        className="h-8 w-24 border-emerald-300/80 bg-background text-xs"
                                    />
                                    <Label className="text-xs font-medium text-foreground">
                                        Masukkan skor nyeri (0 hingga 10)
                                    </Label>
                                </div>
                            </TabsContent>

                            {/* 2. WONG-BAKER */}
                            <TabsContent value="Wong-Baker" className="mt-0">
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
                                    {wongBakerOptions.map((item) => {
                                        const active = nyeriEdukasi.wongBakerScore === item.score
                                        return (
                                            <button
                                                key={item.score}
                                                type="button"
                                                onClick={() =>
                                                    setNyeriEdukasi((prev) => ({
                                                        ...prev,
                                                        wongBakerScore: item.score,
                                                    }))
                                                }
                                                className={cn(
                                                    'cursor-pointer rounded-md border px-2.5 py-2 text-center text-xs font-medium transition-colors',
                                                    active
                                                        ? 'bg-primary font-semibold text-white'
                                                        : 'border-emerald-200/80 bg-background text-foreground hover:bg-emerald-50/50',
                                                )}
                                            >
                                                {item.label}
                                            </button>
                                        )
                                    })}
                                </div>
                            </TabsContent>

                            {/* 3. FLACC */}
                            <TabsContent value="FLACC" className="mt-0">
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                    {flaccGroups.map((group) => (
                                        <div
                                            key={group.key}
                                            className="space-y-2 rounded-lg border border-emerald-200/70 bg-muted/20 p-3"
                                        >
                                            <p className="text-xs font-semibold text-foreground">{group.title}</p>
                                            <div className="space-y-1.5">
                                                {group.options.map((opt) => {
                                                    const active = nyeriEdukasi.flacc[group.key] === opt.value
                                                    return (
                                                        <button
                                                            key={opt.value}
                                                            type="button"
                                                            onClick={() =>
                                                                setNyeriEdukasi((prev) => ({
                                                                    ...prev,
                                                                    flacc: {
                                                                        ...prev.flacc,
                                                                        [group.key]: opt.value,
                                                                    },
                                                                }))
                                                            }
                                                            className={cn(
                                                                'w-full cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors',
                                                                active
                                                                    ? 'bg-primary font-semibold text-white'
                                                                    : 'border-emerald-200/70 bg-background text-foreground hover:bg-emerald-50/50',
                                                            )}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* 4. NIPS */}
                            <TabsContent value="NIPS" className="mt-0">
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                    {nipsGroups.map((group) => (
                                        <div
                                            key={group.key}
                                            className="space-y-2 rounded-lg border border-emerald-200/70 bg-muted/20 p-3"
                                        >
                                            <p className="text-xs font-semibold text-foreground">{group.title}</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {group.options.map((opt) => {
                                                    const active = nyeriEdukasi.nips[group.key] === opt.value
                                                    return (
                                                        <button
                                                            key={opt.value}
                                                            type="button"
                                                            onClick={() =>
                                                                setNyeriEdukasi((prev) => ({
                                                                    ...prev,
                                                                    nips: {
                                                                        ...prev.nips,
                                                                        [group.key]: opt.value,
                                                                    },
                                                                }))
                                                            }
                                                            className={cn(
                                                                'cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors',
                                                                active
                                                                    ? 'bg-primary font-semibold text-white'
                                                                    : 'border-emerald-200/70 bg-background text-foreground hover:bg-emerald-50/50',
                                                            )}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>
                        </Tabs>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => setNyeriEdukasi((prev) => ({ ...prev, modalNyeriOpen: false }))}
                                className="h-7 px-3 text-xs"
                            >
                                Tutup
                            </Button>
                            <Button
                                type="button"
                                size="xs"
                                onClick={handleSimpanModalNyeri}
                                className="h-7 bg-primary px-3 text-xs text-white hover:bg-emerald-800"
                            >
                                Terapkan Skor
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </ObservedSection>

            {/* 4. TINDAKAN KEPERAWATAN MANDIRI & DIAGNOSA KEPERAWATAN */}
            <ObservedSection
                id="tindakan-diagnosa-keperawatan"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                        <div className="flex items-center gap-2">
                            <CardTitle className="text-sm font-semibold">
                                Tindakan Keperawatan Mandiri &amp; Diagnosa Keperawatan
                            </CardTitle>
                            <Badge
                                variant="outline"
                                className="rounded-md border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                            >
                                {tindakanDiagnosa.daftarDiagnosa.length} Diagnosa
                            </Badge>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setTindakanDiagnosa((prev) => ({ ...prev, isOpen: !prev.isOpen }))}
                            aria-label="Toggle Tindakan & Diagnosa"
                        >
                            {tindakanDiagnosa.isOpen ? (
                                <ChevronUp className="size-4 text-muted-foreground" />
                            ) : (
                                <ChevronDown className="size-4 text-muted-foreground" />
                            )}
                        </Button>
                    </CardHeader>

                    {tindakanDiagnosa.isOpen && (
                        <CardContent className="grid grid-cols-1 gap-3 p-2 lg:grid-cols-2">
                            <div className="space-y-2.5 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Tindakan Keperawatan Mandiri</span>
                                    <span className="text-[11px] text-muted-foreground">
                                        Rencana tindakan mandiri perawat dan catatan masalah
                                    </span>
                                </div>

                                <div className="space-y-1">
                                    <Label htmlFor="uraian-tindakan" className="text-xs font-medium">
                                        Uraian Tindakan Keperawatan Mandiri
                                    </Label>
                                    <Textarea
                                        id="uraian-tindakan"
                                        value={tindakanDiagnosa.uraianTindakan}
                                        onChange={(e) =>
                                            setTindakanDiagnosa((prev) => ({ ...prev, uraianTindakan: e.target.value }))
                                        }
                                        className="min-h-20 bg-background text-xs"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <Label htmlFor="catatan-masalah" className="text-xs font-medium">
                                        Catatan Masalah Keperawatan (Text19)
                                    </Label>
                                    <Input
                                        id="catatan-masalah"
                                        value={tindakanDiagnosa.catatanMasalah}
                                        onChange={(e) =>
                                            setTindakanDiagnosa((prev) => ({ ...prev, catatanMasalah: e.target.value }))
                                        }
                                        placeholder="Catatan tambahan masalah keperawatan..."
                                        className="h-8 bg-background text-xs"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2.5 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Diagnosa Keperawatan</span>
                                    <span className="text-[11px] text-muted-foreground">
                                        Pencarian master diagnosa keperawatan (SDKI)
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-end gap-2">
                                    <div className="w-20 space-y-1">
                                        <Label htmlFor="kode-sdki" className="text-xs font-medium">
                                            Kode
                                        </Label>
                                        <Input
                                            id="kode-sdki"
                                            value={tindakanDiagnosa.kodeInput}
                                            onChange={(e) =>
                                                setTindakanDiagnosa((prev) => ({ ...prev, kodeInput: e.target.value }))
                                            }
                                            className="h-8 bg-background text-xs"
                                        />
                                    </div>
                                    <div className="min-w-44 flex-1 space-y-1">
                                        <Label htmlFor="nama-sdki" className="text-xs font-medium">
                                            Diagnosis
                                        </Label>
                                        <Input
                                            id="nama-sdki"
                                            value={tindakanDiagnosa.diagnosisInput}
                                            onChange={(e) =>
                                                setTindakanDiagnosa((prev) => ({
                                                    ...prev,
                                                    diagnosisInput: e.target.value,
                                                }))
                                            }
                                            placeholder="Ketik nama atau kode diagnosa..."
                                            className="h-8 bg-background text-xs"
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        onClick={handleTambahDiagnosa}
                                        className="h-8 border-emerald-200/80 bg-emerald-50/70 px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100/70"
                                    >
                                        + Tambah
                                    </Button>
                                </div>

                                <div className="overflow-hidden rounded-md border border-emerald-200/70 bg-background">
                                    <Table>
                                        <TableHeader className="bg-emerald-50/60">
                                            <TableRow className="hover:bg-transparent">
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Kode
                                                </TableHead>
                                                <TableHead className="h-8 px-3 text-xs font-semibold text-emerald-800">
                                                    Diagnosis
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {tindakanDiagnosa.daftarDiagnosa.length > 0 ? (
                                                tindakanDiagnosa.daftarDiagnosa.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell className="px-3 py-2 font-mono text-xs">
                                                            {item.kode}
                                                        </TableCell>
                                                        <TableCell className="px-3 py-2 text-xs">
                                                            {item.diagnosis}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow className="hover:bg-transparent">
                                                    <TableCell
                                                        colSpan={2}
                                                        className="py-5 text-center text-xs text-muted-foreground"
                                                    >
                                                        Belum ada diagnosa keperawatan yang dipilih
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        </CardContent>
                    )}
                </Card>
            </ObservedSection>

            {/* 5. ASESMEN PSIKOLOGIS & STATUS PSIKOSOSIAL EKONOMI */}
            <ObservedSection
                id="asesmen-psikologis-psikososial-ekonomi"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <Brain className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-semibold">
                                Asesmen Psikologis &amp; Status Psikososial Ekonomi
                            </CardTitle>
                            <Badge
                                variant="outline"
                                className="rounded-md border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                            >
                                Emosi: {psikososial.emosi} · Ekonomi: {psikososial.statusEkonomi}
                            </Badge>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setPsikososial((prev) => ({ ...prev, isOpen: !prev.isOpen }))}
                            aria-label="Toggle Asesmen Psikososial"
                        >
                            {psikososial.isOpen ? (
                                <ChevronUp className="size-4 text-muted-foreground" />
                            ) : (
                                <ChevronDown className="size-4 text-muted-foreground" />
                            )}
                        </Button>
                    </CardHeader>

                    {psikososial.isOpen && (
                        <CardContent className="grid grid-cols-1 gap-3 p-2 lg:grid-cols-2">
                            <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Asesmen Psikologis</span>
                                    <span className="text-[11px] text-muted-foreground">
                                        Kondisi emosional dan risiko perilaku pasien
                                    </span>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium">Status Emosional Saat Ini</span>
                                    <Tabs
                                        value={psikososial.emosi}
                                        onValueChange={(v) =>
                                            setPsikososial((prev) => ({
                                                ...prev,
                                                emosi: v as PsikososialState['emosi'],
                                            }))
                                        }
                                    >
                                        <TabsList className="grid h-8 w-full grid-cols-5 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                            {(['Tenang', 'Cemas', 'Takut', 'Marah', 'Sedih'] as const).map((emosi) => (
                                                <TabsTrigger
                                                    key={emosi}
                                                    value={emosi}
                                                    className="h-6 cursor-pointer px-2 text-xs"
                                                >
                                                    {emosi}
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-2 pt-1">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="psiko-bunuh-diri"
                                            checked={psikososial.kecenderunganBunuhDiri}
                                            onCheckedChange={(v) =>
                                                setPsikososial((prev) => ({
                                                    ...prev,
                                                    kecenderunganBunuhDiri: v === true,
                                                }))
                                            }
                                            className="cursor-pointer"
                                        />
                                        <Label
                                            htmlFor="psiko-bunuh-diri"
                                            className="cursor-pointer text-xs font-normal"
                                        >
                                            Kecenderungan Bunuh Diri
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="psiko-perilaku"
                                            checked={psikososial.masalahPerilaku}
                                            onCheckedChange={(v) =>
                                                setPsikososial((prev) => ({ ...prev, masalahPerilaku: v === true }))
                                            }
                                            className="cursor-pointer"
                                        />
                                        <Label htmlFor="psiko-perilaku" className="cursor-pointer text-xs font-normal">
                                            Masalah Perilaku
                                        </Label>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">
                                        Status Psikososial dan Ekonomi
                                    </span>
                                    <span className="text-[11px] text-muted-foreground">
                                        Dukungan sosial, lingkungan tempat tinggal, dan ekonomi pasien
                                    </span>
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
                                    <Label
                                        htmlFor="sosial-keluarga-baik"
                                        className="cursor-pointer text-xs font-normal"
                                    >
                                        Hubungan pasien dengan keluarga baik
                                    </Label>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium">Tempat Tinggal</span>
                                    <Tabs
                                        value={psikososial.tempatTinggal}
                                        onValueChange={(v) =>
                                            setPsikososial((prev) => ({
                                                ...prev,
                                                tempatTinggal: v as PsikososialState['tempatTinggal'],
                                            }))
                                        }
                                    >
                                        <TabsList className="h-8 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                            {(['Sendiri', 'Keluarga', 'Lainnya'] as const).map((tempat) => (
                                                <TabsTrigger
                                                    key={tempat}
                                                    value={tempat}
                                                    className="h-6 cursor-pointer px-2.5 text-xs"
                                                >
                                                    {tempat}
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="sosial-spiritual"
                                            checked={psikososial.bimbinganSpiritual}
                                            onCheckedChange={(v) =>
                                                setPsikososial((prev) => ({ ...prev, bimbinganSpiritual: v === true }))
                                            }
                                            className="cursor-pointer"
                                        />
                                        <Label
                                            htmlFor="sosial-spiritual"
                                            className="cursor-pointer text-xs font-normal"
                                        >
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
                                        <Label htmlFor="sosial-ibadah" className="cursor-pointer text-xs font-normal">
                                            Bimbingan Ibadah
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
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
                                        <Label htmlFor="sosial-budaya" className="cursor-pointer text-xs font-normal">
                                            Ada Nilai Keyakinan / Kebudayaan Khusus
                                        </Label>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium">Status Ekonomi</span>
                                    <Tabs
                                        value={psikososial.statusEkonomi}
                                        onValueChange={(v) =>
                                            setPsikososial((prev) => ({
                                                ...prev,
                                                statusEkonomi: v as PsikososialState['statusEkonomi'],
                                            }))
                                        }
                                    >
                                        <TabsList className="grid h-8 w-full grid-cols-3 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                            {(['Baik', 'Cukup', 'Kurang'] as const).map((ekonomi) => (
                                                <TabsTrigger
                                                    key={ekonomi}
                                                    value={ekonomi}
                                                    className="h-6 cursor-pointer px-2.5 text-xs"
                                                >
                                                    {ekonomi}
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="flex flex-wrap items-center gap-4 pt-1">
                                    <div className="flex items-center gap-2">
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
                                        <Label htmlFor="jiwa-diri" className="cursor-pointer text-xs font-normal">
                                            Riwayat Gangguan Jiwa
                                        </Label>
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
                                        <Label htmlFor="jiwa-keluarga" className="cursor-pointer text-xs font-normal">
                                            Riwayat Keluarga Gangguan Jiwa
                                        </Label>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    )}
                </Card>
            </ObservedSection>

            {/* 6. PENGKAJIAN SPIRITUAL & ASESMEN SPIRITUAL TAMBAHAN */}
            <ObservedSection
                id="pengkajian-spiritual-tambahan"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <HeartHandshake className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-semibold">
                                Pengkajian Spiritual &amp; Asesmen Spiritual Tambahan
                            </CardTitle>
                            <Badge
                                variant="outline"
                                className="rounded-md border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                            >
                                Sholat: {spiritual.posisiSholat} · {spiritual.thoharohBerwudhu ? 'Berwudhu' : 'Tayamum'}
                            </Badge>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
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
                        <CardContent className="grid grid-cols-1 gap-3 p-2 lg:grid-cols-2">
                            <div className="space-y-3 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Pengkajian Spiritual</span>
                                    <span className="text-[11px] text-muted-foreground">
                                        Kemampuan ibadah dan diagnosis kebutuhan spiritual
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="spr-baligh"
                                            checked={spiritual.baligh}
                                            onCheckedChange={(v) =>
                                                setSpiritual((prev) => ({ ...prev, baligh: v === true }))
                                            }
                                            className="cursor-pointer"
                                        />
                                        <Label htmlFor="spr-baligh" className="cursor-pointer text-xs font-normal">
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
                                        <Label htmlFor="spr-halangan" className="cursor-pointer text-xs font-normal">
                                            Halangan Ibadah
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="spr-wudhu"
                                            checked={spiritual.thoharohBerwudhu}
                                            onCheckedChange={(v) =>
                                                setSpiritual((prev) => ({ ...prev, thoharohBerwudhu: v === true }))
                                            }
                                            className="cursor-pointer"
                                        />
                                        <Label htmlFor="spr-wudhu" className="cursor-pointer text-xs font-normal">
                                            Thoharoh dengan Berwudhu (Tidak dicentang = Tayamum)
                                        </Label>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium">Posisi Sholat</span>
                                    <Tabs
                                        value={spiritual.posisiSholat}
                                        onValueChange={(v) =>
                                            setSpiritual((prev) => ({
                                                ...prev,
                                                posisiSholat: v as SpiritualState['posisiSholat'],
                                            }))
                                        }
                                    >
                                        <TabsList className="grid h-8 w-full grid-cols-3 border border-emerald-200/70 bg-emerald-50/40 p-1">
                                            {(['Berdiri', 'Duduk', 'Berbaring'] as const).map((posisi) => (
                                                <TabsTrigger
                                                    key={posisi}
                                                    value={posisi}
                                                    className="h-6 cursor-pointer px-2.5 text-xs"
                                                >
                                                    {posisi}
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium">Diagnosis Spiritual</span>
                                    <Tabs
                                        orientation="vertical"
                                        value={spiritual.diagnosisSpiritual}
                                        onValueChange={(v) =>
                                            setSpiritual((prev) => ({
                                                ...prev,
                                                diagnosisSpiritual: v as SpiritualState['diagnosisSpiritual'],
                                            }))
                                        }
                                    >
                                        <TabsList className="w-full border border-emerald-200/70 bg-emerald-50/40 p-1">
                                            {(
                                                ['Bisa Melakukan Ibadah Standar', 'Perlu Bimbingan', 'Lainnya'] as const
                                            ).map((diag) => (
                                                <TabsTrigger
                                                    key={diag}
                                                    value={diag}
                                                    className="h-7 cursor-pointer px-2.5 text-xs data-active:bg-primary data-active:text-white"
                                                >
                                                    {diag}
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>
                            </div>

                            <div className="space-y-2.5 rounded-lg border bg-muted/30 p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Asesmen Spiritual Tambahan</span>
                                    <span className="text-[11px] text-muted-foreground">
                                        Kondisi khusus yang memerlukan pendampingan rohani
                                    </span>
                                </div>

                                <div className="space-y-2.5 pt-1">
                                    {(
                                        [
                                            ['kondisiEmosionalBerat', 'Kondisi Emosional dan Psikis berat'],
                                            ['hambatanThoharoh', 'Hambatan thoharoh'],
                                            ['hambatanIbadah', 'Hambatan Ibadah'],
                                            ['kebutuhanKonseling', 'Kebutuhan konseling spiritual'],
                                            ['faseTerminal', 'Fase terminal dalam waktu lama'],
                                            ['kondisiSekaratulMaut', 'Kondisi sekaratul maut'],
                                        ] as const
                                    ).map(([key, label]) => (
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
                                                className="cursor-pointer text-xs font-normal"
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
            </ObservedSection>

            {/* 7. ASESMEN LANJUTAN & PENCEGAHAN RISIKO */}
            <ObservedSection
                id="asesmen-lanjutan-pencegahan-risiko"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <Card className="gap-0 overflow-hidden bg-muted/20 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-start justify-between gap-2 px-2 py-2">
                        <div className="flex items-start gap-2.5">
                            <Sparkles className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <div className="space-y-0.5">
                                <CardTitle className="text-sm font-semibold">
                                    Asesmen Lanjutan &amp; Pencegahan Risiko
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Formulir asesmen spesialis dan rencana pencegahan risiko jatuh
                                </CardDescription>
                            </div>
                        </div>

                        <Badge
                            variant="outline"
                            className="shrink-0 rounded-md border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                        >
                            Primary Survey
                        </Badge>
                    </CardHeader>

                    <CardContent className="space-y-3 p-2">
                        <div className="space-y-1.5 rounded-lg border bg-muted/30 p-3">
                            <span className="block font-semibold text-foreground">
                                Akses Formulir Sub-Asesmen Spesialis
                            </span>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                {(
                                    [
                                        ['Kebidanan', Stethoscope],
                                        ['Neonatus', Baby],
                                        ['Geriatri', UserCheck],
                                    ] as const
                                ).map(([label, Icon]) => {
                                    const active = asesmenLanjutan.subAsesmenAktif === label
                                    return (
                                        <Button
                                            key={label}
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() =>
                                                setAsesmenLanjutan((prev) => ({
                                                    ...prev,
                                                    subAsesmenAktif: prev.subAsesmenAktif === label ? null : label,
                                                }))
                                            }
                                            className={cn(
                                                'h-8 justify-center gap-1.5 bg-background text-xs font-medium',
                                                active && 'border-emerald-500 bg-emerald-50/70 text-emerald-800',
                                            )}
                                        >
                                            <Icon className="size-3.5 text-emerald-700" />
                                            {label}
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="space-y-1.5 rounded-lg border bg-muted/30 p-3">
                            <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="langkah-pencegahan" className="text-xs font-semibold">
                                    Langkah Pencegahan Risiko Jatuh
                                </Label>
                                <span className="text-[11px] text-muted-foreground">
                                    Terisi otomatis saat risiko dipilih
                                </span>
                            </div>
                            <Textarea
                                id="langkah-pencegahan"
                                value={risikoJatuh.langkahPencegahan}
                                onChange={(e) =>
                                    setRisikoJatuh((prev) => ({ ...prev, langkahPencegahan: e.target.value }))
                                }
                                placeholder="Otomatis terisi saat risiko jatuh dipilih atau tulis manual langkah pencegahan..."
                                className="min-h-16 bg-background text-xs"
                            />
                        </div>

                        <Separator />

                        <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-0.5">
                            <p className="text-[11px] text-muted-foreground">
                                Pastikan keluhan utama, riwayat penyakit sekarang, dan skrining risiko telah terisi
                                sebelum menyimpan.
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className="h-7 bg-background px-3 text-xs font-medium"
                                >
                                    Batal / Tutup
                                </Button>
                                <Button
                                    type="button"
                                    size="xs"
                                    onClick={handleSimpanAsesmen}
                                    className="h-7 gap-1.5 bg-primary px-3 text-xs font-medium text-white hover:bg-emerald-800"
                                >
                                    <Save className="size-3.5" />
                                    Simpan Asesmen
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </ObservedSection>
        </div>
    )
}
