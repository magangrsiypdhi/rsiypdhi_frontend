import { useState } from 'react'
import { Checkbox } from '~/components/ui/checkbox'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import { Textarea } from '~/components/ui/textarea'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

export default function CatatanPentingStatusTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    return (
        <div className="space-y-4">
            <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                    Catatan Penting Pasien (Tersimpan Lintas Kunjungan Dokter)
                </Label>
                <Textarea
                    rows={3}
                    placeholder="Catatan khusus kondisi kronis, peringatan interaksi obat, atau perhatian klinis..."
                    value={state.catatanPenting}
                    onChange={(e) => onUpdate('catatanPenting', e.target.value)}
                    className="h-20 resize-none text-xs"
                />
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="space-y-1">
                    <Label className="text-xs">Sifat Penyakit</Label>
                    <Select
                        value={state.sifatPenyakit}
                        onValueChange={(v) => onUpdate('sifatPenyakit', v as 'akut' | 'kronis')}
                    >
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="akut">Akut</SelectItem>
                            <SelectItem value="kronis">Kronis</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-1">
                    <Label className="text-xs">Tingkat Penularan</Label>
                    <Select
                        value={state.tingkatPenularan}
                        onValueChange={(v) =>
                            onUpdate('tingkatPenularan', v as 'tidak-menular' | 'menular' | 'mudah-menular')
                        }
                    >
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="tidak-menular">Tidak Menular</SelectItem>
                            <SelectItem value="menular">Menular</SelectItem>
                            <SelectItem value="mudah-menular">Mudah Menular</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-1">
                    <Label className="text-xs">Kebutuhan Ruang Isolasi</Label>
                    <Select
                        value={state.ruangIsolasi}
                        onValueChange={(v) => onUpdate('ruangIsolasi', v as 'ya' | 'tidak')}
                    >
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="tidak">Tidak Perlu Isolasi</SelectItem>
                            <SelectItem value="ya">Ya, Perlu Ruang Isolasi</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-end pb-1.5">
                    <label className="flex cursor-pointer items-center gap-2 text-xs">
                        <Checkbox checked={state.isPrmrj} onCheckedChange={(v) => onUpdate('isPrmrj', Boolean(v))} />
                        Tandai Profil Ringkas Medis Rawat Jalan (PRMRJ)
                    </label>
                </div>
            </div>

            <div className="space-y-2 rounded-lg border p-3">
                <Label className="text-xs font-medium">Jenis Kewaspadaan Transmisi</Label>
                <div className="flex flex-wrap gap-4">
                    {['Kontak', 'Droplet', 'Airborne'].map((item) => {
                        const checked = state.kewaspadaan.includes(item)
                        return (
                            <label key={item} className="flex cursor-pointer items-center gap-1.5 text-xs">
                                <Checkbox
                                    checked={checked}
                                    onCheckedChange={(v) => {
                                        if (v) {
                                            onUpdate('kewaspadaan', [...state.kewaspadaan, item])
                                        } else {
                                            onUpdate(
                                                'kewaspadaan',
                                                state.kewaspadaan.filter((k) => k !== item),
                                            )
                                        }
                                    }}
                                />
                                {item}
                            </label>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
