'use client'

import * as React from 'react'

import { NavMain } from '~/components/shared/nav-main'
import { NavUser } from '~/components/shared/nav-user'
import { TeamSwitcher } from '~/components/shared/team-switcher'
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '~/components/ui/sidebar'
import {
    AudioLinesIcon,
    GalleryVerticalEndIcon,
    HomeIcon,
    KeyRoundIcon,
    LayoutDashboardIcon,
    LogInIcon,
    Settings2Icon,
    ShieldCheckIcon,
    StethoscopeIcon,
    TerminalIcon,
    UserPlusIcon,
} from 'lucide-react'

const data = {
    user: {
        name: 'shadcn',
        email: 'm@example.com',
        avatar: '/avatars/shadcn.jpg',
    },
    teams: [
        {
            name: 'SIMRS Rsiy Pdhi',
            logo: <GalleryVerticalEndIcon />,
            plan: 'Enterprise',
        },
    ],
    navMain: [
        {
            title: 'Beranda',
            url: '/',
            icon: <HomeIcon />,
        },
        {
            title: 'Dashboard',
            url: '/dashboard',
            icon: <LayoutDashboardIcon />,
            isActive: true,
            items: [
                {
                    title: 'Pemeriksaan',
                    url: '/dashboard/pemeriksaan',
                    icon: <StethoscopeIcon />,
                },
                {
                    title: 'Pengaturan',
                    url: '/dashboard/settings',
                    icon: <Settings2Icon />,
                },
            ],
        },
        {
            title: 'Autentikasi',
            url: '#',
            icon: <ShieldCheckIcon />,
            items: [
                {
                    title: 'Login',
                    url: '/login',
                    icon: <LogInIcon />,
                },
                {
                    title: 'Registrasi',
                    url: '/register',
                    icon: <UserPlusIcon />,
                },
                {
                    title: 'Lupa Password',
                    url: '/lupa-password',
                    icon: <KeyRoundIcon />,
                },
            ],
        },
    ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader>
                <TeamSwitcher teams={data.teams} />
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={data.navMain} />
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={data.user} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
