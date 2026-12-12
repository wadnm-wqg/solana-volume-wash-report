# 7 of Solana's top 8 pools by 24h volume are wash-traded

*Snapshot: 2026-12-12 12:20 UTC. Source: GeckoTerminal public API (`/networks/solana/pools?sort=h24_volume_usd_desc`). Every number below can be re-pulled in one request; the script is in this repo (`fetch.mjs`).*

## The claim

Rank Solana pools by 24h volume and look at the second column: liquidity.

| # | Pool | 24h volume | Liquidity (USD) | Volume ÷ liquidity | 24h change | Trades buy/sell |
|---|------|-----------|-----------------|--------------------|-----------|-----------------|
| 1 | SOL/USDC | $54.5M | $14.2M | **4×** | +1.2% | 31,714 / 35,744 |
| 2 | PREDICT/SOL | $37.2M | $128K | **290×** | +7,231% | 103,689 / 34,070 |
| 3 | UOF/SOL | $26.5M | $2* | 14.6M× | +94,374% | 39,664 / 20,454 |
| 4 | CALYPSO/SOL | $25.4M | $0* | — | +240% | 38,912 / 31,956 |
| 5 | OPENSEA/SOL | $21.2M | $0* | — | +171% | 31,747 / 26,344 |
| 6 | VYN/SOL | $19.5M | $0* | — | +3,302% | 28,870 / 24,008 |
| 7 | GPT6.3/SOL | $18.0M | $0* | — | +191% | 19,899 / 13,646 |
| 8 | METH/SOL | $17.1M | $0* | — | +88% | 26,875 / 12,941 |

The one healthy row is SOL/USDC: $55M traded against $14M of liquidity, i.e. **4× churn**, close to what a real market looks like.

Everything else trades 50–290× its stated liquidity in a day. PREDICT/SOL alone does $37M of volume on $128K — the entire pool's liquidity would have to be fully cycled 290 times to produce that volume. Twelve hours earlier the same pool reported $197K of liquidity: liquidity is draining while volume climbs.

`*` Rows where the API reports ~$0 reserve usually mean liquidity sits in a token the pool's reserve calculation doesn't see, **not** that the pair is truly empty. Treat those rows as "verify on chain before touching", not as proven zero.

## Why the ratio is the tell

Wash trading is cheap. Two wallets swap the same token back and forth and volume counters tick up, even if the "liquidity" they're cycling is tiny. The result: the token climbs the volume leaderboard, TA tools light up, and the chart looks alive.

The ratio of volume to liquidity is the cheapest detector:

- **< 10×** — normal for a real market with real flow.
- **10–50×** — high churn, check the trade sizes and wallets.
- **> 50×** — the volume is being manufactured. The depth you see on the book is not the depth that will fill your sell.

The buy/sell imbalance is a second tell: PREDICT/SOL shows 3 buys for every sell (103,689 : 34,070) on a day the price rose 7,231%. Real buyers don't leave in a 3:1 ratio on a 62× day.

## What it costs you as a seller

Exiting into a thin pool has a price. With constant-product AMM maths, selling `A` into liquidity `L` moves the price by roughly `A / (L/2 + A)`:

| Sell | Into PREDICT/SOL ($128K liq) | Into SOL/USDC ($14.2M liq) |
|------|------------------------------|----------------------------|
| $1,000 | −1.5% | −0.01% |
| $10,000 | **−13.5%** | −0.14% |
| $50,000 | **−43.9%** | −0.7% |

So the #2 pool by volume is a pool where a $10K exit burns 13.5% before fees. The leaderboard never tells you this.

## Check it yourself in 30 seconds

Pull the raw numbers (no key needed):

```bash
curl -s 'https://api.geckoterminal.com/api/v2/networks/solana/pools?sort=h24_volume_usd_desc&page=1' \
  | jq '.data[] | {name: .attributes.name, vol: .attributes.volume_usd.h24, liq: .attributes.reserve_in_usd}'
```

Or run the screener / exit-cost calculator we built on this data:

- `PoolScout` — CLI that screens fresh pools, scores churn and prints exit impact with a source tag on every figure: `github.com/wadnm-wqg/poolscout`
- `TrapScan` — web version: paste a mint, get churn / thin-liquidity / dump / fresh-pool flags: `trapscan-ftqinp9pg78.qoder.zone`

## Limits of this method

- Volume can be real and the pool still thin (a pump into a shallow pool). The ratio flags *risk*, not intent.
- Reserve accounting varies by DEX; some pairs report only one side. Verify on-chain before sizing a trade.
- 24h windows hide timing: a pool could be legitimately new.

The point is not that these seven tokens are all scams. The point is that **the volume leaderboard is not a liquidity leaderboard**, and a 30-second ratio check filters out most of the noise before you spend a cent.

*Data: GeckoTerminal public API. Snapshot 2026-12-12 12:20 UTC. Live version: https://wadnm-wqg.github.io/solana-volume-wash-report/*
