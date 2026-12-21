import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ShieldAlert, Stethoscope } from 'lucide-react'
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ComponentProps,
    type Dispatch,
    type SetStateAction,
} from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { apiInternal } from '~/lib/axios'
import { cn } from '~/lib/utils'
import { FormNyeri } from '../../components/form-nyeri'
import {
    PengkajianNutrisiResikoJatuhHdModal,
    type PengkajianNutrisiResikoJatuhHdState,
} from '../../components/pengkajian-nutrisi-resiko-jatuh-hd'
import { PeresepanHdModal } from '../../components/peresepan-hd'
import { wongBakerOptions } from './consts'
import type { NyeriEdukasiState, RisikoJatuhState, SkriningGiziState } from './types'

type BannerCacheShape = {
    patient?: {
        age?: string
        ageYears?: number | null
        pasienId?: string
    }
    visit?: {
        unit?: string
        poliId?: string
        transactionNo?: string
        isHd?: boolean
        jenisGizi?: 'anak' | 'dewasa'
        jenisRisikoJatuh?: 'anak' | 'dewasa' | 'hd'
    }
}

type RisikoJatuhGiziApiResponse = {
    meta?: {
        medisId?: string
        pasienId?: string
    }
    risikoJatuh?: {
        pegangPenopang?: boolean
        berjalanTidakSeimbang?: boolean
        humptyDumptyScore?: string
        hasil?: string
        jenis?: string
        nilai?: string
        keterangan?: string
        tindakan?: string
    }
    skriningGizi?: Partial<SkriningGiziState> & {
        jenis?: string
        skor?: number
        keterangan?: string
        kesimpulan?: string
    }
    nyeri?: {
        nyeri?: string
        metode?: string
        nilai?: string
        keterangan?: string
    }
    kebutuhanEdukasi?: {
        ada?: string
        keterangan?: string
    }
    hemodialisis?: Partial<PengkajianNutrisiResikoJatuhHdState> | null
}

function getPatientAgeInYears(age: string): number | null {
    const normalizedAge = age.toLowerCase()
    const years = normalizedAge.match(/(\d+(?:[.,]\d+)?)\s*(?:thn|tahun|th)\b/)
    const months = normalizedAge.match(/(\d+(?:[.,]\d+)?)\s*(?:bln|bulan|bl)\b/)
    const monthValue = months ? Number(months[1].replace(',', '.')) : 0

    if (years) return Number(years[1].replace(',', '.')) + monthValue / 12
    if (months) return monthValue / 12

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

const PERTANYAAN_GIZI_DEWASA: Array<[keyof SkriningGiziState, string]> = [
    ['terlihatKurus', 'Apakah pasien terlihat kurus?'],
    ['pakaianLonggar', 'Apakah pakaian terasa lebih longgar?'],
    ['kehilanganBb', 'Apakah akhir-akhir ini pasien kehilangan berat badan secara tidak sengaja (3-6 bulan terakhir)?'],
    ['penurunanAsupan', 'Apakah asupan makan pasien menurun selama 1 minggu terakhir?'],
    ['lemahLelah', 'Apakah pasien merasa lemah, lelah, atau tidak bertenaga?'],
    [
        'penyakitPerubahanMakan',
        'Apakah pasien menderita penyakit yang mengakibatkan perubahan jumlah atau jenis makanan?',
    ],
]

const PERTANYAAN_GIZI_ANAK: Array<[keyof SkriningGiziState, string]> = [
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

type NyeriEdukasiControlsProps = {
    nyeriEdukasi: NyeriEdukasiState
    setNyeriEdukasi: Dispatch<SetStateAction<NyeriEdukasiState>>
    onKeluhanChange: (value: string) => void
}

function NyeriEdukasiControls({ nyeriEdukasi, setNyeriEdukasi, onKeluhanChange }: NyeriEdukasiControlsProps) {
    return (
        <div className="space-y-3 border-t pt-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-1">
                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-sm font-medium text-foreground">Keluhan nyeri</span>
                        <span className="text-xs text-muted-foreground">Skor {nyeriEdukasi.skorNyeri}</span>
                    </div>
                    <RadioGroup
                        value={nyeriEdukasi.keluhanNyeri}
                        onValueChange={onKeluhanChange}
                        className="flex flex-wrap items-center gap-3"
                    >
                        {(['Tidak Nyeri', 'Ada Nyeri'] as const).map((value, index) => {
                            const id = `keluhan-nyeri-${index}`
                            return (
                                <div key={value} className="flex items-center gap-1.5">
                                    <RadioGroupItem
                                        value={value}
                                        id={id}
                                        onClick={() => {
                                            if (value === 'Ada Nyeri' && nyeriEdukasi.keluhanNyeri === value) {
                                                setNyeriEdukasi((prev) => ({ ...prev, modalNyeriOpen: true }))
                                            }
                                        }}
                                    />
                                    <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
                                        {value}
                                    </Label>
                                </div>
                            )
                        })}
                    </RadioGroup>
                </div>

                <div className="space-y-1.5">
                    <span className="block text-sm font-medium text-foreground">
                        Kebutuhan edukasi pasien dan keluarga
                    </span>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <RadioGroup
                            value={nyeriEdukasi.kebutuhanEdukasi}
                            onValueChange={(value) =>
                                setNyeriEdukasi((prev) => ({
                                    ...prev,
                                    kebutuhanEdukasi: value === 'Ada Kebutuhan' ? 'Ada Kebutuhan' : 'Tidak Ada',
                                }))
                            }
                            className="flex flex-wrap items-center gap-3"
                        >
                            {(['Tidak Ada', 'Ada Kebutuhan'] as const).map((value, index) => {
                                const id = `kebutuhan-edukasi-${index}`
                                return (
                                    <div key={value} className="flex items-center gap-1.5">
                                        <RadioGroupItem value={value} id={id} />
                                        <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
                                            {value}
                                        </Label>
                                    </div>
                                )
                            })}
                        </RadioGroup>
                        {nyeriEdukasi.kebutuhanEdukasi === 'Ada Kebutuhan' && (
                            <Input
                                value={nyeriEdukasi.kebutuhanEdukasiKeterangan}
                                onChange={(event) =>
                                    setNyeriEdukasi((prev) => ({
                                        ...prev,
                                        kebutuhanEdukasiKeterangan: event.target.value,
                                    }))
                                }
                                placeholder="Jelaskan kebutuhan edukasi"
                                aria-label="Keterangan kebutuhan edukasi"
                                className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:w-56"
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export type RisikoJatuhSectionOutput = {
    risikoJatuh: RisikoJatuhState
    skriningGizi: SkriningGiziState
    nyeriEdukasi: NyeriEdukasiState
    giziAssessment: {
        jenis: 'dewasa' | 'anak'
        skor: number
        keterangan: string
        kesimpulan: string
    }
    asesmenHd: PengkajianNutrisiResikoJatuhHdState | null
}

type RisikoJatuhDewasaSectionProps = {
    noRm: string
    medisId?: string
    umurPasien: string
    poliId: string
    risikoJatuh: RisikoJatuhState
    setRisikoJatuh: Dispatch<SetStateAction<RisikoJatuhState>>
    registerGetter: (getter: () => RisikoJatuhSectionOutput) => void
    resikoTinggi?: boolean
    onKondisiKhususChange?: (checked: boolean) => void
}

export function RisikoJatuhDewasaSection({
    noRm,
    medisId: medisIdProp,
    umurPasien,
    poliId,
    risikoJatuh,
    setRisikoJatuh,
    registerGetter,
    resikoTinggi,
    onKondisiKhususChange,
}: RisikoJatuhDewasaSectionProps) {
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

    const medisId = medisIdProp || medisIdParam || bannerCache?.visit?.transactionNo || undefined
    const pasienId = bannerCache?.patient?.pasienId || targetId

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

    const [pengkajianNutrisiResikoJatuhHdOpen, setPengkajianNutrisiResikoJatuhHdOpen] = useState(false)
    const [peresepanHdOpen, setPeresepanHdOpen] = useState(false)
    const [asesmenHd, setAsesmenHd] = useState<PengkajianNutrisiResikoJatuhHdState | null>(null)

    useEffect(() => {
        if (typeof resikoTinggi === 'boolean') {
            setSkriningGizi((prev) =>
                prev.kondisiKhusus === resikoTinggi ? prev : { ...prev, kondisiKhusus: resikoTinggi },
            )
        }
    }, [resikoTinggi])

    const { data: sectionData } = useQuery({
        queryKey: ['risiko-jatuh-gizi', pasienId, medisId],
        enabled: Boolean(pasienId && medisId),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        queryFn: async ({ signal }) => {
            const res = await apiInternal.get(`/webservice/rawat-jalan/pasien/${pasienId}/risiko-jatuh-gizi`, {
                params: { medis_id: medisId },
                signal,
            })
            return (res?.data?.data ?? res?.data ?? res) as RisikoJatuhGiziApiResponse
        },
    })

    useEffect(() => {
        if (!sectionData) return

        const rj = sectionData.risikoJatuh
        if (rj) {
            const rawScore = rj.humptyDumptyScore
            const mappedHdScore: RisikoJatuhState['humptyDumptyScore'] =
                rawScore === '>=12' || rawScore === '<12' ? rawScore : ''

            setRisikoJatuh((prev) => ({
                ...prev,
                pegangPenopang: Boolean(rj.pegangPenopang),
                berjalanTidakSeimbang: Boolean(rj.berjalanTidakSeimbang),
                humptyDumptyScore: mappedHdScore,
                langkahPencegahan: rj.tindakan || rj.hasil || prev.langkahPencegahan || '',
            }))
        }

        const gizi = sectionData.skriningGizi
        if (gizi) {
            setSkriningGizi((prev) => ({
                ...prev,
                terlihatKurus: Boolean(gizi.terlihatKurus),
                pakaianLonggar: Boolean(gizi.pakaianLonggar),
                kehilanganBb: Boolean(gizi.kehilanganBb),
                penurunanAsupan: Boolean(gizi.penurunanAsupan),
                lemahLelah: Boolean(gizi.lemahLelah),
                penyakitPerubahanMakan: Boolean(gizi.penyakitPerubahanMakan),
                anakTampakKurus: Boolean(gizi.anakTampakKurus),
                anakPenurunanBeratBadan: Boolean(gizi.anakPenurunanBeratBadan),
                anakDiareMuntah: Boolean(gizi.anakDiareMuntah),
                anakKondisiBerisikoMalnutrisi: Boolean(gizi.anakKondisiBerisikoMalnutrisi),
                kondisiKhusus: Boolean(gizi.kondisiKhusus),
                rujukAhliGizi: Boolean(gizi.rujukAhliGizi),
            }))
        }

        const nyeriApi = sectionData.nyeri
        const edukasiApi = sectionData.kebutuhanEdukasi
        if (nyeriApi || edukasiApi) {
            setNyeriEdukasi((prev) => ({
                ...prev,
                keluhanNyeri:
                    nyeriApi?.nyeri?.toLowerCase() === 'ya' || nyeriApi?.nyeri?.toLowerCase() === 'ada'
                        ? 'Ada Nyeri'
                        : 'Tidak Nyeri',
                skorNyeri: nyeriApi?.nilai ? Number(nyeriApi.nilai) || 0 : 0,
                numericScore: nyeriApi?.nilai ?? '',
                kebutuhanEdukasi:
                    edukasiApi?.ada?.toLowerCase() === 'ya' || edukasiApi?.ada?.toLowerCase() === 'ada'
                        ? 'Ada Kebutuhan'
                        : 'Tidak Ada',
                kebutuhanEdukasiKeterangan: edukasiApi?.keterangan ?? '',
            }))
        }

        const hd = sectionData.hemodialisis
        if (hd) {
            setAsesmenHd((prev) => ({
                perubahanBb: hd.perubahanBb ?? prev?.perubahanBb ?? 'Tidak',
                jumlahPenurunanBb: hd.jumlahPenurunanBb ?? prev?.jumlahPenurunanBb ?? '0.5-5',
                intakeKurang: hd.intakeKurang ?? prev?.intakeKurang ?? 'Tidak',
                skorNutrisi: hd.skorNutrisi ?? 0,
                statusNutrisi: hd.statusNutrisi ?? 'Tidak perlu konsultasi dengan ahli gizi',
                intervensiInput: '',
                daftarIntervensi: hd.daftarIntervensi ?? prev?.daftarIntervensi ?? [],
                riwayatJatuh: hd.riwayatJatuh ?? prev?.riwayatJatuh ?? 'Tidak',
                diagnosisSekunder: hd.diagnosisSekunder ?? prev?.diagnosisSekunder ?? 'Tidak',
                alatBantuJalan: hd.alatBantuJalan ?? prev?.alatBantuJalan ?? 'normal',
                terapiHeparin: hd.terapiHeparin ?? prev?.terapiHeparin ?? 'Tidak',
                caraBerjalan: hd.caraBerjalan ?? prev?.caraBerjalan ?? 'normal',
                statusMental: hd.statusMental ?? prev?.statusMental ?? 'sesuai',
                skorRisikoJatuh: hd.skorRisikoJatuh ?? 0,
                kategoriRisikoJatuh: hd.kategoriRisikoJatuh ?? 'Tidak Berisiko',
            }))
        }
    }, [sectionData, setRisikoJatuh])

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

    const isBerisikoJatuh = risikoJatuh.pegangPenopang || risikoJatuh.berjalanTidakSeimbang

    const umurPasienTahun = useMemo(() => {
        if (typeof bannerCache?.patient?.ageYears === 'number') {
            return bannerCache.patient.ageYears
        }
        return getPatientAgeInYears(bannerCache?.patient?.age ?? umurPasien)
    }, [bannerCache?.patient?.ageYears, bannerCache?.patient?.age, umurPasien])

    const resolvedPoliId = bannerCache?.visit?.poliId ?? poliId
    const isPoliHemodialisis = resolvedPoliId.trim().toUpperCase() === 'HEMODIALIS'

    const isGiziDewasa =
        bannerCache?.visit?.jenisGizi !== undefined
            ? bannerCache.visit.jenisGizi === 'dewasa'
            : umurPasienTahun !== null && umurPasienTahun > 18

    const isRisikoJatuhDewasa =
        bannerCache?.visit?.jenisRisikoJatuh !== undefined
            ? bannerCache.visit.jenisRisikoJatuh === 'dewasa'
            : umurPasienTahun !== null && umurPasienTahun > 18

    const skorGiziCheckbox = isGiziDewasa
        ? [
              skriningGizi.terlihatKurus,
              skriningGizi.pakaianLonggar,
              skriningGizi.kehilanganBb,
              skriningGizi.penurunanAsupan,
              skriningGizi.lemahLelah,
              skriningGizi.penyakitPerubahanMakan,
          ].filter(Boolean).length
        : (skriningGizi.anakTampakKurus ? 2 : 0) +
          (skriningGizi.anakPenurunanBeratBadan ? 1 : 0) +
          (skriningGizi.anakDiareMuntah ? 1 : 0) +
          (skriningGizi.anakKondisiBerisikoMalnutrisi ? 1 : 0)

    const skorGizi = skorGiziCheckbox > 0 ? skorGiziCheckbox : (sectionData?.skriningGizi?.skor ?? 0)
    const hasilSkriningGizi = getNutritionAssessment(isGiziDewasa, skorGizi)
    const statusGiziTampil = sectionData?.skriningGizi?.keterangan || hasilSkriningGizi.status
    const kesimpulanGiziTampil = sectionData?.skriningGizi?.kesimpulan || hasilSkriningGizi.conclusion
    const pertanyaanGizi = isGiziDewasa ? PERTANYAAN_GIZI_DEWASA : PERTANYAAN_GIZI_ANAK
    const computedNyeri = useMemo(() => getCalculatedScore(nyeriEdukasi), [nyeriEdukasi])

    useEffect(() => {
        registerGetter(() => ({
            risikoJatuh,
            skriningGizi,
            nyeriEdukasi,
            giziAssessment: {
                jenis: isGiziDewasa ? 'dewasa' : 'anak',
                skor: skorGizi,
                keterangan: statusGiziTampil,
                kesimpulan: kesimpulanGiziTampil,
            },
            asesmenHd,
        }))
    }, [
        risikoJatuh,
        skriningGizi,
        nyeriEdukasi,
        isGiziDewasa,
        skorGizi,
        statusGiziTampil,
        kesimpulanGiziTampil,
        asesmenHd,
        registerGetter,
    ])

    const handleKeluhanNyeriChange = useCallback(
        (value: string) => {
            const nextValue = value === 'Ada Nyeri' ? 'Ada Nyeri' : 'Tidak Nyeri'
            setNyeriEdukasi((prev) => ({
                ...prev,
                keluhanNyeri: nextValue,
                skorNyeri: nextValue === 'Ada Nyeri' ? computedNyeri.score : 0,
                modalNyeriOpen: nextValue === 'Ada Nyeri',
            }))
        },
        [computedNyeri.score],
    )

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

    return (
        <>
            <div className={cn(isPoliHemodialisis ? 'grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5' : 'space-y-4')}>
                {isPoliHemodialisis && (
                    <Card className="flex h-full flex-col gap-0 py-0 shadow-none">
                        <CardHeader className="px-4 py-4 sm:px-5">
                            <CardTitle className="text-sm font-medium sm:text-base">Asesmen hemodialisis</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setPengkajianNutrisiResikoJatuhHdOpen(true)}
                                    className="h-auto min-h-10 whitespace-normal px-3 py-2 text-center text-sm font-normal"
                                >
                                    Pengkajian Nutrisi dan Risiko Jatuh HD
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setPeresepanHdOpen(true)}
                                    className="h-auto min-h-10 whitespace-normal px-3 py-2 text-center text-sm font-normal"
                                >
                                    Peresepan HD
                                </Button>
                            </div>
                            <div className="mt-auto">
                                <NyeriEdukasiControls
                                    nyeriEdukasi={nyeriEdukasi}
                                    setNyeriEdukasi={setNyeriEdukasi}
                                    onKeluhanChange={handleKeluhanNyeriChange}
                                />
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className={cn('grid grid-cols-1 gap-3.5', !isPoliHemodialisis && 'lg:grid-cols-2 lg:gap-4')}>
                    {!isPoliHemodialisis && (
                        <Card className="flex h-full min-w-0 flex-col gap-0 py-0 shadow-none">
                            <CardHeader className="flex flex-wrap items-start justify-between gap-2 px-4 py-4 sm:px-5">
                                <div className="flex items-start gap-2.5">
                                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <div className="space-y-0.5">
                                        <CardTitle className="text-sm font-medium sm:text-base">
                                            {umurPasienTahun === null
                                                ? 'Risiko Jatuh'
                                                : isRisikoJatuhDewasa
                                                  ? 'Risiko Jatuh Dewasa'
                                                  : 'Risiko Jatuh Anak · Humpty Dumpty'}
                                        </CardTitle>
                                    </div>
                                </div>

                                <span
                                    className={cn(
                                        'shrink-0 text-xs font-medium',
                                        umurPasienTahun === null
                                            ? 'text-amber-700'
                                            : isRisikoJatuhDewasa
                                              ? isBerisikoJatuh
                                                  ? 'text-red-700'
                                                  : 'text-green-700'
                                              : risikoJatuh.humptyDumptyScore === ''
                                                ? 'text-amber-700'
                                                : risikoJatuh.humptyDumptyScore === '>=12'
                                                  ? 'text-red-700'
                                                  : 'text-green-700',
                                    )}
                                >
                                    {umurPasienTahun === null
                                        ? 'Umur tidak tersedia'
                                        : isRisikoJatuhDewasa
                                          ? isBerisikoJatuh
                                              ? 'Berisiko'
                                              : 'Tidak Berisiko'
                                          : risikoJatuh.humptyDumptyScore === ''
                                            ? 'Belum dinilai'
                                            : risikoJatuh.humptyDumptyScore === '>=12'
                                              ? 'Risiko Tinggi'
                                              : 'Risiko Rendah'}
                                </span>
                            </CardHeader>

                            <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                                {umurPasienTahun === null ? (
                                    <p className="text-sm text-muted-foreground">
                                        Umur pasien belum tersedia. Risiko jatuh belum dapat ditampilkan.
                                    </p>
                                ) : isRisikoJatuhDewasa ? (
                                    <div className="space-y-3 leading-relaxed">
                                        <div className="flex items-start gap-2.5">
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
                                                className="cursor-pointer text-sm font-normal leading-relaxed"
                                            >
                                                Apakah pasien memegang pinggiran kursi/meja/benda lain sebagai penopang
                                                saat akan duduk?
                                            </Label>
                                        </div>

                                        <div className="flex items-start gap-2.5">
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
                                                className="cursor-pointer text-sm font-normal leading-relaxed"
                                            >
                                                Cara berjalan pasien saat akan duduk di kursi. Apakah pasien tampak
                                                tidak seimbang/sempoyongan/limbung?
                                            </Label>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="space-y-2">
                                            <span className="text-sm font-medium">Skor Humpty Dumpty</span>
                                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => handleHumptyDumptyScoreChange('>=12')}
                                                    className={cn(
                                                        'h-auto min-h-10 justify-start whitespace-normal p-2.5 text-left text-sm',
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
                                                        'h-auto min-h-10 justify-start whitespace-normal p-2.5 text-left text-sm',
                                                        risikoJatuh.humptyDumptyScore === '<12' &&
                                                            'border-green-700 font-medium text-green-800',
                                                    )}
                                                >
                                                    Skor &lt; 12 (Risiko Rendah)
                                                </Button>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Risiko tinggi: skor ≥ 12 · Risiko rendah: skor &lt; 12
                                            </p>
                                        </div>
                                        <div className="border-t pt-3">
                                            <p className="text-sm font-medium text-foreground">
                                                Kesimpulan risiko jatuh anak
                                            </p>
                                            {risikoJatuh.humptyDumptyScore === '' ? (
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Pilih kategori skor untuk menentukan langkah pencegahan.
                                                </p>
                                            ) : (
                                                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                                                    {getHumptyDumptyEducation(risikoJatuh.humptyDumptyScore === '>=12')}
                                                </p>
                                            )}
                                        </div>
                                    </>
                                )}

                                <NyeriEdukasiControls
                                    nyeriEdukasi={nyeriEdukasi}
                                    setNyeriEdukasi={setNyeriEdukasi}
                                    onKeluhanChange={handleKeluhanNyeriChange}
                                />
                            </CardContent>
                        </Card>
                    )}

                    <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                        <CardHeader className="flex flex-wrap items-start justify-between gap-2 px-4 py-4 sm:px-5">
                            <div className="flex items-start gap-2.5">
                                <Stethoscope className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <CardTitle className="text-sm font-medium sm:text-base">
                                        {isGiziDewasa ? 'Skrining Gizi pada Dewasa' : 'Skrining Gizi Anak'}
                                    </CardTitle>
                                </div>
                            </div>

                            <span className="shrink-0 text-xs text-muted-foreground">Skor: {skorGizi}</span>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
                            <div className="space-y-3 leading-relaxed">
                                {pertanyaanGizi.map(([key, text]) => (
                                    <div key={key} className="flex items-start gap-2.5">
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
                                            className="cursor-pointer text-sm font-normal leading-relaxed"
                                        >
                                            {text}
                                        </Label>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="space-y-1">
                                    <p className="text-sm font-medium text-foreground">{statusGiziTampil}</p>
                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                        {kesimpulanGiziTampil}
                                    </p>
                                </div>
                                <span
                                    className={cn(
                                        'shrink-0 text-xs font-medium',
                                        hasilSkriningGizi.riskLevel === 'high'
                                            ? 'text-red-700'
                                            : hasilSkriningGizi.riskLevel === 'medium'
                                              ? 'text-amber-700'
                                              : 'text-green-700',
                                    )}
                                >
                                    {hasilSkriningGizi.riskLevel === 'high'
                                        ? 'Risiko Tinggi'
                                        : hasilSkriningGizi.riskLevel === 'medium'
                                          ? 'Risiko Sedang'
                                          : 'Risiko Rendah'}
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 px-0.5">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="gizi-khusus"
                                        checked={resikoTinggi ?? skriningGizi.kondisiKhusus}
                                        disabled={!medisId || saveResikoTinggiMutation.isPending}
                                        onCheckedChange={(v) => {
                                            const checked = v === true
                                            setSkriningGizi((prev) => ({ ...prev, kondisiKhusus: checked }))
                                            onKondisiKhususChange?.(checked)
                                            saveResikoTinggiMutation.mutate(checked)
                                        }}
                                        className="cursor-pointer"
                                    />
                                    <Label htmlFor="gizi-khusus" className="cursor-pointer text-sm font-normal">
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
                                    <Label htmlFor="gizi-rujuk" className="cursor-pointer text-sm font-normal">
                                        Rekomendasi Rujuk Ahli Gizi
                                    </Label>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {nyeriEdukasi.modalNyeriOpen && (
                <FormNyeri
                    nyeriEdukasi={nyeriEdukasi}
                    setNyeriEdukasi={setNyeriEdukasi as ComponentProps<typeof FormNyeri>['setNyeriEdukasi']}
                    computedNyeri={computedNyeri}
                    onSimpan={handleSimpanModalNyeri}
                    onClose={() => setNyeriEdukasi((prev) => ({ ...prev, modalNyeriOpen: false }))}
                />
            )}

            {pengkajianNutrisiResikoJatuhHdOpen && (
                <PengkajianNutrisiResikoJatuhHdModal
                    open={pengkajianNutrisiResikoJatuhHdOpen}
                    onOpenChange={setPengkajianNutrisiResikoJatuhHdOpen}
                    initialData={asesmenHd ?? undefined}
                    onChange={setAsesmenHd}
                    onSimpan={setAsesmenHd}
                />
            )}

            {peresepanHdOpen && <PeresepanHdModal open={peresepanHdOpen} onOpenChange={setPeresepanHdOpen} />}
        </>
    )
}