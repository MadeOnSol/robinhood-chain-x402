# robinhood-chain-x402


> **Agent Gateway and dual-rail payments:** The Gateway's six composite research
> actions are not automatically available on the x402 rail. The current RHC
> SDK supports only its actually published routes. An eligible RHC data request
> can offer native USDG on Robinhood Chain and Solana USDC; clients must verify
> the accepted asset/network before signing, and not confuse the data chain with
> its payment chain. Long-running agents should evaluate subscription cost,
> rights and source limits. [Gateway contract](https://madeonsol.com/agent-gateway/docs).


[![npm version](https://img.shields.io/npm/v/robinhood-chain-x402?style=flat-square)](https://www.npmjs.com/package/robinhood-chain-x402)
[![npm downloads](https://img.shields.io/npm/dm/robinhood-chain-x402?style=flat-square)](https://www.npmjs.com/package/robinhood-chain-x402)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

> 📂 **[Examples](./examples/)** · 📚 **[API docs](https://madeonsol.com/api-docs)** · 🤖 **[Robinhood Chain](https://madeonsol.com/robinhood)** · 💰 **[Free API key](https://madeonsol.com/pricing)**

**TypeScript SDK for the [MadeOnSol](https://madeonsol.com/robinhood) Robinhood Chain API — EVM-native on-chain trading intelligence for Robinhood Chain, chain id 4663.**

Robinhood Chain is an Arbitrum Orbit L2. This SDK gives you the same intel you get on Solana — live KOL trades, a DEX trade tape, token discovery, launch-bundle detection, early-buyer quality, deployer reputation and smart-money wallets — but EVM-native: lowercase `0x` addresses, `eth_amount`, `tx_hash`, `block_number`, `net_flow_eth`. Data comes from our **self-hosted RHC node**. The KOL→EVM mapping is recovered by tracing each Solana KOL's bridge deposits (deBridge / Relay / Mayan / Wormhole) — a dataset unique to MadeOnSol.

RHC coverage is **bundled into every tier at no extra cost** — same API key, same base URL. Get a free key (200 req/day, no card) at [madeonsol.com/pricing](https://madeonsol.com/pricing).

> **Two auth modes.** **Key mode** — an `msk_` Bearer API key calls every Robinhood Chain v1 route below (all tiers). **Keyless x402 mode** (since 0.7.0) — pass an EVM `privateKey` instead and the client pays per call in **USDG on Robinhood Chain** on the 13-endpoint x402 rail (from $0.04/call, no signup, wallet needs USDG but no ETH — our facilitator relays gas). It handles the 402 → sign EIP-3009 `transferWithAuthorization` → retry flow itself; the rail is discoverable at [`/api/x402/rhc`](https://madeonsol.com/api/x402/rhc) and documented at [madeonsol.com/robinhood/x402](https://madeonsol.com/robinhood/x402). For keyless USDC-per-call on the Solana API, use [`madeonsol-x402`](https://www.npmjs.com/package/madeonsol-x402).

> **Server update 2026-10-04 (no package change needed): RHC copy-trade rules follow any valid source wallet.** `source_wallets` no longer have to be tracked KOL wallets (`/rhc/kol/wallets`): any valid `0x` wallet fires, KOL membership is optional enrichment, and copy-trade sources do not use Wallet Tracker quota. Each rule reports `source_admission` (`any_wallet`) and `operational_state` (`eligible`, or an infrastructure state `monitoring_pending` / `monitoring_unavailable` / `source_capacity_unavailable`). `source_wallets_tracked` / `source_wallets_untracked`, `no_tracked_sources` and the `untracked_source_wallets` warning are legacy, still filled. Existing rules work without editing. Limits are unchanged: PRO 3 rules × 5 wallets, ULTRA 20 × 50, BUSINESS 100 × 250.

> **New in 0.26.1: typed holders response (types only).** `tokenHolders()` now returns `RhcTokenHoldersResponse` instead of `unknown`: holder rows (`RhcTokenHolder`, `balance` stays a raw uint256 decimal string), `concentration` (`RhcHolderConcentration`, `holder_count` null with `holder_count_status` when unmeasured, never 0), `holder_growth` (`RhcHolderGrowth`), `reconciliation`, `source`, the optional `history_coverage`, `data_contract` (`rhc-holders.v1`) and, with `include_wallet_flags: true`, `wallet_flags_meta` plus per-holder `wallet_flags`. All sub-types are exported. No runtime change.

> **New in 0.26.0: data contracts, project metadata, async top-traders FIFO and three more keyless reads (additive).** RHC trades, wallet PnL and top-traders responses carry `data_contract` (types `DataContract`, `DataContractEvidence`, `DataContractIngestWatermark`, `DataContractRhcWriterState`; `assembled_at`, `source_as_of` that is `null` with evidence `unknown` when no source time is known). Token responses type `project` (published project metadata with per-field sources and the website check). RHC trade rows type `token_amount`, `token_amount_raw`, `token_decimals`, `quote`, `quote_amount_raw` and `quote_decimals`. `tokenTopTraders()` is typed as `RhcTopTradersResponse` and accepts `async: true` to opt in to the async FIFO outcome where the server offers it; the new `fifoJob(jobKey)` polls a queued computation (`RhcFifoJobPollResponse`, only `ready` carries rows). Wallet PnL types gain `time_budget` / `scope_recent` and the `?scope=recent` range fields. Keyless x402 mode now covers 13 endpoints: `/rhc/tokens/{address}/bundle-share`, `/rhc/tokens/{address}/top-traders` and `/rhc/wallet/{address}` were added. The stream client deduplicates a `token:trade` frame on its id plus the mint (both legs of a token-for-token swap arrive) and types `StreamEvent.approximate`. The `rhc:token_holders` channel types (`RhcTokenHoldersSnapshot`, `RhcTokenHoldersChanges`) are exported. Payment behaviour is unchanged.

> **New in 0.25.0: candle metadata (types).** RHC candle responses gain `as_of` (response assembly time), `open_bucket_start` (candles at or after it can still change) and `gap_fill: "none"` (only stored candles, a missing bucket is never synthesized; a stored candle can have `trades` 0). Types only.

> **New in 0.24.0: known-outcome win rates (types).** `RhcPositionResult` gains `unknown` (no proven cost basis or unknown consideration: no ROI, no verdict). The RHC `/wallet/{address}/pnl` response types gain `completeness` and `incomplete_reasons` (`missing_cost_basis` among them). The KOL performance windows gain `closed_positions_known` (the win-rate denominator) and `unknown_outcomes`; `winrate` = wins / `closed_positions_known` and is null when no closed position has a known outcome. Live on the API since 2026-11-07. Types only.

> **New in 0.23.0: Deployer Hunter v2 types.** Every RHC deployer response type gains the v2 fields as optional additions (`rule_version` "v2.0", `resolved_launches`, `organic_runners`, `lifetime_rate`, `recent_rate`, `recent_results`, `survival_1h_rate` + `survival_sample`, `independent_traders_median`, `manipulation_status` / `manipulation_confidence`, `coverage`, `confidence`, `computed_at`, `tier_reasons`, token `outcome`) plus `RhcDeployerActivity` (`activity` on the deployer profile, `null` = not measured, never dormant). The API serves them after the server-side Deployer Hunter v2 cutover. The v1 fields (`graduated`, `graduation_rate`, `runners`, `runner_rate`, `best_peak_mc_usd`, `launchpads`, `last_deploy_at`, `deployer_runner_rate`) stay in the responses with their v1 meaning and are now marked `@deprecated`. `RhcDeployerTierChangedEvent` keeps its v1 `stats` / `source` / `matview` (deprecated `stats`) and gains optional `rule_version`, `tier_source` and `stats_v2` on v2 events. Types only.

> **New in 0.22.1:** `RhcLockFamily` includes `"stonkbrokers-vesting"` (StonkBrokers Safety Deposit Box vesting), accepted by the API since 2026-10-19. Type only.

> **New in 0.18.0: token lock provenance.** Typed: Token lock rows carry `provider` (identity decided by the locker contract address: `verified` only for known provider deployments; `compatible` = ABI match, operator not identified, no id / website / `lock_url`), `explorer` (Blockscout links), `price_usd`, `seconds_until_end`, `seconds_until_next_unlock` (server 2026-10-02). RHC withdrawals stay untracked (`withdrawn` null); LP rows never get usd / price / %. Additive only.

> **New in 0.19.0: Robinhood Chain holdings verified on-chain.** `walletPositions()` rows are `RhcVerifiedOpenPosition` (`current_onchain_balance`, `holding_status`: HELD / PARTIALLY_REDUCED / TRANSFERRED_OR_DISPOSED / EXTERNAL_INFLOW / BALANCE_UNVERIFIED) with `summary.holdings`; `wallet()` gains `holdings`; copy-trade rules gain `operational_state`. FIFO fields keep their meaning. Types and docs only.

> **New in 0.17.0: a paid call whose answer is lost is recovered, never paid twice (PAY-05).** In keyless mode, when the answer to a paid GET is lost or still pending (timeout, dropped connection, gateway 502/503/504, 429, or the server's `payment_uncertain` / `paid_result_in_progress` / `paid_result_missing`), the client re-sends the SAME signed EIP-3009 authorization for the SAME URL with a `PAYMENT-RECOVERY` header (EIP-191 `personal_sign` by the authorizer, so the signer needs `signMessage`) and receives the stored answer, byte-identical. It never signs a new authorization, and a recovery retry never uses payment-policy budget. Retries are bounded (`recovery: RecoveryOptions`); after that a typed `X402PaymentError` carries `code`, `paymentId`, `retryable`, `newPaymentAllowed` (true only for a server-proven `not_paid`, e.g. an authorization that expired unused) and `resume()`. `lastPaidResult` gives the provenance of the last paid answer (original/deferred, live/stored, paid/generated times, body sha256). Against a server that does not offer recovery (older, or with recovery switched off) the result is the previous behaviour: a re-presented proof ends in the 409 `replay_detected` and is surfaced, never re-paid. **API-key users: no change.**

> **New in 0.14.0 — named subscriptions: several independent subscriptions per socket.** `subscribe({ subId, channels, filters })`, `updateSubscription(subId, filters)`, `unsubscribe(subId)`, `getSubscriptions()` / `listSubscriptions()`. Each named subscription has its own channels and filters (the server caps the total per connection, default included: PRO 5, ULTRA 10, BUSINESS 20); frames carry `evt.sub_id`; an event matching several subscriptions is delivered once per subscription (dedupe per `(sub_id, id)`). Resume is per subscription with one commit for the connection. The plain `subscribe(channels, filters)` API is unchanged. See "Named subscriptions" in the stream section.
> **Also in 0.14.0 — `rhc:token_prices` and enriched RHC trade payloads (WS Phase 2).** A tenth RHC channel, `rhc:token_prices` (PRO+, address-scoped): subscribe with `filters.addresses` (25 / 100 / 250 per connection on PRO / ULTRA / BUSINESS, rejected above the cap) and receive one `snapshot: true` frame per address, then ticks derived from the RHC trade feed at most once per address per 250 ms, each typed `RhcTokenPriceTick` with `quality` fresh | stale | unreliable and a `quality_reason`; a stale or unreliable price is never delivered as fresh. `rhc:dex_trade` / `rhc:dex_trade_unattributed` frames now carry additive enrichment, typed `RhcDexTradeEvent` / `RhcDexTradeUnattributedEvent`: exact `amount_in_raw` / `amount_out_raw` decimal strings (never floats), `token` + `quote` identity with decimals, `metadata_status`, `price_status` / `price_source` / `price_observed_at`, `mc_status` (why `mc_usd` is null) and `side` / `side_reason`. Every existing field keeps its name.

> **New in 0.13.0 — stream recovery: resume cursor, de-duplication, honest gaps.** The managed stream now tracks the cursor `{ instance, seq, ts }` of the last frame your handlers finished and resumes after it on every reconnect (the v1 `resume` request, with an automatic fallback to `replay_since_seq` / `replay_since_ts` on older servers). Delivery is at-least-once, de-duplicated by event `id`; new lifecycle events `cursor`, `replay`, `gap` (what could not be recovered — a `seq` gap is never loss) and `fatal`. Close codes are handled: 4001 re-fetches the token (bounded), 4002 waits ≥ 60 s instead of looping every second, 4003 stops, 4008 resumes; the backoff resets only after a `subscribed` ack. Every server `warning` frame is emitted (incl. `channels_rejected` / `channels_revoked`). `StreamChannel` / `STREAM_CHANNELS` now list all nine RHC channels (adds `rhc:dex_trades_unattributed`, `rhc:new_tokens`, `rhc:token_locks`); `PriceAlertEvaluation.mode` is `"event_driven" | "polled"` with the new optional `trigger` / `fallback_poll_seconds`. See the stream section's "Recovery" notes.

> **New in 0.11.0 — BREAKING for keyless (x402) mode only: an explicit payment policy is required (security fix, SDK-01).** Before, a keyless client signed whatever USDG amount and recipient a 402 challenge asked for. Now `createKeylessClient(key, baseUrl, paymentPolicy)` / `new RobinhoodChainX402({ privateKey, paymentPolicy })` requires `{ payTo, maxAmountAtomic, maxTotalAmountAtomic }` (optional `timeoutMs`, `authorizationTtlSeconds`, `beforePayment`), and the client refuses before signing any challenge whose scheme, network (`eip155:4663`), asset (USDG), recipient or amount falls outside it. Use the canonical merchant address below and caps of at least `40000` (0.04 USDG) per call. The budget is per client instance: it is not wallet-wide, not shared between clients or processes, and resets when a new instance is created. A paid response that arrives after the payment deadline is still returned with its receipt. **API-key (`msk_`) users: no change, no new config.** Keyless requires `baseUrl` exactly `https://madeonsol.com`.

> **New in 0.10.0 — 11 endpoints closing the RHC agentic-infra coverage gap.** Found by an internal audit comparing this client against MCP/ElizaOS/SAK (which already had all of these): `kolCoordination`, `kolFirstTouches`, `deployerTrajectory`, `deployerTokens`, `deployerHistory`, `deployerBestTokens`, `deployerStats`, `recentBonds`, `tokenBatch`, `tokenBatchBuyerQuality` (the last two use the body-capable `send()` path — key-mode only, same as every other write), and `tokenEarlyBuyers` — first buyers of a token, ranked, with still-holding status, previously unreachable from any agent surface.
>
> **New in 0.9.1 — stream tokens never expire.** `POST /api/v1/stream/token` now returns the **same token on every call, forever** (server change of 2026-08-27). `StreamToken.expires_at` is typed `string | null` and `next_refresh_at` `string | null` — both are **always `null`** now and kept only for wire compatibility; the response gained `rotated: boolean` and `lifetime: string`. A token only stops working when the subscription lapses or you replace it with the new `client.getStreamToken({ rotate: true })` (the previous value keeps working for 60 s). The server never rotates on its own and never sends `token_refresh` unless you rotated; a `4001` close means "mint again", never a timer. Preferred handshake auth is `Authorization: Bearer <token>` (`?token=` still works and is masked in access logs); RHC channels ride the same socket and token as Solana. `client.stream()` already fetched a token on every (re)connect and never read `expires_at`, so its behavior is unchanged — only its docs are.

> **New in 0.9.0 — tokenized equities + the rug signal (key mode).** The two routes flagged as "bindings follow" in 0.7.0 are now bound: `client.equities(params?)` → `GET /rhc/equities` (**BASIC**, typed `EquitiesResponse` / `RhcEquity`) lists every official Robinhood tokenized stock/ETF (NVDA, SPY, AAPL, …) with live price / MC / liquidity and 24h trades / ETH volume / buyer-seller split. **Identity is the issuer BEACON, never the name** — a token is listed only if its contract is an EIP-1967 beacon proxy on Robinhood's issuer beacon, read from our own node; on ship day there were 20 fake "GameStop • Robinhood Token" contracts and 8 fake NVDAs with the exact official suffix, and none appear here. `client.lpEvents(params?)` → `GET /rhc/lp-events` (**PRO+**, typed `LpEventsResponse` / `RhcLpEvent`) is the liquidity **removals** feed — Uniswap v2/v3 `Burn` + v4 `ModifyLiquidity` with a negative delta on tracked pools, each row enriched with the token, the provider wallet, `provider_is_token_deployer` (the classic rug tell) and `provider_kol_name`. Removals ONLY: adds are not persisted, so an empty page means "no removals seen", never "no liquidity activity" — the `coverage` block says `adds_persisted: false`. Amounts are raw uint256 strings; v4 rows carry `liquidity` only. Filter by `token` / `pool` / `provider` / `dex`, cursor via `next_before`. Data since 2026-08-05. Both are **key mode only** — neither is on the 10-endpoint x402 rail; a keyless client throws `KeylessNotAvailableError` for them.

> **New in 0.8.0 — `holder_growth`: who arrived and who left.** `client.tokenHolders(address)` (key mode and the keyless USDG rail alike — same handler) now returns `holder_growth` on `GET /rhc/tokens/{address}/holders`: `{ "1h", "24h", "7d" }` × `{ cutoff_block, entered, entered_still_holding, exited, net }`. *entered* = addresses whose first `Transfer` of the token landed at-or-after the window's cutoff block (any current balance); *entered_still_holding* = those still non-zero; *exited* = pre-existing holders whose last movement in the window left them at zero; *net* ≈ the change in `holder_count`. Pools and burn addresses are excluded from every count. This exists because RHC balances are folded from ERC-20 Transfer logs on our own node — the fold keeps first-seen and last-moved blocks per address and retains zero-balance rows — so it is a direct read, not an estimate; the Solana census is a point-in-time ledger scan with no history and cannot answer this. A window is `null` (never 0) only when the chain had no ingested trades in it; the whole block is `null` only if the growth read failed. Sanity check from ship day: a token launched that morning showed 593 entered / 560 still holding over 24h, and `holder_count` was exactly 560.

> **New in 0.7.0 — keyless x402 mode.** `createKeylessClient("0x…", undefined, paymentPolicy)` / `new RobinhoodChainX402({ privateKey, paymentPolicy })`: any EVM wallet holding USDG on chain 4663 can call `kolFeed`, `kolHotTokens`, `kolLeaderboard`, `token`, `tokenBuyerQuality`, `tokenKolConsensus`, `tokenRisk`, `tokenHolders`, `walletPnl` and `deployerAlerts` with no API key. The signature is EIP-712 over the USDG domain `{ Global Dollar, 1, 4663 }`, one payment attempt per call, `client.lastPayment` exposes the on-chain settlement (`transaction`, `payer`). Requires the optional peer dependency `viem` (`npm i viem`); key mode still has zero runtime deps. Calling any other method on a keyless client throws `KeylessNotAvailableError` — it names the rail, it does not silently downgrade. Also new on the server this release: `/rhc/equities` (beacon-verified tokenized stocks/ETFs), `/rhc/tokens?sort=newest&since=`, `/rhc/lp-events` — key-mode bindings for those follow in the next minor.

> **New in 0.6.0 — wallet intelligence.** Ten new operations covering the Robinhood Chain wallet surface, which had no SDK binding at all until now: `wallet()` (90-day profile with reputation flags), `walletPnl()` (FIFO PnL with daily curve, closed and open positions), `walletPositions()` (open book marked to market), `walletTrades()` (per-wallet keyset-paginated tape), plus the watchlist — `walletTrackerList()`, `walletTrackerAdd()`, `walletTrackerRemove()`, `walletTrackerRelabel()`, `walletTrackerTrades()` and `walletTrackerSummary()`. Everything is **ETH**-denominated, and cost basis is FIFO over a rolling 90-day window — `cost_basis_observable_from` names the date the window opens, so a position opened before it reads as a sell with no matching buy. The profile / PnL / positions trio shares ONE snapshot cache server-side, so calling all three on an address costs roughly one computation rather than three; `cache_hit` says which call paid for it. Watchlist quotas are **per chain** (PRO 50 / ULTRA 250 / BUSINESS 1,000 RHC wallets), independent of your Solana list. Dependency ranges are now bounded to the versions actually tested (`@x402/*` `^2.x`, `@solana/kit` `^5.5.1`) instead of open-ended `>=0.0.1`, and the lazily-imported x402 peers are marked optional — a keyed install no longer pulls the whole Solana stack.

Holder concentration, bundle share, per-token top traders and wallet profiles can be researched with the [x402 token research guide](https://madeonsol.com/docs/x402-token-research). Each RHC request has its own native USDG offer. Compare the amount in the challenge with the configured budget before signing.

## Install

```bash
npm install robinhood-chain-x402
# keyless x402 mode additionally needs viem:
npm install viem
```

> Zero required runtime dependencies in key mode. The live stream will use the optional [`ws`](https://www.npmjs.com/package/ws) package on Node when present (recommended on Node ≥ 22 for a clean process exit); the browser uses the native `WebSocket`.

## Quick start (10 seconds)

```ts
import { createClient } from "robinhood-chain-x402";

const client = createClient("msk_your_api_key_here"); // free tier at madeonsol.com/pricing

// Live KOL buys/sells on Robinhood Chain (chain id 4663)
const { trades } = await client.kolFeed({ limit: 10, action: "buy" });
console.log(trades);
```

### Advanced initialization

```ts
import { RobinhoodChainX402 } from "robinhood-chain-x402";

const client = new RobinhoodChainX402({
  apiKey: "msk_...",
  baseUrl: "https://madeonsol.com", // optional override
});
```

### Keyless x402 mode — pay per call in USDG, no API key

**Canonical MadeOnSol merchant address (USDG on Robinhood Chain, chain 4663):**
`0xb2Af9Ad9EE09dAc999ac5A6Db993739128b27F10`. It is pinned here (GitHub + registry
README) so you do not have to take it from a 402; https://madeonsol.com/api/x402/rhc
lists the same value as a second check. If a challenge names any other address the
client refuses to sign; that is the point of the policy. A rotation would ship as a
new package release with a changelog entry, never only in a 402.

```ts
import { createKeylessClient, KEYLESS_ENDPOINTS } from "robinhood-chain-x402";

// An EVM wallet that holds USDG on Robinhood Chain (chain 4663). No ETH needed.
// Read the key from the environment — never hard-code it.
const agent = createKeylessClient(process.env.RHC_PAYER_KEY!, undefined, {
  payTo: "0xb2Af9Ad9EE09dAc999ac5A6Db993739128b27F10", // canonical MadeOnSol merchant (see above)
  maxAmountAtomic: "40000",           // At most 0.04 USDG per authorization.
  maxTotalAmountAtomic: "1000000",    // At most 1 USDG for this client instance.
});

// Keyless methods return `unknown`: narrow the shape you read.
const risk = (await agent.tokenRisk("0xd0601ce157db5bdc3162bbac2a2c8af5320d9eec")) as { score?: number; sellability?: unknown }; // NVDA; the USDG leg has a $0.04 floor
console.log(risk.score, risk.sellability, agent.lastPayment?.transaction); // settlement tx on Robinhood Chain

// Keyless rail = 13 endpoints; anything else throws KeylessNotAvailableError:
console.log(KEYLESS_ENDPOINTS);
```

How it works: the first request gets a `402` with `accepts[]`; the client validates the exact USDG/`eip155:4663` offer against the trusted recipient and configured limits, signs an EIP-3009 `transferWithAuthorization` (EIP-712 domain `{ name: "Global Dollar", version: "1", chainId: 4663 }`, at most 60-second validity by default (also capped by the challenge), 5-second valid-after clock skew, random 32-byte nonce) with `viem`, and retries with `PAYMENT-SIGNATURE`. Our facilitator verifies balance + nonce and settles on-chain (`transferWithAuthorization`, gas paid by us); the `PAYMENT-RESPONSE` header comes back decoded on `client.lastPayment`. Prices: from **$0.04** on the USDG leg (the relayer's gas floor); the same endpoints also accept USDC on Solana via [`madeonsol-x402`](https://www.npmjs.com/package/madeonsol-x402).

**Only declared query parameters are accepted on the keyless rail.** Each x402 route accepts exactly the parameters its 402 challenge advertises (`accepts[].outputSchema.input.queryParams`, also listed per endpoint at https://madeonsol.com/api/x402/rhc). Any other query parameter (including a key-mode-only filter or a cache-buster) is refused with `400` `undeclared_parameter` and an `unsupported_params` list, before any payment is verified or settled, so you are never charged for it. Declared parameters with an invalid value keep their own `400`.

### Required payment policy (SDK-01 upgrade)

Keyless construction now requires `paymentPolicy`; API-key mode is unchanged. This is a
breaking keyless change: deploy updated callers together with the next reviewed release.
The recipient must come from trusted configuration, never copied from an untrusted 402.
Only `exact`, chain `eip155:4663`, and USDG contract
`0x5fc5360d0400a0fd4f2af552add042d716f1d168` are allowed. HTTPS is required and
redirects are refused on both requests. Amounts are positive decimal strings or bigint
in atomic units (1 USDG = 1,000,000); challenge amounts must be decimal strings.

`maxAmountAtomic` caps each authorization; `maxTotalAmountAtomic` caps the lifetime of
one client, including concurrent requests. `authorizedAmountAtomic` reports reserved
plus signer-attempted units. A denied/timed-out approval releases its unsigned reservation;
once signing is invoked, the reservation remains consumed even if signing, HTTP or
settlement fails. This deliberately counts uncertain outcomes, not confirmed expenditure.
There is no automatic reset or refund. New clients/processes have separate budgets: use
one long-lived client per allowance; a wallet-wide/durable budget needs an external coordinator.

Optional `beforePayment(proposal)` may return a boolean or Promise<boolean>; only literal
`true` approves. The proposal is immutable and built-in checks cannot be waived by the hook.
`timeoutMs` defaults to 30000 for the whole keyless operation, including approval/signing;
`authorizationTtlSeconds` defaults to 60 and may be 1–300. A late signature is never submitted.
Timeout cannot undo a proof already sent or forcibly stop synchronous application code.

## Endpoints — all 75 Robinhood Chain routes the client binds

Every method maps 1:1 to an /api/v1/rhc/… route. Fields are EVM-native. Everything is a GET except the two batch reads, the three watchlist mutations and the four rule engines at the bottom, which are full CRUD.

### KOL intelligence

| Method | Route | Tier | Description |
|---|---|---|---|
| `kolFeed(params?)` | `/api/v1/rhc/kol/feed` | BASIC | KOL trade feed — every buy/sell from tracked KOLs' verified EVM wallets, enriched with MC/peak and `mc_multiple_since_trade` (real-time on PRO+ and x402; 5-min delay on free keys) |
| `kolLeaderboard(params?)` | `/api/v1/rhc/kol/leaderboard` | BASIC | KOLs ranked by trade count then net ETH flow over `24h`/`7d`/`30d` |
| `kolHotTokens(params?)` | `/api/v1/rhc/kol/hot-tokens` | BASIC | Consensus tokens bought by 2+ distinct KOLs in the window |
| `kol(wallet)` | `/api/v1/rhc/kol/{wallet}` | BASIC | Single KOL profile — aggregate stats + 50 most recent trades |
| `kolScoutLeaderboard(params?)` | `/api/v1/rhc/kol/scouts/leaderboard` | PRO+ | Scout KOL leaderboard — KOLs whose first touches drew other KOLs within 4 h (30 days) |
| `kolCoordination(params?)` | `/api/v1/rhc/kol/coordination` | BASIC | Tokens bought by N+ distinct KOLs in the window, with the per-KOL cohort breakdown |
| `kolFirstTouches(params?)` | `/api/v1/rhc/kol/first-touches` | BASIC | The globally earliest tracked-KOL buy per token |

### DEX trade tape

| Method | Route | Tier | Description |
|---|---|---|---|
| `trades(params?)` | `/api/v1/rhc/trades` | PRO+ | Every Uniswap v2/v3/v4 swap with the effective `trader_eoa`, gas/ordering for MEV, and KOL/deployer flags |
| `lpEvents(params?)` | `/api/v1/rhc/lp-events` | PRO+ | Liquidity **removals** feed — v2/v3 `Burn` + v4 negative `ModifyLiquidity` on tracked pools; `provider_is_token_deployer` = rug tell. Removals by default; `action: "add" \| "pool_created" \| "all"` opts into adds (7 days) and pool creations (server 2026-09-23), with depth fields `in_range` / `active_share` / `share_of_reserves` / `material`; raw uint256 string amounts; filters `token` / `pool` / `provider` / `dex` / `action`, cursor `next_before` |

> **`trader_eoa` is the effective trading account**, not simply `tx.from`. On an ordinary transaction it *is* `tx.from`; when the trade was bundled through ERC-4337 it is the userOp sender (`UserOperationEvent`), never the bundler that relayed it. It is still an EOA either way — on Robinhood Chain a userOp sender is a normal EOA carrying an EIP-7702 delegation. Use `trader` only for the swap-log recipient (the router on aggregated swaps).

### Token discovery + intelligence

| Method | Route | Tier | Description |
|---|---|---|---|
| `tokens(params?)` | `/api/v1/rhc/tokens` | PRO+ | Live-priced token discovery — MC, liquidity, peak MC + drawdown, launchpad, deployer tier |
| `equities(params?)` | `/api/v1/rhc/equities` | BASIC | Every official Robinhood tokenized stock/ETF — identity = issuer **beacon** (never the name), live price / MC / liquidity, 24h trades / ETH volume / buyers vs sellers. `sort` volume\|trades\|market_cap\|last_trade\|symbol, `symbol` exact, `q` substring, `limit` ≤ 300 |
| `token(address)` | `/api/v1/rhc/tokens/{address}` | BASIC | Full token snapshot — price/MC/FDV, graduation, deployer block, KOL activity, pools |
| `tokenCandles(address, params?)` | `/api/v1/rhc/tokens/{address}/candles` | PRO+ | 1-minute OHLC candles — price + MC OHLC, close liquidity, volume with buy/sell split |
| `tokenKolConsensus(address)` | `/api/v1/rhc/tokens/{address}/kol-consensus` | PRO+ | KOL positioning — buyers vs sellers, exit rate, `net_flow_eth`, median entry MC (ULTRA adds wallet lists) |
| `tokenBuyerQuality(address)` | `/api/v1/rhc/tokens/{address}/buyer-quality` | BASIC | 0–100 early-buyer quality with bundle-buyer + dump-cluster legs |
| `tokenBundle(address)` | `/api/v1/rhc/tokens/{address}/bundle` | BASIC | Launch-bundle detection (`same_block`) + how much the cohort still holds |
| `tokenTopTraders(address, params?)` | `/api/v1/rhc/tokens/{address}/top-traders` | PRO+ | Wallets ranked by observed ETH flow (`sell − buy`), **not profit**; `fifo.realized_pnl_eth` is separate and may be partial |
| `tokenFlow(address, window?)` | `/api/v1/rhc/tokens/{address}/flow` | PRO+ | Net flow split by cohort (kol → bot → dump_cluster → early_buyer → …); positive `net_eth` means that cohort distributed |
| `tokenPeakHistory(address, params?)` | `/api/v1/rhc/tokens/{address}/peak-history` | PRO+ | Two peaks because they disagree — `peak_mc_usd_recorded` (stored high-water) vs `peak_mc_usd_observed` (candle highs) |
| `tokenRisk(address)` | `/api/v1/rhc/tokens/{address}/risk` | PRO+ | EVM-native risk computed live on-chain — proxy upgradeability, LP custody, simulated **sellability** (never cached) |
| `tokenHolders(address, params?)` | `/api/v1/rhc/tokens/{address}/holders` | PRO+ | Exact holder set from `Transfer` logs + concentration. **Check `verified` first**; `balance` is a raw uint256 string. `holder_growth` (`"1h"` / `"24h"` / `"7d"`) = `entered`, `entered_still_holding`, `exited`, `net` ≈ Δ `holder_count` per window (pools/burns excluded; a window is `null` only when the chain had no ingested trades in it) |
| `tokenIntelligence(address, params)` | `/api/v1/rhc/tokens/{address}/intelligence` | PRO+ | Include-scoped token intelligence (several research modules in one call); `watchTokenIntelligence()` builds on it (see below) |
| `tokenBundleClusters(address, params?)` | `/api/v1/rhc/tokens/{address}/bundles` | PRO+ | Every coordinated buy cluster in a window, launch and later |
| `tokenBundleShare(address, params?)` | `/api/v1/rhc/tokens/{address}/bundle-share` | PRO+ · keyless | Share of supply held now by all bundle wallets |
| `tokenKolTrades(address, params?)` | `/api/v1/rhc/tokens/{address}/kol-trades` | BASIC (`include_balances` PRO+) | Every KOL trade on one token |
| `tokenEarlyBuyers(address, params?)` | `/api/v1/rhc/tokens/{address}/early-buyers` | PRO+ | First buyers of a token and whether they still hold |
| `fifoJob(jobKey)` | `/api/v1/rhc/fifo-jobs/{job_key}` | PRO+ | Poll a queued top-traders FIFO computation (`tokenTopTraders(…, { async: true })`) |
| `tokenLocks(params?)` | `/api/v1/rhc/tokens/locks` | PRO+ | Newest lock / vesting contracts across all tokens (create-only; withdrawals not tracked) |
| `tokenLockSummary(address, params?)` | `/api/v1/rhc/tokens/{address}/locks` | PRO+ | Locks & vesting on one token with a live locked / next-unlock summary |
| `tokenUnlocks(params?)` | `/api/v1/rhc/tokens/unlocks` | PRO+ | Upcoming unlock events across all active lock / vesting contracts |
| `tokenBatch(addresses)` | `POST /api/v1/rhc/token/batch` | BASIC | Up to 50 tokens in one call (key mode only) |
| `tokenBatchBuyerQuality(addresses)` | `POST /api/v1/rhc/tokens/batch/buyer-quality` | BASIC | Early-buyer quality for up to 20 tokens (key mode only) |

### Deployer hunter + smart money

| Method | Route | Tier | Description |
|---|---|---|---|
| `deployerLeaderboard(params?)` | `/api/v1/rhc/deployer-hunter/leaderboard` | BASIC | 99k+ deployers ranked by reputation — `graduation_rate` ($40K+ peak MC), `runner_rate` ($100K+) |
| `deployer(address)` | `/api/v1/rhc/deployer-hunter/{address}` | BASIC | Single deployer profile + 50 most recent tokens (unknown wallets → `is_deployer: false`) |
| `deployerTrajectory(address)` | `/api/v1/rhc/deployer-hunter/{address}/trajectory` | BASIC | Is this deployer getting better or worse |
| `deployerTokens(address, params?)` | `/api/v1/rhc/deployer-hunter/{address}/tokens` | BASIC | Paginated launch history |
| `deployerHistory(address, params?)` | `/api/v1/rhc/deployer-hunter/{address}/history` | PRO+ | Deploy history + reputation row |
| `deployerActivity(address, params?)` | `/api/v1/rhc/deployer-hunter/{address}/activity` | PRO+ | Launches and own-token buys/sells as one timeline |
| `deployerBestTokens(params?)` | `/api/v1/rhc/deployer-hunter/best-tokens` | BASIC | Top launches from reputable deployers |
| `deployerStats()` | `/api/v1/rhc/deployer-hunter/stats` | BASIC | Chain-wide deployer reputation census |
| `recentBonds(params?)` | `/api/v1/rhc/deployer-hunter/recent-bonds` | BASIC | Recent graduations |
| `deployerAlerts(params?)` | `/api/v1/rhc/deployer-hunter/alerts` | BASIC · keyless | Launch alerts from tracked (graded) deployers — tier, lifetime bond rate, MC at alert; `since` = polling cursor (feed back `next_since`) |
| `alphaWallets(params?)` | `/api/v1/rhc/alpha-wallets` | PRO+ | Wallets ranked by observed ETH flow and win-rate heuristics; `net_eth` is not FIFO profit |

### Wallets

| Method | Route | Tier | Description |
|---|---|---|---|
| `wallet(address)` | `/api/v1/rhc/wallet/{address}` | PRO+ · keyless | 90-day wallet profile with reputation flags and verified holdings |
| `walletPnl(address)` | `/api/v1/rhc/wallet/{address}/pnl` | PRO+ · keyless | FIFO PnL in ETH, daily curve, closed + open positions |
| `walletPositions(address)` | `/api/v1/rhc/wallet/{address}/positions` | PRO+ | Open positions with on-chain `holding_status` |
| `walletTrades(address, params?)` | `/api/v1/rhc/wallet/{address}/trades` | PRO+ | One wallet's trade tape |
| `walletTrackerList()` | `GET /api/v1/rhc/wallet-tracker/watchlist` | PRO+ | Your RHC watchlist (per chain: PRO 50 / ULTRA 250 / BUSINESS 1,000) |
| `walletTrackerAdd(params)` | `POST /api/v1/rhc/wallet-tracker/watchlist` | PRO+ | Track a wallet |
| `walletTrackerRemove(address)` | `DELETE /api/v1/rhc/wallet-tracker/watchlist/{address}` | PRO+ | Untrack a wallet |
| `walletTrackerRelabel(address, label)` | `PATCH /api/v1/rhc/wallet-tracker/watchlist/{address}` | PRO+ | Relabel a tracked wallet |
| `walletTrackerTrades(params?)` | `/api/v1/rhc/wallet-tracker/trades` | PRO+ | Merged trade feed across your tracked wallets |
| `walletTrackerSummary(params?)` | `/api/v1/rhc/wallet-tracker/summary` | PRO+ | Activity summary across your tracked wallets |

### Rule engines — push, not polling

Four server-side rule engines that watch the RHC tape for you and deliver over webhook or WebSocket. **Every quota is per chain** — configuring RHC rules never consumes your Solana budget. A `webhook_secret` is returned exactly once on create; payloads are signed HMAC-SHA256 over `` `<timestamp>.<body>` `` in the `X-MadeOnSol-Signature` header: lowercase hex with no prefix, `<timestamp>` is the `X-MadeOnSol-Timestamp` header in unix **milliseconds**, `<body>` is the exact raw request body, and the key is the `webhook_secret` string exactly as returned (do not hex-decode it).

| Method | Route | Tier | Description |
|---|---|---|---|
| `copyTradeList()` | `GET /api/v1/rhc/copytrade/subscriptions` | PRO+ | Your copy-trade rules |
| `copyTradeCreate(params)` | `POST /api/v1/rhc/copytrade/subscriptions` | PRO+ | Follow up to 250 source wallets per rule (tier limit), any valid `0x` address, KOL or not (since 2026-10-04); sizes are **ETH**, and there is no MC band (the RHC notify payload carries no market cap). Read `subscription.source_admission` (`any_wallet`) and `operational_state` on the response (also on list / get / update) |
| `copyTradeGet(id)` | `GET /api/v1/rhc/copytrade/subscriptions/{id}` | PRO+ | One rule (numeric id) |
| `copyTradeUpdate(id, params)` | `PATCH /api/v1/rhc/copytrade/subscriptions/{id}` | PRO+ | Partial update; the wallet cap is re-checked so a rule cannot be PATCHed past its tier |
| `copyTradeDelete(id)` | `DELETE /api/v1/rhc/copytrade/subscriptions/{id}` | PRO+ | Delete a rule (signals cascade) |
| `copyTradeSignals(params?)` | `GET /api/v1/rhc/copytrade/signals` | PRO+ | Fire history — the catch-up path for a missed webhook. Retained 7 days |
| `priceAlertsList()` | `GET /api/v1/rhc/price-alerts` | PRO+ | Your price alerts |
| `priceAlertsCreate(params)` | `POST /api/v1/rhc/price-alerts` | PRO+ | Baseline MC is captured at creation; token must already be tracked with an MC |
| `priceAlertsGet(id)` | `GET /api/v1/rhc/price-alerts/{id}` | PRO+ | One alert (numeric id) |
| `priceAlertsUpdate(id, params)` | `PATCH /api/v1/rhc/price-alerts/{id}` | PRO+ | Only `name`, `delivery_mode`, `webhook_url`, `is_active` are mutable |
| `priceAlertsDelete(id)` | `DELETE /api/v1/rhc/price-alerts/{id}` | PRO+ | Delete an alert (events cascade) |
| `priceAlertsEvents(params?)` | `GET /api/v1/rhc/price-alerts/events` | PRO+ | Dip/recovery fire history. Retained 30 days |
| `coordinationAlertsList()` | `GET /api/v1/rhc/kol/coordination/alerts` | PRO+ | Your coordination rules |
| `coordinationAlertsCreate(params)` | `POST /api/v1/rhc/kol/coordination/alerts` | PRO+ | Fire when N+ tracked KOLs buy the same token inside a rolling window |
| `coordinationAlertsGet(id)` | `GET /api/v1/rhc/kol/coordination/alerts/{id}` | PRO+ | One rule (UUID) |
| `coordinationAlertsUpdate(id, params)` | `PATCH /api/v1/rhc/kol/coordination/alerts/{id}` | PRO+ | Partial update |
| `coordinationAlertsDelete(id)` | `DELETE /api/v1/rhc/kol/coordination/alerts/{id}` | PRO+ | Delete a rule (cooldown state + signals cascade) |
| `firstTouchSubscriptionsList()` | `GET /api/v1/rhc/kol/first-touches/subscriptions` | ULTRA+ | Your first-touch subscriptions |
| `firstTouchSubscriptionsCreate(params)` | `POST /api/v1/rhc/kol/first-touches/subscriptions` | ULTRA+ | Push when a token gets its FIRST tracked-KOL buy |
| `firstTouchSubscriptionsGet(id)` | `GET /api/v1/rhc/kol/first-touches/subscriptions/{id}` | ULTRA+ | One subscription (UUID) |
| `firstTouchSubscriptionsUpdate(id, params)` | `PATCH /api/v1/rhc/kol/first-touches/subscriptions/{id}` | ULTRA+ | `filters` is a whole-object **replace**, not a merge |
| `firstTouchSubscriptionsDelete(id)` | `DELETE /api/v1/rhc/kol/first-touches/subscriptions/{id}` | ULTRA+ | Delete a subscription |

> **RHC price alerts are event-driven, but not sub-second.** Since 2026-09-15 alerts are evaluated as trades land on the `rhc:dex_trade` feed, with a price-table poll (every 5 s while the feed is degraded or a trade carried no market cap, every 60 s otherwise) and a trade-tape replay after a feed outage as safety nets. Latency is a few seconds (the chain trade flush is ~2 s) — **do not assume parity with the Solana alerts, which are sub-second.** The create response spells this out in its `evaluation` block (`mode: "event_driven"`, `trigger`, `fallback_poll_seconds`; `interval_seconds` is kept for compatibility and equals the fast fallback poll).

> **Coordination scoring is comparable to Solana, but not identical.** The shared v1 scorer runs, `quality` is a real KOL win-rate, and `earliness` is **defaulted** — RHC has no early-entry equivalent. Every fired signal records which components were real in `score_inputs`.

> **First-touch filters are not the Solana set.** RHC has no scout score, so `min_scout_tier` and `min_n_touches` do not exist here rather than silently matching nothing; `min_kol_winrate` and `strategy` are the quality gates. Unknown filter keys are rejected with a 400, not ignored.

```ts
// Follow three wallets, 0.05 ETH per copy, pushed over WebSocket
const { subscription, webhook_secret } = await client.copyTradeCreate({
  name: "degen desk",
  source_wallets: ["0xaaa...", "0xbbb...", "0xccc..."],
  min_trade_eth: 0.01,
  sizing_mode: "fixed",
  sizing_amount: 0.05,
  delivery_mode: "websocket",
});

// Catch up on anything the webhook missed in the last hour
const since = new Date(Date.now() - 3_600_000).toISOString();
const { signals } = await client.copyTradeSignals({ subscription_id: subscription.id, since });

// Alert me if this token drops 30% from where it is right now
await client.priceAlertsCreate({ token_address: "0xToken...", drop_pct: 30, recovery_pct: 15, webhook_url: "https://example.com/hook" });
```

### Examples

> **Deployer tiers ride `runner_rate`, not `graduation_rate`.** Since migrations 267 + 269, `elite` = 5+ tokens, 24h+ of deployer history, `runner_rate >= 0.50` ($100K+ peak MC); `good` = same with `>= 0.25`. `graduation_rate` still means the $40K bar and is still returned on every row — it just no longer sets the tier (it proved farmable by operators rotating wallets). Only `spammer` still keys off it (20+ tokens, `graduation_rate < 0.05`).

```ts
// Deployer reputation leaderboard — elite deployers first
const { deployers } = await client.deployerLeaderboard({ sort: "runner_rate", tier: "elite" });

// Is this token's early cohort a launch bundle that's still holding?
const { bundle } = await client.tokenBundle("0xToken...");
console.log(bundle.bundle_kind, bundle.held_pct_of_supply);

// Tokenized equities ranked by 24h ETH volume — beacon-verified, so no fake NVDA/GameStop contracts
const { equities, identity } = await client.equities({ sort: "volume", limit: 20 });
console.log(identity.method, equities[0]?.symbol, equities[0]?.price_usd, equities[0]?.trades_24h);

// Rug watch — liquidity REMOVALS for one token (adds are never persisted; coverage.adds_persisted is false)
const { events, next_before } = await client.lpEvents({ token: "0xToken...", limit: 50 });
for (const ev of events) if (ev.provider_is_token_deployer) console.warn("deployer pulled LP:", ev.tx_hash, ev.dex);

// Smart-money memecoin traders only, biggest net ETH first
const { wallets } = await client.alphaWallets({ classification: "smart_money", min_memecoin_share: 0.7 });
```

## Trading terminal snapshot + WebSocket bridge

The new `watchTokenIntelligence()` helper joins an existing RHC Intelligence REST snapshot to token-scoped WebSocket price/risk/candle updates. It **does not** poll the full Intelligence endpoint for every trade.

```ts
import { RobinhoodChainX402 } from "robinhood-chain-x402";
const client = new RobinhoodChainX402({ apiKey: process.env.MADEONSOL_API_KEY! });
const address = process.env.RHC_TOKEN_ADDRESS!;
const stream = client.stream(); // Share one socket across terminal widgets.
const widget = client.watchTokenIntelligence(address, {
  stream, subId: "rhc_panel_1", tier: "PRO",
  include: ["snapshot", "risk", "flow"], // cost 7, PRO+
  onChange(view) {
    console.log({ modules: view.snapshot?.modules, live: view.live.snapshot?.data,
      stale: view.stale, incomplete: view.incomplete });
  },
});
// widget.dispose() closes only this panel's named subscription.
// stream.close() after all panels are removed.
```

Stream gaps and reorgs are not magically reconstructed by a fresh REST read. The controller retains `incomplete` after a gap until you independently verify missing history and acknowledge recovery. A risk event signals a **verdict change during a recheck**, not an ongoing stream of recalculated risk scores. Price ticks update a live overlay; they do not replace an older module's `as_of` or `coverage`. RHC `rhc:dex_trades` is a **broadcast of the broader DEX market, not server-filtered to one token**: it is OFF by default and requires `tier:"ULTRA"` (or BUSINESS/ENTERPRISE) plus `includeRhcFirehose:true`. Similarly, `includeKolBroadcast:true` opts into the global KOL feed. Keyed subscription mode only; keyless x402 cannot open this push stream. Example: `examples/terminal-intelligence-watch.mjs`.

**Publication status:** `watchTokenIntelligence()` ships in the published SDK since 0.21.0, on top of the keyed `tokenIntelligence()` method.

## Streaming

Managed WebSocket stream over ws-streaming (`wss://madeonsol.com/ws/v1/stream`). Handles the token fetch on every (re)connect, auto-reconnect with backoff, and heartbeat liveness. Stream tokens **never expire** (since 2026-08-27) — there is no refresh timer; `client.getStreamToken()` returns the same token every call (`expires_at` / `next_refresh_at` are always `null`), and `getStreamToken({ rotate: true })` replaces it (the old one keeps working for 60 s). Fourteen RHC channels:

| Channel | Emits | Tier | Scope |
|---|---|---|---|
| `rhc:kol_trades` | `rhc:kol_trade` | PRO+ | broadcast — the live KOL tape |
| `rhc:dex_trades` | `rhc:dex_trade` | **ULTRA+** | broadcast — the full DEX firehose |
| `rhc:dex_trades_unattributed` | `rhc:dex_trade_unattributed` | **ULTRA+** | broadcast — trades on pools with no single "token" side (e.g. WETH/USDG); subscribe with `rhc:dex_trades` for full coverage |
| `rhc:new_tokens` | `rhc:new_token` | **ULTRA+** | broadcast — a token's symbol/name/decimals resolved for the first time |
| `rhc:copytrade:signals` | `rhc:copytrade:signal` | PRO+ | user-scoped — only **your** rules' fires |
| `rhc:price_alert:events` | `rhc:price_alert:dip`, `rhc:price_alert:recovery` | PRO+ | user-scoped; event-driven off each trade (a few seconds), not sub-second |
| `rhc:kol:coordination` | `rhc:kol:coordination` | PRO+ | user-scoped — only **your** rules' fires |
| `rhc:kol:first_touches` | `rhc:kol:first_touch` | PRO+ | broadcast — ULTRA gates only the first-touch *subscription CRUD*, not this channel |
| `rhc:token_locks` | `rhc:token_lock` (+ `rhc:token_unlock_upcoming`, `rhc:token_unlock_available` with `filters.lifecycle: true`) | PRO+ | broadcast — a token lock / vesting contract created on chain; opt-in unlock-schedule events (claims / cancels are not observable on RHC) |
| `rhc:token_prices` | `rhc:token_price` | PRO+ | **address-scoped** — `filters.addresses` required (25 / 100 / 250 per connection); one `snapshot: true` frame per address, then ≤ 1 tick per address per 250 ms with `quality` fresh / stale / unreliable + reason (`RhcTokenPriceTick`); no `seq` / `id` |
| `rhc:lp_events` | `rhc:lp_event` | **ULTRA+** | broadcast — liquidity `add` / `remove` / `pool_created` on tracked Uniswap v2/v3/v4 pools with `in_range`, `active_share`, `share_of_reserves`, `material` (`RhcLpStreamEvent`); filters `RhcLpEventsFilters`; durable resume |
| `rhc:token_candles` | `rhc:candle_closed`, `rhc:candle_revised` (+ `rhc:candle_update` with `filters.updates: true`) | PRO+ | scoped — live 1-minute candles for `filters.addresses` (`RhcCandleClosedEvent` / `RhcCandleUpdateEvent`); durable resume |
| `rhc:token_risk` | `rhc:risk_verdict_changed` (+ `rhc:risk_verdict` snapshot) | PRO+ | scoped — risk-verdict changes for `filters.addresses` (`RhcRiskVerdictChangedEvent`); score HIGHER = SAFER |
| `rhc:wallet_scores` | `rhc:deployer_tier_changed` | PRO+ | scoped — deployer tier changes for `filters.wallets` (0x deployers, `RhcDeployerTierChangedEvent`) |

**Liquidity events and lock schedule (server 2026-09-23).** `rhc:lp_events` frames carry raw `amount0` / `amount1` strings (null on v4 — ModifyLiquidity reports none), the position range and `in_range` / `active_liquidity_delta` / `active_share` for v3/v4 (a share of liquidity at the current price, not of TVL: an out-of-range removal is `active_share: 0`), `share_of_reserves` for v2, and `material: true` for a removal of ≥ 25 %. `in_range` and the active fields are `null` with `active_share_reason: "pool_state_unknown"` when the pool's tick was not known — never guessed. `provider` is usually the router / position manager, not the beneficial owner. No USD field. An invalid filter rejects the channel instead of widening it. On `rhc:token_locks`, `filters.lifecycle: true` adds `rhc:token_unlock_upcoming` (an unlock within 24 h) and `rhc:token_unlock_available` (passed within 30 min — **claimable per the schedule, not claimed**; every frame says `withdrawals_tracked: false`), typed `RhcTokenUnlockScheduleEvent`.

```ts
const stream = client.stream();
stream.subscribe({ subId: "rugs", channels: ["rhc:lp_events"], filters: { actions: ["remove"], material_only: true } });
stream.on("rhc:lp_event", (e) => console.log(e.dex, e.pool, e.action, e.active_share ?? e.share_of_reserves));
stream.subscribe({ subId: "unlocks", channels: ["rhc:token_locks"], filters: { lifecycle: true, events: ["rhc:token_unlock_upcoming"] } });
```

**Candles, risk verdicts and deployer tiers (server 2026-09-23).** All three are PRO+ and **scoped**: per-connection cap PRO 25 / ULTRA 100 / BUSINESS 250 across named subscriptions; over the cap or without a scope the channel is rejected, never truncated. `rhc:token_candles` (`filters.addresses`, a budget separate from `rhc:token_prices`): `rhc:candle_closed` is the stored 1-minute row (id `candle:robinhood:<address>:<bucket epoch s>`), `rhc:candle_revised` the same row rewritten (`revision` n > 0, id suffix `:r<n>`; a restart merge or a spoofed-pool purge); `filters.updates: true` adds `rhc:candle_update`, the in-progress minute (≤ 1 per address per second, a state stream: no id, never replayed, no snapshot). `rhc:token_risk` (`filters.addresses`, optional `risk_events`, `risk_snapshot` default `true`): `rhc:risk_verdict_changed` when a sweep recheck stores a different verdict — the change happened somewhere in `(previous_checked_at, checked_at]`, often days — plus one `rhc:risk_verdict` snapshot frame per address (`frame.snapshot === true`); `score` is 100 − penalties, **higher = safer**, the opposite of Solana's `risk_score`. `rhc:wallet_scores` (`filters.wallets`, 0x deployer addresses, optional `score_events`): `rhc:deployer_tier_changed` after each 5-min `mv_rhc_deployers` refresh (`computed_at` = "recomputed at T", not "changed at T"; `tier_before: null` + `first_appearance: true` for a deployer that appears already ranked, `tier_after: null` when it leaves the matview).

```ts
const stream = client.stream();
stream.subscribe({ subId: "candles", channels: ["rhc:token_candles"], filters: { addresses: [TOKEN], updates: true } });
stream.subscribe({ subId: "risk", channels: ["rhc:token_risk"], filters: { addresses: [TOKEN] } });
stream.subscribe({ subId: "tiers", channels: ["rhc:wallet_scores"], filters: { wallets: [DEPLOYER] } });
stream.on("rhc:candle_closed", (c: RhcCandleClosedEvent) => console.log(c.bucket_start, c.open_price_usd, c.close_price_usd, c.volume_usd));
stream.on("rhc:risk_verdict_changed", (e: RhcRiskVerdictChangedEvent) => console.log(e.token_address, e.changed, e.before.score, "→", e.after.score));
stream.on("rhc:deployer_tier_changed", (e: RhcDeployerTierChangedEvent) => console.log(e.address, e.tier_before, "→", e.tier_after));
```

> **Deprecated:** `rhc:trades` was never a real channel — 0.4.0 subscribers got a `channels_rejected` warning and silence. The server now accepts it as an alias of `rhc:dex_trades` (and acks it under the canonical name), and the SDK keeps the literal marked `@deprecated` so 0.4.0 code compiles. Use `rhc:dex_trades`.

```ts
const stream = client.stream();

stream.on("rhc:kol_trade", (t) => console.log("KOL trade", t));
stream.on("rhc:dex_trade", (t) => console.log("DEX trade", t)); // ULTRA+
stream.on("open", () => console.log("connected to chain 4663"));
// New in 0.5.0 — a refused channel (typo or tier gate) is surfaced instead of
// leaving the stream silently quiet.
stream.on("warning", (w) => console.warn("rejected:", w.code, w.rejected, w.valid_channels));

stream.subscribe(["rhc:kol_trades", "rhc:dex_trades"]);

// later
stream.close();
```

### Recovery: cursor, resume, de-duplication *(new in 0.13.0)*

The stream client keeps a **resume cursor** `{ instance, seq, ts }` — the position of the last frame your handlers finished — and on every reconnect asks the server to resume after it (`subscribe { …, resume }`).

- **"Processed"** means every handler for that frame returned, or the promise it returned settled. Return a promise from an async handler and the cursor waits for it (and for every earlier frame). A handler that throws or rejects still counts as processed; the error goes to `error`.
- **At-least-once, never exactly-once.** After a reconnect a frame can arrive again. The client drops ids it delivered recently (the last 10,000, option `dedupeSize`); anything you persist should still dedupe on `evt.id`. Replayed frames carry `evt.replayed === true`.
- **Persistence.** The cursor lives in memory. Save `stream.getCursor()` (or on every `cursor` event) and pass it back as `{ resume }` to continue after a process restart. Persist the committed cursor, never `getProgress()`.
- **Committed cursor vs progress.** `getCursor()` is the COMMITTED, safe cursor — persist and resume from this one. `getProgress()` is what has been received and handled (replayed frames included) and is not safe to resume from. Live frames commit as they are handled. Replayed frames never commit: the server replays channel by channel, so only a `replay_end` the server calls complete — or one whose gaps are all final — commits, at the server's `last_seq` / `last_ts`. If a recovery is incomplete, or the socket closes mid-replay, the committed cursor stays at the pre-resume point, and live frames after it are delivered but not committed until a later recovery completes (`isRecoveryIncomplete()`). **Trade-off:** the next reconnect re-requests the unrecovered range from the old cursor, and what arrives twice is dropped by id. Call `acceptGap()` once you have backfilled the range the `gap` event named, or decided to skip it. A gap the server calls final is handled by `onUnrecoverableGap` (below).
- **Gaps: what is known, and who decides.** A `gap` event says which channels the server could not rebuild, the **range that may be incomplete** (`skipped.from` → `skipped.to`, plus `from`), the server's `reason`, whether it is `permanent`, and the bounds the server reported (`limits`, and per-channel `time_basis` / `truncated_at_ts` / `retry_after_ms` under `channels`). Events in that range **may** be missing — the number cannot be known, so it is never stated. Backfill the range from REST if you need certainty.
  - **Transient** (`retryable: true` — `backpressure`, `closed`, `source_busy`, `source_error`, `late_ingest_possible`, `row_cap`): the committed cursor stays put, live frames do not commit, and the client resumes again after the server's `retryAfterMs` (for `row_cap`, from `resumeTsHint`), then on every reconnect. `resumeTsHint` is used only when every incomplete **retryable** channel is `row_cap` (a channel whose gap is final does not block it, and is still reported); otherwise the retry asks from the committed cursor again. The client asks again after the server’s `retryAfterMs` at most `maxResumeRetries` times per connection (default 5; the budget resets on every reconnect); when that budget is spent the gap event says `exhausted: true`, the cursor stays where it is, and the next reconnect resumes again.
  - **Final** (`retryable: false` — `not_reconstructable`, `window_exceeded`, and an older server's `ring_truncated` / `instance_changed`): asking again can never fill it. **The SDK then decides to continue** — that is the client's decision, not your approval — and reports it on the same `gap` event with `advancedPastGap: true`, `source: "auto"` and the range being skipped, *before* the cursor moves. Set `onUnrecoverableGap: "stop"` to keep the cursor instead: the stream stops and emits `fatal` with the gap, and you decide (`acceptGap()` then `connect()` continues; `acceptGap()` reports the same gap with `source: "manual"`).
- **Older servers.** Against a server that does not understand `resume` yet, the client falls back to `replay_since_seq` (same server process) or `replay_since_ts` (the server restarted). That only covers the server's in-memory buffer (minutes), and a restart is reported as a `gap` with `instance_changed`.
- **Close codes.** `4001` → the token is re-fetched and the client reconnects (`maxAuthRetries`, default 3, then `fatal`); `4002` connection limit → `error` plus a wait of at least 60 s (`connectionLimitBackoffMs`) — free a ghost slot with the stream-sessions API; `4003` → `fatal`, the client stops; `4008` slow consumer → reconnect and resume. The backoff resets only when the server acks a subscribe, never on a bare socket open.
- **Warnings.** `warning` fires for every server warning frame, including `channels_rejected` and `channels_revoked` (revoked channels are removed from the subscription so reconnects do not re-request them) (a channel dropped after a plan change). A rejected or revoked channel is silent, so handle it.

```ts
const stream = client.stream({ resume: loadCursor() ?? undefined });
stream.on("*", async (data, evt) => {
  await store.upsert(evt!.id, data); // the cursor advances once this resolves
});
stream.on("cursor", (c) => saveCursor(c));        // { instance, seq, ts }
stream.on("gap", (g) => console.warn("may be missing:", g.reasons, g.skipped)); // g.advancedPastGap: the SDK continued past it
stream.on("fatal", (f) => console.error("stream stopped:", f.code, f.reason));
```

### Named subscriptions *(new in 0.14.0)*

One socket can hold several independent subscriptions, each with its own channels and filters; the server caps the total per connection, the default one included (PRO 5, ULTRA 10, BUSINESS 20). `subscribe(channels, filters)` stays the connection's `"default"` subscription and its wire is unchanged; `subscribe({ subId, channels, filters })` opens a named one (`subId`: 1-64 characters of `A-Z a-z 0-9 _ . -`). A frame delivered under a named subscription carries `evt.sub_id`. **An event that matches several subscriptions is delivered once per matching subscription**, each copy stamped with its `sub_id`: the client dedupes per `(sub_id, id)`, so the same event can legitimately reach a handler twice, under two sub_ids. Filters of one subscription never affect another. `updateSubscription(subId, filters)` REPLACES that subscription's filters (`"default"` addresses the plain one), `unsubscribe(subId)` removes it, `getSubscriptions()` is the local view and `listSubscriptions()` asks the server (`list` / `subscriptions`). Server refusals arrive as `warning` frames carrying the `sub_id` and one of `invalid_sub_id`, `too_many_subscriptions`, `unknown_sub_id`, `invalid_filters`, `channels_rejected`, `channels_revoked`, `replay_in_progress`; a subscription refused as `too_many_subscriptions` or `invalid_sub_id` is dropped locally so reconnects stop re-requesting it. Lifecycle events `updated` and `unsubscribed` surface the server acks.

**Resume with several subscriptions** is per subscription: on every reconnect each subscription is re-sent with the same cursor, the server serves one replay per subscription, one after another (`replay_start` … `replay_end` each carry the `sub_id`; live frames are held until the last one ends), and the cursor commits once ALL of them have ended, at the smallest `last_seq` / `last_ts` across them. The `replay` event lists `subscriptions` and the raw `ends` per subscription; a gap's `channels` entries are keyed `sub_id/channel` for named subscriptions, and an incomplete retryable replay is retried for those subscriptions only. Against an older server that ignores `sub_id`, the client emits `warning` `named_subscriptions_unsupported` once.

```ts
const stream = client.stream();
stream.subscribe({ subId: "kol-buys", channels: ["rhc:kol_trades"], filters: { action: "buy" } });
stream.subscribe({ subId: "firehose", channels: ["rhc:dex_trades"], filters: {} });
stream.on("rhc:kol_trade", (t, evt) => console.log(evt!.sub_id, t)); // "kol-buys"
stream.updateSubscription("kol-buys", { action: "buy" });
console.log(await stream.listSubscriptions()); // [{ subId, channels, filters }, …]
stream.unsubscribe("firehose");
```

### New in 0.5.0 — stream fixes

- **Channel names corrected.** `StreamChannel` now lists the six real RHC channels above. 0.4.0's `rhc:trades` never existed server-side; it is now a server-accepted deprecated alias of `rhc:dex_trades` and stays in the union as `@deprecated`.
- **Event names corrected.** The firehose broadcasts `rhc:dex_trade` — a 0.4.0 `on("rhc:trade", …)` handler never fired, and is now a **compile error** so you find it. `StreamEventName` covers all six channels' events.
- **Server warnings surfaced.** `channels_rejected` frames used to be silently dropped; they now emit a typed `"warning"` lifecycle event (`StreamWarning`: `code`, `rejected`, `valid_channels`, `message`).

## Rate limits

Every successful response updates `client.lastRateLimit` from the `X-RateLimit-*` headers:

```ts
await client.kolFeed({ limit: 5 });
console.log(client.lastRateLimit); // { limit, remaining, reset, requestId }
```

## Links

- 🤖 Robinhood Chain overview — https://madeonsol.com/robinhood
- 💰 Pricing & free API key — https://madeonsol.com/pricing
- 📚 API docs — https://madeonsol.com/api-docs

## License

MIT © MadeOnSol

