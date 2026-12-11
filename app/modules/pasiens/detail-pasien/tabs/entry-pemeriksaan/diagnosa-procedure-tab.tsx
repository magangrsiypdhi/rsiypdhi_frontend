import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { Separator } from '~/components/ui/separator'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

function parseIcdInput(value: string, kind: 'icd10' | 'icd9', defaultCode: string) {
    const text = value.trim()
    if (!text) return { code: '', name: '' }

    const pattern =
        kind === 'icd10'
            ? /^([A-Z]\d{2}(?:\.[A-Z0-9]+)?)(?:\s*[-–—:|]\s*|\s+)(.+)$/i
            : /^(\d{2}(?:\.\d+)?)(?:\s*[-–—:|]\s*|\s+)(.+)$/
    const match = text.match(pattern)
    if (match) return { code: match[1].toUpperCase(), name: match[2].trim() }

    const codeOnlyPattern = kind === 'icd10' ? /^[A-Z]\d{2}(?:\.[A-Z0-9]+)?$/i : /^\d{2}(?:\.\d+)?$/
    if (codeOnlyPattern.test(text)) return { code: text.toUpperCase(), name: '' }

    return { code: defaultCode, name: text }
}

export default function DiagnosaProsedurTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)
    const [inputDiagnosa, setInputDiagnosa] = useState('')
    const [inputPrioritasDx, setInputPrioritasDx] = useState<'Primer' | 'Sekunder' | 'Banding'>('Primer')

    const [inputProsedur, setInputProsedur] = useState('')

    const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    const handleTambahDiagnosa = () => {
        if (!inputDiagnosa.trim()) return
        const { code, name } = parseIcdInput(inputDiagnosa, 'icd10', 'R69')
        if (!name) return
        const hasPrimer = state.diagnosaList.some((d) => d.prioritas === 'Primer')
        const prioritas = hasPrimer && inputPrioritasDx === 'Primer' ? 'Sekunder' : inputPrioritasDx
        onUpdate('diagnosaList', [
            ...state.diagnosaList,
            {
                id: crypto.randomUUID(),
                kodeIcd10: code,
                nama: name,
                prioritas,
            },
        ])
        setInputDiagnosa('')
        setInputPrioritasDx('Sekunder')
    }

    const handleTambahProsedur = () => {
        if (!inputProsedur.trim()) return
        const { code, name } = parseIcdInput(inputProsedur, 'icd9', '89.03')
        if (!name) return
        onUpdate('prosedurList', [
            ...state.prosedurList,
            {
                id: crypto.randomUUID(),
                kodeIcd9: code,
                nama: name,
            },
        ])
        setInputProsedur('')
    }

    return (
        <div className="space-y-6">
            <section className="space-y-3">
                <div>
                    <h3 className="text-sm font-medium text-foreground">Diagnosa</h3>
                </div>

                <div className="grid grid-cols-1 items-end gap-3 border-b pb-4 md:grid-cols-12">
                    <div className="space-y-1.5 md:col-span-5">
                        <Label htmlFor="diagnosa-icd" className="text-xs font-normal text-muted-foreground">
                            Kode dan nama diagnosa
                        </Label>
                        <Input
                            id="diagnosa-icd"
                            placeholder="J06.9 - Infeksi saluran napas atas akut"
                            value={inputDiagnosa}
                            onChange={(e) => setInputDiagnosa(e.target.value)}
                            className="h-9 bg-background text-sm"
                        />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                        <Label className="text-xs font-normal text-muted-foreground">Kasus</Label>
                        <RadioGroup
                            value={state.statusKasus}
                            onValueChange={(value) => value && onUpdate('statusKasus', value as 'baru' | 'lama')}
                            className="flex h-9 items-center gap-3"
                        >
                            <div className="flex items-center gap-1.5">
                                <RadioGroupItem value="baru" id="status-kasus-baru" />
                                <Label htmlFor="status-kasus-baru" className="cursor-pointer text-xs font-normal">
                                    Baru
                                </Label>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <RadioGroupItem value="lama" id="status-kasus-lama" />
                                <Label htmlFor="status-kasus-lama" className="cursor-pointer text-xs font-normal">
                                    Lama
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                    <div className="space-y-1.5 md:col-span-3">
                        <Label className="text-xs font-normal text-muted-foreground">Prioritas</Label>
                        <RadioGroup
                            value={inputPrioritasDx}
                            onValueChange={(value) =>
                                value && setInputPrioritasDx(value as 'Primer' | 'Sekunder' | 'Banding')
                            }
                            className="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1"
                        >
                            {(['Primer', 'Sekunder', 'Banding'] as const).map((prioritas) => (
                                <div key={prioritas} className="flex items-center gap-1">
                                    <RadioGroupItem
                                        value={prioritas}
                                        id={`jenis-diagnosa-${prioritas.toLowerCase()}`}
                                        className="size-3"
                                    />
                                    <Label
                                        htmlFor={`jenis-diagnosa-${prioritas.toLowerCase()}`}
                                        className="cursor-pointer text-xs font-normal"
                                    >
                                        {prioritas === 'Banding' && isPoliRehab ? 'Fungsi' : prioritas}
                                    </Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>
                    <div className="md:col-span-2">
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleTambahDiagnosa}
                            className="h-9 w-full gap-1.5 bg-teal-700 text-sm text-white hover:bg-teal-800"
                        >
                            <Plus className="size-4" />
                            Tambah
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                        <thead className="border-b text-xs text-muted-foreground">
                            <tr>
                                <th className="w-28 px-3 py-2 font-normal">Prioritas</th>
                                <th className="w-24 px-3 py-2 font-normal">ICD-10</th>
                                <th className="px-3 py-2 font-normal">Nama diagnosa</th>
                                <th className="w-12 px-3 py-2 text-center font-normal">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {state.diagnosaList.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-3 py-5 text-center text-sm text-muted-foreground">
                                        Belum ada diagnosa
                                    </td>
                                </tr>
                            ) : (
                                state.diagnosaList.map((dx) => (
                                    <tr key={dx.id} className="transition-colors hover:bg-muted/30">
                                        <td className="px-3 py-2.5 text-xs">
                                            <span
                                                className={
                                                    dx.prioritas === 'Primer'
                                                        ? 'font-medium text-teal-800'
                                                        : 'text-muted-foreground'
                                                }
                                            >
                                                {dx.prioritas}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                                            {dx.kodeIcd10}
                                        </td>
                                        <td className="px-3 py-2.5 font-medium text-foreground">{dx.nama}</td>
                                        <td className="px-3 py-2 text-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Hapus diagnosa ${dx.nama}`}
                                                onClick={() =>
                                                    onUpdate(
                                                        'diagnosaList',
                                                        state.diagnosaList.filter((item) => item.id !== dx.id),
                                                    )
                                                }
                                                className="size-8 text-red-500"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <Separator />

            <section className="space-y-3">
                <div>
                    <h3 className="text-sm font-medium text-foreground">
                        {isPoliRehab ? 'Tata laksana KFR' : 'Prosedur medis'}
                    </h3>
                </div>

                <div className="grid grid-cols-1 items-end gap-3 border-b pb-4 md:grid-cols-12">
                    <div className="space-y-1.5 md:col-span-10">
                        <Label htmlFor="prosedur-icd" className="text-xs font-normal text-muted-foreground">
                            Kode dan nama prosedur
                        </Label>
                        <Input
                            id="prosedur-icd"
                            placeholder="89.03 - Interview and evaluation"
                            value={inputProsedur}
                            onChange={(e) => setInputProsedur(e.target.value)}
                            className="h-9 bg-background text-sm"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleTambahProsedur}
                            className="h-9 w-full gap-1.5 bg-teal-700 text-sm text-white hover:bg-teal-800"
                        >
                            <Plus className="size-4" />
                            Tambah
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[420px] text-left text-sm">
                        <thead className="border-b text-xs text-muted-foreground">
                            <tr>
                                <th className="w-24 px-3 py-2 font-normal">ICD-9</th>
                                <th className="px-3 py-2 font-normal">Nama prosedur</th>
                                <th className="w-12 px-3 py-2 text-center font-normal">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {state.prosedurList.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-3 py-5 text-center text-sm text-muted-foreground">
                                        Belum ada prosedur
                                    </td>
                                </tr>
                            ) : (
                                state.prosedurList.map((proc) => (
                                    <tr key={proc.id} className="transition-colors hover:bg-muted/30">
                                        <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                                            {proc.kodeIcd9}
                                        </td>
                                        <td className="px-3 py-2.5 font-medium text-foreground">{proc.nama}</td>
                                        <td className="px-3 py-2 text-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Hapus prosedur ${proc.nama}`}
                                                onClick={() =>
                                                    onUpdate(
                                                        'prosedurList',
                                                        state.prosedurList.filter((item) => item.id !== proc.id),
                                                    )
                                                }
                                                className="size-8 text-red-500"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    )
}
