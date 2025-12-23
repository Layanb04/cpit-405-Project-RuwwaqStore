import React from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../contexts/LangContext.jsx';
import { addToCart } from '../lib/cart.js';
import placeholder from '../assets/img/placeholder-furniture.jpg';

function formatSAR(value, lang) {
  const v = Number(value || 0);
  try {
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-SA', {
      style: 'currency',
      currency: 'SAR',
      maximumFractionDigits: 0
    }).format(v);
  } catch {
    return `${v} SAR`;
  }
}

export default function ProductCard({ product }) {
  const { lang, t } = useLang();

  const img = product?.image || product?.image_url || placeholder;
  const title = product?.title || product?.name || '';
  const category = product?.category || 'furniture';
  const store = product?.store || 'Ruwaaq';
  const price = product?.price_sar ?? product?.price ?? 0;

  const handleAdd = () => addToCart(product);

  return (
    <article className="p-card">
      <div className="p-media">
        <span className="p-badge">{category}</span>
        <img
          src={img}
          alt={title}
          loading="lazy"
          onError={(e) => { e.currentTarget.src = placeholder; }}
        />
      </div>

      <div className="p-body">
        <h3 className="p-title" title={title}>{title}</h3>

        <div className="p-row">
          <div className="p-store">
            <span>{t('from_store')}</span> {store}
          </div>
          <div className="p-price">{formatSAR(price, lang)}</div>
        </div>

        <div className="p-actions">
          <Link to={`/product/${encodeURIComponent(product.id)}`} className="p-btn p-btn-outline">
            {t('btn_details')}
          </Link>
          <button className="p-btn p-btn-fill" onClick={handleAdd} type="button">
            {t('btn_add_to_cart')}
          </button>
        </div>
      </div>
    </article>
  );
}
