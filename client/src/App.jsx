import { Navigate, Route, Routes } from "react-router-dom";
import { Footer } from "./components/layout/Footer";
import { Navbar } from "./components/layout/Navbar";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { HomePage } from "./pages/public/HomePage";
import { CategoriesPage } from "./pages/public/CategoriesPage";
import { ServicesPage } from "./pages/public/ServicesPage";
import { ServiceDetailsPage } from "./pages/public/ServiceDetailsPage";
import { ProvidersPage } from "./pages/public/ProvidersPage";
import { ProviderDetailsPage } from "./pages/public/ProviderDetailsPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ProviderDashboardPage } from "./pages/provider/ProviderDashboardPage";
import { ProviderProfilePage } from "./pages/provider/ProviderProfilePage";
import { ProviderServicesPage } from "./pages/provider/ProviderServicesPage";
import { ServiceFormPage } from "./pages/provider/ServiceFormPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminCategoriesPage } from "./pages/admin/AdminCategoriesPage";

const App = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <div className="flex-1">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:id" element={<ServiceDetailsPage />} />
        <Route path="/providers" element={<ProvidersPage />} />
        <Route path="/providers/:id" element={<ProviderDetailsPage />} />
        <Route path="/provider/dashboard" element={<ProtectedRoute roles={["provider"]}><ProviderDashboardPage /></ProtectedRoute>} />
        <Route path="/provider/profile" element={<ProtectedRoute roles={["provider"]}><ProviderProfilePage /></ProtectedRoute>} />
        <Route path="/provider/services" element={<ProtectedRoute roles={["provider"]}><ProviderServicesPage /></ProtectedRoute>} />
        <Route path="/provider/services/new" element={<ProtectedRoute roles={["provider"]}><ServiceFormPage /></ProtectedRoute>} />
        <Route path="/provider/services/:id/edit" element={<ProtectedRoute roles={["provider"]}><ServiceFormPage edit /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={["admin"]}><AdminDashboardPage /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute roles={["admin"]}><AdminCategoriesPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
    <Footer />
  </div>
);

export default App;
