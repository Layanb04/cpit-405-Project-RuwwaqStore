import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../contexts/LangContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { clearCart, getCart } from '../lib/cart.js';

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

export default function Checkout() {
  const { lang, t } = useLang();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [items] = useState(() => getCart());
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    card_number: '',
    expiry: '',
    cvv: ''
  });

  const [success, setSuccess] = useState(false);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + (it.price || 0) * (it.qty || 1), 0);
    const shipping = subtotal > 1000 ? 0 : 35;
    const total = subtotal + shipping;
    return { subtotal, shipping, total };
  }, [items]);

  function updateField(e) {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  }

  function onPay(e) {
    e.preventDefault();
    // demo payment: just succeed and clear cart
    clearCart();
    setSuccess(true);
    setTimeout(() => navigate('/'), 1500);
  }

  if (!items.length) {
    return (
      <div className="container">
        <h2 style={{ marginTop: 10 }}>{lang === 'ar' ? 'السلة فارغة' : 'Cart is empty'}</h2>
        <p>{lang === 'ar' ? 'أضيفي منتجات للسلة ثم ارجعي هنا لإتمام الدفع.' : 'Add products to cart then come back to checkout.'}</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2>{lang === 'ar' ? 'الدفع' : 'Checkout'}</h2>
        <p className="muted">
          {lang === 'ar'
            ? `مرحباً ${user?.name || ''}، أكمل بيانات الشحن والدفع.`
            : `Hi ${user?.name || ''}, complete shipping and payment info.`}
        </p>
      </div>

      {success ? (
        <div className="success-message" style={{ marginBottom: 14 }}>
          {lang === 'ar' ? 'تم الدفع بنجاح! سيتم تحويلك للرئيسية...' : 'Payment successful! Redirecting...'}
        </div>
      ) : null}

      <div className="checkout-grid">
        <form className="card checkout-card" onSubmit={onPay}>
          <h3 className="card-title">{lang === 'ar' ? 'بيانات الشحن' : 'Shipping Details'}</h3>

          <div className="grid-2">
            <label>
              <span>{lang === 'ar' ? 'الاسم الكامل' : 'Full name'}</span>
              <input name="full_name" value={form.full_name} onChange={updateField} required />
            </label>

            <label>
              <span>{lang === 'ar' ? 'رقم الجوال' : 'Phone'}</span>
              <input name="phone" value={form.phone} onChange={updateField} required />
            </label>
          </div>

          <label>
            <span>{lang === 'ar' ? 'العنوان' : 'Address'}</span>
            <input name="address" value={form.address} onChange={updateField} required />
          </label>

          <h3 className="card-title" style={{ marginTop: 12 }}>
            {lang === 'ar' ? 'بيانات الدفع' : 'Payment Details'}
          </h3>

          <label>
            <span>{lang === 'ar' ? 'رقم البطاقة' : 'Card number'}</span>
            <input name="card_number" value={form.card_number} onChange={updateField} required />
          </label>

          <div className="grid-2">
            <label>
              <span>{lang === 'ar' ? 'تاريخ الانتهاء' : 'Expiry'}</span>
              <input name="expiry" value={form.expiry} onChange={updateField} required placeholder="MM/YY" />
            </label>

            <label>
              <span>{lang === 'ar' ? 'CVV' : 'CVV'}</span>
              <input name="cvv" value={form.cvv} onChange={updateField} required />
            </label>
          </div>

          <button className="btn-primary" type="submit">
            {lang === 'ar' ? `ادفع الآن (${formatSAR(totals.total, lang)})` : `Pay now (${formatSAR(totals.total, lang)})`}
          </button>

          <p className="form-note">
            {lang === 'ar'
              ? 'ملاحظة: هذه صفحة دفع تجريبية للمشروع (لا يوجد بوابة دفع حقيقية).'
              : 'Note: This is a demo checkout page (no real payment gateway).'}
          </p>
        </form>

        <div className="card checkout-summary">
          <h3 className="card-title">{lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}</h3>

          <div className="summary-items">
            {items.map((it) => (
              <div key={it.id} className="summary-row">
                <div className="summary-left">
                  <div className="summary-name">{it.name}</div>
                  <div className="muted">{lang === 'ar' ? `الكمية: ${it.qty}` : `Qty: ${it.qty}`}</div>
                </div>
                <div className="summary-price">{formatSAR((it.price || 0) * (it.qty || 1), lang)}</div>
              </div>
            ))}
          </div>

          <div className="summary-totals">
            <div className="summary-row">
              <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <strong>{formatSAR(totals.subtotal, lang)}</strong>
            </div>
            <div className="summary-row">
              <span>{lang === 'ar' ? 'الشحن' : 'Shipping'}</span>
              <strong>{totals.shipping === 0 ? (lang === 'ar' ? 'مجاني' : 'Free') : formatSAR(totals.shipping, lang)}</strong>
            </div>
            <div className="summary-row total">
              <span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
              <strong>{formatSAR(totals.total, lang)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
