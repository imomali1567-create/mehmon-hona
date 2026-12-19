import React, { useState } from 'react';
import { ArrowLeft, Crown, Eye, EyeOff, Lock, User } from 'lucide-react';

export default function AdminLogin({ t, settings, onSuccess, onBack }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const expectedLogin = settings.adminLogin || '0000';
    const expectedPass = settings.adminPassword || 'salom';

    if (login.trim() === expectedLogin && password === expectedPass) {
      setError('');
      onSuccess();
    } else {
      setError(t.admin.invalidCreds);
      setShake(true);
      setTimeout(() => setShake(false), 450);
    }
  };

  return (
    <div className="admin-login-screen">
      <div className="admin-login-bg">
        <img src="/images/hero-hotel.jpg" alt="" />
      </div>

      <div className={`admin-login-card ${shake ? 'shake' : ''}`}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div className="brand-mark" style={{ margin: '0 auto 14px', width: 52, height: 52 }}>
            <Crown size={26} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 600 }}>
            {t.admin.loginTitle}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 4 }}>
            {t.admin.loginSubtitle}
          </p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}

          <div className="form-group">
            <label>{t.admin.loginField}</label>
            <div style={{ position: 'relative' }}>
              <User
                size={16}
                style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-soft)',
                }}
              />
              <input
                className="form-control"
                style={{ paddingLeft: 40 }}
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="0000"
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>{t.admin.passwordField}</label>
            <div className="password-wrap">
              <Lock
                size={16}
                style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-soft)',
                  zIndex: 2,
                }}
              />
              <input
                type={showPass ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: 40 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-eye"
                onClick={() => setShowPass((p) => !p)}
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', height: 48, marginTop: 6 }}>
            {t.admin.loginBtn}
          </button>
        </form>

        <div className="login-hint">{t.admin.hint}</div>

        <button
          type="button"
          className="btn btn-ghost"
          style={{ width: '100%', marginTop: 14 }}
          onClick={onBack}
        >
          <ArrowLeft size={15} /> {t.admin.backSite}
        </button>
      </div>
    </div>
  );
}
