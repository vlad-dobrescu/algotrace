// Small preferences (speed, toggles) in localStorage; failures just mean nothing is remembered.
export const store = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(`lcviz.${key}`);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(`lcviz.${key}`, value);
    } catch {
      /* storage unavailable: preferences just aren't remembered */
    }
  },
};
