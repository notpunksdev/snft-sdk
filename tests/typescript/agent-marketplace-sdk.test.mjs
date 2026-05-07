import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import {
  createAgentUnlockRequest,
  createRuntimeAttestationHeaders,
  createSignedAgentInstallIntent,
  prepareAgentInstall,
  verifyAgentUnlock,
} from '../../packages/agent-sdk/dist/index.js';
import {
  buildMarketplaceActionChallenge,
  checkMarketplacePublish,
  createMarketplaceActionIntent,
  createSkillListing,
} from '../../packages/marketplace-sdk/dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '../..');
const wallet = '0x0000000000000000000000000000000000000001';

async function loadMetadata() {
  return JSON.parse(await readFile(resolve(root, 'examples/deploy-bot.metadata.json'), 'utf8'));
}

function registry(scanVerdict = 'pass') {
  return {
    registry: 'https://skilzzz.com',
    skill_id: 'deploy-bot',
    trust_level: 'verified',
    verified: true,
    scan_verdict: scanVerdict,
  };
}

const metadata = await loadMetadata();

{
  const prepared = prepareAgentInstall({
    metadata,
    wallet,
    registry: registry(),
    preferred_chains: ['evm'],
    policy: {
      allowed_permissions: ['agent_skill', 'network'],
      require_registry: true,
      trusted_registries: ['https://skilzzz.com'],
      minimum_trust_level: 'verified',
    },
  });
  assert.equal(prepared.ok, true, JSON.stringify(prepared.issues));
  assert.equal(prepared.needs_wallet_signature, true);
  assert.equal(prepared.plan.adapter?.chain, 'evm');
}

{
  const registryOnlyMetadata = structuredClone(metadata);
  registryOnlyMetadata.snft.unlock = {
    type: 'notpunks_unlock_network',
    ownership: 'skill_nft',
    network: 'notpunks',
    network_id: 'notpunks-mainnet-1',
    scheme: 'direct_key_v1',
    threshold: 1,
    registry: 'https://skilzzz.com/api/snft/unlock-networks/notpunks-mainnet-1',
  };
  const prepared = prepareAgentInstall({
    metadata: registryOnlyMetadata,
    wallet,
    registry: registry(),
    preferred_chains: ['evm'],
    policy: {
      allowed_permissions: ['agent_skill', 'network'],
      require_registry: true,
      trusted_registries: ['https://skilzzz.com'],
      minimum_trust_level: 'verified',
    },
  });
  assert.equal(prepared.ok, true, JSON.stringify(prepared.issues));
}

{
  const proof = { method: 'eip712', wallet, signature: 'signed' };
  const intent = createSignedAgentInstallIntent({
    metadata,
    wallet,
    proof,
    preferred_chains: ['evm'],
    registry: registry(),
    policy: {
      require_registry: true,
      trusted_registries: ['https://skilzzz.com'],
      minimum_trust_level: 'verified',
    },
  });
  assert.equal(intent.action, 'install');
  assert.equal(intent.unlock_request.chain, 'evm');

  const request = createAgentUnlockRequest({
    metadata,
    wallet,
    proof,
    preferred_chains: ['evm'],
    registry: registry(),
  });
  assert.equal(request.nft.contract, '0x0000000000000000000000000000000000000000');

  const verified = await verifyAgentUnlock({
    metadata,
    wallet,
    proof,
    preferred_chains: ['evm'],
    provider: {
      chain: 'evm',
      verifyOwnership: () => true,
      verifyWalletProof: () => true,
    },
  });
  assert.equal(verified.ok, true, JSON.stringify(verified.errors));
}

{
  const headers = await createRuntimeAttestationHeaders({
    skillId: 'deploy-bot',
    encryptedSha256: 'sha256:encrypted',
    agentVersion: '0.11.4',
    buildHash: 'sha256:runtime',
    attestationSecret: 'secret',
    timestamp: 1234567890,
  });
  const expectedPayload = 'snft-agent-unlock:deploy-bot:sha256:encrypted:0.11.4:sha256:runtime:1234567890';
  const expectedSignature = createHmac('sha256', 'secret').update(expectedPayload).digest('hex');
  assert.equal(headers['X-NOTPUNKS-Agent-Version'], '0.11.4');
  assert.equal(headers['X-NOTPUNKS-Agent-Build-Hash'], 'sha256:runtime');
  assert.equal(headers['X-NOTPUNKS-Agent-Timestamp'], '1234567890');
  assert.equal(headers['X-NOTPUNKS-Agent-Attestation'], `sha256=${expectedSignature}`);
}

{
  const listing = createSkillListing({
    metadata,
    metadata_uri: 'ipfs://metadata',
    seller: wallet,
    price: '1',
    currency: 'TON',
    registry: registry(),
  });
  assert.equal(listing.skill_id, 'deploy-bot');
  assert.equal(listing.scan_verdict, 'pass');

  const publish = checkMarketplacePublish({
    metadata,
    metadata_uri: 'ipfs://metadata',
    seller: wallet,
    price: '1',
    currency: 'TON',
    registry: registry(),
    policy: {
      require_registry: true,
      trusted_registries: ['https://skilzzz.com'],
      minimum_trust_level: 'verified',
    },
  });
  assert.equal(publish.ok, true, JSON.stringify(publish.issues));

  const challenge = buildMarketplaceActionChallenge({
    action: 'purchase',
    skill_id: 'deploy-bot',
    wallet,
    metadata_uri: 'ipfs://metadata',
    nonce: 'nonce-1',
  });
  const intent = createMarketplaceActionIntent({
    action: 'purchase',
    listing: publish.listing,
    wallet,
    nonce: 'nonce-1',
    issued_at: '2026-01-01T00:00:00Z',
  });
  assert.equal(intent.challenge, challenge);
}

{
  const blocked = checkMarketplacePublish({
    metadata,
    registry: registry('blocked'),
    policy: { require_registry: true },
  });
  assert.equal(blocked.ok, false);
  assert.ok(blocked.issues.some((issue) => issue.code === 'scan_blocked'));
}

{
  const invalidMetadata = structuredClone(metadata);
  delete invalidMetadata.snft;
  const blocked = checkMarketplacePublish({
    metadata: invalidMetadata,
    policy: { require_registry: true },
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.listing, undefined);
  assert.ok(blocked.issues.some((issue) => issue.code === 'metadata_invalid'));
}

console.log('Agent and Marketplace SDK tests passed');
