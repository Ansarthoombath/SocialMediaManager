




import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaLinkedin,
  FaYoutube,
  FaHome,
  FaTimes,
  FaCheckCircle,
  FaCircle,
  FaPen,
  FaHistory,
  FaChevronRight,
  FaLayerGroup,
} from "react-icons/fa";

const API_URL = "http://localhost:5000/api";

const Sidebar = ({ isOpen, onClose }) => {
  const [userName, setUserName] = useState("");
  const [accounts, setAccounts] = useState({
    facebook: null,
    instagram: null,
    twitter: null,
    linkedin: null,
    youtube: null,
  });
  const [connecting, setConnecting] = useState(null);

  // Fetch user and connected accounts
  useEffect(() => {
    const fetchSidebarData = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      try {
        const userResponse = await fetch(`${API_URL}/auth/me`, {
          headers,
        });

        if (userResponse.ok) {
          const userData = await userResponse.json();
          setUserName(
            userData.name || userData.user?.name || "User"
          );
        }

        const pagesResponse = await fetch(
          `${API_URL}/facebook/pages`,
          { headers }
        );

        if (pagesResponse.ok) {
          const pagesData = await pagesResponse.json();

          setAccounts((previous) => ({
            ...previous,
            facebook:
              pagesData.success && pagesData.pages?.length
                ? pagesData.pages
                : null,
          }));
        }
      } catch (error) {
        console.error("Sidebar data error:", error);
      }
    };

    fetchSidebarData();
  }, []);

  // Connect social account
  const connectAccount = async (platform) => {
    try {
      const token = sessionStorage.getItem("token");

      if (!token) {
        alert("Please log in again.");
        return;
      }

      if (!["facebook", "instagram"].includes(platform)) {
        alert(`${platform} connection is not available yet.`);
        return;
      }

      setConnecting(platform);

      const response = await fetch(
        `${API_URL}/facebook/connect`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ platform }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to connect account"
        );
      }

      if (!data.authUrl) {
        throw new Error("Authorization URL was not received.");
      }

      window.location.href = data.authUrl;
    } catch (error) {
      console.error("Connection error:", error);
      alert(error.message);
      setConnecting(null);
    }
  };

  const navigation = [
    {
      name: "Dashboard",
      path: "/",
      icon: FaHome,
      end: true,
    },
    {
      name: "Create Post",
      path: "/create-post",
      icon: FaPen,
    },
    {
      name: "Post History",
      path: "/post-history",
      icon: FaHistory,
    },
  ];

  const socialChannels = [
    {
      name: "Facebook",
      key: "facebook",
      icon: FaFacebook,
      color: "text-blue-400",
    },
    {
      name: "Instagram",
      key: "instagram",
      icon: FaInstagram,
      color: "text-pink-400",
    },
    {
      name: "Twitter",
      key: "twitter",
      icon: FaTwitter,
      color: "text-sky-400",
    },
    {
      name: "LinkedIn",
      key: "linkedin",
      icon: FaLinkedin,
      color: "text-blue-300",
    },
    {
      name: "YouTube",
      key: "youtube",
      icon: FaYoutube,
      color: "text-red-400",
    },
  ];

  const navClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-all duration-200 ${
      isActive
        ? "bg-blue-600/20 text-white"
        : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
    }`;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 top-[75px] z-40 bg-black/50 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-[75px] z-50 flex h-[calc(100dvh-75px)] w-[260px] flex-col border-r border-white/[0.08] bg-[#111c35] text-white shadow-xl transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0`}
      >
        {/* Workspace Header */}
        <div className="border-b border-white/[0.08] px-5 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
                <FaLayerGroup className="text-lg text-white" />
              </div>

              <div>
                <h2 className="text-sm font-bold tracking-wide text-white">
                  Workspace
                </h2>
                <p className="mt-1 text-[11px] text-slate-400">
                  Social Media Manager
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white md:hidden"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">

          {/* Main Navigation */}
          <div className="mb-8">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Main Menu
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={onClose}
                    className={navClass}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-blue-400" />
                        )}

                        <Icon
                          className={`text-[15px] ${
                            isActive
                              ? "text-blue-400"
                              : "text-slate-400 group-hover:text-white"
                          }`}
                        />

                        <span className="flex-1">
                          {item.name}
                        </span>

                        {isActive && (
                          <FaChevronRight className="text-[10px] text-blue-400" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Social Accounts */}
          <div>
            <div className="mb-3 flex items-center justify-between px-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                Social Accounts
              </p>

              <span className="rounded-md bg-white/[0.06] px-2 py-1 text-[10px] font-semibold text-slate-400">
                5
              </span>
            </div>

            <div className="space-y-1">
              {socialChannels.map((channel) => {
                const Icon = channel.icon;
                const connected = accounts[channel.key];
                const isConnecting = connecting === channel.key;

                return (
                  <button
                    key={channel.key}
                    type="button"
                    disabled={Boolean(connected) || connecting !== null}
                    onClick={() => {
                      if (!connected) {
                        connectAccount(channel.key);
                      }
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left transition duration-200 ${
                      connected
                        ? "bg-emerald-500/[0.07]"
                        : "hover:bg-white/[0.06]"
                    } ${
                      connecting !== null && !isConnecting
                        ? "opacity-40"
                        : ""
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className={`text-[17px] ${channel.color}`} />

                      <span className="text-[13px] font-medium text-slate-300">
                        {channel.name}
                      </span>
                    </span>

                    {isConnecting ? (
                      <span className="text-[10px] text-blue-300">
                        Connecting...
                      </span>
                    ) : connected ? (
                      <FaCheckCircle className="text-[13px] text-emerald-400" />
                    ) : (
                      <FaCircle className="text-[6px] text-slate-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Connection Information */}
          <div className="mt-8 rounded-xl border border-blue-400/10 bg-blue-500/[0.06] p-4">
            <p className="text-xs font-semibold text-blue-200">
              Manage your accounts
            </p>
            <p className="mt-2 text-[11px] leading-5 text-slate-400">
              Connect your social platforms to manage your content from one place.
            </p>
          </div>
        </div>

        {/* User Profile */}
        <div className="border-t border-white/[0.08] p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] p-3 transition hover:bg-white/[0.08]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white shadow-lg">
              {userName
                ? userName.charAt(0).toUpperCase()
                : "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Logged in as
              </p>

              <p className="mt-1 truncate text-[13px] font-semibold text-white">
                {userName || "User"}
              </p>
            </div>

            <FaCircle className="text-[7px] text-emerald-400" />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;





//   const fetchUserAccounts = () => {
//   fetch("http://localhost:5000/auth/auth/check-login-status", {
//     method: "GET",
//     credentials: "include",
//   })
//     .then(async (response) => {
//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Unable to fetch accounts");
//       }

//       if (data.success) {
//         setUserName(data.user.name || "User");

//         setAccounts({
//           facebook: data.user.facebook || null,
//           instagram: data.user.instagram || null,
//           twitter: null,
//           linkedin: null,
//           youtube: null,
//         });
//       }
//     })
//     .catch((error) => {
//       console.error("Error fetching user accounts:", error.message);
//     });
// };