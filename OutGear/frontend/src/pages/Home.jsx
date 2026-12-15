import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Headset,
  CreditCard,
  RefreshCcw,
  ShieldCheck,
  Star,
} from "../components/Icons.jsx";

const slides = [
  {
    eyebrow: "OutGear Outdoor Gear",
    title: "Perlengkapan Outdoor Premium untuk Petualangan Sejati",
    description:
      "Sewa atau beli tenda, carrier, sepatu, dan perlengkapan hiking berkualitas — dikurasi untuk pendaki profesional maupun pemula.",
    image:
      "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=2000",
  },
  {
    eyebrow: "Sewa & Beli Peralatan",
    title: "Tenda Lapangan Siap Menemani Setiap Ekspedisi",
    description:
      "Dari shelter hingga headlamp, semua alat dipastikan layak pakai, bersih, dan siap menemani perjalanan Anda.",
    image:
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=2000",
  },
];

const testimonials = [
  {
    name: "Rizky Pratama",
    org: "Komunitas Pendaki Bandung",
    quote:
      "Kualitas tenda dan carrier dari OutGear sangat memuaskan. Proses sewa mudah dan alat dalam kondisi prima!",
  },
  {
    name: "Sari Dewi",
    org: "Travel Blogger",
    quote:
      "Sewa jaket dan sepatu hiking di OutGear sangat praktis. Harga terjangkau dan pelayanannya ramah sekali.",
  },
  {
    name: "Ahmad Fauzi",
    org: "Mapala Universitas Indonesia",
    quote:
      "Kami rutin menyewa peralatan ekspedisi untuk kegiatan kampus. OutGear selalu menjadi andalan kami.",
  },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [currentSlide, paused]);

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  const prevSlide = () =>
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  return (
    <main>
      {/* 1. HERO SLIDER */}
      <section
        className="hero-slider"
        aria-roledescription="carousel"
        aria-label="Sorotan OutGear"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div
          className="slides-container"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div
              key={index}
              className="slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} dari ${slides.length}`}
              aria-hidden={currentSlide !== index}
              style={{ backgroundImage: `url(${slide.image})` }}
            >
              <div className="slide-content">
                <span className="slide-eyebrow">{slide.eyebrow}</span>
                <h1>{slide.title}</h1>
                <p className="slide-desc">{slide.description}</p>
                <div className="slide-actions">
                  <Link
                    to="/products"
                    className="btn-hero btn-hero-primary"
                    tabIndex={currentSlide === index ? 0 : -1}
                  >
                    Belanja Sekarang
                    <ArrowRight size={18} />
                  </Link>
                  <Link
                    to="/kategori"
                    className="btn-hero btn-hero-secondary"
                    tabIndex={currentSlide === index ? 0 : -1}
                  >
                    Jelajahi Kategori
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          className="slider-btn prev"
          onClick={prevSlide}
          aria-label="Slide sebelumnya"
        >
          <ChevronLeft size={22} />
        </button>
        <button
          className="slider-btn next"
          onClick={nextSlide}
          aria-label="Slide berikutnya"
        >
          <ChevronRight size={22} />
        </button>

        <div className="slider-dots">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`dot ${currentSlide === index ? "active" : ""}`}
              aria-label={`Ke slide ${index + 1}`}
              aria-current={currentSlide === index}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </section>

      {/* 2. WELCOME FEATURES (4 IKON) */}
      <Reveal>
        <section className="features-bar">
          <div className="feature-item">
            <span className="feature-icon">
              <ShieldCheck size={28} />
            </span>
            <h4>
              Garansi Tas
              <br />
              Seumur Hidup
            </h4>
          </div>

          <div className="feature-item">
            <span className="feature-icon">
              <CreditCard size={28} />
            </span>
            <h4>
              Pembayaran
              <br />
              Mudah
            </h4>
          </div>

          <div className="feature-item">
            <span className="feature-icon">
              <RefreshCcw size={28} />
            </span>
            <h4>
              Kemudahan
              <br />
              Penukaran
            </h4>
          </div>

          <div className="feature-item">
            <span className="feature-icon">
              <Headset size={28} />
            </span>
            <h4>Fast Respon</h4>
          </div>
        </section>
      </Reveal>

      {/* 3. TEASER KATEGORI & TENTANG */}
      <section className="home-teaser">
        <Reveal delay={0} direction="left">
          <article className="teaser-card">
            <span className="teaser-index">01</span>
            <span className="teaser-eyebrow">Katalog</span>
            <h3>Jelajahi Berbagai Kategori</h3>
            <p>
              Tenda, carrier, sepatu, kompor, jaket, hingga headlamp — semua
              tersedia untuk disewa atau dibeli.
            </p>
            <Link to="/kategori" className="teaser-link">
              Lihat Semua Kategori
              <ArrowRight size={16} />
            </Link>
          </article>
        </Reveal>
        <Reveal delay={120} direction="right">
          <article className="teaser-card alt">
            <span className="teaser-index">02</span>
            <span className="teaser-eyebrow">Perusahaan</span>
            <h3>Kenali OutGear Lebih Dekat</h3>
            <p>
              Cerita, visi, dan misi kami untuk menjadi kekuatan industri
              outdoor Indonesia.
            </p>
            <Link to="/tentang" className="teaser-link">
              Tentang Kami
              <ArrowRight size={16} />
            </Link>
          </article>
        </Reveal>
      </section>

      {/* 4. TESTIMONIALS */}
      <section className="testimonial-section">
        <Reveal>
          <div className="section-heading">
            <span className="section-eyebrow">Testimoni</span>
            <h2 className="section-title">Mereka Yang Mempercayai Kami</h2>
          </div>
        </Reveal>
        <div className="testimonial-grid">
          {testimonials.map((t, i) => (
            <Reveal key={i} delay={i * 120} direction="up">
              <article className="testimonial-card">
                <div
                  className="testimonial-stars"
                  aria-label="5 dari 5 bintang"
                >
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      size={15}
                      fill="currentColor"
                      strokeWidth={1.5}
                    />
                  ))}
                </div>
                <p className="testimonial-text">{t.quote}</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <strong className="testimonial-name">{t.name}</strong>
                    <span className="testimonial-org">{t.org}</span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
