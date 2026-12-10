import { ShieldAlert, Stethoscope } from 'lucide-react'
import { memo, useCallback, useMemo, useState, type ComponentProps, type Dispatch, type SetStateAction } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { cn } from '~/lib/utils'
import { FormNyeri } from '../../components/form-nyeri'
import { PengkajianNutrisiResikoJatuhHdModal } from '../../components/pengkajian-nutrisi-resiko-jatuh-hd'
import { PeresepanHdModal } from '../../components/peresepan-hd'
import { wongBakerOptions } from './consts'
import type { NyeriEdukasiState, RisikoJatuhState, SkriningGiziState } from './types'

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

//fuction getHu 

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

const NyeriEdukasiControls = memo(function NyeriEdukasiControls({
    nyeriEdukasi,
    setNyeriEdukasi,
    onKeluhanChange,
}: NyeriEdukasiControlsProps) {
    return (
        <div className="space-y-3 border-t pt-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-1">
                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold text-foreground sm:text-[13px]">Keluhan Nyeri</span>
                        <Badge
                            variant="outline"
                            className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                        >
                            Skor {nyeriEdukasi.skorNyeri}
                        </Badge>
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
                                    <Label htmlFor={id} className="cursor-pointer text-xs font-normal tracking-tight">
                                        {value}
                                    </Label>
                                </div>
                            )
                        })}
                    </RadioGroup>
                </div>

                <div className="space-y-1.5">
                    <span className="block text-xs font-semibold text-foreground sm:text-[13px]">
                        Kebutuhan Edukasi Pasien &amp; Keluarga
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
                                        <Label
                                            htmlFor={id}
                                            className="cursor-pointer text-xs font-normal tracking-tight"
                                        >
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
                                className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:w-56"
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
})

type RisikoJatuhDewasaSectionProps = {
    umurPasien: string
    poliId: string
    risikoJatuh: RisikoJatuhState
    setRisikoJatuh: Dispatch<SetStateAction<RisikoJatuhState>>
    skriningGizi: SkriningGiziState
    setSkriningGizi: Dispatch<SetStateAction<SkriningGiziState>>
    nyeriEdukasi: NyeriEdukasiState
    setNyeriEdukasi: Dispatch<SetStateAction<NyeriEdukasiState>>
}

export const RisikoJatuhDewasaSection = memo(function RisikoJatuhDewasaSection({
    umurPasien,
    poliId,
    risikoJatuh,
    setRisikoJatuh,
    skriningGizi,
    setSkriningGizi,
    nyeriEdukasi,
    setNyeriEdukasi,
}: RisikoJatuhDewasaSectionProps) {
    const [pengkajianNutrisiResikoJatuhHdOpen, setPengkajianNutrisiResikoJatuhHdOpen] = useState(false)
    const [peresepanHdOpen, setPeresepanHdOpen] = useState(false)

    const isBerisikoJatuh = risikoJatuh.pegangPenopang || risikoJatuh.berjalanTidakSeimbang
    const umurPasienTahun = useMemo(() => getPatientAgeInYears(umurPasien), [umurPasien])
    const isPasienDewasa = umurPasienTahun !== null && umurPasienTahun > 17
    const isPoliHemodialisis = ['HEMODIALIS', 'HEMODIALISIS'].includes(poliId.trim().toUpperCase())

    const skorGizi = isPasienDewasa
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

    const hasilSkriningGizi = getNutritionAssessment(isPasienDewasa, skorGizi)
    const pertanyaanGizi = isPasienDewasa ? PERTANYAAN_GIZI_DEWASA : PERTANYAAN_GIZI_ANAK
    const computedNyeri = useMemo(() => getCalculatedScore(nyeriEdukasi), [nyeriEdukasi])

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
        [computedNyeri.score, setNyeriEdukasi],
    )

    const handleResolveModalNyeri = () => {
        setNyeriEdukasi((prev) => {
            const nextComputed = getCalculatedScore(prev)
            const adaNyeri = nextComputed.score > 0
            return {
                ...prev,
                skorNyeri: nextComputed.score,
                keluhanNyeri: adaNyeri ? 'Ada Nyeri' : 'Tidak Nyeri',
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
            <div
                className={cn(
                    isPoliHemodialisis
                        ? 'grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4'
                        : 'space-y-3.5 sm:space-y-4',
                )}
            >
                {isPoliHemodialisis && (
                    <Card className="flex h-full flex-col gap-0 py-0 shadow-none">
                        <CardHeader className="px-3 py-3 sm:px-4">
                            <CardTitle className="text-sm font-semibold sm:text-base">Asesmen Hemodialisis</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-1 flex-col gap-3.5 p-3 sm:p-4">
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setPengkajianNutrisiResikoJatuhHdOpen(true)}
                                    className="h-auto min-h-10 whitespace-normal bg-emerald-500 px-3 py-2 text-center text-xs font-medium text-white hover:bg-emerald-600 hover:text-white"
                                >
                                    Pengkajian Nutrisi dan Risiko Jatuh HD
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setPeresepanHdOpen(true)}
                                    className="h-auto min-h-10 whitespace-normal bg-emerald-500 px-3 py-2 text-center text-xs font-medium text-white hover:bg-emerald-600 hover:text-white"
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
                            <CardHeader className="flex flex-wrap items-start justify-between gap-2 px-3 py-3 sm:px-4">
                                <div className="flex items-start gap-2.5">
                                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <div className="space-y-0.5">
                                        <CardTitle className="text-sm font-semibold sm:text-base">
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
                                        'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium sm:text-xs',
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

                            <CardContent className="flex flex-1 flex-col justify-between gap-3.5 p-3 sm:p-4">
                                {umurPasienTahun === null ? (
                                    <p className="text-xs text-muted-foreground sm:text-sm">
                                        Umur pasien belum tersedia. Risiko jatuh belum dapat ditampilkan.
                                    </p>
                                ) : isPasienDewasa ? (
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
                                                className="cursor-pointer text-xs font-normal leading-relaxed sm:text-[13px]"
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
                                                className="cursor-pointer text-xs font-normal leading-relaxed sm:text-[13px]"
                                            >
                                                Cara berjalan pasien saat akan duduk di kursi. Apakah pasien tampak
                                                tidak seimbang/sempoyongan/limbung?
                                            </Label>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="space-y-2">
                                            <span className="text-xs font-semibold sm:text-[13px]">
                                                Skor Humpty Dumpty
                                            </span>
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
                                            <p className="text-[11px] text-muted-foreground sm:text-xs">
                                                Risiko tinggi: skor ≥ 12 · Risiko rendah: skor &lt; 12
                                            </p>
                                        </div>
                                        <div className="rounded-lg border p-3">
                                            <p className="text-xs font-semibold text-foreground sm:text-[13px]">
                                                Kesimpulan Risiko Jatuh Anak
                                            </p>
                                            {risikoJatuh.humptyDumptyScore === '' ? (
                                                <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">
                                                    Pilih kategori skor untuk menentukan langkah pencegahan.
                                                </p>
                                            ) : (
                                                <p className="mt-1 whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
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

                    {/* Skrining Gizi */}
                    <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                        <CardHeader className="flex flex-wrap items-start justify-between gap-2 px-3 py-3 sm:px-4">
                            <div className="flex items-start gap-2.5">
                                <Stethoscope className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <CardTitle className="text-sm font-semibold sm:text-base">
                                        {isPasienDewasa ? 'Skrining Gizi pada Dewasa' : 'Skrining Gizi Anak'}
                                    </CardTitle>
                                </div>
                            </div>

                            <Badge
                                variant="outline"
                                className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700 sm:text-xs"
                            >
                                Skor: {skorGizi}
                            </Badge>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col gap-3.5 p-3 sm:p-4">
                            <div className="space-y-2.5 leading-relaxed">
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
                                            className="cursor-pointer text-xs font-normal leading-relaxed sm:text-[13px]"
                                        >
                                            {text}
                                        </Label>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="space-y-0.5">
                                    <p className="text-xs font-semibold text-foreground sm:text-[13px]">
                                        {hasilSkriningGizi.status}
                                    </p>
                                    <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                                        {hasilSkriningGizi.conclusion}
                                    </p>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'w-fit shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium sm:text-xs',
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

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 px-0.5">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="gizi-khusus"
                                        checked={skriningGizi.kondisiKhusus}
                                        onCheckedChange={(v) =>
                                            setSkriningGizi((prev) => ({ ...prev, kondisiKhusus: v === true }))
                                        }
                                        className="cursor-pointer"
                                    />
                                    <Label
                                        htmlFor="gizi-khusus"
                                        className="cursor-pointer text-xs font-normal text-red-500"
                                    >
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

            {nyeriEdukasi.modalNyeriOpen && (
                <FormNyeri
                    nyeriEdukasi={nyeriEdukasi}
                    setNyeriEdukasi={setNyeriEdukasi as ComponentProps<typeof FormNyeri>['setNyeriEdukasi']}
                    computedNyeri={computedNyeri}
                    onSimpan={handleResolveModalNyeri}
                    onClose={handleResolveModalNyeri}
                />
            )}

            {pengkajianNutrisiResikoJatuhHdOpen && (
                <PengkajianNutrisiResikoJatuhHdModal
                    open={pengkajianNutrisiResikoJatuhHdOpen}
                    onOpenChange={setPengkajianNutrisiResikoJatuhHdOpen}
                />
            )}

            {peresepanHdOpen && <PeresepanHdModal open={peresepanHdOpen} onOpenChange={setPeresepanHdOpen} />}
        </>
    )
})