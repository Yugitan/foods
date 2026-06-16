import { PropsWithChildren } from 'react';
import { useLaunch } from '@tarojs/taro';
import Taro from '@tarojs/taro';
import { initCloud } from './cloud';
import { hasCompletedOnboarding } from './utils/userProfileStorage';
import './app.scss';

function App({ children }: PropsWithChildren) {
  useLaunch(() => {
    initCloud();

    if (!hasCompletedOnboarding()) {
      Taro.reLaunch({ url: '/pages/onboarding/index' });
    }
  });

  return children;
}

export default App;
