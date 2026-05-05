# Release Guide

This repository publishes SDK packages that sit on top of the core
`@notpunks/snft-protocol` package. The protocol source workspace can remain
private; the package and public protocol documentation are the integration
boundary for SDK users.

## Packages

- `@notpunks/snft-agent-sdk`
- `@notpunks/snft-marketplace-sdk`

## Prerequisites

The core protocol package must be published first from the private protocol
workspace:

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
npm publish --workspace @notpunks/snft-agent-sdk --access public
npm publish --workspace @notpunks/snft-marketplace-sdk --access public
```

## Tag

```bash
git tag -a v0.1.0 -m "sNFT SDK v0.1.0 developer preview"
git push origin main
git push origin v0.1.0
```
