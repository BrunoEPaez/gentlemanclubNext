"use client";

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useGlobal } from '@/context/CartContext'; 
import './Navbar.css';

const Navbar = () => {
  const { cart, user, logout } = useGlobal(); 
  const [showNavMenu, setShowNavMenu] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const cartCount = cart?.length || 0;

  useEffect(() => {
    const currentSearch = searchParams.get('search');
    if (currentSearch) setSearchTerm(currentSearch);
  }, [searchParams]);

  useEffect(() => {
    setShowNavMenu(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowNavMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/explore?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push(`/explore`);
    }
  };

  return (
    <nav className="top-nav">
      <div className="nav-container">
        
        {/* IZQUIERDA: LOGO Y DROPDOWN */}
        <div className="nav-left-section">
          <Link href="/" className="nav-logo">
            GENTLEMEN'S<span>CLUB</span>
          </Link>
          
          <div className="nav-dropdown-wrapper" ref={menuRef}>
            <button className="nav-explore-btn" onClick={() => setShowNavMenu(!showNavMenu)}>
              EXPLORAR ▾
            </button>
            
            {showNavMenu && (
              <div className="nav-mega-menu glass">
                <Link href="/explore?categoria=SASTRERIA" className="menu-category-item">SASTRERÍA</Link>
                <Link href="/explore?categoria=CALZADO" className="menu-category-item">CALZADO</Link>
                <Link href="/explore?categoria=ACCESORIOS" className="menu-category-item">ACCESORIOS</Link>
                <div className="menu-divider"></div>
                <Link href="/explore" className="menu-category-item special">VER TODO EL CATÁLOGO</Link>
              </div>
            )}
          </div>
        </div>

        {/* CENTRO: BUSCADOR */}
        <form className="nav-search-container" onSubmit={handleSearch}>
          <input 
            type="text" 
            placeholder="Buscar en la colección..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="nav-search-input"
          />
          <button type="submit" className="nav-search-btn">🔍</button>
        </form>

        {/* DERECHA: CARRITO, ADMIN Y AUTH */}
        <div className="nav-right-section">
          
          <Link href="/admin" className="nav-btn nav-admin-link">
            PANEL ADMIN
          </Link>

          <Link href="/cart" className="nav-icon-link">
            <div className="cart-icon-wrapper">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </div>
          </Link>

          {user ? (
            <div className="user-nav-info">
              <div className="user-text">
                <span className="user-label">MIEMBRO</span>
                <span className="user-name">{user.email?.split('@')[0].toUpperCase()}</span>
              </div>
              <button onClick={logout} className="nav-btn btn-exit">SALIR</button>
            </div>
          ) : (
            <div className="auth-btns">
              <Link href="/login" className="nav-btn btn-login">LOGIN</Link>
              <Link href="/register" className="nav-btn btn-reg">REGISTRO</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;