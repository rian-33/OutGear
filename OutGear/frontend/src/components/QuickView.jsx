import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { getProductImage, getCategoryImage, formatRupiah } from "../utils/productImages.js";
import { getCategoryLabel } from "../utils/fallbackData.js";
import { ArrowRight, Close } from "./Icons.jsx";

export default function QuickView({ product, onClose }) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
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
  const maxStock = product.stock && product.stock > 0 ? product.stock : 1;

  const handleAdd = (mode) => {
    addToCart(product, mode, quantity);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="quickview-modal"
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
            <h2>{product.name}</h2>
            <p className="quickview-desc">
              {product.description ||
                "Peralatan berkualitas tinggi untuk mendukung ekspedisi dan kenyamanan luar ruang Anda."}
            </p>

            <div className="price-box">
              <div className="price-row">
                <span className="price-label">Sewa / hari</span>
                <strong>Rp {formatRupiah(product.rentPrice)}</strong>
              </div>
              <div className="price-row">
                <span className="price-label">Beli</span>
                <strong>Rp {formatRupiah(product.buyPrice)}</strong>
              </div>
            </div>

            <span className="stock-info">Sisa Stok: {product.stock ?? 5}</span>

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
              <button className="btn-rent" onClick={() => handleAdd("rent")}>
                Sewa
              </button>
              <button className="btn-buy" onClick={() => handleAdd("buy")}>
                + Beli
              </button>
            </div>

            <Link to={detailTo} className="quickview-detail-link" onClick={onClose}>
              Lihat detail lengkap
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}