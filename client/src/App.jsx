// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Topbar from "./components/common/Topbar";
// import Sidebar from "./components/common/Sidebar";
// import Home from "./components/pages/Home";
// import ConnectionPage from "./components/pages/ConnectionPage";

// import "./App.css";

// function App() {
//   const socialMediaAccounts = ["Facebook", "Twitter", "Instagram"]; 

//   return (
//     <Router>
//       <div className="dashboard">
//         <Topbar />
//         <div className="main-container">
//           <Sidebar socialMediaAccounts={socialMediaAccounts} />
//           <div className="App">
//             <Routes>
//               <Route exact path="/" element={<Home />} />
//               <Route path="/connection" element={<ConnectionPage />} />
//             </Routes>
//           </div>
//           </div>
//         </div>
      
//     </Router>
//   );
// }

// export default App;


// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Register from "./components/pages/Register";
// import Login from "./components/pages/Login";
// import ProtectedRoute from "./components/common/ProtectedRoute";
// import Home from "./components/pages/Home";
// import ConnectionPage from "./components/pages/ConnectionPage";
// import CreatePost from "./components/pages/CreatePost";
// import MainLayout from "./Layouts/MainLayout";

// function App() {
//   return (
//     <Router>
//       <Routes>
//   {/* Authentication pages */}
//   <Route path="/register" element={<Register />} />
//   <Route path="/login" element={<Login />} />

//   {/* Protected application pages */}
//   <Route element={<ProtectedRoute />}>
//     <Route
//       path="/"
//       element={
//         <MainLayout>
//           <Home />
//         </MainLayout>
//       }
//     />

//     <Route
//       path="/connection"
//       element={
//         <MainLayout>
//           <ConnectionPage />
//         </MainLayout>
//       }
//     />
//   </Route>
  
// </Routes>
//     </Router>
//   );
// }

// export default App;



import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Register from "./components/pages/Register";
import Login from "./components/pages/Login";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Home from "./components/pages/Home";
import ConnectionPage from "./components/pages/ConnectionPage";
import CreatePost from "./components/pages/CreatePost";
import PostHistory from "./components/pages/PostHistory";

import MainLayout from "./Layouts/MainLayout";

function App() {
  return (
    <Router>
      <Routes>
        {/* Authentication pages */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* Protected application pages */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
              <MainLayout>
                <Home />
              </MainLayout>
            }
          />

          <Route
            path="/connection"
            element={
              <MainLayout>
                <ConnectionPage />
              </MainLayout>
            }
          />

          {/* Create Post page */}
          <Route
            path="/create-post"
            element={
              <MainLayout>
                <CreatePost />
              </MainLayout>
            }
          />
        </Route>
        <Route
  path="/post-history"
  element={
    <MainLayout>
      <PostHistory />
    </MainLayout>
  }
/>
      </Routes>
    </Router>
  );
}

export default App;
