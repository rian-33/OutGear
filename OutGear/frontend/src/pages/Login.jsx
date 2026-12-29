import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../components/Toast.jsx";
import { ArrowRight } from "../components/Icons.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      newErrors.email = "Email tidak valid";
    if (!formData.password?.trim()) newErrors.password = "Password wajib diisi";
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
      await login(formData);
      showToast("Login berhasil!", "success");
      navigate(location.state?.from || "/account");
    } catch (error) {
      showToast(`Login gagal: ${error.message}`, "error");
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
          <span className="v2-eyebrow">Outgear Member</span>
          <h2>Satu akun untuk semua perjalanan.</h2>
          <p>
            Simpan riwayat sewa, atur pengiriman, dan lanjutkan pesanan tanpa
            mengulang data.
          </p>
          <div className="v2-auth-stats">
            <div>
              <strong>12.000</strong>
              <span>penyewa</span>
            </div>
            <div>
              <strong>4.8 / 5</strong>
              <span>rating</span>
            </div>
            <div>
              <strong>24 jam</strong>
              <span>respons</span>
            </div>
          </div>
        </div>
        <span className="v2-auth-panel-foot">Bandung, Indonesia</span>
      </section>

      <section className="v2-auth-form-wrap">
        <div className="v2-auth-card">
          <nav className="v2-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Beranda</Link>
            <span>/</span>
            <span>Masuk</span>
          </nav>
          <span className="v2-eyebrow">Masuk</span>
          <h1>Lanjutkan perjalanan.</h1>
          <p className="auth-subtitle">
            Masuk untuk melihat pesanan dan menyimpan perlengkapan favorit.
          </p>

          <form onSubmit={handleSubmit} className="checkout-form v2-auth-form">
            <div className="form-field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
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
              <label htmlFor="login-password">Kata sandi</label>
              <input
                id="login-password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                className={errors.password ? "input-error" : ""}
              />
              {errors.password && <small className="error-text">{errors.password}</small>}
            </div>

            <div className="v2-auth-row">
              <label className="v2-checkbox">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Ingat saya</span>
              </label>
              <Link to="/login" className="auth-link">
                Lupa kata sandi?
              </Link>
            </div>

            <button type="submit" disabled={loading} className="v2-btn v2-btn-primary v2-btn-block">
              {loading ? "Memproses..." : "Masuk"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="auth-footer">
            Belum punya akun?{" "}
            <Link to="/register" className="auth-link">
              Daftar sekarang →
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
