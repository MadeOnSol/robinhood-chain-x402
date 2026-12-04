/**
 * robinhood-chain-x402 — TypeScript client for the MadeOnSol Robinhood Chain
 * (chain id 4663) API.
 *
 * Robinhood Chain is an Arbitrum Orbit L2. Two auth modes:
 *
 *   • **Key mode** — `{ apiKey: "msk_…" }`: Bearer key against every
 *     /api/v1/rhc/… endpoint (all tiers, RHC bundled at no extra cost).
 *   • **Keyless x402 mode** (since 0.7.0) — `{ privateKey: "0x…", paymentPolicy }`: an EVM
 *     wallet holding USDG on Robinhood Chain pays per call on the x402 rail
 *     (/api/x402/rhc/…, 13 endpoints, from $0.04). The client handles the
 *     402 → sign EIP-3009 `transferWithAuthorization` (EIP-712, viem) → retry
 *     flow itself; the wallet never needs ETH — our facilitator relays gas.
 *     Needs the optional peer dependency `viem` (npm i viem).
 *
 * Get a free API key (200 req/day, no card) at https://madeonsol.com/pricing.
 */
import { PaymentBudget, paymentUrl, withinDeadline, type PaymentPolicy } from "./payment-policy.js";
import { createRecoveringFetch, readPaidResult, x402PaymentErrorFrom, type PaidResultProvenance, type RecoveryOptions } from "./x402-recovery.js";
export { PaymentPolicyError, type PaymentPolicy, type PaymentProposal } from "./payment-policy.js";
export {
  X402PaymentError, readPaidResult, x402RequestHash, recoveryMessage, paymentIdFromProof, classifyPaidResponse,
  PAYMENT_RECOVERY_HEADER, type PaidResultProvenance, type RecoveryOptions,
} from "./x402-recovery.js";
import type {
  KolFeedParams,
  KolFeedResponse,
  KolLeaderboardParams,
  KolLeaderboardResponse,
  KolHotTokensParams,
  KolHotTokensResponse,
  RhcKolProfileResponse,
  TradesParams,
  TradesResponse,
  LpEventsParams,
  LpEventsResponse,
  TokenLocksParams,
  TokenLocksResponse,
  TokenLockSummaryParams,
  TokenLockSummaryResponse,
  TokenUnlocksParams,
  TokenUnlocksResponse,
  TokensParams,
  TokensResponse,
  EquitiesParams,
  EquitiesResponse,
  RhcTokenDetailResponse,
  CandlesParams,
  CandlesResponse,
  RhcKolConsensusResponse,
  RhcBuyerQualityResponse,
  RhcTokenIntelligenceParams,
  RhcTokenIntelligenceResponse,
  RhcBundleResponse,
  DeployerAlertsParams,
  DeployerAlertsResponse,
  DeployerLeaderboardParams,
  DeployerLeaderboardResponse,
  RhcDeployerProfileResponse,
  AlphaWalletsParams,
  AlphaWalletsResponse,
  RhcDeletedResponse,
  CopyTradeListResponse,
  CopyTradeCreateParams,
  CopyTradeCreateResponse,
  CopyTradeGetResponse,
  CopyTradeUpdateParams,
  CopyTradeSignalsParams,
  CopyTradeSignalsResponse,
  PriceAlertListResponse,
  PriceAlertCreateParams,
  PriceAlertCreateResponse,
  PriceAlertGetResponse,
  PriceAlertUpdateParams,
  PriceAlertEventsParams,
  PriceAlertEventsResponse,
  CoordinationAlertListResponse,
  CoordinationAlertCreateParams,
  CoordinationAlertCreateResponse,
  CoordinationAlertGetResponse,
  CoordinationAlertUpdateParams,
  FirstTouchSubscriptionListResponse,
  FirstTouchSubscriptionCreateParams,
  FirstTouchSubscriptionCreateResponse,
  FirstTouchSubscriptionGetResponse,
  FirstTouchSubscriptionUpdateParams,
  RhcWalletProfileResponse,
  RhcWalletPnlResponse,
  RhcWalletPositionsResponse,
  WalletTradesParams,
  RhcWalletTradesResponse,
  WalletTrackerWatchlistResponse,
  WalletTrackerAddParams,
  WalletTrackerWalletResponse,
  WalletTrackerRemovedResponse,
  WalletTrackerTradesParams,
  WalletTrackerTradesResponse,
  WalletTrackerSummaryParams,
  WalletTrackerSummaryResponse,
  StreamToken,
  RhcTopTradersResponse,
  RhcFifoJobPollResponse,
  RhcTokenHoldersResponse,
  RhcTokenRiskResponse,
  DataContract,
  DataContractEvidence,
  DataContractIngestWatermark,
  DataContractRhcWriterState,
} from "./types.js";

import { RobinhoodChainStream } from "./stream.js";
import { createRobinhoodTerminalWatch, type RobinhoodTerminalWatchOptions } from "./terminal.js";
import type { TerminalTokenView as TerminalTokenViewType } from "./terminal-watch.js";
export { createRobinhoodTerminalWatch, terminalStreamPort } from "./terminal.js";
export { createTerminalTokenView, TerminalTokenView } from "./terminal-watch.js";
export { planTerminalWatch, TERMINAL_MODULE_COSTS } from "./terminal-policy.js";
export type { RobinhoodTerminalWatchOptions } from "./terminal.js";
export type { TerminalView, TerminalViewOptions, TerminalStreamPort, TerminalStreamFrame, TerminalSnapshotResponse, TerminalModuleResponse, TerminalPhase, TerminalContinuityStatus, TerminalContinuity } from "./terminal-watch.js";
export type { TerminalModule, TerminalTier, TerminalWatchPlan } from "./terminal-policy.js";
import type { StreamClientOptions } from "./stream.js";
import { VERSION } from "./version.js";

export { RobinhoodChainStream, STREAM_CHANNELS } from "./stream.js";
export type {
  StreamClientOptions,
  StreamChannel,
  StreamEventName,
  StreamEvent,
  StreamLifecycleEvent,
  StreamWarning,
  StreamCursor,
  StreamReplayResult,
  StreamGap,
  StreamFatal,
  StreamSubscription,
  StreamSubscribeOptions,
} from "./stream.js";

export type {
  Chain,
  TradeAction,
  DeployerTier,
  Dex,
  RhcError,
  RhcLiquidityBasis,
  RhcTokenRiskSummary,
  CandleTimeframe,
  KolFeedParams,
  RhcKolTrade,
  RhcKolScore,
  KolFeedResponse,
  KolLeaderboardPeriod,
  KolLeaderboardParams,
  RhcKolLeaderboardEntry,
  KolLeaderboardResponse,
  KolHotTokensWindow,
  KolHotTokensParams,
  RhcHotToken,
  KolHotTokensResponse,
  RhcKolProfileStats,
  RhcKolProfileTrade,
  RhcKolProfileResponse,
  TradesParams,
  RhcTrade,
  TradesResponse,
  LpEventsParams,
  RhcLpEvent,
  LpEventsResponse,
  RhcLpAction,
  RhcLpActiveShareReason,
  RhcLpStreamEvent,
  RhcLpEventsFilters,
  RhcTokenLockLifecycleEventName,
  RhcTokenLockLifecycleFilters,
  RhcTokenUnlockScheduleEvent,
  RhcTokenCandlesFilters,
  RhcCandleClosedEvent,
  RhcCandleUpdateEvent,
  RhcTokenRiskFilters,
  RhcRiskVerdict,
  RhcRiskVerdictChangedEvent,
  RhcTokenHoldersSnapshot,
  RhcTokenHoldersChanges,
  RhcTokenHoldersFrame,
  RhcHolderCoverageReason,
  RhcRiskVerdictSnapshot,
  RhcWalletScoresFilters,
  RhcDeployerTierChangedEvent,
  RhcDevActivityEvent,
  RhcTokenBundlesFilters,
  RhcTokenBundleClusterEvent,
  RhcTokenBundleExitEvent,
  RhcDevActivityFilters,
  TokenLocksParams,
  TokenLocksResponse,
  TokenLockSummaryParams,
  TokenLockSummaryResponse,
  TokenUnlocksParams,
  TokenUnlocksResponse,
  RhcTokenLock,
  RhcTokenUnlock,
  RhcLockCoverage,
  RhcLockFamily,
  RhcLockNextUnlock,
  RhcLockProvider,
  RhcLockExplorer,
  TokensSort,
  TokensParams,
  RhcTokenListItem,
  TokensResponse,
  EquitiesSort,
  EquitiesParams,
  RhcEquity,
  EquitiesResponse,
  RhcTokenDeployer,
  RhcTokenKolActivity,
  RhcKolParticipant,
  RhcTokenDetailResponse,
  CandlesParams,
  RhcCandle,
  CandlesResponse,
  RhcKolConsensus,
  RhcKolConsensusResponse,
  BuyerQualityConfidence,
  BuyerQualitySignal,
  RhcBuyerQualityBreakdown,
  RhcBuyerQuality,
  RhcBuyerQualityCoverage,
  RhcBuyerQualityResponse,
  RhcTokenIntelligenceModuleId,
  RhcTokenIntelligenceModuleStatus,
  RhcTokenIntelligenceParams,
  RhcTokenIntelligenceModule,
  RhcTokenIntelligenceResponse,
  BundleKind,
  RhcBundleSummary,
  RhcBundleWallet,
  RhcBundleResponse,
  DeployerAlertsParams,
  DeployerAlert,
  DeployerAlertsResponse,
  DeployerLeaderboardSort,
  DeployerLeaderboardParams,
  RhcDeployer,
  DeployerLeaderboardResponse,
  RhcDeployerProfile,
  RhcDeployerReputationSummary,
  RhcDeployerV2Fields,
  RhcTokenOutcome,
  RhcDeployerRecentToken,
  RhcDeployerProfileResponse,
  AlphaClassificationFilter,
  AlphaIdentityFilter,
  AlphaSort,
  AlphaOrder,
  AlphaWalletClassification,
  AlphaWalletsParams,
  RhcAlphaWallet,
  AlphaWalletsResponse,
  DeliveryMode,
  RhcDeletedResponse,
  CopyTradeOnlyAction,
  CopyTradeSizingMode,
  RhcCopyTradeSubscription,
  CopyTradeListResponse,
  CopyTradeCreateParams,
  CopyTradeCreateResponse,
  CopyTradeGetResponse,
  CopyTradeUpdateParams,
  CopyTradeSignalsParams,
  RhcCopyTradeSignal,
  CopyTradeSignalsResponse,
  PriceAlertStatus,
  RhcPriceAlert,
  PriceAlertListResponse,
  PriceAlertCreateParams,
  PriceAlertEvaluation,
  PriceAlertCreateResponse,
  PriceAlertGetResponse,
  PriceAlertUpdateParams,
  PriceAlertEventType,
  PriceAlertEventsParams,
  RhcPriceAlertEvent,
  PriceAlertEventsResponse,
  RhcSideIdentity,
  RhcMetadataStatus,
  RhcPriceStatus,
  RhcPriceSource,
  RhcMcStatus,
  RhcSideReason,
  RhcDexTradeEvent,
  RhcDexTradeUnattributedEvent,
  RhcTickQualityReason,
  RhcTokenPriceTick,
  RhcCoordinationAlertRule,
  CoordinationAlertListResponse,
  CoordinationAlertCreateParams,
  CoordinationAlertScoring,
  CoordinationAlertCreateResponse,
  CoordinationAlertGetResponse,
  CoordinationAlertUpdateParams,
  FirstTouchStrategy,
  FirstTouchFilters,
  RhcFirstTouchSubscription,
  FirstTouchSubscriptionListResponse,
  FirstTouchSubscriptionCreateParams,
  FirstTouchSubscriptionCreateResponse,
  FirstTouchSubscriptionGetResponse,
  FirstTouchSubscriptionUpdateParams,
  RhcWalletStats,
  RhcWalletFlags,
  RhcWalletDerived,
  RhcWalletProfileResponse,
  RhcPositionResult,
  RhcWalletPnlSummary,
  RhcPnlCurvePoint,
  RhcClosedPosition,
  RhcOpenPosition,
  RhcVerifiedOpenPosition,
  RhcHoldingStatus,
  RhcHoldingUnverifiedReason,
  RhcHoldingsSummary,
  RhcWalletPnlNotes,
  RhcWalletPnlResponse,
  RhcWalletPositionsSummary,
  RhcWalletPositionsResponse,
  WalletTradesParams,
  RhcWalletTrade,
  RhcWalletTradesResponse,
  RhcTrackedWallet,
  WalletTrackerWatchlistResponse,
  WalletTrackerAddParams,
  WalletTrackerWalletResponse,
  WalletTrackerRemovedResponse,
  WalletTrackerTradesParams,
  RhcTrackedWalletTrade,
  WalletTrackerTradesResponse,
  WalletTrackerSummaryParams,
  RhcTrackedWalletStats,
  RhcTrackedWalletSummary,
  WalletTrackerSummaryResponse,
  StreamToken,
  RhcTopTrader,
  RhcTopTraderFifo,
  RhcTopTradersResponse,
  RhcTopTradersDataContract,
  RhcFifoJobPollResponse,
  RhcFifoJobPollStatus,
  RhcEvidence,
  RhcTokenHoldersResponse,
  RhcTokenRiskResponse,
  RhcTokenTaxes,
  RhcTaxSide,
  RhcLpCustodyLocker,
  RhcTokenHolder,
  RhcHolderWalletFlags,
  RhcHolderLabelCoverage,
  RhcHolderWalletFlagsMeta,
  RhcHolderConcentration,
  RhcHolderGrowth,
  RhcHolderGrowthWindow,
  RhcHolderHistoryCoverage,
  RhcHolderReconciliation,
  RhcHolderSource,
} from "./types.js";

const DEFAULT_BASE_URL = "https://madeonsol.com";

type QueryValue = string | number | boolean | undefined;

export interface RobinhoodChainOptions {
  /** MadeOnSol API key (`msk_...`) — get one free at https://madeonsol.com/pricing. Key mode. */
  apiKey?: string;
  /**
   * Keyless x402 mode: hex private key (`0x…`) of an EVM wallet holding USDG on
   * Robinhood Chain (chain 4663). Pays per call on the 13 keyless endpoints
   * (see `RobinhoodChainX402.KEYLESS_ENDPOINTS`). Needs `viem` installed.
   * Ignored when `apiKey` is also given. NEVER hard-code this — read it from
   * an env var or a secrets manager.
   */
  privateKey?: string;
  /** API base URL (default: https://madeonsol.com). */
  baseUrl?: string;
  /** Required in keyless mode; binds the merchant and caps signed authorizations. */
  paymentPolicy?: PaymentPolicy;
  /**
   * PAY-05 recovery bounds for a paid call whose answer was lost or is pending:
   * the SAME signed authorization is re-sent with a payer-signed
   * PAYMENT-RECOVERY header (EIP-191). Never a new payment; no budget use.
   */
  recovery?: RecoveryOptions;
}

/** Decoded PAYMENT-RESPONSE of the last paid call (x402 mode). */
export interface X402Settlement {
  success: boolean;
  transaction?: string;
  network?: string;
  payer?: string;
  errorReason?: string;
}

/** Thrown when a key-mode-only method is called on an x402 (keyless) client. */
export class KeylessNotAvailableError extends Error {
  constructor(path: string) {
    super(
      `${path} is not on the keyless x402 rail. Keyless endpoints: ${KEYLESS_ENDPOINTS.join(", ")}. ` +
      "For everything else pass an apiKey (free at https://madeonsol.com/pricing).",
    );
    this.name = "KeylessNotAvailableError";
  }
}

// ── x402 keyless rail (USDG on Robinhood Chain) ─────────────────────────────
// Path templates (relative to /api/v1 or /api/x402 — same tail). Kept in sync
// with src/lib/x402.ts X402_PRICES on the server; the server's discovery doc
// GET https://madeonsol.com/api/x402/rhc is the source of truth.
export const KEYLESS_ENDPOINTS = [
    "/rhc/tokens/{address}/bundle-share",
    "/rhc/tokens/{address}/top-traders",
    "/rhc/wallet/{address}",
  "/rhc/kol/feed",
  "/rhc/kol/hot-tokens",
  "/rhc/kol/leaderboard",
  "/rhc/tokens/{address}",
  "/rhc/tokens/{address}/buyer-quality",
  "/rhc/tokens/{address}/kol-consensus",
  "/rhc/tokens/{address}/risk",
  "/rhc/tokens/{address}/holders",
  "/rhc/wallet/{address}/pnl",
  "/rhc/deployer-hunter/alerts",
] as const;
const KEYLESS_SET = new Set<string>(KEYLESS_ENDPOINTS);
const RHC_NETWORK = "eip155:4663";
const USDG_DOMAIN = {
  name: "Global Dollar",
  version: "1",
  chainId: 4663,
  verifyingContract: "0x5fc5360d0400a0fd4f2af552add042d716f1d168",
} as const;
const TRANSFER_WITH_AUTHORIZATION_TYPES = {
  TransferWithAuthorization: [
    { name: "from", type: "address" },
    { name: "to", type: "address" },
    { name: "value", type: "uint256" },
    { name: "validAfter", type: "uint256" },
    { name: "validBefore", type: "uint256" },
    { name: "nonce", type: "bytes32" },
  ],
} as const;

/** Collapse a concrete /rhc/… path to its template for the keyless lookup. */
function keylessTemplate(path: string): string {
  return path.split("?")[0].split("/").map((seg) => (/^0x[0-9a-fA-F]{40}$/.test(seg) ? "{address}" : seg)).join("/");
}
function b64(json: string): string {
  if (typeof Buffer !== "undefined") return Buffer.from(json, "utf8").toString("base64");
  return btoa(unescape(encodeURIComponent(json)));
}
function unb64(b: string): string {
  if (typeof Buffer !== "undefined") return Buffer.from(b, "base64").toString("utf8");
  return decodeURIComponent(escape(atob(b)));
}
function randomNonce(): `0x${string}` {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return ("0x" + Array.from(bytes, (x) => x.toString(16).padStart(2, "0")).join("")) as `0x${string}`;
}

/** Rate-limit headers exposed alongside every successful response. */
export interface RateLimitInfo {
  limit: number | null;
  remaining: number | null;
  reset: number | null;
  requestId: string | null;
}

/**
 * Key-mode client for the Robinhood Chain (chain id 4663) API surface — live KOL
 * trades, the DEX trade tape, token discovery/bundles/candles, deployer
 * reputation, smart-money wallets, and the four push rule engines (copy-trade,
 * price alerts, KOL coordination, first touches). Every method maps 1:1 to an
 * /api/v1/rhc/… endpoint. RHC coverage is bundled into every tier.
 */
export class RobinhoodChainX402 {
  private baseUrl: string;
  private headers: Record<string, string>;
  /** "key" (msk_ Bearer, every method) or "x402" (keyless USDG pay-per-call on the 13 endpoints in KEYLESS_ENDPOINTS). */
  readonly authMode: "key" | "x402";
  private privateKey?: string;
  private paymentBudget?: PaymentBudget;
  /** Authorized/reserved USDG atomic units for this client, including uncertain outcomes. */
  get authorizedAmountAtomic(): string { return this.paymentBudget?.authorizedAmountAtomic ?? "0"; }
  // viem LocalAccount, resolved lazily on first paid call (viem is an optional peer dep).
  private account: { address: string; signTypedData: (args: unknown) => Promise<string>; signMessage?: (args: { message: string }) => Promise<string> } | null = null;
  private recovery?: RecoveryOptions;
  /**
   * x402 mode: provenance of the last paid answer (payment id, original vs
   * deferred, live vs stored replay, paid/generated times, body sha256). A
   * `deferred` answer was produced AFTER the payment and is not data from paidAt.
   */
  lastPaidResult: PaidResultProvenance | null = null;
  /** Last response's rate-limit headers (X-RateLimit-*, X-Request-Id). */
  lastRateLimit: RateLimitInfo = { limit: null, remaining: null, reset: null, requestId: null };
  /** x402 mode: decoded PAYMENT-RESPONSE of the last paid call (settlement tx). */
  lastPayment: X402Settlement | null = null;
  /** The 13 endpoints available without an API key (USDG pay-per-call). */
  static readonly KEYLESS_ENDPOINTS = KEYLESS_ENDPOINTS;

  constructor(opts: RobinhoodChainOptions) {
    this.baseUrl = (opts.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, "");
    if (opts.apiKey) {
      this.authMode = "key";
      this.headers = {
        "User-Agent": `robinhood-chain-x402/${VERSION}`,
        Authorization: `Bearer ${opts.apiKey}`,
      };
    } else if (opts.privateKey) {
      if (!/^0x[0-9a-fA-F]{64}$/.test(opts.privateKey)) {
        throw new Error("privateKey must be a 0x-prefixed 32-byte hex EVM private key (the wallet that holds USDG on Robinhood Chain).");
      }
      paymentUrl(this.baseUrl);
      this.paymentBudget = new PaymentBudget(opts.paymentPolicy);
      this.authMode = "x402";
      this.privateKey = opts.privateKey;
      this.recovery = opts.recovery;
      this.headers = { "User-Agent": `robinhood-chain-x402/${VERSION}` };
    } else {
      console.error(
        "\n[robinhood-chain-x402] Missing apiKey or privateKey.\n" +
        "  → apiKey: get a free API key (200 req/day, no card) at https://madeonsol.com/pricing\n" +
        "  → privateKey: keyless x402 mode — an EVM wallet holding USDG on Robinhood Chain pays per call\n",
      );
      throw new Error("Provide apiKey or privateKey. Get a free API key at https://madeonsol.com/pricing");
    }
  }

  // ── x402 keyless transport ────────────────────────────────────────────────

  private async signer() {
    if (this.account) return this.account;
    let mod: { privateKeyToAccount: (k: `0x${string}`) => unknown };
    try {
      mod = (await import("viem/accounts")) as unknown as typeof mod;
    } catch {
      throw new Error("Keyless x402 mode needs the optional peer dependency viem: npm i viem");
    }
    this.account = mod.privateKeyToAccount(this.privateKey as `0x${string}`) as typeof this.account;
    return this.account!;
  }

  /**
   * One paid call: GET → 402 challenge → sign the USDG-on-RHC leg (EIP-3009
   * transferWithAuthorization, EIP-712 domain "Global Dollar" v1 chain 4663) →
   * retry with PAYMENT-SIGNATURE. Exactly one payment attempt; a second 402
   * surfaces the facilitator's reason (insufficient USDG, expired, replayed).
   */
  private async requestX402<T>(path: string, params?: Record<string, QueryValue>): Promise<T> {
    const tpl = keylessTemplate(path);
    if (!KEYLESS_SET.has(tpl)) throw new KeylessNotAvailableError(path);
    const url = new URL(`/api/x402${path}`, this.baseUrl);
    if (params) for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, String(v));

    const budget = this.paymentBudget!;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error("Keyless payment deadline exceeded")), budget.timeoutMs);
    const signal = controller.signal;
    try {
      const first = await fetch(url.toString(), { headers: this.headers, redirect: "error", signal });
      if (first.status !== 402) {
        if (!first.ok) throw new Error(`Robinhood Chain API error ${first.status}: ${await first.text().catch(() => "")}`);
        return await first.json() as T;
      }
      const challenge: unknown = await first.json().catch(() => null);
      const leg = budget.select(challenge, url.toString());
      const reservation = budget.reserve(leg);
      try {
        await budget.checkApproval(leg, signal);
        const account = await withinDeadline(this.signer(), signal);
        signal.throwIfAborted();
        const now = Math.floor(Date.now() / 1000);
        // 60 s back: a client clock running a few seconds fast must not produce an
        // authorization the chain rejects after the budget is spent. validBefore bounds its life.
        const validAfter = Math.max(0, now - 60);
        const validBefore = now + leg.maxTimeoutSeconds;
        const nonce = randomNonce();
        const to = leg.payTo;
        reservation.signerInvoked();
        const signature = await withinDeadline(account.signTypedData({
          domain: USDG_DOMAIN,
          types: TRANSFER_WITH_AUTHORIZATION_TYPES,
          primaryType: "TransferWithAuthorization",
          message: { from: account.address, to, value: BigInt(leg.amount), validAfter: BigInt(validAfter), validBefore: BigInt(validBefore), nonce },
        }), signal);
        signal.throwIfAborted();
        if (Math.floor(Date.now() / 1000) >= validBefore) throw new Error("Payment authorization expired before submission");
        const paymentPayload = {
          x402Version: 2, scheme: "exact", network: RHC_NETWORK,
          payload: { signature, authorization: { from: account.address, to, value: leg.amount, validAfter: String(validAfter), validBefore: String(validBefore), nonce } },
        };
        // The deadline bounds everything up to SUBMISSION. The signed payment may
        // settle once sent, so each paid send gets its own bound and its body is
        // never discarded because the original deadline passed mid-download.
        // PAY-05: a lost/pending answer is recovered with THIS authorization and
        // a fresh EIP-191 PAYMENT-RECOVERY signature by the same key — never a
        // new payment, never a budget reservation (the reservation stays).
        clearTimeout(timer);
        const paid = createRecoveringFetch(fetch, {
          attemptTimeoutMs: budget.timeoutMs, ...this.recovery, rail: "rhc",
          sign: async (message) => {
            if (!account.signMessage) throw new Error("Keyless recovery needs a signer with signMessage (EIP-191)");
            return account.signMessage({ message });
          },
        });
        const res = await paid(url.toString(), { headers: { ...this.headers, "PAYMENT-SIGNATURE": b64(JSON.stringify(paymentPayload)) }, redirect: "error" });
        const settle = res.headers.get("payment-response");
        if (settle) { try { this.lastPayment = JSON.parse(unb64(settle)); } catch { this.lastPayment = null; } }
        this.lastPaidResult = readPaidResult(res);
        this.lastRateLimit = { limit: null, remaining: null, reset: null, requestId: res.headers.get("x-request-id") };
        if (!res.ok) {
          throw await x402PaymentErrorFrom(res, (body) => `x402 payment for ${path} rejected (HTTP ${res.status}): ${body.slice(0, 400)}`);
        }
        return await res.json() as T;
      } finally { reservation.release(); }
    } finally { clearTimeout(timer); }
  }

  private async request<T>(path: string, params?: Record<string, QueryValue>): Promise<T> {
    if (this.authMode === "x402") return this.requestX402<T>(path, params);
    const url = new URL(`/api/v1${path}`, this.baseUrl);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined) url.searchParams.set(k, String(v));
      }
    }
    const res = await fetch(url.toString(), { headers: this.headers });
    this.lastRateLimit = {
      limit:     numHeader(res, "x-ratelimit-limit"),
      remaining: numHeader(res, "x-ratelimit-remaining"),
      reset:     numHeader(res, "x-ratelimit-reset"),
      requestId: res.headers.get("x-request-id"),
    };
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Robinhood Chain API error ${res.status}: ${body}`);
    }
    return res.json() as Promise<T>;
  }

  /**
   * Body-capable sibling of `request()` for the rule-engine writes. Same
   * `/api/v1` prefix, same rate-limit capture, same error shape — it only adds
   * the method and an optional JSON body. DELETE sends no body.
   */
  private async send<T>(
    method: "POST" | "PATCH" | "DELETE",
    path: string,
    body?: unknown,
  ): Promise<T> {
    if (this.authMode === "x402") throw new KeylessNotAvailableError(path);
    const url = new URL(`/api/v1${path}`, this.baseUrl);
    const headers = body === undefined
      ? this.headers
      : { ...this.headers, "Content-Type": "application/json" };
    const res = await fetch(url.toString(), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    this.lastRateLimit = {
      limit:     numHeader(res, "x-ratelimit-limit"),
      remaining: numHeader(res, "x-ratelimit-remaining"),
      reset:     numHeader(res, "x-ratelimit-reset"),
      requestId: res.headers.get("x-request-id"),
    };
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Robinhood Chain API error ${res.status}: ${errBody}`);
    }
    return res.json() as Promise<T>;
  }

  /* ── KOL intelligence ── */

  /**
   * Real-time KOL trade feed on Robinhood Chain — every buy/sell from tracked
   * Solana KOLs' verified EVM wallets, attributed to the effective trading
   * account (`tx.from`, or the ERC-4337 userOp sender when the trade was
   * bundled — never the bundler). Tier: **BASIC**.
   * `GET /rhc/kol/feed`
   */
  async kolFeed(params?: KolFeedParams): Promise<KolFeedResponse> {
    return this.request("/rhc/kol/feed", params as Record<string, QueryValue>);
  }

  /**
   * KOL activity leaderboard — RHC KOLs ranked by trade count then net ETH flow
   * over the window. Tier: **BASIC**. `GET /rhc/kol/leaderboard`
   */
  async kolLeaderboard(params?: KolLeaderboardParams): Promise<KolLeaderboardResponse> {
    return this.request("/rhc/kol/leaderboard", params as Record<string, QueryValue>);
  }

  /**
   * Scout leaderboard (PRO+): KOLs whose first touches (a buy of a token no KOL
   * bought before) drew other KOLs within 4 h, over the last 30 days. Identity
   * is the KOL, not the address; scout_tier null below 30 first touches.
   * `GET /rhc/kol/scouts/leaderboard`
   */
  async kolScoutLeaderboard(params?: {
    limit?: number;
    scout_tier?: "S" | "A" | "B" | "C";
    sort?: "scout_score" | "n_first_touches_30d" | "swarm_3plus_pct" | "swarm_5plus_pct" | "avg_followers_4h";
    min_first_touches?: number;
  }): Promise<unknown> {
    return this.request("/rhc/kol/scouts/leaderboard", params as Record<string, QueryValue>);
  }

  /**
   * Consensus tokens — bought by 2+ distinct tracked KOLs inside the window.
   * Tier: **BASIC**. `GET /rhc/kol/hot-tokens`
   */
  async kolHotTokens(params?: KolHotTokensParams): Promise<KolHotTokensResponse> {
    return this.request("/rhc/kol/hot-tokens", params as Record<string, QueryValue>);
  }

  /**
   * Single KOL profile — aggregate stats over one KOL's last 200 RHC trades plus
   * their 50 most recent trades. Tier: **BASIC**. `GET /rhc/kol/{wallet}`
   * @param wallet KOL EVM wallet address (0x, 40 hex).
   * @param params `include_performance: true` (PRO+) adds `performance`: 7d/30d
   *   win rate, realized PnL and strategy classification from the FIFO wallet snapshot.
   */
  async kol(wallet: string, params?: { include_performance?: boolean }): Promise<RhcKolProfileResponse> {
    return this.request(`/rhc/kol/${encodeURIComponent(wallet)}`, params as Record<string, QueryValue> | undefined);
  }

  /**
   * KOL coordination clustering — tokens multiple tracked KOLs bought in the
   * same window. Tier: BASIC. `GET /rhc/kol/coordination`. Added 2026-09-10
   * (previously covered on MCP/ElizaOS/SAK but not this client).
   */
  async kolCoordination(params?: { period?: "1h" | "6h" | "24h" | "7d"; min_kols?: number; limit?: number; min_mc_usd?: number; max_mc_usd?: number }): Promise<unknown> {
    return this.request("/rhc/kol/coordination", params as Record<string, QueryValue>);
  }

  /**
   * The globally earliest buy by any tracked KOL per token — the discovery
   * signal. Tier: BASIC. `GET /rhc/kol/first-touches`. Added 2026-09-10.
   */
  async kolFirstTouches(params?: { limit?: number; since?: string; before?: string; /** Preferred: next_cursor from the previous page (strict keyset). */ cursor?: string; min_eth?: number; token_age_max_min?: number; launchpad?: string; min_mc_usd?: number; max_mc_usd?: number }): Promise<unknown> {
    return this.request("/rhc/kol/first-touches", params as Record<string, QueryValue>);
  }

  /* ── DEX trade tape ── */

  /**
   * Robinhood Chain DEX trade tape — every Uniswap v2/v3/v4 swap, each row
   * carrying the effective trading account (`trader_eoa` — `tx.from`, or the
   * ERC-4337 userOp sender when bundled; never the router or the bundler),
   * gas/ordering for MEV analysis, and KOL/deployer flags. Cursor via
   * `next_before`. Tier: **PRO+**.
   * `GET /rhc/trades`
   */
  async trades(params?: TradesParams): Promise<TradesResponse> {
    return this.request("/rhc/trades", params as Record<string, QueryValue>);
  }

  /**
   * Liquidity REMOVALS feed — the rug signal. Uniswap v2/v3 `Burn` and v4
   * `ModifyLiquidity` with a negative delta on tracked pools, from our own
   * node's log subscription. **Removals only** — adds are not persisted, so an
   * empty page means "no removals seen", never "no liquidity activity" (the
   * `coverage` block says `adds_persisted: false`). Amounts are raw uint256
   * STRINGS; v4 rows carry `liquidity` only. `provider_is_token_deployer` is
   * the classic rug tell. Cursor via `next_before`. Data since 2026-08-05.
   * Since 2026-09-23 `action: "add" | "pool_created" | "all"` opts into adds
   * (kept 7 days) and pool creations (the default stays removals only), and
   * every row carries the depth fields (`in_range`, `active_share`,
   * `share_of_reserves`, `material`, …). Live push: WS `rhc:lp_events` (ULTRA+).
   * Tier: **PRO+**. Key mode only (not on the x402 rail). `GET /rhc/lp-events`
   */
  async lpEvents(params?: LpEventsParams): Promise<LpEventsResponse> {
    return this.request("/rhc/lp-events", params as Record<string, QueryValue>);
  }


  /* ── Token locks & vesting ── */

  /**
   * Robinhood Chain token locks & vesting feed — newest lock / vesting
   * contracts CREATED on chain across all tokens, decoded from the locker
   * contracts' own events on our node (PinkLock-compatible, HoodLock, Team
   * Finance-compatible, Titan Locker, UNCX-compatible LP lockers, Sablier
   * Lockup v4). Each row carries the on-chain schedule plus a live derived
   * view (`locked_*`, `unlocked_*`, `next_unlock`, `status`); `sender` is the
   * depositor (dev-lock key), `recipient` the beneficiary. **Create-only**:
   * withdrawals are not tracked (`withdrawn` is null, the `coverage` block
   * says `withdrawals_tracked: false`). LP locks are excluded unless
   * `subject: "lp" | "all"` and never claim usd/pct. Amounts are raw base
   * units as STRINGS. Cursor via `pagination.next_since` / `next_before`.
   * Tier: **PRO+**. Key mode only. `GET /rhc/tokens/locks`
   */
  async tokenLocks(params?: TokenLocksParams): Promise<TokenLocksResponse> {
    return this.request("/rhc/tokens/locks", params as Record<string, QueryValue>);
  }

  /**
   * Every lock / vesting contract on ONE Robinhood Chain token with a live
   * summary: locked / deposited (raw + ui + usd + % of supply), `unlocking_7d`
   * / `unlocking_30d`, nearest `next_unlock`, `active_cancelable_by_sender`,
   * counts by family / kind; LP locks counted apart. Tier: **PRO+**.
   * `GET /rhc/tokens/{address}/locks`
   */
  async tokenLockSummary(address: string, params?: TokenLockSummaryParams): Promise<TokenLockSummaryResponse> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/locks`, params as Record<string, QueryValue>);
  }

  /**
   * Upcoming unlock EVENTS across all active Robinhood Chain lock / vesting
   * contracts — each contract's next cliff / tranche / final unlock inside the
   * window with the event amount and the contract's total release over the
   * window. Token subject only. Tier: **PRO+**. `GET /rhc/tokens/unlocks`
   */
  async tokenUnlocks(params?: TokenUnlocksParams): Promise<TokenUnlocksResponse> {
    return this.request("/rhc/tokens/unlocks", params as Record<string, QueryValue>);
  }

  /* ── Token discovery + intelligence ── */

  /**
   * Robinhood Chain token discovery — live-priced tokens with MC, liquidity,
   * peak MC + drawdown, launchpad, and deployer tier. Tier: **PRO+**.
   * `GET /rhc/tokens`
   */
  async tokens(params?: TokensParams): Promise<TokensResponse> {
    return this.request("/rhc/tokens", params as Record<string, QueryValue>);
  }

  /**
   * Tokenized stocks & ETFs on Robinhood Chain — every official Robinhood
   * tokenized equity (NVDA, SPY, AAPL, …) with live price / MC / liquidity and
   * 24h trades / ETH volume / buyer-seller split. **Identity is the issuer
   * BEACON, never the name**: listed only if the contract is an EIP-1967 beacon
   * proxy on Robinhood's issuer beacon, read from our own node — the 20 fake
   * "GameStop • Robinhood Token" contracts never appear. 24h stats cached 60 s.
   * Tier: **BASIC**. Key mode only (not on the x402 rail). `GET /rhc/equities`
   */
  async equities(params?: EquitiesParams): Promise<EquitiesResponse> {
    return this.request("/rhc/equities", params as Record<string, QueryValue>);
  }

  /**
   * Full token snapshot — metadata, live price/MC/FDV, peak MC + drawdown,
   * graduation, deployer reputation, KOL activity, and pool inventory.
   * Tier: **BASIC**. `GET /rhc/tokens/{address}`
   * @param address Token address (0x, 40 hex).
   */
  async token(address: string, params?: { /** 2026-12 opt-in: total_supply_raw and pool reserve0/reserve1/sqrt_price_x96 as exact decimal strings. */ exact_integers?: boolean }): Promise<RhcTokenDetailResponse> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}`, params as Record<string, QueryValue>);
  }

  /**
   * 1-minute OHLC candles — price + market-cap OHLC, close liquidity, volume
   * with buy/sell split, and trade/buy/sell counts. Tier: **PRO+**.
   * `GET /rhc/tokens/{address}/candles`
   */
  async tokenCandles(address: string, params?: CandlesParams): Promise<CandlesResponse> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/candles`, params as Record<string, QueryValue>);
  }

  /**
   * KOL consensus on a token — distinct KOL buyers vs sellers, exit rate, net
   * ETH flow (`net_flow_eth`), median entry MC, and first-touch. ULTRA adds the
   * `buyers`/`exited` wallet lists. Tier: **PRO+**.
   * `GET /rhc/tokens/{address}/kol-consensus`
   */
  async tokenKolConsensus(address: string): Promise<RhcKolConsensusResponse> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/kol-consensus`);
  }

  /**
   * Early-buyer quality — a 0–100 read on a token's first-20 buyer cohort:
   * win-rate, KOL-presence, bot-domination, bundle-buyer, and the informational
   * dump-cluster ensemble. Tier: **BASIC**.
   * `GET /rhc/tokens/{address}/buyer-quality`
   */
  async tokenBuyerQuality(address: string, params?: { /** PRO+: dump_cluster_held_now from balanceOf on our node */ include_balances?: boolean }): Promise<RhcBuyerQualityResponse> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/buyer-quality`, params as Record<string, QueryValue>);
  }

  /**
   * Live since 2026-10-10. Include-scoped token intelligence for terminal
   * panels. Name every module you render (no default; at most 5 modules and
   * total cost 8; `holders` is opt-in only). Each module carries its own
   * `status` (ready / partial_history / unverified / unavailable / timeout), the
   * source's `as_of`, `provenance` and history coverage; a non-ready module
   * carries no `data`. The address is answered lowercased; `chain_id` 4663,
   * `native_asset` ETH. Key mode only (not on the keyless x402 rail). Tier: **PRO+**.
   * `GET /rhc/tokens/{address}/intelligence`
   */
  async tokenIntelligence(address: string, params: RhcTokenIntelligenceParams): Promise<RhcTokenIntelligenceResponse> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/intelligence`,
      { include: typeof params.include === "string" ? params.include : params.include.join(",") });
  }

  /**
   * Realtime terminal integration (opt-in, API key PRO+):
   * A token-scoped REST intelligence snapshot + bounded WS invalidation.
   *
   * Reuse ONE shared stream across widgets, and use a UNIQUE subId per watch:
   * `const stream = client.stream();`
   * `const view = client.watchTokenIntelligence(token, { stream, subId: "panel1", tier: "PRO", include: ["snapshot", "risk"] });`
   * `view.dispose();` detaches only this watch. Close the shared stream separately.
   */
  watchTokenIntelligence(address: string, options: RobinhoodTerminalWatchOptions): TerminalTokenViewType {
    return createRobinhoodTerminalWatch(this, address, options);
  }

  /**
   * Launch-bundle detection — flags a `same_block` bundle in the earliest-buyer
   * cohort and reports how much of what it bought it still holds. Field-gated by
   * tier: BASIC scalar `bundle`; PRO top-10 wallets; ULTRA full cohort with
   * identity. Tier: **BASIC**. `GET /rhc/tokens/{address}/bundle`
   */
  /** ONE figure: share of supply held now by all bundle wallets (launch ∪ clusters), cached 30 s (PRO+). GET /rhc/tokens/{address}/bundle-share */
  async tokenBundleShare(address: string, params?: { window?: "1h" | "6h" | "24h"; min_wallets?: number }): Promise<unknown> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/bundle-share`, params as Record<string, QueryValue>);
  }

  /** Every coordinated buy cluster in a window, launch AND later (PRO+). GET /rhc/tokens/{address}/bundles */
  async tokenBundleClusters(address: string, params?: { window?: "1h" | "6h" | "24h"; min_wallets?: number; limit?: number; include_balances?: boolean }): Promise<unknown> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/bundles`, params as Record<string, QueryValue>);
  }

  async tokenBundle(address: string, params?: { /** PRO+: held_now from balanceOf on our node */ include_balances?: boolean }): Promise<RhcBundleResponse> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/bundle`, params as Record<string, QueryValue>);
  }

  /**
   * Wallets ranked by observed ETH flow (`sell − buy`) on one token,
   * enriched with wallet reputation, dump-cluster membership and early-buyer
   * rank. **`net_eth` is not PnL** — it does not value a trader's remaining bag,
   * so a wallet that bought and still holds ranks last. Each trader also carries
   * `fifo.realized_pnl_eth` (profit on sales with an observed earlier buy);
   * `pnl_coverage` applies only to that profit field. Tier: **PRO+** (50 rows;
   * ULTRA/BUSINESS 200). `GET /rhc/tokens/{address}/top-traders`
   */
  async tokenTopTraders(
    address: string,
    /**
     * `async: true` opts this request in to the async FIFO outcome (same as the
     * `Prefer: respond-async` header) when the server offers it; see `async_status`.
     */
    params?: { limit?: number; offset?: number; async?: boolean }
  ): Promise<RhcTopTradersResponse> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/top-traders`, params);
  }

  /**
   * Poll a queued top-traders FIFO computation by the `fifo_job.job_key` a
   * `tokenTopTraders` answer returned with `fifo_status: "pending"`. One read, never
   * queues work. Only `status: "ready"` (`complete: true`) carries rows; `pending`
   * (HTTP 202, poll again after `retry_after_seconds`), `failed`, `expired` and
   * `unknown` are incomplete answers with `traders: []`. Accounts without the async
   * FIFO outcome get 404 `fifo_async_not_enabled`. Tier: **PRO+**. Key mode only.
   * `GET /rhc/fifo-jobs/{job_key}`
   */
  async fifoJob(jobKey: string): Promise<RhcFifoJobPollResponse> {
    return this.request(`/rhc/fifo-jobs/${encodeURIComponent(jobKey)}`);
  }

  /**
   * Net buy/sell flow split by mutually-exclusive trader cohort. Sign
   * convention: `net_eth = sell − buy`, so POSITIVE means that cohort
   * **distributed**. Ladder order is priority order: kol → bot → dump_cluster →
   * early_buyer → unprofiled → smart_money → retail. Tier: **PRO+**.
   * `GET /rhc/tokens/{address}/flow`
   */
  async tokenFlow(address: string, window?: "1h" | "6h" | "24h" | "7d"): Promise<unknown> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/flow`, { window });
  }

  /**
   * Peak market cap, drawdown and running high-water curve. Returns **two peaks
   * because they disagree**: `peak_mc_usd_recorded` is the stored high-water mark
   * other RHC surfaces key off (sampled from write batches, so it can undercount
   * an intra-batch spike), and `peak_mc_usd_observed` is the max of 1-minute
   * candle highs — trade-level truth, always ≥ recorded. Tier: **PRO+**.
   * `GET /rhc/tokens/{address}/peak-history`
   */
  async tokenPeakHistory(
    address: string,
    params?: { window?: "24h" | "7d" | "30d" | "all"; curve?: "true" | "false" }
  ): Promise<unknown> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/peak-history`, params);
  }

  /**
   * EVM-native risk, computed **live** on-chain. Not the Solana model: EVM has no
   * mint/freeze authority, and only ~2% of RHC tokens expose an owner function,
   * so an absent flag is the norm rather than a safety signal. The discriminating
   * signals are proxy upgradeability, LP custody and **sellability**, which is
   * simulated at the chain head and never cached. Tier: **PRO+**.
   * The sell runs from a fresh test wallet (`sellability.simulation.wallet_scope`
   * `"synthetic_fresh_wallet"`): `yes` holds for that wallet, route, amount and block
   * only and does not prove an existing holder can sell (owner-set per-wallet blocks,
   * allow/deny lists, holding-time, launch-age or volume limits and later rate changes
   * are invisible to it). Measured tax sides carry the same `wallet_scope`.
   *
   * Today `score` covers contract capabilities and sellability only (holders,
   * deployer, LP removals, bots, taxes and depth do not move it yet); risk v2
   * makes it the full safety score (higher is better, colour, alerts) and keeps
   * the contract-only value as `contract_score`. Buy/sell tax
   * arrives as `taxes` + `buy_tax_bps` / `sell_tax_bps` once the server enables
   * it (absent otherwise; `null` = not measured, never 0). `band`, `top10_pct`,
   * `deployer_pct`, `transfer_fee_bps`, `bot_dominated` are not on this response yet: use
   * `tokenHolders()` (`concentration.*`, nested) and `tokenBuyerQuality()`.
   * `GET /rhc/tokens/{address}/risk`. Typed `RhcTokenRiskResponse` since 0.27.0 (was `unknown`).
   */
  async tokenRisk(address: string): Promise<RhcTokenRiskResponse> {
    return this.request<RhcTokenRiskResponse>(`/rhc/tokens/${encodeURIComponent(address)}/risk`);
  }

  /**
   * Exact holder set + concentration, folded from ERC-20 `Transfer` logs (not
   * trade-derived) and reconciled against on-chain `totalSupply()`. **Check
   * `verified` first.** Concentration excludes pools and burns from the
   * circulating denominator and reports them separately; `balance` is a raw
   * uint256 returned as a decimal string. `holder_growth.{1h,24h,7d}` adds
   * `entered` (first Transfer at-or-after the window's `cutoff_block`),
   * `entered_still_holding`, `exited` (pre-existing holders whose last Transfer
   * in the window left them at zero) and `net` ≈ Δ `holder_count`; a window is
   * null only when the chain had no ingested trades in it. Tier: **PRO+** (50
   * rows; ULTRA/BUSINESS 200). Page with `after` (the previous page's
   * `next_after` keyset cursor) rather than `offset`. With
   * `include_wallet_flags: true` the body adds `wallet_flags_meta` {status,
   * rule_version, source, labels_without_rhc_source, skipped_known_pools_and_burns,
   * population, note, read_scope} (current page only). Typed as
   * `RhcTokenHoldersResponse` since 0.26.1 (was `unknown`).
   * `GET /rhc/tokens/{address}/holders`
   */
  async tokenHolders(
    address: string,
    params?: { limit?: number; offset?: number; after?: string; include_wallet_flags?: boolean }
  ): Promise<RhcTokenHoldersResponse> {
    return this.request<RhcTokenHoldersResponse>(`/rhc/tokens/${encodeURIComponent(address)}/holders`, params as Record<string, QueryValue> | undefined);
  }

  /* ── Deployer hunter ── */

  /**
   * Deployer reputation leaderboard — RHC deployers ranked by reputation over
   * every indexed launchpad token (99k+ deployers). `graduation_rate` = share at
   * $40K+ peak MC; `runner_rate` = share at $100K+.
   *
   * Since migrations 267 + 269 the `elite`/`good` **tier** rides `runner_rate`
   * ($100K) AND requires 24h of deployer history — elite = 5+ tokens, 24h+ old,
   * `runner_rate >= 0.50`; good = same with `>= 0.25`. `graduation_rate` still
   * means the $40K bar and is still returned, but it no longer sets the tier (it
   * proved farmable); only `spammer` still keys off it (20+ tokens,
   * `graduation_rate < 0.05`). Tier: **BASIC**.
   * `GET /rhc/deployer-hunter/leaderboard`
   */
  /**
   * GET /rhc/deployer-hunter/alerts — launch alerts from tracked (graded)
   * deployers: token, tier, lifetime bond rate, MC at alert. `since` is the
   * polling cursor (feed back `next_since`). Available in keyless x402 mode ($0.01).
   */
  async deployerAlerts(params?: DeployerAlertsParams): Promise<DeployerAlertsResponse> {
    return this.request("/rhc/deployer-hunter/alerts", params as Record<string, QueryValue> | undefined);
  }

  async deployerLeaderboard(params?: DeployerLeaderboardParams): Promise<DeployerLeaderboardResponse> {
    return this.request("/rhc/deployer-hunter/leaderboard", params as Record<string, QueryValue>);
  }

  // ── 2026-09-10 gap-audit fix: this client covered the leaderboard/profile
  // reads but never got the rest of the deployer-hunter surface, the two
  // batch-lookup POSTs, or KOL coordination/first-touches — all already
  // present on MCP/ElizaOS/SAK. Ported from plugin-robinhood-chain/client.ts.

  /** Deployer reputation trend (rising/falling/stable). Tier: BASIC. `GET /rhc/deployer-hunter/{address}/trajectory` */
  async deployerTrajectory(address: string): Promise<unknown> {
    return this.request(`/rhc/deployer-hunter/${encodeURIComponent(address)}/trajectory`);
  }

  /** Full token-deploy history for a deployer. Tier: BASIC. `GET /rhc/deployer-hunter/{address}/tokens` */
  async deployerTokens(address: string, params?: { limit?: number; offset?: number; sort?: "first_seen_at" | "peak_mc_usd"; include_launches_24h?: boolean }): Promise<unknown> {
    return this.request(`/rhc/deployer-hunter/${encodeURIComponent(address)}/tokens`, params as Record<string, QueryValue>);
  }

  /** Deployer token-launch history, paginated. Tier: PRO+. `GET /rhc/deployer-hunter/{address}/history` */
  async deployerHistory(address: string, params?: { limit?: number; offset?: number }): Promise<unknown> {
    return this.request(`/rhc/deployer-hunter/${encodeURIComponent(address)}/history`, params as Record<string, QueryValue>);
  }

  /** Top recent launches from good/elite deployers. Tier: BASIC. `GET /rhc/deployer-hunter/best-tokens` */
  async deployerBestTokens(params?: { period?: "24h" | "7d" | "30d" | "all"; limit?: number }): Promise<unknown> {
    return this.request("/rhc/deployer-hunter/best-tokens", params as Record<string, QueryValue>);
  }

  /** Chain-wide deployer census. Tier: BASIC. `GET /rhc/deployer-hunter/stats` */
  async deployerStats(): Promise<unknown> {
    return this.request("/rhc/deployer-hunter/stats");
  }

  /** Recent graduations (defined purely by peak MC, no bonding-curve milestone on RHC). Tier: BASIC. `GET /rhc/deployer-hunter/recent-bonds` */
  async recentBonds(params?: { deployer_tier?: "elite" | "good" | "neutral" | "spammer"; min_peak?: number; limit?: number; /** `next_cursor` from the previous page. */ cursor?: string }): Promise<unknown> {
    return this.request("/rhc/deployer-hunter/recent-bonds", params as Record<string, QueryValue>);
  }

  /** Up to 50 tokens in one call. Tier: BASIC. `POST /rhc/token/batch`. Key-mode only (write-shaped request). */
  async tokenBatch(addresses: string[]): Promise<unknown> {
    return this.send("POST", "/rhc/token/batch", { addresses });
  }

  /** Buyer-quality score for up to 50 tokens. Tier: BASIC. `POST /rhc/tokens/batch/buyer-quality`. Key-mode only. */
  async tokenBatchBuyerQuality(addresses: string[]): Promise<unknown> {
    return this.send("POST", "/rhc/tokens/batch/buyer-quality", { addresses });
  }

  /** Every stored KOL trade on one token, newest first (keyset paged with
   * next_cursor). include_balances (PRO+): current balanceOf(token) per KOL
   * address on the page from our node; a failed read is unverified, never 0.
   * GET /rhc/tokens/{address}/kol-trades */
  async tokenKolTrades(address: string, params?: { limit?: number; action?: "buy" | "sell"; kol?: string; since?: string; cursor?: string; include_balances?: boolean }): Promise<unknown> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/kol-trades`, params as Record<string, QueryValue>);
  }

  /** A developer's launches and own-token buys/sells as one timeline (PRO+).
   * event_id equals the rhc:dev_activity WS id. Transfers and linked wallets are
   * not included (coverage block). GET /rhc/deployer-hunter/{address}/activity */
  async deployerActivity(address: string, params?: { limit?: number; since?: string; types?: string; cursor?: string }): Promise<unknown> {
    return this.request(`/rhc/deployer-hunter/${encodeURIComponent(address)}/activity`, params as Record<string, QueryValue>);
  }

  /** First buyers of a token, ranked, with evidence-gated holding status (PRO+).
   * verify_current_balances: ULTRA+ opt-in for ≤20 pinned-block Hood balanceOf
   * reads, strict 503 on any missing buyer balance/stat; no added RPC by default.
   * "realized_eth" remains observed net ETH flow, NOT certified FIFO PnL.
   * include_scout_scores: adds is_kol + scout_score per buyer, each KOL's score
   * as of its own first buy (no hindsight).
   * GET /rhc/tokens/{address}/early-buyers */
  async tokenEarlyBuyers(address: string, params?: { limit?: number; verify_current_balances?: boolean; include_scout_scores?: boolean }): Promise<unknown> {
    return this.request(`/rhc/tokens/${encodeURIComponent(address)}/early-buyers`, params as Record<string, QueryValue>);
  }

  /**
   * Single deployer profile — full reputation row plus the 50 most recent tokens
   * enriched with live MC and peak MC. Unknown wallets return 200 with
   * `is_deployer: false`. Tier: **BASIC**. `GET /rhc/deployer-hunter/{address}`
   * @param address Deployer EVM wallet address (0x, 40 hex).
   */
  async deployer(address: string): Promise<RhcDeployerProfileResponse> {
    return this.request(`/rhc/deployer-hunter/${encodeURIComponent(address)}`);
  }

  /* ── Smart money ── */

  /**
   * RHC wallets ranked by observed ETH flow and win-rate heuristics.
   * `net_eth` is sell-minus-buy flow, not FIFO profit. Tier:
   * **PRO+**. `GET /rhc/alpha-wallets`
   */
  async alphaWallets(params?: AlphaWalletsParams): Promise<AlphaWalletsResponse> {
    return this.request("/rhc/alpha-wallets", params as Record<string, QueryValue>);
  }

  /* ── Wallet intelligence ──
   *
   * All four read from ONE shared 90-day snapshot cache, so calling
   * `wallet()` then `walletPnl()` then `walletPositions()` on the same address
   * costs roughly one computation, not three — `cache_hit` tells you which
   * call paid for it. Everything is ETH-denominated.
   */

  /**
   * Any Robinhood Chain wallet's 90-day trading profile — FIFO cost-basis PnL,
   * per-token breakdown, recent trades, and a reputation block (tracked KOL,
   * known deployer + tier, alpha-ranked, dump-cluster membership, early-buyer
   * count). Tier: **PRO+**. `GET /rhc/wallet/{address}`
   *
   * FIFO figures (`stats.held_value_eth`, `open_positions`,
   * `top_tokens[].still_holding`) count DEX buys not matched by a DEX sell;
   * `holdings` and `top_tokens[].holding_status` check them against the chain
   * (server 2026-10-02), so a token sent away by transfer is
   * `TRANSFERRED_OR_DISPOSED`. A contract address answers 404 with
   * `address_type: "contract"` (the thrown error message carries the body).
   * @param address Wallet EVM address (0x, 40 hex). Case-insensitive.
   */
  async wallet(address: string): Promise<RhcWalletProfileResponse> {
    return this.request(`/rhc/wallet/${encodeURIComponent(address)}`);
  }

  /**
   * Trading profit from observed RHC wallet trades over 90 days. Sales match
   * earlier buys using FIFO, as on Solana. Unrealized figures value recorded
   * DEX buys not sold in recorded DEX trades; they do not verify current
   * balances. Use `walletPositions` for on-chain holdings and known-cost value
   * still held. Tier: **PRO+**.
   * `GET /rhc/wallet/{address}/pnl`
   * @param address Wallet EVM address (0x, 40 hex).
   */
  async walletPnl(address: string): Promise<RhcWalletPnlResponse> {
    return this.request(`/rhc/wallet/${encodeURIComponent(address)}/pnl`);
  }

  /**
   * Open trade positions with current on-chain balance checks — the same
   * FIFO pass as {@link walletPnl} without the curve and closed positions.
   * Read `holding_status` and `current_onchain_balance` for what is held. Check
   * `positions[].liquidity_basis`: `v4_virtual_ceiling` means `liquidity_usd`
   * is a bonding-curve ceiling, not withdrawable TVL. "Open" is FIFO (a trading
   * position): since server 2026-10-02 each position also carries
   * `current_onchain_balance` + `holding_status`, and
   * `summary.holdings.verified_value_eth` counts proven balances only.
   * Tier: **PRO+**.
   * `GET /rhc/wallet/{address}/positions`
   * @param address Wallet EVM address (0x, 40 hex).
   */
  async walletPositions(address: string): Promise<RhcWalletPositionsResponse> {
    return this.request(`/rhc/wallet/${encodeURIComponent(address)}/positions`);
  }

  /**
   * One wallet's swaps, newest first, cursor-paginated on an opaque
   * `next_before` keyset. Distinct from `trades({ token })` — that filters the
   * global tape by TOKEN, this filters by WALLET (a different index path).
   * Tier: **PRO+**. `GET /rhc/wallet/{address}/trades`
   * @param address Wallet EVM address (0x, 40 hex).
   */
  async walletTrades(address: string, params?: WalletTradesParams): Promise<RhcWalletTradesResponse> {
    return this.request(
      `/rhc/wallet/${encodeURIComponent(address)}/trades`,
      params as Record<string, QueryValue>,
    );
  }

  /* ── Wallet tracker (watchlist) ── */

  /**
   * Your Robinhood Chain watchlist. Quotas are **per chain** — PRO 50 /
   * ULTRA 250 / BUSINESS 1,000 RHC wallets, independent of your Solana
   * watchlist, so adopting RHC never shrinks an existing Solana list.
   * Tier: **PRO+**. `GET /rhc/wallet-tracker/watchlist`
   */
  async walletTrackerList(): Promise<WalletTrackerWatchlistResponse> {
    return this.request("/rhc/wallet-tracker/watchlist");
  }

  /**
   * Add a wallet to your RHC watchlist. The address is stored lowercase so it
   * matches `rhc_trades.trader_eoa` — a checksummed `0xAbC…` would join to
   * nothing and look like a permanently silent wallet. Returns 409 if the
   * wallet is already tracked. Tier: **PRO+**.
   * `POST /rhc/wallet-tracker/watchlist`
   */
  async walletTrackerAdd(params: WalletTrackerAddParams): Promise<WalletTrackerWalletResponse> {
    return this.send("POST", "/rhc/wallet-tracker/watchlist", params);
  }

  /**
   * Remove a wallet from your RHC watchlist. Tier: **PRO+**.
   * `DELETE /rhc/wallet-tracker/watchlist/{address}`
   * @param address Tracked wallet EVM address.
   */
  async walletTrackerRemove(address: string): Promise<WalletTrackerRemovedResponse> {
    return this.send("DELETE", `/rhc/wallet-tracker/watchlist/${encodeURIComponent(address)}`);
  }

  /**
   * Relabel a tracked wallet. Tier: **PRO+**.
   * `PATCH /rhc/wallet-tracker/watchlist/{address}`
   * @param address Tracked wallet EVM address.
   * @param label New label — pass `null` to clear it.
   */
  async walletTrackerRelabel(address: string, label: string | null): Promise<WalletTrackerWalletResponse> {
    return this.send("PATCH", `/rhc/wallet-tracker/watchlist/${encodeURIComponent(address)}`, { label });
  }

  /**
   * Every trade by every wallet on your RHC watchlist, newest first, each row
   * labelled with its watchlist label. The cursor is an opaque keyset
   * (`next_before`) matching the rest of the RHC tree, not the Solana
   * tracker's integer epoch. A `wallet` filter must already be tracked.
   * Tier: **PRO+**. `GET /rhc/wallet-tracker/trades`
   */
  async walletTrackerTrades(params?: WalletTrackerTradesParams): Promise<WalletTrackerTradesResponse> {
    return this.request("/rhc/wallet-tracker/trades", params as Record<string, QueryValue>);
  }

  /**
   * Per-wallet buy/sell/volume rollup across your tracked RHC wallets. Sourced
   * from `rhc_trades` directly, not from a per-subscriber capture log — on RHC
   * every swap is already recorded, so adding a wallet gives you its history
   * immediately rather than only from the moment you tracked it.
   * Tier: **PRO+**. `GET /rhc/wallet-tracker/summary`
   */
  async walletTrackerSummary(params?: WalletTrackerSummaryParams): Promise<WalletTrackerSummaryResponse> {
    return this.request("/rhc/wallet-tracker/summary", params as Record<string, QueryValue>);
  }

  /* ── Rule engine: copy-trade ── */

  /**
   * Your Robinhood Chain copy-trade rules. Quotas are **per chain** — a full set
   * of Solana copy-trade rules does not consume RHC capacity. Tier: **PRO+**.
   * `GET /rhc/copytrade/subscriptions`
   */
  async copyTradeList(): Promise<CopyTradeListResponse> {
    return this.request("/rhc/copytrade/subscriptions");
  }

  /**
   * Create a copy-trade rule — fires when one of `source_wallets` trades on RHC.
   * Amounts are ETH, not SOL, and there is no MC band: the RHC notify payload
   * carries no market cap, so a band could only be a per-event DB lookup in the
   * hot path of a ~3.3M trades/day chain. The response carries the
   * `webhook_secret` **once**. Tier: **PRO+**.
   * `POST /rhc/copytrade/subscriptions`
   */
  async copyTradeCreate(params: CopyTradeCreateParams): Promise<CopyTradeCreateResponse> {
    return this.send("POST", "/rhc/copytrade/subscriptions", params);
  }

  /**
   * Fetch one copy-trade rule. Tier: **PRO+**.
   * `GET /rhc/copytrade/subscriptions/{id}`
   * @param id Numeric rule id.
   */
  async copyTradeGet(id: number): Promise<CopyTradeGetResponse> {
    return this.request(`/rhc/copytrade/subscriptions/${id}`);
  }

  /**
   * Partially update a copy-trade rule. The per-tier wallet cap is re-checked,
   * so a PRO rule cannot be PATCHed past its limit. Tier: **PRO+**.
   * `PATCH /rhc/copytrade/subscriptions/{id}`
   * @param id Numeric rule id.
   */
  async copyTradeUpdate(id: number, params: CopyTradeUpdateParams): Promise<CopyTradeGetResponse> {
    return this.send("PATCH", `/rhc/copytrade/subscriptions/${id}`, params);
  }

  /**
   * Delete a copy-trade rule (its fired signals cascade). Tier: **PRO+**.
   * `DELETE /rhc/copytrade/subscriptions/{id}`
   * @param id Numeric rule id.
   */
  async copyTradeDelete(id: number): Promise<RhcDeletedResponse> {
    return this.send("DELETE", `/rhc/copytrade/subscriptions/${id}`);
  }

  /**
   * Fire history for your copy-trade rules — the catch-up path when a webhook
   * was missed or the WS channel dropped. Retained 7 days. Tier: **PRO+**.
   * `GET /rhc/copytrade/signals`
   */
  async copyTradeSignals(params?: CopyTradeSignalsParams): Promise<CopyTradeSignalsResponse> {
    return this.request("/rhc/copytrade/signals", params as Record<string, QueryValue>);
  }

  /* ── Rule engine: price alerts ── */

  /**
   * Your Robinhood Chain price alerts. Quota is per chain. Tier: **PRO+**.
   * `GET /rhc/price-alerts`
   */
  async priceAlertsList(): Promise<PriceAlertListResponse> {
    return this.request("/rhc/price-alerts");
  }

  /**
   * Create a price alert. The baseline MC is captured **now**, so the alert is a
   * delta from the moment you set it, and the token must already be tracked with
   * a market cap. RHC alerts are evaluated as trades land on the `rhc:dex_trade`
   * feed (price-table polls are the safety net) — a few seconds, not sub-second
   * like Solana; the response's `evaluation` block says so.
   * Tier: **PRO+**. `POST /rhc/price-alerts`
   */
  async priceAlertsCreate(params: PriceAlertCreateParams): Promise<PriceAlertCreateResponse> {
    return this.send("POST", "/rhc/price-alerts", params);
  }

  /**
   * Fetch one price alert. Tier: **PRO+**. `GET /rhc/price-alerts/{id}`
   * @param id Numeric alert id.
   */
  async priceAlertsGet(id: number): Promise<PriceAlertGetResponse> {
    return this.request(`/rhc/price-alerts/${id}`);
  }

  /**
   * Update a price alert. Only `name`, `delivery_mode`, `webhook_url` and
   * `is_active` are mutable — retuning a threshold mid-flight would make the
   * alert's recorded events uninterpretable. Tier: **PRO+**.
   * `PATCH /rhc/price-alerts/{id}`
   * @param id Numeric alert id.
   */
  async priceAlertsUpdate(id: number, params: PriceAlertUpdateParams): Promise<PriceAlertGetResponse> {
    return this.send("PATCH", `/rhc/price-alerts/${id}`, params);
  }

  /**
   * Delete a price alert (its events cascade). Tier: **PRO+**.
   * `DELETE /rhc/price-alerts/{id}`
   * @param id Numeric alert id.
   */
  async priceAlertsDelete(id: number): Promise<RhcDeletedResponse> {
    return this.send("DELETE", `/rhc/price-alerts/${id}`);
  }

  /**
   * Dip and recovery events for your price alerts — the catch-up path for a
   * missed webhook or a dropped WS channel. Retained 30 days. Tier: **PRO+**.
   * `GET /rhc/price-alerts/events`
   */
  async priceAlertsEvents(params?: PriceAlertEventsParams): Promise<PriceAlertEventsResponse> {
    return this.request("/rhc/price-alerts/events", params as Record<string, QueryValue>);
  }

  /* ── Rule engine: KOL coordination ── */

  /**
   * Your RHC coordination rules — fire when N+ tracked KOLs buy the same token
   * inside a rolling window. Quota is per chain. Tier: **PRO+**.
   * `GET /rhc/kol/coordination/alerts`
   */
  async coordinationAlertsList(): Promise<CoordinationAlertListResponse> {
    return this.request("/rhc/kol/coordination/alerts");
  }

  /**
   * Create a coordination rule. Scoring is the shared v1 scorer so the number is
   * comparable to Solana, but the `earliness` component is defaulted on RHC
   * (no early-entry equivalent) while `quality` is a real KOL win-rate — the
   * response's `scoring` block records which components are real.
   * Tier: **PRO+**. `POST /rhc/kol/coordination/alerts`
   */
  async coordinationAlertsCreate(
    params: CoordinationAlertCreateParams
  ): Promise<CoordinationAlertCreateResponse> {
    return this.send("POST", "/rhc/kol/coordination/alerts", params);
  }

  /**
   * Fetch one coordination rule. Tier: **PRO+**.
   * `GET /rhc/kol/coordination/alerts/{id}`
   * @param id Rule UUID.
   */
  async coordinationAlertsGet(id: string): Promise<CoordinationAlertGetResponse> {
    return this.request(`/rhc/kol/coordination/alerts/${encodeURIComponent(id)}`);
  }

  /**
   * Partially update a coordination rule. Tier: **PRO+**.
   * `PATCH /rhc/kol/coordination/alerts/{id}`
   * @param id Rule UUID.
   */
  async coordinationAlertsUpdate(
    id: string,
    params: CoordinationAlertUpdateParams
  ): Promise<CoordinationAlertGetResponse> {
    return this.send("PATCH", `/rhc/kol/coordination/alerts/${encodeURIComponent(id)}`, params);
  }

  /**
   * Delete a coordination rule (its cooldown state and fired signals cascade).
   * Tier: **PRO+**. `DELETE /rhc/kol/coordination/alerts/{id}`
   * @param id Rule UUID.
   */
  async coordinationAlertsDelete(id: string): Promise<RhcDeletedResponse> {
    return this.send("DELETE", `/rhc/kol/coordination/alerts/${encodeURIComponent(id)}`);
  }

  /* ── Rule engine: KOL first touches ── */

  /**
   * Your RHC first-touch subscriptions — push when a token gets its FIRST
   * tracked-KOL buy. Quota is per chain. Tier: **ULTRA+**.
   * `GET /rhc/kol/first-touches/subscriptions`
   */
  async firstTouchSubscriptionsList(): Promise<FirstTouchSubscriptionListResponse> {
    return this.request("/rhc/kol/first-touches/subscriptions");
  }

  /**
   * Create a first-touch subscription. The filter set is deliberately not the
   * Solana one: RHC has no scout score, so `min_scout_tier` / `min_n_touches`
   * are absent rather than silently matching nothing — `min_kol_winrate` and
   * `strategy` are the quality gates. Unknown filter keys are rejected, not
   * ignored. Tier: **ULTRA+**. `POST /rhc/kol/first-touches/subscriptions`
   */
  async firstTouchSubscriptionsCreate(
    params: FirstTouchSubscriptionCreateParams
  ): Promise<FirstTouchSubscriptionCreateResponse> {
    return this.send("POST", "/rhc/kol/first-touches/subscriptions", params);
  }

  /**
   * Fetch one first-touch subscription. Tier: **ULTRA+**.
   * `GET /rhc/kol/first-touches/subscriptions/{id}`
   * @param id Subscription UUID.
   */
  async firstTouchSubscriptionsGet(id: string): Promise<FirstTouchSubscriptionGetResponse> {
    return this.request(`/rhc/kol/first-touches/subscriptions/${encodeURIComponent(id)}`);
  }

  /**
   * Update a first-touch subscription. `filters` is a whole-object **replace**,
   * not a merge — merging would make "remove this filter" inexpressible.
   * Tier: **ULTRA+**. `PATCH /rhc/kol/first-touches/subscriptions/{id}`
   * @param id Subscription UUID.
   */
  async firstTouchSubscriptionsUpdate(
    id: string,
    params: FirstTouchSubscriptionUpdateParams
  ): Promise<FirstTouchSubscriptionGetResponse> {
    return this.send("PATCH", `/rhc/kol/first-touches/subscriptions/${encodeURIComponent(id)}`, params);
  }

  /**
   * Delete a first-touch subscription. Tier: **ULTRA+**.
   * `DELETE /rhc/kol/first-touches/subscriptions/{id}`
   * @param id Subscription UUID.
   */
  async firstTouchSubscriptionsDelete(id: string): Promise<RhcDeletedResponse> {
    return this.send("DELETE", `/rhc/kol/first-touches/subscriptions/${encodeURIComponent(id)}`);
  }

  /* ── Streaming ── */

  /**
   * Get your WebSocket streaming token (PRO/ULTRA). Stream tokens **never
   * expire** (since 2026-08-27): every call returns the same token and nothing
   * needs refreshing — `expires_at` / `next_refresh_at` are always `null`.
   * A token only stops working when the subscription lapses or you pass
   * `{ rotate: true }`, which replaces it (the previous value keeps working
   * for 60 s; the response then carries `rotated: true`). The server never
   * rotates on its own, and a `4001` close means "mint again", never a timer.
   * Authenticate the handshake with `Authorization: Bearer <token>` (`?token=`
   * still works and is masked in access logs); RHC channels ride the same
   * socket and token as Solana. `POST /api/v1/stream/token`
   * @param opts.rotate Replace the current token instead of returning it.
   */
  async getStreamToken(opts?: { rotate?: boolean }): Promise<StreamToken> {
    const url = new URL("/api/v1/stream/token", this.baseUrl);
    const init: RequestInit = opts?.rotate
      ? {
          method: "POST",
          headers: { ...this.headers, "Content-Type": "application/json" },
          body: JSON.stringify({ rotate: true }),
        }
      : { method: "POST", headers: this.headers };
    const res = await fetch(url.toString(), init);
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Robinhood Chain API error ${res.status}: ${body}`);
    }
    return res.json() as Promise<StreamToken>;
  }

  /**
   * Open a managed real-time Robinhood Chain WebSocket stream. Handles the
   * token fetch on every (re)connect (stream tokens never expire, so there is
   * no refresh timer), auto-reconnect with backoff, heartbeat liveness, and
   * typed events for you. Channels: `rhc:kol_trades`, `rhc:dex_trades` (ULTRA+), plus
   * the four rule-engine channels (`rhc:copytrade:signals`,
   * `rhc:price_alert:events`, `rhc:kol:coordination`, `rhc:kol:first_touches`).
   * Listen on `"warning"` to catch server `channels_rejected` frames.
   *
   * @example
   * const stream = client.stream();
   * stream.on("rhc:kol_trade", (t) => console.log(t));
   * stream.subscribe(["rhc:kol_trades"]);
   */
  stream(opts?: Omit<StreamClientOptions, "getToken">): RobinhoodChainStream {
    return new RobinhoodChainStream({ ...opts, getToken: () => this.getStreamToken() });
  }
}

function numHeader(res: Response, name: string): number | null {
  const v = res.headers.get(name);
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * Create a Robinhood Chain client with API-key auth.
 * @param apiKey Your `msk_` API key — get one free at https://madeonsol.com/pricing.
 * @param baseUrl Optional API base URL override.
 */
export function createClient(apiKey: string, baseUrl?: string): RobinhoodChainX402 {
  return new RobinhoodChainX402({ apiKey, baseUrl });
}

/**
 * Keyless x402 client — pays per call in USDG on Robinhood Chain from the
 * given EVM wallet (no signup, no key; wallet needs USDG, not ETH). Needs viem.
 * @param privateKey 0x-prefixed private key of the payer wallet — read it from an env var, never hard-code.
 */
export function createKeylessClient(privateKey: string, baseUrl?: string, paymentPolicy?: PaymentPolicy): RobinhoodChainX402 {
  return new RobinhoodChainX402({ privateKey, baseUrl, paymentPolicy });
}

