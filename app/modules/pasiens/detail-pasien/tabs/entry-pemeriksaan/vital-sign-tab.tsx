import { useState } from 'react'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

export default function VitalSignTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)

    const [sistolik = '', diastolik = ''] = state.tensi.split('/', 2)

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    const handleUpdateTekananDarah = (field: 'sistolik' | 'diastolik', value: string) => {
        const nextSistolik = field === 'sistolik' ? value : sistolik
        const nextDiastolik = field === 'diastolik' ? value : diastolik
        onUpdate('tensi', nextSistolik || nextDiastolik ? `${nextSistolik}/${nextDiastolik}` : '')
    }

    return (
        <div className="space-y-5">
            <div className="space-y-2.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Keadaan Umum (KU)</Label>
                        <Select value={state.keadaanUmum} onValueChange={(val) => val && onUpdate('keadaanUmum', val)}>
                            <SelectTrigger className="h-9 text-xs">
                                <SelectValue placeholder="Pilih keadaan umum" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Baik">Baik</SelectItem>
                                <SelectItem value="Sedang">Sedang</SelectItem>
                                <SelectItem value="Lemah">Lemah</SelectItem>
                                <SelectItem value="Buruk">Buruk</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Kesadaran</Label>
                        <Select value={state.kesadaran} onValueChange={(val) => val && onUpdate('kesadaran', val)}>
                            <SelectTrigger className="h-9 text-xs">
                                <SelectValue placeholder="Pilih kesadaran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Compos Mentis">Compos Mentis (CM)</SelectItem>
                                <SelectItem value="Apatis">Apatis</SelectItem>
                                <SelectItem value="Somnolen">Somnolen</SelectItem>
                                <SelectItem value="Sopor">Sopor</SelectItem>
                                <SelectItem value="Coma">Coma</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50 sm:col-span-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs font-medium text-muted-foreground">Tekanan Darah</Label>
                            <span className="text-[11px] text-muted-foreground">mmHg</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Input
                                    aria-label="Sistolik"
                                    inputMode="numeric"
                                    placeholder="120"
                                    value={sistolik}
                                    onChange={(e) => handleUpdateTekananDarah('sistolik', e.target.value)}
                                    className="h-9 pr-12 font-mono text-xs"
                                />
                                <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-muted-foreground">
                                    Sistolik
                                </span>
                            </div>
                            <span className="font-semibold text-muted-foreground">/</span>
                            <div className="relative flex-1">
                                <Input
                                    aria-label="Diastolik"
                                    inputMode="numeric"
                                    placeholder="80"
                                    value={diastolik}
                                    onChange={(e) => handleUpdateTekananDarah('diastolik', e.target.value)}
                                    className="h-9 pr-14 font-mono text-xs"
                                />
                                <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-muted-foreground">
                                    Diastolik
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Nadi</Label>
                        <div className="relative">
                            <Input
                                inputMode="numeric"
                                placeholder="80"
                                value={state.nadi}
                                onChange={(e) => onUpdate('nadi', e.target.value)}
                                className="h-9 pr-12 font-mono text-xs"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                x/mnt
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Respirasi (RR)</Label>
                        <div className="relative">
                            <Input
                                inputMode="numeric"
                                placeholder="20"
                                value={state.resp}
                                onChange={(e) => onUpdate('resp', e.target.value)}
                                className="h-9 pr-12 font-mono text-xs"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                x/mnt
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Suhu Tubuh</Label>
                        <div className="relative">
                            <Input
                                inputMode="decimal"
                                placeholder="36.5"
                                value={state.suhu}
                                onChange={(e) => onUpdate('suhu', e.target.value)}
                                className="h-9 pr-9 font-mono text-xs"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                °C
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Saturasi (SpO2)</Label>
                        <div className="relative">
                            <Input
                                inputMode="numeric"
                                placeholder="98"
                                value={state.spo2}
                                onChange={(e) => onUpdate('spo2', e.target.value)}
                                className="h-9 pr-8 font-mono text-xs"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                %
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-2.5">
                <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Antropometri & Skala Nyeri
                </h4>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Skala Nyeri</Label>
                        <div className="relative">
                            <Input
                                inputMode="numeric"
                                placeholder="0"
                                value={state.nyeri}
                                onChange={(e) => onUpdate('nyeri', e.target.value)}
                                className="h-9 pr-10 font-mono text-xs"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                / 10
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Berat Badan</Label>
                        <div className="relative">
                            <Input
                                inputMode="decimal"
                                placeholder="60"
                                value={state.bb}
                                onChange={(e) => onUpdate('bb', e.target.value)}
                                className="h-9 pr-9 font-mono text-xs"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                kg
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Tinggi Badan</Label>
                        <div className="relative">
                            <Input
                                inputMode="decimal"
                                placeholder="165"
                                value={state.tb}
                                onChange={(e) => onUpdate('tb', e.target.value)}
                                className="h-9 pr-9 font-mono text-xs"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                cm
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                        <Label className="text-xs font-medium text-muted-foreground">Lingkar Kepala</Label>
                        <div className="relative">
                            <Input
                                inputMode="decimal"
                                placeholder="54"
                                value={state.lk}
                                onChange={(e) => onUpdate('lk', e.target.value)}
                                className="h-9 pr-9 font-mono text-xs"
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                cm
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
