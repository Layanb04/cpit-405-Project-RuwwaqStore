import React, { useEffect, useMemo, useState } from 'react';
import { useLang } from '../contexts/LangContext.jsx';
import { apiGet } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';
import heroImg from '../assets/img/placeholder-furniture.jpg';

export default function Home() {
  const { lang, t } = useLang();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await apiGet('/api/products.php?limit=200');
        setAllProducts(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(t('error_products'));
      } finally {
        setLoading(false);
      }
    })();
  }, [t]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts.filter(p => {
      const name = (lang === 'ar' ? (p.name_ar || p.name_en) : (p.name_en || p.name_ar)) || '';
      const cat = (p.category || '').toLowerCase();
      const store = (p.store || '').toLowerCase();
      const matchesCategory = !category || cat.includes(category);
      const matchesQuery = !q || name.toLowerCase().includes(q) || cat.includes(q) || store.includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [allProducts, category, query, lang]);

  const topSellers = filtered.slice(0, 8);
  const latest = filtered.slice(8, 8 + 40);

  return (
    <main className="page page-home">
            <section className="hero">
        <div className="page-wrap hero-grid">
          {/* RTL prototype: image left, text right (DOM order matters) */}
          <div className="hero-visual">
            <div className="hero-main-card">
              <img
                className="hero-main-image"
                src={heroImg}
                alt={t("hero_title")}
              />

              <div className="hero-floating-card hero-floating-top">
                <div className="hero-floating-title">{t("hero_card_living")}</div>
                <div className="hero-floating-text">{t("hero_card_living_text")}</div>
              </div>

              <div className="hero-floating-card hero-floating-bottom">
                <div className="hero-floating-title">{t("hero_card_bedroom")}</div>
                <div className="hero-floating-text">{t("hero_card_bedroom_text")}</div>
              </div>
            </div>
          </div>

          <div className="hero-copy">
            <span className="hero-tag">{t("hero_tag")}</span>

            <h1>{t("hero_title")}</h1>
            <p className="hero-subtitle">{t("hero_subtitle")}</p>

            <div className="hero-actions">
              <a href="#popular" className="btn-primary">
                {t("hero_cta_primary")}
              </a>
              <a href="#latest" className="btn-secondary">
                {t("hero_cta_secondary")}
              </a>
            </div>

            <div className="hero-stats">
              <div className="stat">
                <span className="stat-number">20+</span>
                <span className="stat-label">{t("hero_stat_stores")}</span>
              </div>
              <div className="stat">
                <span className="stat-number">500+</span>
                <span className="stat-label">{t("hero_stat_products")}</span>
              </div>
              <div className="stat">
                <span className="stat-number">30+</span>
                <span className="stat-label">{t("hero_stat_cities")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="filters-section">
        <div className="filters-inner">
          <div className="chips-wrapper">
            <button className={`chip ${category === '' ? 'active' : ''}`} onClick={() => setCategory('')} type="button">{t('chip_all')}</button>
            <button className={`chip ${category === 'furniture' ? 'active' : ''}`} onClick={() => setCategory('furniture')} type="button">{t('chip_furniture')}</button>
            <button className={`chip ${category === 'home-decoration' ? 'active' : ''}`} onClick={() => setCategory('home-decoration')} type="button">{t('chip_decor')}</button>
            <button className={`chip ${category === 'chair' ? 'active' : ''}`} onClick={() => setCategory('chair')} type="button">{t('chip_chairs')}</button>
            <button className={`chip ${category === 'table' ? 'active' : ''}`} onClick={() => setCategory('table')} type="button">{t('chip_tables')}</button>
          </div>

          <div className="search-wrapper">
            <input
              id="search-input"
              type="text"
              className="search-input"
              placeholder={t('search_placeholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="products-section" id="top-sellers">
        <div className="section-header">
          <h2 className="section-title">{t('section_top_sellers')}</h2>
          <p className="section-subtitle">{t('section_top_sellers_sub')}</p>
        </div>

        <div className="products-container">
          {loading && <div className="products-loading">{t('loading_products')}</div>}
          {!loading && error && <div className="products-error">{error}</div>}
          {!loading && !error && (
            <div className="products-grid">
              {topSellers.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      <section className="products-section" id="latest-products">
        <div className="section-header">
          <h2 className="section-title">{t('section_latest')}</h2>
          <p className="section-subtitle">{t('section_latest_sub')}</p>
        </div>
        <div className="products-container">
          {!loading && !error && (
            <div className="products-grid">
              {latest.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
