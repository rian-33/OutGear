import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { getProductImage, getCategoryImage, formatRupiah } from "../utils/productImages.js";
import { getCategoryLabel } from "../utils/fallbackData.js";
import { Check, Close, Star } from "./Icons.jsx";

const isoDate = (date) => date.toISOString().slice(0, 10);

export default function QuickView({ product, onClose }) {
  const { addToCart } = useCart();
  const today = new Date();
  const threeDays = new Date(today);
  threeDays.setDate(threeDays.getDate() + 3);
  const [quantity, setQuantity] = useState(1);
  const [startDate, setStartDate] = useState(isoDate(today));
  const [endDate, setEndDate] = useState(isoDate(threeDays));
  const [rentalError, setRentalError] = useState("");
  const modalRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const previousActive = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;

      const focusable = modalRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      if (previousActive instanceof HTMLElement) previousActive.focus();
    };
  }, [onClose]);

  if (!product) return null;

  const detailTo = `/product/${product.id || product._id}`;
  const stock = Number.isFinite(product.stock) ? product.stock : 0;
  const maxStock = Math.max(1, stock);
  const specsText = (product.specs || [])
    .slice(0, 3)
    .map((spec) => `${spec.label} ${spec.value}`)
    .join(" · ");
  const formatDate = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const availabilityText =
    stock > 0
      ? `Tersedia untuk ${formatDate(startDate)} – ${formatDate(endDate)}`
      : "Stok habis";

  const calculateDuration = () => {
    if (!startDate || !endDate) return 1;
    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
  };

  const handleAdd = (mode) => {
    if (stock <= 0) return;
    if (mode === "rent") {
      if (!startDate || !endDate) {
        setRentalError("Pilih tanggal mulai dan selesai sewa");
        return;
      }
      if (new Date(endDate) < new Date(startDate)) {
        setRentalError("Tanggal selesai tidak boleh sebelum tanggal mulai");
        return;
      }
    }
    setRentalError("");
    addToCart(
      product,
      mode,
      quantity,
      mode === "rent"
        ? { duration: calculateDuration(), startDate, endDate }
        : null,
    );
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="quickview-modal v2-quickview"
        role="dialog"
        aria-modal="true"
        aria-label={`Detail cepat: ${product.name}`}
        ref={modalRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Tutup"
          ref={closeRef}
        >
          <Close size={16} />
        </button>

        <div className="quickview-grid">
          <div className="quickview-img">
            <span className="category-tag">
              {getCategoryLabel(product.category)}
            </span>
            <img
              src={getProductImage(product)}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getCategoryImage(product.category);
              }}
            />
          </div>

          <div className="quickview-info">
            <span className="v2-eyebrow">Quick View</span>
            <div className="v2-rating-line">
              <Star size={14} fill="currentColor" />
              <strong>{Number(product.rating ?? 4.8).toFixed(1)}</strong>
              <span>· {product.reviewCount ?? 0} ulasan</span>
              <span>· stok {stock}</span>
            </div>
            <h2>{product.name}</h2>
            {specsText && <p className="v2-quick-specs">{specsText}</p>}
            <p className="quickview-desc">
              {product.description ||
                "Peralatan berkualitas tinggi untuk mendukung ekspedisi dan kenyamanan luar ruang Anda."}
            </p>

            <div className="price-box">
              <div className="price-row">
                <span className="price-label">Sewa</span>
                <strong>Rp {formatRupiah(product.rentPrice)} / hari</strong>
              </div>
              <span className="quickview-buy-note">
                Beli putus Rp {formatRupiah(product.buyPrice)}
              </span>
            </div>

            <p className="v2-quick-availability">{availabilityText}</p>

            <div className="v2-quick-dates">
              <div>
                <label htmlFor="qv-start">Mulai sewa</label>
                <input
                  id="qv-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setRentalError("");
                  }}
                />
              </div>
              <div>
                <label htmlFor="qv-end">Selesai sewa</label>
                <input
                  id="qv-end"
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

            <ul className="v2-quick-benefits">
              <li><Check size={14} /> Gratis pemasangan tenda</li>
              <li><Check size={14} /> Deposit kembali setelah barang dicek</li>
              <li><Check size={14} /> Bisa ambil di toko Bandung</li>
            </ul>
            <p className="v2-quick-shipping">
              Dikirim dari Bandung · estimasi tiba besok
            </p>

            <div className="quickview-actions">
              <div className="quantity-control">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                >
                  -
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  aria-label="Tambah jumlah"
                >
                  +
                </button>
              </div>
              <button
                className="btn-rent"
                onClick={() => handleAdd("rent")}
                disabled={stock <= 0}
              >
                Tambah ke keranjang
              </button>
              <button
                className="btn-buy"
                onClick={() => handleAdd("buy")}
                disabled={stock <= 0}
              >
                Beli putus
              </button>
            </div>

            <Link to={detailTo} className="quickview-detail-link" onClick={onClose}>
              Lihat detail lengkap →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
