import { lazy, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ApiError } from "./api";
import { PanelLayout } from "./components/PanelLayout";
import Login from "./pages/Login";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const DocumentList = lazy(() => import("./pages/DocumentList"));
const DocumentEditor = lazy(() => import("./pages/DocumentEditor"));
const DocumentView = lazy(() => import("./pages/DocumentView"));
const Clients = lazy(() => import("./pages/Clients"));
const ClientDetail = lazy(() => import("./pages/ClientDetail"));
const SettingsPage = lazy(() => import("./pages/Settings"));
const Users = lazy(() => import("./pages/Users"));
const Activity = lazy(() => import("./pages/Activity"));
const Account = lazy(() => import("./pages/Account"));

/** Atherin Panel — login-protected quotations, invoices, clients and payments. */
const PanelApp = () => {
  const [qc] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: (n, e) => !(e instanceof ApiError && e.status > 0 && e.status < 500) && n < 1,
          },
        },
      }),
  );
  useEffect(() => {
    const prev = document.documentElement.style.colorScheme;
    document.documentElement.style.colorScheme = "dark";
    return () => {
      document.documentElement.style.colorScheme = prev;
    };
  }, []);
  return (
    <QueryClientProvider client={qc}>
      <Toaster theme="dark" position="bottom-right" closeButton toastOptions={{ className: "font-sans" }} />
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<PanelLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="quotations" element={<DocumentList type="quotation" />} />
          <Route path="quotations/new" element={<DocumentEditor type="quotation" />} />
          <Route path="quotations/:id" element={<DocumentView type="quotation" />} />
          <Route path="quotations/:id/edit" element={<DocumentEditor type="quotation" />} />
          <Route path="invoices" element={<DocumentList type="invoice" />} />
          <Route path="invoices/new" element={<DocumentEditor type="invoice" />} />
          <Route path="invoices/:id" element={<DocumentView type="invoice" />} />
          <Route path="invoices/:id/edit" element={<DocumentEditor type="invoice" />} />
          <Route path="clients" element={<Clients />} />
          <Route path="clients/:id" element={<ClientDetail />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="users" element={<Users />} />
          <Route path="activity" element={<Activity />} />
          <Route path="account" element={<Account />} />
          <Route path="*" element={<Navigate to="/panel" replace />} />
        </Route>
      </Routes>
    </QueryClientProvider>
  );
};

export default PanelApp;
