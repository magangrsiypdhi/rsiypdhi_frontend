import axios from 'axios'
import { Fragment } from 'react'
import { data, Link, Outlet, redirect, useLocation } from 'react-router'
import { AppSidebar } from '~/components/shared/app-sidebar'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '~/components/ui/breadcrumb'
import { Separator } from '~/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'
import { getErrorOnCatch } from '~/lib/axios'
import { requireCurrentUser, requireUserGroupIds } from '~/lib/guards'
import type { User } from '~/lib/types'
import { formatSegment } from '~/lib/utils'

// export async function clientLoader() {
//     let currentUserData: User | null = null

//     try {
//         currentUserData = await requireCurrentUser()
//     } catch (err) {
//         if (axios.isAxiosError(err)) {
//             const errObject = getErrorOnCatch(err)
//             if (errObject.status_code === 401) return redirect('/login')
//         }
//     }

//     if (!currentUserData) return redirect('/login')

//     const { isExist } = requireUserGroupIds(currentUserData, ['dokter'])
//     if (!isExist) throw data('unauthorized', 403)

//     return { currentUserData }
// }

export default function DashboardLayout() {
    const { pathname } = useLocation()
    const segments = pathname.split('/').filter((path) => path !== '' && path !== 'dashboard')

    return (
        <SidebarProvider className="h-svh overflow-hidden">
            <AppSidebar variant="inset" />

            <SidebarInset className="min-h-0 overflow-hidden shadow-none! border">
                <header className="flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink
                                        className="text-[13.5px] tracking-tighter"
                                        render={<Link to="/dashboard" />}
                                    >
                                        Dashboard
                                    </BreadcrumbLink>
                                </BreadcrumbItem>

                                {segments.map((segment, index) => {
                                    const isLast = index === segments.length - 1

                                    return (
                                        <Fragment key={`${segment}-${index}`}>
                                            <BreadcrumbSeparator className="hidden md:block" />
                                            <BreadcrumbItem className={isLast ? undefined : 'hidden md:block'}>
                                                {isLast ? (
                                                    <BreadcrumbPage className="text-[13.5px] tracking-tighter">
                                                        {formatSegment(segment)}
                                                    </BreadcrumbPage>
                                                ) : (
                                                    <BreadcrumbLink
                                                        className="text-[13.5px] tracking-tighter"
                                                        render={
                                                            <Link
                                                                to={`/dashboard/${segments.slice(0, index + 1).join('/')}`}
                                                            />
                                                        }
                                                    >
                                                        {formatSegment(segment)}
                                                    </BreadcrumbLink>
                                                )}
                                            </BreadcrumbItem>
                                        </Fragment>
                                    )
                                })}
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </header>

                <main className="flex min-h-0 flex-1 flex-col">
                    <Outlet />
                </main>
            </SidebarInset>
        </SidebarProvider>
    )
}
