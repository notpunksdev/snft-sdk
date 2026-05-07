import {
  createAgentInstallIntent,
  createAgentInstallPlan,
  createChainUnlockRequest,
  createRuntimeAttestationHeaders as createProtocolRuntimeAttestationHeaders,
  selectChainAdapter,
  validateUnlockRequest,
  verifyUnlockRequest,
  type SnftAgentInstallIntent,
  type SnftAgentInstallPlan,
  type SnftAgentPolicy,
  type SnftChain,
  type SnftMetadata,
  type SnftRegistryAttestation,
  type SnftRuntimeAttestationHeaders,
  type SnftUnlockProof,
  type SnftUnlockRequest,
  type SnftValidationIssue,
  type SnftVerificationResult,
  type SnftVerifierProvider,
} from '@notpunks/snft-protocol';

export type AgentInstallPreparation = {
  ok: boolean;
  plan: SnftAgentInstallPlan;
  needs_wallet_signature: boolean;
  issues: SnftValidationIssue[];
};

export type PrepareAgentInstallInput = {
  metadata: SnftMetadata;
  wallet?: string;
  policy?: SnftAgentPolicy;
  registry?: SnftRegistryAttestation;
  preferred_chains?: SnftChain[];
};

export type CreateAgentInstallInput = PrepareAgentInstallInput & {
  wallet: string;
  proof: SnftUnlockProof;
  metadata_uri?: string;
  plan?: SnftAgentInstallPlan;
};

export type VerifyAgentUnlockInput = {
  metadata: SnftMetadata;
  wallet: string;
  proof: SnftUnlockProof;
  provider: SnftVerifierProvider;
  preferred_chains?: SnftChain[];
};

export type CreateRuntimeAttestationHeadersInput = {
  skillId: string;
  encryptedSha256: string;
  agentVersion: string;
  buildHash: string;
  attestationSecret: string;
  timestamp?: number | string;
};

export function prepareAgentInstall(input: PrepareAgentInstallInput): AgentInstallPreparation {
  const policy: SnftAgentPolicy = {
    ...input.policy,
    supported_chains: input.preferred_chains ?? input.policy?.supported_chains,
  };
  const plan = createAgentInstallPlan({
    metadata: input.metadata,
    wallet: input.wallet,
    registry: input.registry,
    policy,
  });
  return {
    ok: plan.ok,
    plan,
    needs_wallet_signature: Boolean(plan.wallet_proof_request),
    issues: plan.issues,
  };
}

export function createSignedAgentInstallIntent(input: CreateAgentInstallInput): SnftAgentInstallIntent {
  return createAgentInstallIntent({
    metadata: input.metadata,
    wallet: input.wallet,
    proof: input.proof,
    preferred_chains: input.preferred_chains,
    metadata_uri: input.metadata_uri,
    policy: input.policy,
    registry: input.registry,
  });
}

export function createAgentUnlockRequest(input: CreateAgentInstallInput): SnftUnlockRequest {
  const plan = input.plan ?? prepareAgentInstall(input).plan;
  if (!plan.ok || !plan.adapter) {
    throw new Error(plan.issues[0]?.message ?? 'sNFT is not installable');
  }
  return createChainUnlockRequest({
    descriptor: plan.descriptor,
    adapter: plan.adapter,
    wallet: input.wallet,
    proof: input.proof,
  });
}

export async function verifyAgentUnlock(input: VerifyAgentUnlockInput): Promise<SnftVerificationResult> {
  const descriptor = input.metadata.snft;
  if (!descriptor) {
    return {
      ok: false,
      chain: 'other',
      errors: [{ code: 'metadata_invalid', message: 'Metadata does not contain an sNFT descriptor', path: 'snft' }],
    };
  }
  const adapter = selectChainAdapter(descriptor, input.preferred_chains);
  const request = createChainUnlockRequest({
    descriptor,
    adapter,
    wallet: input.wallet,
    proof: input.proof,
  });
  const issues = validateUnlockRequest(request, descriptor, adapter);
  if (issues.length) {
    return { ok: false, chain: adapter.chain, errors: issues };
  }
  return verifyUnlockRequest({
    request,
    descriptor,
    adapter,
    provider: input.provider,
  });
}

export function createRuntimeAttestationHeaders(input: CreateRuntimeAttestationHeadersInput): Promise<SnftRuntimeAttestationHeaders> {
  return createProtocolRuntimeAttestationHeaders({
    skill_id: input.skillId,
    encrypted_sha256: input.encryptedSha256,
    agent_version: input.agentVersion,
    build_hash: input.buildHash,
    attestation_secret: input.attestationSecret,
    timestamp: input.timestamp,
  });
}

export {
  createAgentInstallIntent,
  createAgentInstallPlan,
  createChainUnlockRequest,
  validateUnlockRequest,
  verifyUnlockRequest,
};
