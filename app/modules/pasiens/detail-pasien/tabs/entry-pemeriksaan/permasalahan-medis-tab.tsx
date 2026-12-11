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
            <div className="grid grid-cols-1 items-end gap-3 border-b pb-4 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-5">
                    <Label className="text-xs font-normal text-muted-foreground">Permasalahan medis</Label>
                    <Input
                        placeholder="Contoh: Nyeri akut epigastrium..."
                        value={inputMasalah}
                        onChange={(e) => setInputMasalah(e.target.value)}
                        className="h-9 bg-background text-sm"
                    />
                </div>
                <div className="space-y-1.5 md:col-span-5">
                    <Label className="text-xs font-normal text-muted-foreground">Sasaran terapi (opsional)</Label>
                    <Input
                        placeholder="Diisi otomatis jika dikosongkan"
                        value={inputSasaran}
                        onChange={(e) => setInputSasaran(e.target.value)}
                        className="h-9 bg-background text-sm"
                    />
                </div>
                <div className="flex items-end md:col-span-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleTambahMasalah}
                        className="h-9 w-full gap-1.5 bg-teal-700 text-sm text-white hover:bg-teal-800"
                    >
                        <Plus className="size-3.5" />
                        Tambah
                    </Button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                        <tr>
                            <th className="px-3 py-2 font-normal">Permasalahan medis</th>
                            <th className="px-3 py-2 font-normal">Sasaran</th>
                            <th className="w-12 px-3 py-2 text-center font-normal">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {state.masalahList.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="px-3 py-6 text-center text-sm text-muted-foreground">
                                    Belum ada permasalahan medis
                                </td>
                            </tr>
                        ) : (
                            state.masalahList.map((item) => (
                                <tr key={item.id} className="transition-colors hover:bg-muted/30">
                                    <td className="px-3 py-2 font-medium">{item.masalah}</td>
                                    <td className="px-3 py-2 text-muted-foreground">{item.sasaran}</td>
                                    <td className="px-3 py-2 text-center">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Hapus permasalahan ${item.masalah}`}
                                            onClick={() =>
                                                onUpdate(
                                                    'masalahList',
                                                    state.masalahList.filter((m) => m.id !== item.id),
                                                )
                                            }
                                            className="size-8 text-muted-foreground hover:text-destructive"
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

            <div className="space-y-1">
                <Label className="text-xs font-normal text-muted-foreground">Tolak ukur / sasaran keseluruhan</Label>
                <Textarea
                    rows={3}
                    value={state.tolakUkur}
                    onChange={(e) => onUpdate('tolakUkur', e.target.value)}
                    placeholder="Ringkasan target perbaikan klinis pasien..."
                    className="min-h-24 resize-y text-sm"
                />
            </div>
        </div>
    )
}
