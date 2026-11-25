export type DashboardRsMenu = {
    menu_id: string
    menu_name: string
    parent_menu: string
    menu_form: string
    menu_url: string | null
    menu_no: string
    menu_image: string | null
    menu_level: string | number
    active_status: string
    dir: string | null
    setting_user: string | null
    children: DashboardRsMenu[]
}
