import axios from 'axios'
import { Fragment } from 'react'
import { data, Link, Outlet, useLocation } from 'react-router'
import { AppSidebar } from '~/components/shared/app-sidebar'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '~/components/ui/breadcrumb'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'
import { type ApiErrorResponse } from '~/lib/axios'
import { ForbiddenException, HttpException } from '~/lib/exceptions'
import { requireCurrentUser, requireUserGroupIds } from '~/lib/guards'
import { formatSegment } from '~/lib/utils'

// export async function clientLoader() {
//     try {
//         const user = await requireCurrentUser()
//         if (!requireUserGroupIds(user, ['admin', 'dokter', 'rinap', 'rjalan'])) {
//             throw new ForbiddenException("Unauthorized, you don't have access to this resources")
//         }

//         return { currentUser: user }
//     } catch (error) {
//         if (axios.isAxiosError<ApiErrorResponse>(error)) {
//             if (error.response) {
//                 throw data(error.response.data.message || 'Something went wrong', {
//                     status: error.response.data.status_code || 500,
//                 })
//             }
//         }

//         if (error instanceof HttpException) {
//             throw data(error.message || 'Something went wrong', {
//                 status: error.status_code || 500,
//             })
//         }

//         throw error
//     }
// }

export default function DashboardLayout() {
    const { pathname } = useLocation()
    const segments = pathname.split('/').filter((path) => path !== '' && path !== 'dashboard')

    return (
        <SidebarProvider defaultOpen={false} className="h-svh overflow-hidden">
            <AppSidebar variant="inset" />

            <SidebarInset className="min-h-0 overflow-hidden shadow-none! border">
                <header className="flex h-8 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink
                                        className="text-[12.5px] tracking-tighter"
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
                                                    <BreadcrumbPage className="text-[12.5px] tracking-tighter">
                                                        {formatSegment(segment)}
                                                    </BreadcrumbPage>
                                                ) : (
                                                    <BreadcrumbLink
                                                        className="text-[12.5px] tracking-tighter"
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
