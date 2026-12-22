


import React, { useState } from "react";
import Sidebar from "../components/common/Sidebar";
import Topbar from "../components/common/Topbar";

const MainLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Full Width Navbar */}
      <Topbar
        onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Sidebar + Page Content */}
      <div className="flex min-h-[calc(100vh-75px)]">

        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 md:ml-[260px]">
          {children}
        </main>

      </div>
    </div>
  );
};

export default MainLayout;



