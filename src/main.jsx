import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App, { Splash } from './App';
import Login from './Login';
import { supabase, isConfigured } from './lib/supabase';
import './styles.css';

function Root() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    if (!isConfigured) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isConfigured) return <Splash text="Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (veja o README)." />;
  if (session === undefined) return <Splash text="Carregando…" />;
  if (!session) return <Login />;

  const u = session.user;
  const meta = u.user_metadata || {};
  return <App key={u.id} userId={u.id} userName={meta.full_name || meta.name || u.email} userEmail={u.email} />;
}

createRoot(document.getElementById('root')).render(<Root />);
