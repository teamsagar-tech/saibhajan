type ActivityCallback = (() => void) | null;

let activityCallback: ActivityCallback = null;

export const setActivityCallback = (callback: ActivityCallback): void => {
  activityCallback = callback;
};

export const notifyActivity = (): void => {
  if (activityCallback) {
    activityCallback();
  }
};
