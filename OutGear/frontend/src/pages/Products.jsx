import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import ProductCard from "../components/ProductCard.jsx";
import QuickView from "../components/QuickView.jsx";
import SkeletonGrid from "../components/Skeleton.jsx";
import Reveal from "../components/Reveal.jsx";
import { AlertTriangle, Package, Search } from "../components/Icons.jsx";
import { fallbackProducts, categoryList, filterProducts } from "../utils/fallbackData.js";

const SORT_OPTIONS = [
  { value: "", label: "Populer" },
  { value: "price-low", label: "Harga Sewa Terendah" },
  { value: "price-high", label: "Harga Sewa Tertinggi" },
  { value: "name-az", label: "Nama A-Z" },
  { value: "name-za", label: "Nama Z-A" },
];

function sortProducts(products, sort) {
  const list = [...products];
  switch (sort) {
    case "price-low":
      list.sort((a, b) => (a.rentPrice ?? a.buyPrice) - (b.rentPrice ?? b.buyPrice));
      break;
    case "price-high":
      list.sort((a, b) => (b.rentPrice ?? b.buyPrice) - (a.rentPrice ?? a.buyPrice));
      break;
    case "name-az":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "name-za":
      list.sort((a, b) => b.name.localeCompare(a.name));
      break;
    default:
      list.sort((a, b) => Number(b.rating ?? 4.8) - Number(a.rating ?? 4.8));
      break;
  }
  return list;
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "";
  const availableOnly = searchParams.get("available") === "1";

  const [searchDraft, setSearchDraft] = useState(q);
  const [maxPriceDraft, setMaxPriceDraft] = useState(maxPrice);
  const [availableDraft, setAvailableDraft] = useState(availableOnly);

  useEffect(() => {
    setSearchDraft(q);
    setMaxPriceDraft(maxPrice);
    setAvailableDraft(availableOnly);
  }, [q, maxPrice, availableOnly]);

  const { data, loading, error } = useApi(
    (signal) => api.getProducts({ limit: 50 }, { signal }),
    [],
  );

  const apiProducts = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : null;
  const baseProducts = error ? fallbackProducts : (apiProducts || []);

  const counts = useMemo(() => {
    return baseProducts.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});
  }, [baseProducts]);

  const products = useMemo(() => {
    const filtered = filterProducts(baseProducts, { q, category, maxPrice }).filter(
      (p) => !availableOnly || Number(p.stock ?? 0) > 0,
    );
    return sortProducts(filtered, sort);
  }, [baseProducts, q, category, maxPrice, sort, availableOnly]);

  const setFilter = (key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  };

  const applyFilters = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (searchDraft.trim()) next.set("q", searchDraft.trim());
      else next.delete("q");
      if (maxPriceDraft) next.set("maxPrice", maxPriceDraft);
      else next.delete("maxPrice");
      if (availableDraft) next.set("available", "1");
      else next.delete("available");
      return next;
    });
  };

  const sliderValue = Number(maxPriceDraft) || 100000;
  const hasFilters = q || category || maxPrice || availableOnly;

  return (
    <main className="v2-catalog-page">
      <section className="v2-page-head">
        <div>
          <nav className="v2-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span>Katalog</span>
          </nav>
          <span className="v2-eyebrow">
            Katalog · {baseProducts.length} produk
          </span>
          <h1>Pilih perlengkapan, bukan sekadar barang.</h1>
          <p>Sewa atau beli—semua sudah dirawat dan siap dibawa ke jalur.</p>
        </div>
      </section>

      {error && (
        <div className="api-warning v2-warning">
          <AlertTriangle size={16} className="inline-icon" />
          <strong>Mode demo · data contoh.</strong> Backend tidak terhubung.
          Jalankan MongoDB dan server backend lalu muat ulang halaman.
        </div>
      )}

      <section className="v2-catalog-layout">
        <aside className="v2-sidebar">
          <div className="v2-filter-block">
            <h3>Pencarian</h3>
            <div className="v2-search-field">
              <Search size={15} />
              <input
                type="text"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applyFilters();
                }}
                placeholder="Cari tenda, carrier, sepatu..."
                aria-label="Cari produk"
              />
            </div>
          </div>

          <div className="v2-filter-block">
            <h3>Kategori</h3>
            <div className="v2-category-list">
              {categoryList.map((cat) => {
                const count = cat.value ? counts[cat.value] || 0 : baseProducts.length;
                return (
                  <button
                    key={cat.value || "all"}
                    onClick={() => setFilter("category", cat.value)}
                    className={`v2-category-btn ${category === cat.value ? "active" : ""}`}
                    aria-pressed={category === cat.value}
                  >
                    <span>
                      {cat.value ? <Package size={14} /> : <span className="v2-dot" />}
                      {cat.label}
                    </span>
                    <em>({count})</em>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="v2-filter-block">
            <h3>Harga sewa</h3>
            <input
              type="range"
              min="20000"
              max="100000"
              step="5000"
              value={sliderValue}
              onChange={(e) =>
                setMaxPriceDraft(Number(e.target.value) >= 100000 ? "" : e.target.value)
              }
              aria-label="Batas harga maksimal"
            />
            <div className="v2-range-labels">
              <span>Rp20.000</span>
              <span>Rp100.000</span>
            </div>
          </div>

          <div className="v2-filter-block">
            <h3>Ketersediaan</h3>
            <label className="v2-checkbox">
              <input
                type="checkbox"
                checked={availableDraft}
                onChange={(e) => setAvailableDraft(e.target.checked)}
              />
              <span>Siap disewa</span>
            </label>
          </div>

          <button className="v2-btn v2-btn-primary v2-btn-block" onClick={applyFilters}>
            Terapkan filter
          </button>
          {hasFilters && (
            <button
              className="v2-reset-btn"
              onClick={() => {
                setSearchDraft("");
                setMaxPriceDraft("");
                setAvailableDraft(false);
                setSearchParams({});
              }}
            >
              Reset semua filter
            </button>
          )}
        </aside>

        <div className="v2-catalog-content" aria-busy={loading}>
          <div className="v2-catalog-topbar">
            <span aria-live="polite">
              <strong>{products.length}</strong> produk ditemukan
            </span>
            <div className="sort-box">
              <label htmlFor="sort-select">Urutkan:</label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => setFilter("sort", e.target.value)}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <SkeletonGrid count={6} />
          ) : products.length === 0 ? (
            <div className="v2-empty-state">
              <h3>Tidak ada produk yang cocok</h3>
              <p>Coba ubah filter atau kata pencarianmu.</p>
              <button className="v2-btn v2-btn-primary" onClick={() => setSearchParams({})}>
                Tampilkan Semua Produk
              </button>
            </div>
          ) : (
            <div className="catalog-grid v2-product-grid">
              {products.map((p, index) => (
                <Reveal key={p.id || p._id} delay={index * 45}>
                  <ProductCard product={p} onQuickView={setQuickViewProduct} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {quickViewProduct && (
        <QuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </main>
  );
}
