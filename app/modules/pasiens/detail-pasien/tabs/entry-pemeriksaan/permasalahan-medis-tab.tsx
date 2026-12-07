import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Textarea } from '~/components/ui/textarea'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

export default function PermasalahanMedisTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)
    const [inputMasalah, setInputMasalah] = useState('')
    const [inputSasaran, setInputSasaran] = useState('')

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    const handleTambahMasalah = () => {
        if (!inputMasalah.trim()) return
        const defaultSasaran = inputSasaran.trim() || `Gejala dan keluhan ${inputMasalah.trim()} membaik.`
        setState((prev) => ({
            ...prev,
            masalahList: [
                ...prev.masalahList,
                { id: crypto.randomUUID(), masalah: inputMasalah.trim(), sasaran: defaultSasaran },
            ],
            tolakUkur: !prev.tolakUkur.trim() ? defaultSasaran : `${prev.tolakUkur}\n${defaultSasaran}`,
        }))
        setInputMasalah('')
        setInputSasaran('')
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                <div className="space-y-1 md:col-span-5">
                    <Label className="text-xs">Nama Permasalahan Medis</Label>
                    <Input
                        placeholder="Contoh: Nyeri akut epigastrium..."
                        value={inputMasalah}
                        onChange={(e) => setInputMasalah(e.target.value)}
                        className="h-8 bg-background text-xs"
                    />
                </div>
                <div className="space-y-1 md:col-span-5">
                    <Label className="text-xs">Sasaran Terapi (Opsional)</Label>
                    <Input
                        placeholder="Otomatis terisi jika dikosongkan..."
                        value={inputSasaran}
                        onChange={(e) => setInputSasaran(e.target.value)}
                        className="h-8 bg-background text-xs"
                    />
                </div>
                <div className="flex items-end md:col-span-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleTambahMasalah}
                        className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                    >
                        <Plus className="size-3.5" />
                        Tambah
                    </Button>
                </div>
            </div>

            <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/40 text-muted-foreground">
                        <tr>
                            <th className="px-3 py-2 font-medium">Permasalahan Medis</th>
                            <th className="px-3 py-2 font-medium">Sasaran</th>
                            <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {state.masalahList.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="px-3 py-6 text-center text-muted-foreground">
                                    Belum ada permasalahan medis ditambahkan.
                                </td>
                            </tr>
                        ) : (
                            state.masalahList.map((item) => (
                                <tr key={item.id} className="hover:bg-muted/20">
                                    <td className="px-3 py-2 font-medium">{item.masalah}</td>
                                    <td className="px-3 py-2 text-muted-foreground">{item.sasaran}</td>
                                    <td className="px-3 py-2 text-center">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                onUpdate(
                                                    'masalahList',
                                                    state.masalahList.filter((m) => m.id !== item.id),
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

            <div className="space-y-1">
                <Label className="text-xs">Tolak Ukur / Sasaran Keseluruhan</Label>
                <Textarea
                    rows={3}
                    value={state.tolakUkur}
                    onChange={(e) => onUpdate('tolakUkur', e.target.value)}
                    placeholder="Ringkasan target perbaikan klinis pasien..."
                    className="h-20 resize-none text-xs"
                />
            </div>
        </div>
    )
}
