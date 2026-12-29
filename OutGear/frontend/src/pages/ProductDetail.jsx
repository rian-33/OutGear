import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../components/Toast.jsx";
import { getProductImage, getCategoryImage, formatRupiah } from "../utils/productImages.js";
import { fallbackProducts, getCategoryLabel } from "../utils/fallbackData.js";
import { AlertTriangle, Check, Package, Star } from "../components/Icons.jsx";

const DEFAULT_SPECS = [
  { label: "Berat", value: "2,8 kg" },
  { label: "Kapasitas", value: "2 orang" },
  { label: "Waterproof", value: "3.000 mm" },
  { label: "Frame", value: "Aluminium alloy" },
];

function isoDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [startDate, setStartDate] = useState(() => isoDate(0));
  const [endDate, setEndDate] = useState(() => isoDate(3));
  const [rentalError, setRentalError] = useState("");

  const { data, loading, error } = useApi((signal) => api.getProductById(id, { signal }), [id]);

  const apiProduct = data?.data || data;
  const product = apiProduct || fallbackProducts.find((p) => p.id === id) || null;

  const calculateDuration = () => {
    if (!startDate || !endDate) return 1;
    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    const days = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return Math.max(1, days);
  };

  const validateRentalDates = () => {
    if (!startDate) return "Pilih tanggal mulai sewa";
    if (!endDate) return "Pilih tanggal selesai sewa";
    if (new Date(`${endDate}T00:00:00Z`) < new Date(`${startDate}T00:00:00Z`))
      return "Tanggal selesai tidak boleh sebelum tanggal mulai";
    return "";
  };

  const handleAddToCart = (type) => {
    if (type === "rent") {
      const message = validateRentalDates();
      if (message) {
        setRentalError(message);
        return;
      }
    }
    setRentalError("");
    if (stock <= 0) {
      showToast("Stok produk sedang habis", "error");
      return;
    }

    const duration = type === "rent" ? calculateDuration() : 1;

    addToCart(
      product,
      type,
      quantity,
      type === "rent"
        ? { duration, startDate: startDate || null, endDate: endDate || null }
        : null,
    );

    showToast(
      `Berhasil menambahkan ${product.name} (${type === "rent" ? "Sewa" : "Beli"}) ke keranjang!`,
      "success",
    );
    navigate("/cart");
  };

  if (loading) {
    return (
      <div className="page-state">
        <div className="skeleton skeleton-line w-40" />
        <div className="skeleton skeleton-block h-320" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-state">
        <p>Produk tidak ditemukan.</p>
        <Link to="/products" className="v2-btn v2-btn-primary" style={{ marginTop: 16 }}>
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const duration = calculateDuration();
  const stock = Math.max(0, Number(product.stock ?? 0));
  const specs = product.specs && product.specs.length > 0 ? product.specs : DEFAULT_SPECS;
  const rating = Number(product.rating ?? 4.8).toFixed(1);
  const reviewCount = product.reviewCount ?? 0;

  return (
    <main className="v2-pdp">
      {error && (
        <div className="api-warning v2-warning">
          <AlertTriangle size={16} className="inline-icon" />
          <strong>Mode demo · data contoh.</strong> Detail di bawah hanyalah data contoh.
        </div>
      )}

      <nav className="v2-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Beranda</Link>
        <span>/</span>
        <Link to="/products">Katalog</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="v2-pdp-grid">
        <div className="v2-pdp-gallery">
          <div className="v2-pdp-main-img">
            <img
              src={getProductImage(product)}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getCategoryImage(product.category);
              }}
            />
          </div>
          <div className="v2-pdp-gallery-meta">
            <span>{product.code || `OG-${String(product.id || "ITEM").toUpperCase()}`}</span>
            <span>Sudah dicuci &amp; diperiksa</span>
          </div>
        </div>

        <div className="v2-pdp-info">
          <div className="v2-pdp-tags">
            <span className="v2-tag">{getCategoryLabel(product.category)}</span>
            <span className="v2-rating-line">
              <Star size={14} fill="currentColor" />
              <strong>{rating}</strong>
              <span>· {reviewCount} ulasan · stok {stock}</span>
            </span>
          </div>
          <h1>{product.name}</h1>
          <p className="v2-pdp-desc">
            {product.description ||
              "Peralatan berkualitas tinggi untuk mendukung ekspedisi dan kenyamanan luar ruang Anda."}
          </p>

          <div className="v2-pdp-price-row">
            <div>
              <span className="v2-price-label">Sewa / hari</span>
              <strong className="v2-price-big">
                Rp{formatRupiah(product.rentPrice)}
              </strong>
            </div>
            <div>
              <span className="v2-price-label">Beli putus</span>
              <strong className="v2-price-buy">
                Rp{formatRupiah(product.buyPrice)}
              </strong>
            </div>
          </div>

          <div className="v2-pdp-rental">
            <h3>Jadwal sewa</h3>
            <div className="v2-date-grid">
              <div>
                <label htmlFor="rental-start">Tanggal mulai</label>
                <input
                  id="rental-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setRentalError("");
                  }}
                />
              </div>
              <div>
                <label htmlFor="rental-end">Tanggal selesai</label>
                <input
                  id="rental-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setRentalError("");
                  }}
                />
              </div>
            </div>
            {rentalError && (
              <p className="rental-error" role="alert">
                {rentalError}
              </p>
            )}
            <div className="v2-rental-meta">
              <span><strong>{duration} hari</strong> sewa</span>
              <span>Deposit <strong>Rp50.000</strong></span>
              <span>Gratis penukaran 7 hari</span>
            </div>
          </div>

          <div className="v2-pdp-buybox">
            <div className="v2-pdp-stock-row">
              <Package size={15} />
              <span>
                Sisa stok: <strong>{stock} unit</strong>
              </span>
              <div className="quantity-control">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                >
                  -
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stock), q + 1))}
                  aria-label="Tambah jumlah"
                  disabled={quantity >= stock}
                >
                  +
                </button>
              </div>
            </div>
            <div className="v2-pdp-buttons">
              <button
                className="v2-btn v2-btn-primary"
                onClick={() => handleAddToCart("rent")}
                disabled={stock <= 0}
              >
                Sewa sekarang
              </button>
              <button
                className="v2-btn v2-btn-outline"
                onClick={() => handleAddToCart("buy")}
                disabled={stock <= 0}
              >
                Beli putus
              </button>
            </div>
            <ul className="v2-pdp-benefits">
              <li><Check size={14} /> Diantar dari toko</li>
              <li><Check size={14} /> Sudah dicuci &amp; diperiksa</li>
            </ul>
          </div>
        </div>
      </div>

      <section className="v2-pdp-specs">
        <div className="v2-section-head">
          <div>
            <span className="v2-eyebrow">Spesifikasi</span>
            <h2>Detail teknis</h2>
          </div>
        </div>
        <div className="v2-specs-grid">
          {specs.map((spec) => (
            <div key={`${spec.label}-${spec.value}`} className="v2-spec">
              <span>{spec.label}</span>
              <strong>{spec.value}</strong>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
