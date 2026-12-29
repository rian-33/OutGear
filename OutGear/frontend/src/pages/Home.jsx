import { useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import ProductCard from "../components/ProductCard.jsx";
import QuickView from "../components/QuickView.jsx";
import { api } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import { fallbackProducts } from "../utils/fallbackData.js";
import { getCategoryImage } from "../utils/productImages.js";
import {
  ArrowRight,
  Check,
  CreditCard,
  Headset,
  RefreshCcw,
  ShieldCheck,
} from "../components/Icons.jsx";

const stats = [
  { value: "120+", label: "produk teruji" },
  { value: "4.9", label: "rating penyewa" },
  { value: "24j", label: "respon tim" },
];

const features = [
  {
    icon: <ShieldCheck size={22} />,
    no: "01",
    title: "Garansi seumur hidup",
    desc: "Untuk setiap tas dan carrier.",
  },
  {
    icon: <CreditCard size={22} />,
    no: "02",
    title: "Pembayaran fleksibel",
    desc: "Transfer, QRIS, atau e-wallet.",
  },
  {
    icon: <RefreshCcw size={22} />,
    no: "03",
    title: "Penukaran mudah",
    desc: "Tujuh hari setelah sewa.",
  },
  {
    icon: <Headset size={22} />,
    no: "04",
    title: "Respon cepat",
    desc: "Tim kami siap membantu.",
  },
];

const fieldNotes = [
  "Diuji di jalur nyata, bukan di ruang rapat.",
  "Dirawat sebelum dan sesudah setiap sewa.",
  "Dipilih untuk iklim Indonesia.",
];

export default function Home() {
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const { data, error } = useApi(
    (signal) => api.getProducts({ limit: 3 }, { signal }),
    [],
  );
  const raw = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : null;
  const products = raw && raw.length > 0 ? raw.slice(0, 3) : error ? fallbackProducts.slice(0, 3) : [];

  return (
    <main className="v2-home">
      <section className="v2-hero">
        <div className="v2-hero-copy">
          <span className="v2-eyebrow">Sejak 2023 · Diuji di jalur nyata</span>
          <h1>
            Perlengkapan untuk perjalanan yang <em>lebih jauh.</em>
          </h1>
          <p className="v2-hero-desc">
            Tenda, carrier, dan alas kaki yang siap menemani setiap jalur—dipilih,
            dirawat, dan diuji oleh orang yang benar-benar mendaki.
          </p>
          <div className="v2-hero-actions">
            <Link to="/products" className="v2-btn v2-btn-primary">
              Jelajahi katalog <ArrowRight size={16} />
            </Link>
            <Link to="/tentang" className="v2-btn v2-btn-ghost">
              Cara menyewa →
            </Link>
          </div>
        </div>

        <div className="v2-hero-visual">
          <div className="v2-hero-image-wrap">
            <img
              src={getCategoryImage("tenda")}
              alt="Tenda gunung siap untuk ekspedisi"
            />
            <span className="v2-hero-tag top">Paling dicari</span>
            <span className="v2-hero-tag bottom">
              <Check size={13} /> Gratis pemasangan tenda
            </span>
          </div>
          <div className="v2-hero-card">
            <span className="v2-hero-card-label">Tenda · 2 Person</span>
            <strong>Tenda 2 Person Premium</strong>
            <span className="v2-hero-card-price">
              Sewa Rp60.000 / hari · Beli Rp850.000
            </span>
            <Link to="/product/tenda-2p" className="v2-hero-card-link">
              Lihat detail <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      <section className="v2-stats" aria-label="Statistik OutGear">
        {stats.map((s) => (
          <div key={s.label} className="v2-stat">
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      <Reveal>
        <section className="v2-features">
          {features.map((f) => (
            <article key={f.title} className="v2-feature">
              <span className="v2-feature-icon">{f.icon}</span>
              <span className="v2-feature-no">{f.no}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </article>
          ))}
        </section>
      </Reveal>

      <section className="v2-section">
        <Reveal>
          <div className="v2-section-head">
            <div>
              <span className="v2-eyebrow">Katalog pilihan</span>
              <h2>Perlengkapan yang layak dibawa.</h2>
            </div>
            <Link to="/products" className="v2-text-link">
              Lihat semua <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>
        {products.length > 0 && (
          <div className="catalog-grid v2-home-grid">
            {products.map((p, index) => (
              <Reveal key={p.id || p._id} delay={index * 60}>
                <ProductCard product={p} onQuickView={setQuickViewProduct} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <Reveal>
        <section className="v2-editorial">
          <div className="v2-editorial-copy">
            <span className="v2-eyebrow">Catatan dari lapangan</span>
            <h2>Barang bagus tidak perlu banyak bicara. Ia bekerja.</h2>
            <p>
              Kami memilih perlengkapan dari bahan yang tahan cuaca, mudah dirawat,
              dan tidak membebani perjalanan.
            </p>
            <Link to="/tentang" className="v2-btn v2-btn-light">
              Baca filosofi kami <ArrowRight size={16} />
            </Link>
          </div>
          <div className="v2-editorial-list">
            {fieldNotes.map((note, index) => (
              <div key={note} className="v2-editorial-item">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{note}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {quickViewProduct && (
        <QuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </main>
  );
}
