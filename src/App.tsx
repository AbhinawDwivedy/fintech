import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./contexts/AppContext";
import Layout from "./components/Layout";
import SplashPage from "./pages/SplashPage";
import HomePage from "./pages/HomePage";
import SignInPage from "./pages/SignInPage";
import UserConsentPage from "./pages/UserConsentPage";
import ShopPage from "./pages/ShopPage";
import CartPage from "./pages/CartPage";
import CalibrationPage from "./pages/CalibrationPage";
import SmartCheckoutPage from "./pages/SmartCheckoutPage";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";
import AdminDashboard from "./pages/AdminDashboard";
import MerchantDashboard from "./pages/MerchantDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

import { useImplicitCalibration } from "./hooks/useImplicitCalibration";
import useAnalytics from "./hooks/useAnalytics";

const GlobalCalibration = () => {
  useImplicitCalibration();
  return null;
};

const GlobalAnalytics = () => {
  useAnalytics();
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <GlobalCalibration />
          <GlobalAnalytics />
          <Layout>
            <Routes>
              <Route path="/" element={<SplashPage />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/consent" element={<UserConsentPage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/calibration" element={<CalibrationPage />} />
              <Route path="/checkout" element={<SmartCheckoutPage />} />
              <Route path="/success" element={<PaymentSuccessPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/merchant" element={<MerchantDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
