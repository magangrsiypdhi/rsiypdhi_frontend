import HCaptcha from '@hcaptcha/react-hcaptcha'
import { useForm } from '@tanstack/react-form'
import { useRef, useState } from 'react'
import { useLoaderData, useNavigate, type LoaderFunctionArgs } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { toast } from '~/components/ui/toast'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import { ROLE, requireRoles, type User } from '~/lib/guards'

export async function loader({ request }: LoaderFunctionArgs) {
    return requireRoles(request, [ROLE.Admin, ROLE.Dokter, ROLE.Perawat])
}

export default function GantiPasswordPage() {
    const user = useLoaderData() as User
    const navigate = useNavigate()
    const hcaptchaRef = useRef<HCaptcha>(null)
    const [hcaptcha, setHCaptcha] = useState<{ token: string | null; error: string }>({
        token: null,
        error: '',
    })

    const form = useForm({
        defaultValues: {
            password: '',
            password_confirmation: '',
        },
        onSubmit: async ({ value }) => {
            if (!hcaptcha.token) {
                setHCaptcha((prev) => ({ ...prev, error: 'Silakan selesaikan verifikasi hCaptcha terlebih dahulu.' }))
                return
            }

            if (value.password !== value.password_confirmation) {
                toast.add({
                    type: 'error',
                    description: 'Konfirmasi password tidak cocok.',
                })
                return
            }

            try {
                await apiInternal.get('/sanctum/csrf-cookie')
                await apiInternal.post('/api/auth/ganti-password', {
                    password: value.password,
                    password_confirmation: value.password_confirmation,
                    hcaptcha_token: hcaptcha.token,
                })

                toast.add({
                    type: 'success',
                    description: 'Password berhasil diubah.',
                })

                form.reset()
                hcaptchaRef.current?.resetCaptcha()
                setHCaptcha({ token: null, error: '' })
                navigate('/login', { replace: true })
            } catch (error) {
                hcaptchaRef.current?.resetCaptcha()
                setHCaptcha((prev) => ({ ...prev, token: null }))

                const getErrorData = getErrorOnCatch(error)

                if (getErrorData.status_code === 401) {
                    navigate('/login', { replace: true })
                    return
                }

                toast.add({
                    type: 'error',
                    description: getErrorData.message,
                })
            }
        },
    })

    return (
        <div className="flex min-h-svh items-center justify-center bg-muted p-6 md:p-10">
            <Card className="w-full max-w-xl">
                <CardHeader>
                    <CardTitle>Ganti Password</CardTitle>
                    <CardDescription>
                        Perbarui password akun Anda. Password yang pernah digunakan tidak dapat dipakai kembali.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        noValidate
                        onSubmit={(event) => {
                            event.preventDefault()
                            event.stopPropagation()
                            void form.handleSubmit()
                        }}
                    >
                        <FieldGroup>
                            <Field>
                                <FieldLabel htmlFor="username">Username</FieldLabel>
                                <Input id="username" name="username" value={user.user_name} readOnly />
                                <FieldDescription>Username mengikuti akun yang sedang login.</FieldDescription>
                            </Field>

                            <form.Field name="password">
                                {(field) => (
                                    <Field>
                                        <FieldLabel htmlFor={field.name}>Password Baru</FieldLabel>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            type="text"
                                            placeholder="••••••••"
                                            autoComplete="new-password"
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(event) => field.handleChange(event.target.value)}
                                            minLength={8}
                                            required
                                        />
                                        <FieldDescription>Masukkan password baru Anda.</FieldDescription>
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
                                            type="text"
                                            placeholder="••••••••"
                                            autoComplete="new-password"
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(event) => field.handleChange(event.target.value)}
                                            minLength={8}
                                            required
                                        />
                                        <FieldDescription>Ulangi password baru Anda.</FieldDescription>
                                    </Field>
                                )}
                            </form.Field>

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
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
