<p align="center">
  <img src="https://raw.githubusercontent.com/notpunksdev/snft-protocol/main/docs/assets/snft-cartridge-icon.svg" alt="sNFT SDK" width="88" height="88">
</p>

<h1 align="center">sNFT SDK</h1>

<p align="center">
  Public agent and marketplace SDKs for sNFT Protocol, the Skill NFT standard for AI agents.
</p>

<p align="center">
  <a href="https://snft.notpunks.com"><img alt="Protocol site" src="https://img.shields.io/badge/site-snft.notpunks.com-111111?style=for-the-badge"></a>
  <a href="https://github.com/notpunksdev/snft-protocol"><img alt="Core protocol" src="https://img.shields.io/badge/core-snft--protocol-2b2b2b?style=for-the-badge"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-MIT-f5c542?style=for-the-badge"></a>
</p>

This repository contains the integration SDKs that sit on top of the core
[`sNFT Protocol`](https://github.com/notpunksdev/snft-protocol) package.

Use this repo when you are building:

- an AI agent that installs sNFT skill cartridges;
- a marketplace that lists, sells, claims, or starts local installs for sNFT
  skills.

Use `snft-protocol` when you need the core standard, schemas, descriptors,
contracts, CLI, MCP server, or low-level protocol primitives.

## Packages

| Package | Audience | Scope |
| --- | --- | --- |
| `@notpunks/snft-agent-sdk` | Agent developers | Install planning, wallet proof flow, install intents, unlock request helpers. |
| `@notpunks/snft-marketplace-sdk` | Marketplace developers | Listing normalization, publish checks, marketplace action intents. |

Both packages depend on `@notpunks/snft-protocol`.

## Install

```bash
npm install @notpunks/snft-agent-sdk
npm install @notpunks/snft-marketplace-sdk
```

## Agent SDK

```ts
import {
  createSignedAgentInstallIntent,
  prepareAgentInstall,
} from '@notpunks/snft-agent-sdk';

const prepared = prepareAgentInstall({
  metadata,
  wallet,
  registry,
  policy: {
    agent_id: 'my-agent',
    supported_chains: ['ton', 'evm', 'solana'],
    allowed_permissions: ['agent_skill', 'network'],
    require_registry: true,
    minimum_trust_level: 'verified',
  },
});

if (!prepared.ok || !prepared.plan.wallet_proof_request) {
  throw new Error(prepared.issues[0]?.message ?? 'Skill is not installable');
}

const proof = await walletClient.sign(prepared.plan.wallet_proof_request);
const intent = createSignedAgentInstallIntent({ metadata, wallet, proof, registry });
```

The agent still owns download, decrypt, hash verification, security scanning,
user confirmation, and local installation.

## Marketplace SDK

```ts
import {
  checkMarketplacePublish,
  createMarketplaceActionIntent,
} from '@notpunks/snft-marketplace-sdk';

const publish = checkMarketplacePublish({
  metadata,
  metadata_uri: 'ipfs://metadata',
  seller,
  price: '1',
  currency: 'TON',
  registry,
  policy: {
    require_registry: true,
    trusted_registries: ['https://skills.notpunks.com'],
    minimum_trust_level: 'verified',
  },
});

if (!publish.ok) {
  throw new Error(publish.issues[0]?.message ?? 'Listing is not publishable');
}

const intent = createMarketplaceActionIntent({
  action: 'purchase',
  listing: publish.listing,
  wallet: buyer,
  nonce: crypto.randomUUID(),
});
```

The marketplace still owns wallet UX, signature verification, payments, backend
persistence, ranking, moderation, bridge orchestration, and revenue operations.

## Repository Map

```text
packages/
  agent-sdk/          @notpunks/snft-agent-sdk
  marketplace-sdk/    @notpunks/snft-marketplace-sdk
tests/
  typescript/         integration tests for both packages
examples/
  deploy-bot.metadata.json
docs/
  RELEASE.md
```

## Development

```bash
npm install
npm run build
npm test
npm run pack:dry-run
```

During local development before `@notpunks/snft-protocol` is published, point
the dependency at a local checkout with npm overrides or `npm link`.

## Links

- Protocol site: <https://snft.notpunks.com>
- Core protocol repo: <https://github.com/notpunksdev/snft-protocol>
- Reference agent: <https://agent.notpunks.com>
- Skill marketplace: <https://skills.notpunks.com>

## License

MIT.
