import { useState } from "react";
import {
  Check,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  TikTok,
  Youtube,
} from "./Icons.jsx";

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
    <footer className="footer-complex">
      <div className="footer-top">
        <div className="footer-brand-block">
          <span className="logo-text">
            Out<strong>Gear</strong>
          </span>
          <p className="footer-tagline">
            Peralatan outdoor premium untuk setiap petualangan — sewa atau beli
            dengan kualitas yang bisa diandalkan.
          </p>
          <div className="footer-hours">
            <Clock size={17} />
            <div>
              <strong>Jam Operasional</strong>
              <span>Senin–Jumat 08.00–16.00 · Sabtu 08.00–13.00 WIB</span>
            </div>
          </div>
        </div>

        <div className="footer-newsletter">
          <h3>Dapatkan Info Promo & Produk Terbaru</h3>
          <p>Berlangganan newsletter untuk diskon eksklusif dan tips outdoor.</p>
          {subscribed ? (
            <p className="newsletter-success" role="status" aria-live="polite">
              <Check size={16} />
              Terima kasih, langganan berhasil!
            </p>
          ) : (
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email Anda"
                aria-label="Email untuk newsletter"
                required
              />
              <button type="submit" className="newsletter-btn">
                Berlangganan
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="footer-grid">
        <div className="footer-links">
          <h4>Informasi</h4>
          <a href="#">Syarat & Ketentuan Garansi</a>
          <a href="#">FAQ Point</a>
          <a href="#">Kebijakan Privasi</a>
        </div>

        <div className="footer-links">
          <h4>Layanan</h4>
          <a href="#">Pengiriman</a>
          <a href="#">Pengembalian</a>
          <a href="#">Garansi</a>
          <a href="#">Lacak Pesanan</a>
        </div>

        <div className="footer-contact">
          <h4>Hubungi Kami</h4>
          <a href="#">
            <MessageCircle size={16} />
            WhatsApp Kami
          </a>
          <a href="mailto:support@outgear.com">
            <Mail size={16} />
            support@outgear.com
          </a>
          <span className="footer-address">
            <MapPin size={16} />
            Bandung, Jawa Barat
          </span>
        </div>

        <div className="footer-social">
          <h4>Ikuti Kami</h4>
          <div className="footer-social-row">
            <a href="#" aria-label="YouTube">
              <Youtube size={18} />
            </a>
            <a href="#" aria-label="Instagram">
              <Instagram size={18} />
            </a>
            <a href="#" aria-label="Facebook">
              <Facebook size={18} />
            </a>
            <a href="#" aria-label="TikTok">
              <TikTok size={18} />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>Copyright 2026 © OutGear Outdoor. All Rights Reserved.</span>
        <div className="footer-payments" aria-label="Metode pembayaran">
          <span>Visa</span>
          <span>Mastercard</span>
          <span>BCA</span>
          <span>Mandiri</span>
          <span>GoPay</span>
          <span>OVO</span>
        </div>
      </div>
    </footer>
  );
}
