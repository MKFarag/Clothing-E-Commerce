import { useEffect } from 'react';
import { ToastProvider } from './components/ui';
import { BRAND_NAME } from './config/brand';
import { AuthProvider } from './features/auth/AuthContext';
import { CartProvider } from './features/cart/CartContext';
import { FavoritesProvider } from './features/favorites/FavoritesContext';
import { AppRouter } from './router';

export function App() {
  useEffect(() => {
    document.title = `${BRAND_NAME} | أزياء كاجوال وإكسسوارات`;
  }, []);

  return (
    <ToastProvider>
      <AuthProvider>
        <FavoritesProvider>
          <CartProvider>
            <AppRouter />
          </CartProvider>
        </FavoritesProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
