# @notpunks/snft-marketplace-sdk

Marketplace-focused helpers for listing sNFT skill cartridges and creating
signable marketplace actions. Listings can expose public metadata and hashes
while paid skill source remains in a secret encrypted cartridge.

This package wraps the lower-level `@notpunks/snft-protocol` primitives into the
flow a marketplace usually needs:

1. validate skill NFT metadata;
2. normalize public listing fields;
3. apply registry/scanner trust policy;
4. create signable publish, unpublish, purchase, claim, or install intents.

It does not ship payments, backend persistence, ranking, moderation, bridge
orchestration, decrypt-key delivery, official registry services, or revenue
sharing.

```bash
npm install @notpunks/snft-marketplace-sdk
```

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
