import { Fragment } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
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

function formatSegment(segment: string): string {
    return segment
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ')
}

export default function DashboardLayout() {
    const location = useLocation()
    const locations = location.pathname.split('/').filter((path) => path !== '' && path !== 'dashboard')

    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset className="h-svh overflow-hidden shadow-none! border! border-border">
                <header className="flex h-11 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 data-vertical:h-4 data-vertical:self-auto" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink render={<Link to="/dashboard" />}>Dashboard</BreadcrumbLink>
                                </BreadcrumbItem>

                                {locations.map((location, index) => {
                                    const isLast = index === locations.length - 1

                                    return (
                                        <Fragment key={`${location}-${index}`}>
                                            <BreadcrumbSeparator className="hidden md:block" />
                                            <BreadcrumbItem className={isLast ? undefined : 'hidden md:block'}>
                                                {isLast ? (
                                                    <BreadcrumbPage>{formatSegment(location)}</BreadcrumbPage>
                                                ) : (
                                                    <BreadcrumbLink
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

                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    <Outlet />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
