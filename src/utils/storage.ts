export const getStorageUsage = (): Promise<string | null> => {
  if (navigator.storage && navigator.storage.estimate) {
    return navigator.storage.estimate().then(({ usage, quota }) => {
      if (usage === undefined || quota === undefined) {
        return null;
      }

      const storageUsedPercentage = (usage / quota).toFixed(2);
      return storageUsedPercentage;
    });
  }

  return Promise.resolve(null);
};

export const ensurePersistenceStorage = async (): Promise<boolean> => {
  if (!navigator.storage) {
    return false;
  }

  // 1. Check if we already have it
  const isPersistent = await navigator.storage.persisted();
  if (isPersistent) {
    return true;
  }

  return await navigator.storage.persist();
};
