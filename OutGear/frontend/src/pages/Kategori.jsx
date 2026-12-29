import { useNavigate, Link } from "react-router-dom";
import { api } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { categoryList, categoryMeta, fallbackProducts } from "../utils/fallbackData.js";
import { getCategoryImage } from "../utils/productImages.js";
import Reveal from "../components/Reveal.jsx";
import { AlertTriangle, ArrowRight } from "../components/Icons.jsx";

function countByCategory(products) {
  return products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
}

export default function Kategori() {
  const navigate = useNavigate();
  const { data, error } = useApi(
    (signal) => api.getProducts({ limit: 100 }, { signal }),
    [],
  );

  const raw = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : null;
  const source = error ? fallbackProducts : raw || [];
  const counts = countByCategory(source);
  const activeCategories = categoryList.filter((c) => c.value);

  const goCategory = (value) => navigate(`/products?category=${value}`);

  return (
    <main className="v2-kategori-page">
      <section className="v2-page-head">
        <nav className="v2-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span>/</span>
          <span>Kategori</span>
        </nav>
        <span className="v2-eyebrow">Kategori · 06 kategori</span>
        <h1>Temukan perlengkapan sesuai cara kamu di alam.</h1>
        <p>Enam kategori, satu tujuan: perjalanan yang lebih nyaman.</p>
      </section>

      {error && (
        <div className="api-warning v2-warning">
          <AlertTriangle size={16} className="inline-icon" />
          <strong>Mode demo · data contoh.</strong> Jumlah produk yang ditampilkan
          hanyalah data contoh.
        </div>
      )}

      <section className="v2-kategori-grid">
        {activeCategories.map((cat, index) => {
          const meta = categoryMeta[cat.value];
          return (
            <Reveal key={cat.value} delay={index * 55}>
              <article
                className="v2-kategori-card"
                role="button"
                tabIndex={0}
                onClick={() => goCategory(cat.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    goCategory(cat.value);
                  }
                }}
              >
                <div className="v2-kategori-img">
                  <img
                    src={getCategoryImage(cat.value)}
                    alt={cat.label}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="v2-kategori-body">
                  <span className="v2-kategori-no">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="v2-kategori-text">
                    <h3>{cat.label}</h3>
                    <div className="v2-kategori-foot">
                      <span>{counts[cat.value] || 0} Produk</span>
                      <span className="v2-kategori-desc">· {meta?.desc}</span>
                      <ArrowRight size={16} />
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </section>
    </main>
  );
}
