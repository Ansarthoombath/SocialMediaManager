



import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FaShareAlt,
  FaUserCircle,
  FaBars,
  FaChevronDown,
  FaSignOutAlt,
} from "react-icons/fa";

const Topbar = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const [showAccount, setShowAccount] = useState(false);

  // const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  // const userName = user.name || "My Account";

  const storedUser = sessionStorage.getItem("user");

let user = {};

try {
  user = storedUser ? JSON.parse(storedUser) : {};
} catch (error) {
  console.error("Unable to read user details:", error);
}

const userName = user.name || "My Account";

  const navLinks = [
    { name: "Publish", path: "/publish" },
    { name: "Analyse", path: "/analyse" },
    { name: "About Us", path: "/about-us" },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    setShowAccount(false);
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-[100] flex h-[75px] w-full items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6">

      {/* Logo and Brand */}
      <Link to="/" className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
          <FaShareAlt className="text-xl" />
        </div>

        <div>
          <h1 className="text-sm font-bold text-slate-600" style={{ fontSize: "25px" }}>
            PostPilot <span className="text-blue-500">AI</span>
          </h1>
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Social Media Manager
          </p>
        </div>
      </Link>

      {/* Navigation Links */}
      <nav className="hidden items-center gap-3 md:flex">
        {navLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`
            }
          >
            {link.name}
          </NavLink>
        ))}
      </nav>

      {/* Right Side */}
      <div className="flex items-center gap-3">

        {/* Account Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAccount(!showAccount)}
            className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 shadow-sm transition-all duration-200 hover:border-blue-400 hover:bg-blue-100"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600">
              <FaUserCircle className="text-xl text-white" />
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-[130px] truncate text-xs font-bold text-slate-800">
                {userName}
              </p>
              <p className="text-[10px] font-medium text-blue-500">
                My Account
              </p>
            </div>

            <FaChevronDown className="hidden text-xs text-blue-500 sm:block" />
          </button>

          {showAccount && (
            <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
              <div className="border-b border-slate-100 px-4 py-2">
                <p className="text-sm font-semibold text-slate-800">
                  {userName}
                </p>
                <p className="text-xs text-slate-500">
                  {user.email || ""}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile Sidebar Button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="rounded-lg border border-slate-200 p-2 text-slate-700 md:hidden"
        >
          <FaBars className="text-lg" />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
