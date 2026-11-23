import { Fragment } from 'react'
import { Outlet, useLocation } from 'react-router'
import { AppSidebar } from '~/components/shared/app-sidebar'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
} from '~/components/ui/breadcrumb'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'

export default function Page() {
    const location = useLocation()
    const locations = location.pathname.split('/').filter((p) => p !== '/' && p !== '' && p !== 'dashboard')

    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset className="h-svh overflow-hidden">
                <header className="flex h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="#">Dashboard</BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="hidden md:block" />

                                {locations.map((location, i) => {
                                    return (
                                        <Fragment key={i}>
                                            <BreadcrumbItem className="hidden md:block">
                                                <BreadcrumbLink href="#">{location}</BreadcrumbLink>
                                            </BreadcrumbItem>
                                            {locations.length - 1 === i ? null : (
                                                <BreadcrumbSeparator className="hidden md:block" />
                                            )}
                                        </Fragment>
                                    )
                                })}
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </header>
                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
                    <Outlet />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
