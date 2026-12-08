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
import { formatSegment, logFn } from '~/lib/utils'
import type { Route } from './+types/dashboard-layout'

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

//     if (currentUserData) {
//         const { isExist } = requireUserGroupIds(currentUserData, ['dokter'])
//         if (!isExist) throw data('unauthorized', 403)

//         return { currentUserData }
//     }

//     return redirect('/login')
// }

export default function DashboardLayout({ loaderData }: Route.ComponentProps) {
    const location = useLocation()
    const locations = location.pathname.split('/').filter((path) => path !== '' && path !== 'dashboard')

    // logFn()({ currentUserData: loaderData.currentUserData })

    return (
        <SidebarProvider>
            <AppSidebar />

            <SidebarInset className="max-h-[calc(100vh-14px)] overflow-y-scroll shadow-none! border! border-border">
                <header className="flex h-11 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 data-vertical:h-4 data-vertical:self-auto" />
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

                                {locations.map((location, index) => {
                                    const isLast = index === locations.length - 1

                                    return (
                                        <Fragment key={`${location}-${index}`}>
                                            <BreadcrumbSeparator className="hidden md:block" />
                                            <BreadcrumbItem className={isLast ? undefined : 'hidden md:block'}>
                                                {isLast ? (
                                                    <BreadcrumbPage className="text-[13.5px] tracking-tighter">
                                                        {formatSegment(location)}
                                                    </BreadcrumbPage>
                                                ) : (
                                                    <BreadcrumbLink
                                                        className="text-[13.5px] tracking-tighter"
                                                        render={
                                                            <Link
                                                                to={`/dashboard/${locations
                                                                    .slice(0, index + 1)
                                                                    .join('/')}`}
                                                            />
                                                        }
                                                    >
                                                        {formatSegment(location)}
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

                {/* Scrollable Content */}
                <main className="min-h-0 flex-1 overflow-y-auto">
                    <Outlet />
                </main>
            </SidebarInset>
        </SidebarProvider>
    )
}
