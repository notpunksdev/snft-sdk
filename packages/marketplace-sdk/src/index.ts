import {
  buildMarketplaceChallenge,
  createMarketplaceIntent,
  createMarketplaceListing,
  evaluateRegistryTrust,
  type SnftMarketplaceIntent,
  type SnftMarketplaceListing,
  type SnftMetadata,
  type SnftRegistryAttestation,
  type SnftRegistryTrustLevel,
  type SnftRegistryTrustResult,
  type SnftValidationIssue,
} from '@notpunks/snft-protocol';

export type MarketplaceAction = SnftMarketplaceIntent['action'];

export type MarketplaceListingInput = {
  metadata: SnftMetadata;
  metadata_uri?: string;
  seller?: string;
  price?: string;
  currency?: string;
  verified?: boolean;
  scan_verdict?: SnftMarketplaceListing['scan_verdict'];
  registry?: SnftRegistryAttestation;
};

export type MarketplacePolicy = {
  require_registry?: boolean;
  trusted_registries?: string[];
  minimum_trust_level?: SnftRegistryTrustLevel;
  allow_blocked_scan?: boolean;
};

export type MarketplacePublishCheck = {
  ok: boolean;
  listing?: SnftMarketplaceListing;
  registry_trust: SnftRegistryTrustResult;
  issues: SnftValidationIssue[];
};

export type MarketplaceIntentInput = {
  action: MarketplaceAction;
  listing: SnftMarketplaceListing;
  wallet: string;
  metadata_uri?: string;
  nonce?: string;
  issued_at?: string;
};

export function createSkillListing(input: MarketplaceListingInput): SnftMarketplaceListing {
  return createMarketplaceListing(input);
}

export function checkMarketplacePublish(input: MarketplaceListingInput & { policy?: MarketplacePolicy }): MarketplacePublishCheck {
  const descriptor = input.metadata.snft;
  if (!descriptor) {
    return {
      ok: false,
      registry_trust: {
        ok: false,
        level: 'unknown',
        warnings: [{ code: 'metadata_invalid', message: 'Metadata does not contain an sNFT descriptor', path: 'snft' }],
      },
      issues: [{ code: 'metadata_invalid', message: 'Metadata does not contain an sNFT descriptor', path: 'snft' }],
    };
  }

  const listing = createSkillListing(input);
  const registryTrust = evaluateRegistryTrust({
    descriptor,
    attestation: input.registry,
    trusted_registries: input.policy?.trusted_registries,
    minimum_trust_level: input.policy?.minimum_trust_level,
    require_registry: Boolean(input.policy?.require_registry),
  });
  const issues = [...registryTrust.warnings];
  if (!input.policy?.allow_blocked_scan && listing.scan_verdict === 'blocked') {
    issues.push({ code: 'scan_blocked', message: 'Security scan blocked this listing', path: 'scan_verdict' });
  }

  return {
    ok: issues.length === 0,
    listing,
    registry_trust: registryTrust,
    issues,
  };
}

export function createMarketplaceActionIntent(input: MarketplaceIntentInput): SnftMarketplaceIntent {
  return createMarketplaceIntent(input);
}

export function buildMarketplaceActionChallenge(input: {
  action: MarketplaceAction;
  skill_id: string;
  wallet: string;
  metadata_uri?: string;
  nonce?: string;
}): string {
  return buildMarketplaceChallenge(input);
}

export {
  buildMarketplaceChallenge,
  createMarketplaceIntent,
  createMarketplaceListing,
  evaluateRegistryTrust,
};
