export type CampusBackupCollections = Record<string, unknown>;

export function applyExtrasFromBackup<T>(target: T, _backup?: unknown): T {
  return target;
}
