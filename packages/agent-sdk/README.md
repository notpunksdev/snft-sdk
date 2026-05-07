# @notpunks/snft-agent-sdk

Agent-focused helpers for installing sNFT skill cartridges, including protected
paid cartridges where private skill source stays inside a secret encrypted
payload until wallet-gated runtime unlock.

This package wraps the lower-level `@notpunks/snft-protocol` primitives into the
flow an AI agent usually needs:

1. inspect metadata;
2. evaluate install policy;
3. request wallet signature;
4. create install intent;
5. build or verify unlock request;
6. pass the result into the host agent's own download, decrypt, scan, and local
   install pipeline.

It does not ship production sandboxing, scanner logic, chain RPC clients, wallet
SDKs, absolute local DRM, or a private decrypt-key service.

```bash
npm install @notpunks/snft-agent-sdk
```

```ts
import {
  createRuntimeAttestationHeaders,
  createSignedAgentInstallIntent,
  prepareAgentInstall,
} from '@notpunks/snft-agent-sdk';

const prepared = prepareAgentInstall({
  metadata,
  wallet,
  policy: {
    agent_id: 'my-agent',
    supported_chains: ['ton', 'evm', 'solana'],
    allowed_permissions: ['agent_skill', 'network'],
    require_registry: true,
    minimum_trust_level: 'verified',
  },
  registry,
});

if (!prepared.ok || !prepared.plan.wallet_proof_request) {
  throw new Error(prepared.issues[0]?.message ?? 'Skill is not installable');
}

const proof = await walletClient.sign(prepared.plan.wallet_proof_request);
const intent = createSignedAgentInstallIntent({ metadata, wallet, proof, registry });
```

For protected private cartridges, attach runtime attestation headers when
calling the unlock service:

```ts
const headers = await createRuntimeAttestationHeaders({
  skillId: 'deploy-bot',
  encryptedSha256: 'sha256:...',
  agentVersion: '0.11.4',
  buildHash: 'sha256:...',
  attestationSecret: process.env.NOTPUNKS_AGENT_ATTESTATION_SECRET!,
});
```

The HMAC payload matches the reference backend:

```text
snft-agent-unlock:<skillId>:<encryptedSha256>:<agentVersion>:<buildHash>:<timestamp>
```

Compatible agents should keep protected paid source out of public export paths:
install a stub or mount the cartridge through the runtime, verify hashes, and
avoid writing raw `SKILL.md` as a normal plaintext install.
