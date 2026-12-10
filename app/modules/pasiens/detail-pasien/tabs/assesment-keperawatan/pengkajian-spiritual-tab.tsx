import { ChevronDown, ChevronUp, HeartHandshake } from 'lucide-react'
import type { Dispatch, SetStateAction } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { cn } from '~/lib/utils'
import type { SpiritualState } from './types'

type PengkajianSpiritualSectionProps = {
    spiritual: SpiritualState
    setSpiritual: Dispatch<SetStateAction<SpiritualState>>
}

export function PengkajianSpiritualSection({ spiritual, setSpiritual }: PengkajianSpiritualSectionProps) {
    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardHeader className="flex flex-row items-start justify-between gap-2 px-3 py-3 sm:items-center sm:px-4">
                <div className="flex flex-wrap items-center gap-2">
                    <HeartHandshake className="size-4 shrink-0 text-muted-foreground" />
                    <CardTitle className="text-sm font-semibold sm:text-base">
                        Pengkajian Spiritual &amp; Asesmen Spiritual Tambahan
                    </CardTitle>
                    <Badge
                        variant="outline"
                        className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700 sm:text-xs"
                    >
                        Sholat: {spiritual.posisiSholat} · {spiritual.thoharohBerwudhu ? 'Berwudhu' : 'Tayamum'}
                    </Badge>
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
                <CardContent className="grid grid-cols-1 gap-3.5 p-3 sm:p-4 lg:grid-cols-2 lg:gap-4">
                    <div className="space-y-3.5 rounded-lg border p-3 sm:p-3.5">
                        <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                            <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Pengkajian Spiritual
                            </span>
                            <span className="text-[11px] text-muted-foreground sm:text-xs">
                                Kemampuan ibadah &amp; diagnosis kebutuhan spiritual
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
                                    className="cursor-pointer text-xs font-normal leading-relaxed"
                                >
                                    Thoharoh dengan Berwudhu (Tidak dicentang = Tayamum)
                                </Label>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-xs font-medium">Posisi Sholat</span>
                            <div className="flex flex-wrap gap-1.5">
                                {(['Berdiri', 'Duduk', 'Berbaring'] as const).map((posisi) => (
                                    <Button
                                        key={posisi}
                                        type="button"
                                        size="xs"
                                        variant={spiritual.posisiSholat === posisi ? 'default' : 'outline'}
                                        onClick={() => setSpiritual((prev) => ({ ...prev, posisiSholat: posisi }))}
                                        className="text-xs"
                                    >
                                        {posisi}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-xs font-medium">Diagnosis Spiritual</span>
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
                                                className="text-xs font-normal tracking-tight"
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
                                                    className="min-w-0 flex-1 text-muted-foreground/80 placeholder:text-muted-foreground/60 focus:ring-emerald-700 sm:text-sm"
                                                />
                                            )}
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3 rounded-lg border p-3 sm:p-3.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground sm:text-[13px]">
                                Asesmen Spiritual Tambahan
                            </span>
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
    )
}