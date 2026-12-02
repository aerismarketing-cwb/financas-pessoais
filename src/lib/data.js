import { supabase } from './supabase';
import { ymd, dOf } from '../logic';

/* Converte entre o formato do app (d = dias antes de hoje) e as linhas do banco (data real). */
const toDate = (d) => { const t = ymd(d); return `${t.y}-${String(t.m + 1).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`; };
const fromDate = (iso) => { const [y, m, day] = iso.split('-').map(Number); return dOf(y, m - 1, day); };
const num = (x) => (x == null ? 0 : Number(x));
const opt = (x) => (x == null ? undefined : x);

const MAP = {
  accs: {
    table: 'accounts',
    toRow: (a) => ({ id: a.id, name: a.name, short: a.short || null, kind: a.kind, bank: a.bank || null, balance: Math.round(a.bal * 100) / 100, color: a.color || null }),
    fromRow: (r) => ({ id: r.id, name: r.name, short: r.short || r.name.slice(0, 4).toLowerCase(), kind: r.kind, bank: opt(r.bank), bal: num(r.balance), color: r.color || '#2A2B31' }),
  },
  cards: {
    table: 'cards',
    toRow: (c) => ({ id: c.id, name: c.name, short: c.short || null, bank: c.bank || null, color: c.color || null, credit_limit: c.limit || 0, close_day: c.close, due_day: c.due, remind_days: c.remind ?? 3 }),
    fromRow: (r) => ({ id: r.id, name: r.name, short: r.short || r.name.slice(0, 4).toLowerCase(), bank: opt(r.bank), color: r.color || '#1E1F24', limit: num(r.credit_limit), close: r.close_day, due: r.due_day, remind: r.remind_days }),
  },
  cats: {
    table: 'categories',
    toRow: (c) => ({ id: c.id, name: c.name, type: c.type, icon: c.icon || null, color: c.color || null, budget: c.budget || 0 }),
    fromRow: (r) => ({ id: r.id, name: r.name, type: r.type, icon: r.icon || '', color: r.color || '#5F6168', budget: num(r.budget) }),
  },
  tx: {
    table: 'transactions',
    toRow: (t) => ({ id: t.id, type: t.type, category_id: t.cat || null, account_id: t.acc || null, to_id: t.to || null, amount: Math.round(t.amt * 100) / 100,
      description: t.desc || null, date: toDate(t.d), bill_key: t.bk ?? null, parcel_group: t.pg || null, parcel_index: t.pi || null, parcel_total: t.pn || null }),
    fromRow: (r) => ({ id: r.id, type: r.type, cat: r.category_id, acc: r.account_id, to: opt(r.to_id), amt: num(r.amount), desc: r.description || '', d: fromDate(r.date),
      bk: opt(r.bill_key), pg: opt(r.parcel_group), pi: opt(r.parcel_index), pn: opt(r.parcel_total) }),
  },
};

export async function loadAll() {
  const out = {};
  for (const key of Object.keys(MAP)) {
    const { table, fromRow } = MAP[key];
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: true }).range(from, from + 999);
      if (error) throw error;
      rows.push(...data);
      if (data.length < 1000) break;
    }
    out[key] = rows.map(fromRow);
  }
  return out;
}

/* Envia só o que mudou: objetos novos/alterados viram upsert, os que sumiram viram delete. */
export async function syncCollection(key, prev, next, userId) {
  const { table, toRow } = MAP[key];
  const prevById = new Map(prev.map((x) => [x.id, x]));
  const nextIds = new Set(next.map((x) => x.id));
  const upserts = next.filter((x) => prevById.get(x.id) !== x).map((x) => ({ ...toRow(x), user_id: userId }));
  const deletes = prev.filter((x) => !nextIds.has(x.id)).map((x) => x.id);
  for (let i = 0; i < upserts.length; i += 500) {
    const { error } = await supabase.from(table).upsert(upserts.slice(i, i + 500), { onConflict: 'user_id,id' });
    if (error) throw error;
  }
  if (deletes.length) {
    const { error } = await supabase.from(table).delete().in('id', deletes);
    if (error) throw error;
  }
}
