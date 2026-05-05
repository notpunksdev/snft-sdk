# Release Guide

This repository publishes the public TypeScript SDK packages for sNFT Protocol,
including the core `@notpunks/snft-protocol` package used by the agent and
marketplace wrappers. Private backend/runtime services are not part of this
release boundary.

## Packages

- `@notpunks/snft-protocol`
- `@notpunks/snft-agent-sdk`
- `@notpunks/snft-marketplace-sdk`

## Prerequisites

The core protocol package must be published first:

```bash
npm view @notpunks/snft-protocol version
```

The SDK packages depend on `@notpunks/snft-protocol`.

## Checks

```bash
npm install
npm run build
npm test
npm run pack:dry-run
```

## Publish

```bash
npm publish --workspace @notpunks/snft-protocol --access public
npm publish --workspace @notpunks/snft-agent-sdk --access public
npm publish --workspace @notpunks/snft-marketplace-sdk --access public
```

## Tag

```bash
git tag -a v0.1.0 -m "sNFT SDK v0.1.0 developer preview"
git push origin main
git push origin v0.1.0
```
