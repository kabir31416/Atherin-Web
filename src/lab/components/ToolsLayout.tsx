import { Outlet } from "react-router-dom";
import "../lab.css";

/** Shared shell for /tools and /tools/:slug — technical grid backdrop + container. */
const ToolsLayout = () => (
  <div className="relative isolate overflow-hidden">
    <div aria-hidden="true" className="lab-backdrop pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px]" />
    <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,116,61,0.10),transparent)]" />
    <Outlet />
  </div>
);

export default ToolsLayout;
