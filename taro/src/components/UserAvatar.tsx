import { Image, View } from '@tarojs/components';
import { useEffect, useState } from 'react';
import defaultAvatar from '../assets/default-avatar.jpg';
import { parseAvatarUrl } from '../utils/avatarImage';
import './UserAvatar.scss';

interface UserAvatarProps {
  avatarUrl?: string;
  name?: string;
  className?: string;
}

export function UserAvatar({ avatarUrl, name = '', className = '' }: UserAvatarProps) {
  const { path, cacheKey } = parseAvatarUrl(avatarUrl);
  const [failed, setFailed] = useState(false);
  const src = !path || failed ? defaultAvatar : path;

  useEffect(() => {
    setFailed(false);
  }, [cacheKey]);

  return (
    <View className={`user-avatar ${className}`} aria-label={name ? `${name}的头像` : '用户头像'}>
      <Image
        key={cacheKey}
        src={src}
        className="user-avatar__img"
        mode="aspectFill"
        onError={() => setFailed(true)}
      />
    </View>
  );
}
