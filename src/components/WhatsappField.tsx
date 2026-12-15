import { useState } from "react";
import { getWhatsappError, normalizeWhatsappNumber, sanitizeWhatsappInput } from "../lib/phone";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type WhatsappFieldProps = {
  value: string;
  onChange: (value: string) => void;
  /** Paksa tampilkan kesalahan (mis. setelah tombol kirim ditekan). */
  showError?: boolean;
  autoComplete?: string;
};

export function WhatsappField({ value, onChange, showError = false, autoComplete = "tel" }: WhatsappFieldProps) {
  const [touched, setTouched] = useState(false);
  const error = (touched && value) || showError ? getWhatsappError(value) : "";

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const next = sanitizeWhatsappInput(raw);

    onChange(next);

    // Pertahankan posisi kursor walau karakter dibuang (mis. mengetik tanda "-" di tengah nomor).
    if (next !== raw) {
      const nextCaret = sanitizeWhatsappInput(raw.slice(0, caret)).length;
      requestAnimationFrame(() => input.setSelectionRange(nextCaret, nextCaret));
    }
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor="phone">Nomor WhatsApp</Label>
      <Input
        id="phone"
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete={autoComplete}
        placeholder="Contoh: 089955554444"
        value={value}
        onChange={handleChange}
        onBlur={() => {
          setTouched(true);
          if (value) onChange(normalizeWhatsappNumber(value));
        }}
        aria-invalid={Boolean(error)}
        aria-describedby="phone-help"
        className={error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : undefined}
        required
      />
      <p id="phone-help" className={error ? "text-xs text-rose-700" : "text-xs text-slate-500"} role={error ? "alert" : undefined}>
        {error || "Angka saja, diawali 08. Tanda hubung dan spasi dihapus otomatis."}
      </p>
    </div>
  );
}
