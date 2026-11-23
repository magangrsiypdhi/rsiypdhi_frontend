import * as React from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible'
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '~/components/ui/sidebar'
import { ChevronRightIcon } from 'lucide-react'

export type NavItem = {
    title: string
    url?: string
    icon?: React.ReactNode
    isActive?: boolean
    items?: NavItem[]
}

function hasChildren(item: NavItem): item is NavItem & { items: NavItem[] } {
    return !!item.items && item.items.length > 0
}

function NavSubItem({ item }: { item: NavItem }) {
    if (!hasChildren(item)) {
        return (
            <SidebarMenuSubItem>
                <SidebarMenuSubButton isActive={item.isActive} render={<a href={item.url ?? '#'} />}>
                    {item.icon}
                    <span>{item.title}</span>
                </SidebarMenuSubButton>
            </SidebarMenuSubItem>
        )
    }

    return (
        <Collapsible
            defaultOpen={item.isActive}
            className="group/collapsible"
            render={<SidebarMenuSubItem />}
        >
            <CollapsibleTrigger render={<SidebarMenuSubButton render={<button type="button" />} />}>
                {item.icon}
                <span>{item.title}</span>
                <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
            </CollapsibleTrigger>
            <CollapsibleContent>
                <SidebarMenuSub>
                    {item.items.map((child) => (
                        <NavSubItem key={child.title} item={child} />
                    ))}
                </SidebarMenuSub>
            </CollapsibleContent>
        </Collapsible>
    )
}

function NavMenuItem({ item }: { item: NavItem }) {
    if (!hasChildren(item)) {
        return (
            <SidebarMenuItem>
                <SidebarMenuButton
                    isActive={item.isActive}
                    tooltip={item.title}
                    render={<a href={item.url ?? '#'} />}
                >
                    {item.icon}
                    <span>{item.title}</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        )
    }

    return (
        <Collapsible
            defaultOpen={item.isActive}
            className="group/collapsible"
            render={<SidebarMenuItem />}
        >
            <CollapsibleTrigger render={<SidebarMenuButton tooltip={item.title} />}>
                {item.icon}
                <span>{item.title}</span>
                <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
            </CollapsibleTrigger>
            <CollapsibleContent>
                <SidebarMenuSub>
                    {item.items.map((child) => (
                        <NavSubItem key={child.title} item={child} />
                    ))}
                </SidebarMenuSub>
            </CollapsibleContent>
        </Collapsible>
    )
}

export function NavMain({ items }: { items: NavItem[] }) {
    return (
        <SidebarGroup>
            <SidebarGroupLabel>Daftar Halaman</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <NavMenuItem key={item.title} item={item} />
                ))}
            </SidebarMenu>
        </SidebarGroup>
    )
}
