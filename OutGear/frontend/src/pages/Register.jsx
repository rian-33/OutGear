import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../components/Toast.jsx";
import { ArrowRight } from "../components/Icons.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name?.trim()) newErrors.name = "Nama lengkap wajib diisi";
    if (!formData.email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      newErrors.email = "Email tidak valid";
    if (!formData.password || formData.password.length < 8)
      newErrors.password = "Password minimal 8 karakter";
    return Object.keys(newErrors).length === 0 ? null : newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const ne = { ...prev };
        delete ne[name];
        return ne;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (validationErrors) return setErrors(validationErrors);

    try {
      setLoading(true);
      await register(formData);
      showToast("Akun berhasil dibuat!", "success");
      navigate("/account");
    } catch (error) {
      showToast(`Pendaftaran gagal: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="v2-auth-page">
      <section className="v2-auth-panel">
        <Link to="/" className="v2-auth-brand">
          Out<strong>Gear</strong>
        </Link>
        <div className="v2-auth-panel-copy">
          <span className="v2-eyebrow">Lingkaran Outgear</span>
          <h2>Temukan barang yang tepat untuk rencana akhir pekanmu.</h2>
          <p>
            Dari sepatu yang sudah teruji di jalur sampai carrier yang nyaman
            dipakai seharian.
          </p>
          <blockquote className="v2-auth-quote">
            “Peralatan yang tepat membuat perjalanan terasa lebih dekat.”
          </blockquote>
        </div>
        <span className="v2-auth-panel-foot">Bandung, Indonesia</span>
      </section>

      <section className="v2-auth-form-wrap">
        <div className="v2-auth-card wide">
          <nav className="v2-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span>Daftar</span>
          </nav>
          <span className="v2-eyebrow">Daftar</span>
          <h1>Mulai dari sini.</h1>
          <p className="auth-subtitle">
            Buat akun untuk menyimpan perlengkapan, melacak pesanan, dan menyewa
            lebih cepat.
          </p>

          <form onSubmit={handleSubmit} className="checkout-form v2-auth-form">
            <div className="form-field">
              <label htmlFor="reg-name">Nama lengkap</label>
              <input
                id="reg-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Nama Lengkap"
                className={errors.name ? "input-error" : ""}
              />
              {errors.name && <small className="error-text">{errors.name}</small>}
            </div>
            <div className="form-field">
              <label htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className={errors.email ? "input-error" : ""}
              />
              {errors.email && <small className="error-text">{errors.email}</small>}
            </div>
            <div className="form-field">
              <label htmlFor="reg-password">Kata sandi</label>
              <input
                id="reg-password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password minimal 8 karakter"
                className={errors.password ? "input-error" : ""}
              />
              {errors.password && <small className="error-text">{errors.password}</small>}
            </div>

            <p className="v2-auth-disclaimer">
              Dengan mendaftar, kamu setuju pada syarat dan kebijakan privasi
              OutGear.
            </p>

            <button type="submit" disabled={loading} className="v2-btn v2-btn-primary v2-btn-block">
              {loading ? "Memproses..." : "Buat akun"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="auth-footer">
            Sudah punya akun?{" "}
            <Link to="/login" className="auth-link">
              Masuk →
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
