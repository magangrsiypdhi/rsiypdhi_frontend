import {
    Activity,
    Brain,
    ClipboardCheck,
    FileSpreadsheet,
    FileText,
    HeartHandshake,
    Pill,
    ShieldAlert,
    type LucideIcon,
} from 'lucide-react'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import type { SetURLSearchParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Item, ItemContent, ItemMedia, ItemTitle } from '~/components/ui/item'
import { Label } from '~/components/ui/label'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn, logFn } from '~/lib/utils'
import { AsesmenLanjutanSection } from '../tabs/assesment-keperawatan/asesmen-lanjutan-tab'
import { AsesmenPsikologisSection } from '../tabs/assesment-keperawatan/asesmen-psikologis-tab'
import { ASESMEN_AWAL_SECTION_IDS } from '../tabs/assesment-keperawatan/consts'
import { PengkajianKeperawatanSection } from '../tabs/assesment-keperawatan/pengkajian-keperawatan-tab'
import { PengkajianSpiritualSection } from '../tabs/assesment-keperawatan/pengkajian-spiritual-tab'
import { RisikoJatuhDewasaSection } from '../tabs/assesment-keperawatan/risiko-jatuh-dewasa-tab'
import { TindakanDiagnosaSection } from '../tabs/assesment-keperawatan/tindakan-diagnosa-tab'
import type {
    AsesmenAwalSectionId,
    AsesmenLanjutanState,
    HeaderPasienState,
    NyeriEdukasiState,
    PengkajianKeperawatanState,
    PsikososialState,
    RisikoJatuhState,
    SkriningGiziState,
    SpiritualState,
    TindakanDiagnosaState,
} from '../tabs/assesment-keperawatan/types'

type AsesmenAwalTabId = AsesmenAwalSectionId

type AsesmenAwalTabItem = {
    id: AsesmenAwalTabId
    label: string
    icon: LucideIcon
}

const asesmenAwalTabs: AsesmenAwalTabItem[] = [
    { id: 'pengkajian-keperawatan-riwayat-alergi', label: 'Pengkajian Keperawatan', icon: ClipboardCheck },
    { id: 'risiko-jatuh-dewasa', label: 'Risiko Jatuh, Nyeri & Edukasi', icon: ShieldAlert },
    { id: 'tindakan-diagnosa-keperawatan', label: 'Tindakan Keperawatan Mandiri', icon: FileSpreadsheet },
    { id: 'asesmen-psikologis-psikososial-ekonomi', label: 'Asesmen Psikologis', icon: Brain },
    { id: 'pengkajian-spiritual-tambahan', label: 'Pengkajian Spiritual', icon: HeartHandshake },
    { id: 'asesmen-lanjutan-pencegahan-risiko', label: 'Asesmen Lanjutan', icon: FileText },
]

const DEFAULT_SECTION_ID: AsesmenAwalTabId = ASESMEN_AWAL_SECTION_IDS[0]

const MemoPengkajianSection = memo(PengkajianKeperawatanSection)
const MemoRisikoJatuhSection = memo(RisikoJatuhDewasaSection)
const MemoTindakanDiagnosaSection = memo(TindakanDiagnosaSection)
const MemoAsesmenPsikologisSection = memo(AsesmenPsikologisSection)
const MemoPengkajianSpiritualSection = memo(PengkajianSpiritualSection)
const MemoAsesmenLanjutanSection = memo(AsesmenLanjutanSection)

type Props = {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
    poliId?: string
}

export default function AssesmentAwalLeftside({ searchParams, poliId = 'HEMODIALISIS' }: Props) {
    const initialSection = (searchParams.get('tab') as AsesmenAwalTabId | null) ?? DEFAULT_SECTION_ID
    const scrollViewportRef = useRef<HTMLDivElement>(null)
    const navContainerRef = useRef<HTMLDivElement>(null)
    const lastActiveSectionRef = useRef<AsesmenAwalTabId>(initialSection)
    const isProgrammaticScrollRef = useRef(false)
    const programmaticScrollTimerRef = useRef<number | null>(null)

    const syncSidebarHighlight = useCallback((sectionId: AsesmenAwalSectionId) => {
        if (lastActiveSectionRef.current === sectionId) return
        lastActiveSectionRef.current = sectionId

        const navItems = navContainerRef.current?.querySelectorAll<HTMLElement>('[data-nav-id]')
        navItems?.forEach((el) => {
            const isMatch = el.dataset.navId === sectionId
            el.dataset.active = isMatch ? 'true' : 'false'
        })
    }, [])

    const clearProgrammaticScrollLock = useCallback(() => {
        isProgrammaticScrollRef.current = false
        if (programmaticScrollTimerRef.current !== null) {
            window.clearTimeout(programmaticScrollTimerRef.current)
            programmaticScrollTimerRef.current = null
        }
    }, [])

    useEffect(() => {
        const root = scrollViewportRef.current
        if (!root) return

        const visibleSet = new Set<AsesmenAwalSectionId>()

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    const id = entry.target.id as AsesmenAwalSectionId
                    if (entry.isIntersecting) {
                        visibleSet.add(id)
                    } else {
                        visibleSet.delete(id)
                    }
                }

                if (isProgrammaticScrollRef.current || visibleSet.size === 0) return

                const intersecting = ASESMEN_AWAL_SECTION_IDS.filter((id) => visibleSet.has(id))
                const nextActive = intersecting[intersecting.length - 1]
                if (nextActive) {
                    syncSidebarHighlight(nextActive)
                }
            },
            {
                root,
                rootMargin: '-15% 0px -75% 0px',
            },
        )

        for (const id of ASESMEN_AWAL_SECTION_IDS) {
            const el = document.getElementById(id)
            if (el) observer.observe(el)
        }

        root.addEventListener('scrollend', clearProgrammaticScrollLock)

        return () => {
            observer.disconnect()
            root.removeEventListener('scrollend', clearProgrammaticScrollLock)
            clearProgrammaticScrollLock()
        }
    }, [clearProgrammaticScrollLock, syncSidebarHighlight])

    const scrollToSection = useCallback(
        (sectionId: AsesmenAwalSectionId) => {
            syncSidebarHighlight(sectionId)

            isProgrammaticScrollRef.current = true
            if (programmaticScrollTimerRef.current !== null) {
                window.clearTimeout(programmaticScrollTimerRef.current)
            }
            programmaticScrollTimerRef.current = window.setTimeout(clearProgrammaticScrollLock, 800)

            const root = scrollViewportRef.current
            const target = document.getElementById(sectionId)
            if (root && target) {
                const top = target.offsetTop - root.offsetTop - 8
                root.scrollTo({
                    top: Math.max(0, top),
                    behavior: 'smooth',
                })
            }
        },
        [clearProgrammaticScrollLock, syncSidebarHighlight],
    )

    const [headerPasien, setHeaderPasien] = useState<HeaderPasienState>({
        namaPasien: 'Pasien Tanpa Nama',
        noRm: '135157',
        umur: '2 Thn',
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

    const [risikoJatuh, setRisikoJatuh] = useState<RisikoJatuhState>({
        pegangPenopang: false,
        berjalanTidakSeimbang: false,
        humptyDumptyScore: '',
        langkahPencegahan: '',
    })

    const [skriningGizi, setSkriningGizi] = useState<SkriningGiziState>({
        anakTampakKurus: false,
        anakPenurunanBeratBadan: false,
        anakDiareMuntah: false,
        anakKondisiBerisikoMalnutrisi: false,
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
        kebutuhanEdukasiKeterangan: '',
        modalNyeriOpen: false,
        metodeSkala: 'Numeric',
        numericScore: '',
        wongBakerScore: 0,
        flacc: { face: 0, legs: 0, activity: 0, cry: 0, consolability: 0 },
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
        isAddingDiagnosa: false,
        diagnosisInput: '',
        daftarDiagnosa: [],
    })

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

    const [asesmenLanjutan, setAsesmenLanjutan] = useState<AsesmenLanjutanState>({
        subAsesmenAktif: null,
    })

    const asesmenSimpanDataRef = useRef({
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
    asesmenSimpanDataRef.current = {
        headerPasien,
        pengkajian,
        risikoJatuh,
        skriningGizi,
        nyeriEdukasi,
        tindakanDiagnosa,
        psikososial,
        spiritual,
        asesmenLanjutan,
    }

    const handleSimpanAsesmen = useCallback(() => {
        logFn()(asesmenSimpanDataRef.current)
    }, [])

    const sectionClassName = 'scroll-mt-3 [contain:layout_style]'

    return (
        <div className="grid h-full min-h-0 grid-cols-1 gap-3 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-x-3">
            {/* SIDEBAR NAVIGASI KIRI */}
            <Card className="flex h-full flex-col gap-0 divide-y overflow-hidden py-0 shadow-none">
                <ScrollArea className="min-h-0 flex-1">
                    <div ref={navContainerRef} className="flex flex-col p-1.5">
                        {asesmenAwalTabs.map((tab) => {
                            const Icon = tab.icon
                            const isInitialActive = initialSection === tab.id

                            return (
                                <Item
                                    key={tab.id}
                                    data-nav-id={tab.id}
                                    data-active={isInitialActive ? 'true' : 'false'}
                                    size="xs"
                                    onClick={() => scrollToSection(tab.id)}
                                    className={cn(
                                        'w-full cursor-pointer items-center gap-2 px-2.5 py-2 text-left hover:bg-muted/50',
                                        'data-[active=true]:bg-muted data-[active=true]:font-medium data-[active=true]:text-foreground',
                                    )}
                                >
                                    <ItemMedia variant="icon" className="shrink-0">
                                        <Icon className="size-3.5" />
                                    </ItemMedia>
                                    <ItemContent className="min-w-0">
                                        <ItemTitle className="truncate text-sm font-normal leading-none tracking-tight">
                                            {tab.label}
                                        </ItemTitle>
                                    </ItemContent>
                                </Item>
                            )
                        })}
                    </div>
                </ScrollArea>
            </Card>

            {/* KONTEN UTAMA KANAN */}
            <div ref={scrollViewportRef} className="min-h-0 overflow-y-auto overscroll-contain p-1">
                <div className="space-y-3 text-xs sm:space-y-4 sm:text-sm">
                    <Card className="gap-0 py-0 shadow-none">
                        <CardContent className="flex flex-col gap-3 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Badge
                                            variant="outline"
                                            className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700 sm:text-xs"
                                        >
                                            {headerPasien.triase}
                                        </Badge>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground sm:text-xs">
                                        {headerPasien.subJudul}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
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
                                    <Label
                                        htmlFor="hdr-riwayat-pengobatan"
                                        className="cursor-pointer text-xs font-medium"
                                    >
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
                                        'h-8 w-full gap-1.5 px-3 text-xs font-medium sm:h-7 sm:w-auto sm:px-2.5',
                                        headerPasien.rekonsiliasiAktif &&
                                            'border-emerald-600 bg-emerald-500 font-semibold text-white hover:bg-emerald-600 hover:text-white',
                                    )}
                                >
                                    <Pill className="size-3.5 text-white hover:text-white" />
                                    Rekonsiliasi Obat
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <section id="pengkajian-keperawatan-riwayat-alergi" className={sectionClassName}>
                        <MemoPengkajianSection pengkajian={pengkajian} setPengkajian={setPengkajian} />
                    </section>

                    <section id="risiko-jatuh-dewasa" className={sectionClassName}>
                        <MemoRisikoJatuhSection
                            umurPasien={headerPasien.umur}
                            poliId={poliId}
                            risikoJatuh={risikoJatuh}
                            setRisikoJatuh={setRisikoJatuh}
                            skriningGizi={skriningGizi}
                            setSkriningGizi={setSkriningGizi}
                            nyeriEdukasi={nyeriEdukasi}
                            setNyeriEdukasi={setNyeriEdukasi}
                        />
                    </section>

                    <section id="tindakan-diagnosa-keperawatan" className={sectionClassName}>
                        <MemoTindakanDiagnosaSection
                            tindakanDiagnosa={tindakanDiagnosa}
                            setTindakanDiagnosa={setTindakanDiagnosa}
                        />
                    </section>

                    <section id="asesmen-psikologis-psikososial-ekonomi" className={sectionClassName}>
                        <MemoAsesmenPsikologisSection psikososial={psikososial} setPsikososial={setPsikososial} />
                    </section>

                    <section id="pengkajian-spiritual-tambahan" className={sectionClassName}>
                        <MemoPengkajianSpiritualSection spiritual={spiritual} setSpiritual={setSpiritual} />
                    </section>

                    <section id="asesmen-lanjutan-pencegahan-risiko" className={sectionClassName}>
                        <MemoAsesmenLanjutanSection
                            asesmenLanjutan={asesmenLanjutan}
                            setAsesmenLanjutan={setAsesmenLanjutan}
                            risikoJatuh={risikoJatuh}
                            setRisikoJatuh={setRisikoJatuh}
                            onSimpan={handleSimpanAsesmen}
                        />
                    </section>
                </div>
            </div>
        </div>
    )
}
