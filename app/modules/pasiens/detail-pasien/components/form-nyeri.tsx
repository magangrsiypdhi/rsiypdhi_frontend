import type { Dispatch, SetStateAction } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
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

interface NyeriEdukasiState {
    modalNyeriOpen: boolean
    metodeSkala: MetodeSkalaNyeri
    numericScore: string
    wongBakerScore: number
    flacc: Record<string, number>
    nips: Record<string, number>
}

const wongBakerOptions = [
    { score: 0, label: 'Tidak nyeri' },
    { score: 2, label: 'Sedikit nyeri' },
    { score: 4, label: 'Nyeri sedikit lebih terasa' },
    { score: 6, label: 'Nyeri sedang' },
    { score: 8, label: 'Nyeri berat' },
    { score: 10, label: 'Nyeri sangat berat' },
]

const flaccGroups = [
    {
        key: 'face',
        title: 'Wajah (Face)',
        options: [
            { value: 0, label: 'Tidak ada ekspresi khusus atau tersenyum' },
            { value: 1, label: 'Kadang meringis atau mengernyit' },
            { value: 2, label: 'Sering meringis atau rahang mengatup' },
        ],
    },
    {
        key: 'legs',
        title: 'Kaki (Legs)',
        options: [
            { value: 0, label: 'Posisi normal atau rileks' },
            { value: 1, label: 'Gelisah atau tegang' },
            { value: 2, label: 'Menendang atau kaki tertekuk' },
        ],
    },
    {
        key: 'activity',
        title: 'Aktivitas (Activity)',
        options: [
            { value: 0, label: 'Berbaring tenang, bergerak dengan mudah' },
            { value: 1, label: 'Menggeliat atau tegang' },
            { value: 2, label: 'Kaku atau menyentak' },
        ],
    },
    {
        key: 'cry',
        title: 'Menangis (Cry)',
        options: [
            { value: 0, label: 'Tidak menangis' },
            { value: 1, label: 'Merintih atau mengeluh sesekali' },
            { value: 2, label: 'Menangis atau menjerit terus-menerus' },
        ],
    },
    {
        key: 'consolability',
        title: 'Kemampuan ditenangkan (Consolability)',
        options: [
            { value: 0, label: 'Tenang dan rileks' },
            { value: 1, label: 'Dapat ditenangkan dengan sentuhan atau bicara' },
            { value: 2, label: 'Sulit ditenangkan' },
        ],
    },
]

const nipsGroups = [
    {
        key: 'facialExpression',
        title: 'Ekspresi wajah',
        options: [
            { value: 0, label: 'Rileks' },
            { value: 1, label: 'Meringis' },
        ],
    },
    {
        key: 'cry',
        title: 'Menangis',
        options: [
            { value: 0, label: 'Tidak menangis' },
            { value: 1, label: 'Merengek' },
            { value: 2, label: 'Menangis kuat' },
        ],
    },
    {
        key: 'breathing',
        title: 'Pola pernapasan',
        options: [
            { value: 0, label: 'Rileks' },
            { value: 1, label: 'Tidak teratur' },
        ],
    },
    {
        key: 'arms',
        title: 'Lengan',
        options: [
            { value: 0, label: 'Rileks' },
            { value: 1, label: 'Fleksi atau ekstensi' },
        ],
    },
    {
        key: 'legs',
        title: 'Tungkai',
        options: [
            { value: 0, label: 'Rileks' },
            { value: 1, label: 'Fleksi atau ekstensi' },
        ],
    },
    {
        key: 'arousal',
        title: 'Kesadaran',
        options: [
            { value: 0, label: 'Tidur atau tenang' },
            { value: 1, label: 'Gelisah atau terjaga' },
        ],
    },
]

interface FormNyeriProps {
    nyeriEdukasi: NyeriEdukasiState
    setNyeriEdukasi: Dispatch<SetStateAction<NyeriEdukasiState>>
    computedNyeri: {
        score: number
        statusText: string
    }
    onSimpan: () => void
}

export function FormNyeri({ nyeriEdukasi, setNyeriEdukasi, computedNyeri, onSimpan }: FormNyeriProps) {
    return (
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
                            <TabsTrigger key={metode} value={metode} className="cursor-pointer text-xs font-medium">
                                {metode}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {/* 1. NUMERIC */}
                    <TabsContent value="Numeric" className="mt-0">
                        <div className="flex items-center gap-3 rounded-lg border border-emerald-200/70 bg-muted/30 p-1">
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
                                    className="space-y-2 rounded-lg border border-emerald-200/70 bg-muted/30 p-3"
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
                                    className="space-y-2 rounded-lg border border-emerald-200/70 bg-muted/30 p-3"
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
                        onClick={onSimpan}
                        className="h-7 bg-primary px-3 text-xs text-white hover:bg-emerald-800"
                    >
                        Terapkan Skor
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
