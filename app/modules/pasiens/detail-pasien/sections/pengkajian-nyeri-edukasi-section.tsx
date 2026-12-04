import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { cn } from '~/lib/utils'

type MetodeSkalaNyeri = 'Numeric' | 'Wong-Baker' | 'FLACC' | 'NIPS'

type FlaccScores = {
    face: 0 | 1 | 2
    legs: 0 | 1 | 2
    activity: 0 | 1 | 2
    cry: 0 | 1 | 2
    consolability: 0 | 1 | 2
}

type NipsScores = {
    facialExpression: 0 | 1
    cry: 0 | 1 | 2
    breathingPatterns: 0 | 1
    arms: 0 | 1
    legs: 0 | 1
    stateOfArousal: 0 | 1
}

type NyeriEdukasiState = {
    tampilkanPanelNyeri: boolean
    keluhanNyeri: 'Tidak Nyeri' | 'Ada Nyeri'
    skorNyeri: number
    kebutuhanEdukasi: 'Tidak Ada' | 'Ada Kebutuhan'
    modalNyeriOpen: boolean
    metodeSkala: MetodeSkalaNyeri
    numericScore: string
    wongBakerScore: 0 | 2 | 4 | 6 | 8 | 10
    flacc: FlaccScores
    nips: NipsScores
}

const wongBakerOptions: Array<{ score: 0 | 2 | 4 | 6 | 8 | 10; label: string }> = [
    { score: 0, label: '0 - Tidak Sakit' },
    { score: 2, label: '2 - Sedikit Sakit' },
    { score: 4, label: '4 - Agak Mengganggu' },
    { score: 6, label: '6 - Mengganggu Aktivitas' },
    { score: 8, label: '8 - Sangat Mengganggu' },
    { score: 10, label: '10 - Tak Tertahankan' },
]

const flaccGroups: Array<{
    key: keyof FlaccScores
    title: string
    options: Array<{ value: 0 | 1 | 2; label: string }>
}> = [
    {
        key: 'face',
        title: 'Wajah (Face)',
        options: [
            { value: 0, label: '0: Tersenyum / tidak ada ekspresi' },
            { value: 1, label: '1: Sesekali meringis / mengerutkan kening' },
            { value: 2, label: '2: Dagu gemetar / rahang mengatup rapat' },
        ],
    },
    {
        key: 'legs',
        title: 'Kaki (Legs)',
        options: [
            { value: 0, label: '0: Posisi normal / santai' },
            { value: 1, label: '1: Tidak tenang / gelisah / tegang' },
            { value: 2, label: '2: Menendang atau kaki ditarik' },
        ],
    },
    {
        key: 'activity',
        title: 'Aktivitas (Activity)',
        options: [
            { value: 0, label: '0: Berbaring tenang, posisi normal' },
            { value: 1, label: '1: Menggeliat, bergeser maju mundur' },
            { value: 2, label: '2: Melengkung, kaku, atau menyentak' },
        ],
    },
    {
        key: 'cry',
        title: 'Menangis (Cry)',
        options: [
            { value: 0, label: '0: Tidak menangis' },
            { value: 1, label: '1: Mengerang atau merengek' },
            { value: 2, label: '2: Menangis terus, berteriak, isak tangis' },
        ],
    },
    {
        key: 'consolability',
        title: 'Konsolabilitas (Consolability)',
        options: [
            { value: 0, label: '0: Tenang, santai' },
            { value: 1, label: '1: Dapat ditenangkan dengan sentuhan' },
            { value: 2, label: '2: Sulit untuk ditenangkan' },
        ],
    },
]

const nipsGroups: Array<{
    key: keyof NipsScores
    title: string
    options: Array<{ value: 0 | 1 | 2; label: string }>
}> = [
    {
        key: 'facialExpression',
        title: 'Ekspresi Wajah',
        options: [
            { value: 0, label: '0: Otot wajah rileks' },
            { value: 1, label: '1: Meringis' },
        ],
    },
    {
        key: 'cry',
        title: 'Tangisan',
        options: [
            { value: 0, label: '0: Tidak menangis' },
            { value: 1, label: '1: Merengek' },
            { value: 2, label: '2: Menangis keras' },
        ],
    },
    {
        key: 'breathingPatterns',
        title: 'Pola Nafas',
        options: [
            { value: 0, label: '0: Rileks' },
            { value: 1, label: '1: Perubahan pola nafas' },
        ],
    },
    {
        key: 'arms',
        title: 'Lengan',
        options: [
            { value: 0, label: '0: Rileks' },
            { value: 1, label: '1: Fleksi / ekstensi' },
        ],
    },
    {
        key: 'legs',
        title: 'Tungkai',
        options: [
            { value: 0, label: '0: Rileks' },
            { value: 1, label: '1: Fleksi / ekstensi' },
        ],
    },
    {
        key: 'stateOfArousal',
        title: 'Tingkat Kesadaran',
        options: [
            { value: 0, label: '0: Tidur / bangun tenang' },
            { value: 1, label: '1: Rewel / gelisah' },
        ],
    },
]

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

export function PengkajianNyeriEdukasiSection() {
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

    const computed = getCalculatedScore(nyeriEdukasi)

    const handleKeluhanNyeriChange = (value: string) => {
        const nextValue = value === 'Ada Nyeri' ? 'Ada Nyeri' : 'Tidak Nyeri'
        setNyeriEdukasi((prev) => ({
            ...prev,
            keluhanNyeri: nextValue,
            skorNyeri: nextValue === 'Ada Nyeri' ? computed.score : 0,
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

    return (
        <>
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
                                    <TabsTrigger value="Ada Kebutuhan" className="h-6 cursor-pointer px-2.5 text-xs">
                                        Ada Kebutuhan
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>
                    </div>

                    {nyeriEdukasi.tampilkanPanelNyeri && (
                        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 p-3">
                            <span className="text-xs text-muted-foreground">
                                Metode aktif: <strong className="text-foreground">{nyeriEdukasi.metodeSkala}</strong> ·
                                Skor: <strong className="text-foreground">{nyeriEdukasi.skorNyeri}</strong>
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
                            Skor {computed.score} · {computed.statusText}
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
                                <TabsTrigger key={metode} value={metode} className="cursor-pointer text-xs font-medium">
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
        </>
    )
}
