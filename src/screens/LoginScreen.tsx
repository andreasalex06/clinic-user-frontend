import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { api, getApiErrorMessage } from "../api/client";
import { Alert } from "../components/ui/alert";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { usePatientAuthStore } from "../stores/patientAuthStore";
import { WhatsappField } from "../components/WhatsappField";
import { getWhatsappError, normalizeWhatsappNumber } from "../lib/phone";
import type { PatientLoginPayload, SessionResponse } from "../types/clinic";

export function LoginScreen() {
  const navigate = useNavigate();
  const setSession = usePatientAuthStore((state) => state.setSession);
  const [form, setForm] = useState<PatientLoginPayload>({ phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ password?: string }>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setError("");

    const errors = {
      password: form.password.trim() ? "" : "Password wajib diisi."
    };
    setFieldErrors(errors);
    if (getWhatsappError(form.phone) || errors.password) return;

    setLoading(true);

    try {
      const response = await api.post<{ data: SessionResponse }>("/public/patients/login", {
        ...form,
        phone: normalizeWhatsappNumber(form.phone)
      });
      setSession(response.data.data);
      navigate("/home");
    } catch (err) {
      setError(getApiErrorMessage(err, "Login gagal."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="grid gap-5">
        <header className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Masuk Pasien</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Masuk dengan nomor WhatsApp dan password Anda.</p>
        </header>
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader className="pb-0">
            <h2 className="text-base font-semibold text-slate-950">Informasi akun</h2>
            <p className="text-sm leading-5 text-slate-600">Gunakan data yang terhubung dengan akun pasien.</p>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
            {error && <Alert tone="error">{error}</Alert>}
            <WhatsappField
              autoComplete="username"
              value={form.phone}
              onChange={(phone) => setForm((current) => ({ ...current, phone }))}
              showError={submitted}
            />
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                className="pr-12"
                autoComplete="current-password"
                value={form.password}
                onChange={(event) => {
                  setForm((current) => ({ ...current, password: event.target.value }));
                  setFieldErrors((current) => ({ ...current, password: "" }));
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "password-error" : undefined}
              />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Sembunyikan password" : "Lihat password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-teal-600">
                {showPassword ? <FiEyeOff size={18} aria-hidden="true" /> : <FiEye size={18} aria-hidden="true" />}
              </button>
              </div>
              {fieldErrors.password && <p id="password-error" role="alert" className="text-xs text-rose-700">{fieldErrors.password}</p>}
            </div>
            <Button className="mt-1 w-full bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600" type="submit" disabled={loading}>
              {loading ? "Memproses..." : "Masuk"}
            </Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-center text-sm text-slate-600">
          Belum punya akun? <RouterLink className="font-semibold text-teal-800 underline-offset-4 hover:underline" to="/register">Registrasi</RouterLink>
        </p>
      </div>
    </>
  );
}
