import { Navigate, Route, Routes } from 'react-router-dom';
import './erp.css';
import { ErpProvider, useErp } from './context/ErpContext.jsx';
import ErpLayout from './components/ErpLayout.jsx';
import { ChangePasswordPage, LoginPage, roleHome } from './pages/AuthPages.jsx';
import SuperAdminDashboard from './pages/SuperAdminDashboard.jsx';
import EmployeesPage from './pages/EmployeesPage.jsx';
import RolesPage from './pages/RolesPage.jsx';
import DataBankPage from './pages/DataBankPage.jsx';
import TokensPage from './pages/TokensPage.jsx';
import { TelecallingDashboard, TelecallingWorkPage } from './pages/TelecallingPages.jsx';
import { MarketingActivitiesPage, MarketingDashboard, MarketingWorkPage } from './pages/MarketingPages.jsx';
import { ClientsPage, FollowupsPage, PreClientsPage, ReferencesPage } from './pages/CrmPages.jsx';
import {
  ActivityLogsPage,
  FieldsPage,
  NotificationsPage,
  ProfilePage,
  ReportsPage,
  SettingsPage,
} from './pages/SystemPages.jsx';
import TrashPage from './pages/TrashPage.jsx';
import RemovedLogPage from './pages/RemovedLogPage.jsx';

function RequireRole({ role, children }) {
  const { loading, user, skippedPasswordChange } = useErp();
  if (loading) {
    return (
      <div className="erp-auth">
        <div style={{ color: '#475569', fontSize: 14, fontWeight: 500 }}>Loading DATA BANK…</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/erp/login" replace />;
  if (user.mustChangePassword && !skippedPasswordChange) return <Navigate to="/erp/change-password" replace />;
  if (role && user.role !== role) return <Navigate to={roleHome(user.role)} replace />;
  return children;
}

function RequireAnyAuth({ children }) {
  const { loading, user } = useErp();
  if (loading) return <div className="erp-auth"><div style={{ color: '#475569' }}>Loading DATA BANK…</div></div>;
  if (!user) return <Navigate to="/erp/login" replace />;
  return children;
}

function ErpIndexRedirect() {
  const { loading, user, skippedPasswordChange } = useErp();
  if (loading) return <div className="erp-auth"><div style={{ color: '#475569' }}>Loading DATA BANK…</div></div>;
  if (!user) return <Navigate to="/erp/login" replace />;
  if (user.mustChangePassword && !skippedPasswordChange) return <Navigate to="/erp/change-password" replace />;
  return <Navigate to={roleHome(user.role)} replace />;
}

function ErpRoutes() {
  return (
    <Routes>
      <Route index element={<ErpIndexRedirect />} />
      <Route path="login" element={<LoginPage />} />
      <Route path="change-password" element={<RequireAnyAuth><ChangePasswordPage /></RequireAnyAuth>} />

      {/* Super Admin Portal */}
      <Route path="super-admin" element={<RequireRole role="SUPER_ADMIN"><ErpLayout /></RequireRole>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="roles" element={<RolesPage />} />
        <Route path="tokens" element={<TokensPage />} />
        <Route path="databank" element={<DataBankPage mode="database" />} />
        <Route path="database" element={<DataBankPage mode="database" />} />
        <Route path="worked-data" element={<DataBankPage mode="worked" />} />
        <Route path="clients" element={<ClientsPage mode="clients" />} />
        <Route path="pre-clients" element={<PreClientsPage />} />
        <Route path="followups" element={<Navigate to="../pre-clients" replace />} />
        <Route path="references" element={<ReferencesPage />} />
        <Route path="fields" element={<FieldsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="activity-logs" element={<ActivityLogsPage />} />
        <Route path="trash" element={<TrashPage />} />
        <Route path="removed-log" element={<RemovedLogPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Telecalling Employee Portal */}
      <Route path="telecalling" element={<RequireRole role="TELECALLING"><ErpLayout /></RequireRole>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TelecallingDashboard />} />
        <Route path="tokens" element={<TokensPage />} />
        <Route path="work" element={<TelecallingWorkPage />} />
        <Route path="clients" element={<ClientsPage mode="clients" />} />
        <Route path="pre-clients" element={<PreClientsPage />} />
        <Route path="followups" element={<Navigate to="../pre-clients" replace />} />
        <Route path="references" element={<ReferencesPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Marketing Employee Portal */}
      <Route path="marketing" element={<RequireRole role="MARKETING"><ErpLayout /></RequireRole>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<MarketingDashboard />} />
        <Route path="tokens" element={<TokensPage />} />
        <Route path="work" element={<MarketingWorkPage />} />
        <Route path="activities" element={<MarketingActivitiesPage />} />
        <Route path="clients" element={<ClientsPage mode="clients" />} />
        <Route path="pre-clients" element={<PreClientsPage />} />
        <Route path="followups" element={<Navigate to="../pre-clients" replace />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<ErpIndexRedirect />} />
    </Routes>
  );
}

export default function ErpApp() {
  return (
    <ErpProvider>
      <ErpRoutes />
    </ErpProvider>
  );
}
