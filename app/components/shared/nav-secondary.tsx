'use client'

import * as React from 'react'
import { Link } from 'react-router'
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '~/components/ui/sidebar'

export type NavSecondaryItem = {
    title: string
    url: string
    icon: React.ReactNode
}

function renderSecondaryLink(url: string) {
    if (url.startsWith('http')) {
        return <a href={url} target="_blank" rel="noreferrer" />
    }

    return <Link to={url} />
}

export function NavSecondary({
    items,
    ...props
}: {
    items: NavSecondaryItem[]
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
    return (
        <SidebarGroup {...props}>
            <SidebarGroupLabel className="text-[13px] tracking-tighter text-sidebar-foreground/60">Pengaturan</SidebarGroupLabel>

            <SidebarGroupContent>
                <SidebarMenu>
                    {items.map((item) => (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton size="sm" tooltip={item.title} render={renderSecondaryLink(item.url)}>
                                {item.icon}
                                <span className="text-[12px] text-sidebar-foreground">{item.title}</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}
