import { PropsWithChildren } from 'react';
import { View } from '@tarojs/components';
import './Modal.scss';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  placement?: 'center' | 'bottom';
}

export function Modal({
  open,
  onClose,
  placement = 'center',
  children
}: PropsWithChildren<ModalProps>) {
  if (!open) return null;

  const dialogClass = placement === 'bottom' ? 'dialog-center dialog-lower' : 'dialog-center';

  return (
    <View className="modal-root">
      <View className="overlay-mask" onClick={onClose} />
      <View className={dialogClass} onClick={(e) => e.stopPropagation()}>
        {children}
      </View>
    </View>
  );
}

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  className?: string;
}

export function BottomSheet({
  open,
  onClose,
  className = '',
  children
}: PropsWithChildren<BottomSheetProps>) {
  if (!open) return null;

  return (
    <View className="sheet-root">
      <View className="overlay-mask" onClick={onClose} />
      <View className={`bottom-sheet ${className}`} onClick={(e) => e.stopPropagation()}>
        {children}
      </View>
    </View>
  );
}
