import Taro from '@tarojs/taro';
import type { CSSProperties } from 'react';

const CAPSULE_BTN_GAP = 8;

export function getCapsuleAdjacentStyle(gap = CAPSULE_BTN_GAP): CSSProperties {
  try {
    const menu = Taro.getMenuButtonBoundingClientRect();
    const { windowWidth } = Taro.getWindowInfo();
    if (!menu?.width || !windowWidth) {
      throw new Error('menu button unavailable');
    }

    return {
      position: 'fixed',
      top: `${menu.top}px`,
      right: `${windowWidth - menu.left + gap}px`,
      width: `${menu.height}px`,
      height: `${menu.height}px`,
      zIndex: 100
    };
  } catch {
    return {
      position: 'fixed',
      top: '48px',
      right: '96px',
      width: '32px',
      height: '32px',
      zIndex: 100
    };
  }
}

export function getCapsuleAdjacentIconSize(): number {
  try {
    const menu = Taro.getMenuButtonBoundingClientRect();
    if (!menu?.height) return 32;
    return Math.max(24, Math.round(menu.height * 0.5));
  } catch {
    return 32;
  }
}

export function getSecondaryHeaderStyle(): CSSProperties {
  try {
    const menu = Taro.getMenuButtonBoundingClientRect();
    const { windowWidth } = Taro.getWindowInfo();
    if (!menu?.width || !windowWidth) {
      throw new Error('menu button unavailable');
    }

    return {
      paddingTop: `${menu.top}px`,
      paddingRight: `${windowWidth - menu.left + CAPSULE_BTN_GAP}px`
    };
  } catch {
    return {
      paddingTop: '48px',
      paddingRight: '96px'
    };
  }
}

export interface HomeAvatarLayout {
  avatarStyle: CSSProperties;
  headerPaddingRight: string;
}

/** 首页右上角头像：与胶囊垂直居中、略大于胶囊，避免遮挡 */
export function getHomeAvatarLayout(gap = CAPSULE_BTN_GAP): HomeAvatarLayout {
  try {
    const menu = Taro.getMenuButtonBoundingClientRect();
    const { windowWidth } = Taro.getWindowInfo();
    if (!menu?.width || !windowWidth) {
      throw new Error('menu button unavailable');
    }

    const avatarSize = Math.round(menu.height * 1.28);
    const capsuleGap = windowWidth - menu.left + gap;
    const top = menu.top + (menu.height - avatarSize) / 2;

    return {
      avatarStyle: {
        position: 'fixed',
        top: `${top}px`,
        right: `${capsuleGap}px`,
        width: `${avatarSize}px`,
        height: `${avatarSize}px`,
        zIndex: 100
      },
      headerPaddingRight: `${capsuleGap + avatarSize + gap}px`
    };
  } catch {
    const avatarSize = 48;
    return {
      avatarStyle: {
        position: 'fixed',
        top: '44px',
        right: '96px',
        width: `${avatarSize}px`,
        height: `${avatarSize}px`,
        zIndex: 100
      },
      headerPaddingRight: '152px'
    };
  }
}
