// import React from "react";
// import Features from "../common/Features";
// import "./Home.css"
// import { useNavigate } from "react-router-dom";
// import { useState } from "react";
// import ConnectModal from "../common/ConnectModal";
// import { FaLink , FaClipboardList, FaPlusCircle } from "react-icons/fa";


// const Home = () => {
//   const navigate = useNavigate(); // Add this hook

//   const handleConnect = () => {
//     console.log("Connect button clicked");
//     navigate('/connection'); // This will redirect to the /connect route
//   };

//   return (
//     <div className="home-container">
//       {/* Connect a Channel */}
//       <Features
//         icon={<FaLink size={50} color="#3b82f6" />}
//         title="Connect"
//         description="Connect a channel to start scheduling posts"
//         buttonText="+ Connect a Channel"
//         onClick={handleConnect} // Use the new handler
//       />

//       {/* Calendar Scheduling */}
//       <Features
//         icon={<FaClipboardList size={50} color="#34d399" />}
//         title="Calendar Scheduling"
//         description="Plan your posts in advance with our scheduling tool"
//         buttonText="Open Calendar"
//       />

//       {/* Create a New Post */}
//       <Features
//         icon={<FaPlusCircle size={50} color="#CAA928" />}
//         title="Create a New Post"
//         description="Craft and publish content easily"
//         buttonText="New Post"
//       />
//     </div>
//   );
// };

// export default Home;




import React from "react";
import { useNavigate } from "react-router-dom";
import Features from "../common/Features";

import {
  FaLink,
  FaClipboardList,
  FaPlusCircle,
  FaArrowRight,
  FaRocket
} from "react-icons/fa";

const Home = () => {
  const navigate = useNavigate();

  const handleConnect = () => {
    navigate("/connection");
  };

  return (
    <div className="w-full space-y-8">

      {/* Welcome Banner */}
      <section className="relative flex min-h-[260px] items-center justify-between overflow-hidden rounded-3xl bg-gradient-to-r from-blue-100 via-indigo-100 to-purple-100 px-8 py-10 shadow-sm md:px-12">

        <div className="relative z-10 max-w-2xl">

          <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-blue-700">
            <FaRocket />
            Welcome to PostPilot AI
          </span>

          <h1 className="text-3xl font-extrabold leading-tight text-slate-900 md:text-4xl">
            Automate. Schedule.{" "}
            <span className="text-blue-600">Grow.</span>
          </h1>

          <p className="mt-4 text-base text-slate-600 md:text-lg">
            Manage your social media effortlessly with PostPilot AI.
          </p>

          <button
            onClick={handleConnect}
            className="mt-6 inline-flex items-center gap-3 rounded-full bg-blue-600 px-7 py-3 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-blue-700"
          >
            Get Started
            <FaArrowRight />
          </button>

        </div>

        <div className="hidden h-40 w-40 rotate-6 items-center justify-center rounded-3xl bg-white/60 text-7xl text-blue-600 shadow-sm lg:flex">
          <FaClipboardList />
        </div>

      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

        <div className="group rounded-2xl border border-blue-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
          <Features
            icon={<FaLink size={38} color="#3b82f6" />}
            title="Connect"
            description="Connect a channel to start scheduling posts."
            buttonText="+ Connect a Channel"
            onClick={handleConnect}
          />
        </div>

        <div className="group rounded-2xl border border-emerald-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
          <Features
            icon={<FaClipboardList size={38} color="#10b981" />}
            title="Calendar Scheduling"
            description="Plan your posts in advance with our scheduling tool."
            buttonText="Open Calendar"
            onClick={() => navigate("/calendar")}
          />
        </div>

        <div className="group rounded-2xl border border-amber-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
          <Features
            icon={<FaPlusCircle size={38} color="#f59e0b" />}
            title="Create a New Post"
            description="Craft and publish content easily."
            buttonText="New Post"
            onClick={() => navigate("/publish")}
          />
        </div>

      </section>

    </div>
  );
};

export default Home;
