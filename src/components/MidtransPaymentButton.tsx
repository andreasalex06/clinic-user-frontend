import { useEffect, useRef, useState } from "react";
import { LuCreditCard, LuLoaderCircle } from "react-icons/lu";
import { getApiErrorMessage } from "../api/client";
import { watchPayment, reportPaymentResult } from "../stores/paymentNoticeStore";
import { payWithMidtrans, syncPayment } from "../api/midtrans";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";

type MidtransPaymentButtonProps = {
  invoiceId: string;
  onPaymentUpdate: () => void | Promise<void>;
  label?: string;
  onPaymentStart?: () => void;
  onPaymentFinish?: () => void;
};

export function MidtransPaymentButton({
  invoiceId,
  onPaymentUpdate,
  label = "Bayar",
  onPaymentStart,
  onPaymentFinish
}: MidtransPaymentButtonProps) {
  const paymentInProgress = useRef(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const updateRef = useRef(onPaymentUpdate);

  useEffect(() => {
    updateRef.current = onPaymentUpdate;
  }, [onPaymentUpdate]);

  // Pembayaran bisa selesai di luar popup (transfer/VA), jadi status dicek selagi tagihan masih tampil.
  useEffect(() => {
    let disposed = false;
    let checking = false;

    async function check() {
      if (checking || paymentInProgress.current || document.hidden) return;
      checking = true;
      try {
        if ((await syncPayment(invoiceId)) === "PAID" && !disposed) {
          watchPayment(invoiceId);
          await updateRef.current();
        }
      } catch {
        // Dicoba lagi pada putaran berikutnya; jangan mengganggu pengguna.
      } finally {
        checking = false;
      }
    }

    const recheck = () => { void check(); };
    recheck();
    const timer = window.setInterval(recheck, 10_000);
    window.addEventListener("focus", recheck);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", recheck);
    };
  }, [invoiceId]);

  async function handlePayment() {
    if (paymentInProgress.current) return;
    paymentInProgress.current = true;
    setPaying(true);
    setError("");

    try {
      onPaymentStart?.();
      watchPayment(invoiceId);
      // Sudah dibayar sebelumnya: cukup perbarui tampilan, tanpa membuka Midtrans lagi.
      if ((await syncPayment(invoiceId).catch(() => null)) === "PAID") return;
      const result = await payWithMidtrans(invoiceId);
      reportPaymentResult(result);
      // Gagal cek di sini tidak apa-apa; pengecekan berkala akan mengulanginya.
      await syncPayment(invoiceId).catch(() => null);
    } catch (err) {
      setError(getApiErrorMessage(err, "Pembayaran Midtrans gagal dimulai."));
    } finally {
      try {
        await onPaymentUpdate();
      } catch (err) {
        setError(getApiErrorMessage(err, "Status pembayaran gagal diperbarui."));
      } finally {
        paymentInProgress.current = false;
        setPaying(false);
        onPaymentFinish?.();
      }
    }
  }

  return (
    <div className="grid min-w-0 gap-2">
      <Button
        className="h-auto min-h-11 w-full bg-teal-700 text-white hover:bg-teal-800 focus-visible:ring-teal-500"
        disabled={paying}
        aria-busy={paying}
        onClick={() => void handlePayment()}
      >
        {paying ? <LuLoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" /> : <LuCreditCard aria-hidden="true" className="size-4 shrink-0" />}
        <span>{paying ? "Memproses pembayaran..." : label}</span>
      </Button>
      {error && <Alert tone="error" className="break-words">{error}</Alert>}
    </div>
  );
}
