import './global.css';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FinanceProvider } from './src/store/FinanceProvider';
import { AuthProvider } from './src/store/AuthProvider';
import { SyncBridge } from './src/store/SyncBridge';
import { ThemeBridge } from './src/store/ThemeBridge';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <FinanceProvider>
          <AuthProvider>
            <SyncBridge>
              <ThemeBridge>
                <AppNavigator />
              </ThemeBridge>
            </SyncBridge>
          </AuthProvider>
        </FinanceProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
