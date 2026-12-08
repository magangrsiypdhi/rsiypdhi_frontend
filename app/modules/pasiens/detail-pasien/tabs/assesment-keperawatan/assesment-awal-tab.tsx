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
    UserCheck,
    X,
} from 'lucide-react'
import { useCallback, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { useOnInView } from 'react-intersection-observer'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import { cn, logFn } from '~/lib/utils'
import { FormAlergi } from '../../components/form-alergi'
import { FormNyeri } from '../../components/form-nyeri'
import { PengkajianNutrisiResikoJatuhHdModal } from '../../components/pengkajian-nutrisi-resiko-jatuh-hd'
import { PeresepanHdModal } from '../../components/peresepan-hd'
import { ASESMEN_AWAL_SECTION_IDS, SECTION_OBSERVER_THRESHOLDS, wongBakerOptions } from './consts'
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

function getPatientAgeInYears(age: string): number | null {
    const normalizedAge = age.toLowerCase()
    const years = normalizedAge.match(/(\d+(?:[.,]\d+)?)\s*(?:thn|tahun|th)\b/)
    const months = normalizedAge.match(/(\d+(?:[.,]\d+)?)\s*(?:bln|bulan|bl)\b/)
    const monthValue = months ? Number(months[1].replace(',', '.')) : 0

    if (years) {
        return Number(years[1].replace(',', '.')) + monthValue / 12
    }

    if (months) {
        return monthValue / 12
    }

    const numericAge = Number(normalizedAge.trim())
    return Number.isFinite(numericAge) ? numericAge : null
}

function getHumptyDumptyEducation(isHighRisk: boolean): string {
    const supervision = 'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien dan membantu mobilisasi.'
    const safeTransport =
        'Jika pasien menggunakan kursi roda/brancard, pastikan roda terkunci dan pengaman brancard selalu dinaikkan.'

    if (isHighRisk) {
        return `${supervision}\n${safeTransport}\nPasangkan tanda risiko jatuh (kalung kuning) dan jelaskan bahwa kalung harus selalu dipakai hingga administrasi rawat jalan selesai.`
    }

    return `${supervision}\n${safeTransport}`
}

function getNutritionAssessment(
    isAdult: boolean,
    score: number,
): {
    status: string
    conclusion: string
    riskLevel: 'low' | 'medium' | 'high'
} {
    if (isAdult) {
        return score >= 3
            ? {
                  status: 'Pasien berisiko malnutrisi',
                  conclusion: 'Pasien bersisiko malnutrisi, rujuk ahli gizi untuk dilanjutkan assesmen gizi',
                  riskLevel: 'high',
              }
            : {
                  status: 'Pasien tidak berisiko malnutrisi',
                  conclusion:
                      'Pasien tidak beresiko malnutrisi, tidak dirujuk ahli gizi untuk dilanjutkan asesmen gizi',
                  riskLevel: 'low',
              }
    }

    if (score === 0) {
        return {
            status: 'Resiko Rendah',
            conclusion:
                'Tidak ada intervensi gizi yang diperlukan. Periksa berat badan secara teratur dan evaluasi risiko gizi setiap minggu (atau menurut kebijakan RS)',
            riskLevel: 'low',
        }
    }

    if (score < 4) {
        return {
            status: 'Resiko Sedang',
            conclusion:
                'Konsultasikan dg dokter untuk diagnosa lengkap, pertimbangkan intervensi gizi dg ahli gizi. periksa BB 2x seminggu & evaluasi risiko gizi tiap minggu. Bila perlu konsultasikan pada spesialis dokter untuk diagnosa lengkap',
            riskLevel: 'medium',
        }
    }

    return {
        status: 'Resiko Tinggi',
        conclusion:
            'Konsultasikan kpd dokter dan ahli gizi untuk diagnosis lengkap, serta konsultasikan kpd ahli gizi untuk rekomendasi gizi individu & tindak lanjut',
        riskLevel: 'high',
    }
}

type AssesmentKeperawatanTabProps = {
    scrollRoot?: Element | null
    onActiveSectionChange?: (sectionId: AsesmenAwalSectionId) => void
    poliId?: string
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
    poliId = 'HEMODIALISIS',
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
        umur: '24 Thn',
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

    const [pengkajianNutrisiResikoJatuhHdOpen, setPengkajianNutrisiResikoJatuhHdOpen] = useState(false)
    const [peresepanHdOpen, setPeresepanHdOpen] = useState(false)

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
    const umurPasienTahun = getPatientAgeInYears(headerPasien.umur)
    const isPasienDewasa = umurPasienTahun !== null && umurPasienTahun > 17
    const isPoliHemodialisis = ['HEMODIALIS', 'HEMODIALISIS'].includes(poliId.trim().toUpperCase())
    const skorGiziDewasa = [
        skriningGizi.terlihatKurus,
        skriningGizi.pakaianLonggar,
        skriningGizi.kehilanganBb,
        skriningGizi.penurunanAsupan,
        skriningGizi.lemahLelah,
        skriningGizi.penyakitPerubahanMakan,
    ].filter(Boolean).length
    const skorGiziAnak =
        (skriningGizi.anakTampakKurus ? 2 : 0) +
        (skriningGizi.anakPenurunanBeratBadan ? 1 : 0) +
        (skriningGizi.anakDiareMuntah ? 1 : 0) +
        (skriningGizi.anakKondisiBerisikoMalnutrisi ? 1 : 0)
    const skorGizi = isPasienDewasa ? skorGiziDewasa : skorGiziAnak
    const hasilSkriningGizi = getNutritionAssessment(isPasienDewasa, skorGizi)
    const pertanyaanGizi: Array<[keyof SkriningGiziState, string]> = isPasienDewasa
        ? [
              ['terlihatKurus', 'Apakah pasien terlihat kurus?'],
              ['pakaianLonggar', 'Apakah pakaian terasa lebih longgar?'],
              [
                  'kehilanganBb',
                  'Apakah akhir-akhir ini pasien kehilangan berat badan secara tidak sengaja (3-6 bulan terakhir)?',
              ],
              ['penurunanAsupan', 'Apakah asupan makan pasien menurun selama 1 minggu terakhir?'],
              ['lemahLelah', 'Apakah pasien merasa lemah, lelah, atau tidak bertenaga?'],
              [
                  'penyakitPerubahanMakan',
                  'Apakah pasien menderita penyakit yang mengakibatkan perubahan jumlah atau jenis makanan?',
              ],
          ]
        : [
              ['anakTampakKurus', 'Apakah pasien tampak kurus? (Skor 2)'],
              ['anakPenurunanBeratBadan', 'Apakah terdapat penurunan berat badan selama satu bulan terakhir? (Skor 1)'],
              [
                  'anakDiareMuntah',
                  'Apakah terdapat diare ≥ 5 kali/hari atau muntah > 3 kali/hari dalam seminggu terakhir? (Skor 1)',
              ],
              [
                  'anakKondisiBerisikoMalnutrisi',
                  'Apakah terdapat penyakit atau keadaan yang membuat pasien berisiko mengalami malnutrisi? (Skor 1)',
              ],
          ]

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

    function handleHumptyDumptyScoreChange(score: '>=12' | '<12') {
        setRisikoJatuh((prev) => ({
            ...prev,
            humptyDumptyScore: score,
            langkahPencegahan: getHumptyDumptyEducation(score === '>=12'),
        }))
    }

    function handleTambahDiagnosa() {
        if (!tindakanDiagnosa.diagnosisInput.trim()) return
        setTindakanDiagnosa((prev) => ({
            ...prev,
            daftarDiagnosa: [
                ...prev.daftarDiagnosa,
                {
                    id: crypto.randomUUID(),
                    kode: '-',
                    diagnosis: prev.diagnosisInput.trim(),
                },
            ],
            diagnosisInput: '',
            isAddingDiagnosa: false,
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

    const renderNyeriEdukasiControls = () => (
        <div className="space-y-2.5 border-t pt-2.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold text-foreground">Keluhan Nyeri</span>
                        <Badge
                            variant="outline"
                            className="rounded-md px-1.5 py-0 text-[10px] font-medium text-emerald-700"
                        >
                            Skor {nyeriEdukasi.skorNyeri}
                        </Badge>
                    </div>
                    <Tabs
                        value={nyeriEdukasi.keluhanNyeri}
                        onValueChange={handleKeluhanNyeriChange}
                        className="shrink-0"
                    >
                        <TabsList variant="line">
                            <TabsTrigger value="Tidak Nyeri">
                                <span className="text-xs tracking-tight">Tidak Nyeri</span>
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
                            >
                                <span className="text-xs tracking-tight">Ada Nyeri</span>
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                <div className="space-y-1.5">
                    <span className="block text-xs font-semibold text-foreground">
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
                        className="shrink-0"
                    >
                        <TabsList variant="line">
                            <TabsTrigger value="Tidak Ada">
                                <span className="text-xs tracking-tight">Tidak Ada</span>
                            </TabsTrigger>
                            <TabsTrigger value="Ada Kebutuhan">
                                <span className="text-xs tracking-tight">Ada Kebutuhan</span>
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            {nyeriEdukasi.keluhanNyeri === 'Ada Nyeri' && (
                <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
                    <span className="text-[11px] text-muted-foreground">
                        Metode: <strong className="text-foreground">{nyeriEdukasi.metodeSkala}</strong> · Skor:{' '}
                        <strong className="text-foreground">{nyeriEdukasi.skorNyeri}</strong>
                    </span>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => setNyeriEdukasi((prev) => ({ ...prev, modalNyeriOpen: true }))}
                        className="h-6 px-2 text-[11px] font-medium text-emerald-700"
                    >
                        Atur Skala Nyeri
                    </Button>
                </div>
            )}
        </div>
    )

    return (
        <div className="space-y-3 text-xs">
            {/* 0. HEADER IDENTITAS PASIEN & AKSI CEPAT */}
            <Card className="gap-0 py-0 shadow-none">
                <CardContent className="flex flex-wrap items-center justify-between gap-2 p-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <Badge
                                    variant="outline"
                                    className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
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
                                'h-7 gap-1.5 px-2.5 text-xs font-medium',
                                headerPasien.rekonsiliasiAktif && 'border-emerald-600 font-semibold text-emerald-700',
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
                <Card className="gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-2.5">
                            <ClipboardCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <div className="space-y-0.5">
                                <CardTitle className="text-sm font-semibold">
                                    Pengkajian Keperawatan &amp; Riwayat Alergi
                                </CardTitle>
                            </div>
                        </div>

                        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-foreground">Metode Anamnesa</span>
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
                                        const id =
                                            metode === 'Auto Anamnesa' ? 'metode-auto-anamnesa' : 'metode-allo-anamnesa'
                                        return (
                                            <div key={metode} className="flex items-center gap-1.5">
                                                <RadioGroupItem value={metode} id={id} />
                                                <Label htmlFor={id} className="cursor-pointer text-xs font-normal">
                                                    {metode}
                                                </Label>
                                            </div>
                                        )
                                    })}
                                </RadioGroup>
                                {pengkajian.metodeAnamnesa === 'Allo Anamnesa' && (
                                    <Input
                                        aria-label="Sumber Allo Anamnesa"
                                        value={pengkajian.sumberAnamnesa}
                                        onChange={(e) =>
                                            setPengkajian((prev) => ({
                                                ...prev,
                                                sumberAnamnesa: e.target.value,
                                            }))
                                        }
                                        placeholder="Sumber anamnesa"
                                        className="h-8 w-40 text-xs placeholder:text-muted-foreground/60"
                                    />
                                )}
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={handleTarikSubjektifTerakhir}
                                className="h-6 shrink-0 px-2.5 text-[11px] font-medium text-emerald-700"
                            >
                                Subjektif Terakhir
                            </Button>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-3 p-3 text-xs">
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            <div className="space-y-1.5">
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
                                    className="min-h-20 resize-y text-xs placeholder:text-muted-foreground/60"
                                />
                            </div>

                            <div className="space-y-1.5">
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
                                    className="min-h-20 resize-y text-xs placeholder:text-muted-foreground/60"
                                />
                            </div>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            {/* Riwayat Penyakit Dahulu */}
                            <div className="space-y-2 rounded-lg border p-3">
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
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Input
                                            value={pengkajian.rpdPenyakit}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, rpdPenyakit: e.target.value }))
                                            }
                                            placeholder="Nama penyakit..."
                                            className="h-7 min-w-36 flex-1 text-xs placeholder:text-muted-foreground/60"
                                        />
                                        <Input
                                            value={pengkajian.rpdKeterangan}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, rpdKeterangan: e.target.value }))
                                            }
                                            placeholder="Keterangan..."
                                            className="h-7 min-w-36 flex-1 text-xs placeholder:text-muted-foreground/60"
                                        />
                                        <Button
                                            type="button"
                                            size="xs"
                                            onClick={handleSimpanRpd}
                                            className="h-7 bg-emerald-700 px-2.5 text-[11px] text-white hover:bg-emerald-800"
                                        >
                                            Simpan
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-xs"
                                            onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpd: false }))}
                                            aria-label="Tutup form RPD"
                                            className="size-7"
                                        >
                                            <X className="size-3.5" />
                                        </Button>
                                    </div>
                                )}

                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="h-8 px-3 text-xs font-semibold text-foreground">
                                                Penyakit
                                            </TableHead>
                                            <TableHead className="h-8 px-3 text-xs font-semibold text-foreground">
                                                Keterangan
                                            </TableHead>
                                            {pengkajian.rpdList.length > 0 && <TableHead className="h-8 w-8 px-1" />}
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

                            {/* Riwayat Penyakit Keluarga */}
                            <div className="space-y-2 rounded-lg border p-3">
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
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Input
                                            value={pengkajian.rpkPenyakit}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, rpkPenyakit: e.target.value }))
                                            }
                                            placeholder="Nama penyakit..."
                                            className="h-7 min-w-36 flex-1 text-xs placeholder:text-muted-foreground/60"
                                        />
                                        <Input
                                            value={pengkajian.rpkKeterangan}
                                            onChange={(e) =>
                                                setPengkajian((prev) => ({ ...prev, rpkKeterangan: e.target.value }))
                                            }
                                            placeholder="Keterangan..."
                                            className="h-7 min-w-36 flex-1 text-xs placeholder:text-muted-foreground/60"
                                        />
                                        <Button
                                            type="button"
                                            size="xs"
                                            onClick={handleSimpanRpk}
                                            className="h-7 bg-emerald-700 px-2.5 text-[11px] text-white hover:bg-emerald-800"
                                        >
                                            Simpan
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon-xs"
                                            onClick={() => setPengkajian((prev) => ({ ...prev, isAddingRpk: false }))}
                                            aria-label="Tutup form RPK"
                                            className="size-7"
                                        >
                                            <X className="size-3.5" />
                                        </Button>
                                    </div>
                                )}

                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="h-8 px-3 text-xs font-semibold text-foreground">
                                                Penyakit
                                            </TableHead>
                                            <TableHead className="h-8 px-3 text-xs font-semibold text-foreground">
                                                Keterangan
                                            </TableHead>
                                            {pengkajian.rpkList.length > 0 && <TableHead className="h-8 w-8 px-1" />}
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

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            <div className="rounded-lg border p-3">
                                <FormAlergi
                                    value={pengkajian.alergi}
                                    onChange={(value) => setPengkajian((prev) => ({ ...prev, alergi: value }))}
                                />
                            </div>
                            <div className="space-y-1.5 rounded-lg border p-3">
                                <Label className="text-xs font-semibold">Informasi Lain</Label>
                                <Textarea
                                    rows={3}
                                    placeholder="Tuliskan informasi lain..."
                                    value={pengkajian.informasiLain}
                                    onChange={(e) =>
                                        setPengkajian((prev) => ({ ...prev, informasiLain: e.target.value }))
                                    }
                                    className="min-h-24 resize-y text-xs placeholder:text-muted-foreground/60"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                            {/* Alat Bantu */}
                            <div className="space-y-2 rounded-lg border p-3">
                                <span className="block text-xs font-semibold text-foreground">Alat Bantu</span>
                                <Tabs
                                    value={pengkajian.alatBantu}
                                    onValueChange={(v) =>
                                        setPengkajian((prev) => ({
                                            ...prev,
                                            alatBantu: v as PengkajianKeperawatanState['alatBantu'],
                                        }))
                                    }
                                    className="shrink-0"
                                >
                                    <TabsList variant="line">
                                        {(['Tidak', 'Tongkat', 'Kursi Roda'] as const).map((item) => (
                                            <TabsTrigger key={item} value={item}>
                                                <span className="text-xs tracking-tight">{item}</span>
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </Tabs>
                            </div>

                            {/* Cacat Tubuh & Status Fungsional (ADL) */}
                            <div className="space-y-2 rounded-lg border p-3">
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
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            {(['Tidak', 'Ada'] as const).map((opsi) => (
                                                <TabsTrigger key={opsi} value={opsi}>
                                                    <span className="text-xs tracking-tight">{opsi}</span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className="h-7 px-2.5 text-xs font-medium text-emerald-700"
                                    >
                                        Isi ADL
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </ObservedSection>

            {/* 2. RISIKO JATUH, NYERI, EDUKASI & SKRINING GIZI */}
            <ObservedSection
                id="risiko-jatuh-dewasa"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <div className={cn(isPoliHemodialisis ? 'grid grid-cols-1 gap-3 lg:grid-cols-2' : 'space-y-3')}>
                    {isPoliHemodialisis && (
                        <Card className="flex h-full flex-col gap-0 py-0 shadow-none">
                            <CardHeader className="px-3 py-2.5">
                                <CardTitle className="text-sm font-semibold">Asesmen Hemodialisis</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-1 flex-col gap-3 p-3">
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setPengkajianNutrisiResikoJatuhHdOpen(true)}
                                        className="h-auto min-h-10 whitespace-normal text-xs font-medium"
                                    >
                                        Pengkajian Nutrisi dan Risiko Jatuh HD
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setPeresepanHdOpen(true)}
                                        className="h-auto min-h-10 whitespace-normal text-xs font-medium"
                                    >
                                        Peresepan HD
                                    </Button>
                                </div>
                                <div className="mt-auto">{renderNyeriEdukasiControls()}</div>
                            </CardContent>
                        </Card>
                    )}

                    <div className={cn('grid grid-cols-1 gap-3', !isPoliHemodialisis && 'lg:grid-cols-2')}>
                        {/* Risiko Jatuh + Keluhan Nyeri + Kebutuhan Edukasi */}
                        {!isPoliHemodialisis && (
                            <Card className="flex h-full min-w-0 flex-col gap-0 py-0 shadow-none">
                                <CardHeader className="flex flex-row items-start justify-between gap-2 px-3 py-2.5">
                                    <div className="flex items-start gap-2.5">
                                        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                        <div className="space-y-0.5">
                                            <CardTitle className="text-sm font-semibold">
                                                {umurPasienTahun === null
                                                    ? 'Risiko Jatuh'
                                                    : isPasienDewasa
                                                      ? 'Risiko Jatuh Dewasa'
                                                      : 'Risiko Jatuh Anak · Humpty Dumpty'}
                                            </CardTitle>
                                        </div>
                                    </div>

                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium',
                                            umurPasienTahun === null
                                                ? 'text-amber-700'
                                                : isPasienDewasa
                                                  ? isBerisikoJatuh
                                                      ? 'text-red-700'
                                                      : 'text-emerald-700'
                                                  : risikoJatuh.humptyDumptyScore === ''
                                                    ? 'text-amber-700'
                                                    : risikoJatuh.humptyDumptyScore === '>=12'
                                                      ? 'text-red-700'
                                                      : 'text-emerald-700',
                                        )}
                                    >
                                        {umurPasienTahun === null
                                            ? 'Umur tidak tersedia'
                                            : isPasienDewasa
                                              ? isBerisikoJatuh
                                                  ? 'Berisiko'
                                                  : 'Tidak Berisiko'
                                              : risikoJatuh.humptyDumptyScore === ''
                                                ? 'Belum dinilai'
                                                : risikoJatuh.humptyDumptyScore === '>=12'
                                                  ? 'Risiko Tinggi'
                                                  : 'Risiko Rendah'}
                                    </Badge>
                                </CardHeader>

                                <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
                                    {umurPasienTahun === null ? (
                                        <p className="text-xs text-muted-foreground">
                                            Umur pasien belum tersedia. Risiko jatuh belum dapat ditampilkan.
                                        </p>
                                    ) : isPasienDewasa ? (
                                        <div className="space-y-2.5 leading-relaxed">
                                            <div className="flex items-start gap-2">
                                                <Checkbox
                                                    id="rj-penopang"
                                                    checked={risikoJatuh.pegangPenopang}
                                                    onCheckedChange={(v) =>
                                                        handleToggleRisikoJatuh('pegangPenopang', v === true)
                                                    }
                                                    className="mt-0.5 cursor-pointer"
                                                />
                                                <Label
                                                    htmlFor="rj-penopang"
                                                    className="cursor-pointer text-xs font-normal"
                                                >
                                                    Apakah pasien memegang pinggiran kursi/meja/benda lain sebagai
                                                    penopang saat akan duduk?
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
                                                <Label
                                                    htmlFor="rj-seimbang"
                                                    className="cursor-pointer text-xs font-normal"
                                                >
                                                    Cara berjalan pasien saat akan duduk di kursi. Apakah pasien tampak
                                                    tidak seimbang/sempoyongan/limbung?
                                                </Label>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="space-y-2">
                                                <span className="text-xs font-semibold">Skor Humpty Dumpty</span>
                                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => handleHumptyDumptyScoreChange('>=12')}
                                                        className={cn(
                                                            'h-auto justify-start whitespace-normal p-2.5 text-left text-xs',
                                                            risikoJatuh.humptyDumptyScore === '>=12' &&
                                                                'border-red-600 font-semibold text-red-700',
                                                        )}
                                                    >
                                                        Skor ≥ 12 (Risiko Tinggi)
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => handleHumptyDumptyScoreChange('<12')}
                                                        className={cn(
                                                            'h-auto justify-start whitespace-normal p-2.5 text-left text-xs',
                                                            risikoJatuh.humptyDumptyScore === '<12' &&
                                                                'border-emerald-600 font-semibold text-emerald-700',
                                                        )}
                                                    >
                                                        Skor &lt; 12 (Risiko Rendah)
                                                    </Button>
                                                </div>
                                                <p className="text-[11px] text-muted-foreground">
                                                    Risiko tinggi: skor ≥ 12 · Risiko rendah: skor &lt; 12
                                                </p>
                                            </div>
                                            <div className="rounded-lg border p-3">
                                                <p className="font-semibold text-foreground">
                                                    Kesimpulan Risiko Jatuh Anak
                                                </p>
                                                {risikoJatuh.humptyDumptyScore === '' ? (
                                                    <p className="mt-1 text-[11px] text-muted-foreground">
                                                        Pilih kategori skor untuk menentukan langkah pencegahan.
                                                    </p>
                                                ) : (
                                                    <p className="mt-1 whitespace-pre-line text-[11px] text-muted-foreground">
                                                        {getHumptyDumptyEducation(
                                                            risikoJatuh.humptyDumptyScore === '>=12',
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                        </>
                                    )}

                                    {renderNyeriEdukasiControls()}
                                </CardContent>
                            </Card>
                        )}

                        {/* Skrining Gizi */}
                        <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                            <CardHeader className="flex flex-row items-start justify-between gap-2 px-3 py-2.5">
                                <div className="flex items-start gap-2.5">
                                    <Stethoscope className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <div className="space-y-0.5">
                                        <CardTitle className="text-sm font-semibold">
                                            {isPasienDewasa ? 'Skrining Gizi pada Dewasa' : 'Skrining Gizi Anak'}
                                        </CardTitle>
                                    </div>
                                </div>

                                <Badge
                                    variant="outline"
                                    className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                                >
                                    Skor: {skorGizi}
                                </Badge>
                            </CardHeader>

                            <CardContent className="flex flex-1 flex-col gap-3 p-3">
                                <div className="space-y-2 leading-relaxed">
                                    {pertanyaanGizi.map(([key, text]) => (
                                        <div key={key} className="flex items-start gap-2">
                                            <Checkbox
                                                id={`gizi-${key}`}
                                                checked={skriningGizi[key]}
                                                onCheckedChange={(v) =>
                                                    setSkriningGizi((prev) => ({ ...prev, [key]: v === true }))
                                                }
                                                className="mt-0.5 cursor-pointer"
                                            />
                                            <Label
                                                htmlFor={`gizi-${key}`}
                                                className="cursor-pointer text-xs font-normal"
                                            >
                                                {text}
                                            </Label>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
                                    <div className="space-y-0.5">
                                        <p className="font-semibold text-foreground">{hasilSkriningGizi.status}</p>
                                        <p className="text-[11px] text-muted-foreground">
                                            {hasilSkriningGizi.conclusion}
                                        </p>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium',
                                            hasilSkriningGizi.riskLevel === 'high'
                                                ? 'text-red-700'
                                                : hasilSkriningGizi.riskLevel === 'medium'
                                                  ? 'text-amber-700'
                                                  : 'text-emerald-700',
                                        )}
                                    >
                                        {hasilSkriningGizi.riskLevel === 'high'
                                            ? 'Risiko Tinggi'
                                            : hasilSkriningGizi.riskLevel === 'medium'
                                              ? 'Risiko Sedang'
                                              : 'Risiko Rendah'}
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
                </div>

                {/* MODAL METODE SKALA NYERI */}
                <FormNyeri
                    nyeriEdukasi={nyeriEdukasi}
                    setNyeriEdukasi={setNyeriEdukasi as ComponentProps<typeof FormNyeri>['setNyeriEdukasi']}
                    computedNyeri={computedNyeri}
                    onSimpan={handleSimpanModalNyeri}
                />
                <PengkajianNutrisiResikoJatuhHdModal
                    open={pengkajianNutrisiResikoJatuhHdOpen}
                    onOpenChange={setPengkajianNutrisiResikoJatuhHdOpen}
                />
                <PeresepanHdModal open={peresepanHdOpen} onOpenChange={setPeresepanHdOpen} />
            </ObservedSection>

            {/* 4. TINDAKAN KEPERAWATAN MANDIRI & DIAGNOSA KEPERAWATAN */}
            <ObservedSection
                id="tindakan-diagnosa-keperawatan"
                root={scrollRoot}
                onIntersectionChange={handleSectionIntersection}
            >
                <Card className="gap-0 py-0 shadow-none">
                    {tindakanDiagnosa.isOpen && (
                        <CardContent className="grid grid-cols-1 gap-3 p-3 lg:grid-cols-2">
                            <div className="space-y-2.5 ">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Tindakan Keperawatan Mandiri</span>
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
                                        className="min-h-20 text-xs"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <Label htmlFor="catatan-masalah" className="text-xs font-medium">
                                        Catatan Masalah Keperawatan
                                    </Label>
                                    <Input
                                        id="catatan-masalah"
                                        value={tindakanDiagnosa.catatanMasalah}
                                        onChange={(e) =>
                                            setTindakanDiagnosa((prev) => ({ ...prev, catatanMasalah: e.target.value }))
                                        }
                                        placeholder="Catatan tambahan masalah keperawatan..."
                                        className="h-8 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2.5 ">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Diagnosa Keperawatan</span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        onClick={() =>
                                            setTindakanDiagnosa((prev) => ({
                                                ...prev,
                                                isAddingDiagnosa: true,
                                            }))
                                        }
                                        className="h-8 px-2.5 text-xs font-medium text-emerald-700"
                                    >
                                        + Tambah
                                    </Button>
                                </div>

                                {tindakanDiagnosa.isAddingDiagnosa && (
                                    <div className="space-y-2">
                                        <div className="flex flex-wrap items-end gap-2">
                                            <div className="min-w-44 flex-1 space-y-1">
                                                <Input
                                                    id="nama-sdki"
                                                    value={tindakanDiagnosa.diagnosisInput}
                                                    onChange={(e) =>
                                                        setTindakanDiagnosa((prev) => ({
                                                            ...prev,
                                                            diagnosisInput: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="Ketik kode atau nama diagnosis keperawatan..."
                                                    className="h-8 text-xs placeholder:text-muted-foreground/60"
                                                />
                                            </div>
                                            <div className="flex items-center gap-2 pb-0.5">
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    onClick={handleTambahDiagnosa}
                                                    disabled={!tindakanDiagnosa.diagnosisInput.trim()}
                                                    className="h-7 px-2.5 text-xs"
                                                >
                                                    Simpan
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    aria-label="Batal tambah diagnosis"
                                                    onClick={() =>
                                                        setTindakanDiagnosa((prev) => ({
                                                            ...prev,
                                                            isAddingDiagnosa: false,
                                                            diagnosisInput: '',
                                                        }))
                                                    }
                                                >
                                                    <X className="size-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="h-8 px-3 text-xs font-semibold text-foreground">
                                                Kode
                                            </TableHead>
                                            <TableHead className="h-8 px-3 text-xs font-semibold text-foreground">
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
                <Card className="gap-0 py-0 shadow-none">
                    {psikososial.isOpen && (
                        <CardContent className="grid grid-cols-1 gap-3 p-3 lg:grid-cols-2">
                            <div className="space-y-3 ">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Asesmen Psikologis</span>
                                    <Badge
                                        variant="outline"
                                        className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                                    >
                                        Emosi: {psikososial.emosi} · Ekonomi: {psikososial.statusEkonomi}
                                    </Badge>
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
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line" className="h-auto flex-wrap">
                                            {(
                                                [
                                                    'Tenang',
                                                    'Cemas',
                                                    'Takut',
                                                    'Marah',
                                                    'Sedih',
                                                    'Kecenderungan Bunuh Diri',
                                                ] as const
                                            ).map((emosi) => (
                                                <TabsTrigger key={emosi} value={emosi}>
                                                    <span className="whitespace-normal text-xs tracking-tight">
                                                        {emosi}
                                                    </span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="flex items-center gap-2 pt-1">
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
                                        <Label htmlFor="psiko-perilaku" className="cursor-pointer text-xs font-normal">
                                            Masalah Perilaku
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
                                            placeholder="Jelaskan masalah perilaku..."
                                            className="h-8 w-40 max-w-[40%] text-xs placeholder:text-muted-foreground/60"
                                        />
                                    )}
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">
                                        Status Psikososial dan Ekonomi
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
                                <div className="flex items-center gap-2">
                                    <Tabs
                                        value={psikososial.tempatTinggal}
                                        onValueChange={(v) =>
                                            setPsikososial((prev) => ({
                                                ...prev,
                                                tempatTinggal: v as PsikososialState['tempatTinggal'],
                                            }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            {(['Sendiri', 'Keluarga', 'Lainnya'] as const).map((tempat) => (
                                                <TabsTrigger key={tempat} value={tempat}>
                                                    <span className="text-xs tracking-tight">{tempat}</span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                    {psikososial.tempatTinggal === 'Lainnya' && (
                                        <Input
                                            value={psikososial.tempatTinggalKeterangan}
                                            onChange={(e) =>
                                                setPsikososial((prev) => ({
                                                    ...prev,
                                                    tempatTinggalKeterangan: e.target.value,
                                                }))
                                            }
                                            placeholder="Jelaskan tempat tinggal..."
                                            aria-label="Keterangan tempat tinggal lainnya"
                                            className="h-8 w-40 max-w-[40%] text-xs placeholder:text-muted-foreground/60"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3">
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
                                            <Label
                                                htmlFor="sosial-budaya"
                                                className="cursor-pointer text-xs font-normal"
                                            >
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
                                                placeholder="Jelaskan nilai keyakinan atau kebudayaan khusus..."
                                                className="h-8 w-40 max-w-[40%] text-xs placeholder:text-muted-foreground/60"
                                            />
                                        )}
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
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            {(['Baik', 'Cukup', 'Kurang'] as const).map((ekonomi) => (
                                                <TabsTrigger key={ekonomi} value={ekonomi}>
                                                    <span className="text-xs tracking-tight">{ekonomi}</span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-2 pt-1">
                                    <div className="flex items-center gap-2">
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
                                            <Label htmlFor="jiwa-diri" className="cursor-pointer text-xs font-normal">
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
                                                placeholder="Jelaskan riwayat gangguan jiwa..."
                                                className="h-8 w-40 max-w-[40%] text-xs placeholder:text-muted-foreground/60"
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
                <Card className="gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <HeartHandshake className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-semibold">
                                Pengkajian Spiritual &amp; Asesmen Spiritual Tambahan
                            </CardTitle>
                            <Badge
                                variant="outline"
                                className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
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
                        <CardContent className="grid grid-cols-1 gap-3 p-3 lg:grid-cols-2">
                            <div className="space-y-3 rounded-lg border p-3">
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
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            {(['Berdiri', 'Duduk', 'Berbaring'] as const).map((posisi) => (
                                                <TabsTrigger key={posisi} value={posisi}>
                                                    <span className="text-xs tracking-tight">{posisi}</span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium">Diagnosis Spiritual</span>
                                    <Tabs
                                        value={spiritual.diagnosisSpiritual}
                                        onValueChange={(v) =>
                                            setSpiritual((prev) => ({
                                                ...prev,
                                                diagnosisSpiritual: v as SpiritualState['diagnosisSpiritual'],
                                            }))
                                        }
                                        className="shrink-0"
                                    >
                                        <TabsList variant="line">
                                            {(
                                                ['Bisa Melakukan Ibadah Standar', 'Perlu Bimbingan', 'Lainnya'] as const
                                            ).map((diag) => (
                                                <TabsTrigger key={diag} value={diag}>
                                                    <span className="text-xs tracking-tight">{diag}</span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>
                            </div>

                            <div className="space-y-2.5 rounded-lg border p-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-foreground">Asesmen Spiritual Tambahan</span>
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
                <Card className="gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-start justify-between gap-2 px-3 py-2.5">
                        <div className="flex items-start gap-2.5">
                            <Sparkles className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <div className="space-y-0.5">
                                <CardTitle className="text-sm font-semibold">
                                    Asesmen Lanjutan &amp; Pencegahan Risiko
                                </CardTitle>
                            </div>
                        </div>

                        <Badge
                            variant="outline"
                            className="shrink-0 rounded-md px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                        >
                            Primary Survey
                        </Badge>
                    </CardHeader>

                    <CardContent className="space-y-3 p-3">
                        <div className="space-y-1.5">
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
                                                'h-8 justify-center gap-1.5 text-xs font-medium',
                                                active && 'border-emerald-600 font-semibold text-emerald-700',
                                            )}
                                        >
                                            <Icon className="size-3.5 text-emerald-700" />
                                            {label}
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="space-y-1.5">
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
                                className="min-h-16 text-xs placeholder:text-muted-foreground/60"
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
                                    className="h-7 px-3 text-xs font-medium"
                                >
                                    Batal / Tutup
                                </Button>
                                <Button
                                    type="button"
                                    size="xs"
                                    onClick={handleSimpanAsesmen}
                                    className="h-7 gap-1.5 bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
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
