import { useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import { ArrowRight } from "../components/Icons.jsx";

const milestones = [
  {
    year: "2023",
    title: "OutGear lahir di Bandung",
    desc: "Dari satu ransel, satu tenda, dan lima penyewa pertama.",
  },
  {
    year: "2024",
    title: "Katalog bertambah",
    desc: "Carrier, sepatu, dan alat masak mulai masuk.",
  },
  {
    year: "2025",
    title: "Layanan sewa penuh",
    desc: "Pemesanan, pembayaran, dan pengembalian dalam satu alur.",
  },
  {
    year: "2026",
    title: "Toko dan sewa online",
    desc: "Satu tempat untuk membeli atau menyewa perlengkapan.",
  },
];

const principles = [
  {
    no: "01",
    title: "Tahan lama",
    desc: "Barang yang bertahan, bukan musiman.",
  },
  {
    no: "02",
    title: "Jujur soal kondisi",
    desc: "Kalau ada bekas, kami bilang. Tidak ada kejutan.",
  },
  {
    no: "03",
    title: "Siap dipakai",
    desc: "Dibersihkan, diperiksa, dan siap dibawa.",
  },
];

const faqItems = [
  {
    q: "Bagaimana cara menyewa alat di OutGear?",
    a: "Pilih barang, tentukan tanggal, lalu bayar. Kami siapkan sebelum pickup.",
  },
  {
    q: "Apa saja syarat sewa?",
    a: "KTP, nomor aktif, dan deposit yang dikembalikan setelah barang kembali.",
  },
  {
    q: "Apakah ada deposit?",
    a: "Ya, setiap item sewa dikenakan deposit sebesar Rp 50.000 per item. Deposit dikembalikan sepenuhnya setelah barang kembali dalam kondisi baik.",
  },
  {
    q: "Berapa lama durasi minimum sewa?",
    a: "Satu hari. Untuk ekspedisi panjang, hubungi kami untuk harga khusus.",
  },
  {
    q: "Bagaimana pengembaliannya?",
    a: "Kembalikan di toko atau kirim kembali. Kami cek kondisi bersama.",
  },
  {
    q: "Bisakah saya membeli putus alat?",
    a: "Tentu! Setiap produk memiliki harga beli putus. Klik tombol 'Beli Putus' pada halaman produk untuk langsung menambahkannya ke keranjang.",
  },
];

export default function Tentang() {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (i) => setOpenFaq((prev) => (prev === i ? null : i));

  return (
    <main className="v2-about">
      <section className="v2-about-hero">
        <nav className="v2-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Beranda</Link>
          <span>/</span>
          <span>Tentang</span>
        </nav>
        <span className="v2-eyebrow">Tentang OutGear</span>
        <h1>
          Kami percaya perjalanan terbaik dimulai dari perlengkapan yang bisa
          dipercaya.
        </h1>
        <p>
          Sejak 2023, OutGear merawat dan menyewakan perlengkapan outdoor yang
          benar-benar dipakai di jalur.
        </p>
        <span className="v2-about-location">Bandung, Indonesia</span>
      </section>

      <section className="v2-about-story">
        <Reveal>
          <div>
            <span className="v2-eyebrow">Cerita kami</span>
            <h2>The Story Behind</h2>
            <h3>Berawal dari satu tas yang tak pernah kembali.</h3>
            <p>
              Kami mulai dari satu pertanyaan sederhana: kenapa perlengkapan bagus
              sulit diakses? OutGear lahir untuk membuat perlengkapan yang layak
              dipakai bisa disewa atau dibeli tanpa drama.
            </p>
            <p>
              Sampai hari ini, setiap barang dicek, dibersihkan, dan dicatat sebelum
              berpindah tangan.
            </p>
            <span className="v2-about-sign">— Raka &amp; tim OutGear</span>
          </div>
        </Reveal>
      </section>

      <section className="v2-about-principles">
        <div className="v2-section-head">
          <div>
            <span className="v2-eyebrow">Prinsip kerja</span>
            <h2>Tiga hal yang kami pegang</h2>
          </div>
        </div>
        <div className="v2-principles-grid">
          {principles.map((p, i) => (
            <Reveal key={p.no} delay={i * 80}>
              <article className="v2-principle">
                <span className="v2-principle-no">{p.no}</span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="v2-timeline-section">
        <div className="v2-section-head">
          <div>
            <span className="v2-eyebrow">Perjalanan</span>
            <h2>Perjalanan Kami</h2>
            <p className="v2-section-sub">Dari ransel ke seluruh Indonesia.</p>
          </div>
        </div>
        <div className="v2-timeline">
          {milestones.map((m, i) => (
            <Reveal key={m.year} delay={i * 80}>
              <div className="v2-timeline-item">
                <span className="v2-timeline-year">{m.year}</span>
                <div className="v2-timeline-dot" />
                <div>
                  <strong>{m.title}</strong>
                  <p>{m.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="v2-faq-section">
        <div className="v2-section-head">
          <div>
            <span className="v2-eyebrow">FAQ</span>
            <h2>Pertanyaan yang sering muncul.</h2>
          </div>
        </div>
        <div className="faq-list v2-faq-list">
          {faqItems.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={i} className={`faq-item ${isOpen ? "open" : ""}`}>
                <button
                  className="faq-question"
                  onClick={() => toggleFaq(i)}
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <span className="faq-chevron">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="faq-answer">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="v2-cta-band">
        <div>
          <span className="v2-eyebrow">Masih ada pertanyaan?</span>
          <h2>Hubungi kami.</h2>
          <p>Tim kami siap membantu perjalananmu.</p>
        </div>
        <a
          href="https://wa.me/628123456789"
          target="_blank"
          rel="noreferrer"
          className="v2-btn v2-btn-light"
        >
          Hubungi kami <ArrowRight size={16} />
        </a>
      </section>
    </main>
  );
}
