export { cn } from 'cn'
export type DashboardRsMenuList = {
    menu_id: string
    menu_name: string
    parent_menu: string
    menu_form: string
    menu_url: string
    menu_no: string
    menu_image: string
    menu_level: string
    active_status: string
    modiby: string
    modidate: string
    dir: string | null
    setting_user: string | null
}[]

export type DashboardRsMenu = DashboardRsMenuList[number] & {
    children: DashboardRsMenu[]
}

export function parseDashboardMenu(data: DashboardRsMenuList): DashboardRsMenu[] {
    const root: DashboardRsMenu[] = []
    const stack: DashboardRsMenu[] = []

    data.forEach((item) => {
        const menu: DashboardRsMenu = {
            ...item,
            children: [],
        }

        const level = Number(item.menu_level)

        while (stack.length > 0 && Number(stack[stack.length - 1].menu_level) >= level) {
            stack.pop()
        }

        if (stack.length === 0) {
            root.push(menu)
        } else {
            stack[stack.length - 1].children.push(menu)
        }

        stack.push(menu)
    })

    return root
}
