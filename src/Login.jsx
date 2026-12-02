import React, { useState } from 'react';
import { supabase } from './lib/supabase';

const WALLET = 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14.5h.01';

export default function Login() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async () => {
    setBusy(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + window.location.pathname, queryParams: { prompt: 'select_account' } },
    });
    if (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100dvh', background: '#111214', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '28px 24px 40px', boxSizing: 'border-box' }}>
      <span style={{ width: 64, height: 64, borderRadius: 20, background: '#D4F466', color: '#111214', display: 'grid', placeItems: 'center', marginBottom: 20 }}>
        <svg className="ic" width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2.2 }}><path d={WALLET} /></svg>
      </span>
      <h1 className="h" style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.1, margin: '0 0 10px' }}>Seu dinheiro,<br />sob controle.</h1>
      <p style={{ fontSize: 15, color: '#B9BAC0', margin: '0 0 28px' }}>Lançamentos rápidos, faturas organizadas e saldos sempre em dia.</p>
      <button onClick={signIn} disabled={busy} style={{ height: 56, borderRadius: 16, background: '#fff', color: '#111214', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: busy ? 0.7 : 1 }}>
        <GoogleIcon />
        {busy ? 'Abrindo o Google…' : 'Entrar com Google'}
      </button>
      {error && <p role="alert" style={{ color: '#FF8A80', fontSize: 14, marginTop: 14 }}>{error}</p>}
      <p style={{ fontSize: 12, color: '#8E8F96', marginTop: 18, textAlign: 'center' }}>Seus dados ficam protegidos e só você tem acesso a eles.</p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
