import { FileCheck2, Plus, Stethoscope, Trash2 } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'

export default function DiagnosaProsedurTab() {
    const state = HARDCODED_PEMERIKSAAN_STATE
    const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)

    return (
        <div className="space-y-3 p-px text-xs">
            {/* CARD 1: ASSESMENT / DIAGNOSA (ICD-10) - 1 LAPISAN */}
            <Card className="gap-3 bg-background p-3 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <div className="flex items-center gap-2">
                        <Stethoscope className="size-4 shrink-0 text-emerald-700" />
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">Assesment / Diagnosa (ICD-10)</CardTitle>
                            <CardDescription className="text-[11px]">
                                Penetapan diagnosa medis primer, sekunder, serta status kasus pasien
                            </CardDescription>
                        </div>
                    </div>
                    <CardAction className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            {state.diagnosaList.length} Diagnosa
                        </Badge>
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            SOAP · A
                        </Badge>
                    </CardAction>
                </CardHeader>

                <Separator />

                <CardContent className="space-y-3 p-0">
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
                        <div className="flex flex-col gap-1 md:col-span-2">
                            <Label htmlFor="dx-icd10" className="text-xs font-medium">
                                Kode ICD-10
                            </Label>
                            <Input id="dx-icd10" placeholder="J06.9" className="h-8 font-mono text-xs" />
                        </div>

                        <div className="flex flex-col gap-1 md:col-span-5">
                            <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="dx-nama" className="shrink-0 text-xs font-medium">
                                    Nama Diagnosa
                                </Label>
                                <RadioGroup defaultValue={state.statusKasus} className="flex items-center gap-3">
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
                                id="dx-nama"
                                placeholder="Cari nama penyakit atau ketik diagnosa..."
                                className="h-8 text-xs"
                            />
                        </div>

                        <div className="flex flex-col gap-1 md:col-span-3">
                            <Label className="text-xs font-medium">Jenis</Label>
                            <RadioGroup
                                defaultValue="Primer"
                                className="flex h-8 flex-wrap items-center gap-x-2.5 gap-y-1"
                            >
                                <div className="flex items-center gap-1">
                                    <RadioGroupItem value="Primer" id="jenis-diagnosa-primer" className="size-3" />
                                    <Label
                                        htmlFor="jenis-diagnosa-primer"
                                        className="cursor-pointer text-[11px] font-normal"
                                    >
                                        Primer
                                    </Label>
                                </div>
                                <div className="flex items-center gap-1">
                                    <RadioGroupItem value="Sekunder" id="jenis-diagnosa-sekunder" className="size-3" />
                                    <Label
                                        htmlFor="jenis-diagnosa-sekunder"
                                        className="cursor-pointer text-[11px] font-normal"
                                    >
                                        Sekunder
                                    </Label>
                                </div>
                                <div className="flex items-center gap-1">
                                    <RadioGroupItem value="Banding" id="jenis-diagnosa-banding" className="size-3" />
                                    <Label
                                        htmlFor="jenis-diagnosa-banding"
                                        className="cursor-pointer text-[11px] font-normal"
                                    >
                                        {isPoliRehab ? 'Fungsi' : 'Banding'}
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>

                        <div className="flex items-end md:col-span-2">
                            <Button
                                type="button"
                                size="xs"
                                className="h-8 w-full gap-1 bg-emerald-700 text-xs font-medium text-white hover:bg-emerald-800"
                            >
                                <Plus className="size-3.5" />
                                <span>Diagnosa</span>
                            </Button>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-md border">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="h-8 w-24 px-2.5 text-xs font-semibold">Jenis</TableHead>
                                    <TableHead className="h-8 w-24 px-2.5 text-xs font-semibold">ICD-10</TableHead>
                                    <TableHead className="h-8 px-2.5 text-xs font-semibold">Diagnosa</TableHead>
                                    {state.diagnosaList.length > 0 && (
                                        <TableHead className="h-8 w-12 px-2 text-center text-xs font-semibold">
                                            Aksi
                                        </TableHead>
                                    )}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {state.diagnosaList.length > 0 ? (
                                    state.diagnosaList.map((dx) => (
                                        <TableRow key={dx.id}>
                                            <TableCell className="px-2.5 py-1.5">
                                                <Badge
                                                    variant={dx.prioritas === 'Primer' ? 'default' : 'secondary'}
                                                    className={
                                                        dx.prioritas === 'Primer'
                                                            ? 'bg-emerald-700 text-[10px]'
                                                            : 'text-[10px]'
                                                    }
                                                >
                                                    {dx.prioritas}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="px-2.5 py-1.5 font-mono text-xs">
                                                {dx.kodeIcd10}
                                            </TableCell>
                                            <TableCell className="px-2.5 py-1.5 text-xs font-medium">
                                                {dx.nama}
                                            </TableCell>
                                            <TableCell className="px-2 py-1.5 text-center">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    aria-label={`Hapus diagnosa ${dx.nama}`}
                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell
                                            colSpan={3}
                                            className="h-16 text-center text-xs text-muted-foreground"
                                        >
                                            Belum ada diagnosa diinput.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* CARD 2: PROSEDUR MEDIS / TATA LAKSANA KFR (ICD-9 CM) - 1 LAPISAN */}
            <Card className="gap-3 bg-background p-3 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <div className="flex items-center gap-2">
                        <FileCheck2 className="size-4 shrink-0 text-emerald-700" />
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">
                                {isPoliRehab ? 'Tata Laksana KFR (ICD-9 CM)' : 'Prosedur Medis (ICD-9 CM)'}
                            </CardTitle>
                            <CardDescription className="text-[11px]">
                                Pencatatan kode tindakan dan prosedur medis pasien berdasarkan ICD-9 CM
                            </CardDescription>
                        </div>
                    </div>
                    <CardAction>
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            {state.prosedurList.length} Prosedur
                        </Badge>
                    </CardAction>
                </CardHeader>

                <Separator />

                <CardContent className="space-y-3 p-0">
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
                        <div className="flex flex-col gap-1 md:col-span-2">
                            <Label htmlFor="proc-icd9" className="text-xs font-medium">
                                Kode ICD-9
                            </Label>
                            <Input id="proc-icd9" placeholder="89.03" className="h-8 font-mono text-xs" />
                        </div>

                        <div className="flex flex-col gap-1 md:col-span-8">
                            <Label htmlFor="proc-nama" className="text-xs font-medium">
                                Nama Prosedur
                            </Label>
                            <Input id="proc-nama" placeholder="Cari prosedur ICD-9 CM..." className="h-8 text-xs" />
                        </div>

                        <div className="flex items-end md:col-span-2">
                            <Button
                                type="button"
                                size="xs"
                                className="h-8 w-full gap-1 bg-emerald-700 text-xs font-medium text-white hover:bg-emerald-800"
                            >
                                <Plus className="size-3.5" />
                                <span>Prosedur</span>
                            </Button>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-md border">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="h-8 w-24 px-2.5 text-xs font-semibold">ICD-9</TableHead>
                                    <TableHead className="h-8 px-2.5 text-xs font-semibold">Prosedur</TableHead>
                                    {state.prosedurList.length > 0 && (
                                        <TableHead className="h-8 w-12 px-2 text-center text-xs font-semibold">
                                            Aksi
                                        </TableHead>
                                    )}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {state.prosedurList.length > 0 ? (
                                    state.prosedurList.map((proc) => (
                                        <TableRow key={proc.id}>
                                            <TableCell className="px-2.5 py-1.5 font-mono text-xs">
                                                {proc.kodeIcd9}
                                            </TableCell>
                                            <TableCell className="px-2.5 py-1.5 text-xs font-medium">
                                                {proc.nama}
                                            </TableCell>
                                            <TableCell className="px-2 py-1.5 text-center">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-xs"
                                                    aria-label={`Hapus prosedur ${proc.nama}`}
                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell
                                            colSpan={2}
                                            className="h-16 text-center text-xs text-muted-foreground"
                                        >
                                            Belum ada prosedur diinput.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
