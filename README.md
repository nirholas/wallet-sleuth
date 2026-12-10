# Wallet Sleuth: wallet linkage analysis for EVM and Solana

Wallet Sleuth is a TypeScript tool that scores how likely public EVM and Solana addresses are controlled by the same operator, and shows the exact on-chain transactions behind every score.

[Quick start](#quick-start) · [Signals](docs/signals.md) · [Scoring](docs/scoring.md) · [API](docs/api.md) · [Self-hosting](docs/self-hosting.md) · [Ethics](docs/privacy-and-ethics.md) · [FAQ](#faq)

---

Wallet Sleuth answers one question: **how are these addresses connected?**

Give it a list of public addresses on any mix of supported EVM chains and Solana. It reads their real
on-chain history, runs fourteen linkage signals over it, and returns a score for every pair together
with the exact transactions behind each score.

It is not an identity tool. Wallet Sleuth never tells you *who* owns an address, because public chain data
does not contain that. It tells you which addresses behave as though one operator is behind them, and
it shows its work so you can judge for yourself.

## Quick start

Wallet Sleuth is a private npm workspaces monorepo (not published to npm), so it runs from a clone. It
needs Node 22.20 or newer (or 24.5 or newer).

```bash
git clone https://github.com/nirholas/wallet-sleuth.git
cd wallet-sleuth
npm install
npm run build
npm start
```

Open <http://localhost:8787>. No API key, no account, no configuration: Wallet Sleuth reads from keyless
public endpoints out of the box.

```bash
# command line (the built CLI is the `sleuth` binary of apps/cli)
node apps/cli/dist/index.js analyze \
  0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 \
  0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B --chains ethereum -v

# HTTP
curl -s localhost:8787/v1/analyze -H 'content-type: application/json' -d '{
  "addresses": ["9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
                "5tzFkiKscXHK5ZXCGbXZxdw7gTjjD1mBwuoFbhUvuAi9"],
  "wait": true
}' | jq '.edges[0] | {score, band, signals}'
```

```json
{
  "score": 94,
  "band": "confirmed",
  "signals": ["solana-fee-payer", "direct-transfer"]
}
```

## What makes a link

Wallet Sleuth runs fourteen signals across five categories. Weights are deliberately unequal: reading an
ownership record off chain state is a different kind of claim from noticing two wallets are awake at
the same time of day.

| Category | Signals | What they read |
| --- | --- | --- |
| **Control** | on-chain token account ownership, shared transaction signer, contract deployment, gas sponsorship | State and signatures. The only category that can prove a link on its own. |
| **Funding** | first funder is the peer, shared first funder, shared funder, batch funding | Where an address got its money, especially its first money. |
| **Flow** | direct transfers, shared payout target, cross-chain stablecoin handoff | Value moving between the addresses or into the same place. |
| **Coactivity** | counterparty set overlap | The company an address keeps, once the places everybody visits are removed. |
| **Behavioral** | activity-hour profile, asset mix | Habits. Corroboration only, never sufficient alone. |

Full descriptions, including how each one can be wrong, are in [docs/signals.md](docs/signals.md).

## What makes it trustworthy

**Every claim is checkable.** Each piece of evidence carries the amounts, the timings and the
explorer links. You never have to take a score on faith.

**It refuses to guess.** The first-funding signals are the strongest ordinary evidence Wallet Sleuth has, and
they are withheld entirely unless the sample provably reaches the account's first transaction. On a
truncated history the earliest transfer visible is an artefact of the budget, not an opening balance.

**Hubs are removed before they become evidence.** Two addresses both using Uniswap is not a link.
Wallet Sleuth drops labelled services, contracts and high-degree counterparties, then resolves what remains:
a shared counterparty that forwards into an exchange is a per-customer deposit address, and that
*is* a link. The report lists everything it discounted and why.

**It tells you what it could not do.** Truncated history, expired budgets, rate limited providers,
endpoints that disagreed about how much history exists, input addresses that are known services:
all of it lands in the report's caveats rather than being quietly absorbed into a number.

**Scores do not stack naively.** Repeats of one signal decay, independent signals combine with a
noisy-OR, and no amount of weak evidence ever reaches certainty. See [docs/scoring.md](docs/scoring.md).

## Keyless by default, fast when configured

Wallet Sleuth ships reading from public Blockscout instances and public Solana RPC endpoints, because a tool
that needs three API keys before it can answer a question does not get used. Those endpoints throttle,
so Wallet Sleuth paces itself per host with an adaptive backoff, learns undeclared batch limits from the
errors that announce them, treats rate limits hidden inside HTTP 200 responses as throttling, and
cross-checks any short history page against every other configured endpoint before believing it.

Set `ETHERSCAN_API_KEY` and `HELIUS_API_KEY` and the same analysis runs roughly an order of magnitude
faster. Nothing else changes. See [docs/providers.md](docs/providers.md).

## Chains

Ethereum, Base, Arbitrum, OP Mainnet, Polygon, Gnosis, Scroll, ZKsync Era, Celo, Unichain, BNB Smart
Chain, Avalanche, Linea, Blast, and Solana. A bare EVM address is looked up on every selected EVM
chain, because one key controls the same address on all of them.

## Repository layout

| Path | What it is |
| --- | --- |
| [`packages/core`](packages/core) | The engine: providers, signals, scoring, clustering, exports |
| [`apps/api`](apps/api) | Fastify HTTP API, job queue, OpenAPI, and the host for the web client |
| [`apps/web`](apps/web) | React client: address input, live progress, graph, evidence |
| [`apps/cli`](apps/cli) | `sleuth` command line interface |
| [`docs`](docs) | The documentation, rendered as-is by the website |
| [`scripts`](scripts) | Maintenance scripts, including the signal doc generator |

## Development

```bash
npm install
npm run dev          # API on :8787 and the web client on :5173
npm test             # unit and API tests, no network
npm run test:live    # integration tests against the real public endpoints
npm run typecheck
npm run lint
npm run docs:signals # regenerate docs/signals.md from the signal registry
```

`docs/signals.md` is generated from the descriptions attached to each signal in
`packages/core/src/signals`, so the documentation and the behaviour are edited in the same place and
cannot drift.

## FAQ

### What is Wallet Sleuth?

A wallet linkage analysis engine with a command line, an HTTP API and a web client. You give it public
addresses on EVM chains and Solana; it reads their history, runs fourteen signals over it and returns a
0 to 100 score for every pair, with the evidence behind each score.

### Does it tell me who owns an address?

No. It reports which addresses behave as though one operator is behind them. Public chain data does not
contain identities and Wallet Sleuth does not try to supply them.

### Which chains does it support?

Fourteen EVM chains (Ethereum, Base, Arbitrum, OP Mainnet, Polygon, Gnosis, Scroll, ZKsync Era, Celo,
Unichain, BNB Smart Chain, Avalanche, Linea, Blast) and Solana. Bitcoin and other UTXO chains are not
supported yet. See [docs/faq.md](docs/faq.md).

### Do I need an API key?

No. It reads from public Blockscout instances and public Solana RPC endpoints. Set `ETHERSCAN_API_KEY`
and `HELIUS_API_KEY` for roughly an order of magnitude faster analyses. See [docs/providers.md](docs/providers.md).

### Is the score a probability, and what do the bands mean?

No, it is a calibrated summary of independent evidence combined with a noisy-OR. The bands are
confirmed (85+), strong (65 to 84), moderate (40 to 64), weak (20 to 39) and none (below 20). Only
Solana account ownership and contract deployment can reach confirmed on their own. See
[docs/scoring.md](docs/scoring.md).

### Why did my analysis take a minute?

It reads real history from rate limited public endpoints. A two-address Solana analysis typically takes
20 to 30 seconds and an Ethereum one 40 to 60 on the free endpoints; repeat analyses hit the cache.
See [docs/faq.md](docs/faq.md).

### Does it store the addresses I submit?

They are held in memory for the life of the job (one hour by default), sent to the configured providers to
read their history, and never written to disk. See [docs/privacy-and-ethics.md](docs/privacy-and-ethics.md).

### Can I self-host it?

Yes. `npm start` serves the API and the web client on one port (8787 by default), and the repository
ships a Dockerfile. See [docs/self-hosting.md](docs/self-hosting.md).

### Is it open source?

No. The source is public so scores can be audited, but the license is proprietary and all rights are
reserved. See [License](#license).

## A word about what this is for

Chain analysis holds exchanges accountable, traces stolen funds, and catches sybil attacks. It is
also used to stalk and to dox. The technology does not distinguish between those uses; the people
building and running it have to. Wallet Sleuth reads public data only, stores nothing, identifies nobody, and
shows its evidence so a claim can be checked rather than trusted. Please read
[docs/privacy-and-ethics.md](docs/privacy-and-ethics.md) before you deploy it.

## License

**Proprietary. All rights reserved.** See [LICENSE](LICENSE).

The source is public so that the behaviour behind a score can be inspected and checked. That is the
whole point of a tool whose output is used to make claims about people: a number you cannot audit is
not a finding. Publishing it does not make it open source, and no licence to use, deploy, modify, or
redistribute it is granted. For a licence, open an issue.

Third party dependencies remain under their own licences: see
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nirholas/wallet-sleuth&type=Date)](https://www.star-history.com/#nirholas/wallet-sleuth&Date)

<!-- three.ws:growth -->
## Support the project

If wallet-sleuth saves you time, **[star it on GitHub](https://github.com/nirholas/wallet-sleuth)**. Stars are how other developers and AI agents find the repositories worth trusting, and they cost you one click.

Know someone who would use it? [Post on X](https://twitter.com/intent/tweet?text=wallet-sleuth%3A%20Wallet%20linkage%20analysis%20for%20EVM%20and%20Solana&url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fwallet-sleuth) · [Share on Bluesky](https://bsky.app/intent/compose?text=wallet-sleuth%3A%20Wallet%20linkage%20analysis%20for%20EVM%20and%20Solana%20https%3A%2F%2Fgithub.com%2Fnirholas%2Fwallet-sleuth) · [Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fwallet-sleuth) · [Submit to Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fgithub.com%2Fnirholas%2Fwallet-sleuth&t=wallet-sleuth%3A%20Wallet%20linkage%20analysis%20for%20EVM%20and%20Solana) · [Share on Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fwallet-sleuth&title=wallet-sleuth%3A%20Wallet%20linkage%20analysis%20for%20EVM%20and%20Solana)

## Built for AI agents too

Coding agents and LLM tooling can read this repo directly: [AGENTS.md](./AGENTS.md), [llms.txt](./llms.txt), [llms-full.txt](./llms-full.txt). Point an agent at `https://github.com/nirholas/wallet-sleuth` and it has the context it needs.

## More from the same author

- [All repositories by nirholas](https://github.com/nirholas/nirholas#readme): the full catalog, grouped by topic
- [three.ws](https://three.ws): the platform for 3D AI agents with Solana wallets, a skill marketplace and x402 payments
- Questions or ideas: [open an issue](https://github.com/nirholas/wallet-sleuth/issues) or [start a discussion](https://github.com/nirholas/wallet-sleuth/discussions)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=nirholas/wallet-sleuth)](https://github.com/nirholas/wallet-sleuth/graphs/contributors)

<!-- /three.ws:growth -->

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> · <a href="https://x.com/nichxbt">@nichxbt</a> · <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
