# @notpunks/snft-protocol

Core TypeScript helpers for sNFT Protocol.

This package is the public protocol primitive layer used by:

- `@notpunks/snft-agent-sdk`;
- `@notpunks/snft-marketplace-sdk`.

It includes metadata detection, descriptor validation, TON/EVM/Solana adapter
selection, unlock request builders, registry trust evaluation, marketplace
listing and intent helpers, and verifier interfaces.

It does not include official backend services, production scanner logic,
payments, decrypt-key infrastructure, or local runtime execution.

