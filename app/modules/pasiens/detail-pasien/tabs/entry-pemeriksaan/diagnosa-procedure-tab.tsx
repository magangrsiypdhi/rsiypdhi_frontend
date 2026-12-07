import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { Separator } from '~/components/ui/separator'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

export default function DiagnosaProsedurTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)
    const [inputIcd10, setInputIcd10] = useState('')
    const [inputDiagnosa, setInputDiagnosa] = useState('')
    const [inputPrioritasDx, setInputPrioritasDx] = useState<'Primer' | 'Sekunder' | 'Banding'>('Primer')

    const [inputIcd9, setInputIcd9] = useState('')
    const [inputProsedur, setInputProsedur] = useState('')

    const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    const handleTambahDiagnosa = () => {
        if (!inputDiagnosa.trim()) return
        const hasPrimer = state.diagnosaList.some((d) => d.prioritas === 'Primer')
        const prioritas = hasPrimer && inputPrioritasDx === 'Primer' ? 'Sekunder' : inputPrioritasDx
        onUpdate('diagnosaList', [
            ...state.diagnosaList,
            {
                id: crypto.randomUUID(),
                kodeIcd10: inputIcd10.trim() || 'R69',
                nama: inputDiagnosa.trim(),
                prioritas,
            },
        ])
        setInputIcd10('')
        setInputDiagnosa('')
        setInputPrioritasDx('Sekunder')
    }

    const handleTambahProsedur = () => {
        if (!inputProsedur.trim()) return
        onUpdate('prosedurList', [
            ...state.prosedurList,
            {
                id: crypto.randomUUID(),
                kodeIcd9: inputIcd9.trim() || '89.03',
                nama: inputProsedur.trim(),
            },
        ])
        setInputIcd9('')
        setInputProsedur('')
    }

    return (
        <div className="space-y-5">
            <div className="space-y-2.5">
                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Assesment / Diagnosa (ICD-10)
                </h3>

                <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                    <div className="space-y-1 md:col-span-2">
                        <Label className="text-xs">Kode ICD-10</Label>
                        <Input
                            placeholder="J06.9"
                            value={inputIcd10}
                            onChange={(e) => setInputIcd10(e.target.value)}
                            className="h-8 bg-background font-mono text-xs"
                        />
                    </div>
                    <div className="space-y-1 md:col-span-5">
                        <div className="flex items-center justify-between gap-2">
                            <Label className="shrink-0 text-xs">Nama Diagnosa</Label>
                            <RadioGroup
                                value={state.statusKasus}
                                onValueChange={(value) => value && onUpdate('statusKasus', value as 'baru' | 'lama')}
                                className="flex items-center gap-3"
                            >
                                <div className="flex items-center gap-1.5">
                                    <RadioGroupItem value="baru" id="status-kasus-baru" className="size-3" />
                                    <Label
                                        htmlFor="status-kasus-baru"
                                        className="cursor-pointer text-[11px] font-normal"
                                    >
                                        Kasus Baru
                                    </Label>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <RadioGroupItem value="lama" id="status-kasus-lama" className="size-3" />
                                    <Label
                                        htmlFor="status-kasus-lama"
                                        className="cursor-pointer text-[11px] font-normal"
                                    >
                                        Kasus Lama
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>
                        <Input
                            placeholder="Cari nama penyakit atau ketik diagnosa..."
                            value={inputDiagnosa}
                            onChange={(e) => setInputDiagnosa(e.target.value)}
                            className="h-8 bg-background text-xs"
                        />
                    </div>
                    <div className="space-y-1 md:col-span-3">
                        <Label className="text-xs">Jenis</Label>
                        <RadioGroup
                            value={inputPrioritasDx}
                            onValueChange={(value) =>
                                value && setInputPrioritasDx(value as 'Primer' | 'Sekunder' | 'Banding')
                            }
                            className="flex flex-wrap gap-x-2 gap-y-1"
                        >
                            <div className="flex items-center gap-1">
                                <RadioGroupItem value="Primer" id="jenis-diagnosa-primer" className="size-3" />
                                <Label htmlFor="jenis-diagnosa-primer" className="text-[11px] font-normal">
                                    Primer
                                </Label>
                            </div>
                            <div className="flex items-center gap-1">
                                <RadioGroupItem value="Sekunder" id="jenis-diagnosa-sekunder" className="size-3" />
                                <Label htmlFor="jenis-diagnosa-sekunder" className="text-[11px] font-normal">
                                    Sekunder
                                </Label>
                            </div>
                            <div className="flex items-center gap-1">
                                <RadioGroupItem value="Banding" id="jenis-diagnosa-banding" className="size-3" />
                                <Label htmlFor="jenis-diagnosa-banding" className="text-[11px] font-normal">
                                    {isPoliRehab ? 'Fungsi' : 'Banding'}
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                    <div className="flex items-end md:col-span-2">
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleTambahDiagnosa}
                            className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                        >
                            <Plus className="size-3.5" />
                            Diagnosa
                        </Button>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg border">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b bg-muted/40 text-muted-foreground">
                            <tr>
                                <th className="w-24 px-3 py-2 font-medium">Jenis</th>
                                <th className="w-24 px-3 py-2 font-medium">ICD-10</th>
                                <th className="px-3 py-2 font-medium">Diagnosa</th>
                                <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {state.diagnosaList.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-3 py-5 text-center text-muted-foreground">
                                        Belum ada diagnosa diinput.
                                    </td>
                                </tr>
                            ) : (
                                state.diagnosaList.map((dx) => (
                                    <tr key={dx.id} className="hover:bg-muted/20">
                                        <td className="px-3 py-2">
                                            <Badge
                                                variant={dx.prioritas === 'Primer' ? 'default' : 'secondary'}
                                                className={
                                                    dx.prioritas === 'Primer'
                                                        ? 'bg-emerald-600 text-[10px]'
                                                        : 'text-[10px]'
                                                }
                                            >
                                                {dx.prioritas}
                                            </Badge>
                                        </td>
                                        <td className="px-3 py-2 font-mono">{dx.kodeIcd10}</td>
                                        <td className="px-3 py-2 font-medium">{dx.nama}</td>
                                        <td className="px-3 py-2 text-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    onUpdate(
                                                        'diagnosaList',
                                                        state.diagnosaList.filter((item) => item.id !== dx.id),
                                                    )
                                                }
                                                className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Separator />

            <div className="space-y-2.5">
                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {isPoliRehab ? 'Tata Laksana KFR (ICD-9 CM)' : 'Prosedur Medis (ICD-9 CM)'}
                </h3>

                <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                    <div className="space-y-1 md:col-span-2">
                        <Label className="text-xs">Kode ICD-9</Label>
                        <Input
                            placeholder="89.03"
                            value={inputIcd9}
                            onChange={(e) => setInputIcd9(e.target.value)}
                            className="h-8 bg-background font-mono text-xs"
                        />
                    </div>
                    <div className="space-y-1 md:col-span-8">
                        <Label className="text-xs">Nama Prosedur</Label>
                        <Input
                            placeholder="Cari prosedur ICD-9 CM..."
                            value={inputProsedur}
                            onChange={(e) => setInputProsedur(e.target.value)}
                            className="h-8 bg-background text-xs"
                        />
                    </div>
                    <div className="flex items-end md:col-span-2">
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleTambahProsedur}
                            className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                        >
                            <Plus className="size-3.5" />
                            Prosedur
                        </Button>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg border">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b bg-muted/40 text-muted-foreground">
                            <tr>
                                <th className="w-24 px-3 py-2 font-medium">ICD-9</th>
                                <th className="px-3 py-2 font-medium">Prosedur</th>
                                <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {state.prosedurList.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-3 py-5 text-center text-muted-foreground">
                                        Belum ada prosedur diinput.
                                    </td>
                                </tr>
                            ) : (
                                state.prosedurList.map((proc) => (
                                    <tr key={proc.id} className="hover:bg-muted/20">
                                        <td className="px-3 py-2 font-mono">{proc.kodeIcd9}</td>
                                        <td className="px-3 py-2 font-medium">{proc.nama}</td>
                                        <td className="px-3 py-2 text-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    onUpdate(
                                                        'prosedurList',
                                                        state.prosedurList.filter((item) => item.id !== proc.id),
                                                    )
                                                }
                                                className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
