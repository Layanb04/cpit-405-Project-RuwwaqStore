import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang } from '../contexts/LangContext.jsx';
import { apiGet } from '../lib/api.js';
import { addToCart } from '../lib/cart.js';
import placeholder from '../assets/img/placeholder-furniture.jpg';

function formatSAR(value, lang) {
  try {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-SA', {
      style: 'currency',
      currency: 'SAR',
      maximumFractionDigits: 0
    }).format(value);
  } catch {
    return `${value} SAR`;
  }
}

export default function Product() {
  const { id } = useParams();
  const { lang, t } = useLang();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await apiGet(`/api/products.php?id=${encodeURIComponent(id)}`);
        setProduct(data || null);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <section className="product-detail-page">
        <div className="products-loading">{t('loading_product')}</div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="product-detail-page">
        <div className="products-error">{t('error_product')}</div>
      </section>
    );
  }

  const title = lang === 'ar' ? (product.name_ar || product.name_en) : (product.name_en || product.name_ar);
  const desc = lang === 'ar' ? (product.description_ar || product.description_en) : (product.description_en || product.description_ar);
  const safeImage = product.image?.startsWith('http') ? product.image : (product.image || placeholder);

  function handleAdd() {
    addToCart(product, 1);
    window.dispatchEvent(new Event('storage'));
  }

  return (
    <section className="product-detail-page">
      <div className="breadcrumb">
        <Link to="/">{t('breadcrumb_home')}</Link>
        <span className="breadcrumb-sep">/</span>
        <span>{t('breadcrumb_products')}</span>
        <span className="breadcrumb-sep">/</span>
        <span>{t('breadcrumb_product_detail')}</span>
      </div>

      <div className="product-detail-card card">
        <div className="product-detail-image">
          <img src={safeImage} alt={title} />
        </div>

        <div className="product-detail-info">
          <h1 className="product-detail-title">{title}</h1>
          <div className="product-detail-meta">
            <div className="product-detail-price">{formatSAR(product.price_sar, lang)}</div>
            <div className="product-detail-store">
              <span>{t('from_store')}</span> {product.store}
            </div>
            <div className="product-detail-category">{product.category}</div>
          </div>

          <p className="product-detail-desc">{desc}</p>

          <div className="product-detail-actions">
            <button className="btn-primary" onClick={handleAdd} type="button">{t('btn_add_to_cart')}</button>
            <Link className="btn-secondary" to="/cart">{t('nav_cart')}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
