// import React, { useState, useMemo, useEffect } from "react";
// import { Input } from "~/components/ui/input";
// import { Textarea } from "~/components/ui/textarea";
// import { Label } from "~/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "~/components/ui/select";
// import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
// import { Checkbox } from "~/components/ui/checkbox";
// import { Button } from "~/components/ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
// } from "~/components/ui/dialog";
// import { ScrollArea } from "~/components/ui/scroll-area";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "~/components/ui/table";
// import { Badge } from "~/components/ui/badge";
// import {
//   Plus,
//   Trash2,
//   FileText,
//   Copy,
//   Check,
//   X,
//   Stethoscope,
//   ClipboardList,
//   AlertCircle,
//   Activity,
//   Pill,
//   Search,
//   Clock,
//   User,
//   LayoutGrid,
// } from "lucide-react";

// // --- TIPE DATA ---
// export interface PasienInfo {
//   noRm: string;
//   namaPasien: string;
//   statusKunjungan?: string | null;
//   tanggalInput: string;
//   jamInput: string;
// }

// interface MasalahMedisItem {
//   id: string;
//   namaMasalah: string;
//   sasaran: string;
// }

// interface DiagnosaItem {
//   id: string;
//   tipeKasus: "Baru" | "Lama";
//   jenis: "P" | "S" | "DD";
//   diagnosa: string;
// }

// interface ResepItem {
//   id: string;
//   nama: string;
//   jumlah: string;
//   aturan: string;
//   catatan: string;
//   isRacikan?: boolean;
// }

// interface TindakanItem {
//   id: string;
//   pelaksana: "Dokter" | "Perawat";
//   nama: string;
// }

// interface HistoriResepItem {
//   id: string;
//   tglPeriksa: string;
//   keterangan: string;
//   detailObat: ResepItem[];
// }

// interface PemeriksaanProps {
//   initialPasien?: PasienInfo;
//   onSaveSuccess?: (payload: unknown) => void;
//   onCloseForm?: () => void;
// }

// export default function PemeriksaanPage({
//   initialPasien,
//   onSaveSuccess,
//   onCloseForm,
// }: PemeriksaanProps) {
//   // 1. Data Pasien
//   const [pasien, setPasien] = useState<PasienInfo>(
//     initialPasien ?? {
//       noRm: "135157",
//       namaPasien: "CAESARI HIDAYATUN NURROHMAH, NN",
//       statusKunjungan: "KONSUL",
//       tanggalInput: "11/23/2026",
//       jamInput: "09:40:42",
//     }
//   );

//   // 2. Vital Sign
//   const [vitalSign, setVitalSign] = useState({
//     tensi: "149/50",
//     suhu: "38",
//     nadi: "",
//     resp: "",
//     ku: "-",
//     bb: "89",
//     tb: "117",
//     nyeri: "",
//     lk: "",
//     kesadaran: "",
//     saturasi: "",
//   });

//   const imt = useMemo(() => {
//     const bbNum = parseFloat(vitalSign.bb);
//     const tbMeter = parseFloat(vitalSign.tb) / 100;
//     if (!bbNum || !tbMeter || tbMeter <= 0) return "-";
//     const val = bbNum / (tbMeter * tbMeter);
//     let category = "Normal";
//     if (val < 18.5) category = "Underweight";
//     else if (val >= 23 && val < 25) category = "Overweight";
//     else if (val >= 25) category = "Obesitas";
//     return `${val.toFixed(1)} (${category})`;
//   }, [vitalSign.bb, vitalSign.tb]);

//   // 3. Anamnesa Subjektif & Obyektif
//   const [subjektif, setSubjektif] = useState({
//     riwayatSekarang: "trevsdjbfbvj jkdsbkdbj",
//     keluhanUtama: "SVVDFGVRG",
//     riwayatDahulu: "disangkal",
//     riwayatKeluarga: "disangkal",
//     alergi: "Disangkal",
//   });

//   const [obyektif, setObyektif] = useState({
//     kepala: "CA(-/-) SI(-/-)",
//     leher: "Lnn ttb. JVP tidak meningkat",
//     thorax: "Simetris (+), Jejas (-)",
//     cor: "s1s2 Reg, Bising (-)",
//     pulmo: "SDV (+/+) Rh(-/-) Whz(-/-)",
//     abdomen: "supel (+) BU (+) N, NT (-), Hepar dan splin tidak teraba,",
//     ekstremitas: "akral hangat (+) nadi kuat (+) CRT<2",
//     statusLokalis: "-",
//     pemeriksaanLain: "",
//     statusMental: "",
//   });

//   // 4. Permasalahan Medis & Sasaran
//   const [masalahInput, setMasalahInput] = useState("");
//   const [masalahList, setMasalahList] = useState<MasalahMedisItem[]>([
//     {
//       id: "m-1",
//       namaMasalah: "pusing",
//       sasaran: "Gejala dan keluhan pusing membaik. denging bagian telinga",
//     },
//   ]);
//   const [selectedMasalahId, setSelectedMasalahId] = useState<string>("m-1");

//   const activeMasalah = useMemo(
//     () => masalahList.find((m) => m.id === selectedMasalahId),
//     [masalahList, selectedMasalahId]
//   );

//   const handleAddMasalah = () => {
//     if (!masalahInput.trim()) return;
//     const newItem: MasalahMedisItem = {
//       id: `m-${Date.now()}`,
//       namaMasalah: masalahInput.trim(),
//       sasaran: "",
//     };
//     setMasalahList((prev) => [...prev, newItem]);
//     setSelectedMasalahId(newItem.id);
//     setMasalahInput("");
//   };

//   const handleUpdateSasaran = (val: string) => {
//     if (!selectedMasalahId) return;
//     setMasalahList((prev) =>
//       prev.map((m) => (m.id === selectedMasalahId ? { ...m, sasaran: val } : m))
//     );
//   };

//   // 5. Diagnosa Dokter & Prosedur ICD 9 CM
//   const [tipeKasus, setTipeKasus] = useState<"Baru" | "Lama">("Baru");
//   const [jenisDiagnosa, setJenisDiagnosa] = useState<"P" | "S" | "DD">("S");
//   const [diagnosaInput, setDiagnosaInput] = useState("");
//   const [diagnosaList, setDiagnosaList] = useState<DiagnosaItem[]>([
//     { id: "d-1", tipeKasus: "Baru", jenis: "P", diagnosa: "TEST" },
//     { id: "d-2", tipeKasus: "Baru", jenis: "S", diagnosa: "JJK" },
//   ]);

//   const handleAddDiagnosa = () => {
//     if (!diagnosaInput.trim()) return;
//     setDiagnosaList((prev) => [
//       ...prev,
//       {
//         id: `d-${Date.now()}`,
//         tipeKasus,
//         jenis: jenisDiagnosa,
//         diagnosa: diagnosaInput.trim(),
//       },
//     ]);
//     setDiagnosaInput("");
//   };

//   const [prosedurInput, setProsedurInput] = useState("");
//   const [prosedurList, setProsedurList] = useState<string[]>([]);

//   const handleAddProsedur = () => {
//     if (!prosedurInput.trim()) return;
//     setProsedurList((prev) => [...prev, prosedurInput.trim()]);
//     setProsedurInput("");
//   };

//   // 6. Tulis Resep & Tata Laksana
//   const [obatForm, setObatForm] = useState({
//     nama: "",
//     jumlah: "1",
//     aturan: "1x1",
//     catatan: "",
//   });

//   const [resepList, setResepList] = useState<ResepItem[]>([
//     {
//       id: "r-1",
//       nama: "ALKOHOL SWAB",
//       jumlah: "1",
//       aturan: "1x1",
//       catatan: "",
//     },
//     {
//       id: "r-2",
//       nama: "SPUIT 3 CC TERUMO",
//       jumlah: "1",
//       aturan: "1x1",
//       catatan: "",
//     },
//     {
//       id: "r-3",
//       nama: "LIDOCAIN INJ 20mg/ml",
//       jumlah: "1",
//       aturan: "1x1",
//       catatan: "",
//     },
//   ]);

//   const [tataLaksana, setTataLaksana] = useState({
//     preventif: "",
//     promotif: "",
//     rehabilitatif: "",
//     kuratif1: "Terapi kuratif non-obat...",
//     kuratif2: "",
//     penunjang: "Pemeriksaan Penunjang:",
//   });

//   // Sinkronisasi resep ke kuratif baris 2
//   useEffect(() => {
//     const ringkasanResep = resepList
//       .map(
//         (r) =>
//           `R/${r.nama}, Jumlah: ${r.jumlah} ${r.aturan},`
//       )
//       .join("\n");
//     setTataLaksana((prev) => ({ ...prev, kuratif2: ringkasanResep }));
//   }, [resepList]);

//   const handleAddObat = (isRacikan = false) => {
//     if (!obatForm.nama.trim()) return;
//     setResepList((prev) => [
//       ...prev,
//       {
//         id: `r-${Date.now()}`,
//         nama: isRacikan
//           ? `[RACIKAN] ${obatForm.nama.trim()}`
//           : obatForm.nama.trim(),
//         jumlah: obatForm.jumlah || "1",
//         aturan: obatForm.aturan || "1x1",
//         catatan: obatForm.catatan.trim(),
//         isRacikan,
//       },
//     ]);
//     setObatForm({ nama: "", jumlah: "1", aturan: "1x1", catatan: "" });
//   };

//   // 7. Billing Tindakan Dokter / Perawat
//   const [pelaksanaBilling, setPelaksanaBilling] = useState<"Dokter" | "Perawat">(
//     "Dokter"
//   );
//   const [tindakanInput, setTindakanInput] = useState("");
//   const [tindakanList, setTindakanList] = useState<TindakanItem[]>([]);

//   const handleAddTindakan = () => {
//     if (!tindakanInput.trim()) return;
//     setTindakanList((prev) => [
//       ...prev,
//       {
//         id: `t-${Date.now()}`,
//         pelaksana: pelaksanaBilling,
//         nama: tindakanInput.trim(),
//       },
//     ]);
//     setTindakanInput("");
//   };

//   // 8. Sidebar Kanan (Catatan Penting, Status, Histori Resep, Simpan)
//   const [catatanPenting, setCatatanPenting] = useState("");
//   const [statusPasien, setStatusPasien] = useState<"Akut" | "Kronis">("Akut");
//   const [sendToCppt, setSendToCppt] = useState(false);
//   const [catatPrmrj, setCatatPrmrj] = useState(false);

//   const [historiResep] = useState<HistoriResepItem[]>([
//     {
//       id: "h-1",
//       tglPeriksa: "23 Nov 2026",
//       keterangan: "dr. Airin Angelina, Sp. S - KUN...",
//       detailObat: [
//         {
//           id: "ho-1",
//           nama: "ALKOHOL SWAB",
//           jumlah: "1",
//           aturan: "1x1",
//           catatan: "",
//         },
//         {
//           id: "ho-2",
//           nama: "SPUIT 3 CC TERUMO",
//           jumlah: "1",
//           aturan: "1x1",
//           catatan: "",
//         },
//         {
//           id: "ho-3",
//           nama: "LIDOCAIN INJ 20mg/ml",
//           jumlah: "1",
//           aturan: "1x1",
//           catatan: "",
//         },
//       ],
//     },
//     {
//       id: "h-2",
//       tglPeriksa: "07 Apr 2026",
//       keterangan: "dr. Airin Angelina, Sp. S - TIDA...",
//       detailObat: [
//         {
//           id: "ho-4",
//           nama: "BETAHISTINE 6 MG",
//           jumlah: "15",
//           aturan: "3x1",
//           catatan: "",
//         },
//       ],
//     },
//     {
//       id: "h-3",
//       tglPeriksa: "05 Mar 2026",
//       keterangan: "dr. Airin Angelina, Sp. S - KLIN...",
//       detailObat: [
//         {
//           id: "ho-5",
//           nama: "FLUNARIZINE 5 MG",
//           jumlah: "10",
//           aturan: "1x1",
//           catatan: "",
//         },
//       ],
//     },
//   ]);

//   const [selectedHistoriId, setSelectedHistoriId] = useState<string>("h-1");
//   const activeHistori = useMemo(
//     () => historiResep.find((h) => h.id === selectedHistoriId),
//     [historiResep, selectedHistoriId]
//   );

//   const handleSalinHistoriKeResep = () => {
//     if (!activeHistori) return;
//     const copied = activeHistori.detailObat.map((item, idx) => ({
//       ...item,
//       id: `r-copy-${Date.now()}-${idx}`,
//     }));
//     setResepList((prev) => [...prev, ...copied]);
//   };

//   // Dialog Modals
//   const [activeDialog, setActiveDialog] = useState<
//     | null
//     | "pemeriksaanLain"
//     | "statusMental"
//     | "templateSasaran"
//     | "templateResep"
//     | "ketSakit"
//     | "ketSehat"
//     | "lihatKonsul"
//     | "konsulPasien"
//   >(null);

//   const handleSimpanRekamMedis = () => {
//     const payload = {
//       pasien,
//       vitalSign: { ...vitalSign, imt },
//       subjektif,
//       obyektif,
//       masalahList,
//       diagnosaList,
//       prosedurList,
//       resepList,
//       tataLaksana,
//       tindakanList,
//       catatanPenting,
//       statusPasien,
//       sendToCppt,
//       catatPrmrj,
//     };
//     if (onSaveSuccess) {
//       onSaveSuccess(payload);
//     } else {
//       alert(
//         `Rekam Medis pasien ${pasien.namaPasien} (No RM: ${pasien.noRm}) berhasil disimpan!`
//       );
//     }
//   };

//   const isAlergiWarning =
//     subjektif.alergi.trim() !== "" &&
//     subjektif.alergi.trim().toLowerCase() !== "disangkal" &&
//     subjektif.alergi.trim() !== "-";

//   return (
//     <div className="h-screen w-screen overflow-hidden flex flex-col p-2 gap-2 bg-[#f4f6fa] text-slate-800 text-xs select-none font-sans">
//       {/* ========================================================= */}
//       {/* A. BARIS ATAS (4 CARD UTAMA SEJAJAR)                       */}
//       {/* ========================================================= */}
//       <div className="h-[142px] shrink-0 grid grid-cols-12 gap-2">
//         {/* 1. KETERANGAN PASIEN (col-span-2) */}
//         <div className="col-span-2 flex flex-col h-full bg-[#131b2e] text-white rounded-lg p-2.5 shadow-xs border border-slate-800 justify-between">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-1.5 text-slate-300">
//               <User className="size-3 text-slate-400" />
//               <span className="text-[10px] font-bold tracking-wider">
//                 KETERANGAN PASIEN :
//               </span>
//             </div>
//             <span className="text-[9px] text-slate-400 font-mono">DB-EMR</span>
//           </div>

//           <div className="space-y-1">
//             <div className="flex items-center justify-between gap-1">
//               <span className="text-[10px] text-slate-400">No RM :</span>
//               <div className="flex-1 bg-[#222b42] text-amber-300 px-2 py-0.5 rounded text-[11px] font-mono font-bold text-center">
//                 # {pasien.noRm}
//               </div>
//               <button
//                 type="button"
//                 className="bg-[#e69500] hover:bg-[#d48800] text-white text-[9.5px] font-extrabold px-2 py-0.5 rounded shadow-xs uppercase tracking-wide shrink-0"
//               >
//                 KONSUL
//               </button>
//             </div>

//             <div className="flex items-center gap-1">
//               <span className="text-[10px] text-slate-400">Nama :</span>
//               <div className="flex-1 bg-[#222b42] text-white px-2 py-0.5 rounded text-[10.5px] font-bold truncate">
//                 {pasien.namaPasien}
//               </div>
//             </div>
//           </div>

//           <div className="flex items-center gap-1 pt-1 border-t border-slate-800/80 text-[10px]">
//             <span className="text-slate-400 shrink-0">Tanggal Input:</span>
//             <div className="flex-1 bg-[#222b42] text-slate-200 px-1.5 py-0.5 rounded text-center font-mono text-[9.5px]">
//               {pasien.tanggalInput}
//             </div>
//             <div className="flex items-center gap-0.5 bg-[#222b42] text-slate-200 px-1 py-0.5 rounded font-mono text-[9.5px] shrink-0">
//               <Clock className="size-2.5 text-slate-400" />
//               <span>{pasien.jamInput}</span>
//             </div>
//           </div>
//         </div>

//         {/* 2. VITAL SIGN (col-span-4) */}
//         <div className="col-span-4 flex flex-col h-full bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 justify-between">
//           <div className="flex items-center justify-between pb-1 border-b border-slate-100 shrink-0">
//             <div className="flex items-center gap-1.5 text-slate-800 font-bold text-[11px]">
//               <Activity className="size-3.5 text-blue-600" />
//               <span>Vital Sign</span>
//             </div>
//             <span className="text-rose-600 font-bold text-[10px] bg-rose-50 border border-rose-200 rounded px-1.5 py-0.2">
//               IMT: {imt}
//             </span>
//           </div>

//           {/* Grid 3 Kolom x 4 Baris */}
//           <div className="grid grid-cols-3 gap-x-2 gap-y-1 my-auto text-[10px]">
//             {/* Kolom 1 */}
//             <div className="space-y-1">
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-7">Tensi</span>
//                 <Input
//                   value={vitalSign.tensi}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, tensi: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 font-mono text-center w-14"
//                 />
//                 <span className="text-slate-400 text-[9px] w-8">mmHg</span>
//               </div>
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-7">Suhu</span>
//                 <Input
//                   value={vitalSign.suhu}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, suhu: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 font-mono text-center w-14"
//                 />
//                 <span className="text-slate-400 text-[9px] w-8">°C</span>
//               </div>
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-7">Nadi</span>
//                 <Input
//                   value={vitalSign.nadi}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, nadi: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 font-mono text-center w-14"
//                 />
//                 <span className="text-slate-400 text-[9px] w-8">x/mnt</span>
//               </div>
//             </div>

//             {/* Kolom 2 */}
//             <div className="space-y-1">
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-5">KU</span>
//                 <Input
//                   value={vitalSign.ku}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, ku: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 text-center w-14"
//                 />
//                 <span className="w-5" />
//               </div>
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-5">BB</span>
//                 <Input
//                   value={vitalSign.bb}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, bb: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 font-mono text-center w-14"
//                 />
//                 <span className="text-slate-400 text-[9px] w-5">KG</span>
//               </div>
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-5">TB</span>
//                 <Input
//                   value={vitalSign.tb}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, tb: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 font-mono text-center w-14"
//                 />
//                 <span className="text-slate-400 text-[9px] w-5">CM</span>
//               </div>
//             </div>

//             {/* Kolom 3 */}
//             <div className="space-y-1">
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-8">LK</span>
//                 <Input
//                   value={vitalSign.lk}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, lk: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 font-mono text-center w-14"
//                 />
//                 <span className="text-slate-400 text-[9px] w-6">CM</span>
//               </div>
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-8 truncate">Kes</span>
//                 <Input
//                   value={vitalSign.kesadaran}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, kesadaran: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 text-center w-14"
//                 />
//                 <span className="w-6" />
//               </div>
//               <div className="flex items-center justify-between">
//                 <span className="text-slate-500 w-8 truncate">SpO2</span>
//                 <Input
//                   value={vitalSign.saturasi}
//                   onChange={(e) =>
//                     setVitalSign({ ...vitalSign, saturasi: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1 font-mono text-center w-14"
//                 />
//                 <span className="text-slate-400 text-[9px] w-6">%</span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* 3. TULIS RESEP (col-span-4) */}
//         <div className="col-span-4 flex flex-col h-full bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 justify-between">
//           <div className="flex items-center justify-between pb-1 border-b border-slate-100 shrink-0">
//             <div className="flex items-center gap-1.5 text-slate-800 font-bold text-[11px]">
//               <Pill className="size-3.5 text-indigo-600" />
//               <span>Tulis Resep</span>
//             </div>
//             <div className="flex items-center gap-1">
//               <button
//                 type="button"
//                 onClick={() => setActiveDialog("templateResep")}
//                 className="text-[9.5px] font-medium text-slate-600 hover:text-indigo-600 border border-slate-200 px-1.5 py-0.5 rounded bg-slate-50 hover:bg-slate-100"
//               >
//                 ⚡ Template
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   const text = resepList
//                     .map((r) => `${r.nama} (${r.jumlah}) - ${r.aturan}`)
//                     .join("\n");
//                   navigator.clipboard?.writeText(text);
//                 }}
//                 className="text-[9.5px] font-medium text-slate-600 hover:text-indigo-600 border border-slate-200 px-1.5 py-0.5 rounded bg-slate-50 hover:bg-slate-100"
//               >
//                 ⎘ Copy Resep
//               </button>
//               <button
//                 type="button"
//                 onClick={() => alert("Resep dijadikan template")}
//                 className="text-[9.5px] font-medium text-slate-600 hover:text-emerald-600 border border-slate-200 px-1.5 py-0.5 rounded bg-slate-50 hover:bg-slate-100"
//               >
//                 ⊞ Jadikan Template
//               </button>
//             </div>
//           </div>

//           <div className="grid grid-cols-[44%_56%] gap-2 flex-1 min-h-0 pt-1">
//             {/* Kiri: Form Input Resep */}
//             <div className="flex flex-col justify-between gap-1 pr-1 border-r border-slate-100">
//               <div className="space-y-0.5">
//                 <span className="text-[9.5px] text-slate-500 font-medium">
//                   Nama Obat & Dosis
//                 </span>
//                 <Input
//                   placeholder="Ketik nama obat..."
//                   value={obatForm.nama}
//                   onChange={(e) =>
//                     setObatForm({ ...obatForm, nama: e.target.value })
//                   }
//                   onKeyDown={(e) => e.key === "Enter" && handleAddObat(false)}
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>

//               <div className="grid grid-cols-[50px_1fr] items-center gap-1">
//                 <div className="space-y-0.5">
//                   <span className="text-[9.5px] text-slate-500 font-medium">Jumlah</span>
//                   <Input
//                     type="number"
//                     value={obatForm.jumlah}
//                     onChange={(e) =>
//                       setObatForm({ ...obatForm, jumlah: e.target.value })
//                     }
//                     className="h-5 text-[10px] px-1 font-mono text-center"
//                   />
//                 </div>
//                 <div className="space-y-0.5">
//                   <span className="text-[9.5px] text-slate-500 font-medium">Aturan</span>
//                   <Select
//                     value={obatForm.aturan}
//                     onValueChange={(v) =>
//                       setObatForm({ ...obatForm, aturan: v ?? "1x1" })
//                     }
//                   >
//                     <SelectTrigger className="h-5 text-[9.5px] px-1.5 w-full">
//                       <SelectValue placeholder="1x1" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="1x1">1x1</SelectItem>
//                       <SelectItem value="2x1">2x1</SelectItem>
//                       <SelectItem value="3x1">3x1</SelectItem>
//                       <SelectItem value="prn">prn</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>

//               <div className="space-y-0.5">
//                 <div className="flex items-center justify-between">
//                   <span className="text-[9.5px] text-slate-500 font-medium">Catatan *</span>
//                   <div className="flex items-center gap-1">
//                     <button
//                       type="button"
//                       onClick={() => handleAddObat(false)}
//                       className="bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs"
//                     >
//                       + Obat
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => handleAddObat(true)}
//                       className="border border-slate-200 hover:bg-slate-100 text-slate-700 text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs"
//                     >
//                       + Racikan
//                     </button>
//                   </div>
//                 </div>
//                 <Input
//                   placeholder="Catatan pemakaian..."
//                   value={obatForm.catatan}
//                   onChange={(e) =>
//                     setObatForm({ ...obatForm, catatan: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>
//             </div>

//             {/* Kanan: Tabel Resep Aktif */}
//             <ScrollArea className="h-full border border-slate-100 rounded bg-slate-50/40">
//               <Table>
//                 <TableHeader className="bg-slate-100/80 sticky top-0 border-b border-slate-200">
//                   <TableRow className="h-4 border-none text-[9px] text-slate-600 font-bold">
//                     <TableHead className="h-4 px-1 text-slate-700">NAMA</TableHead>
//                     <TableHead className="h-4 w-8 px-0.5 text-center text-slate-700">
//                       JUMLAH
//                     </TableHead>
//                     <TableHead className="h-4 w-9 px-0.5 text-center text-slate-700">
//                       ATURAN
//                     </TableHead>
//                     <TableHead className="h-4 w-8 px-0.5 text-center text-slate-700">
//                       CATATAN
//                     </TableHead>
//                     <TableHead className="h-4 w-4 px-0.5"></TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {resepList.map((item) => (
//                     <TableRow key={item.id} className="h-5 hover:bg-white border-b border-slate-100 text-[9.5px]">
//                       <TableCell className="py-0.5 px-1 font-semibold text-slate-800">
//                         <div className="truncate max-w-[95px]">{item.nama}</div>
//                       </TableCell>
//                       <TableCell className="py-0.5 px-0.5 text-center font-mono">
//                         {item.jumlah}
//                       </TableCell>
//                       <TableCell className="py-0.5 px-0.5 text-center">
//                         <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[9px] px-1 rounded-sm">
//                           {item.aturan}
//                         </span>
//                       </TableCell>
//                       <TableCell className="py-0.5 px-0.5 text-center text-slate-400">
//                         {item.catatan || "-"}
//                       </TableCell>
//                       <TableCell className="py-0.5 px-0.5 text-center">
//                         <button
//                           type="button"
//                           onClick={() =>
//                             setResepList((prev) =>
//                               prev.filter((r) => r.id !== item.id)
//                             )
//                           }
//                           className="text-slate-400 hover:text-red-600"
//                         >
//                           <Trash2 className="h-2.5 w-2.5" />
//                         </button>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </ScrollArea>
//           </div>
//         </div>

//         {/* 4. CATATAN PENTING (col-span-2) */}
//         <div className="col-span-2 flex flex-col h-full bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 justify-between">
//           <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 shrink-0 text-red-600 font-bold text-[11px]">
//             <AlertCircle className="size-3.5 text-red-500" />
//             <span>Catatan Penting</span>
//           </div>
//           <Textarea
//             value={catatanPenting}
//             onChange={(e) => setCatatanPenting(e.target.value)}
//             placeholder="Tulis perhatian khusus / peringatan klinis pasien..."
//             className="flex-1 h-full min-h-0 resize-none text-[10px] leading-tight p-1.5 border-none focus-visible:ring-0 text-slate-800 bg-transparent placeholder:text-slate-400"
//           />
//         </div>
//       </div>

//       {/* ========================================================= */}
//       {/* B. AREA UTAMA BAWAH (4 KOLOM PRESISI DARI GAMBAR)          */}
//       {/* ========================================================= */}
//       <div className="flex-1 min-h-0 grid grid-cols-[23.5%_26.5%_31%_19%] gap-2">
//         {/* ========================================================= */}
//         {/* KOLOM 1: ANAMNESA (SUBJEKTIF & OBYEKTIF)                  */}
//         {/* ========================================================= */}
//         <div className="flex flex-col h-full min-h-0 bg-white rounded-lg border border-slate-200/90 shadow-xs p-2.5 justify-between">
//           <div className="flex items-center justify-between pb-1 border-b border-slate-100 shrink-0">
//             <div className="flex items-center gap-1.5 text-slate-800 font-bold text-[11px]">
//               <Stethoscope className="size-3.5 text-indigo-600" />
//               <span>Anamnesa</span>
//             </div>
//             <span className="text-[9px] font-semibold text-slate-400 border border-slate-200 px-1 py-0.2 rounded">
//               S & O
//             </span>
//           </div>

//           {/* SUBJEKTIF */}
//           <div className="space-y-1 shrink-0 pt-0.5">
//             <div className="text-[9.5px] font-bold text-indigo-600 tracking-wider">
//               SUBJEKTIF
//             </div>

//             <div className="space-y-1">
//               <div className="grid grid-cols-[86px_1fr] items-start gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium leading-tight pt-0.5">
//                   Riwayat Penyakit Sekarang
//                 </span>
//                 <Textarea
//                   rows={2}
//                   value={subjektif.riwayatSekarang}
//                   onChange={(e) =>
//                     setSubjektif({
//                       ...subjektif,
//                       riwayatSekarang: e.target.value,
//                     })
//                   }
//                   className="h-[28px] resize-none text-[10px] leading-tight p-1"
//                 />
//               </div>

//               <div className="grid grid-cols-[86px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium leading-tight">
//                   Keluhan Utama
//                 </span>
//                 <Input
//                   value={subjektif.keluhanUtama}
//                   onChange={(e) =>
//                     setSubjektif({ ...subjektif, keluhanUtama: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>

//               <div className="grid grid-cols-[86px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium leading-tight">
//                   Riwayat Penyakit Dahulu
//                 </span>
//                 <Input
//                   value={subjektif.riwayatDahulu}
//                   onChange={(e) =>
//                     setSubjektif({ ...subjektif, riwayatDahulu: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>

//               <div className="grid grid-cols-[86px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium leading-tight">
//                   Riwayat Penyakit Keluarga
//                 </span>
//                 <Input
//                   value={subjektif.riwayatKeluarga}
//                   onChange={(e) =>
//                     setSubjektif({
//                       ...subjektif,
//                       riwayatKeluarga: e.target.value,
//                     })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>

//               <div className="grid grid-cols-[86px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium leading-tight">
//                   Alergi & Info Lain
//                 </span>
//                 <Input
//                   value={subjektif.alergi}
//                   onChange={(e) =>
//                     setSubjektif({ ...subjektif, alergi: e.target.value })
//                   }
//                   className={`h-5 text-[10px] px-1.5 ${
//                     isAlergiWarning
//                       ? "border-red-400 bg-red-50 text-red-900 font-semibold"
//                       : ""
//                   }`}
//                 />
//               </div>
//             </div>
//           </div>

//           <div className="border-t border-slate-100 my-1" />

//           {/* OBYEKTIF : PEMERIKSAAN FISIK */}
//           <div className="flex-1 min-h-0 flex flex-col justify-between">
//             <div className="text-[9.5px] font-bold text-indigo-600 tracking-wider">
//               OBYEKTIF : PEMERIKSAAN FISIK
//             </div>

//             <div className="space-y-0.5 my-auto">
//               {[
//                 { label: "Kepala", key: "kepala" as const },
//                 { label: "Leher", key: "leher" as const },
//                 { label: "Thorax", key: "thorax" as const },
//                 { label: "Cor", key: "cor" as const },
//                 { label: "Pulmo", key: "pulmo" as const },
//               ].map((f) => (
//                 <div
//                   key={f.key}
//                   className="grid grid-cols-[86px_1fr] items-center gap-1"
//                 >
//                   <span className="text-[9.5px] text-slate-600 font-medium">
//                     {f.label}
//                   </span>
//                   <Input
//                     value={obyektif[f.key]}
//                     onChange={(e) =>
//                       setObyektif({ ...obyektif, [f.key]: e.target.value })
//                     }
//                     className="h-5 text-[10px] px-1.5"
//                   />
//                 </div>
//               ))}

//               <div className="grid grid-cols-[86px_1fr] items-start gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium pt-0.5">
//                   Abdomen
//                 </span>
//                 <Textarea
//                   rows={2}
//                   value={obyektif.abdomen}
//                   onChange={(e) =>
//                     setObyektif({ ...obyektif, abdomen: e.target.value })
//                   }
//                   className="h-[28px] resize-none text-[9.5px] leading-tight p-1"
//                 />
//               </div>

//               <div className="grid grid-cols-[86px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium">
//                   Ekstremitas
//                 </span>
//                 <Input
//                   value={obyektif.ekstremitas}
//                   onChange={(e) =>
//                     setObyektif({ ...obyektif, ekstremitas: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>

//               <div className="grid grid-cols-[86px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium">
//                   Status Lokalis
//                 </span>
//                 <Input
//                   value={obyektif.statusLokalis}
//                   onChange={(e) =>
//                     setObyektif({ ...obyektif, statusLokalis: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>
//             </div>

//             {/* 2 Tombol Bawah */}
//             <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-100">
//               <button
//                 type="button"
//                 onClick={() => setActiveDialog("pemeriksaanLain")}
//                 className="h-5 text-[9.5px] font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded flex items-center justify-center gap-1 shadow-xs"
//               >
//                 <Search className="size-2.5 text-slate-400" />
//                 <span>Pemeriksaan Lain</span>
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setActiveDialog("statusMental")}
//                 className="h-5 text-[9.5px] font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded flex items-center justify-center gap-1 shadow-xs"
//               >
//                 <FileText className="size-2.5 text-slate-400" />
//                 <span>Isi Status Mental</span>
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* ========================================================= */}
//         {/* KOLOM 2: MASALAH MEDIS, SASARAN, DIAGNOSA, PROSEDUR       */}
//         {/* ========================================================= */}
//         <div className="flex flex-col gap-2 h-full min-h-0">
//           {/* Card 1: Permasalahan Medis / Indikasi Rawat Inap */}
//           <div className="flex-[1.1] min-h-0 flex flex-col bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 justify-between">
//             <div className="text-[11px] font-bold text-slate-800 pb-1 border-b border-slate-100">
//               Permasalahan Medis / Indikasi Rawat Inap
//             </div>
//             <div className="flex gap-1 my-1">
//               <Input
//                 placeholder="Tambah permasalahan medis..."
//                 value={masalahInput}
//                 onChange={(e) => setMasalahInput(e.target.value)}
//                 onKeyDown={(e) => e.key === "Enter" && handleAddMasalah()}
//                 className="h-5 text-[10px] px-1.5"
//               />
//               <button
//                 type="button"
//                 onClick={handleAddMasalah}
//                 className="bg-indigo-600 hover:bg-indigo-700 text-white text-[9.5px] font-bold px-2 py-0.5 rounded shadow-xs shrink-0"
//               >
//                 + Tambah
//               </button>
//             </div>
//             <ScrollArea className="flex-1 min-h-0 border border-slate-100 rounded bg-slate-50/40">
//               <Table>
//                 <TableHeader className="bg-slate-100/70 sticky top-0 border-b border-slate-200">
//                   <TableRow className="h-4 border-none text-[9px] text-slate-600 font-bold">
//                     <TableHead className="h-4 px-1.5 text-slate-700">NAMA MASALAH</TableHead>
//                     <TableHead className="h-4 px-1.5 text-slate-700">SASARAN</TableHead>
//                     <TableHead className="h-4 w-4 px-0.5"></TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {masalahList.map((m) => (
//                     <TableRow
//                       key={m.id}
//                       onClick={() => setSelectedMasalahId(m.id)}
//                       className={`cursor-pointer h-5 text-[9.5px] ${
//                         selectedMasalahId === m.id
//                           ? "bg-indigo-600 text-white font-medium"
//                           : "hover:bg-slate-100"
//                       }`}
//                     >
//                       <TableCell className="py-0.5 px-1.5">{m.namaMasalah}</TableCell>
//                       <TableCell className="py-0.5 px-1.5 truncate max-w-[120px]">
//                         {m.sasaran || "-"}
//                       </TableCell>
//                       <TableCell className="py-0.5 px-0.5 text-center">
//                         <button
//                           type="button"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             setMasalahList((prev) =>
//                               prev.filter((item) => item.id !== m.id)
//                             );
//                           }}
//                           className="opacity-80 hover:opacity-100"
//                         >
//                           <X className="h-2.5 w-2.5" />
//                         </button>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </ScrollArea>
//           </div>

//           {/* Card 2: Sasaran */}
//           <div className="shrink-0 flex flex-col bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 gap-1">
//             <div className="flex items-center justify-between pb-0.5 border-b border-slate-100">
//               <span className="text-[11px] font-bold text-slate-800">Sasaran</span>
//               <button
//                 type="button"
//                 onClick={() => setActiveDialog("templateSasaran")}
//                 className="text-[9px] font-medium text-slate-600 hover:text-indigo-600 border border-slate-200 px-1.5 py-0.2 rounded bg-slate-50"
//               >
//                 ⚡ Template
//               </button>
//             </div>
//             <Textarea
//               rows={2}
//               value={activeMasalah?.sasaran ?? ""}
//               onChange={(e) => handleUpdateSasaran(e.target.value)}
//               placeholder="Gejala dan keluhan membaik..."
//               className="h-10 min-h-[38px] resize-none text-[10px] leading-tight p-1.5"
//             />
//           </div>

//           {/* Card 3: Isi Diagnosa Dokter */}
//           <div className="flex-[1.2] min-h-0 flex flex-col bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 justify-between">
//             <div className="flex items-center justify-between pb-1 border-b border-slate-100 shrink-0">
//               <span className="text-[11px] font-bold text-slate-800">
//                 Isi Diagnosa Dokter
//               </span>
//               <div className="flex items-center gap-1">
//                 <button
//                   type="button"
//                   onClick={() => setTipeKasus("Baru")}
//                   className={`text-[9px] font-bold px-2 py-0.5 rounded ${
//                     tipeKasus === "Baru"
//                       ? "bg-[#e69500] text-white"
//                       : "border border-slate-200 text-slate-600 bg-white"
//                   }`}
//                 >
//                   Kasus Baru
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setTipeKasus("Lama")}
//                   className={`text-[9px] font-bold px-2 py-0.5 rounded ${
//                     tipeKasus === "Lama"
//                       ? "bg-[#e69500] text-white"
//                       : "border border-slate-200 text-slate-600 bg-white"
//                   }`}
//                 >
//                   Kasus Lama
//                 </button>
//               </div>
//             </div>

//             <div className="flex gap-1 my-1">
//               <Input
//                 placeholder="Cari kode ICD-10 / Diagnosa..."
//                 value={diagnosaInput}
//                 onChange={(e) => setDiagnosaInput(e.target.value)}
//                 onKeyDown={(e) => e.key === "Enter" && handleAddDiagnosa()}
//                 className="h-5 text-[10px] px-1.5"
//               />
//               <button
//                 type="button"
//                 onClick={handleAddDiagnosa}
//                 className="bg-indigo-600 hover:bg-indigo-700 text-white text-[9.5px] font-bold px-2 py-0.5 rounded shadow-xs shrink-0"
//               >
//                 + Tambah
//               </button>
//             </div>

//             <div className="flex items-center gap-3 text-[9.5px] pb-1">
//               <label className="flex items-center gap-1 cursor-pointer">
//                 <input
//                   type="radio"
//                   name="jenisDiag"
//                   checked={jenisDiagnosa === "P"}
//                   onChange={() => setJenisDiagnosa("P")}
//                   className="size-3 text-indigo-600"
//                 />
//                 <span className="text-slate-700">Primary</span>
//               </label>
//               <label className="flex items-center gap-1 cursor-pointer">
//                 <input
//                   type="radio"
//                   name="jenisDiag"
//                   checked={jenisDiagnosa === "S"}
//                   onChange={() => setJenisDiagnosa("S")}
//                   className="size-3 text-indigo-600"
//                 />
//                 <span className="text-slate-700 font-semibold">Secondary</span>
//               </label>
//               <label className="flex items-center gap-1 cursor-pointer">
//                 <input
//                   type="radio"
//                   name="jenisDiag"
//                   checked={jenisDiagnosa === "DD"}
//                   onChange={() => setJenisDiagnosa("DD")}
//                   className="size-3 text-indigo-600"
//                 />
//                 <span className="text-slate-700">DD</span>
//               </label>
//             </div>

//             <ScrollArea className="flex-1 min-h-0 border border-slate-100 rounded bg-slate-50/40">
//               <Table>
//                 <TableHeader className="bg-slate-100/70 sticky top-0 border-b border-slate-200">
//                   <TableRow className="h-4 border-none text-[9px] text-slate-600 font-bold">
//                     <TableHead className="h-4 w-7 px-1 text-center text-slate-700">PS</TableHead>
//                     <TableHead className="h-4 px-1 text-slate-700">DIAGNOSA</TableHead>
//                     <TableHead className="h-4 w-4 px-0.5"></TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {diagnosaList.map((d) => (
//                     <TableRow
//                       key={d.id}
//                       className={`h-5 text-[9.5px] border-b border-slate-100 ${
//                         d.jenis === "P"
//                           ? "bg-sky-600 text-white font-medium"
//                           : "hover:bg-white text-slate-800"
//                       }`}
//                     >
//                       <TableCell className="py-0.5 px-0.5 text-center font-bold">
//                         {d.jenis}
//                       </TableCell>
//                       <TableCell className="py-0.5 px-1">{d.diagnosa}</TableCell>
//                       <TableCell className="py-0.5 px-0.5 text-center">
//                         <button
//                           type="button"
//                           onClick={() =>
//                             setDiagnosaList((prev) =>
//                               prev.filter((item) => item.id !== d.id)
//                             )
//                           }
//                           className="opacity-75 hover:opacity-100"
//                         >
//                           <X className="h-2.5 w-2.5" />
//                         </button>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </ScrollArea>
//           </div>

//           {/* Card 4: Isi Prosedur (ICD 9 CM) */}
//           <div className="shrink-0 flex flex-col bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 gap-1">
//             <span className="text-[11px] font-bold text-slate-800">
//               Isi Prosedur (ICD 9 CM)
//             </span>
//             <div className="flex gap-1">
//               <Input
//                 placeholder="Kode ICD 9 CM / Nama prosedur..."
//                 value={prosedurInput}
//                 onChange={(e) => setProsedurInput(e.target.value)}
//                 onKeyDown={(e) => e.key === "Enter" && handleAddProsedur()}
//                 className="h-5 text-[10px] px-1.5"
//               />
//               <button
//                 type="button"
//                 onClick={handleAddProsedur}
//                 className="border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[9.5px] font-bold px-2 py-0.5 rounded shadow-xs shrink-0"
//               >
//                 + Tambah
//               </button>
//             </div>
//             <div className="text-[9px] text-slate-400 italic px-0.5">
//               {prosedurList.length === 0
//                 ? "Belum ada prosedur ditambahkan"
//                 : prosedurList.join(", ")}
//             </div>
//           </div>
//         </div>

//         {/* ========================================================= */}
//         {/* KOLOM 3: TATA LAKSANA & BILLING TINDAKAN                  */}
//         {/* ========================================================= */}
//         <div className="flex flex-col gap-2 h-full min-h-0">
//           {/* Card 1: Tata Laksana */}
//           <div className="flex-[1.4] min-h-0 flex flex-col bg-white rounded-lg border border-slate-200/90 shadow-xs p-2.5 justify-between">
//             <div className="flex items-center justify-between pb-1 border-b border-slate-100 shrink-0">
//               <div className="flex items-center gap-1.5 text-slate-800 font-bold text-[11px]">
//                 <ClipboardList className="size-3.5 text-emerald-600" />
//                 <span>Tata Laksana</span>
//               </div>
//               <span className="text-[9px] text-slate-400 italic">
//                 Kuratif tersinkron resep
//               </span>
//             </div>

//             <div className="space-y-1.5 my-auto">
//               <div className="grid grid-cols-[72px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium">Preventif</span>
//                 <Input
//                   value={tataLaksana.preventif}
//                   onChange={(e) =>
//                     setTataLaksana({ ...tataLaksana, preventif: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>

//               <div className="grid grid-cols-[72px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium">Promotif</span>
//                 <Input
//                   value={tataLaksana.promotif}
//                   onChange={(e) =>
//                     setTataLaksana({ ...tataLaksana, promotif: e.target.value })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>

//               <div className="grid grid-cols-[72px_1fr] items-center gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium">Rehabilitatif</span>
//                 <Input
//                   value={tataLaksana.rehabilitatif}
//                   onChange={(e) =>
//                     setTataLaksana({
//                       ...tataLaksana,
//                       rehabilitatif: e.target.value,
//                     })
//                   }
//                   className="h-5 text-[10px] px-1.5"
//                 />
//               </div>

//               <div className="grid grid-cols-[72px_1fr] items-start gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium pt-0.5">Kuratif</span>
//                 <div className="space-y-1">
//                   <Input
//                     placeholder="Terapi kuratif non-obat..."
//                     value={tataLaksana.kuratif1}
//                     onChange={(e) =>
//                       setTataLaksana({ ...tataLaksana, kuratif1: e.target.value })
//                     }
//                     className="h-5 text-[10px] px-1.5"
//                   />
//                   <Textarea
//                     rows={3}
//                     value={tataLaksana.kuratif2}
//                     onChange={(e) =>
//                       setTataLaksana({ ...tataLaksana, kuratif2: e.target.value })
//                     }
//                     className="h-[46px] resize-none text-[9px] leading-tight p-1.5 font-mono bg-slate-50 border border-slate-200"
//                   />
//                 </div>
//               </div>

//               <div className="grid grid-cols-[72px_1fr] items-start gap-1">
//                 <span className="text-[9.5px] text-slate-600 font-medium pt-0.5">Penunjang</span>
//                 <Textarea
//                   rows={1}
//                   value={tataLaksana.penunjang}
//                   onChange={(e) =>
//                     setTataLaksana({ ...tataLaksana, penunjang: e.target.value })
//                   }
//                   className="h-6 resize-none text-[10px] leading-tight p-1 border border-slate-200"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Card 2: Isi Tindakan Dokter (Billing) */}
//           <div className="flex-1 min-h-0 flex flex-col bg-white rounded-lg border border-slate-200/90 shadow-xs p-2.5 justify-between">
//             <div className="flex items-center justify-between pb-1 border-b border-slate-100 shrink-0">
//               <span className="text-[11px] font-bold text-slate-800">
//                 Isi Tindakan Dokter (Billing)
//               </span>
//               <div className="flex items-center gap-1">
//                 <button
//                   type="button"
//                   onClick={() => setPelaksanaBilling("Dokter")}
//                   className={`text-[9px] font-bold px-2 py-0.5 rounded ${
//                     pelaksanaBilling === "Dokter"
//                       ? "bg-emerald-600 text-white"
//                       : "border border-slate-200 text-slate-600 bg-white"
//                   }`}
//                 >
//                   Dokter
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setPelaksanaBilling("Perawat")}
//                   className={`text-[9px] font-bold px-2 py-0.5 rounded ${
//                     pelaksanaBilling === "Perawat"
//                       ? "bg-emerald-600 text-white"
//                       : "border border-slate-200 text-slate-600 bg-white"
//                   }`}
//                 >
//                   Perawat
//                 </button>
//               </div>
//             </div>

//             <div className="flex gap-1 my-1">
//               <Input
//                 placeholder="Tambah tindakan dokter..."
//                 value={tindakanInput}
//                 onChange={(e) => setTindakanInput(e.target.value)}
//                 onKeyDown={(e) => e.key === "Enter" && handleAddTindakan()}
//                 className="h-5 text-[10px] px-1.5"
//               />
//               <button
//                 type="button"
//                 onClick={handleAddTindakan}
//                 className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9.5px] font-bold px-2 py-0.5 rounded shadow-xs shrink-0"
//               >
//                 + Tambah
//               </button>
//             </div>

//             <ScrollArea className="flex-1 min-h-0 border border-slate-100 rounded bg-slate-50/40 p-1">
//               {tindakanList.length === 0 ? (
//                 <div className="text-[9.5px] text-slate-400 italic px-1">
//                   Belum ada billing tindakan
//                 </div>
//               ) : (
//                 <div className="space-y-0.5">
//                   {tindakanList.map((t) => (
//                     <div
//                       key={t.id}
//                       className="flex items-center justify-between text-[9.5px] bg-white px-1.5 py-0.5 rounded border border-slate-200"
//                     >
//                       <span>
//                         <span className="font-semibold text-emerald-700 mr-1">
//                           [{t.pelaksana}]
//                         </span>
//                         {t.nama}
//                       </span>
//                       <X
//                         className="size-2.5 cursor-pointer text-slate-400 hover:text-red-600"
//                         onClick={() =>
//                           setTindakanList((prev) =>
//                             prev.filter((item) => item.id !== t.id)
//                           )
//                         }
//                       />
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </ScrollArea>
//           </div>
//         </div>

//         {/* ========================================================= */}
//         {/* KOLOM 4: STATUS PASIEN, MENU, HISTORI RESEP, SIMPAN       */}
//         {/* ========================================================= */}
//         <div className="flex flex-col gap-2 h-full min-h-0">
//           {/* Card 1: Status Pasien */}
//           <div className="shrink-0 bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 space-y-1">
//             <span className="text-[10px] font-bold text-slate-700">Status Pasien</span>
//             <div className="grid grid-cols-2 gap-1 bg-slate-100 p-0.5 rounded-md">
//               <button
//                 type="button"
//                 onClick={() => setStatusPasien("Akut")}
//                 className={`h-5 text-[10px] font-bold rounded ${
//                   statusPasien === "Akut"
//                     ? "bg-[#e69500] text-white shadow-xs"
//                     : "text-slate-600 hover:text-slate-900"
//                 }`}
//               >
//                 Akut
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setStatusPasien("Kronis")}
//                 className={`h-5 text-[10px] font-bold rounded ${
//                   statusPasien === "Kronis"
//                     ? "bg-[#e69500] text-white shadow-xs"
//                     : "text-slate-600 hover:text-slate-900"
//                 }`}
//               >
//                 Kronis
//               </button>
//             </div>
//           </div>

//           {/* Card 2: Tabs Penunjang & Menu Lain */}
//           <Tabs
//             defaultValue="menu-lain"
//             className="shrink-0 bg-white border border-slate-200/90 rounded-lg shadow-xs overflow-hidden"
//           >
//             <TabsList className="grid grid-cols-2 h-6 rounded-none bg-slate-100 p-0.5 border-b border-slate-200">
//               <TabsTrigger
//                 value="penunjang"
//                 className="h-5 text-[9.5px] font-bold rounded data-[state=active]:bg-white"
//               >
//                 PENUNJANG
//               </TabsTrigger>
//               <TabsTrigger
//                 value="menu-lain"
//                 className="h-5 text-[9.5px] font-bold rounded data-[state=active]:bg-white"
//               >
//                 MENU LAIN
//               </TabsTrigger>
//             </TabsList>

//             <TabsContent value="penunjang" className="p-1.5 m-0 space-y-1">
//               <button
//                 type="button"
//                 className="h-5 text-[9.5px] w-full border border-slate-200 bg-slate-50 hover:bg-slate-100 rounded text-slate-700 font-medium"
//               >
//                 Order Laboratorium
//               </button>
//               <button
//                 type="button"
//                 className="h-5 text-[9.5px] w-full border border-slate-200 bg-slate-50 hover:bg-slate-100 rounded text-slate-700 font-medium"
//               >
//                 Order Radiologi
//               </button>
//             </TabsContent>

//             <TabsContent value="menu-lain" className="p-1.5 m-0 space-y-1.5">
//               {/* Buat Surat Keterangan */}
//               <div className="border border-emerald-200 rounded p-1 bg-emerald-50/30">
//                 <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-800 mb-1">
//                   <FileText className="size-2.5 text-emerald-600" />
//                   <span>Buat Surat Keterangan</span>
//                 </div>
//                 <div className="grid grid-cols-2 gap-1">
//                   <button
//                     type="button"
//                     onClick={() => setActiveDialog("ketSakit")}
//                     className="h-5 text-[9px] font-semibold border border-emerald-300 bg-white hover:bg-emerald-50 rounded text-emerald-800"
//                   >
//                     Ket Sakit
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => setActiveDialog("ketSehat")}
//                     className="h-5 text-[9px] font-semibold border border-emerald-300 bg-white hover:bg-emerald-50 rounded text-emerald-800"
//                   >
//                     Ket Sehat
//                   </button>
//                 </div>
//               </div>

//               {/* Konsultasi */}
//               <div className="border border-blue-200 rounded p-1 bg-blue-50/30">
//                 <div className="flex items-center gap-1 text-[9px] font-bold text-blue-800 mb-1">
//                   <User className="size-2.5 text-blue-600" />
//                   <span>Konsultasi</span>
//                 </div>
//                 <div className="grid grid-cols-2 gap-1">
//                   <button
//                     type="button"
//                     onClick={() => setActiveDialog("lihatKonsul")}
//                     className="h-5 text-[9px] font-semibold border border-blue-300 bg-white hover:bg-blue-50 rounded text-blue-800"
//                   >
//                     Lihat Konsul
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => setActiveDialog("konsulPasien")}
//                     className="h-5 text-[9px] font-semibold border border-blue-300 bg-white hover:bg-blue-50 rounded text-blue-800"
//                   >
//                     Konsul Pasien
//                   </button>
//                 </div>
//               </div>
//             </TabsContent>
//           </Tabs>

//           {/* Card 3: Histori Resep */}
//           <div className="flex-1 min-h-0 flex flex-col bg-white rounded-lg border border-slate-200/90 shadow-xs p-2 gap-1">
//             <div className="flex items-center justify-between pb-0.5 border-b border-slate-100 shrink-0">
//               <span className="text-[10px] font-bold text-slate-800">
//                 Histori Resep
//               </span>
//               <button
//                 type="button"
//                 onClick={handleSalinHistoriKeResep}
//                 className="text-[9px] text-blue-600 hover:text-blue-700 font-semibold"
//               >
//                 + Salin Resep
//               </button>
//             </div>

//             <ScrollArea className="h-16 border border-slate-100 rounded shrink-0 bg-slate-50/40">
//               <Table>
//                 <TableHeader className="bg-slate-100/70 sticky top-0 border-b border-slate-200">
//                   <TableRow className="h-4 border-none text-[8.5px] text-slate-600 font-bold">
//                     <TableHead className="h-4 px-1 text-slate-700">TGL PERIKSA</TableHead>
//                     <TableHead className="h-4 px-1 text-slate-700">KETERANGAN</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {historiResep.map((h) => (
//                     <TableRow
//                       key={h.id}
//                       onClick={() => setSelectedHistoriId(h.id)}
//                       className={`cursor-pointer h-4 text-[9px] border-b border-slate-100 ${
//                         selectedHistoriId === h.id
//                           ? "bg-indigo-600 text-white font-medium"
//                           : "hover:bg-white"
//                       }`}
//                     >
//                       <TableCell className="py-0.2 px-1 font-mono whitespace-nowrap">
//                         {h.tglPeriksa}
//                       </TableCell>
//                       <TableCell className="py-0.2 px-1 truncate max-w-[85px]">
//                         {h.keterangan}
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </ScrollArea>

//             {/* Detail Obat */}
//             <div className="flex-1 min-h-0 border border-slate-100 rounded p-1.5 bg-slate-50/60 overflow-hidden flex flex-col justify-between">
//               <span className="text-[9px] font-bold text-slate-800 truncate block">
//                 {activeHistori?.keterangan || "dr. Airin Angelina, Sp. S - KLINIK SARAF"}
//               </span>
//               <div className="space-y-0.5 text-[8.5px] font-mono text-slate-600">
//                 {activeHistori?.detailObat.map((o) => (
//                   <div key={o.id} className="truncate">
//                     R/ {o.nama} ({o.jumlah}) • {o.aturan}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>

//           {/* Card 4: Footer Simpan */}
//           <div className="shrink-0 space-y-1 bg-white p-2 rounded-lg border border-slate-200/90 shadow-xs">
//             <div className="space-y-0.5 text-[9.5px]">
//               <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
//                 <input
//                   type="checkbox"
//                   checked={sendToCppt}
//                   onChange={(e) => setSendToCppt(e.target.checked)}
//                   className="rounded text-indigo-600"
//                 />
//                 <span>Send to CPPT</span>
//               </label>
//               <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
//                 <input
//                   type="checkbox"
//                   checked={catatPrmrj}
//                   onChange={(e) => setCatatPrmrj(e.target.checked)}
//                   className="rounded text-indigo-600"
//                 />
//                 <span className="truncate">Catat di Riwayat Medis Penting</span>
//               </label>
//             </div>

//             <div className="grid grid-cols-2 gap-1.5 pt-0.5">
//               <button
//                 type="button"
//                 onClick={handleSimpanRekamMedis}
//                 className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-md shadow-xs flex items-center justify-center gap-1.5 transition-colors"
//               >
//                 <Check className="size-3.5 stroke-[3]" />
//                 <span>SIMPAN</span>
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   if (onCloseForm) {
//                     onCloseForm();
//                   } else {
//                     window.history.back();
//                   }
//                 }}
//                 className="h-7 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-md shadow-xs flex items-center justify-center transition-colors"
//               >
//                 Tutup Form
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ========================================================= */}
//       {/* DIALOG POP-UP UNTUK FITUR TAMBAHAN                        */}
//       {/* ========================================================= */}
//       <Dialog
//         open={activeDialog !== null}
//         onOpenChange={(open) => !open && setActiveDialog(null)}
//       >
//         <DialogContent className="sm:max-w-md">
//           <DialogHeader>
//             <DialogTitle className="text-sm flex items-center gap-1.5">
//               <FileText className="size-4 text-indigo-600" />
//               {activeDialog === "pemeriksaanLain" && "Pemeriksaan Fisik Lainnya"}
//               {activeDialog === "statusMental" && "Evaluasi Status Mental"}
//               {activeDialog === "templateSasaran" && "Template Sasaran Klinis"}
//               {activeDialog === "templateResep" && "Template Paket Resep"}
//               {activeDialog === "ketSakit" && "Surat Keterangan Sakit"}
//               {activeDialog === "ketSehat" && "Surat Keterangan Sehat"}
//               {activeDialog === "lihatKonsul" && "Riwayat Konsultasi"}
//               {activeDialog === "konsulPasien" && "Form Konsultasi"}
//             </DialogTitle>
//           </DialogHeader>

//           {activeDialog === "pemeriksaanLain" && (
//             <Textarea
//               rows={4}
//               value={obyektif.pemeriksaanLain}
//               onChange={(e) =>
//                 setObyektif({ ...obyektif, pemeriksaanLain: e.target.value })
//               }
//               placeholder="Hasil pemeriksaan fisik tambahan..."
//               className="text-xs"
//             />
//           )}

//           {activeDialog === "statusMental" && (
//             <Textarea
//               rows={4}
//               value={obyektif.statusMental}
//               onChange={(e) =>
//                 setObyektif({ ...obyektif, statusMental: e.target.value })
//               }
//               placeholder="Penampilan, kesadaran, mood, afek..."
//               className="text-xs"
//             />
//           )}

//           {activeDialog === "templateSasaran" && (
//             <div className="space-y-1.5">
//               {[
//                 "Gejala dan keluhan utama berkurang / membaik dalam 3 hari.",
//                 "Tanda-tanda vital kembali dalam batas normal.",
//                 "Pasien memahami edukasi pola makan dan kepatuhan minum obat.",
//               ].map((tpl, idx) => (
//                 <button
//                   key={idx}
//                   type="button"
//                   className="w-full text-left p-2 border border-slate-200 rounded text-xs hover:bg-slate-50"
//                   onClick={() => {
//                     handleUpdateSasaran(tpl);
//                     setActiveDialog(null);
//                   }}
//                 >
//                   {tpl}
//                 </button>
//               ))}
//             </div>
//           )}

//           {activeDialog === "templateResep" && (
//             <div className="space-y-1.5">
//               <button
//                 type="button"
//                 className="w-full text-left p-2 border border-slate-200 rounded text-xs hover:bg-slate-50 flex items-center gap-1.5"
//                 onClick={() => {
//                   setResepList((prev) => [
//                     ...prev,
//                     {
//                       id: `tpl-${Date.now()}-1`,
//                       nama: "PARACETAMOL 500 MG",
//                       jumlah: "10",
//                       aturan: "3x1",
//                       catatan: "Sesudah makan",
//                     },
//                     {
//                       id: `tpl-${Date.now()}-2`,
//                       nama: "VITAMIN B COMPLEX",
//                       jumlah: "10",
//                       aturan: "1x1",
//                       catatan: "",
//                     },
//                   ]);
//                   setActiveDialog(null);
//                 }}
//               >
//                 <Plus className="size-3.5 text-indigo-600" />
//                 <span>Paket Simptomatik (Paracetamol + Vit B Complex)</span>
//               </button>
//             </div>
//           )}

//           {(activeDialog === "ketSakit" ||
//             activeDialog === "ketSehat" ||
//             activeDialog === "lihatKonsul" ||
//             activeDialog === "konsulPasien") && (
//             <div className="text-xs text-slate-600 space-y-2">
//               <p>
//                 Pasien: <strong>{pasien.namaPasien}</strong> (No. RM:{" "}
//                 <span className="font-mono">{pasien.noRm}</span>)
//               </p>
//               <Textarea
//                 rows={4}
//                 placeholder="Isi keterangan / catatan..."
//                 className="text-xs"
//               />
//             </div>
//           )}

//           <DialogFooter>
//             <Button
//               type="button"
//               size="sm"
//               onClick={() => setActiveDialog(null)}
//             >
//               Selesai
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }
