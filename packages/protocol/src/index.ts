export type SnftContentMode =
  | 'encrypted_inline'
  | 'encrypted_inline_chunks'
  | 'encrypted_external'
  | 'external_plain_legacy';

export type SnftChain = 'ton' | 'evm' | 'solana' | 'bitcoin' | 'other';

export type SnftProofMethod =
  | 'ton_proof'
  | 'eip712'
  | 'solana_sign_message'
  | 'bitcoin_sign_message'
  | 'none'
  | 'custom';

export type SnftMetadata = {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{ trait_type: string; value: string | number | boolean }>;
  skill_id?: string;
  bundle_hash?: string;
  snft?: SnftDescriptor;
  [key: string]: unknown;
};

export type SnftChainAdapter = {
  chain: SnftChain;
  standard: string;
  metadata_standard: string;
  proof: {
    method: SnftProofMethod;
    challenge?: string;
    chain_id?: number | string;
    contract?: string;
    token_id?: number | string;
        mint?: string;
        collection?: string;
        item_address?: string;
        collection_address?: string;
        domain?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export type SnftChainDescriptor = {
  id: SnftChain;
  name: string;
  namespace: string;
  status: 'reference' | 'draft' | 'experimental' | 'deprecated';
  nft_standards: string[];
  metadata_standards: string[];
  address_format: string;
  metadata_discovery: {
    primary: string;
    snft_location: 'metadata.snft';
    [key: string]: unknown;
  };
  ownership: {
    method: string;
    subject: string;
    required_fields: string[];
    optional_fields?: string[];
    [key: string]: unknown;
  };
  proof: {
    method: SnftProofMethod;
    challenge_format: string;
    signature_payload: string;
    verification: string;
    [key: string]: unknown;
  };
  unlock_request: {
    wallet_field: string;
    nft_fields: string[];
    proof_field: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export type SnftDescriptor = {
  protocol: 'snft';
  standard: 'Skill NFT Protocol';
  version: string;
  type: 'agent_skill';
  skill_id: string;
  content: {
    mode: SnftContentMode;
    compression?: 'tar.zst' | 'tar.gz' | 'zip' | 'none';
    encryption?: 'aes-256-gcm' | 'xchacha20-poly1305' | 'none';
    encrypted_sha256?: string;
    plaintext_sha256?: string;
    size?: number;
    uris?: string[];
    [key: string]: unknown;
  };
  unlock?: {
    ownership?: 'skill_nft' | 'nft_owner' | 'holder' | 'public';
    endpoint?: string;
    registry?: string;
    nodes?: Array<Record<string, unknown>>;
    network?: string;
    network_id?: string;
    scheme?: string;
    threshold?: number;
    challenge?: string;
    [key: string]: unknown;
  };
  chains: SnftChainAdapter[];
  runtime: {
    entrypoint: string;
    compatible_agents?: string[];
    permissions?: string[];
    platforms?: string[];
    [key: string]: unknown;
  };
  creator?: { wallet?: string; [key: string]: unknown };
  license?: { kind?: 'free' | 'paid' | 'holder' | 'custom'; transferable?: boolean; [key: string]: unknown };
  [key: string]: unknown;
};

export type SnftUnlockProof = {
  method: SnftProofMethod;
  wallet: string;
  signature?: string;
  payload?: unknown;
  nonce?: string;
  issued_at?: string;
  [key: string]: unknown;
};

export type SnftUnlockRequest = {
  protocol: 'snft';
  version: string;
  skill_id: string;
  chain: SnftChain;
  wallet: string;
  challenge?: string;
  nft: Record<string, unknown>;
  proof: SnftUnlockProof;
};

export type SnftRuntimeAttestationInput = {
  skill_id: string;
  encrypted_sha256: string;
  agent_version: string;
  build_hash: string;
  attestation_secret: string;
  timestamp?: number | string;
};

export type SnftRuntimeAttestationHeaders = {
  'X-NOTPUNKS-Agent-Version': string;
  'X-NOTPUNKS-Agent-Build-Hash': string;
  'X-NOTPUNKS-Agent-Timestamp': string;
  'X-NOTPUNKS-Agent-Attestation': string;
};

export type SnftValidationIssue = {
  code: string;
  message: string;
  path?: string;
};

export type SnftRuntimeAdapter = {
  chain: SnftChain;
  proofMethod: SnftProofMethod;
  requiredNftFields: string[];
  createNftReference(adapter: SnftChainAdapter): Record<string, unknown>;
};

export type SnftVerifierProvider = {
  chain: SnftChain;
  verifyOwnership(input: {
    wallet: string;
    nft: Record<string, unknown>;
    descriptor: SnftDescriptor;
    adapter: SnftChainAdapter;
  }): Promise<boolean> | boolean;
  verifyWalletProof(input: {
    wallet: string;
    proof: SnftUnlockProof;
    challenge: string;
    descriptor: SnftDescriptor;
    adapter: SnftChainAdapter;
  }): Promise<boolean> | boolean;
};

export type SnftVerificationResult = {
  ok: boolean;
  chain: SnftChain;
  errors: SnftValidationIssue[];
};

export type SnftWalletProofRequest = {
  protocol: 'snft';
  version: string;
  skill_id: string;
  chain: SnftChain;
  wallet: string;
  proof_method: SnftProofMethod;
  challenge: string;
  domain?: string;
  nonce?: string;
  issued_at?: string;
  adapter: SnftChainAdapter;
};

export type SnftAgentPolicy = {
  agent_id?: string;
  platform?: string;
  supported_chains?: SnftChain[];
  allowed_permissions?: string[];
  allow_unknown_permissions?: boolean;
  require_registry?: boolean;
  trusted_registries?: string[];
  minimum_trust_level?: SnftRegistryTrustLevel;
};

export type SnftRegistryTrustLevel = 'unknown' | 'community' | 'verified' | 'official';

export type SnftRegistryAttestation = {
  registry: string;
  skill_id: string;
  metadata_uri?: string;
  trust_level: SnftRegistryTrustLevel;
  verified: boolean;
  scan_verdict?: 'unknown' | 'pass' | 'caution' | 'blocked';
  scanner?: string;
  creator_reputation?: number;
  signature?: string;
  issued_at?: string;
  expires_at?: string;
};

export type SnftRegistryTrustResult = {
  ok: boolean;
  level: SnftRegistryTrustLevel;
  attestation?: SnftRegistryAttestation;
  warnings: SnftValidationIssue[];
};

export type SnftAgentInstallPlan = {
  ok: boolean;
  metadata: SnftMetadata;
  descriptor: SnftDescriptor;
  adapter?: SnftChainAdapter;
  challenge?: string;
  wallet_proof_request?: SnftWalletProofRequest;
  registry_trust?: SnftRegistryTrustResult;
  permissions: string[];
  content_uris: string[];
  issues: SnftValidationIssue[];
};

export type SnftAgentInstallIntent = {
  protocol: 'snft';
  version: string;
  action: 'install';
  skill_id: string;
  wallet: string;
  metadata_uri?: string;
  unlock_request: SnftUnlockRequest;
  content: SnftDescriptor['content'];
  runtime: SnftDescriptor['runtime'];
};

export type SnftMarketplaceListing = {
  protocol: 'snft';
  version: string;
  skill_id: string;
  name: string;
  description: string;
  image?: string;
  metadata_uri?: string;
  seller?: string;
  price?: string;
  currency?: string;
  license_kind?: string;
  chain_adapters: SnftChain[];
  content_mode: SnftContentMode;
  bundle_hash?: string;
  encrypted_sha256?: string;
  plaintext_sha256?: string;
  permissions: string[];
  verified?: boolean;
  scan_verdict?: 'unknown' | 'pass' | 'caution' | 'blocked';
  registry?: SnftRegistryAttestation;
};

export type SnftMarketplaceIntent = {
  protocol: 'snft';
  version: string;
  action: 'publish' | 'unpublish' | 'purchase' | 'claim' | 'install';
  skill_id: string;
  wallet: string;
  challenge: string;
  metadata_uri?: string;
  listing?: SnftMarketplaceListing;
  price?: string;
  currency?: string;
  issued_at: string;
};

const CHAIN_DESCRIPTORS: Record<string, SnftChainDescriptor> = {
  ton: {
    id: 'ton',
    name: 'TON',
    namespace: 'ton',
    status: 'reference',
    nft_standards: ['TEP-62'],
    metadata_standards: ['TEP-64'],
    address_format: 'user-friendly or raw TON address',
    metadata_discovery: {
      primary: 'Read TEP-64 item content URI from the TEP-62 NFT item contract.',
      snft_location: 'metadata.snft',
    },
    ownership: {
      method: 'nft_owner',
      subject: 'wallet owns the NFT item address or an item in the configured collection',
      required_fields: ['item_address'],
      optional_fields: ['collection_address'],
    },
    proof: {
      method: 'ton_proof',
      challenge_format: 'snft-unlock:<skill_id>:<encrypted_sha256>',
      signature_payload: 'TON Connect ton_proof payload',
      verification: 'Verify TON Connect proof domain, timestamp, payload, wallet address, and public key.',
    },
    unlock_request: {
      wallet_field: 'wallet',
      nft_fields: ['item_address', 'collection_address'],
      proof_field: 'ton_proof',
    },
  },
  evm: {
    id: 'evm',
    name: 'EVM',
    namespace: 'eip155',
    status: 'reference',
    nft_standards: ['ERC-721', 'ERC-1155'],
    metadata_standards: ['ERC-721 Metadata JSON', 'ERC-1155 Metadata JSON'],
    address_format: '0x-prefixed EVM address',
    metadata_discovery: {
      primary: 'Read tokenURI or uri from the NFT contract and fetch the referenced JSON metadata.',
      snft_location: 'metadata.snft',
    },
    ownership: {
      method: 'balance_or_owner_of',
      subject: 'wallet owns token_id in contract on chain_id',
      required_fields: ['chain_id', 'contract', 'token_id'],
      optional_fields: ['standard'],
    },
    proof: {
      method: 'eip712',
      challenge_format: 'snft-unlock:<skill_id>:<encrypted_sha256>',
      signature_payload: 'EIP-712 typed data with skill_id, token contract, token_id, chain_id, wallet, nonce, and challenge.',
      verification: 'Recover signer from EIP-712 signature and compare to normalized wallet address.',
    },
    unlock_request: {
      wallet_field: 'wallet',
      nft_fields: ['chain_id', 'contract', 'token_id'],
      proof_field: 'eip712_signature',
    },
  },
  solana: {
    id: 'solana',
    name: 'Solana',
    namespace: 'solana',
    status: 'reference',
    nft_standards: ['Metaplex NFT', 'Compressed NFT'],
    metadata_standards: ['Metaplex JSON'],
    address_format: 'base58 Solana public key',
    metadata_discovery: {
      primary: 'Read Metaplex metadata account or compressed NFT metadata and fetch JSON metadata URI.',
      snft_location: 'metadata.snft',
    },
    ownership: {
      method: 'token_account_owner',
      subject: 'wallet owns the mint token account or presents a valid compressed NFT proof',
      required_fields: ['mint'],
      optional_fields: ['asset_id', 'compression_proof'],
    },
    proof: {
      method: 'solana_sign_message',
      challenge_format: 'snft-unlock:<skill_id>:<encrypted_sha256>',
      signature_payload: 'UTF-8 message containing domain, skill_id, mint, wallet, nonce, and challenge.',
      verification: 'Verify ed25519 signature against the wallet public key and expected challenge.',
    },
    unlock_request: {
      wallet_field: 'wallet',
      nft_fields: ['mint', 'asset_id'],
      proof_field: 'signature',
    },
  },
};

export function isSnftMetadata(value: unknown): value is SnftMetadata & { snft: SnftDescriptor } {
  if (!value || typeof value !== 'object') return false;
  const metadata = value as Record<string, unknown>;
  const snft = metadata.snft as Record<string, unknown> | undefined;
  return Boolean(
    snft &&
    snft.protocol === 'snft' &&
    snft.standard === 'Skill NFT Protocol' &&
    typeof snft.version === 'string' &&
    snft.type === 'agent_skill' &&
    typeof snft.skill_id === 'string'
  );
}

export function assertSupportedSnft(metadata: unknown, supportedMajor = '1'): SnftDescriptor {
  if (!isSnftMetadata(metadata)) {
    throw new Error('Metadata does not contain a valid sNFT descriptor');
  }
  const major = metadata.snft.version.split('.')[0];
  if (major !== supportedMajor) {
    throw new Error(`Unsupported sNFT descriptor version: ${metadata.snft.version}`);
  }
  return metadata.snft;
}

export function getChainDescriptor(chain: SnftChain): SnftChainDescriptor | undefined {
  return CHAIN_DESCRIPTORS[chain];
}

export function supportedChains(): SnftChain[] {
  return Object.keys(CHAIN_DESCRIPTORS) as SnftChain[];
}

export function buildUnlockChallenge(descriptor: SnftDescriptor): string {
  const encryptedHash = descriptor.content?.encrypted_sha256 ?? descriptor.content?.plaintext_sha256 ?? 'unknown';
  return `snft-unlock:${descriptor.skill_id}:${encryptedHash}`;
}

export function buildRuntimeAttestationPayload(input: Omit<SnftRuntimeAttestationInput, 'attestation_secret'> & { timestamp: number | string }): string {
  return [
    'snft-agent-unlock',
    input.skill_id,
    input.encrypted_sha256,
    input.agent_version,
    input.build_hash,
    String(input.timestamp),
  ].join(':');
}

function bytesToHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const cryptoApi = globalThis.crypto?.subtle;
  if (!cryptoApi) {
    throw new Error('Web Crypto API is required to create sNFT runtime attestation headers');
  }
  const encoder = new TextEncoder();
  const key = await cryptoApi.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await cryptoApi.sign('HMAC', key, encoder.encode(payload));
  return bytesToHex(signature);
}

export async function createRuntimeAttestationHeaders(input: SnftRuntimeAttestationInput): Promise<SnftRuntimeAttestationHeaders> {
  const timestamp = String(input.timestamp ?? Math.floor(Date.now() / 1000));
  const payload = buildRuntimeAttestationPayload({ ...input, timestamp });
  const signature = await hmacSha256Hex(input.attestation_secret, payload);
  return {
    'X-NOTPUNKS-Agent-Version': input.agent_version,
    'X-NOTPUNKS-Agent-Build-Hash': input.build_hash,
    'X-NOTPUNKS-Agent-Timestamp': timestamp,
    'X-NOTPUNKS-Agent-Attestation': `sha256=${signature}`,
  };
}

export function selectChainAdapter(
  descriptor: SnftDescriptor,
  preferredChains: SnftChain[] = supportedChains(),
): SnftChainAdapter {
  const chains = Array.isArray(descriptor.chains) ? descriptor.chains : [];
  for (const chain of preferredChains) {
    const adapter = chains.find((candidate) => candidate.chain === chain);
    if (adapter && getChainDescriptor(adapter.chain)) {
      return adapter;
    }
  }
  throw new Error(`No supported sNFT chain adapter found. Supported chains: ${preferredChains.join(', ')}`);
}

export function validateSnftDescriptor(descriptor: SnftDescriptor): SnftValidationIssue[] {
  const issues: SnftValidationIssue[] = [];
  const chains = Array.isArray(descriptor.chains) ? descriptor.chains : [];
  const content = descriptor.content ?? {} as SnftDescriptor['content'];
  const mode = typeof content.mode === 'string' ? content.mode : '';
  const runtime = descriptor.runtime ?? {} as SnftDescriptor['runtime'];
  if (!chains.length) {
    issues.push({ code: 'chains_missing', message: 'snft.chains must include at least one chain adapter', path: 'snft.chains' });
  }
  if (!mode) {
    issues.push({ code: 'content_mode_missing', message: 'snft.content.mode is required', path: 'snft.content.mode' });
  }
  if (!runtime.entrypoint) {
    issues.push({ code: 'entrypoint_missing', message: 'snft.runtime.entrypoint is required', path: 'snft.runtime.entrypoint' });
  }
  const unlock = descriptor.unlock ?? {};
  const hasUnlockRoute = Boolean(unlock.endpoint || unlock.registry || unlock.nodes);
  if (mode.startsWith('encrypted') && !hasUnlockRoute) {
    issues.push({ code: 'unlock_route_missing', message: 'Encrypted content requires snft.unlock.endpoint, snft.unlock.registry, or snft.unlock.nodes', path: 'snft.unlock' });
  }
  if (mode === 'encrypted_external' && !content.uris?.length) {
    issues.push({ code: 'content_uris_missing', message: 'encrypted_external content requires snft.content.uris', path: 'snft.content.uris' });
  }
  return issues;
}

function toStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function buildIssue(code: string, message: string, path?: string): SnftValidationIssue {
  return path ? { code, message, path } : { code, message };
}

const TRUST_ORDER: Record<SnftRegistryTrustLevel, number> = {
  unknown: 0,
  community: 1,
  verified: 2,
  official: 3,
};

export function evaluateRegistryTrust(args: {
  descriptor: SnftDescriptor;
  attestation?: SnftRegistryAttestation;
  trusted_registries?: string[];
  minimum_trust_level?: SnftRegistryTrustLevel;
  require_registry?: boolean;
}): SnftRegistryTrustResult {
  const warnings: SnftValidationIssue[] = [];
  const minimum = args.minimum_trust_level ?? 'community';
  const attestation = args.attestation;
  if (!attestation) {
    if (args.require_registry) {
      warnings.push(buildIssue('registry_missing', 'No registry attestation is attached', 'registry'));
    }
    return { ok: !args.require_registry, level: 'unknown', warnings };
  }
  if (attestation.skill_id !== args.descriptor.skill_id) {
    warnings.push(buildIssue('registry_skill_mismatch', 'Registry attestation skill_id does not match metadata', 'registry.skill_id'));
  }
  if (args.trusted_registries?.length && !args.trusted_registries.includes(attestation.registry)) {
    warnings.push(buildIssue('registry_untrusted', `Registry is not trusted: ${attestation.registry}`, 'registry.registry'));
  }
  const attestationOrder = TRUST_ORDER[attestation.trust_level];
  if (attestationOrder === undefined) {
    warnings.push(buildIssue('registry_trust_invalid', `Registry trust level is invalid: ${attestation.trust_level}`, 'registry.trust_level'));
  } else if (attestationOrder < TRUST_ORDER[minimum]) {
    warnings.push(buildIssue('registry_trust_low', `Registry trust level is below required ${minimum}`, 'registry.trust_level'));
  }
  if (!attestation.verified) {
    warnings.push(buildIssue('registry_unverified', 'Skill is not verified by the selected registry', 'registry.verified'));
  }
  if (attestation.scan_verdict === 'blocked') {
    warnings.push(buildIssue('registry_scan_blocked', 'Registry security scan blocked this skill', 'registry.scan_verdict'));
  }
  return {
    ok: warnings.length === 0,
    level: attestation.trust_level,
    attestation,
    warnings,
  };
}

export function buildWalletProofRequest(args: {
  descriptor: SnftDescriptor;
  adapter: SnftChainAdapter;
  wallet: string;
  domain?: string;
  nonce?: string;
  issued_at?: string;
}): SnftWalletProofRequest {
  return {
    protocol: 'snft',
    version: args.descriptor.version,
    skill_id: args.descriptor.skill_id,
    chain: args.adapter.chain,
    wallet: args.wallet,
    proof_method: args.adapter.proof.method,
    challenge: args.adapter.proof.challenge ?? buildUnlockChallenge(args.descriptor),
    domain: args.domain,
    nonce: args.nonce,
    issued_at: args.issued_at ?? new Date().toISOString(),
    adapter: args.adapter,
  };
}

export function createAgentInstallPlan(args: {
  metadata: SnftMetadata;
  wallet?: string;
  policy?: SnftAgentPolicy;
  registry?: SnftRegistryAttestation;
}): SnftAgentInstallPlan {
  const issues: SnftValidationIssue[] = [];
  let descriptor: SnftDescriptor;
  try {
    descriptor = assertSupportedSnft(args.metadata);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid sNFT metadata';
    const fallback = (args.metadata.snft ?? {}) as SnftDescriptor;
    return {
      ok: false,
      metadata: args.metadata,
      descriptor: fallback,
      permissions: [],
      content_uris: [],
      issues: [buildIssue('metadata_invalid', message, 'snft')],
    };
  }

  issues.push(...validateSnftDescriptor(descriptor));

  const permissions = toStringList(descriptor.runtime?.permissions);
  const contentUris = toStringList(descriptor.content?.uris);
  const policy = args.policy ?? {};
  const registryTrust = evaluateRegistryTrust({
    descriptor,
    attestation: args.registry,
    trusted_registries: policy.trusted_registries,
    minimum_trust_level: policy.minimum_trust_level,
    require_registry: policy.require_registry,
  });
  issues.push(...registryTrust.warnings);
  const preferredChains = policy.supported_chains ?? supportedChains();
  let adapter: SnftChainAdapter | undefined;
  try {
    adapter = selectChainAdapter(descriptor, preferredChains);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No supported chain adapter found';
    issues.push(buildIssue('chain_adapter_missing', message, 'snft.chains'));
  }

  if (policy.agent_id) {
    const compatibleAgents = toStringList(descriptor.runtime?.compatible_agents);
    if (compatibleAgents.length && !compatibleAgents.includes(policy.agent_id)) {
      issues.push(buildIssue('agent_incompatible', `Skill is not marked compatible with ${policy.agent_id}`, 'snft.runtime.compatible_agents'));
    }
  }

  if (policy.platform) {
    const platforms = toStringList(descriptor.runtime?.platforms);
    if (platforms.length && !platforms.includes(policy.platform)) {
      issues.push(buildIssue('platform_incompatible', `Skill is not marked compatible with ${policy.platform}`, 'snft.runtime.platforms'));
    }
  }

  if (!policy.allow_unknown_permissions && policy.allowed_permissions?.length) {
    const allowed = new Set(policy.allowed_permissions);
    for (const permission of permissions) {
      if (!allowed.has(permission)) {
        issues.push(buildIssue('permission_unsupported', `Unsupported runtime permission: ${permission}`, 'snft.runtime.permissions'));
      }
    }
  }

  const challenge = adapter ? adapter.proof.challenge ?? buildUnlockChallenge(descriptor) : undefined;
  const walletProofRequest = adapter && args.wallet
    ? buildWalletProofRequest({ descriptor, adapter, wallet: args.wallet })
    : undefined;

  return {
    ok: issues.length === 0,
    metadata: args.metadata,
    descriptor,
    adapter,
    challenge,
    wallet_proof_request: walletProofRequest,
    registry_trust: registryTrust,
    permissions,
    content_uris: contentUris,
    issues,
  };
}

export function createUnlockRequest(args: {
  descriptor: SnftDescriptor;
  adapter: SnftChainAdapter;
  wallet: string;
  proof: SnftUnlockProof;
  nft?: Record<string, unknown>;
}): SnftUnlockRequest {
  return {
    protocol: 'snft',
    version: args.descriptor.version,
    skill_id: args.descriptor.skill_id,
    chain: args.adapter.chain,
    wallet: args.wallet,
    challenge: args.adapter.proof.challenge ?? buildUnlockChallenge(args.descriptor),
    nft: args.nft ?? {},
    proof: args.proof,
  };
}

export function createAgentInstallIntent(args: {
  metadata: SnftMetadata;
  wallet: string;
  proof: SnftUnlockProof;
  preferred_chains?: SnftChain[];
  metadata_uri?: string;
  policy?: SnftAgentPolicy;
  registry?: SnftRegistryAttestation;
}): SnftAgentInstallIntent {
  const plan = createAgentInstallPlan({
    metadata: args.metadata,
    wallet: args.wallet,
    registry: args.registry,
    policy: { ...args.policy, supported_chains: args.preferred_chains ?? args.policy?.supported_chains },
  });
  if (!plan.ok || !plan.adapter) {
    const firstIssue = plan.issues[0];
    throw new Error(firstIssue ? firstIssue.message : 'Unable to create install intent');
  }
  const unlockRequest = createChainUnlockRequest({
    descriptor: plan.descriptor,
    adapter: plan.adapter,
    wallet: args.wallet,
    proof: args.proof,
  });
  const issues = validateUnlockRequest(unlockRequest, plan.descriptor, plan.adapter);
  if (issues.length) {
    throw new Error(issues[0].message);
  }
  return {
    protocol: 'snft',
    version: plan.descriptor.version,
    action: 'install',
    skill_id: plan.descriptor.skill_id,
    wallet: args.wallet,
    metadata_uri: args.metadata_uri,
    unlock_request: unlockRequest,
    content: plan.descriptor.content,
    runtime: plan.descriptor.runtime,
  };
}

export function createMarketplaceListing(args: {
  metadata: SnftMetadata;
  metadata_uri?: string;
  seller?: string;
  price?: string;
  currency?: string;
  verified?: boolean;
  scan_verdict?: SnftMarketplaceListing['scan_verdict'];
  registry?: SnftRegistryAttestation;
}): SnftMarketplaceListing {
  const descriptor = assertSupportedSnft(args.metadata);
  const issues = validateSnftDescriptor(descriptor);
  if (issues.length) {
    throw new Error(issues[0].message);
  }
  if (typeof args.metadata.name !== 'string' || !args.metadata.name.trim()) {
    throw new Error('metadata.name is required for marketplace listing');
  }
  if (typeof args.metadata.description !== 'string' || !args.metadata.description.trim()) {
    throw new Error('metadata.description is required for marketplace listing');
  }
  return {
    protocol: 'snft',
    version: descriptor.version,
    skill_id: descriptor.skill_id,
    name: args.metadata.name,
    description: args.metadata.description,
    image: args.metadata.image,
    metadata_uri: args.metadata_uri,
    seller: args.seller,
    price: args.price,
    currency: args.currency,
    license_kind: descriptor.license?.kind,
    chain_adapters: descriptor.chains.map((adapter) => adapter.chain),
    content_mode: descriptor.content.mode,
    bundle_hash: args.metadata.bundle_hash,
    encrypted_sha256: descriptor.content.encrypted_sha256,
    plaintext_sha256: descriptor.content.plaintext_sha256,
    permissions: toStringList(descriptor.runtime?.permissions),
    verified: args.verified ?? args.registry?.verified,
    scan_verdict: args.scan_verdict ?? args.registry?.scan_verdict ?? 'unknown',
    registry: args.registry,
  };
}

export function buildMarketplaceChallenge(args: {
  action: SnftMarketplaceIntent['action'];
  skill_id: string;
  wallet: string;
  metadata_uri?: string;
  nonce?: string;
}): string {
  return [
    'snft-marketplace',
    args.action,
    args.skill_id,
    args.wallet,
    args.metadata_uri ?? 'metadata:unknown',
    args.nonce ?? 'nonce:unspecified',
  ].join(':');
}

export function createMarketplaceIntent(args: {
  action: SnftMarketplaceIntent['action'];
  listing: SnftMarketplaceListing;
  wallet: string;
  metadata_uri?: string;
  nonce?: string;
  issued_at?: string;
}): SnftMarketplaceIntent {
  return {
    protocol: 'snft',
    version: args.listing.version,
    action: args.action,
    skill_id: args.listing.skill_id,
    wallet: args.wallet,
    challenge: buildMarketplaceChallenge({
      action: args.action,
      skill_id: args.listing.skill_id,
      wallet: args.wallet,
      metadata_uri: args.metadata_uri ?? args.listing.metadata_uri,
      nonce: args.nonce,
    }),
    metadata_uri: args.metadata_uri ?? args.listing.metadata_uri,
    listing: args.listing,
    price: args.listing.price,
    currency: args.listing.currency,
    issued_at: args.issued_at ?? new Date().toISOString(),
  };
}

function normalizeOptionalAddress(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function normalizeRequiredAddress(value: unknown, field: string): string {
  const normalized = normalizeOptionalAddress(value);
  if (!normalized) {
    throw new Error(`Missing required ${field}`);
  }
  return normalized;
}

export function createTonNftReference(adapter: SnftChainAdapter): Record<string, unknown> {
  return {
    item_address: normalizeRequiredAddress(adapter.proof.item_address, 'TON item_address'),
    collection_address: normalizeOptionalAddress(adapter.proof.collection_address),
  };
}

export function createEvmNftReference(adapter: SnftChainAdapter): Record<string, unknown> {
  return {
    chain_id: adapter.proof.chain_id ?? (() => { throw new Error('Missing required EVM chain_id'); })(),
    contract: normalizeRequiredAddress(adapter.proof.contract, 'EVM contract'),
    token_id: adapter.proof.token_id ?? (() => { throw new Error('Missing required EVM token_id'); })(),
    standard: adapter.standard,
  };
}

export function createSolanaNftReference(adapter: SnftChainAdapter): Record<string, unknown> {
  return {
    mint: normalizeRequiredAddress(adapter.proof.mint, 'Solana mint'),
    asset_id: normalizeOptionalAddress(adapter.proof.asset_id),
  };
}

export const RUNTIME_ADAPTERS: Record<string, SnftRuntimeAdapter> = {
  ton: {
    chain: 'ton',
    proofMethod: 'ton_proof',
    requiredNftFields: ['item_address'],
    createNftReference: createTonNftReference,
  },
  evm: {
    chain: 'evm',
    proofMethod: 'eip712',
    requiredNftFields: ['chain_id', 'contract', 'token_id'],
    createNftReference: createEvmNftReference,
  },
  solana: {
    chain: 'solana',
    proofMethod: 'solana_sign_message',
    requiredNftFields: ['mint'],
    createNftReference: createSolanaNftReference,
  },
};

export function getRuntimeAdapter(chain: SnftChain): SnftRuntimeAdapter | undefined {
  return RUNTIME_ADAPTERS[chain];
}

export function createChainUnlockRequest(args: {
  descriptor: SnftDescriptor;
  adapter: SnftChainAdapter;
  wallet: string;
  proof: SnftUnlockProof;
}): SnftUnlockRequest {
  const runtime = getRuntimeAdapter(args.adapter.chain);
  if (!runtime) {
    throw new Error(`No runtime adapter registered for chain: ${args.adapter.chain}`);
  }
  if (args.adapter.proof.method !== runtime.proofMethod) {
    throw new Error(`Invalid proof method for ${args.adapter.chain}: expected ${runtime.proofMethod}, got ${args.adapter.proof.method}`);
  }
  return createUnlockRequest({
    descriptor: args.descriptor,
    adapter: args.adapter,
    wallet: args.wallet,
    proof: args.proof,
    nft: runtime.createNftReference(args.adapter),
  });
}

export function validateUnlockRequest(
  request: SnftUnlockRequest,
  descriptor: SnftDescriptor,
  adapter: SnftChainAdapter,
): SnftValidationIssue[] {
  const issues: SnftValidationIssue[] = [];
  const runtime = getRuntimeAdapter(request.chain);
  if (!runtime) {
    issues.push({ code: 'runtime_adapter_missing', message: `No runtime adapter registered for chain: ${request.chain}`, path: 'chain' });
    return issues;
  }
  if (request.protocol !== 'snft') {
    issues.push({ code: 'protocol_invalid', message: 'Unlock request protocol must be snft', path: 'protocol' });
  }
  if (request.version !== descriptor.version) {
    issues.push({ code: 'version_mismatch', message: 'Unlock request version does not match descriptor version', path: 'version' });
  }
  if (request.skill_id !== descriptor.skill_id) {
    issues.push({ code: 'skill_id_mismatch', message: 'Unlock request skill_id does not match descriptor skill_id', path: 'skill_id' });
  }
  if (request.chain !== adapter.chain) {
    issues.push({ code: 'chain_mismatch', message: 'Unlock request chain does not match selected adapter', path: 'chain' });
  }
  if (request.proof.method !== runtime.proofMethod) {
    issues.push({ code: 'proof_method_invalid', message: `Expected ${runtime.proofMethod} proof for ${request.chain}`, path: 'proof.method' });
  }
  const expectedChallenge = adapter.proof.challenge ?? buildUnlockChallenge(descriptor);
  if (request.challenge !== expectedChallenge) {
    issues.push({ code: 'challenge_mismatch', message: 'Unlock request challenge does not match descriptor challenge', path: 'challenge' });
  }
  for (const field of runtime.requiredNftFields) {
    if (request.nft[field] === undefined || request.nft[field] === null || request.nft[field] === '') {
      issues.push({ code: 'nft_field_missing', message: `Missing NFT field: ${field}`, path: `nft.${field}` });
    }
  }
  return issues;
}

export async function verifyUnlockRequest(args: {
  request: SnftUnlockRequest;
  descriptor: SnftDescriptor;
  adapter: SnftChainAdapter;
  provider: SnftVerifierProvider;
}): Promise<SnftVerificationResult> {
  const errors = validateUnlockRequest(args.request, args.descriptor, args.adapter);
  if (args.provider.chain !== args.request.chain) {
    errors.push({ code: 'provider_chain_mismatch', message: 'Verifier provider chain does not match unlock request chain', path: 'provider.chain' });
  }
  if (errors.length) {
    return { ok: false, chain: args.request.chain, errors };
  }
  const [ownsNft, validProof] = await Promise.all([
    args.provider.verifyOwnership({
      wallet: args.request.wallet,
      nft: args.request.nft,
      descriptor: args.descriptor,
      adapter: args.adapter,
    }),
    args.provider.verifyWalletProof({
      wallet: args.request.wallet,
      proof: args.request.proof,
      challenge: args.request.challenge ?? buildUnlockChallenge(args.descriptor),
      descriptor: args.descriptor,
      adapter: args.adapter,
    }),
  ]);
  if (!ownsNft) {
    errors.push({ code: 'ownership_invalid', message: 'Wallet does not own the required NFT', path: 'wallet' });
  }
  if (!validProof) {
    errors.push({ code: 'proof_invalid', message: 'Wallet proof is invalid', path: 'proof' });
  }
  return { ok: errors.length === 0, chain: args.request.chain, errors };
}
