import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../components/Toast.jsx";
import { api } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { formatRupiah } from "../utils/productImages.js";
import { ArrowRight, Package, ShieldCheck } from "../components/Icons.jsx";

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

const TABS = [
  { id: "summary", label: "Ringkasan" },
  { id: "orders", label: "Pesanan saya" },
  { id: "address", label: "Alamat" },
  { id: "settings", label: "Pengaturan" },
];

export default function Account() {
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState("summary");
  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    password: "",
  });
  const [saving, setSaving] = useState(false);

  const { data, loading } = useApi(
    (signal) => api.getMyOrders({ limit: 20 }, { signal }),
    [],
  );
  const orders = data?.data || [];
  const activeOrders = orders.filter((o) =>
    ["Menunggu Pembayaran", "Diproses", "Dikirim"].includes(o.status),
  ).length;
  const totalDeposit = orders.reduce(
    (sum, o) =>
      sum +
      (o.items || []).reduce(
        (s, it) => s + (Number(it.deposit) || 0) * (Number(it.quantity) || 1),
        0,
      ),
    0,
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = { ...formData };
      if (!payload.password) delete payload.password;
      await updateProfile(payload);
      showToast("Profil berhasil diperbarui", "success");
      setFormData((prev) => ({ ...prev, password: "" }));
    } catch (error) {
      showToast(`Gagal menyimpan: ${error.message}`, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <main className="v2-account-page">
      <header className="v2-page-head compact">
        <nav className="v2-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span>/</span>
          <span>Akun</span>
        </nav>
        <div className="v2-account-head-row">
          <div>
            <span className="v2-eyebrow">Akun saya</span>
            <h1>Halo, {user?.name?.split(" ")[0] || "Pendaki"}.</h1>
            <p>
              Ringkasan pesanan, alamat, dan perlengkapan yang kamu simpan.
            </p>
          </div>
          <button className="v2-btn v2-btn-ghost" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </header>

      <div className="v2-account-layout">
        <aside className="v2-account-sidebar">
          <div className="v2-account-user">
            <span className="v2-account-avatar big" aria-hidden="true">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
            <div>
              <strong>{user?.name || "Pengguna"}</strong>
              <span>{user?.email || ""}</span>
            </div>
          </div>
          <nav className="v2-account-nav" aria-label="Navigasi akun">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={tab === t.id ? "active" : ""}
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? "page" : undefined}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className="v2-account-side-help">
            <strong>Butuh bantuan dengan pesanan?</strong>
            <a
              href="https://wa.me/628123456789"
              target="_blank"
              rel="noreferrer"
              className="v2-text-link"
            >
              Hubungi kami <ArrowRight size={13} />
            </a>
          </div>
        </aside>

        <section className="v2-account-content">
          {tab === "summary" && (
            <>
              <div className="v2-account-stats">
                <div>
                  <span>Total pesanan</span>
                  <strong>{orders.length}</strong>
                </div>
                <div>
                  <span>Sedang berjalan</span>
                  <strong>{activeOrders}</strong>
                </div>
                <div>
                  <span>Deposit aktif</span>
                  <strong>Rp {formatRupiah(totalDeposit)}</strong>
                </div>
              </div>
              <div className="v2-panel">
                <div className="v2-panel-head">
                  <h2>Pesanan terakhir</h2>
                  <button className="v2-text-link" onClick={() => setTab("orders")}>
                    Lihat semua <ArrowRight size={14} />
                  </button>
                </div>
                {loading ? (
                  <p className="empty-note">Memuat pesanan...</p>
                ) : orders.length === 0 ? (
                  <div className="v2-empty-inline">
                    <Package size={22} />
                    <p>Belum ada pesanan.</p>
                    <Link to="/products" className="v2-btn v2-btn-primary">
                      Mulai belanja
                    </Link>
                  </div>
                ) : (
                  <>
                    {activeOrders > 0 && (
                      <p className="v2-account-live-note">
                        Satu pesanan sedang dalam perjalanan.
                      </p>
                    )}
                    <ul className="v2-order-list">
                      {orders.slice(0, 3).map((order) => (
                        <li key={order.orderNumber}>
                          <div>
                            <span className="order-no">#{order.orderNumber.replace(/^#/, "")}</span>
                            <small>
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleDateString("id-ID")
                                : ""}
                            </small>
                          </div>
                          <span className={statusClass(order.status)}>{order.status}</span>
                          <strong>Rp {formatRupiah(order.totalAmount)}</strong>
                          <Link to={`/order/${order.orderNumber}`} className="v2-text-link">
                            Lihat detail <ArrowRight size={13} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
              <div className="v2-account-help">
                <div>
                  <strong>Butuh bantuan dengan pesananmu?</strong>
                  <p>
                    Tim kami siap membantu setiap hari, 08.00–16.00 WIB.
                  </p>
                </div>
                <a
                  href="https://wa.me/628123456789"
                  target="_blank"
                  rel="noreferrer"
                  className="v2-text-link"
                >
                  Hubungi kami <ArrowRight size={14} />
                </a>
              </div>
            </>
          )}

          {tab === "orders" && (
            <div className="v2-panel">
              <div className="v2-panel-head">
                <h2>Pesanan saya</h2>
                <span>{orders.length} pesanan</span>
              </div>
              {loading ? (
                <p className="empty-note">Memuat pesanan...</p>
              ) : orders.length === 0 ? (
                <div className="v2-empty-inline">
                  <Package size={22} />
                  <p>Belum ada pesanan.</p>
                  <Link to="/products" className="v2-btn v2-btn-primary">
                    Mulai belanja
                  </Link>
                </div>
              ) : (
                <ul className="v2-order-list">
                  {orders.map((order) => (
                    <li key={order.orderNumber}>
                      <div>
                        <span className="order-no">#{order.orderNumber.replace(/^#/, "")}</span>
                        <small>
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString("id-ID")
                            : ""}
                        </small>
                      </div>
                      <span className={statusClass(order.status)}>{order.status}</span>
                      <strong>Rp {formatRupiah(order.totalAmount)}</strong>
                      <Link to={`/order/${order.orderNumber}`} className="v2-text-link">
                        Lihat detail <ArrowRight size={13} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {(tab === "address" || tab === "settings") && (
            <div className="v2-panel">
              <div className="v2-panel-head">
                <h2>{tab === "address" ? "Alamat pengiriman" : "Pengaturan akun"}</h2>
              </div>
              <form onSubmit={handleSave} className="checkout-form v2-account-form">
                {tab === "settings" ? (
                  <>
                    <div className="form-field">
                      <label htmlFor="acc-name">Nama lengkap</label>
                      <input
                        id="acc-name"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Nama Lengkap"
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="acc-email">Email</label>
                      <input
                        id="acc-email"
                        type="email"
                        value={user?.email || ""}
                        disabled
                        placeholder="Email"
                      />
                      <small className="field-note">Email tidak dapat diubah</small>
                    </div>
                    <div className="form-field">
                      <label htmlFor="acc-phone">No. telepon</label>
                      <input
                        id="acc-phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="No Telepon"
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="acc-password">Password baru</label>
                      <input
                        id="acc-password"
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Password baru (kosongkan bila tidak diubah)"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="form-field">
                      <label htmlFor="acc-address">Alamat lengkap</label>
                      <textarea
                        id="acc-address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Alamat"
                        rows="3"
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="acc-phone-2">No. telepon</label>
                      <input
                        id="acc-phone-2"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="No Telepon"
                      />
                    </div>
                  </>
                )}
                <button type="submit" disabled={saving} className="v2-btn v2-btn-primary">
                  <ShieldCheck size={15} />
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
