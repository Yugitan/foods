import { useState } from 'react';
import { OnboardingPage } from './components/OnboardingPage';
import { HomePage } from './components/HomePage';
import { RecordsPage } from './components/RecordsPage';
import { GoalSettingPage } from './components/GoalSettingPage';
import { ProfilePage } from './components/ProfilePage';
import { TemplatesPage } from './components/TemplatesPage';
import { UserSettingsPage } from './components/UserSettingsPage';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { AppShell } from './components/AppShell';
import { Home, FileText, User } from 'lucide-react';
import { useFoodRecords } from './hooks/useFoodRecords';
import { useShoppingCart } from './hooks/useShoppingCart';
import { isUserLoggedIn, markUserLoggedIn, clearUserSession } from './utils/userProfileStorage';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => isUserLoggedIn());
  const [currentPage, setCurrentPage] = useState<'home' | 'records' | 'profile' | 'goals' | 'templates' | 'settings' | 'privacy'>('home');
  const [activeTab, setActiveTab] = useState<'home' | 'records' | 'profile'>('home');
  const [profileVersion, setProfileVersion] = useState(0);

  const foodRecords = useFoodRecords();
  const shoppingCart = useShoppingCart();

  const handleOnboardingComplete = () => {
    markUserLoggedIn();
    setIsLoggedIn(true);
  };

  const switchTab = (tab: 'home' | 'records' | 'profile') => {
    setActiveTab(tab);
    setCurrentPage(tab);
  };

  if (!isLoggedIn) {
    return (
      <AppShell>
        <div className="app-page-viewport">
          <OnboardingPage onComplete={handleOnboardingComplete} />
        </div>
      </AppShell>
    );
  }

  const isTabPage = currentPage === 'home' || currentPage === 'records' || currentPage === 'profile';

  const profilePageProps = {
    onNavigateToGoals: () => setCurrentPage('goals'),
    onNavigateToTemplates: () => setCurrentPage('templates'),
    onNavigateToSettings: () => setCurrentPage('settings'),
    onNavigateToPrivacy: () => setCurrentPage('privacy'),
    onClearData: () => {
      if (confirm('确定要清除所有数据吗？此操作不可撤销！')) {
        foodRecords.clearAllRecords();
        shoppingCart.clearCart();
        clearUserSession();
        setIsLoggedIn(false);
        setCurrentPage('home');
        setActiveTab('home');
      }
    }
  };

  const renderSecondaryPage = () => {
    switch (currentPage) {
      case 'goals':
        return <GoalSettingPage onBack={() => setCurrentPage('profile')} profileVersion={profileVersion} />;
      case 'templates':
        return <TemplatesPage onBack={() => setCurrentPage('profile')} />;
      case 'settings':
        return (
          <UserSettingsPage
            onBack={() => setCurrentPage('profile')}
            onSaved={() => setProfileVersion((v) => v + 1)}
          />
        );
      case 'privacy':
        return <PrivacyPolicyPage onBack={() => setCurrentPage('profile')} />;
      default:
        return null;
    }
  };

  const tabBar = (
    <nav className="app-tab-bar" aria-label="主导航">
      <div className="app-tab-bar-inner">
        <button
          type="button"
          onClick={() => switchTab('home')}
          className={`app-tab-button ${activeTab === 'home' ? 'text-primary' : 'text-muted-foreground'}`}
        >
          <Home className={`size-6 shrink-0 ${activeTab === 'home' ? 'fill-primary' : ''}`} />
          <span className="text-xs font-medium leading-none">首页</span>
        </button>
        <button
          type="button"
          onClick={() => switchTab('records')}
          className={`app-tab-button ${activeTab === 'records' ? 'text-primary' : 'text-muted-foreground'}`}
        >
          <FileText className={`size-6 shrink-0 ${activeTab === 'records' ? 'fill-primary' : ''}`} />
          <span className="text-xs font-medium leading-none">记录</span>
        </button>
        <button
          type="button"
          onClick={() => switchTab('profile')}
          className={`app-tab-button ${activeTab === 'profile' ? 'text-primary' : 'text-muted-foreground'}`}
        >
          <User className={`size-6 shrink-0 ${activeTab === 'profile' ? 'fill-primary' : ''}`} />
          <span className="text-xs font-medium leading-none">我的</span>
        </button>
      </div>
    </nav>
  );

  return (
    <AppShell>
      <div className="relative flex flex-1 min-h-0 flex-col">
        <div className={`app-tab-viewport ${!isTabPage ? 'hidden' : ''}`}>
          <div className={`app-tab-pane ${activeTab !== 'home' ? 'hidden' : ''}`}>
            <HomePage
              profileVersion={profileVersion}
              onNavigateToProfile={() => switchTab('profile')}
              todayStats={foodRecords.getTodayStats()}
              onAddRecords={foodRecords.addRecords}
              todayRecords={foodRecords.getTodayRecords()}
              cartItems={shoppingCart.cartItems}
              onAddCartItem={shoppingCart.addCartItem}
              onRemoveCartItem={shoppingCart.removeCartItem}
              onUpdateCartItem={shoppingCart.updateCartItem}
              onClearCart={shoppingCart.clearCart}
            />
          </div>
          <div className={`app-tab-pane ${activeTab !== 'records' ? 'hidden' : ''}`}>
            <RecordsPage
              records={foodRecords.records}
              onDeleteRecord={foodRecords.deleteRecord}
              onUpdateRecord={(id, newWeight) => {
                const record = foodRecords.records.find((r) => r.id === id);
                if (record) {
                  const per100g = {
                    calories: (record.calories / record.weight) * 100,
                    carbs: (record.carbs / record.weight) * 100,
                    protein: (record.protein / record.weight) * 100,
                    fat: (record.fat / record.weight) * 100
                  };
                  foodRecords.updateRecord(id, {
                    weight: newWeight,
                    calories: Math.round((per100g.calories * newWeight) / 100),
                    carbs: parseFloat(((per100g.carbs * newWeight) / 100).toFixed(1)),
                    protein: parseFloat(((per100g.protein * newWeight) / 100).toFixed(1)),
                    fat: parseFloat(((per100g.fat * newWeight) / 100).toFixed(1))
                  });
                }
              }}
            />
          </div>
          <div className={`app-tab-pane ${activeTab !== 'profile' ? 'hidden' : ''}`}>
            <ProfilePage
              {...profilePageProps}
              profileVersion={profileVersion}
              todayStats={foodRecords.getTodayStats()}
              totalRecordDays={foodRecords.getTotalDays()}
            />
          </div>
        </div>
        {isTabPage && tabBar}
        {!isTabPage && (
          <div className="absolute inset-0 z-50 flex flex-col bg-background">
            <div className="app-page-viewport flex-1">{renderSecondaryPage()}</div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
