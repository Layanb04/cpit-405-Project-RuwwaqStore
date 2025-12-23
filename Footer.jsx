import React from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../contexts/LangContext.jsx';

export default function Footer() {
  const { t } = useLang();
  const year = new Date().getFullYear();

  return (
    <footer className="main-footer">
      <div className="footer-columns">
        <div className="footer-col">
          <h4>{t('footer_about_title')}</h4>
          <p>{t('footer_about_text')}</p>
        </div>
        <div className="footer-col">
          <h4>{t('footer_links_title')}</h4>
          <ul>
            <li><a href="/#top-sellers">{t('nav_top_sellers')}</a></li>
            <li><a href="/#latest-products">{t('nav_latest')}</a></li>
            <li><Link to="/cart">{t('nav_cart')}</Link></li>
            <li><Link to="/login">{t('footer_account')}</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>{t('footer_support_title')}</h4>
          <ul>
            <li>{t('footer_support_shipping')}</li>
            <li>{t('footer_support_returns')}</li>
            <li>{t('footer_support_contact')}</li>
          </ul>
        </div>
      </div>
      <p className="footer-bottom">{t('footer_bottom')} © {year}</p>
    </footer>
  );
}
