import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLang } from '../contexts/LangContext.jsx';
import { getCart, removeFromCart, updateCartQuantity } from '../lib/cart.js';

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

export default function Cart() {
  const { lang, t } = useLang();
  const navigate = useNavigate();
  const [items, setItems] = useState(() => getCart());

  const summary = useMemo(() => {
    const count = items.reduce((s, i) => s + (i.quantity || 0), 0);
    const total = items.reduce((s, i) => s + (i.price_sar || 0) * (i.quantity || 0), 0);
    return { count, total };
  }, [items]);

  function onQtyChange(id, qty) {
    const q = Number(qty);
    const updated = updateCartQuantity(id, isNaN(q) ? 1 : q);
    setItems(updated);
    window.dispatchEvent(new Event('storage'));
  }

  function onRemove(id) {
    const updated = removeFromCart(id);
    setItems(updated);
    window.dispatchEvent(new Event('storage'));
  }

  return (
    <section className="cart-page">
      <h2>{t('cart_title')}</h2>

      <div className="cart-layout">
        <div className="card cart-items-card">
          <table className="cart-table">
            <thead>
              <tr>
                <th>{t('cart_product')}</th>
                <th>{t('cart_price')}</th>
                <th>{t('cart_quantity')}</th>
                <th>{t('cart_total')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => {
                const name = lang === 'ar' ? (it.name_ar || it.name_en) : (it.name_en || it.name_ar);
                const lineTotal = (it.price_sar || 0) * (it.quantity || 0);
                return (
                  <tr key={it.id}>
                    <td className="cart-product-cell">
                      <div className="cart-product">
                        <img className="cart-thumb" src={it.image} alt={name} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        <div className="cart-product-info">
                          <div className="cart-product-title">{name}</div>
                          <div className="cart-product-store">{t('from_store')} {it.store}</div>
                        </div>
                      </div>
                    </td>
                    <td>{formatSAR(it.price_sar || 0, lang)}</td>
                    <td>
                      <input
                        className="cart-qty"
                        type="number"
                        min="1"
                        value={it.quantity || 1}
                        onChange={(e) => onQtyChange(it.id, e.target.value)}
                      />
                    </td>
                    <td>{formatSAR(lineTotal, lang)}</td>
                    <td>
                      <button className="btn-danger" type="button" onClick={() => onRemove(it.id)}>
                        {lang === 'ar' ? 'حذف' : 'Remove'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {items.length === 0 && <p className="empty-message">{t('cart_empty')}</p>}
        </div>

        <aside className="card cart-summary-card">
          <h3>{t('cart_summary_title')}</h3>
          <div className="cart-summary-row">
            <span>{t('cart_items_count')}</span>
            <span>{summary.count}</span>
          </div>
          <div className="cart-summary-row">
            <span>{t('cart_grand_total')}</span>
            <span>{formatSAR(summary.total, lang)}</span>
          </div>

          <button className="btn-primary cart-checkout-btn" type="button" onClick={() => navigate('/checkout')}>
            {t('cart_checkout_btn')}
          </button>
          <Link className="btn-secondary cart-continue-btn" to="/">
            {t('cart_continue_btn')}
          </Link>
        </aside>
      </div>
    </section>
  );
}
