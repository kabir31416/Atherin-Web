import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import Index from "./pages/Index";

// Home is eager (LCP); inner pages are code-split.
const Services = lazy(() => import("./pages/Services"));
const Portfolio = lazy(() => import("./pages/Portfolio"));
const Pricing = lazy(() => import("./pages/Pricing"));
const About = lazy(() => import("./pages/About"));
const Team = lazy(() => import("./pages/Team"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
// Atherin Developer Lab
const ToolsLayout = lazy(() => import("./lab/components/ToolsLayout"));
const Tools = lazy(() => import("./pages/Tools"));
const ToolPage = lazy(() => import("./pages/ToolPage"));
// Atherin Panel (login-protected management system; its own shell, outside the site layout)
const PanelApp = lazy(() => import("./panel/PanelApp"));

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route
        path="/panel/*"
        element={
          <Suspense fallback={<div className="min-h-screen bg-night-900" />}>
            <PanelApp />
          </Suspense>
        }
      />
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Index />} />
        <Route path="/services" element={<Services />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/about" element={<About />} />
        <Route path="/team" element={<Team />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/tools" element={<ToolsLayout />}>
          <Route index element={<Tools />} />
          <Route path=":slug" element={<ToolPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default App;
