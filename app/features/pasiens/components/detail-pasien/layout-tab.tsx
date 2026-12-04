function LayoutTab() {
    return (
        <div className="w-full">
            <div className="flex items-center space-x-2">
                <div className="flex items-center bg-muted/20 p-1 rounded-t-md border-t border-x divide-x">
                    <span className={`px-2 text-xs cursor-pointer select-none`}>Entry Pemeriksaan</span>
                    <span className={`px-2 text-xs cursor-pointer select-none`}>Rekam Medis</span>
                    <span className={`px-2 text-xs cursor-pointer select-none`}>Surat</span>
                </div>
            </div>
            <div className="bg-muted/20 border border-border">this is tab layout - main</div>
        </div>
    )
}

export default LayoutTab
