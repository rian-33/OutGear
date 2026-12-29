import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Clock, Instagram, Mail, MapPin, TikTok, Youtube } from "./Icons.jsx";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className="v2-footer">
      <div className="v2-footer-top">
        <div className="v2-footer-brand">
          <span className="v2-footer-logo">
            Out<strong>Gear</strong>
          </span>
          <p>
            Peralatan outdoor yang diuji di jalur sebenarnya. Sewa atau beli,
            tanpa drama.
          </p>
        </div>

        <div className="v2-footer-news">
          <h4>Surat dari lapangan.</h4>
          <p>Promo, cerita, dan catatan perlengkapan—sebulan sekali.</p>
          {subscribed ? (
            <p className="v2-newsletter-success" role="status" aria-live="polite">
              <Check size={16} /> Terima kasih, langganan berhasil!
            </p>
          ) : (
            <form onSubmit={handleSubscribe}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email kamu"
                aria-label="Email untuk newsletter"
                required
              />
              <button type="submit">Berlangganan</button>
            </form>
          )}
        </div>

        <div className="v2-footer-col">
          <h4>Jelajahi</h4>
          <Link to="/products">Katalog</Link>
          <Link to="/kategori">Kategori</Link>
          <Link to="/tentang">Tentang</Link>
          <Link to="/account">Lacak pesanan</Link>
        </div>

        <div className="v2-footer-col">
          <h4>Bantuan</h4>
          <Link to="/tentang">Garansi</Link>
          <Link to="/tentang">Pengembalian</Link>
          <Link to="/tentang">FAQ</Link>
          <a href="mailto:support@outgear.id">Hubungi kami</a>
        </div>

        <div className="v2-footer-col">
          <h4>Kontak</h4>
          <a href="https://wa.me/628123456789" target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <a href="mailto:support@outgear.id">
            <Mail size={14} /> support@outgear.id
          </a>
          <span className="v2-footer-static">
            <MapPin size={14} /> Bandung, Indonesia
          </span>
        </div>

        <div className="v2-footer-col">
          <h4>Ikuti</h4>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
          >
            <Instagram size={14} /> Instagram
          </a>
          <a
            href="https://tiktok.com"
            target="_blank"
            rel="noreferrer"
            aria-label="TikTok"
          >
            <TikTok size={14} /> TikTok
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
          >
            <Youtube size={14} /> YouTube
          </a>
        </div>
      </div>

      <div className="v2-footer-bottom">
        <span>© 2026 OutGear Outdoor. Semua hak dilindungi.</span>
        <div className="v2-footer-hours">
          <Clock size={14} />
          <span>Senin–Jumat, 08.00–16.00 WIB</span>
        </div>
      </div>
    </footer>
  );
}
