import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar({ onSearchOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const navLinks = [
    { to: '/', label: '홈', icon: '🏠' },
    { to: '/subject/1', label: '리눅스 일반', icon: '🐧' },
    { to: '/subject/2', label: '운영 및 관리', icon: '⚙️' },
    { to: '/subject/3', label: '리눅스 활용', icon: '🌐' },
    { to: '/commands', label: '명령어 사전', icon: '📖' },
    { to: '/cheatsheet', label: '치트시트', icon: '📋' },
    { to: '/quiz', label: '모의고사', icon: '✍️' },
  ];


  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo">🐧</span>
          <div className="navbar-brand-text">
            <span className="navbar-title">Linux Master</span>
            <span className="navbar-subtitle">2급 학습</span>
          </div>
        </Link>

        <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`navbar-link ${location.pathname === link.to ? 'active' : ''}`}
            >
              <span className="navbar-link-icon">{link.icon}</span>
              <span className="navbar-link-label">{link.label}</span>
            </Link>
          ))}
        </div>

        <button className="navbar-search-btn" onClick={onSearchOpen} title="검색 (Ctrl+K)">
          <span>🔍</span>
          <kbd>Ctrl K</kbd>
        </button>

        <button
          className={`navbar-hamburger ${mobileOpen ? 'open' : ''}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="메뉴 열기"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
