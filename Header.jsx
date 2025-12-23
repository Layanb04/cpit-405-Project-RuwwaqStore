import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLang } from '../contexts/LangContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { getCartCount } from '../lib/cart.js';
import logo from '../assets/img/logo-ruwwaq.png';

export default function Header() {
  const { lang, setLang, t } = useLang();
  const { user, logout } = useAuth();
  const [cartCount, setCartCount] = useState(() => getCartCount());
  const location = useLocation();
  const navigate = useNavigate();

  // update cart count on storage changes (e.g., another tab) and on route changes
  useEffect(() => {
    const update = () => setCartCount(getCartCount());
    update();
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="main-header">
      <div className="header-left">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <img src={logo} alt="Ruwwaq Furniture Logo" className="logo-img" />
          </div>
          <div className="logo-text">
            <span className="logo-main">{lang === 'ar' ? 'روّاق للمفروشات' : 'Ruwwaq Furniture'}</span>
            <span className="logo-sub">
              {lang === 'ar'
                ? 'منصّة تجمع أفضل متاجر الأثاث في مكان واحد'
                : 'A platform that unifies top furniture stores in one place'}
            </span>
          </div>
        </Link>
      </div>

      <nav className="main-nav">
        <Link to="/">{t('nav_home')}</Link>
        <a href="/#top-sellers">{t('nav_top_sellers')}</a>
        <a href="/#latest-products">{t('nav_latest')}</a>
        <Link to="/cart">{t('nav_cart')}</Link>
        {!user ? (
          <Link to="/login">{t('nav_login')}</Link>
        ) : (
          <button className="linklike" onClick={handleLogout} type="button">
            {lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}
          </button>
        )}
      </nav>

      <div className="header-right">
        <div className="lang-switch">
          <button className="lang-btn" onClick={() => setLang('ar')} type="button">عربي</button>
          <button className="lang-btn" onClick={() => setLang('en')} type="button">EN</button>
        </div>
        <Link to="/cart" className="cart-pill">
          <span className="cart-icon">🛒</span>
          <span>{t('nav_cart')}</span>
          <span className="cart-count">{cartCount}</span>
        </Link>
      </div>
    </header>
  );
}
