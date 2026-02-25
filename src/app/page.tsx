"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useGlobal } from '@/context/CartContext';
import './page.css'; 

export default function Home() {
  const { productos, addToCart, isMaintenance } = useGlobal();
  const [categoryFilter, setCategoryFilter] = useState('TODOS');
  const [page, setPage] = useState(1);
  const itemsPerPage = 9;

  if (isMaintenance) {
    return (
      <main className="main-scrollable" style={{ justifyContent: 'center' }}>
        <div style={{ padding: '80px', textAlign: 'center', border: '1px solid var(--color-gold)', background: 'white', maxWidth: '600px' }}>
          <h1 className="glitch" style={{ fontSize: '2.5rem' }}>OFFLINE</h1>
          <div style={{ margin: '30px auto', width: '50px', height: '1px', background: 'var(--color-gold)' }}></div>
          <p className="hero-subtitle">ESTAMOS CURANDO LA NUEVA COLECCIÓN EXCLUSIVA</p>
        </div>
      </main>
    );
  }

  // Lógica de filtrado idéntica a la tuya que funciona
  const filtered = productos.filter((p: any) => {
    const filtro = categoryFilter.toUpperCase();
    if (filtro === 'TODOS') return true;
    if (filtro === 'OFERTAS') return p.on_sale === true;
    if (filtro === 'NUEVOS PRODUCTOS') {
      const fechaCreacion = new Date(p.created_at || Date.now()).getTime();
      const sieteDias = 7 * 24 * 60 * 60 * 1000;
      return (Date.now() - fechaCreacion) < sieteDias;
    }
    return (p.category || p.cat)?.toUpperCase() === filtro;
  });

  const sortedProducts = [...filtered].reverse();
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const displayProducts = sortedProducts.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const changeFilter = (cat: string) => {
    setCategoryFilter(cat);
    setPage(1);
  };

  return (
    <main className="main-scrollable">
      <div className="content-wrapper">
        
        <header className="hero-section">
          <h1 className="glitch">GENTLEMAN</h1>
          <p className="hero-subtitle">Maison de Couture & Selection</p>
        </header>

        <nav className="filter-container-home">
          {['TODOS', 'SASTRERIA', 'CALZADO', 'ACCESORIOS', 'OFERTAS'].map(cat => (
            <button 
              key={cat} 
              className={`filter-btn ${categoryFilter === cat ? 'active' : ''}`} 
              onClick={() => changeFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </nav>

        <div className="items-grid">
          {displayProducts.length > 0 ? (
            displayProducts.map((p: any) => {
              const discount = p.discount_percentage || 0;
              const priceNum = Number(p.price);
              const finalPrice = p.on_sale ? priceNum - (priceNum * discount / 100) : priceNum;
              const sinStock = p.stock <= 0;

              return (
                <div key={p.id} className="gamer-card">
                  <div className="price-container">
                    {p.on_sale ? (
                      <>
                        <span className="old-price">${priceNum}</span>
                        <span className="current-price sale-price">${finalPrice.toFixed(0)}</span>
                        <div className="discount-badge-home">COLLECCIÓN PRIVADA -{discount}%</div>
                      </>
                    ) : (
                      <span className="current-price">${priceNum}</span>
                    )}
                  </div>

                  <Link href={`/producto/${p.id}`} className="image-container">
                    <img 
                      src={p.image_url} 
                      alt={p.name} 
                      onError={(e: any) => { e.target.src = "https://via.placeholder.com/600x800/F4F1ED/1A1A1A?text=GENTLEMAN+MAISON"; }}
                    />
                  </Link>

                  <h3>{p.name}</h3>
                  <p className="company">{p.category || 'Handmade Selection'}</p>

                  <button 
                    className="buy-button" 
                    onClick={() => !sinStock && addToCart(p)}
                    disabled={sinStock}
                  >
                    {sinStock ? 'AGOTADO' : 'AÑADIR A MI COLECCIÓN'}
                  </button>
                </div>
              );
            })
          ) : (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px' }}>
              <p className="hero-subtitle">NO HAY ARTÍCULOS EN ESTA SELECCIÓN</p>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="pagination" style={{ marginTop: '80px', display: 'flex', gap: '40px', alignItems: 'center' }}>
            <button className="filter-btn" disabled={page === 1} onClick={() => { setPage(page - 1); window.scrollTo(0,0); }}>
              ← ANTERIOR
            </button>
            <span style={{ fontSize: '10px', letterSpacing: '3px', fontWeight: 600 }}>{page} / {totalPages}</span>
            <button className="filter-btn" disabled={page >= totalPages} onClick={() => { setPage(page + 1); window.scrollTo(0,0); }}>
              SIGUIENTE →
            </button>
          </div>
        )}
      </div>
    </main>
  );
}