import { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { Cart, ChevronDown, Close, Menu, Search } from "./Icons.jsx";

function useClickOutside(ref, handler) {
  useEffect(() => {
    const listener = (e) => {
      if (!ref.current || ref.current.contains(e.target)) return;
      handler();
    };
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}

export default function Navbar() {
  const { itemCount } = useCart();
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileCloseRef = useRef(null);

  useClickOutside(menuRef, () => setMenuOpen(false));

  useEffect(() => {
    if (searchOpen && searchInputRef.current) searchInputRef.current.focus();
  }, [searchOpen]);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousActive = document.activeElement;
    document.body.style.overflow = "hidden";
    mobileCloseRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousActive instanceof HTMLElement) previousActive.focus();
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const handleSearch = useCallback(
    (e) => {
      e.preventDefault();
      const q = searchQuery.trim();
      if (q) {
        navigate(`/products?q=${encodeURIComponent(q)}`);
        setSearchOpen(false);
        setSearchQuery("");
      }
    },
    [searchQuery, navigate],
  );

  const isActive = (path) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path);

  return (
    <>
      {searchOpen && (
        <div
          className="v2-search-overlay"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian produk"
        >
          <form
            className="v2-search-panel"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSearch}
          >
            <Search size={22} />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari perlengkapan"
              aria-label="Cari perlengkapan"
            />
            <button type="submit" aria-label="Cari">
              Cari
            </button>
            <button
              type="button"
              className="v2-icon-btn"
              onClick={() => setSearchOpen(false)}
              aria-label="Tutup pencarian"
            >
              <Close size={18} />
            </button>
          </form>
        </div>
      )}

      <header className="v2-nav">
        <div className="v2-nav-inner">
          <Link className="v2-brand" to="/" aria-label="OutGear Beranda">
            <span className="v2-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 20 6-11 4 7 2-3 6 7Z" />
                <path d="m9 9 1.5 2.5" />
              </svg>
            </span>
            <span className="v2-brand-text">
              Out<strong>Gear</strong>
            </span>
          </Link>

          <nav className="v2-nav-links" aria-label="Navigasi utama">
            <Link className={isActive("/") ? "is-active" : undefined} to="/">
              Beranda
            </Link>
            <Link className={isActive("/products") ? "is-active" : undefined} to="/products">
              Katalog
            </Link>
            <Link className={isActive("/kategori") ? "is-active" : undefined} to="/kategori">
              Kategori
            </Link>
            <Link className={isActive("/tentang") ? "is-active" : undefined} to="/tentang">
              Tentang
            </Link>
          </nav>

          <div className="v2-nav-actions">
            <button
              className="v2-icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari perlengkapan"
              title="Cari perlengkapan"
            >
              <Search size={19} />
            </button>

            <div className="account-menu-wrapper" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="v2-account-trigger"
                aria-haspopup="true"
                aria-expanded={menuOpen}
              >
                <span className="v2-account-avatar" aria-hidden="true">
                  {user ? user.name.charAt(0).toUpperCase() : "A"}
                </span>
                <span className="v2-account-label">
                  {user ? user.name.split(" ")[0] : "Akun"}
                </span>
                <ChevronDown size={14} />
              </button>
              {menuOpen && (
                <div className="v2-dropdown">
                  {!user ? (
                    <>
                      <Link to="/login">Masuk</Link>
                      <Link to="/register">Daftar</Link>
                    </>
                  ) : (
                    <>
                      <Link to="/account">Akun Saya</Link>
                      {isAdmin && <Link to="/admin">Panel Admin</Link>}
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                          navigate("/");
                        }}
                      >
                        Keluar
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            <Link to="/cart" className="v2-cart-link" aria-label={`Keranjang, ${itemCount} item`}>
              <Cart size={19} />
              <span>Keranjang</span>
              <span className="badge">{itemCount}</span>
            </Link>

            <button
              type="button"
              className="v2-hamburger"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <Close size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <>
          <div
            className="mobile-overlay"
            role="presentation"
            onClick={() => setMobileOpen(false)}
          />
          <nav
            id="mobile-nav"
            className="v2-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi seluler"
          >
            <div className="v2-mobile-head">
              <span>Menu</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                ref={mobileCloseRef}
              >
                <Close size={18} />
              </button>
            </div>
            <div className="v2-mobile-links">
              <Link to="/" onClick={() => setMobileOpen(false)}>Beranda</Link>
              <Link to="/products" onClick={() => setMobileOpen(false)}>Katalog</Link>
              <Link to="/kategori" onClick={() => setMobileOpen(false)}>Kategori</Link>
              <Link to="/tentang" onClick={() => setMobileOpen(false)}>Tentang</Link>
              <Link to="/cart" onClick={() => setMobileOpen(false)}>
                Keranjang ({itemCount})
              </Link>
            </div>
            <div className="v2-mobile-actions">
              {user ? (
                <>
                  <Link to="/account" onClick={() => setMobileOpen(false)}>Akun Saya</Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)}>Panel Admin</Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                      navigate("/");
                    }}
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>Masuk</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>Daftar</Link>
                </>
              )}
            </div>
          </nav>
        </>
      )}
    </>
  );
}
