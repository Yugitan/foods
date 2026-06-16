import Taro from '@tarojs/taro';

export const storage = {
  getItem(key: string): string | null {
    try {
      const value = Taro.getStorageSync(key);
      if (value === '' || value === undefined || value === null) return null;
      return typeof value === 'string' ? value : JSON.stringify(value);
    } catch {
      return null;
    }
  },

  setItem(key: string, value: string): boolean {
    try {
      Taro.setStorageSync(key, value);
      return true;
    } catch (error) {
      console.error('Failed to save storage:', error);
      return false;
    }
  },

  removeItem(key: string): void {
    try {
      Taro.removeStorageSync(key);
    } catch (error) {
      console.error('Failed to remove storage:', error);
    }
  }
};

export function showConfirm(content: string, title = '提示'): Promise<boolean> {
  return new Promise((resolve) => {
    Taro.showModal({
      title,
      content,
      success: (res) => resolve(res.confirm),
      fail: () => resolve(false)
    });
  });
}
