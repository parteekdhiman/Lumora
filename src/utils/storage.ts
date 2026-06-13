/**
 * Safe local storage utility with error handling.
 */

/**
 * Get an item from localStorage safely.
 * @param key The key to retrieve
 * @param defaultValue The default value to return if the key doesn't exist or an error occurs
 * @returns The parsed value from localStorage or the default value
 */
export const getSafeLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    if (item === null || item === undefined) {
      return defaultValue;
    }
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Error parsing localStorage key "${key}":`, error);
    // Optionally remove the corrupted data
    try {
      localStorage.removeItem(key);
    } catch (e) {
      // Ignore errors when removing
    }
    return defaultValue;
  }
};

/**
 * Set an item to localStorage safely.
 * @param key The key to store
 * @param value The value to stringify and store
 */
export const setSafeLocalStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving to localStorage key "${key}":`, error);
  }
};

/**
 * Remove an item from localStorage safely.
 * @param key The key to remove
 */
export const removeSafeLocalStorage = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error);
  }
};
