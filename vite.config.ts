import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

const appVersionToken = '__APP_BUILD_VERSION__'
const constantsPath = resolve(fileURLToPath(new URL('.', import.meta.url)), 'app/lib/constants.ts')

function formatAppVersion(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0')

    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}.${pad(date.getHours())}${pad(date.getMinutes())}`
}

function appVersionPlugin(): Plugin {
    let version: string | undefined

    return {
        name: 'app-version',
        apply: 'build',
        enforce: 'pre',
        load(id) {
            if (id.split('?')[0] === constantsPath) {
                return `export const appVersion = '${appVersionToken}'`
            }
        },
        generateBundle(_outputOptions, bundle) {
            if (!version) {
                version = formatAppVersion(new Date())
            }

            const buildVersion = version

            for (const file of Object.values(bundle)) {
                if (file.type === 'chunk' && file.code.includes(appVersionToken)) {
                    file.code = file.code.replaceAll(appVersionToken, buildVersion)
                } else if (
                    file.type === 'asset' &&
                    typeof file.source === 'string' &&
                    file.source.includes(appVersionToken)
                ) {
                    file.source = file.source.replaceAll(appVersionToken, buildVersion)
                }
            }

            writeFileSync(constantsPath, `export const appVersion = '${buildVersion}'\n`)
        },
    }
}

export default defineConfig({
    plugins: [appVersionPlugin(), tailwindcss(), reactRouter()],
    server: {
        host: '0.0.0.0',
        allowedHosts: ['test.mydomain.com'],
    },
    resolve: {
        tsconfigPaths: true,
    },
    optimizeDeps: {
        include: ['@tanstack/react-table'],
    },
})
