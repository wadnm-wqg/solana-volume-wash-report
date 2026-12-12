// Reproduces the table in README.md. No API key needed.
const B = 'https://api.geckoterminal.com/api/v2';
const r = await fetch(`${B}/networks/solana/pools?sort=h24_volume_usd_desc&page=1`, { headers: { accept: 'application/json' } });
if (!r.ok) throw new Error('HTTP ' + r.status);
const j = await r.json();
const rows = j.data.map(p => ({
  name: p.attributes.name,
  vol: +p.attributes.volume_usd.h24,
  liq: +p.attributes.reserve_in_usd,
  ch24: p.attributes.price_change_percentage.h24,
  buys: p.attributes.transactions.h24.buys,
  sells: p.attributes.transactions.h24.sells,
  addr: p.attributes.address,
}));
rows.sort((a, b) => b.vol - a.vol);
for (const x of rows.slice(0, 8)) {
  const ratio = x.liq > 0 ? (x.vol / x.liq).toFixed(0) + 'x' : 'inf';
  console.log(`${x.name} | $${(x.vol / 1e6).toFixed(1)}M vol | $${x.liq.toFixed(0)} liq | ${ratio} | ${x.ch24}% 24h | b/s ${x.buys}/${x.sells} | ${x.addr}`);
}
