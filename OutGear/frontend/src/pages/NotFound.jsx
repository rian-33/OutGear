import { Link } from "react-router-dom";
import { ArrowRight } from "../components/Icons.jsx";

export default function NotFound() {
  return (
    <main className="v2-not-found">
      <span className="v2-eyebrow">Jalur tidak ditemukan</span>
      <span className="v2-not-found-code">404</span>
      <h1>Halaman ini tidak ada di peta.</h1>
      <p>Mungkin tautannya berubah, atau kamu mengambil jalur yang belum kami buka.</p>
      <div className="v2-hero-actions">
        <Link to="/" className="v2-btn v2-btn-primary">
          Kembali ke beranda <ArrowRight size={16} />
        </Link>
        <Link to="/products" className="v2-btn v2-btn-ghost">
          Lihat katalog
        </Link>
      </div>
      <span className="v2-not-found-coords">06°54′ S / 107°36′ E</span>
      <div className="v2-not-found-meta">
        <span>OUTGEAR</span>
        <span>/</span>
        <span>ERROR 404</span>
      </div>
    </main>
  );
}
