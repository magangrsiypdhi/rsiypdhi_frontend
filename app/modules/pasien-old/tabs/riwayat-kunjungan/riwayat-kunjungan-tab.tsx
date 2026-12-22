// import { format } from 'date-fns'
// import { AlertTriangle, BedDouble, ClipboardList, FileText, Stethoscope } from 'lucide-react'
// import { Fragment, useState } from 'react'
// import { Badge } from '~/components/ui/badge'
// import { Button } from '~/components/ui/button'
// import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
// import { Checkbox } from '~/components/ui/checkbox'
// import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible'
// import {
//     Dialog,
//     DialogContent,
//     DialogDescription,
//     DialogHeader,
//     DialogTitle,
//     DialogTrigger,
// } from '~/components/ui/dialog'
// import { Field, FieldLabel } from '~/components/ui/field'
// import { Item, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from '~/components/ui/item'
// import { ScrollArea } from '~/components/ui/scroll-area'
// import { Separator } from '~/components/ui/separator'
// import { cn } from '~/lib/utils'
// import {
//     catatanPentingData,
//     diagnosisData,
//     eResepData,
//     kunjunganData,
//     legend,
//     prosedurData,
//     sepData,
//     stripe,
//     tindakanMedisData,
//     visits,
// } from './consts'

// export function RiwayatKunjunganTab() {
//     const [onlyMine, setOnlyMine] = useState(false)
//     const data = onlyMine ? visits.filter((v) => v.isMyDoctor) : visits

//     return (
//         <Card className="flex h-full flex-col gap-0 overflow-hidden py-0 shadow-none">
//             {/* Header */}
//             <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 px-3 py-2">
//                 <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
//                     <span className="font-medium">Riwayat Kunjungan</span>
//                 </CardTitle>

//                 <Field orientation="horizontal" className="w-auto items-center gap-1.5">
//                     <Checkbox
//                         id="dokter-saya"
//                         checked={onlyMine}
//                         onCheckedChange={(v) => setOnlyMine(v === true)}
//                         className="cursor-pointer"
//                     />
//                     <FieldLabel htmlFor="dokter-saya" className="w-auto cursor-pointer select-none text-xs font-normal">
//                         Dokter Saya
//                     </FieldLabel>
//                 </Field>
//             </CardHeader>

//             {/* Legend */}
//             <div className="flex shrink-0 flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-xs">
//                 {legend.map((l) => (
//                     <span key={l.label} className="flex items-center gap-1">
//                         <span className={cn('size-3 rounded-[3px] border', l.className)} />
//                         {l.label}
//                     </span>
//                 ))}
//             </div>

//             {/* Kepala kolom */}
//             <div className="flex shrink-0 items-center justify-between border-y px-3 py-1.5 text-xs font-medium text-muted-foreground">
//                 <span>Tanggal / Unit</span>
//                 <span>Rawat</span>
//             </div>

//             {/* Daftar */}
//             <ScrollArea className="min-h-0 flex-1">
//                 <ItemGroup className="gap-0">
//                     {data.map((v, i) => (
//                         <Fragment key={v.id}>
//                             <Collapsible>
//                                 <CollapsibleTrigger render={<div className="cursor-pointer select-none" />}>
//                                     <Item
//                                         variant="default"
//                                         size="xs"
//                                         className={cn(
//                                             'items-start rounded-none border-0 border-l-11 py-2 pr-6 pl-3 transition-colors',
//                                             stripe[v.type],
//                                             v.isMyDoctor ? 'bg-yellow-300 hover:bg-yellow-300/90' : 'hover:bg-muted/50',
//                                         )}
//                                     >
//                                         <ItemContent className="min-w-0 gap-1 py-1.5">
//                                             {/* INFO TANGGAL, POLI-UMUM, DAN DOKTER */}
//                                             <div className="flex items-start justify-between gap-2">
//                                                 <div className="min-w-0 space-y-0.5">
//                                                     <span className="block font-mono text-xs text-muted-foreground underline underline-offset-2">
//                                                         {format(new Date(v.visitedAt), 'yyyy-MM-dd HH:mm')}
//                                                     </span>
//                                                     <ItemTitle className="font-semibold text-foreground">
//                                                         {v.unit}
//                                                     </ItemTitle>
//                                                     <ItemDescription className="text-muted-foreground">
//                                                         {v.doctor}
//                                                     </ItemDescription>
//                                                 </div>

//                                                 <Badge
//                                                     variant="outline"
//                                                     className="h-5 shrink-0 rounded-full border-emerald-200 bg-emerald-50 px-2 font-mono text-[11px] font-medium text-emerald-700"
//                                                 >
//                                                     {v.number.split('-')[0]}
//                                                 </Badge>
//                                             </div>

//                                             {/* DATA FETCH ON COLLAPSIBLE CONTENT IS APPEAR */}
//                                             <CollapsibleContent className="mt-2.5 space-y-3 text-xs leading-relaxed text-foreground">
//                                                 {/* OPEN DOCUMENT DIALOG */}
//                                                 {v.type === 'RI' && (
//                                                     <div className="flex justify-end">
//                                                         <RenderDialogDocument />
//                                                     </div>
//                                                 )}

//                                                 {/* ON OPEN SHOW DETAIL RIWAYAT PASIEN */}
//                                                 <RenderRiwayatPasienDetail />
//                                             </CollapsibleContent>
//                                         </ItemContent>
//                                     </Item>
//                                 </CollapsibleTrigger>
//                             </Collapsible>
//                             {i < data.length - 1 && <ItemSeparator className="my-0" />}
//                         </Fragment>
//                     ))}

//                     {data.length === 0 && (
//                         <p className="px-3 py-6 text-center text-xs text-muted-foreground">
//                             Belum ada kunjungan dari dokter Anda.
//                         </p>
//                     )}
//                 </ItemGroup>
//             </ScrollArea>
//         </Card>
//     )
// }

// function RenderRiwayatPasienDetail() {
//     return (
//         <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
//             {/* SOAP */}
//             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none lg:col-span-2">
//                 <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0">
//                     <CardTitle className="text-sm">SOAP</CardTitle>
//                 </CardHeader>
//                 <Separator />
//                 <CardContent className="space-y-1.5 p-0 text-foreground">
//                     <p>
//                         <span className="font-semibold text-muted-foreground">S:</span> {kunjunganData.soap.s}
//                     </p>
//                     <p>
//                         <span className="font-semibold text-muted-foreground">O:</span> {kunjunganData.soap.o}
//                     </p>
//                     <p>
//                         <span className="font-semibold text-muted-foreground">A:</span> {kunjunganData.soap.a}
//                     </p>
//                     <p>
//                         <span className="font-semibold text-muted-foreground">P:</span> {kunjunganData.soap.p}
//                     </p>
//                 </CardContent>
//             </Card>

//             {/* Catatan Penting */}
//             <Card className="gap-2 rounded-md border-red-200 p-3 leading-relaxed shadow-none lg:col-span-2">
//                 <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0 text-red-700">
//                     <CardTitle className="text-sm text-red-700">Catatan Penting</CardTitle>
//                 </CardHeader>
//                 <Separator className="bg-red-200/70" />
//                 <CardContent className="p-0 text-foreground">
//                     <p>{catatanPentingData}</p>
//                 </CardContent>
//             </Card>

//             {/* Diagnosis */}
//             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
//                 <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
//                     <CardTitle className="flex items-center gap-2 text-sm">
//                         <span>Diagnosis</span>
//                     </CardTitle>
//                     <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
//                         {diagnosisData.length}
//                     </Badge>
//                 </CardHeader>
//                 <Separator />
//                 <CardContent className="space-y-1.5 p-0">
//                     {diagnosisData.map((d) => (
//                         <div key={d.kode} className="flex flex-wrap items-baseline justify-between gap-1.5">
//                             <p className="text-foreground">
//                                 {d.urutan}. <span className="font-mono font-medium text-emerald-700">[{d.kode}]</span>{' '}
//                                 {d.nama}
//                             </p>
//                             <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
//                                 {d.tipe}
//                             </Badge>
//                         </div>
//                     ))}
//                 </CardContent>
//             </Card>

//             {/* Prosedur */}
//             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
//                 <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0">
//                     <CardTitle className="text-sm">Prosedur</CardTitle>
//                 </CardHeader>
//                 <Separator />
//                 <CardContent className="p-0 text-foreground">
//                     <p>
//                         <span className="font-mono font-medium text-emerald-700">[{prosedurData.kode}]</span>{' '}
//                         {prosedurData.nama}
//                     </p>
//                 </CardContent>
//             </Card>

//             {/* Tindakan Medis */}
//             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
//                 <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
//                     <CardTitle className="flex items-center gap-2 text-sm">
//                         <span>Tindakan Medis</span>
//                     </CardTitle>
//                     <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
//                         {tindakanMedisData.length}
//                     </Badge>
//                 </CardHeader>
//                 <Separator />
//                 <CardContent className="space-y-2.5 p-0">
//                     {tindakanMedisData.map((t, index) => (
//                         <div key={t.id} className="space-y-0.5">
//                             {index > 0 && <Separator className="my-2" />}
//                             <p className="font-semibold text-foreground">{t.nama}</p>
//                             <p className="font-mono text-[11px] text-muted-foreground">
//                                 {t.petugas} • {t.waktu}
//                             </p>
//                             {t.keterangan && <p className="text-muted-foreground">{t.keterangan}</p>}
//                         </div>
//                     ))}
//                 </CardContent>
//             </Card>

//             {/* e-Resep */}
//             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
//                 <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
//                     <CardTitle className="flex items-center gap-2 text-sm">
//                         <span>e-Resep</span>
//                     </CardTitle>
//                     <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
//                         {eResepData.length}
//                     </Badge>
//                 </CardHeader>
//                 <Separator />
//                 <CardContent className="space-y-2 p-0">
//                     {eResepData.map((rx, index) => (
//                         <div key={rx.id} className="space-y-0.5">
//                             {index > 0 && <Separator className="my-2" />}
//                             <p className="font-semibold text-foreground">{rx.resep}</p>
//                             <p className="font-mono text-[11px] text-muted-foreground">{rx.signa}</p>
//                         </div>
//                     ))}
//                 </CardContent>
//             </Card>

//             {/* Catatan Tambahan */}
//             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
//                 <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0">
//                     <CardTitle className="text-sm">Catatan Tambahan</CardTitle>
//                 </CardHeader>
//                 <Separator />
//                 <CardContent className="space-y-1.5 p-0 text-foreground">
//                     <p>
//                         <span className="font-medium text-muted-foreground">Anjuran Rehabilitasi:</span>{' '}
//                         {kunjunganData.catatanTambahan.anjuranRehabilitasi}
//                     </p>
//                     <p>
//                         <span className="font-medium text-muted-foreground">Evaluasi:</span>{' '}
//                         {kunjunganData.catatanTambahan.evaluasi}
//                     </p>
//                     <p>
//                         <span className="font-medium text-muted-foreground">Suspek PAK:</span>{' '}
//                         {kunjunganData.catatanTambahan.suspekPak}
//                     </p>
//                     <p>
//                         <span className="font-medium text-muted-foreground">Frekuensi Siklus:</span>{' '}
//                         {kunjunganData.catatanTambahan.frekuensiSiklus}
//                     </p>
//                     <p>
//                         <span className="font-medium text-muted-foreground">Tindakan Rehabilitasi:</span>{' '}
//                         {kunjunganData.catatanTambahan.tindakanRehabilitasi}
//                     </p>
//                 </CardContent>
//             </Card>

//             {/* SEP & Tarif */}
//             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
//                 <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
//                     <CardTitle className="flex items-center gap-2 text-sm">
//                         <span>SEP &amp; Tarif</span>
//                     </CardTitle>
//                     <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
//                         {sepData.nomor}
//                     </Badge>
//                 </CardHeader>
//                 <Separator />
//                 <CardContent className="space-y-1.5 p-0">
//                     <p className="text-muted-foreground">
//                         No. SEP: <span className="font-mono font-medium text-foreground">{sepData.nomor}</span>
//                     </p>
//                     <p className="text-muted-foreground">
//                         Tarif RS: <span className="font-mono font-medium text-foreground">{sepData.tarifRs}</span>
//                     </p>
//                     <p className="text-muted-foreground">
//                         Tarif INA-CBG:{' '}
//                         <span className="font-mono font-semibold text-red-600">{sepData.tarifInaCbg}</span>
//                     </p>
//                 </CardContent>
//             </Card>
//         </div>
//     )
// }

// function RenderDialogDocument() {
//     return (
//         <div className="flex justify-end py-3" onClick={(e) => e.stopPropagation()}>
//             <Dialog>
//                 <DialogTrigger
//                     render={
//                         <Button
//                             className="border border-black/5 bg-white py-3.5 hover:bg-white"
//                             variant="outline"
//                             size="sm"
//                             onClick={(e) => {
//                                 e.stopPropagation()
//                             }}
//                         />
//                     }
//                 >
//                     <FileText className="size-3.5 shrink-0" />
//                     <span>Lihat Dokumen</span>
//                 </DialogTrigger>

//                 <DialogContent
//                     onClick={(e) => e.stopPropagation()}
//                     className="flex max-h-[88dvh] flex-col gap-2.5 overflow-hidden p-3.5 text-xs sm:max-w-5xl"
//                 >
//                     {/* HEADER */}
//                     <DialogHeader className="shrink-0 space-y-0.5 border-b pb-2.5 pr-7 text-left">
//                         <div className="flex flex-wrap items-center gap-1.5">
//                             <Badge className="rounded-md bg-emerald-700 px-2 py-0 text-[11px] font-medium text-white hover:bg-emerald-700">
//                                 Rawat Inap
//                             </Badge>
//                             <Badge
//                                 variant="outline"
//                                 className="rounded-md px-2 py-0 font-mono text-[11px] font-medium text-emerald-700"
//                             >
//                                 RI-20260718-0005
//                             </Badge>
//                             <Badge
//                                 variant="outline"
//                                 className="rounded-md border-emerald-200 px-2 py-0 text-[11px] font-medium text-emerald-700"
//                             >
//                                 Membaik
//                             </Badge>
//                         </div>
//                         <DialogTitle className="pt-0.5 text-sm font-semibold tracking-tight text-foreground">
//                             Resume Medis Rawat Inap
//                         </DialogTitle>
//                         <DialogDescription className="text-[11px] text-muted-foreground">
//                             Bangsal Cempaka 3B • DPJP: dr. Hendra Wijaya, Sp.PD
//                         </DialogDescription>
//                     </DialogHeader>

//                     {/* BODY */}
//                     <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1 leading-snug">
//                         {/* 1. INFORMASI RAWAT & RUANG */}
//                         <div className="rounded-lg border bg-muted/30 p-2.5">
//                             <div className="mb-1.5 flex items-center gap-1.5">
//                                 <BedDouble className="size-3.5 shrink-0 text-emerald-700" />
//                                 <span className="font-semibold text-foreground">Informasi Rawat &amp; Ruang</span>
//                             </div>
//                             <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
//                                 <div>
//                                     <span className="text-[11px] text-muted-foreground">Masuk: </span>
//                                     <span className="font-mono font-medium text-foreground tabular-nums">
//                                         2026-07-18 14:30
//                                     </span>
//                                 </div>
//                                 <div>
//                                     <span className="text-[11px] text-muted-foreground">Keluar: </span>
//                                     <span className="font-mono font-medium text-foreground tabular-nums">
//                                         2026-07-21 10:00
//                                     </span>
//                                 </div>
//                                 <div>
//                                     <span className="text-[11px] text-muted-foreground">Ruang: </span>
//                                     <span className="font-medium text-foreground">Bangsal Cempaka 3B No. 04</span>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* 2. RINGKASAN PERJALANAN PENYAKIT & PEMERIKSAAN FISIK */}
//                         <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
//                             <div className="flex items-center justify-between gap-2">
//                                 <div className="flex items-center gap-1.5">
//                                     <FileText className="size-3.5 shrink-0 text-emerald-700" />
//                                     <span className="font-semibold text-foreground">
//                                         Ringkasan Perjalanan Penyakit &amp; Pemeriksaan Fisik
//                                     </span>
//                                 </div>
//                                 <Badge
//                                     variant="outline"
//                                     className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
//                                 >
//                                     Klinis
//                                 </Badge>
//                             </div>

//                             <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[1.4fr_1fr]">
//                                 <div>
//                                     <p className="text-[11px] font-semibold text-muted-foreground">
//                                         Perjalanan Penyakit
//                                     </p>
//                                     <p className="mt-0.5 text-foreground">
//                                         Pasien masuk dengan keluhan nyeri ulu hati hebat, mual, dan tidak dapat masuk
//                                         asupan oral sejak 3 hari lalu. Kondisi membaik setelah terapi cairan, PPI
//                                         intravena, dan edukasi diet lambung.
//                                     </p>
//                                 </div>

//                                 <div className="border-t pt-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-2.5">
//                                     <p className="text-[11px] font-semibold text-muted-foreground">Pemeriksaan Fisik</p>
//                                     <p className="mt-0.5 text-foreground">
//                                         TD: 128/82 mmHg · Nadi: 84 x/mnt · Suhu: 36.7 °C · RR: 18 x/mnt · SpO2: 99% ·
//                                         Nyeri tekan epigastrium (+).
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* 3. DIAGNOSA MASUK & DIAGNOSA AKHIR */}
//                         <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
//                             <div className="flex items-center justify-between gap-2">
//                                 <div className="flex items-center gap-1.5">
//                                     <Stethoscope className="size-3.5 shrink-0 text-emerald-700" />
//                                     <span className="font-semibold text-foreground">
//                                         Diagnosa Masuk &amp; Diagnosa Akhir
//                                     </span>
//                                 </div>
//                                 <Badge
//                                     variant="outline"
//                                     className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
//                                 >
//                                     ICD-10
//                                 </Badge>
//                             </div>

//                             <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
//                                 <div>
//                                     <p className="text-[11px] font-semibold text-muted-foreground">Diagnosa Masuk</p>
//                                     <p className="mt-0.5 font-medium text-foreground">K29.1 Other acute gastritis</p>
//                                 </div>

//                                 <div className="border-t pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
//                                     <p className="text-[11px] font-semibold text-muted-foreground">Diagnosa Akhir</p>
//                                     <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
//                                         <li>K30 Functional dyspepsia (Primary)</li>
//                                         <li>K21.9 Gastro-esophageal reflux disease without esophagitis (Secondary)</li>
//                                     </ul>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* 4. HASIL PENUNJANG, TINDAKAN & TERAPI PULANG */}
//                         <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
//                             <div className="flex items-center justify-between gap-2">
//                                 <div className="flex items-center gap-1.5">
//                                     <ClipboardList className="size-3.5 shrink-0 text-emerald-700" />
//                                     <span className="font-semibold text-foreground">
//                                         Hasil Penunjang, Tindakan &amp; Terapi Pulang
//                                     </span>
//                                 </div>
//                                 <Badge
//                                     variant="outline"
//                                     className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
//                                 >
//                                     Tatalaksana
//                                 </Badge>
//                             </div>

//                             <div>
//                                 <p className="text-[11px] font-semibold text-muted-foreground">
//                                     Hasil Penunjang (Lab / Radiologi)
//                                 </p>
//                                 <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
//                                     <li>Darah Lengkap: Hb 13.8 g/dL, Leukosit 7.400/uL, Trombosit 265.000/uL</li>
//                                     <li>EKG 12 Lead: Sinus rhythm, HR 82 bpm, normal axis</li>
//                                 </ul>
//                             </div>

//                             <Separator />

//                             <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
//                                 <div>
//                                     <p className="text-[11px] font-semibold text-muted-foreground">
//                                         Tindakan &amp; Prosedur
//                                     </p>
//                                     <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
//                                         <li>Pemeriksaan Dokter Spesialis Penyakit Dalam (TND-001)</li>
//                                         <li>Pemeriksaan EKG 12 Lead (TND-014)</li>
//                                         <li>[89.52] Electrocardiogram</li>
//                                     </ul>
//                                 </div>

//                                 <div className="border-t pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
//                                     <p className="text-[11px] font-semibold text-muted-foreground">
//                                         Terapi / Obat Pulang
//                                     </p>
//                                     <ul className="mt-0.5 list-disc space-y-0.5 pl-4 font-mono text-[11px] text-foreground">
//                                         <li>R/ Omeprazole 20 mg Caps No. XX — S 2 dd 1 caps</li>
//                                         <li>R/ Sucralfate Suspensi 100 mL Fls No. I — S 3 dd 1 Cth</li>
//                                         <li>R/ Domperidone 10 mg Tab No. XV — S 3 dd 1 tab</li>
//                                     </ul>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* 5. INSTRUKSI PULANG & CATATAN PENTING */}
//                         <div className="space-y-1 rounded-lg border border-amber-200 bg-amber-50/50 p-2.5">
//                             <div className="flex items-center justify-between gap-2">
//                                 <div className="flex items-center gap-1.5">
//                                     <AlertTriangle className="size-3.5 shrink-0 text-amber-700" />
//                                     <span className="font-semibold text-amber-950">
//                                         Instruksi Pulang &amp; Catatan Penting
//                                     </span>
//                                 </div>
//                                 <Badge
//                                     variant="outline"
//                                     className="rounded-md border-amber-300 px-1.5 py-0 font-mono text-[10px] font-medium text-amber-800"
//                                 >
//                                     Perhatian
//                                 </Badge>
//                             </div>
//                             <p className="text-amber-950">
//                                 Alergi Amoxicillin (ruam kulit &amp; gatal). Hindari obat golongan NSAID tanpa proteksi
//                                 lambung, makan porsi kecil tapi sering, dan kontrol poli sesuai jadwal.
//                             </p>
//                         </div>
//                     </div>
//                 </DialogContent>
//             </Dialog>
//         </div>
//     )
// }

// // import { format } from 'date-fns'
// // import { AlertTriangle, BedDouble, ClipboardList, FileText, Loader2, Stethoscope } from 'lucide-react'
// // import { Fragment, useEffect, useState } from 'react'
// // import { Badge } from '~/components/ui/badge'
// // import { Button } from '~/components/ui/button'
// // import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
// // import { Checkbox } from '~/components/ui/checkbox'
// // import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible'
// // import {
// //     Dialog,
// //     DialogContent,
// //     DialogDescription,
// //     DialogHeader,
// //     DialogTitle,
// //     DialogTrigger,
// // } from '~/components/ui/dialog'
// // import { Field, FieldLabel } from '~/components/ui/field'
// // import { Item, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from '~/components/ui/item'
// // import { ScrollArea } from '~/components/ui/scroll-area'
// // import { Separator } from '~/components/ui/separator'
// // import { cn } from '~/lib/utils'
// // import { legend, stripe } from './consts'
// // import type { Visit, VisitDetail } from './types'

// // interface ResumeInapResponse {
// //     opnameId: string
// //     statusPulang: string
// //     ruang: string
// //     dpjp: string
// //     masuk: string
// //     keluar: string
// //     perjalananPenyakit: string
// //     pemeriksaanFisik: string
// //     diagnosaMasuk: string
// //     diagnosaAkhir: Array<{ urutan: number; kode: string; nama: string; tipe: string }>
// //     hasilPenunjang: string[]
// //     tindakanDanProsedur: string[]
// //     terapiPulang: string[]
// //     catatanPenting: string
// // }

// // interface RiwayatKunjunganTabProps {
// //     pasienId: string
// //     drId?: string
// // }

// // export function RiwayatKunjunganTab({ pasienId, drId = '' }: RiwayatKunjunganTabProps) {
// //     const [onlyMine, setOnlyMine] = useState(false)
// //     const [visits, setVisits] = useState<Visit[]>([])
// //     const [loadingList, setLoadingList] = useState(false)
// //     const [details, setDetails] = useState<Record<string, VisitDetail>>({})
// //     const [loadingDetail, setLoadingDetail] = useState<Record<string, boolean>>({})

// //     useEffect(() => {
// //         if (!pasienId) {
// //             setVisits([])
// //             return
// //         }

// //         const controller = new AbortController()
// //         setLoadingList(true)
// //         setDetails({})

// //         const params = new URLSearchParams({ dr_id: drId })
// //         fetch(`/api/pasien/${encodeURIComponent(pasienId)}/riwayat-kunjungan?${params}`, {
// //             signal: controller.signal,
// //         })
// //             .then((res) => res.json())
// //             .then((json) => setVisits(json.data ?? []))
// //             .catch((err) => {
// //                 if (err.name !== 'AbortError') console.error(err)
// //             })
// //             .finally(() => setLoadingList(false))

// //         return () => controller.abort()
// //     }, [pasienId, drId])

// //     const handleToggleVisit = (open: boolean, visit: Visit) => {
// //         if (!open || details[visit.id] || loadingDetail[visit.id]) return

// //         setLoadingDetail((prev) => ({ ...prev, [visit.id]: true }))

// //         const rawatType = visit.number.split('-')[0] || (visit.type === 'RI' ? 'RI' : 'RJ')
// //         const params = new URLSearchParams({
// //             type: rawatType,
// //             dr_id: drId,
// //         })

// //         fetch(`/api/pasien/${encodeURIComponent(pasienId)}/riwayat-kunjungan/${encodeURIComponent(visit.id)}?${params}`)
// //             .then((res) => res.json())
// //             .then((json) => {
// //                 if (json.data) {
// //                     setDetails((prev) => ({ ...prev, [visit.id]: json.data }))
// //                 }
// //             })
// //             .finally(() => {
// //                 setLoadingDetail((prev) => ({ ...prev, [visit.id]: false }))
// //             })
// //     }

// //     const data = onlyMine ? visits.filter((v) => v.isMyDoctor) : visits

// //     return (
// //         <Card className="flex h-full flex-col gap-0 overflow-hidden py-0 shadow-none">
// //             <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 px-3 py-2">
// //                 <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
// //                     <span className="font-medium">Riwayat Kunjungan</span>
// //                 </CardTitle>

// //                 <Field orientation="horizontal" className="w-auto items-center gap-1.5">
// //                     <Checkbox
// //                         id="dokter-saya"
// //                         checked={onlyMine}
// //                         onCheckedChange={(v) => setOnlyMine(v === true)}
// //                         className="cursor-pointer"
// //                     />
// //                     <FieldLabel htmlFor="dokter-saya" className="w-auto cursor-pointer select-none text-xs font-normal">
// //                         Dokter Saya
// //                     </FieldLabel>
// //                 </Field>
// //             </CardHeader>

// //             <div className="flex shrink-0 flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-xs">
// //                 {legend.map((l) => (
// //                     <span key={l.label} className="flex items-center gap-1">
// //                         <span className={cn('size-3 rounded-[3px] border', l.className)} />
// //                         {l.label}
// //                     </span>
// //                 ))}
// //             </div>

// //             <div className="flex shrink-0 items-center justify-between border-y px-3 py-1.5 text-xs font-medium text-muted-foreground">
// //                 <span>Tanggal / Unit</span>
// //                 <span>Rawat</span>
// //             </div>

// //             <ScrollArea className="min-h-0 flex-1">
// //                 {loadingList ? (
// //                     <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
// //                         <Loader2 className="size-4 animate-spin" />
// //                         <span>Memuat riwayat kunjungan...</span>
// //                     </div>
// //                 ) : (
// //                     <ItemGroup className="gap-0">
// //                         {data.map((v, i) => (
// //                             <Fragment key={v.id}>
// //                                 <Collapsible onOpenChange={(open) => handleToggleVisit(open, v)}>
// //                                     <CollapsibleTrigger render={<div className="cursor-pointer select-none" />}>
// //                                         <Item
// //                                             variant="default"
// //                                             size="xs"
// //                                             className={cn(
// //                                                 'items-start rounded-none border-0 border-l-11 py-2 pr-6 pl-3 transition-colors',
// //                                                 stripe[v.type],
// //                                                 v.isMyDoctor
// //                                                     ? 'bg-yellow-300 hover:bg-yellow-300/90'
// //                                                     : 'hover:bg-muted/50',
// //                                             )}
// //                                         >
// //                                             <ItemContent className="min-w-0 gap-1 py-1.5">
// //                                                 <div className="flex items-start justify-between gap-2">
// //                                                     <div className="min-w-0 space-y-0.5">
// //                                                         <span className="block font-mono text-xs text-muted-foreground underline underline-offset-2">
// //                                                             {v.visitedAt
// //                                                                 ? format(new Date(v.visitedAt), 'yyyy-MM-dd HH:mm')
// //                                                                 : '-'}
// //                                                         </span>
// //                                                         <ItemTitle className="font-semibold text-foreground">
// //                                                             {v.unit}
// //                                                         </ItemTitle>
// //                                                         <ItemDescription className="text-muted-foreground">
// //                                                             {v.doctor}
// //                                                         </ItemDescription>
// //                                                     </div>

// //                                                     <Badge
// //                                                         variant="outline"
// //                                                         className="h-5 shrink-0 rounded-full border-emerald-200 bg-emerald-50 px-2 font-mono text-[11px] font-medium text-emerald-700"
// //                                                     >
// //                                                         {v.number.split('-')[0]}
// //                                                     </Badge>
// //                                                 </div>

// //                                                 <CollapsibleContent className="mt-2.5 space-y-3 text-xs leading-relaxed text-foreground">
// //                                                     {v.type === 'RI' && (
// //                                                         <div className="flex justify-end">
// //                                                             <RenderDialogDocument pasienId={pasienId} trxId={v.id} />
// //                                                         </div>
// //                                                     )}

// //                                                     {loadingDetail[v.id] || !details[v.id] ? (
// //                                                         <div className="flex items-center gap-2 py-4 text-muted-foreground">
// //                                                             <Loader2 className="size-3.5 animate-spin" />
// //                                                             <span>Memuat detail medis...</span>
// //                                                         </div>
// //                                                     ) : (
// //                                                         <RenderRiwayatPasienDetail detail={details[v.id]} />
// //                                                     )}
// //                                                 </CollapsibleContent>
// //                                             </ItemContent>
// //                                         </Item>
// //                                     </CollapsibleTrigger>
// //                                 </Collapsible>
// //                                 {i < data.length - 1 && <ItemSeparator className="my-0" />}
// //                             </Fragment>
// //                         ))}

// //                         {data.length === 0 && (
// //                             <p className="px-3 py-6 text-center text-xs text-muted-foreground">
// //                                 Belum ada kunjungan dari dokter Anda.
// //                             </p>
// //                         )}
// //                     </ItemGroup>
// //                 )}
// //             </ScrollArea>
// //         </Card>
// //     )
// // }

// // function RenderRiwayatPasienDetail({ detail }: { detail: VisitDetail }) {
// //     const {
// //         kunjunganData,
// //         catatanPentingData,
// //         diagnosisData,
// //         prosedurData,
// //         tindakanMedisData,
// //         eResepData,
// //         sepData,
// //     } = detail

// //     return (
// //         <div className="grid grid-cols-1 gap-2 lg:grid-cols-2" onClick={(e) => e.stopPropagation()}>
// //             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none lg:col-span-2">
// //                 <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0">
// //                     <CardTitle className="text-sm">SOAP</CardTitle>
// //                 </CardHeader>
// //                 <Separator />
// //                 <CardContent className="space-y-1.5 p-0 text-foreground">
// //                     <p>
// //                         <span className="font-semibold text-muted-foreground">S:</span> {kunjunganData.soap.s}
// //                     </p>
// //                     <p>
// //                         <span className="font-semibold text-muted-foreground">O:</span> {kunjunganData.soap.o}
// //                     </p>
// //                     <p>
// //                         <span className="font-semibold text-muted-foreground">A:</span> {kunjunganData.soap.a}
// //                     </p>
// //                     <p>
// //                         <span className="font-semibold text-muted-foreground">P:</span> {kunjunganData.soap.p}
// //                     </p>
// //                 </CardContent>
// //             </Card>

// //             <Card className="gap-2 rounded-md border-red-200 p-3 leading-relaxed shadow-none lg:col-span-2">
// //                 <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0 text-red-700">
// //                     <CardTitle className="text-sm text-red-700">Catatan Penting</CardTitle>
// //                 </CardHeader>
// //                 <Separator className="bg-red-200/70" />
// //                 <CardContent className="p-0 text-foreground">
// //                     <p>{catatanPentingData}</p>
// //                 </CardContent>
// //             </Card>

// //             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
// //                 <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
// //                     <CardTitle className="flex items-center gap-2 text-sm">
// //                         <span>Diagnosis</span>
// //                     </CardTitle>
// //                     <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
// //                         {diagnosisData.length}
// //                     </Badge>
// //                 </CardHeader>
// //                 <Separator />
// //                 <CardContent className="space-y-1.5 p-0">
// //                     {diagnosisData.map((d, idx) => (
// //                         <div key={`${d.kode}-${idx}`} className="flex flex-wrap items-baseline justify-between gap-1.5">
// //                             <p className="text-foreground">
// //                                 {d.urutan}. <span className="font-mono font-medium text-emerald-700">[{d.kode}]</span>{' '}
// //                                 {d.nama}
// //                             </p>
// //                             <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
// //                                 {d.tipe}
// //                             </Badge>
// //                         </div>
// //                     ))}
// //                 </CardContent>
// //             </Card>

// //             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
// //                 <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0">
// //                     <CardTitle className="text-sm">Prosedur</CardTitle>
// //                 </CardHeader>
// //                 <Separator />
// //                 <CardContent className="p-0 text-foreground">
// //                     <p>
// //                         <span className="font-mono font-medium text-emerald-700">[{prosedurData.kode}]</span>{' '}
// //                         {prosedurData.nama}
// //                     </p>
// //                 </CardContent>
// //             </Card>

// //             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
// //                 <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
// //                     <CardTitle className="flex items-center gap-2 text-sm">
// //                         <span>Tindakan Medis</span>
// //                     </CardTitle>
// //                     <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
// //                         {tindakanMedisData.length}
// //                     </Badge>
// //                 </CardHeader>
// //                 <Separator />
// //                 <CardContent className="space-y-2.5 p-0">
// //                     {tindakanMedisData.map((t, index) => (
// //                         <div key={t.id} className="space-y-0.5">
// //                             {index > 0 && <Separator className="my-2" />}
// //                             <p className="font-semibold text-foreground">{t.nama}</p>
// //                             <p className="font-mono text-[11px] text-muted-foreground">
// //                                 {t.petugas} • {t.waktu}
// //                             </p>
// //                             {t.keterangan && <p className="text-muted-foreground">{t.keterangan}</p>}
// //                         </div>
// //                     ))}
// //                 </CardContent>
// //             </Card>

// //             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
// //                 <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
// //                     <CardTitle className="flex items-center gap-2 text-sm">
// //                         <span>e-Resep</span>
// //                     </CardTitle>
// //                     <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
// //                         {eResepData.length}
// //                     </Badge>
// //                 </CardHeader>
// //                 <Separator />
// //                 <CardContent className="space-y-2 p-0">
// //                     {eResepData.map((rx, index) => (
// //                         <div key={rx.id} className="space-y-0.5">
// //                             {index > 0 && <Separator className="my-2" />}
// //                             <p className="whitespace-pre-line font-semibold text-foreground">{rx.resep}</p>
// //                             <p className="font-mono text-[11px] text-muted-foreground">{rx.signa}</p>
// //                         </div>
// //                     ))}
// //                 </CardContent>
// //             </Card>

// //             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
// //                 <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0">
// //                     <CardTitle className="text-sm">Catatan Tambahan</CardTitle>
// //                 </CardHeader>
// //                 <Separator />
// //                 <CardContent className="space-y-1.5 p-0 text-foreground">
// //                     <p>
// //                         <span className="font-medium text-muted-foreground">Anjuran Rehabilitasi:</span>{' '}
// //                         {kunjunganData.catatanTambahan.anjuranRehabilitasi}
// //                     </p>
// //                     <p>
// //                         <span className="font-medium text-muted-foreground">Evaluasi:</span>{' '}
// //                         {kunjunganData.catatanTambahan.evaluasi}
// //                     </p>
// //                     <p>
// //                         <span className="font-medium text-muted-foreground">Suspek PAK:</span>{' '}
// //                         {kunjunganData.catatanTambahan.suspekPak}
// //                     </p>
// //                     <p>
// //                         <span className="font-medium text-muted-foreground">Frekuensi Siklus:</span>{' '}
// //                         {kunjunganData.catatanTambahan.frekuensiSiklus}
// //                     </p>
// //                     <p>
// //                         <span className="font-medium text-muted-foreground">Tindakan Rehabilitasi:</span>{' '}
// //                         {kunjunganData.catatanTambahan.tindakanRehabilitasi}
// //                     </p>
// //                 </CardContent>
// //             </Card>

// //             <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
// //                 <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
// //                     <CardTitle className="flex items-center gap-2 text-sm">
// //                         <span>SEP &amp; Tarif</span>
// //                     </CardTitle>
// //                     <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
// //                         {sepData.nomor}
// //                     </Badge>
// //                 </CardHeader>
// //                 <Separator />
// //                 <CardContent className="space-y-1.5 p-0">
// //                     <p className="text-muted-foreground">
// //                         No. SEP: <span className="font-mono font-medium text-foreground">{sepData.nomor}</span>
// //                     </p>
// //                     <p className="text-muted-foreground">
// //                         Tarif RS: <span className="font-mono font-medium text-foreground">{sepData.tarifRs}</span>
// //                     </p>
// //                     <p className="text-muted-foreground">
// //                         Tarif INA-CBG:{' '}
// //                         <span className="font-mono font-semibold text-red-600">{sepData.tarifInaCbg}</span>
// //                     </p>
// //                 </CardContent>
// //             </Card>
// //         </div>
// //     )
// // }

// // function RenderDialogDocument({ pasienId, trxId }: { pasienId: string; trxId: string }) {
// //     const [open, setOpen] = useState(false)
// //     const [resume, setResume] = useState<ResumeInapResponse | null>(null)
// //     const [loading, setLoading] = useState(false)

// //     useEffect(() => {
// //         if (!open || resume) return
// //         setLoading(true)
// //         fetch(`/api/pasien/${encodeURIComponent(pasienId)}/riwayat-kunjungan/${encodeURIComponent(trxId)}/resume-inap`)
// //             .then((res) => res.json())
// //             .then((json) => setResume(json.data ?? null))
// //             .finally(() => setLoading(false))
// //     }, [open, pasienId, trxId, resume])

// //     return (
// //         <div className="flex justify-end py-3" onClick={(e) => e.stopPropagation()}>
// //             <Dialog open={open} onOpenChange={setOpen}>
// //                 <DialogTrigger
// //                     render={
// //                         <Button
// //                             className="border border-black/5 bg-white py-3.5 hover:bg-white"
// //                             variant="outline"
// //                             size="sm"
// //                             onClick={(e) => e.stopPropagation()}
// //                         />
// //                     }
// //                 >
// //                     <FileText className="size-3.5 shrink-0" />
// //                     <span>Lihat Dokumen</span>
// //                 </DialogTrigger>

// //                 <DialogContent
// //                     onClick={(e) => e.stopPropagation()}
// //                     className="flex max-h-[88dvh] flex-col gap-2.5 overflow-hidden p-3.5 text-xs sm:max-w-5xl"
// //                 >
// //                     {loading || !resume ? (
// //                         <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
// //                             <Loader2 className="size-4 animate-spin" />
// //                             <span>Memuat resume medis rawat inap...</span>
// //                         </div>
// //                     ) : (
// //                         <>
// //                             <DialogHeader className="shrink-0 space-y-0.5 border-b pb-2.5 pr-7 text-left">
// //                                 <div className="flex flex-wrap items-center gap-1.5">
// //                                     <Badge className="rounded-md bg-emerald-700 px-2 py-0 text-[11px] font-medium text-white hover:bg-emerald-700">
// //                                         Rawat Inap
// //                                     </Badge>
// //                                     <Badge
// //                                         variant="outline"
// //                                         className="rounded-md px-2 py-0 font-mono text-[11px] font-medium text-emerald-700"
// //                                     >
// //                                         {resume.opnameId}
// //                                     </Badge>
// //                                     <Badge
// //                                         variant="outline"
// //                                         className="rounded-md border-emerald-200 px-2 py-0 text-[11px] font-medium text-emerald-700"
// //                                     >
// //                                         {resume.statusPulang}
// //                                     </Badge>
// //                                 </div>
// //                                 <DialogTitle className="pt-0.5 text-sm font-semibold tracking-tight text-foreground">
// //                                     Resume Medis Rawat Inap
// //                                 </DialogTitle>
// //                                 <DialogDescription className="text-[11px] text-muted-foreground">
// //                                     {resume.ruang} • DPJP: {resume.dpjp}
// //                                 </DialogDescription>
// //                             </DialogHeader>

// //                             <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1 leading-snug">
// //                                 <div className="rounded-lg border bg-muted/30 p-2.5">
// //                                     <div className="mb-1.5 flex items-center gap-1.5">
// //                                         <BedDouble className="size-3.5 shrink-0 text-emerald-700" />
// //                                         <span className="font-semibold text-foreground">Informasi Rawat &amp; Ruang</span>
// //                                     </div>
// //                                     <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
// //                                         <div>
// //                                             <span className="text-[11px] text-muted-foreground">Masuk: </span>
// //                                             <span className="font-mono font-medium text-foreground tabular-nums">
// //                                                 {resume.masuk}
// //                                             </span>
// //                                         </div>
// //                                         <div>
// //                                             <span className="text-[11px] text-muted-foreground">Keluar: </span>
// //                                             <span className="font-mono font-medium text-foreground tabular-nums">
// //                                                 {resume.keluar}
// //                                             </span>
// //                                         </div>
// //                                         <div>
// //                                             <span className="text-[11px] text-muted-foreground">Ruang: </span>
// //                                             <span className="font-medium text-foreground">{resume.ruang}</span>
// //                                         </div>
// //                                     </div>
// //                                 </div>

// //                                 <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
// //                                     <div className="flex items-center justify-between gap-2">
// //                                         <div className="flex items-center gap-1.5">
// //                                             <FileText className="size-3.5 shrink-0 text-emerald-700" />
// //                                             <span className="font-semibold text-foreground">
// //                                                 Ringkasan Perjalanan Penyakit &amp; Pemeriksaan Fisik
// //                                             </span>
// //                                         </div>
// //                                         <Badge
// //                                             variant="outline"
// //                                             className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
// //                                         >
// //                                             Klinis
// //                                         </Badge>
// //                                     </div>

// //                                     <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[1.4fr_1fr]">
// //                                         <div>
// //                                             <p className="text-[11px] font-semibold text-muted-foreground">
// //                                                 Perjalanan Penyakit
// //                                             </p>
// //                                             <p className="mt-0.5 text-foreground">{resume.perjalananPenyakit}</p>
// //                                         </div>

// //                                         <div className="border-t pt-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-2.5">
// //                                             <p className="text-[11px] font-semibold text-muted-foreground">
// //                                                 Pemeriksaan Fisik
// //                                             </p>
// //                                             <p className="mt-0.5 whitespace-pre-line text-foreground">
// //                                                 {resume.pemeriksaanFisik}
// //                                             </p>
// //                                         </div>
// //                                     </div>
// //                                 </div>

// //                                 <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
// //                                     <div className="flex items-center justify-between gap-2">
// //                                         <div className="flex items-center gap-1.5">
// //                                             <Stethoscope className="size-3.5 shrink-0 text-emerald-700" />
// //                                             <span className="font-semibold text-foreground">
// //                                                 Diagnosa Masuk &amp; Diagnosa Akhir
// //                                             </span>
// //                                         </div>
// //                                         <Badge
// //                                             variant="outline"
// //                                             className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
// //                                         >
// //                                             ICD-10
// //                                         </Badge>
// //                                     </div>

// //                                     <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
// //                                         <div>
// //                                             <p className="text-[11px] font-semibold text-muted-foreground">
// //                                                 Diagnosa Masuk
// //                                             </p>
// //                                             <p className="mt-0.5 font-medium text-foreground">{resume.diagnosaMasuk}</p>
// //                                         </div>

// //                                         <div className="border-t pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
// //                                             <p className="text-[11px] font-semibold text-muted-foreground">
// //                                                 Diagnosa Akhir
// //                                             </p>
// //                                             <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
// //                                                 {resume.diagnosaAkhir.map((d, idx) => (
// //                                                     <li key={idx}>
// //                                                         {d.kode} {d.nama} ({d.tipe})
// //                                                     </li>
// //                                                 ))}
// //                                             </ul>
// //                                         </div>
// //                                     </div>
// //                                 </div>

// //                                 <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
// //                                     <div className="flex items-center justify-between gap-2">
// //                                         <div className="flex items-center gap-1.5">
// //                                             <ClipboardList className="size-3.5 shrink-0 text-emerald-700" />
// //                                             <span className="font-semibold text-foreground">
// //                                                 Hasil Penunjang, Tindakan &amp; Terapi Pulang
// //                                             </span>
// //                                         </div>
// //                                         <Badge
// //                                             variant="outline"
// //                                             className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
// //                                         >
// //                                             Tatalaksana
// //                                         </Badge>
// //                                     </div>

// //                                     <div>
// //                                         <p className="text-[11px] font-semibold text-muted-foreground">
// //                                             Hasil Penunjang (Lab / Radiologi)
// //                                         </p>
// //                                         <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
// //                                             {resume.hasilPenunjang.length === 0 ? (
// //                                                 <li>Tidak ada data penunjang</li>
// //                                             ) : (
// //                                                 resume.hasilPenunjang.map((item, idx) => <li key={idx}>{item}</li>)
// //                                             )}
// //                                         </ul>
// //                                     </div>

// //                                     <Separator />

// //                                     <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
// //                                         <div>
// //                                             <p className="text-[11px] font-semibold text-muted-foreground">
// //                                                 Tindakan &amp; Prosedur
// //                                             </p>
// //                                             <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
// //                                                 {resume.tindakanDanProsedur.length === 0 ? (
// //                                                     <li>Tidak ada tindakan/prosedur</li>
// //                                                 ) : (
// //                                                     resume.tindakanDanProsedur.map((item, idx) => (
// //                                                         <li key={idx}>{item}</li>
// //                                                     ))
// //                                                 )}
// //                                             </ul>
// //                                         </div>

// //                                         <div className="border-t pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
// //                                             <p className="text-[11px] font-semibold text-muted-foreground">
// //                                                 Terapi / Obat Pulang
// //                                             </p>
// //                                             <ul className="mt-0.5 list-disc space-y-0.5 pl-4 font-mono text-[11px] text-foreground">
// //                                                 {resume.terapiPulang.length === 0 ? (
// //                                                     <li>Tidak ada terapi pulang</li>
// //                                                 ) : (
// //                                                     resume.terapiPulang.map((item, idx) => <li key={idx}>{item}</li>)
// //                                                 )}
// //                                             </ul>
// //                                         </div>
// //                                     </div>
// //                                 </div>

// //                                 <div className="space-y-1 rounded-lg border border-amber-200 bg-amber-50/50 p-2.5">
// //                                     <div className="flex items-center justify-between gap-2">
// //                                         <div className="flex items-center gap-1.5">
// //                                             <AlertTriangle className="size-3.5 shrink-0 text-amber-700" />
// //                                             <span className="font-semibold text-amber-950">
// //                                                 Instruksi Pulang &amp; Catatan Penting
// //                                             </span>
// //                                         </div>
// //                                         <Badge
// //                                             variant="outline"
// //                                             className="rounded-md border-amber-300 px-1.5 py-0 font-mono text-[10px] font-medium text-amber-800"
// //                                         >
// //                                             Perhatian
// //                                         </Badge>
// //                                     </div>
// //                                     <p className="text-amber-950">{resume.catatanPenting}</p>
// //                                 </div>
// //                             </div>
// //                         </>
// //                     )}
// //                 </DialogContent>
// //             </Dialog>
// //         </div>
// //     )
// // }
import { format } from 'date-fns'
import { AlertTriangle, BedDouble, ClipboardList, FileText, Loader2, Stethoscope } from 'lucide-react'
import { Fragment, useCallback, useEffect, useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog'
import { Field, FieldLabel } from '~/components/ui/field'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from '~/components/ui/item'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Separator } from '~/components/ui/separator'
import { cn } from '~/lib/utils'
import { legend, stripe } from './consts'
import type { Visit, VisitDetail } from './types'

interface ResumeInapResponse {
    opnameId: string
    statusPulang: string
    ruang: string
    dpjp: string
    masuk: string
    keluar: string
    perjalananPenyakit: string
    pemeriksaanFisik: string
    diagnosaMasuk: string
    diagnosaAkhir: Array<{
        urutan: number
        kode: string
        nama: string
        tipe: string
    }>
    hasilPenunjang: string[]
    tindakanDanProsedur: string[]
    terapiPulang: string[]
    catatanPenting: string
}

interface RiwayatKunjunganTabProps {
    pasienId: string
    drId?: string
    autoExpandLatest?: boolean
}

export function RiwayatKunjunganTab({
    pasienId,
    drId = '',
    autoExpandLatest = true,
}: RiwayatKunjunganTabProps) {
    const [onlyMine, setOnlyMine] = useState(false)
    const [visits, setVisits] = useState<Visit[]>([])
    const [loadingList, setLoadingList] = useState(false)
    const [listError, setListError] = useState<string | null>(null)

    const [openIds, setOpenIds] = useState<Record<string, boolean>>({})
    const [details, setDetails] = useState<Record<string, VisitDetail>>({})
    const [loadingDetail, setLoadingDetail] = useState<Record<string, boolean>>({})
    const [detailErrors, setDetailErrors] = useState<Record<string, string>>({})

    const fetchVisitDetail = useCallback(
        async (visit: Visit, signal?: AbortSignal) => {
            if (!pasienId || details[visit.id] || loadingDetail[visit.id]) return

            setLoadingDetail((prev) => ({ ...prev, [visit.id]: true }))
            setDetailErrors((prev) => {
                const next = { ...prev }
                delete next[visit.id]
                return next
            })

            try {
                const rawatType = visit.number.split('-')[0] || (visit.type === 'RI' ? 'RI' : 'RJ')
                const params = new URLSearchParams({
                    type: rawatType,
                    dr_id: drId,
                })

                const res = await fetch(
                    `/api/pasien/${encodeURIComponent(pasienId)}/riwayat-kunjungan/${encodeURIComponent(visit.id)}?${params}`,
                    {
                        headers: { Accept: 'application/json' },
                        signal,
                    },
                )

                if (!res.ok) {
                    throw new Error(`Gagal memuat detail (${res.status})`)
                }

                const json = await res.json()
                if (json.data) {
                    setDetails((prev) => ({ ...prev, [visit.id]: json.data }))
                }
            } catch (err) {
                if ((err as Error).name !== 'AbortError') {
                    setDetailErrors((prev) => ({
                        ...prev,
                        [visit.id]: (err as Error).message || 'Gagal memuat detail kunjungan.',
                    }))
                }
            } finally {
                setLoadingDetail((prev) => ({ ...prev, [visit.id]: false }))
            }
        },
        [pasienId, drId, details, loadingDetail],
    )

    useEffect(() => {
        if (!pasienId) {
            setVisits([])
            setDetails({})
            setOpenIds({})
            return
        }

        const controller = new AbortController()
        setLoadingList(true)
        setListError(null)
        setDetails({})
        setOpenIds({})
        setDetailErrors({})

        const params = new URLSearchParams({ dr_id: drId })
        fetch(`/api/pasien/${encodeURIComponent(pasienId)}/riwayat-kunjungan?${params}`, {
            headers: { Accept: 'application/json' },
            signal: controller.signal,
        })
            .then(async (res) => {
                if (!res.ok) throw new Error(`Gagal memuat riwayat (${res.status})`)
                return res.json()
            })
            .then((json) => {
                const list: Visit[] = json.data ?? []
                setVisits(list)

                if (autoExpandLatest && list.length > 0) {
                    const latestVisit = list[0]
                    setOpenIds({ [latestVisit.id]: true })
                    fetchVisitDetail(latestVisit, controller.signal)
                }
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    setListError(err.message || 'Gagal memuat riwayat kunjungan.')
                }
            })
            .finally(() => setLoadingList(false))

        return () => controller.abort()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pasienId, drId, autoExpandLatest])

    const handleToggleVisit = (open: boolean, visit: Visit) => {
        setOpenIds((prev) => ({ ...prev, [visit.id]: open }))
        if (open) {
            fetchVisitDetail(visit)
        }
    }

    const data = onlyMine ? visits.filter((v) => v.isMyDoctor) : visits

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden py-0 shadow-none">
            {/* Header */}
            <CardHeader className="flex shrink-0 flex-row items-center justify-between gap-2 px-3 py-2">
                <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
                    <span className="font-medium">Riwayat Kunjungan</span>
                </CardTitle>

                <Field orientation="horizontal" className="w-auto items-center gap-1.5">
                    <Checkbox
                        id="dokter-saya"
                        checked={onlyMine}
                        onCheckedChange={(v) => setOnlyMine(v === true)}
                        className="cursor-pointer"
                    />
                    <FieldLabel htmlFor="dokter-saya" className="w-auto cursor-pointer select-none text-xs font-normal">
                        Dokter Saya
                    </FieldLabel>
                </Field>
            </CardHeader>

            {/* Legend */}
            <div className="flex shrink-0 flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-xs">
                {legend.map((l) => (
                    <span key={l.label} className="flex items-center gap-1">
                        <span className={cn('size-3 rounded-[3px] border', l.className)} />
                        {l.label}
                    </span>
                ))}
            </div>

            {/* Kepala kolom */}
            <div className="flex shrink-0 items-center justify-between border-y px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <span>Tanggal / Unit</span>
                <span>Rawat</span>
            </div>

            {/* Daftar */}
            <ScrollArea className="min-h-0 flex-1">
                {loadingList ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        <span>Memuat riwayat kunjungan...</span>
                    </div>
                ) : listError ? (
                    <p className="px-3 py-6 text-center text-xs text-red-600">{listError}</p>
                ) : (
                    <ItemGroup className="gap-0">
                        {data.map((v, i) => (
                            <Fragment key={v.id}>
                                <Collapsible
                                    open={!!openIds[v.id]}
                                    onOpenChange={(open) => handleToggleVisit(open, v)}
                                >
                                    <CollapsibleTrigger render={<div className="cursor-pointer select-none" />}>
                                        <Item
                                            variant="default"
                                            size="xs"
                                            className={cn(
                                                'items-start rounded-none border-0 border-l-11 py-2 pr-6 pl-3 transition-colors',
                                                stripe[v.type],
                                                v.isMyDoctor
                                                    ? 'bg-yellow-300 hover:bg-yellow-300/90'
                                                    : 'hover:bg-muted/50',
                                            )}
                                        >
                                            <ItemContent className="min-w-0 gap-1 py-1.5">
                                                {/* INFO TANGGAL, UNIT, DAN DOKTER */}
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0 space-y-0.5">
                                                        <span className="block font-mono text-xs text-muted-foreground underline underline-offset-2">
                                                            {v.visitedAt
                                                                ? format(new Date(v.visitedAt), 'yyyy-MM-dd HH:mm')
                                                                : ''}
                                                        </span>
                                                        <ItemTitle className="font-semibold text-foreground">
                                                            {v.unit}
                                                        </ItemTitle>
                                                        <ItemDescription className="text-muted-foreground">
                                                            {v.doctor}
                                                        </ItemDescription>
                                                    </div>

                                                    <Badge
                                                        variant="outline"
                                                        className="h-5 shrink-0 rounded-full border-emerald-200 bg-emerald-50 px-2 font-mono text-[11px] font-medium text-emerald-700"
                                                    >
                                                        {v.number.split('-')[0]}
                                                    </Badge>
                                                </div>

                                                {/* DETAIL RIWAYAT PASIEN SAAT COLLAPSIBLE TERBUKA */}
                                                <CollapsibleContent className="mt-2.5 space-y-3 text-xs leading-relaxed text-foreground">
                                                    {v.type === 'RI' && (
                                                        <div className="flex justify-end">
                                                            <RenderDialogDocument pasienId={pasienId} trxId={v.id} />
                                                        </div>
                                                    )}

                                                    {detailErrors[v.id] ? (
                                                        <p
                                                            className="py-2 text-red-600"
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            {detailErrors[v.id]}
                                                        </p>
                                                    ) : loadingDetail[v.id] || !details[v.id] ? (
                                                        <div className="flex items-center gap-2 py-4 text-muted-foreground">
                                                            <Loader2 className="size-3.5 animate-spin" />
                                                            <span>Memuat detail medis...</span>
                                                        </div>
                                                    ) : (
                                                        <RenderRiwayatPasienDetail detail={details[v.id]} />
                                                    )}
                                                </CollapsibleContent>
                                            </ItemContent>
                                        </Item>
                                    </CollapsibleTrigger>
                                </Collapsible>
                                {i < data.length - 1 && <ItemSeparator className="my-0" />}
                            </Fragment>
                        ))}

                        {data.length === 0 && (
                            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                                {onlyMine
                                    ? 'Belum ada kunjungan dari dokter Anda.'
                                    : 'Belum ada riwayat kunjungan pasien.'}
                            </p>
                        )}
                    </ItemGroup>
                )}
            </ScrollArea>
        </Card>
    )
}

function RenderRiwayatPasienDetail({ detail }: { detail: VisitDetail }) {
    const {
        kunjunganData,
        catatanPentingData,
        diagnosisData,
        prosedurData,
        tindakanMedisData,
        eResepData,
        sepData,
    } = detail

    return (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2" onClick={(e) => e.stopPropagation()}>
            {/* SOAP */}
            <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <CardTitle className="text-sm">SOAP</CardTitle>
                    <span className="font-mono text-[11px] text-muted-foreground">{kunjunganData.noKunjungan}</span>
                </CardHeader>
                <Separator />
                <CardContent className="space-y-1.5 p-0 text-foreground">
                    <p>
                        <span className="font-semibold text-muted-foreground">S:</span> {kunjunganData.soap.s}
                    </p>
                    <p className="whitespace-pre-line">
                        <span className="font-semibold text-muted-foreground">O:</span> {kunjunganData.soap.o}
                    </p>
                    <p>
                        <span className="font-semibold text-muted-foreground">A:</span> {kunjunganData.soap.a}
                    </p>
                    <p className="whitespace-pre-line">
                        <span className="font-semibold text-muted-foreground">P:</span> {kunjunganData.soap.p}
                    </p>
                </CardContent>
            </Card>

            {/* Catatan Penting */}
            <Card className="gap-2 rounded-md border-red-200 p-3 leading-relaxed shadow-none lg:col-span-2">
                <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0 text-red-700">
                    <CardTitle className="text-sm text-red-700">Catatan Penting</CardTitle>
                </CardHeader>
                <Separator className="bg-red-200/70" />
                <CardContent className="p-0 text-foreground">
                    <p>{catatanPentingData}</p>
                </CardContent>
            </Card>

            {/* Diagnosis */}
            <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <CardTitle className="flex items-center gap-2 text-sm">
                        <span>Diagnosis</span>
                    </CardTitle>
                    <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                        {diagnosisData.length}
                    </Badge>
                </CardHeader>
                <Separator />
                <CardContent className="space-y-1.5 p-0">
                    {diagnosisData.length === 0 ? (
                        <p className="text-muted-foreground">Tidak ada diagnosa</p>
                    ) : (
                        diagnosisData.map((d, idx) => (
                            <div
                                key={`${d.kode}-${idx}`}
                                className="flex flex-wrap items-baseline justify-between gap-1.5"
                            >
                                <p className="text-foreground">
                                    {d.urutan}.{' '}
                                    <span className="font-mono font-medium text-emerald-700">[{d.kode}]</span> {d.nama}
                                </p>
                                <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
                                    {d.tipe}
                                </Badge>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            {/* Prosedur */}
            <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
                <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0">
                    <CardTitle className="text-sm">Prosedur</CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="p-0 text-foreground">
                    {prosedurData.kode ? (
                        <p>
                            <span className="font-mono font-medium text-emerald-700">[{prosedurData.kode}]</span>{' '}
                            {prosedurData.nama}
                        </p>
                    ) : (
                        <p className="text-muted-foreground">{prosedurData.nama || 'Tidak ada prosedur'}</p>
                    )}
                </CardContent>
            </Card>

            {/* Tindakan Medis */}
            <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <CardTitle className="flex items-center gap-2 text-sm">
                        <span>Tindakan Medis</span>
                    </CardTitle>
                    <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                        {tindakanMedisData.length}
                    </Badge>
                </CardHeader>
                <Separator />
                <CardContent className="space-y-2.5 p-0">
                    {tindakanMedisData.length === 0 ? (
                        <p className="text-muted-foreground">Tidak ada tindakan</p>
                    ) : (
                        tindakanMedisData.map((t, index) => (
                            <div key={t.id} className="space-y-0.5">
                                {index > 0 && <Separator className="my-2" />}
                                <p className="font-semibold text-foreground">{t.nama}</p>
                                <p className="font-mono text-[11px] text-muted-foreground">
                                    {t.petugas} • {t.waktu}
                                </p>
                                {t.keterangan && <p className="text-muted-foreground">{t.keterangan}</p>}
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            {/* e-Resep */}
            <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <CardTitle className="flex items-center gap-2 text-sm">
                        <span>e-Resep</span>
                    </CardTitle>
                    <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                        {eResepData.length}
                    </Badge>
                </CardHeader>
                <Separator />
                <CardContent className="space-y-2 p-0">
                    {eResepData.length === 0 ? (
                        <p className="text-muted-foreground">Tidak ada resep</p>
                    ) : (
                        eResepData.map((rx, index) => (
                            <div key={rx.id} className="space-y-0.5">
                                {index > 0 && <Separator className="my-2" />}
                                <p className="whitespace-pre-line font-semibold text-foreground">{rx.resep}</p>
                                {rx.signa && <p className="font-mono text-[11px] text-muted-foreground">{rx.signa}</p>}
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            {/* Catatan Tambahan */}
            <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
                <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-0">
                    <CardTitle className="text-sm">Catatan Tambahan</CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="space-y-1.5 p-0 text-foreground">
                    <p>
                        <span className="font-medium text-muted-foreground">Anjuran Rehabilitasi:</span>{' '}
                        {kunjunganData.catatanTambahan.anjuranRehabilitasi}
                    </p>
                    <p>
                        <span className="font-medium text-muted-foreground">Evaluasi:</span>{' '}
                        {kunjunganData.catatanTambahan.evaluasi}
                    </p>
                    <p>
                        <span className="font-medium text-muted-foreground">Suspek PAK:</span>{' '}
                        {kunjunganData.catatanTambahan.suspekPak}
                    </p>
                    <p>
                        <span className="font-medium text-muted-foreground">Frekuensi Siklus:</span>{' '}
                        {kunjunganData.catatanTambahan.frekuensiSiklus}
                    </p>
                    <p>
                        <span className="font-medium text-muted-foreground">Tindakan Rehabilitasi:</span>{' '}
                        {kunjunganData.catatanTambahan.tindakanRehabilitasi}
                    </p>
                </CardContent>
            </Card>

            {/* SEP & Tarif */}
            <Card className="gap-2 rounded-md bg-background p-3 leading-relaxed shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <CardTitle className="flex items-center gap-2 text-sm">
                        <span>SEP &amp; Tarif</span>
                    </CardTitle>
                    <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                        {sepData.nomor}
                    </Badge>
                </CardHeader>
                <Separator />
                <CardContent className="space-y-1.5 p-0">
                    <p className="text-muted-foreground">
                        No. SEP: <span className="font-mono font-medium text-foreground">{sepData.nomor}</span>
                    </p>
                    <p className="text-muted-foreground">
                        Tarif RS: <span className="font-mono font-medium text-foreground">{sepData.tarifRs}</span>
                    </p>
                    <p className="text-muted-foreground">
                        Tarif INA-CBG:{' '}
                        <span className="font-mono font-semibold text-red-600">{sepData.tarifInaCbg}</span>
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}

function RenderDialogDocument({ pasienId, trxId }: { pasienId: string; trxId: string }) {
    const [open, setOpen] = useState(false)
    const [resume, setResume] = useState<ResumeInapResponse | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!open || resume) return

        const controller = new AbortController()
        setLoading(true)
        setError(null)

        fetch(
            `/api/pasien/${encodeURIComponent(pasienId)}/riwayat-kunjungan/${encodeURIComponent(trxId)}/resume-inap`,
            {
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            },
        )
            .then(async (res) => {
                if (!res.ok) throw new Error(`Gagal memuat resume inap (${res.status})`)
                return res.json()
            })
            .then((json) => setResume(json.data ?? null))
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Gagal memuat resume medis rawat inap.')
                }
            })
            .finally(() => setLoading(false))

        return () => controller.abort()
    }, [open, pasienId, trxId, resume])

    return (
        <div className="flex justify-end py-3" onClick={(e) => e.stopPropagation()}>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger
                    render={
                        <Button
                            className="border border-black/5 bg-white py-3.5 hover:bg-white"
                            variant="outline"
                            size="sm"
                            onClick={(e) => e.stopPropagation()}
                        />
                    }
                >
                    <FileText className="size-3.5 shrink-0" />
                    <span>Lihat Dokumen</span>
                </DialogTrigger>

                <DialogContent
                    onClick={(e) => e.stopPropagation()}
                    className="flex max-h-[88dvh] flex-col gap-2.5 overflow-hidden p-3.5 text-xs sm:max-w-5xl"
                >
                    {error ? (
                        <div className="py-12 text-center text-red-600">{error}</div>
                    ) : loading || !resume ? (
                        <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" />
                            <span>Memuat resume medis rawat inap...</span>
                        </div>
                    ) : (
                        <>
                            {/* HEADER */}
                            <DialogHeader className="shrink-0 space-y-0.5 border-b pb-2.5 pr-7 text-left">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <Badge className="rounded-md bg-emerald-700 px-2 py-0 text-[11px] font-medium text-white hover:bg-emerald-700">
                                        Rawat Inap
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className="rounded-md px-2 py-0 font-mono text-[11px] font-medium text-emerald-700"
                                    >
                                        {resume.opnameId}
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className="rounded-md border-emerald-200 px-2 py-0 text-[11px] font-medium text-emerald-700"
                                    >
                                        {resume.statusPulang}
                                    </Badge>
                                </div>
                                <DialogTitle className="pt-0.5 text-sm font-semibold tracking-tight text-foreground">
                                    Resume Medis Rawat Inap
                                </DialogTitle>
                                <DialogDescription className="text-[11px] text-muted-foreground">
                                    {resume.ruang} • DPJP: {resume.dpjp}
                                </DialogDescription>
                            </DialogHeader>

                            {/* BODY */}
                            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1 leading-snug">
                                {/* 1. INFORMASI RAWAT & RUANG */}
                                <div className="rounded-lg border bg-muted/30 p-2.5">
                                    <div className="mb-1.5 flex items-center gap-1.5">
                                        <BedDouble className="size-3.5 shrink-0 text-emerald-700" />
                                        <span className="font-semibold text-foreground">Informasi Rawat &amp; Ruang</span>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                        <div>
                                            <span className="text-[11px] text-muted-foreground">Masuk: </span>
                                            <span className="font-mono font-medium text-foreground tabular-nums">
                                                {resume.masuk}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground">Keluar: </span>
                                            <span className="font-mono font-medium text-foreground tabular-nums">
                                                {resume.keluar}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground">Ruang: </span>
                                            <span className="font-medium text-foreground">{resume.ruang}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* 2. RINGKASAN PERJALANAN PENYAKIT & PEMERIKSAAN FISIK */}
                                <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                            <FileText className="size-3.5 shrink-0 text-emerald-700" />
                                            <span className="font-semibold text-foreground">
                                                Ringkasan Perjalanan Penyakit &amp; Pemeriksaan Fisik
                                            </span>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
                                        >
                                            Klinis
                                        </Badge>
                                    </div>

                                    <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[1.4fr_1fr]">
                                        <div>
                                            <p className="text-[11px] font-semibold text-muted-foreground">
                                                Perjalanan Penyakit
                                            </p>
                                            <p className="mt-0.5 text-foreground">{resume.perjalananPenyakit}</p>
                                        </div>

                                        <div className="border-t pt-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-2.5">
                                            <p className="text-[11px] font-semibold text-muted-foreground">
                                                Pemeriksaan Fisik
                                            </p>
                                            <p className="mt-0.5 whitespace-pre-line text-foreground">
                                                {resume.pemeriksaanFisik}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. DIAGNOSA MASUK & DIAGNOSA AKHIR */}
                                <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                            <Stethoscope className="size-3.5 shrink-0 text-emerald-700" />
                                            <span className="font-semibold text-foreground">
                                                Diagnosa Masuk &amp; Diagnosa Akhir
                                            </span>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
                                        >
                                            ICD-10
                                        </Badge>
                                    </div>

                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        <div>
                                            <p className="text-[11px] font-semibold text-muted-foreground">
                                                Diagnosa Masuk
                                            </p>
                                            <p className="mt-0.5 font-medium text-foreground">{resume.diagnosaMasuk}</p>
                                        </div>

                                        <div className="border-t pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
                                            <p className="text-[11px] font-semibold text-muted-foreground">
                                                Diagnosa Akhir
                                            </p>
                                            {resume.diagnosaAkhir.length === 0 ? (
                                                <p className="mt-0.5 text-muted-foreground">Tidak ada diagnosa akhir</p>
                                            ) : (
                                                <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
                                                    {resume.diagnosaAkhir.map((d, idx) => (
                                                        <li key={idx}>
                                                            {d.kode} {d.nama} ({d.tipe})
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* 4. HASIL PENUNJANG, TINDAKAN & TERAPI PULANG */}
                                <div className="space-y-2 rounded-lg border bg-muted/30 p-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                            <ClipboardList className="size-3.5 shrink-0 text-emerald-700" />
                                            <span className="font-semibold text-foreground">
                                                Hasil Penunjang, Tindakan &amp; Terapi Pulang
                                            </span>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="rounded-md px-1.5 py-0 font-mono text-[10px] font-medium text-emerald-700"
                                        >
                                            Tatalaksana
                                        </Badge>
                                    </div>

                                    <div>
                                        <p className="text-[11px] font-semibold text-muted-foreground">
                                            Hasil Penunjang (Lab / Radiologi)
                                        </p>
                                        <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
                                            {resume.hasilPenunjang.length === 0 ? (
                                                <li>Tidak ada data penunjang</li>
                                            ) : (
                                                resume.hasilPenunjang.map((item, idx) => <li key={idx}>{item}</li>)
                                            )}
                                        </ul>
                                    </div>

                                    <Separator />

                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        <div>
                                            <p className="text-[11px] font-semibold text-muted-foreground">
                                                Tindakan &amp; Prosedur
                                            </p>
                                            <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground">
                                                {resume.tindakanDanProsedur.length === 0 ? (
                                                    <li>Tidak ada tindakan/prosedur</li>
                                                ) : (
                                                    resume.tindakanDanProsedur.map((item, idx) => (
                                                        <li key={idx}>{item}</li>
                                                    ))
                                                )}
                                            </ul>
                                        </div>

                                        <div className="border-t pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2.5">
                                            <p className="text-[11px] font-semibold text-muted-foreground">
                                                Terapi / Obat Pulang
                                            </p>
                                            <ul className="mt-0.5 list-disc space-y-0.5 pl-4 font-mono text-[11px] text-foreground">
                                                {resume.terapiPulang.length === 0 ? (
                                                    <li>Tidak ada terapi pulang</li>
                                                ) : (
                                                    resume.terapiPulang.map((item, idx) => <li key={idx}>{item}</li>)
                                                )}
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* 5. INSTRUKSI PULANG & CATATAN PENTING */}
                                <div className="space-y-1 rounded-lg border border-amber-200 bg-amber-50/50 p-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                            <AlertTriangle className="size-3.5 shrink-0 text-amber-700" />
                                            <span className="font-semibold text-amber-950">
                                                Instruksi Pulang &amp; Catatan Penting
                                            </span>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="rounded-md border-amber-300 px-1.5 py-0 font-mono text-[10px] font-medium text-amber-800"
                                        >
                                            Perhatian
                                        </Badge>
                                    </div>
                                    <p className="text-amber-950">{resume.catatanPenting}</p>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}