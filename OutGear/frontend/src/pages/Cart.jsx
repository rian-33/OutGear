import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { getCategoryImage, formatRupiah } from "../utils/productImages.js";
import { ArrowRight, Cart as CartIcon, Close } from "../components/Icons.jsx";

export default function Cart() {
  const { cart, itemCount, total, totalDeposit, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <main className="v2-cart-page">
        <div className="v2-empty-cart">
          <span className="v2-empty-icon">
            <CartIcon size={28} />
          </span>
          <span className="v2-eyebrow">Keranjang</span>
          <h1>Keranjangmu masih kosong.</h1>
          <p>Mulai dari tenda, carrier, atau sepatu yang siap diajak ke jalur.</p>
          <div className="v2-empty-cart-links">
            <Link to="/products" className="v2-btn v2-btn-primary">
              Lihat katalog <ArrowRight size={16} />
            </Link>
            <Link to="/kategori" className="v2-text-link">
              atau lihat kategori →
            </Link>
          </div>
          <p className="v2-empty-cart-note">
            Punya kode promo? Kamu bisa memasukkannya saat checkout.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="v2-cart-page">
      <header className="v2-page-head compact">
        <nav className="v2-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span>/</span>
          <span>Keranjang</span>
        </nav>
        <h1>Keranjang</h1>
        <p>{itemCount} item siap untuk diproses.</p>
      </header>

      <div className="v2-cart-layout">
        <section className="v2-cart-list">
          {cart.map((item) => (
            <article key={item.cartId} className="v2-cart-item">
              <img src={getCategoryImage(item.category)} alt="" />
              <div className="v2-cart-item-info">
                <span className="v2-tag">
                  {item.mode === "rent" ? "Sewa" : "Beli putus"}
                </span>
                <h2>{item.name}</h2>
                <p>
                  {item.mode === "rent"
                    ? `${item.duration} hari${item.startDate ? ` · ${item.startDate} s/d ${item.endDate}` : ""}`
                    : "Pembelian permanen"}
                </p>
                <div className="v2-cart-item-actions">
                  <div className="quantity-control">
                    <button
                      onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                      aria-label="Kurangi jumlah"
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                      aria-label="Tambah jumlah"
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="v2-cart-remove"
                    onClick={() => removeFromCart(item.cartId)}
                  >
                    <Close size={14} /> Hapus
                  </button>
                </div>
              </div>
              <div className="v2-cart-item-price">
                <strong>
                  Rp {formatRupiah((item.basePrice + item.deposit) * item.quantity)}
                </strong>
                {item.deposit > 0 && (
                  <span>termasuk deposit Rp {formatRupiah(item.deposit * item.quantity)}</span>
                )}
              </div>
            </article>
          ))}
        </section>

        <aside className="v2-cart-summary">
          <h2>Ringkasan</h2>
          <div className="v2-summary-row">
            <span>Subtotal</span>
            <span>Rp {formatRupiah(total)}</span>
          </div>
          {totalDeposit > 0 && (
            <div className="v2-summary-row">
              <span>Deposit</span>
              <span>Rp {formatRupiah(totalDeposit)}</span>
            </div>
          )}
          <div className="v2-summary-row muted">
            <span>Pajak & layanan</span>
            <span>Dihitung saat checkout</span>
          </div>
          <div className="v2-summary-total">
            <span>Total</span>
            <strong>Rp {formatRupiah(total)}</strong>
          </div>
          <button
            className="v2-btn v2-btn-primary v2-btn-block"
            onClick={() => navigate("/checkout")}
          >
            Lanjut ke Checkout <ArrowRight size={16} />
          </button>
          <Link to="/products" className="v2-text-link center">
            Tambah alat lain
          </Link>
        </aside>
      </div>
    </main>
  );
}
