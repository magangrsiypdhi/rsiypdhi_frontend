// import { format } from 'date-fns'
// import { id } from 'date-fns/locale'
// import { BadgeCheck, CalendarDays, FileCheck2, Hospital, Stethoscope } from 'lucide-react'
// import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '~/components/ui/item'
// import { DataTable } from '../components/tables/table'
// import { useQuery } from '@tanstack/react-query'
// import { apiInternal } from '~/lib/axios'
// import { logFn } from '~/lib/utils'

// function ListPasienPage() {
//     const {} = useQuery({
//         queryKey: ['pasien-list'],
//         queryFn: async () => {
//             const responseData = await apiInternal.get('/webservice/rawat-jalan/pasien/list?status_periksa=sudah')
//             logFn('log')({ responseData })
//         },
//     })

//     return (
//         <div className="flex min-h-0 w-full flex-1 flex-col gap-2 p-3">
//             {/* header */}
//             <div className="flex w-full shrink-0 justify-between gap-x-24">
//                 {/* Kiri: Info Dokter, Poliklinik, & Tanggal Kunjungan */}
//                 <div className="flex flex-2 items-center gap-x-2">
//                     <Item variant="muted" size="xs" className="border border-border">
//                         <ItemMedia variant="icon">
//                             <Stethoscope />
//                         </ItemMedia>
//                         <ItemContent>
//                             <ItemTitle>Dokter Pemeriksa</ItemTitle>
//                             <ItemDescription>dr. Ahmad Fauzi Sp.PD</ItemDescription>
//                         </ItemContent>
//                     </Item>
//                     <Item variant="muted" size="xs" className="border border-border">
//                         <ItemMedia variant="icon">
//                             <Hospital />
//                         </ItemMedia>
//                         <ItemContent>
//                             <ItemTitle>Poliklinik</ItemTitle>
//                             <ItemDescription>Poliklinik Penyakit Dalam</ItemDescription>
//                         </ItemContent>
//                     </Item>
//                     <Item variant="muted" size="xs" className="border border-border">
//                         <ItemMedia variant="icon">
//                             <CalendarDays />
//                         </ItemMedia>
//                         <ItemContent>
//                             <ItemTitle>Tanggal Kunjungan</ItemTitle>
//                             <ItemDescription>26 Nov 2026</ItemDescription>
//                         </ItemContent>
//                     </Item>
//                 </div>

//                 {/* Kanan: Info STR & SIP */}
//                 <div className="flex flex-1 items-center gap-x-2">
//                     <Item variant="muted" size="xs" className="border border-border">
//                         <ItemMedia variant="icon">
//                             <BadgeCheck />
//                         </ItemMedia>
//                         <ItemContent>
//                             <ItemTitle>Masa Berlaku STR</ItemTitle>
//                             <ItemDescription>{format(new Date(), 'dd MMM yyyy', { locale: id })}</ItemDescription>
//                         </ItemContent>
//                     </Item>
//                     <Item variant="muted" size="xs" className="border border-border">
//                         <ItemMedia variant="icon">
//                             <FileCheck2 />
//                         </ItemMedia>
//                         <ItemContent>
//                             <ItemTitle>Masa Berlaku SIP</ItemTitle>
//                             <ItemDescription>{format(new Date(), 'dd MMM yyyy', { locale: id })}</ItemDescription>
//                         </ItemContent>
//                     </Item>
//                 </div>
//             </div>

//             {/* main */}
//             <DataTable />
//         </div>
//     )
// }

// export default ListPasienPage

import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { BadgeCheck, CalendarDays, FileCheck2, Hospital, Stethoscope } from 'lucide-react'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '~/components/ui/item'
import { DataTable } from '../components/tables/table'

function ListPasienPage() {
    return (
        <div className="flex min-h-0 w-full flex-1 flex-col gap-2 p-3">
            {/* header */}
            <div className="flex w-full shrink-0 justify-between gap-x-24">
                {/* Kiri: Info Dokter, Poliklinik, & Tanggal Kunjungan */}
                <div className="flex flex-2 items-center gap-x-2">
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <Stethoscope />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Dokter Pemeriksa</ItemTitle>
                            <ItemDescription>dr. Ahmad Fauzi Sp.PD</ItemDescription>
                        </ItemContent>
                    </Item>
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <Hospital />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Poliklinik</ItemTitle>
                            <ItemDescription>Poliklinik Penyakit Dalam</ItemDescription>
                        </ItemContent>
                    </Item>
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <CalendarDays />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Tanggal Kunjungan</ItemTitle>
                            <ItemDescription>26 Nov 2026</ItemDescription>
                        </ItemContent>
                    </Item>
                </div>

                {/* Kanan: Info STR & SIP */}
                <div className="flex flex-1 items-center gap-x-2">
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <BadgeCheck />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Masa Berlaku STR</ItemTitle>
                            <ItemDescription>{format(new Date(), 'dd MMM yyyy', { locale: id })}</ItemDescription>
                        </ItemContent>
                    </Item>
                    <Item variant="muted" size="xs" className="border border-border">
                        <ItemMedia variant="icon">
                            <FileCheck2 />
                        </ItemMedia>
                        <ItemContent>
                            <ItemTitle>Masa Berlaku SIP</ItemTitle>
                            <ItemDescription>{format(new Date(), 'dd MMM yyyy', { locale: id })}</ItemDescription>
                        </ItemContent>
                    </Item>
                </div>
            </div>

            {/* main */}
            <DataTable />
        </div>
    )
}

export default ListPasienPage
