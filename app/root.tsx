import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import { Toaster } from '~/components/ui/toast'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ErrorPage } from '~/components/shared/error-page'
import { TooltipProvider } from '~/components/ui/tooltip'
import type { Route } from './+types/root'
import './app.css'
import CurrentUserDebug from './components/debug/current-user-debug'
import { queryClient } from './lib/queryclient'

export const links: Route.LinksFunction = () => []

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){}})();`,
                    }}
                />
                <Meta />
                <Links />
            </head>
            <body>
                <QueryClientProvider client={queryClient}>
                    <TooltipProvider>
                        {children}
                        <Toaster />
                        <ScrollRestoration />
                        <Scripts />
                        {/* <CurrentUserDebug /> */}
                    </TooltipProvider>
                    {/* <ReactQueryDevtools initialIsOpen={true} /> */}
                </QueryClientProvider>
            </body>
        </html>
    )
}

export default function App() {
    return <Outlet />
}

export function HydrateFallback() {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-3 p-6">
            <img src="/rsiy-pdhi-logo-1.png" alt="Logo RSIY PDHI" className="h-14 w-auto object-contain" />
            <p className="text-sm text-muted-foreground">Memuat aplikasi...</p>
        </div>
    )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    return <ErrorPage error={error} />
}
