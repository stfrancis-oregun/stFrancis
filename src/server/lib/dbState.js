const dbState = {
  mode: 'local',
  reason: 'Not yet initialized',
};

export const setDbMode = (mode, reason = null) => {
  dbState.mode = mode;
  dbState.reason = reason;
};

export const getDbState = () => ({ ...dbState });

export const isLocalDb = () => dbState.mode === 'local';
