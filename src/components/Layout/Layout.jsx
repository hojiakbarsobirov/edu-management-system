import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Sidebar";

const Layout = () => {
  return (
    <div className="w-full h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="h-full bg-white shadow-lg">
        <Sidebar />
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto p-0">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
