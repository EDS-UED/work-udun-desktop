export type AmlServiceProviderKind = 'elliptic' | 'chainalysis';

export function resolveAmlServiceProviderKind(
  serviceProvider: string,
): AmlServiceProviderKind {
  return serviceProvider.trim().toLowerCase() === 'chainalysis'
    ? 'chainalysis'
    : 'elliptic';
}