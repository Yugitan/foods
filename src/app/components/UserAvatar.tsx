import defaultAvatarUrl from '../../assets/default-avatar.jpg';
import { cn } from './ui/utils';

interface UserAvatarProps {
  avatarUrl?: string;
  name?: string;
  className?: string;
  imageClassName?: string;
}

export function UserAvatar({
  avatarUrl,
  name = '',
  className,
  imageClassName
}: UserAvatarProps) {
  const src = avatarUrl || defaultAvatarUrl;

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-full size-10',
        className
      )}
      role="img"
      aria-label={name ? `${name}的头像` : '用户头像'}
    >
      <img
        src={src}
        alt=""
        className={cn('size-full object-cover', imageClassName)}
      />
    </span>
  );
}
