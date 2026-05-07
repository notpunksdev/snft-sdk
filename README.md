# sNFT SDK

![sNFT SDK](docs/assets/snft-sdk-card.svg)

Public agent and marketplace SDKs for sNFT Protocol, the Skill NFT standard for
AI agents with private skill source and secret encrypted cartridges.

```text
┌─────────────────────────────────────────────────────────────┐
│                         sNFT SDK                            │
│                                                             │
│   Agent SDK                         Marketplace SDK         │
│   install planning                  listing + intents       │
│   wallet proof flow                 publish checks          │
│   unlock requests                   signed actions          │
└─────────────────────────────────────────────────────────────┘
```

[![Protocol site](https://img.shields.io/badge/site-snft.notpunks.com-111111?style=for-the-badge)](https://snft.notpunks.com)
[![Protocol docs](https://img.shields.io/badge/docs-sNFT%20Protocol-2b2b2b?style=for-the-badge)](https://snft.notpunks.com/docs)
[![License](https://img.shields.io/badge/license-MIT-f5c542?style=for-the-badge)](LICENSE)

This repository contains the integration SDKs that sit on top of the core
`@notpunks/snft-protocol` package.

Use this repo when you are building:

- an AI agent that installs sNFT skill cartridges;
- a marketplace that lists, sells, claims, or starts local installs for sNFT
  skills.

Use the sNFT Protocol documentation when you need the core standard, schemas,
descriptors, contracts, CLI, MCP server, or low-level protocol primitives:
<https://snft.notpunks.com/docs>.

## Packages

| Package | Audience | Scope |
| --- | --- | --- |
| `@notpunks/snft-protocol` | Protocol implementers | Core metadata, validator, adapter, unlock, registry, and intent helpers. |
| `@notpunks/snft-agent-sdk` | Agent developers | Install planning, wallet proof flow, install intents, unlock request helpers. |
| `@notpunks/snft-marketplace-sdk` | Marketplace developers | Listing normalization, publish checks, marketplace action intents. |

The agent and marketplace packages depend on the core protocol package.

## Private Cartridge Model

sNFT separates public NFT metadata from private skill source:

- public metadata describes identity, license policy, chain adapters, hashes,
  and cartridge locations;
- the paid skill source can stay inside a secret encrypted cartridge;
- wallet ownership unlock produces a normalized request for issuer or registry
  verification;
- compatible runtimes should avoid plaintext source export for protected paid
  cartridges.

The SDK provides validation, intent, unlock-request, and attestation helpers.
It does not provide an absolute DRM layer, decrypt-key service, wallet UI,
scanner, or sandbox. Those remain product/runtime responsibilities.

## Install

```bash
npm install @notpunks/snft-agent-sdk
npm install @notpunks/snft-marketplace-sdk
```

For local source development:

```bash
npm install
npm run build
npm test
```

## Architecture

```text
Native NFT metadata
        │
        ▼
@notpunks/snft-protocol
  core metadata, chain adapter, unlock, registry primitives
        │
        ├── @notpunks/snft-agent-sdk
        │     agent install planning + unlock flow
        │
        └── @notpunks/snft-marketplace-sdk
              listing normalization + signed marketplace actions
```

The SDK packages are thin integration layers. They do not include:

- wallet UI;
- chain RPC/indexers;
- signature verification backend;
- payment processing;
- decrypt-key service;
- production scanner;
- marketplace ranking, moderation, analytics, or fees;
- local skill runtime or sandbox.

Those remain host-agent or marketplace responsibilities.

## Agent SDK Quick Start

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
    platform: 'linux',
    supported_chains: ['ton', 'evm', 'solana'],
    allowed_permissions: ['agent_skill', 'network'],
    require_registry: true,
    trusted_registries: ['https://skilzzz.com'],
    minimum_trust_level: 'verified',
  },
});

if (!prepared.ok || !prepared.plan.wallet_proof_request) {
  throw new Error(prepared.issues[0]?.message ?? 'Skill is not installable');
}

const proof = await walletClient.sign(prepared.plan.wallet_proof_request);

const intent = createSignedAgentInstallIntent({
  metadata,
  wallet,
  proof,
  registry,
  metadata_uri: 'ipfs://metadata',
});
```

The agent still owns download, decrypt, hash verification, security scanning,
user confirmation, and local installation.

## Agent SDK API

### `prepareAgentInstall(input)`

Validates metadata and policy before asking the wallet to sign anything.

```ts
const prepared = prepareAgentInstall({
  metadata,
  wallet,
  registry,
  preferred_chains: ['evm'],
  policy: {
    agent_id: 'my-agent',
    platform: 'linux',
    supported_chains: ['ton', 'evm', 'solana'],
    allowed_permissions: ['agent_skill', 'network'],
    allow_unknown_permissions: false,
    require_registry: true,
    trusted_registries: ['https://skilzzz.com'],
    minimum_trust_level: 'verified',
  },
});
```

Input:

| Field | Required | Description |
| --- | --- | --- |
| `metadata` | yes | NFT metadata object containing `metadata.snft`. |
| `wallet` | no | Connected wallet address. If present, the plan includes `wallet_proof_request`. |
| `policy` | no | Agent install policy for chains, platform, permissions, and registry trust. |
| `registry` | no | Registry/scanner attestation supplied by a marketplace or indexer. |
| `preferred_chains` | no | Chain preference override, for example `['evm']`. |

Return:

| Field | Description |
| --- | --- |
| `ok` | `true` when the skill is installable under the supplied policy. |
| `plan` | Core `SnftAgentInstallPlan` with descriptor, adapter, challenge, permissions, content URIs, and issues. |
| `needs_wallet_signature` | `true` when a wallet proof request was generated. |
| `issues` | Validation, policy, registry, permission, or adapter issues. |

Use this method for the pre-install screen in an agent.

### `createSignedAgentInstallIntent(input)`

Creates the normalized install intent after the user signs the wallet proof.

```ts
const intent = createSignedAgentInstallIntent({
  metadata,
  wallet,
  proof,
  preferred_chains: ['evm'],
  metadata_uri: 'ipfs://metadata',
  policy,
  registry,
});
```

Input:

| Field | Required | Description |
| --- | --- | --- |
| `metadata` | yes | NFT metadata object containing `metadata.snft`. |
| `wallet` | yes | Wallet address that signed the proof. |
| `proof` | yes | Wallet proof returned by wallet integration. |
| `preferred_chains` | no | Chain preference override. |
| `metadata_uri` | no | Canonical metadata URI, if known. |
| `policy` | no | Agent install policy. |
| `registry` | no | Registry/scanner attestation. |

Return:

Core `SnftAgentInstallIntent`:

```ts
{
  protocol: 'snft',
  version: '1.0',
  action: 'install',
  skill_id: 'deploy-bot',
  wallet,
  metadata_uri,
  unlock_request,
  content,
  runtime
}
```

Pass this object into the host agent's install pipeline.

### `createAgentUnlockRequest(input)`

Builds a normalized unlock request for the selected chain adapter.

```ts
const unlockRequest = createAgentUnlockRequest({
  metadata,
  wallet,
  proof,
  preferred_chains: ['ton'],
  registry,
});
```

The request contains:

- protocol/version;
- skill id;
- selected chain;
- wallet;
- challenge;
- normalized NFT reference;
- wallet proof.

Send this to the unlock/verifier service after local preflight checks.

### `createRuntimeAttestationHeaders(input)`

Builds the protected unlock headers expected by official compatible-runtime
backends. These headers let an unlock service restrict private cartridges to
allowed agent/runtime builds.

```ts
const headers = await createRuntimeAttestationHeaders({
  skillId: 'deploy-bot',
  encryptedSha256: 'sha256:...',
  agentVersion: '0.11.4',
  buildHash: 'sha256:...',
  attestationSecret,
});
```

The HMAC payload is:

```text
snft-agent-unlock:<skillId>:<encryptedSha256>:<agentVersion>:<buildHash>:<timestamp>
```

### `verifyAgentUnlock(input)`

Validates and verifies an unlock request using a host-provided verifier.

```ts
const result = await verifyAgentUnlock({
  metadata,
  wallet,
  proof,
  preferred_chains: ['evm'],
  provider: {
    chain: 'evm',
    verifyOwnership: async ({ wallet, nft }) => {
      return chainIndexer.owns(wallet, nft.contract, nft.token_id);
    },
    verifyWalletProof: async ({ wallet, proof, challenge }) => {
      return verifySignature(wallet, proof.signature, challenge);
    },
  },
});
```

Return:

| Field | Description |
| --- | --- |
| `ok` | `true` when request shape, ownership, and wallet proof are valid. |
| `chain` | Selected chain. |
| `errors` | Validation or verification issues. |

The SDK defines the flow; your app still owns real chain and signature checks.

### Re-exported Agent Helpers

`@notpunks/snft-agent-sdk` also re-exports selected core helpers:

| Method | Description |
| --- | --- |
| `createAgentInstallIntent` | Core install intent builder. |
| `createAgentInstallPlan` | Core install plan builder. |
| `createChainUnlockRequest` | Core unlock request builder using runtime adapter. |
| `createRuntimeAttestationHeaders` | Protected unlock runtime attestation headers. |
| `validateUnlockRequest` | Core unlock request validator. |
| `verifyUnlockRequest` | Core verifier orchestration. |

## Marketplace SDK Quick Start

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
    trusted_registries: ['https://skilzzz.com'],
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

## Marketplace SDK API

### `createSkillListing(input)`

Validates metadata and creates a normalized public marketplace listing.

```ts
const listing = createSkillListing({
  metadata,
  metadata_uri: 'ipfs://metadata',
  seller,
  price: '1',
  currency: 'TON',
  verified: true,
  scan_verdict: 'pass',
  registry,
});
```

Input:

| Field | Required | Description |
| --- | --- | --- |
| `metadata` | yes | NFT metadata object containing `metadata.snft`. |
| `metadata_uri` | no | Canonical metadata URI. |
| `seller` | no | Creator/seller wallet. |
| `price` | no | Display or protocol price value. |
| `currency` | no | Currency symbol, for example `TON`. |
| `verified` | no | Marketplace verification flag. |
| `scan_verdict` | no | `unknown`, `pass`, `caution`, or `blocked`. |
| `registry` | no | Registry/scanner attestation. |

Return:

Core `SnftMarketplaceListing` with:

- skill id;
- name/description/image;
- metadata URI;
- seller;
- price/currency;
- license kind;
- chain adapters;
- content mode;
- bundle and content hashes;
- permissions;
- registry and scan verdict.

### `checkMarketplacePublish(input)`

Creates a listing and applies marketplace policy before publishing.

```ts
const checked = checkMarketplacePublish({
  metadata,
  metadata_uri: 'ipfs://metadata',
  seller,
  price: '1',
  currency: 'TON',
  registry,
  policy: {
    require_registry: true,
    trusted_registries: ['https://skilzzz.com'],
    minimum_trust_level: 'verified',
    allow_blocked_scan: false,
  },
});
```

Return:

| Field | Description |
| --- | --- |
| `ok` | `true` when listing is publishable under marketplace policy. |
| `listing` | Normalized listing payload when metadata is valid. |
| `registry_trust` | Trust evaluation from the core protocol SDK. |
| `issues` | Registry, metadata, or scan issues. |

Use this method before showing a publish confirmation or writing to a backend.

### `createMarketplaceActionIntent(input)`

Creates a signable marketplace action intent.

```ts
const intent = createMarketplaceActionIntent({
  action: 'purchase',
  listing,
  wallet,
  metadata_uri: 'ipfs://metadata',
  nonce: 'backend-generated-nonce',
  issued_at: new Date().toISOString(),
});
```

Supported actions:

- `publish`;
- `unpublish`;
- `purchase`;
- `claim`;
- `install`.

Return:

```ts
{
  protocol: 'snft',
  version: '1.0',
  action: 'purchase',
  skill_id: 'deploy-bot',
  wallet,
  challenge,
  metadata_uri,
  listing,
  price,
  currency,
  issued_at
}
```

Ask the wallet to sign `intent.challenge`, verify the signature on your backend,
then perform the marketplace operation.

### `buildMarketplaceActionChallenge(input)`

Builds the deterministic text challenge for a marketplace action.

```ts
const challenge = buildMarketplaceActionChallenge({
  action: 'install',
  skill_id: 'deploy-bot',
  wallet,
  metadata_uri: 'ipfs://metadata',
  nonce: 'backend-generated-nonce',
});
```

Challenge format:

```text
snft-marketplace:<action>:<skill_id>:<wallet>:<metadata_uri>:<nonce>
```

The marketplace should generate and store the nonce server-side to prevent
replay.

### Re-exported Marketplace Helpers

`@notpunks/snft-marketplace-sdk` also re-exports selected core helpers:

| Method | Description |
| --- | --- |
| `buildMarketplaceChallenge` | Core marketplace challenge builder. |
| `createMarketplaceIntent` | Core marketplace intent builder. |
| `createMarketplaceListing` | Core listing builder. |
| `evaluateRegistryTrust` | Core registry trust evaluator. |

## Types

The SDK packages expose TypeScript types for the wrapper surfaces.

### Agent Types

| Type | Description |
| --- | --- |
| `AgentInstallPreparation` | Result from `prepareAgentInstall`. |
| `PrepareAgentInstallInput` | Input for pre-install planning. |
| `CreateAgentInstallInput` | Input for signed install/ unlock creation. |
| `VerifyAgentUnlockInput` | Input for host-provided unlock verification. |

### Marketplace Types

| Type | Description |
| --- | --- |
| `MarketplaceAction` | Marketplace action union from the core intent type. |
| `MarketplaceListingInput` | Listing creation input. |
| `MarketplacePolicy` | Publish policy for registry and scan checks. |
| `MarketplacePublishCheck` | Result from `checkMarketplacePublish`. |
| `MarketplaceIntentInput` | Input for creating a signable marketplace intent. |

Core protocol types come from `@notpunks/snft-protocol`.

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

## Release Order

1. Publish `@notpunks/snft-protocol` from `packages/protocol`.
2. Publish `@notpunks/snft-agent-sdk`.
3. Publish `@notpunks/snft-marketplace-sdk`.

The SDK packages depend on the core protocol package.

## Links

- Protocol site: <https://snft.notpunks.com>
- Protocol docs: <https://snft.notpunks.com/docs>
- Reference agent: <https://agent.notpunks.com>
- Skill marketplace: <https://skilzzz.com>

## License

MIT.
