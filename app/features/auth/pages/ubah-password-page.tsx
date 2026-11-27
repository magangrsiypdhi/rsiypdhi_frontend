import HCaptcha from '@hcaptcha/react-hcaptcha'
import { useForm } from '@tanstack/react-form'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { toast } from '~/components/ui/toast'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import { appVersion } from '~/lib/constants'

export default function UbahPasswordPage() {
    const navigate = useNavigate()
    const hcaptchaRef = useRef<HCaptcha>(null)
    const [hcaptcha, setHCaptcha] = useState<{ token: string | null; error: string }>({
        token: null,
        error: '',
    })

    const form = useForm({
        defaultValues: {
            username: '',
            password: '',
            password_confirmation: '',
        },
        onSubmit: async ({ value }) => {
            if (!hcaptcha.token) {
                setHCaptcha((prev) => ({ ...prev, error: 'Silakan selesaikan verifikasi hCaptcha terlebih dahulu.' }))
                return
            }

            try {
                await apiInternal.get('/sanctum/csrf-cookie')
                await apiInternal.post('/api/auth/change-password', {
                    username: value.username.trim(),
                    password: value.password,
                    password_confirmation: value.password_confirmation,
                    hcaptcha_token: hcaptcha.token,
                })

                toast.add({
                    type: 'success',
                    description: 'Password berhasil diubah. Silakan login dengan password baru.',
                })

                navigate('/login', { replace: true })
            } catch (error) {
                hcaptchaRef.current?.resetCaptcha()
                setHCaptcha((prev) => ({ ...prev, token: null }))

                const getErrorData = getErrorOnCatch(error)

                toast.add({
                    type: 'error',
                    description: getErrorData.message,
                })
            }
        },
    })

    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
            <div className="w-full max-w-sm md:max-w-4xl">
                <Card className="overflow-hidden p-0">
                    <CardContent className="grid p-0 md:grid-cols-2">
                        <form
                            className="p-6 md:p-8"
                            onSubmit={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                void form.handleSubmit()
                            }}
                        >
                            <FieldGroup>
                                <div className="flex flex-col items-center gap-2 text-center">
                                    <h1 className="text-2xl font-bold">Ubah Password</h1>
                                    <p className="text-balance text-muted-foreground">
                                        Perbarui password akun RSIY PDHI menggunakan username anda
                                    </p>
                                </div>

                                <form.Field name="username">
                                    {(field) => (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>Username</FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                type="text"
                                                placeholder="username"
                                                autoComplete="username"
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) => field.handleChange(event.target.value)}
                                                required
                                            />
                                        </Field>
                                    )}
                                </form.Field>

                                <form.Field name="password">
                                    {(field) => (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>Password Baru</FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                placeholder="••••••••"
                                                type="text"
                                                autoComplete="new-password"
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) => field.handleChange(event.target.value)}
                                                required
                                            />
                                            <FieldDescription>Masukkan password baru anda</FieldDescription>
                                        </Field>
                                    )}
                                </form.Field>

                                <form.Field name="password_confirmation">
                                    {(field) => (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>Konfirmasi Password</FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                placeholder="••••••••"
                                                type="text"
                                                autoComplete="new-password"
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) => field.handleChange(event.target.value)}
                                                required
                                            />
                                            <FieldDescription>Ulangi password baru anda</FieldDescription>
                                        </Field>
                                    )}
                                </form.Field>

                                <FieldSeparator />

                                <Field>
                                    <HCaptcha
                                        ref={hcaptchaRef}
                                        sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
                                        onVerify={(token) => {
                                            setHCaptcha({ token, error: '' })
                                        }}
                                        onExpire={() => setHCaptcha((prev) => ({ ...prev, token: null }))}
                                        onError={() => setHCaptcha((prev) => ({ ...prev, token: null }))}
                                    />
                                    {hcaptcha.error && (
                                        <FieldDescription role="alert" className="text-destructive">
                                            {hcaptcha.error}
                                        </FieldDescription>
                                    )}
                                </Field>

                                <Field>
                                    <form.Subscribe selector={(state) => state.isSubmitting}>
                                        {(isSubmitting) => (
                                            <Button type="submit" className="w-full" disabled={isSubmitting}>
                                                {isSubmitting ? 'Menyimpan...' : 'Simpan Password'}
                                            </Button>
                                        )}
                                    </form.Subscribe>
                                </Field>

                                <FieldDescription className="text-center">
                                    Ingat password anda? <Link to="/login">Kembali ke login</Link>
                                </FieldDescription>
                            </FieldGroup>
                        </form>

                        <div className="relative hidden overflow-hidden bg-muted md:block">
                            <img
                                src="/placeholder.svg"
                                alt="RSIY PDHI"
                                className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
                            />
                            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/10" />
                            <div className="absolute inset-x-0 top-0 flex justify-end p-6">
                                <span
                                    className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur-sm"
                                    suppressHydrationWarning
                                >
                                    Versi {appVersion}
                                </span>
                            </div>
                            <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                                <p className="text-sm leading-snug">
                                    Assalamu&apos;alaikum. Semoga Allah Subhanahu wa Ta&apos;ala senantiasa memberikan
                                    kesehatan, kesembuhan, dan keberkahan bagi kita semua.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
