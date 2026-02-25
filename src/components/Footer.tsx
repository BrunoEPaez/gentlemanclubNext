import './Footer.css';

const Footer = () => (
  <footer className="footer-gamer">
    <div className="footer-content">
      <div className="footer-section">
        <h4 className="nav-logo" style={{ color: '#fff', fontSize: '1.2rem' }}>
          GENTLEMAN'S<span style={{ color: 'var(--color-gold)' }}>CLUB</span>
        </h4>
        <p className="footer-text">Excelencia en sastrería y calzado artesanal para el hombre contemporáneo.</p>
      </div>
      <div className="footer-section">
        <label className="footer-label">ATENCIÓN AL CLIENTE</label>
        <p className="footer-link">Guía de Talles</p>
        <p className="footer-link">Cuidado de Prendas</p>
        <p className="footer-link">Envíos & Devoluciones</p>
      </div>
      <div className="footer-section">
        <label className="footer-label">CONECTAR</label>
        <div className="social-links">
          <span className="footer-link">INSTAGRAM</span>
          <span className="footer-link">WHATSAPP</span>
        </div>
      </div>
    </div>
    <div className="footer-copyright">
      <div style={{ width: '40px', height: '1px', background: 'var(--color-gold)', margin: '0 auto 20px' }}></div>
      <p>© 2026 GENTLEMAN - SARTORIAL EXCELLENCE</p>
    </div>
  </footer>
);

export default Footer;