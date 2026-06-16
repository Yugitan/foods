export default {
  lazyCodeLoading: 'requiredComponents',
  pages: [
    'pages/home/index',
    'pages/onboarding/index',
    'pages/records/index',
    'pages/profile/index',
    'pages/goals/index',
    'pages/templates/index',
    'pages/settings/index',
    'pages/privacy/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FDFCF8',
    navigationBarTitleText: '热量记录',
    navigationBarTextStyle: 'black',
    backgroundColor: '#FDFCF8',
    backgroundColorTop: '#FDFCF8',
    backgroundColorBottom: '#F5F1E8'
  },
  tabBar: {
    color: '#6B7264',
    selectedColor: '#6B8E6F',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
        iconPath: 'assets/tab/home.png',
        selectedIconPath: 'assets/tab/home-active.png'
      },
      {
        pagePath: 'pages/records/index',
        text: '记录',
        iconPath: 'assets/tab/records.png',
        selectedIconPath: 'assets/tab/records-active.png'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: 'assets/tab/profile.png',
        selectedIconPath: 'assets/tab/profile-active.png'
      }
    ]
  }
};
