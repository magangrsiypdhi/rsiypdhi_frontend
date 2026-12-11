import { ChevronDown, ChevronUp, HeartHandshake } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { cn } from '~/lib/utils'
import type { SpiritualState } from './types'

type PengkajianSpiritualSectionProps = {
    noRm: string
    registerGetter: (getter: () => SpiritualState) => void
}

export function PengkajianSpiritualSection({ noRm, registerGetter }: PengkajianSpiritualSectionProps) {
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

    useEffect(() => {
        registerGetter(() => spiritual)
    }, [spiritual, registerGetter])

    useEffect(() => {
        let active = true
        async function fetchSpiritual() {
            // TODO: Tarik data spiritual berdasarkan noRm
        }
        fetchSpiritual()
        return () => {
            active = false
        }
    }, [noRm])

    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="flex flex-row items-start justify-between gap-3 px-4 py-4 sm:items-center sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                    <HeartHandshake className="size-4 shrink-0 text-muted-foreground" />
                    <CardTitle className="text-sm font-medium sm:text-base">
                        Pengkajian spiritual
                    </CardTitle>
                    <span className="text-xs text-muted-foreground">
                        Sholat: {spiritual.posisiSholat} · {spiritual.thoharohBerwudhu ? 'Berwudhu' : 'Tayamum'}
                    </span>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="shrink-0"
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
                <CardContent className="grid grid-cols-1 gap-4 px-4 pb-4 sm:px-5 sm:pb-5 lg:grid-cols-2 lg:gap-5">
                    <div className="space-y-4 border-b pb-4 lg:border-b-0 lg:pb-0">
                        <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                            <span className="text-sm font-medium text-foreground">Kemampuan ibadah</span>
                            <span className="text-xs text-muted-foreground">
                                Asesmen kebutuhan spiritual
                            </span>
                        </div>

                        <div className="space-y-2.5">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="spr-baligh"
                                    checked={spiritual.baligh}
                                    onCheckedChange={(v) => setSpiritual((prev) => ({ ...prev, baligh: v === true }))}
                                    className="cursor-pointer"
                                />
                                <Label htmlFor="spr-baligh" className="cursor-pointer text-sm font-normal">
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
                                <Label htmlFor="spr-halangan" className="cursor-pointer text-sm font-normal">
                                    Halangan Ibadah
                                </Label>
                            </div>

                            <div className="flex items-start gap-2">
                                <Checkbox
                                    id="spr-wudhu"
                                    checked={spiritual.thoharohBerwudhu}
                                    onCheckedChange={(v) =>
                                        setSpiritual((prev) => ({ ...prev, thoharohBerwudhu: v === true }))
                                    }
                                    className="mt-0.5 cursor-pointer"
                                />
                                <Label
                                    htmlFor="spr-wudhu"
                                    className="cursor-pointer text-sm font-normal leading-relaxed"
                                >
                                    Thoharoh dengan Berwudhu (Tidak dicentang = Tayamum)
                                </Label>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-sm font-medium">Posisi sholat</span>
                            <div className="flex flex-wrap gap-1.5">
                                {(['Berdiri', 'Duduk', 'Berbaring'] as const).map((posisi) => (
                                    <Button
                                        key={posisi}
                                        type="button"
                                        size="sm"
                                        variant={spiritual.posisiSholat === posisi ? 'default' : 'outline'}
                                        onClick={() => setSpiritual((prev) => ({ ...prev, posisiSholat: posisi }))}
                                        className="h-9 text-sm"
                                    >
                                        {posisi}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-sm font-medium">Diagnosis spiritual</span>
                            <div className="grid grid-cols-2 gap-2">
                                {(['Bisa Melakukan Ibadah Standar', 'Perlu Bimbingan', 'Lainnya'] as const).map(
                                    (diag, index) => (
                                        <div
                                            key={diag}
                                            className={cn(
                                                'flex min-w-0 items-center gap-2',
                                                diag === 'Lainnya' &&
                                                    spiritual.diagnosisSpiritual === 'Lainnya' &&
                                                    'col-span-2',
                                            )}
                                        >
                                            <Checkbox
                                                id={`spr-diagnosis-${index}`}
                                                checked={spiritual.diagnosisSpiritual === diag}
                                                onCheckedChange={(checked) =>
                                                    checked === true &&
                                                    setSpiritual((prev) => ({
                                                        ...prev,
                                                        diagnosisSpiritual: diag,
                                                    }))
                                                }
                                            />
                                            <Label
                                                htmlFor={`spr-diagnosis-${index}`}
                                                className="text-sm font-normal"
                                            >
                                                {diag}
                                            </Label>
                                            {diag === 'Lainnya' && spiritual.diagnosisSpiritual === 'Lainnya' && (
                                                <Input
                                                    value={spiritual.diagnosisSpiritualLainnya}
                                                    onChange={(event) =>
                                                        setSpiritual((prev) => ({
                                                            ...prev,
                                                            diagnosisSpiritualLainnya: event.target.value,
                                                        }))
                                                    }
                                                    placeholder="Jelaskan diagnosis lainnya"
                                                    aria-label="Diagnosis spiritual lainnya"
                                                    className="h-9 min-w-0 flex-1 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-teal-700"
                                                />
                                            )}
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 border-t pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-foreground">Asesmen tambahan</span>
                        </div>

                        <div className="space-y-2.5 pt-0.5">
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
                                        className="cursor-pointer text-sm font-normal"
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
    )
}