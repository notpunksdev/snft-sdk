# @notpunks/snft-protocol

Core TypeScript helpers for sNFT Protocol.

This package is the public protocol primitive layer used by:

- `@notpunks/snft-agent-sdk`;
- `@notpunks/snft-marketplace-sdk`.

It includes metadata detection, descriptor validation, TON/EVM/Solana adapter
selection, unlock request builders, registry trust evaluation, marketplace
listing and intent helpers, protected runtime attestation helpers, and verifier
interfaces.

It does not include official backend services, production scanner logic,
payments, decrypt-key infrastructure, or local runtime execution.

Protected unlock services can use the runtime attestation helpers to share the
same header and HMAC contract across compatible agents:

```ts
import { createRuntimeAttestationHeaders } from '@notpunks/snft-protocol';

const headers = await createRuntimeAttestationHeaders({
  skill_id: 'deploy-bot',
  encrypted_sha256: 'sha256:...',
  agent_version: '0.11.4',
  build_hash: 'sha256:...',
  attestation_secret: secret,
});
```
