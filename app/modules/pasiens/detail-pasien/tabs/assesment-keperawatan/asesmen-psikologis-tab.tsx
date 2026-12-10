import type { Dispatch, SetStateAction } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import type { PsikososialState } from './types'

type AsesmenPsikologisSectionProps = {
    psikososial: PsikososialState
    setPsikososial: Dispatch<SetStateAction<PsikososialState>>
}

export function AsesmenPsikologisSection({ psikososial, setPsikososial }: AsesmenPsikologisSectionProps) {
    return (
        <Card className="gap-0 py-0 shadow-none">
            {psikososial.isOpen && (
                <CardContent className="grid grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-2">
                    <div className="space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground sm:text-sm">Asesmen Psikologis</span>
                            <Badge
                                variant="outline"
                                className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700 sm:text-xs"
                            >
                                Emosi: {psikososial.emosi} · Ekonomi: {psikososial.statusEkonomi}
                            </Badge>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-xs font-medium">Status Emosional Saat Ini</span>
                            <div className="flex flex-wrap gap-1.5">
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
                                    <Button
                                        key={emosi}
                                        type="button"
                                        size="xs"
                                        variant={psikososial.emosi === emosi ? 'default' : 'outline'}
                                        onClick={() => setPsikososial((prev) => ({ ...prev, emosi }))}
                                        className="text-xs"
                                    >
                                        {emosi}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 pt-0.5 sm:flex-row sm:flex-wrap sm:items-center">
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
                                    className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:w-56"
                                />
                            )}
                        </div>

                        <Separator className="my-1" />

                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground sm:text-sm">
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
                            <Label htmlFor="sosial-keluarga-baik" className="cursor-pointer text-xs font-normal">
                                Hubungan pasien dengan keluarga baik
                            </Label>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                            <div className="flex flex-wrap gap-1.5">
                                {(['Sendiri', 'Keluarga', 'Lainnya'] as const).map((tempat) => (
                                    <Button
                                        key={tempat}
                                        type="button"
                                        size="xs"
                                        variant={psikososial.tempatTinggal === tempat ? 'default' : 'outline'}
                                        onClick={() => setPsikososial((prev) => ({ ...prev, tempatTinggal: tempat }))}
                                        className="text-xs"
                                    >
                                        {tempat}
                                    </Button>
                                ))}
                            </div>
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
                                    className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:w-56"
                                />
                            )}
                        </div>
                    </div>

                    <div className="space-y-3.5">
                        <div className="space-y-2.5">
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="sosial-spiritual"
                                    checked={psikososial.bimbinganSpiritual}
                                    onCheckedChange={(v) =>
                                        setPsikososial((prev) => ({ ...prev, bimbinganSpiritual: v === true }))
                                    }
                                    className="cursor-pointer"
                                />
                                <Label htmlFor="sosial-spiritual" className="cursor-pointer text-xs font-normal">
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

                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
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
                                    <Label htmlFor="sosial-budaya" className="cursor-pointer text-xs font-normal">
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
                                        placeholder="Jelaskan nilai keyakinan/kebudayaan..."
                                        className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:w-56"
                                    />
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="block text-xs font-medium">Status Ekonomi</span>
                            <div className="flex flex-wrap gap-3">
                                {(['Baik', 'Cukup', 'Kurang'] as const).map((ekonomi, index) => (
                                    <div key={ekonomi} className="flex items-center gap-2">
                                        <Checkbox
                                            id={`status-ekonomi-${index}`}
                                            checked={psikososial.statusEkonomi === ekonomi}
                                            onCheckedChange={(checked) =>
                                                checked === true &&
                                                setPsikososial((prev) => ({ ...prev, statusEkonomi: ekonomi }))
                                            }
                                        />
                                        <Label
                                            htmlFor={`status-ekonomi-${index}`}
                                            className="text-xs font-normal tracking-tight"
                                        >
                                            {ekonomi}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2.5 pt-0.5">
                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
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
                                        className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:w-56"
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
    )
}