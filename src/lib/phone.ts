/**
 * Aturan nomor WhatsApp. Harus sejalan dengan `dashboard/backend/src/utils/phone.ts`
 * (backend tetap memvalidasi ulang).
 */
const WHATSAPP_PATTERN = /^08\d{8,11}$/;

/** Dipakai saat mengetik/menempel: buang semua selain angka, dan ubah awalan 62/+62 menjadi 0. */
export function sanitizeWhatsappInput(value: string) {
  return value.replace(/\D/g, "").replace(/^620?/, "0");
}

/** Dipakai saat selesai mengisi: "812…" dilengkapi menjadi "0812…". */
export function normalizeWhatsappNumber(value: string) {
  return sanitizeWhatsappInput(value).replace(/^8/, "08");
}

/** Pesan kesalahan untuk pengguna; string kosong bila nomor valid. */
export function getWhatsappError(value: string) {
  const phone = normalizeWhatsappNumber(value);

  if (!phone) return "Nomor WhatsApp wajib diisi.";
  if (!phone.startsWith("08")) return "Nomor WhatsApp harus diawali 08.";
  if (phone.length < 10) return "Nomor terlalu pendek (minimal 10 digit).";
  if (phone.length > 13) return "Nomor terlalu panjang (maksimal 13 digit).";

  return WHATSAPP_PATTERN.test(phone) ? "" : "Nomor WhatsApp tidak valid.";
}
