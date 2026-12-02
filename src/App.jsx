import React from 'react';
import View from './View';
import { Component, isInv } from './logic';
import { supabase } from './lib/supabase';
import { loadAll, syncCollection } from './lib/data';

const KEYS = ['accs', 'cards', 'cats', 'tx'];
const readHide = () => { try { return localStorage.getItem('fin.hide') === '1'; } catch { return false; } };

export default class App extends Component {
  constructor(props) {
    super(props);
    this.state = { ...this.state, loading: true, loadError: '', hide: readHide() };
    this.synced = { accs: [], cards: [], cats: [], tx: [] };
    this.queue = Promise.resolve();
  }

  async componentDidMount() {
    try {
      const data = await loadAll();
      this.synced = data;
      const banks = data.accs.filter((a) => !isInv(a));
      const firstCat = (t) => (data.cats.find((c) => c.type === t) || { id: null }).id;
      const a0 = banks[0] ? banks[0].id : null;
      const c0 = data.cards[0] ? data.cards[0].id : null;
      const inv0 = (data.accs.find(isInv) || { id: 'xp' }).id;
      this.setState({
        ...data, loading: false, ob: data.accs.length ? 0 : 1,
        last: { expense: [firstCat('expense'), c0 || a0], income: [firstCat('income'), a0], invest: [firstCat('invest'), a0], transfer: [null, a0] },
        to: (banks[1] || banks[0] || {}).id, invTo: inv0, payAcc: a0, impAcc: a0, pCard: c0, pCat: firstCat('expense'),
      });
    } catch (e) {
      this.setState({ loading: false, loadError: e.message || String(e) });
    }
  }

  componentDidUpdate() {
    if (this.state.loading || this.state.loadError) return;
    for (const key of KEYS) {
      const next = this.state[key];
      if (next === this.synced[key]) continue;
      const prev = this.synced[key];
      this.synced[key] = next;
      this.queue = this.queue
        .then(() => syncCollection(key, prev, next, this.props.userId))
        .catch((e) => this.flash('Não consegui salvar: ' + (e.message || e)));
    }
    try { localStorage.setItem('fin.hide', this.state.hide ? '1' : '0'); } catch { /* sem storage */ }
  }

  renderVals() {
    const v = super.renderVals();
    const signOut = () => supabase.auth.signOut();
    return {
      ...v,
      userName: this.props.userName, userEmail: this.props.userEmail,
      loggedOut: false, doLogout: signOut,
      ...(this.state.ob === 1 ? { obBack: signOut, obBackLabel: 'Sair' } : {}),
    };
  }

  render() {
    if (this.state.loading) return <Splash text="Carregando suas finanças…" />;
    if (this.state.loadError) return <Splash text={'Erro ao carregar os dados: ' + this.state.loadError} />;
    return <View v={this.renderVals()} />;
  }
}

export function Splash({ text }) {
  return (
    <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', color: '#5F6168', fontSize: 15 }}>
      {text}
    </div>
  );
}
