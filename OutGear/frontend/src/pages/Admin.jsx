import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { useToast } from "../components/Toast.jsx";
import { formatRupiah } from "../utils/productImages.js";
import { getCategoryLabel } from "../utils/fallbackData.js";
import { Search } from "../components/Icons.jsx";

const EMPTY_PRODUCT = {
  name: "",
  code: "",
  category: "tenda",
  buyPrice: "",
  rentPrice: "",
  stock: "",
  description: "",
};

const ORDER_STATUSES = [
  "Menunggu Pembayaran",
  "Diproses",
  "Dikirim",
  "Selesai",
  "Dibatalkan",
];

const NAV_ITEMS = [
  { id: "summary", label: "Ringkasan" },
  { id: "products", label: "Produk" },
  { id: "orders", label: "Pesanan" },
  { id: "customers", label: "Pelanggan" },
  { id: "settings", label: "Pengaturan" },
];

const PAGE_SIZE = 6;

function productCode(product) {
  return product.code || `OG-${String(product.id || "ITEM").slice(0, 3).toUpperCase()}`;
}

export default function Admin() {
  const { showToast } = useToast();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [view, setView] = useState(() => (pathname.includes("/orders") ? "orders" : "products"));
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [productSearch, setProductSearch] = useState("");
  const [productCategory, setProductCategory] = useState("all");
  const [productPage, setProductPage] = useState(1);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderPage, setOrderPage] = useState(1);

  useEffect(() => {
    setView(pathname.includes("/orders") ? "orders" : "products");
  }, [pathname]);

  const refresh = () => setRefreshKey((k) => k + 1);

  const productsQuery = useApi((signal) => api.getProducts({ limit: 100 }, { signal }), [refreshKey]);
  const ordersQuery = useApi((signal) => api.getAllOrders({ limit: 100 }, { signal }), [refreshKey]);
  const customersQuery = useApi(
    (signal) => {
      if (view !== "customers") return Promise.resolve({ data: [] });
      return api.getCustomers({ signal });
    },
    [refreshKey, view],
  );

  const products = productsQuery.data?.data || [];
  const orders = ordersQuery.data?.data || [];
  const customers = customersQuery.data?.data || [];

  const lowStockCount = products.filter((p) => Number(p.stock) <= 3).length;
  const activeRentals = orders.filter((o) => ["Diproses", "Dikirim"].includes(o.status)).length;
  const todayOrders = orders.filter((o) => {
    const d = new Date(o.createdAt);
    const now = new Date();
    return (
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear()
    );
  }).length;
  const completedOrders = orders.filter((o) => o.status === "Selesai").length;
  const inTransitOrders = orders.filter((o) => o.status === "Dikirim").length;

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategory !== "all" && p.category !== productCategory) return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        productCode(p).toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productCategory]);

  const pagedProducts = filteredProducts.slice(
    (productPage - 1) * PAGE_SIZE,
    productPage * PAGE_SIZE,
  );
  const productPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber?.toLowerCase().includes(q) ||
        o.customer?.name?.toLowerCase().includes(q),
    );
  }, [orders, orderSearch]);

  const pagedOrders = filteredOrders.slice(
    (orderPage - 1) * PAGE_SIZE,
    orderPage * PAGE_SIZE,
  );
  const orderPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));

  const goView = (id) => {
    setView(id);
    if (id === "orders") navigate("/admin/orders");
    else if (pathname !== "/admin") navigate("/admin");
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const startEdit = (product) => {
    setEditingId(product.id || product._id);
    setForm({
      name: product.name || "",
      code: product.code || "",
      category: product.category || "tenda",
      buyPrice: product.buyPrice ?? "",
      rentPrice: product.rentPrice ?? "",
      stock: product.stock ?? "",
      description: product.description || "",
    });
    setShowForm(true);
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      code: form.code || undefined,
      buyPrice: Number(form.buyPrice),
      rentPrice: Number(form.rentPrice),
      stock: Number(form.stock),
    };
    try {
      setSaving(true);
      if (editingId) {
        await api.updateProduct(editingId, payload);
        showToast("Produk diperbarui", "success");
      } else {
        await api.createProduct(payload);
        showToast("Produk ditambahkan", "success");
      }
      resetForm();
      refresh();
    } catch (error) {
      showToast(`Gagal menyimpan: ${error.message}`, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Hapus produk ini?")) return;
    try {
      await api.deleteProduct(id);
      showToast("Produk dihapus", "success");
      if (editingId === id) resetForm();
      refresh();
    } catch (error) {
      showToast(`Gagal menghapus: ${error.message}`, "error");
    }
  };

  const handleChangeStatus = async (orderNo, status) => {
    try {
      await api.updateOrderStatus(orderNo, status);
      showToast(`Status ${orderNo} diperbarui`, "success");
      refresh();
    } catch (error) {
      showToast(`Gagal ubah status: ${error.message}`, "error");
    }
  };

  const exportOrdersCsv = () => {
    const header = ["No. Pesanan", "Pelanggan", "Email", "Total", "Status", "Tanggal"];
    const rows = filteredOrders.map((o) => [
      o.orderNumber,
      o.customer?.name || "",
      o.customer?.email || "",
      o.totalAmount,
      o.status,
      o.createdAt ? new Date(o.createdAt).toLocaleDateString("id-ID") : "",
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "outgear-pesanan.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="v2-admin-page">
      <aside className="v2-admin-sidebar">
        <Link to="/" className="v2-admin-brand">
          Out<strong>Gear</strong>
          <span>Admin Console</span>
        </Link>
        <nav className="v2-admin-nav" aria-label="Navigasi admin">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? "active" : ""}
              onClick={() => goView(item.id)}
            >
              {item.label}
              {item.id === "products" && <em>{products.length}</em>}
              {item.id === "orders" && <em>{orders.length}</em>}
            </button>
          ))}
        </nav>
        <Link to="/" className="v2-admin-back">← Kembali ke toko</Link>
      </aside>

      <section className="v2-admin-content">
        {view === "products" && (
          <>
            <header className="v2-admin-head">
              <div>
                <span className="v2-eyebrow">Katalog</span>
                <h1>Produk</h1>
                <p>Kelola stok, harga, dan status tayang perlengkapan OutGear.</p>
              </div>
              <button
                className="v2-btn v2-btn-primary"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_PRODUCT);
                  setShowForm(true);
                }}
              >
                + Tambah produk
              </button>
            </header>

            <div className="v2-admin-stats">
              <article>
                <span>Total produk</span>
                <strong>{products.length}</strong>
              </article>
              <article>
                <span>Stok rendah</span>
                <strong>{lowStockCount}</strong>
              </article>
              <article>
                <span>Sedang disewa</span>
                <strong>{activeRentals}</strong>
              </article>
            </div>

            {showForm && (
              <section className="v2-panel v2-admin-form-panel">
                <div className="v2-panel-head">
                  <h2>{editingId ? "Edit Produk" : "Tambah Produk"}</h2>
                  <button className="v2-text-link" onClick={resetForm}>Tutup</button>
                </div>
                <form onSubmit={handleSubmitProduct} className="checkout-form v2-form-grid">
                  <div className="form-field">
                    <label htmlFor="adm-name">Nama produk</label>
                    <input id="adm-name" type="text" name="name" value={form.name} onChange={handleChange} placeholder="Nama Produk" required />
                  </div>
                  <div className="form-field">
                    <label htmlFor="adm-code">Kode produk</label>
                    <input id="adm-code" type="text" name="code" value={form.code} onChange={handleChange} placeholder="OG-TND-002" />
                  </div>
                  <div className="form-field">
                    <label htmlFor="adm-category">Kategori</label>
                    <select id="adm-category" name="category" value={form.category} onChange={handleChange} className="checkout-select">
                      <option value="tenda">Tenda</option>
                      <option value="tas">Tas / Carrier</option>
                      <option value="sepatu">Sepatu</option>
                      <option value="peralatan">Peralatan / Kompor</option>
                      <option value="jaket">Jaket</option>
                      <option value="lampu">Lampu / Headlamp</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="adm-rent">Harga sewa / hari</label>
                    <input id="adm-rent" type="number" name="rentPrice" value={form.rentPrice} onChange={handleChange} placeholder="Harga Sewa / hari" required />
                  </div>
                  <div className="form-field">
                    <label htmlFor="adm-buy">Harga beli</label>
                    <input id="adm-buy" type="number" name="buyPrice" value={form.buyPrice} onChange={handleChange} placeholder="Harga Beli" required />
                  </div>
                  <div className="form-field">
                    <label htmlFor="adm-stock">Stok</label>
                    <input id="adm-stock" type="number" name="stock" value={form.stock} onChange={handleChange} placeholder="Stok" required />
                  </div>
                  <div className="form-field full">
                    <label htmlFor="adm-desc">Deskripsi</label>
                    <textarea id="adm-desc" name="description" value={form.description} onChange={handleChange} placeholder="Deskripsi (opsional)" rows="3" />
                  </div>
                  <div className="admin-form-actions full">
                    <button type="submit" disabled={saving} className="v2-btn v2-btn-primary">
                      {saving ? "Menyimpan..." : editingId ? "Update Produk" : "Tambah Produk"}
                    </button>
                    {editingId && (
                      <button type="button" className="v2-btn v2-btn-ghost" onClick={resetForm}>
                        Batal Edit
                      </button>
                    )}
                  </div>
                </form>
              </section>
            )}

            <section className="v2-panel v2-admin-table-panel">
              <div className="v2-panel-head">
                <h2>Daftar produk</h2>
              </div>
              <div className="v2-admin-toolbar">
                <div className="v2-search-field">
                  <Search size={15} />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => {
                      setProductSearch(e.target.value);
                      setProductPage(1);
                    }}
                    placeholder="Cari produk..."
                    aria-label="Cari produk admin"
                  />
                </div>
                <select
                  value={productCategory}
                  onChange={(e) => {
                    setProductCategory(e.target.value);
                    setProductPage(1);
                  }}
                  className="checkout-select"
                  aria-label="Filter kategori admin"
                >
                  <option value="all">Semua kategori</option>
                  <option value="tenda">Tenda</option>
                  <option value="tas">Tas / Carrier</option>
                  <option value="sepatu">Sepatu</option>
                  <option value="peralatan">Peralatan</option>
                  <option value="jaket">Jaket</option>
                  <option value="lampu">Lampu</option>
                </select>
              </div>

              {productsQuery.loading ? (
                <div className="page-state"><div className="spinner"></div></div>
              ) : (
                <div className="v2-table-wrap">
                  <table className="v2-admin-table">
                    <thead>
                      <tr>
                        <th>Produk</th>
                        <th>Kategori</th>
                        <th>Harga</th>
                        <th>Stok</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedProducts.map((product) => {
                        const stock = Number(product.stock ?? 0);
                        const low = stock <= 3;
                        return (
                          <tr key={product.id || product._id}>
                            <td>
                              <strong>{product.name}</strong>
                              <small className="v2-mono">{productCode(product)}</small>
                            </td>
                            <td>{getCategoryLabel(product.category)}</td>
                            <td>Rp {formatRupiah(product.buyPrice)}</td>
                            <td>{stock}</td>
                            <td>
                              <span className={`v2-status-pill ${low ? "low" : "ok"}`}>
                                {low ? "STOK RENDAH" : "AKTIF"}
                              </span>
                            </td>
                            <td className="table-actions">
                              <button onClick={() => startEdit(product)}>Edit</button>
                              <button onClick={() => handleDeleteProduct(product.id || product._id)}>Hapus</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {filteredProducts.length === 0 && (
                    <p className="empty-note">Produk tidak ditemukan.</p>
                  )}
                </div>
              )}

              <div className="v2-pagination">
                <span>Menampilkan {pagedProducts.length} dari {filteredProducts.length} produk</span>
                <div>
                  <button disabled={productPage <= 1} onClick={() => setProductPage((p) => p - 1)}>←</button>
                  <span>{productPage} / {productPages}</span>
                  <button disabled={productPage >= productPages} onClick={() => setProductPage((p) => p + 1)}>→</button>
                </div>
              </div>
            </section>
          </>
        )}

        {view === "orders" && (
          <>
            <header className="v2-admin-head">
              <div>
                <span className="v2-eyebrow">Pesanan</span>
                <h1>Pesanan</h1>
                <p>Pantau pembayaran, pengiriman, dan pengembalian.</p>
              </div>
              <button className="v2-btn v2-btn-outline" onClick={exportOrdersCsv}>
                Ekspor CSV
              </button>
            </header>

            <div className="v2-admin-stats">
              <article>
                <span>Hari ini</span>
                <strong>{todayOrders}</strong>
              </article>
              <article>
                <span>Dalam perjalanan</span>
                <strong>{inTransitOrders}</strong>
              </article>
              <article>
                <span>Selesai</span>
                <strong>{completedOrders}</strong>
              </article>
            </div>

            <section className="v2-panel v2-admin-table-panel">
              <div className="v2-panel-head">
                <h2>Semua pesanan</h2>
              </div>
              <div className="v2-admin-toolbar">
                <div className="v2-search-field">
                  <Search size={15} />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => {
                      setOrderSearch(e.target.value);
                      setOrderPage(1);
                    }}
                    placeholder="Cari pesanan atau nama..."
                    aria-label="Cari pesanan"
                  />
                </div>
              </div>

              {ordersQuery.loading ? (
                <div className="page-state"><div className="spinner"></div></div>
              ) : (
                <div className="v2-table-wrap">
                  <table className="v2-admin-table">
                    <thead>
                      <tr>
                        <th>Pesanan</th>
                        <th>Pelanggan</th>
                        <th>Tanggal</th>
                        <th>Item</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedOrders.map((order) => (
                        <tr key={order.orderNumber}>
                          <td className="v2-mono">{order.orderNumber}</td>
                          <td>
                            <strong>{order.customer?.name}</strong>
                            <small>{order.customer?.email}</small>
                          </td>
                          <td>
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString("id-ID", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "-"}
                          </td>
                          <td>{order.items?.length || 0} item</td>
                          <td>Rp {formatRupiah(order.totalAmount)}</td>
                          <td>
                            <select
                              value={order.status}
                              onChange={(e) => handleChangeStatus(order.orderNumber, e.target.value)}
                              className="checkout-select v2-status-select"
                              aria-label={`Status ${order.orderNumber}`}
                            >
                              {ORDER_STATUSES.map((status) => (
                                <option key={status} value={status}>{status}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <Link to={`/order/${order.orderNumber}`} className="order-detail-link">
                              Lihat
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredOrders.length === 0 && (
                    <p className="empty-note">Belum ada pesanan.</p>
                  )}
                </div>
              )}

              <div className="v2-pagination">
                <span>Menampilkan {pagedOrders.length} dari {filteredOrders.length} pesanan</span>
                <div>
                  <button disabled={orderPage <= 1} onClick={() => setOrderPage((p) => p - 1)}>←</button>
                  <span>{orderPage} / {orderPages}</span>
                  <button disabled={orderPage >= orderPages} onClick={() => setOrderPage((p) => p + 1)}>→</button>
                </div>
              </div>
            </section>
          </>
        )}

        {view === "customers" && (
          <>
            <header className="v2-admin-head">
              <div>
                <nav className="v2-breadcrumb" aria-label="Breadcrumb">
                  <Link to="/admin">Admin</Link>
                  <span>/</span>
                  <span>Pelanggan</span>
                </nav>
                <h1>Pelanggan</h1>
              </div>
            </header>
            <section className="v2-panel v2-admin-table-panel">
              {customersQuery.loading ? (
                <div className="page-state"><div className="spinner"></div></div>
              ) : customers.length === 0 ? (
                <p className="empty-note">Belum ada data pelanggan.</p>
              ) : (
                <div className="v2-table-wrap">
                  <table className="v2-admin-table">
                    <thead>
                      <tr>
                        <th>Nama</th>
                        <th>Email</th>
                        <th>Telepon</th>
                        <th>Pesanan</th>
                        <th>Total belanja</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((c) => (
                        <tr key={c._id}>
                          <td><strong>{c.name}</strong></td>
                          <td>{c.email || "-"}</td>
                          <td>{c.phone || "-"}</td>
                          <td>{c.orders}</td>
                          <td>Rp {formatRupiah(c.totalSpent)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {view === "summary" && (
          <>
            <header className="v2-admin-head">
              <div>
                <h1>Ringkasan</h1>
                <p>Gambaran singkat operasional OutGear.</p>
              </div>
            </header>
            <div className="v2-admin-stats four">
              <article><span>Total produk</span><strong>{products.length}</strong></article>
              <article><span>Stok rendah</span><strong>{lowStockCount}</strong></article>
              <article><span>Sedang disewa</span><strong>{activeRentals}</strong></article>
              <article><span>Total pesanan</span><strong>{orders.length}</strong></article>
            </div>
            <section className="v2-panel">
              <div className="v2-panel-head">
                <h2>Pesanan terbaru</h2>
                <button className="v2-text-link" onClick={() => goView("orders")}>Kelola pesanan</button>
              </div>
              <ul className="v2-order-list">
                {orders.slice(0, 5).map((o) => (
                  <li key={o.orderNumber}>
                    <span className="order-no">{o.orderNumber}</span>
                    <span>{o.customer?.name}</span>
                    <strong>Rp {formatRupiah(o.totalAmount)}</strong>
                    <span className="v2-status-pill ok">{o.status}</span>
                  </li>
                ))}
                {orders.length === 0 && <li><span>Belum ada pesanan.</span></li>}
              </ul>
            </section>
          </>
        )}

        {view === "settings" && (
          <>
            <header className="v2-admin-head">
              <div><h1>Pengaturan</h1></div>
            </header>
            <section className="v2-panel">
              <div className="v2-panel-head"><h2>Toko OutGear</h2></div>
              <p className="empty-note">
                Pengaturan toko (alamat, jam operasional, kode promo) dikelola melalui
                konfigurasi backend. Kode promo aktif saat ini: <strong>OUTGEAR10</strong> (10%, maks Rp 50.000).
              </p>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
