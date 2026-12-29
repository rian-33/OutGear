import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/api.js";
import { useToast } from "../components/Toast.jsx";
import { formatRupiah, getCategoryImage } from "../utils/productImages.js";
import { ArrowRight, Check, MapPin, Truck } from "../components/Icons.jsx";

const STORE_COORDS = { lat: -5.1477, lng: 119.4327 };
const FLAT_SHIPPING = 50000;
const SERVICE_FEE = 5000;
const PROMO = { code: "OUTGEAR10", percent: 10, maxDiscount: 50000 };

function estimateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export default function Checkout() {
  const { cart, clearCart, total, totalDeposit } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    city: "",
    postalCode: "",
    paymentMethod: "credit-card",
    destination: null,
  });
  const [deliveryType, setDeliveryType] = useState("delivery");
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState("");

  useEffect(() => {
    if (!user) return;
    setFormData((prev) => ({
      ...prev,
      name: prev.name || user.name || "",
      email: prev.email || user.email || "",
      phone: prev.phone || user.phone || "",
      address: prev.address || user.address || "",
    }));
  }, [user]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name?.trim()) newErrors.name = "Nama lengkap wajib diisi";
    if (!formData.email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      newErrors.email = "Email tidak valid";
    if (!formData.phone?.trim()) newErrors.phone = "Nomor telepon wajib diisi";
    if (!formData.address?.trim())
      newErrors.address = "Alamat pengiriman wajib diisi";
    if (cart.length === 0) newErrors.cart = "Keranjang belanja kosong";
    return Object.keys(newErrors).length === 0 ? null : newErrors;
  };

  const estimatedShipping =
    formData.destination &&
    Number.isFinite(formData.destination.lat) &&
    Number.isFinite(formData.destination.lng)
      ? Math.round(
          10000 +
            Math.max(
              0,
              estimateDistanceKm(
                STORE_COORDS.lat,
                STORE_COORDS.lng,
                formData.destination.lat,
                formData.destination.lng,
              ),
            ) *
              3000,
        )
      : FLAT_SHIPPING;

  const tax = Math.round(total * 0.1);
  const shipping = deliveryType === "pickup" ? 0 : estimatedShipping;
  const discount = promoCode
    ? Math.min(PROMO.maxDiscount, Math.round((total * PROMO.percent) / 100))
    : 0;
  const grandTotal = Math.max(0, total + tax + shipping + SERVICE_FEE - discount);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const ne = { ...prev };
        delete ne[name];
        return ne;
      });
    }
  };

  const handlePromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === PROMO.code) {
      setPromoCode(code);
      setPromoMessage("Kode promo diterapkan: hemat 10% (maks Rp 50.000).");
    } else {
      setPromoCode("");
      setPromoMessage("Kode promo tidak valid.");
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationNote("Browser tidak mendukung geolokasi. Ongkir menggunakan tarif flat.");
      return;
    }

    setLocating(true);
    setLocationNote("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          destination: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            label: "Lokasi saya",
          },
        }));
        setLocationNote("Lokasi terdeteksi. Ongkir dihitung dari jarak ke toko.");
        setLocating(false);
      },
      () => {
        setLocationNote("Lokasi tidak diberikan. Ongkir menggunakan tarif flat Rp 50.000.");
        setLocating(false);
      },
      { timeout: 10000 },
    );
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (validationErrors) return setErrors(validationErrors);

    try {
      setLoading(true);
      const orderData = {
        customer: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
        },
        items: cart.map((item) => ({
          productId: item.productId,
          name: item.name,
          mode: item.mode,
          quantity: item.quantity,
          price: item.basePrice,
          basePrice: item.basePrice,
          deposit: item.deposit,
          startDate: item.startDate,
          endDate: item.endDate,
          duration: item.duration,
        })),
        destination: deliveryType === "delivery" ? formData.destination || undefined : undefined,
        deliveryType,
        paymentMethod: formData.paymentMethod,
        promoCode: promoCode || undefined,
        serviceFee: SERVICE_FEE,
        discount,
      };

      const response = await api.createOrder(orderData);
      const serverTotal = response.serverPricing?.totalAmount;
      const orderNumber = response.data?.orderNumber || "";
      showToast(
        `Pesanan ${orderNumber} berhasil dibuat! Total: Rp ${formatRupiah(serverTotal || grandTotal)}`,
        "success",
      );
      clearCart();
      setTimeout(() => navigate(`/order/${orderNumber}`), 900);
    } catch (error) {
      showToast(`Gagal membuat pesanan: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="v2-cart-page">
        <div className="v2-empty-cart">
          <span className="v2-eyebrow">Checkout</span>
          <h1>Keranjangmu masih kosong.</h1>
          <p>Tambahkan peralatan terlebih dahulu sebelum checkout.</p>
          <Link to="/products" className="v2-btn v2-btn-primary">
            Jelajahi Katalog <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="v2-checkout-page">
      <header className="v2-checkout-head">
        <div>
          <nav className="v2-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <Link to="/cart">Keranjang</Link>
            <span>/</span>
            <span>Checkout</span>
          </nav>
          <span className="v2-eyebrow">Checkout</span>
          <h1>Selesaikan pesanan.</h1>
          <p className="v2-checkout-sub">
            Satu langkah lagi sebelum perlengkapanmu siap dibawa.
          </p>
        </div>
        <div className="v2-steps" aria-label="Langkah checkout">
          <span className="active"><em>01</em> Pengiriman</span>
          <span><em>02</em> Pembayaran</span>
          <span><em>03</em> Selesai</span>
        </div>
      </header>

      <form className="v2-checkout-layout" onSubmit={handleCheckout}>
        <div className="v2-checkout-main">
          <section className="v2-panel">
            <div className="v2-panel-head">
              <h2>Informasi pengiriman</h2>
              <span>01</span>
            </div>
            <div className="v2-form-grid">
              <div className="form-field">
                <label htmlFor="co-name">Nama penerima</label>
                <input
                  id="co-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nama Lengkap"
                  aria-label="Nama lengkap"
                  aria-invalid={Boolean(errors.name)}
                  className={errors.name ? "input-error" : ""}
                />
                {errors.name && <small className="error-text">{errors.name}</small>}
              </div>
              <div className="form-field">
                <label htmlFor="co-email">Email</label>
                <input
                  id="co-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email"
                  aria-label="Email"
                  aria-invalid={Boolean(errors.email)}
                  className={errors.email ? "input-error" : ""}
                />
                {errors.email && <small className="error-text">{errors.email}</small>}
              </div>
              <div className="form-field">
                <label htmlFor="co-phone">Nomor telepon</label>
                <input
                  id="co-phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="No Telepon"
                  aria-label="Nomor telepon"
                  aria-invalid={Boolean(errors.phone)}
                  className={errors.phone ? "input-error" : ""}
                />
                {errors.phone && <small className="error-text">{errors.phone}</small>}
              </div>
              <div className="form-field">
                <label htmlFor="co-address">Alamat</label>
                <textarea
                  id="co-address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Alamat Pengiriman"
                  aria-label="Alamat pengiriman"
                  aria-invalid={Boolean(errors.address)}
                  rows="3"
                  className={errors.address ? "input-error" : ""}
                />
                {errors.address && <small className="error-text">{errors.address}</small>}
              </div>
            </div>
            <div className="v2-form-row">
              <div className="form-field">
                <label htmlFor="co-city">Kota</label>
                <input
                  id="co-city"
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Kota"
                />
              </div>
              <div className="form-field">
                <label htmlFor="co-postal">Kode pos</label>
                <input
                  id="co-postal"
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  placeholder="Kode pos"
                />
              </div>
            </div>
          </section>

          <section className="v2-panel">
            <div className="v2-panel-head">
              <h2>Metode pengiriman</h2>
              <span>02</span>
            </div>
            <div className="v2-delivery-options">
              <button
                type="button"
                className={`v2-delivery-option ${deliveryType === "delivery" ? "active" : ""}`}
                onClick={() => setDeliveryType("delivery")}
              >
                <Truck size={20} />
                <div>
                  <strong>Kurir OutGear · Besok, 14.00–18.00</strong>
                  <span>Antar langsung ke alamat, termasuk pemasangan tenda.</span>
                  <em>Rp {formatRupiah(estimatedShipping)}</em>
                </div>
                {deliveryType === "delivery" && <Check size={16} />}
              </button>
              <button
                type="button"
                className={`v2-delivery-option ${deliveryType === "pickup" ? "active" : ""}`}
                onClick={() => setDeliveryType("pickup")}
              >
                <MapPin size={20} />
                <div>
                  <strong>Ambil di toko · Hari ini, 16.00</strong>
                  <span>Ambil langsung di toko OutGear.</span>
                  <em>Gratis</em>
                </div>
                {deliveryType === "pickup" && <Check size={16} />}
              </button>
            </div>

            {deliveryType === "delivery" && (
              <>
                <button
                  type="button"
                  className="checkout-geo v2-geo-btn"
                  onClick={handleUseMyLocation}
                  disabled={locating}
                >
                  {locating ? (
                    "Mendeteksi lokasi..."
                  ) : (
                    <>
                      <MapPin size={15} /> Gunakan lokasi saya untuk ongkir akurat
                    </>
                  )}
                </button>
                {locationNote && <small className="geo-note">{locationNote}</small>}
              </>
            )}
          </section>

          <section className="v2-panel">
            <div className="v2-panel-head">
              <h2>Pembayaran & promo</h2>
              <span>03</span>
            </div>
            <div className="v2-form-grid">
              <div className="form-field">
                <label htmlFor="co-payment">Metode pembayaran</label>
                <select
                  id="co-payment"
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  className="checkout-select"
                  aria-label="Metode pembayaran"
                >
                  <option value="credit-card">Kartu Kredit / QRIS</option>
                  <option value="bank-transfer">Transfer Bank</option>
                  <option value="cod">Bayar di Tempat</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="co-promo">Kode promo</label>
                <div className="v2-promo-row">
                  <input
                    id="co-promo"
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoMessage("");
                    }}
                    placeholder="OUTGEAR10"
                  />
                  <button type="button" className="v2-btn v2-btn-outline" onClick={handlePromo}>
                    Terapkan
                  </button>
                </div>
                {promoMessage && (
                  <small className={promoCode ? "field-note success" : "error-text"}>
                    {promoMessage}
                  </small>
                )}
              </div>
            </div>
          </section>
        </div>

        <aside className="v2-checkout-summary">
          <div className="v2-panel">
            <h2>Ringkasan</h2>
            <div className="v2-checkout-items">
              {cart.map((item) => (
                <div key={item.cartId} className="v2-checkout-item">
                  <img src={getCategoryImage(item.category)} alt="" />
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.quantity}x · {item.mode === "rent" ? `${item.duration} hari` : "Beli"}
                    </span>
                  </div>
                  <span>Rp {formatRupiah((item.basePrice + item.deposit) * item.quantity)}</span>
                </div>
              ))}
            </div>
            <hr className="divider" />
            <div className="v2-summary-row">
              <span>Subtotal</span>
              <span>Rp {formatRupiah(total)}</span>
            </div>
            {cart.some((item) => item.mode === "rent") && (
              <div className="v2-summary-row">
                <span>Durasi</span>
                <span>
                  {cart.find((item) => item.mode === "rent")?.duration || 1} hari
                </span>
              </div>
            )}
            {totalDeposit > 0 && (
              <div className="v2-summary-row">
                <span>Deposit</span>
                <span>Rp {formatRupiah(totalDeposit)}</span>
              </div>
            )}
            <div className="v2-summary-row">
              <span>Pengiriman</span>
              <span>{deliveryType === "pickup" ? "Ambil di toko" : `Rp ${formatRupiah(shipping)}`}</span>
            </div>
            <div className="v2-summary-row">
              <span>Biaya layanan</span>
              <span>Rp {formatRupiah(SERVICE_FEE)}</span>
            </div>
            {discount > 0 && (
              <div className="v2-summary-row discount">
                <span>Diskon ({promoCode})</span>
                <span>− Rp {formatRupiah(discount)}</span>
              </div>
            )}
            <div className="v2-summary-row">
              <span>Pajak (10%)</span>
              <span>Rp {formatRupiah(tax)}</span>
            </div>
            <div className="v2-summary-total">
              <span>Total</span>
              <strong>Rp {formatRupiah(grandTotal)}</strong>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="v2-btn v2-btn-primary v2-btn-block"
            >
              {loading ? "Memproses..." : "Bayar sekarang"}
              {!loading && <ArrowRight size={16} />}
            </button>
            <p className="v2-checkout-note">
              Pembayaran aman · Deposit dikembalikan setelah barang kembali.
            </p>
          </div>
        </aside>
      </form>
    </main>
  );
}
