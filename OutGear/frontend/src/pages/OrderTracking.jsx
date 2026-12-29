import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../components/Toast.jsx";
import { formatRupiah } from "../utils/productImages.js";
import { Check, Clock, CreditCard, MapPin, MessageCircle, Package, Truck } from "../components/Icons.jsx";

const statusClass = (status) => {
  switch (status) {
    case "Menunggu Pembayaran":
      return "order-badge waiting";
    case "Diproses":
      return "order-badge processed";
    case "Dikirim":
      return "order-badge shipped";
    case "Selesai":
      return "order-badge done";
    case "Dibatalkan":
      return "order-badge cancelled";
    default:
      return "order-badge";
  }
};

const STEPS = ["Menunggu Pembayaran", "Diproses", "Dikirim", "Selesai"];
const STEP_LABELS = {
  "Menunggu Pembayaran": "Dikonfirmasi",
  Diproses: "Disiapkan",
  Dikirim: "Dikirim",
  Selesai: "Diterima",
};

const STATUS_HEADLINES = {
  "Menunggu Pembayaran": "Selesaikan pembayaranmu",
  Diproses: "Pesananmu sedang disiapkan",
  Dikirim: "Sedang menuju alamatmu",
  Selesai: "Pesanan sudah diterima",
};

export default function OrderTracking() {
  const { orderNumber } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(null);

  const { data, loading, error } = useApi((signal) => api.getOrder(orderNumber, { signal }), [orderNumber]);
  const order = data?.data;

  const canManage = (() => {
    if (!order) return false;
    if (user?.role === "admin") return true;
    if (!order.user) return true;
    return Boolean(user && order.user === user.id);
  })();

  const handlePay = async () => {
    try {
      setBusy("pay");
      await api.payOrder(orderNumber);
      showToast("Pembayaran berhasil diproses", "success");
      window.location.reload();
    } catch (err) {
      showToast(`Gagal bayar: ${err.message}`, "error");
    } finally {
      setBusy(null);
    }
  };

  const handleCancel = async () => {
    const ok = window.confirm(
      "Batalkan pesanan ini? Stok barang akan dikembalikan.",
    );
    if (!ok) return;
    try {
      setBusy("cancel");
      await api.cancelOrder(orderNumber);
      showToast("Pesanan dibatalkan", "success");
      window.location.reload();
    } catch (err) {
      showToast(`Gagal membatalkan: ${err.message}`, "error");
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="page-state">
        <div className="spinner"></div>
        <p>Memuat detail pesanan...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="page-state">
        <p>Pesanan tidak ditemukan.</p>
        <Link to="/" className="v2-btn v2-btn-primary" style={{ marginTop: 16 }}>
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const isCancellable = ["Menunggu Pembayaran", "Diproses"].includes(order.status);
  const currentIndex = STEPS.indexOf(order.status);
  const isCancelled = order.status === "Dibatalkan";
  const firstItem = order.items?.[0]?.name;
  const scheduleLabel =
    order.deliveryType === "pickup"
      ? "Ambil di toko OutGear"
      : order.status === "Dikirim"
        ? "Hari ini · 14.00–18.00"
        : "Setelah pembayaran dikonfirmasi";

  return (
    <main className="v2-tracking-page">
      <header className="v2-page-head compact">
        <nav className="v2-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span>/</span>
          <span>Lacak pesanan</span>
        </nav>
        <span className="v2-eyebrow">Pelacakan pesanan</span>
        <div className="v2-tracking-title">
          <div>
            <h1>Pesananmu sedang di jalan.</h1>
            <p className="v2-tracking-sub">
              <span className="order-no">{orderNumber}</span>
              {firstItem && <span> · {firstItem}</span>}
            </p>
          </div>
          <span className={statusClass(order.status)}>{order.status}</span>
        </div>
        {order.paidAt && (
          <p className="v2-tracking-paid">
            Dibayar: {new Date(order.paidAt).toLocaleString("id-ID")}
          </p>
        )}
      </header>

      <div className="v2-tracking-layout">
        <div className="v2-tracking-main">
          <section className="v2-panel">
            <div className="v2-panel-head">
              <h2>Perjalanan pesanan</h2>
              <span>Terakhir diperbarui hari ini</span>
            </div>
            {isCancelled ? (
              <div className="v2-cancelled-note">
                Pesanan ini telah dibatalkan. Stok alat sudah dikembalikan.
              </div>
            ) : (
              <>
                <ol className="v2-timeline-steps">
                  {STEPS.map((step, i) => {
                    const done = i <= currentIndex;
                    const current = i === currentIndex;
                    return (
                      <li key={step} className={`${done ? "done" : ""} ${current ? "current" : ""}`}>
                        <span className="v2-step-dot">{done ? <Check size={13} /> : i + 1}</span>
                        <strong>{STEP_LABELS[step]}</strong>
                      </li>
                    );
                  })}
                </ol>
                <div className="v2-tracking-live">
                  <Clock size={18} />
                  <div>
                    <strong>{STATUS_HEADLINES[order.status] || "Pesanan diproses"}</strong>
                    <span>
                      {order.status === "Dikirim"
                        ? "Kurir OutGear membawa paketmu. Pastikan ada orang di alamat saat tiba."
                        : scheduleLabel}
                    </span>
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="v2-panel">
            <div className="v2-panel-head">
              <h2>Item pesanan</h2>
              <span>{order.items.length} item</span>
            </div>
            <ul className="v2-order-items">
              {order.items.map((item, idx) => (
                <li key={idx}>
                  <span className="v2-order-item-icon"><Package size={17} /></span>
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.mode === "rent"
                        ? `Sewa · ${item.duration} hari · ${item.quantity} unit`
                        : `Beli putus · ${item.quantity} unit`}
                    </span>
                  </div>
                  <strong>Rp {formatRupiah((item.price + item.deposit) * item.quantity)}</strong>
                </li>
              ))}
            </ul>

            <hr className="divider" />
            <div className="v2-summary-row">
              <span>Subtotal</span>
              <span>Rp {formatRupiah(order.subtotal)}</span>
            </div>
            {Number(order.discount) > 0 && (
              <div className="v2-summary-row discount">
                <span>Diskon {order.promoCode ? `(${order.promoCode})` : ""}</span>
                <span>− Rp {formatRupiah(order.discount)}</span>
              </div>
            )}
            <div className="v2-summary-row">
              <span>Pajak (10%)</span>
              <span>Rp {formatRupiah(order.tax)}</span>
            </div>
            {Number(order.serviceFee) > 0 && (
              <div className="v2-summary-row">
                <span>Biaya layanan</span>
                <span>Rp {formatRupiah(order.serviceFee)}</span>
              </div>
            )}
            <div className="v2-summary-row">
              <span>Pengiriman</span>
              <span>
                {order.deliveryType === "pickup"
                  ? "Ambil di toko"
                  : `Rp ${formatRupiah(order.deliveryFee)}`}
              </span>
            </div>
            <div className="v2-summary-total">
              <span>Total</span>
              <strong>Rp {formatRupiah(order.totalAmount)}</strong>
            </div>
          </section>
        </div>

        <aside className="v2-tracking-side">
          <section className="v2-panel">
            <div className="v2-panel-head">
              <h2>Dikirim ke</h2>
            </div>
            <div className="v2-address-card">
              <strong>{order.customer.name}</strong>
              <span>{order.customer.phone}</span>
              <p>{order.customer.address}</p>
              {(order.customer.city || order.customer.postalCode) && (
                <p>{[order.customer.city, order.customer.postalCode].filter(Boolean).join(", ")}</p>
              )}
              <span className="v2-address-method">Metode: {order.paymentMethod}</span>
            </div>
          </section>

          <section className="v2-panel">
            <div className="v2-panel-head">
              <h2>Jadwal tiba</h2>
            </div>
            <div className="v2-courier-card">
              <Clock size={20} />
              <div>
                <strong>{scheduleLabel}</strong>
                <span>{order.deliveryType === "pickup" ? "Siap diambil" : "Estimasi tiba"}</span>
              </div>
            </div>
          </section>

          <section className="v2-panel">
            <div className="v2-panel-head">
              <h2>{order.deliveryType === "pickup" ? "Ambil di toko" : "Kurir"}</h2>
            </div>
            <div className="v2-courier-card">
              {order.deliveryType === "pickup" ? <MapPin size={20} /> : <Truck size={20} />}
              <div>
                <strong>
                  {order.deliveryType === "pickup" ? "OutGear Store" : "Dimas · OutGear Express"}
                </strong>
                <span>
                  {order.deliveryType === "pickup"
                    ? "Makassar, Sulawesi Selatan"
                    : "Ditugaskan setelah pembayaran dikonfirmasi"}
                </span>
              </div>
            </div>
          </section>

          {canManage && (
            <div className="v2-tracking-actions">
              {order.status === "Menunggu Pembayaran" && (
                <button className="v2-btn v2-btn-primary v2-btn-block" onClick={handlePay} disabled={busy === "pay"}>
                  {busy === "pay" ? (
                    "Memproses..."
                  ) : (
                    <>
                      <CreditCard size={16} /> Bayar Sekarang
                    </>
                  )}
                </button>
              )}
              {isCancellable && (
                <button
                  className="v2-btn v2-btn-ghost v2-btn-block"
                  onClick={handleCancel}
                  disabled={busy === "cancel"}
                >
                  {busy === "cancel" ? "Membatalkan..." : "Batalkan Pesanan"}
                </button>
              )}
            </div>
          )}

          <section className="v2-tracking-help">
            <MessageCircle size={18} />
            <div>
              <strong>Butuh mengubah jadwal?</strong>
              <span>Hubungi kami sebelum kurir berangkat.</span>
              <a href="https://wa.me/628123456789" target="_blank" rel="noreferrer">
                Hubungi kami
              </a>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
