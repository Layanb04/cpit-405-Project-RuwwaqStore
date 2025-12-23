import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useLang } from '../contexts/LangContext.jsx';
import { apiPost } from '../lib/api.js';

export default function Login() {
  const { lang } = useLang();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // login | register
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // If registering, create account first
      if (mode === 'register') {
        await apiPost('/api/auth/register.php', {
          name: form.name,
          email: form.email,
          password: form.password
        });
      }

      // Login (creates PHP session)
      await login(form.email, form.password);

      setLoading(false);
      navigate('/checkout');
    } catch (err) {
      setLoading(false);
      const msg =
        err?.message ||
        (lang === 'ar'
          ? 'فشل تسجيل الدخول. تأكدي من البيانات ومن تشغيل الخادم.'
          : 'Login failed. Check credentials and make sure the server is running.');
      setError(msg);
    }
  }

  return (
    <section className="auth-wrap">
      <div className="auth-card card">
        <h1 className="auth-title">{lang === 'ar' ? 'تسجيل الدخول' : 'Login'}</h1>
        <p className="auth-subtitle">
          {lang === 'ar'
            ? 'هذه صفحة دخول حقيقية. يتم التحقق من البريد وكلمة المرور عبر خادم PHP.'
            : 'This is a real login page. Email/password are verified by the PHP backend.'}
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'login' ? 'tab active' : 'tab'}
            onClick={() => setMode('login')}
          >
            {lang === 'ar' ? 'دخول' : 'Login'}
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'tab active' : 'tab'}
            onClick={() => setMode('register')}
          >
            {lang === 'ar' ? 'إنشاء حساب' : 'Register'}
          </button>
        </div>

        {error ? <div className="error-message auth-error">{error}</div> : null}

        <form className="form-card auth-form" onSubmit={handleSubmit}>
          {mode === 'register' ? (
            <label>
              <span>{lang === 'ar' ? 'الاسم' : 'Name'}</span>
              <input
                name="name"
                value={form.name}
                onChange={updateField}
                required
                placeholder={lang === 'ar' ? 'اسمك' : 'Your name'}
              />
            </label>
          ) : null}

          <label>
            <span>{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={updateField}
              required
              placeholder="demo@ruwwaq.sa"
            />
          </label>

          <label>
            <span>{lang === 'ar' ? 'كلمة المرور' : 'Password'}</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={updateField}
              required
              placeholder="Password123!"
            />
          </label>

          <button className="btn-primary auth-submit" type="submit" disabled={loading}>
            {loading
              ? lang === 'ar'
                ? 'جاري...'
                : 'Loading...'
              : mode === 'login'
                ? lang === 'ar'
                  ? 'دخول'
                  : 'Login'
                : lang === 'ar'
                  ? 'تسجيل'
                  : 'Register'}
          </button>

          <p className="form-note">
            {lang === 'ar'
              ? 'بعد تسجيل الدخول، صفحة الدفع (Checkout) تتطلب تسجيل الدخول.'
              : 'After login, the Checkout page is protected and requires authentication.'}
          </p>

          <div className="auth-demo">
            <div className="auth-demo-title">{lang === 'ar' ? 'حساب تجريبي:' : 'Demo Account:'}</div>
            <div className="auth-demo-row">demo@ruwwaq.sa</div>
            <div className="auth-demo-row">Password123!</div>
          </div>
        </form>
      </div>
    </section>
  );
}
