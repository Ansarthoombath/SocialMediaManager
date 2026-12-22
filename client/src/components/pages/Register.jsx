

// import React, { useMemo, useState } from "react";
// import { Link , useNavigate } from "react-router-dom";
// import {
//   FaShareAlt,
//   FaUser,
//   FaEnvelope,
//   FaLock,
//   FaEye,
//   FaEyeSlash,
//   FaCheckCircle,
//   FaArrowRight
// } from "react-icons/fa";

// const Register = () => {
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     password: "",
//     confirmPassword: ""
//   });

//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [loading, setLoading] = useState(false);

//   const passwordStrength = useMemo(() => {
//     const password = formData.password;

//     if (!password) return 0;

//     let score = 0;

//     if (password.length >= 8) score++;
//     if (/[A-Z]/.test(password)) score++;
//     if (/[a-z]/.test(password)) score++;
//     if (/[0-9]/.test(password)) score++;
//     if (/[^A-Za-z0-9]/.test(password)) score++;

//     return score;
//   }, [formData.password]);

//   const strengthLabel = [
//     "",
//     "Very weak",
//     "Weak",
//     "Fair",
//     "Strong",
//     "Very strong"
//   ][passwordStrength];

//   const handleChange = (e) => {
//     const { name, value } = e.target;

//     setFormData((prev) => ({
//       ...prev,
//       [name]: value
//     }));

//     setError("");
//     setSuccess("");
//   };

//  const handleSubmit = async (e) => {
//   e.preventDefault();

//   setError("");
//   setSuccess("");

//   const { name, email, password, confirmPassword } = formData;

//   if (!name.trim() || !email.trim() || !password || !confirmPassword) {
//     setError("Please complete all the required fields.");
//     return;
//   }

//   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
//     setError("Please enter a valid email address.");
//     return;
//   }

//   if (password.length < 8) {
//     setError("Password must contain at least 8 characters.");
//     return;
//   }

//   if (password !== confirmPassword) {
//     setError("Your passwords do not match.");
//     return;
//   }

//   try {
//     setLoading(true);

//     const response = await fetch(
//       "http://localhost:5000/api/auth/signup",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify({
//           email: email.trim(),
//           password
//         })
//       }
//     );

//     const data = await response.json();

//     if (!response.ok) {
//       throw new Error(data.message || "Registration failed.");
//     }

//     setSuccess("Account created successfully!");

//     navigate("/login", {
//       state: {
//         message: "Registration successful. Please sign in."
//       }
//     });

//   } catch (err) {
//     setError(err.message || "Unable to connect to the server.");
//   } finally {
//     setLoading(false);
//   }
// };

//   const inputClass =
//     "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-11 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

//   const labelClass =
//     "mb-2 block text-sm font-semibold text-slate-700";

//   return (
//     <main className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 px-4 py-8 sm:px-6">

//       <section className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl shadow-slate-900/10">

//         {/* Top accent */}
//         <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

//         <div className="px-6 py-8 sm:px-10 sm:py-10">

//           {/* Brand */}
//           <div className="mb-8 flex flex-col items-center text-center">

//             <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-600/20">
//               <FaShareAlt className="text-2xl" />
//             </div>

//             <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
//               PostPilot <span className="text-blue-600">AI</span>
//             </h1>

//             <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
//               Social Media Manager
//             </p>

//           </div>

//           {/* Heading */}
//           <div className="mb-7 text-center">

//             <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
//               Create your account
//             </h2>

//             <p className="mt-2 text-sm leading-6 text-slate-500">
//               Start managing all your social media accounts in one place.
//             </p>

//           </div>

//           {/* Error */}
//           {error && (
//             <div
//               role="alert"
//               className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
//             >
//               {error}
//             </div>
//           )}

//           {/* Success */}
//           {success && (
//             <div
//               role="status"
//               className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
//             >
//               {success}
//             </div>
//           )}

//           {/* Form */}
//           <form onSubmit={handleSubmit} className="space-y-5" noValidate>

//             {/* Full Name */}
//             <div>
//               <label htmlFor="name" className={labelClass}>
//                 Full Name
//               </label>

//               <div className="relative">
//                 <FaUser className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

//                 <input
//                   id="name"
//                   type="text"
//                   name="name"
//                   value={formData.name}
//                   onChange={handleChange}
//                   placeholder="Enter your full name"
//                   autoComplete="name"
//                   required
//                   className={inputClass}
//                 />
//               </div>
//             </div>

//             {/* Email */}
//             <div>
//               <label htmlFor="email" className={labelClass}>
//                 Email Address
//               </label>

//               <div className="relative">
//                 <FaEnvelope className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

//                 <input
//                   id="email"
//                   type="email"
//                   name="email"
//                   value={formData.email}
//                   onChange={handleChange}
//                   placeholder="you@example.com"
//                   autoComplete="email"
//                   required
//                   className={inputClass}
//                 />
//               </div>
//             </div>

//             {/* Password */}
//             <div>
//               <label htmlFor="password" className={labelClass}>
//                 Password
//               </label>

//               <div className="relative">
//                 <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

//                 <input
//                   id="password"
//                   type={showPassword ? "text" : "password"}
//                   name="password"
//                   value={formData.password}
//                   onChange={handleChange}
//                   placeholder="Create a password"
//                   autoComplete="new-password"
//                   required
//                   className={inputClass}
//                 />

//                 <button
//                   type="button"
//                   onClick={() => setShowPassword((prev) => !prev)}
//                   aria-label={showPassword ? "Hide password" : "Show password"}
//                   className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
//                 >
//                   {showPassword ? <FaEyeSlash /> : <FaEye />}
//                 </button>
//               </div>

//               {/* Password strength */}
//               {formData.password && (
//                 <div className="mt-3">
//                   <div className="mb-2 flex items-center justify-between">
//                     <span className="text-xs font-medium text-slate-500">
//                       Password strength
//                     </span>

//                     <span className="text-xs font-semibold text-slate-700">
//                       {strengthLabel}
//                     </span>
//                   </div>

//                   <div className="flex gap-1.5">
//                     {[1, 2, 3, 4, 5].map((level) => (
//                       <div
//                         key={level}
//                         className={`h-1.5 flex-1 rounded-full transition-colors ${
//                           passwordStrength >= level
//                             ? passwordStrength <= 2
//                               ? "bg-red-500"
//                               : passwordStrength === 3
//                               ? "bg-amber-500"
//                               : "bg-green-500"
//                             : "bg-slate-200"
//                         }`}
//                       />
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Confirm Password */}
//             <div>
//               <label htmlFor="confirmPassword" className={labelClass}>
//                 Confirm Password
//               </label>

//               <div className="relative">
//                 <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

//                 <input
//                   id="confirmPassword"
//                   type={showConfirmPassword ? "text" : "password"}
//                   name="confirmPassword"
//                   value={formData.confirmPassword}
//                   onChange={handleChange}
//                   placeholder="Re-enter your password"
//                   autoComplete="new-password"
//                   required
//                   className={inputClass}
//                 />

//                 <button
//                   type="button"
//                   onClick={() =>
//                     setShowConfirmPassword((prev) => !prev)
//                   }
//                   aria-label={
//                     showConfirmPassword
//                       ? "Hide confirm password"
//                       : "Show confirm password"
//                   }
//                   className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
//                 >
//                   {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
//                 </button>
//               </div>

//               {formData.confirmPassword && (
//                 <p
//                   className={`mt-2 text-xs font-medium ${
//                     formData.password === formData.confirmPassword
//                       ? "text-green-600"
//                       : "text-red-500"
//                   }`}
//                 >
//                   {formData.password === formData.confirmPassword
//                     ? "Passwords match"
//                     : "Passwords do not match"}
//                 </p>
//               )}
//             </div>

//             {/* Submit */}
//             <button
//               type="submit"
//               disabled={loading}
//               className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {loading ? "Creating account..." : "Create Account"}

//               {!loading && (
//                 <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
//               )}
//             </button>

//           </form>

//           {/* Login */}
//           <div className="mt-7 border-t border-slate-100 pt-6 text-center">

//             <p className="text-sm text-slate-500">
//               Already have an account?{" "}
//               <Link
//                 to="/login"
//                 className="font-bold text-blue-600 transition hover:text-blue-800"
//               >
//                 Sign in
//               </Link>
//             </p>

//           </div>

//           {/* Footer */}
//           <p className="mt-7 text-center text-xs text-slate-400">
//             © {new Date().getFullYear()} PostPilot AI. All rights reserved.
//           </p>

//         </div>
//       </section>
//     </main>
//   );
// };

// export default Register;



import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaShareAlt,
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight
} from "react-icons/fa";

const Register = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordStrength = useMemo(() => {
    const password = formData.password;

    if (!password) return 0;

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
  }, [formData.password]);

  const strengthLabel = [
    "",
    "Very weak",
    "Weak",
    "Fair",
    "Strong",
    "Very strong"
  ][passwordStrength];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const { name, email, password, confirmPassword } = formData;

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please complete all the required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      // Registration successful: redirect to homepage
      navigate("/", {
        replace: true,
        state: {
          message: "Account created successfully!"
        }
      });

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-11 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 px-4 py-8 sm:px-6">

      <section className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl shadow-slate-900/10">

        {/* Top accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

        <div className="px-6 py-8 sm:px-10 sm:py-10">

          {/* Brand */}
          <div className="mb-8 flex flex-col items-center text-center">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-600/20">
              <FaShareAlt className="text-2xl" />
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              PostPilot <span className="text-blue-600">AI</span>
            </h1>

            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Social Media Manager
            </p>

          </div>

          {/* Heading */}
          <div className="mb-7 text-center">

            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Create your account
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Start managing all your social media accounts in one place.
            </p>

          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* Full Name */}
            <div>
              <label htmlFor="name" className={labelClass}>
                Full Name
              </label>

              <div className="relative">
                <FaUser className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>

              <div className="relative">
                <FaEnvelope className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>

              <div className="relative">
                <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {/* Password strength */}
              {formData.password && (
                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Password strength
                    </span>

                    <span className="text-xs font-semibold text-slate-700">
                      {strengthLabel}
                    </span>
                  </div>

                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          passwordStrength >= level
                            ? passwordStrength <= 2
                              ? "bg-red-500"
                              : passwordStrength === 3
                              ? "bg-amber-500"
                              : "bg-green-500"
                            : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                Confirm Password
              </label>

              <div className="relative">
                <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {formData.confirmPassword && (
                <p
                  className={`mt-2 text-xs font-medium ${
                    formData.password === formData.confirmPassword
                      ? "text-green-600"
                      : "text-red-500"
                  }`}
                >
                  {formData.password === formData.confirmPassword
                    ? "Passwords match"
                    : "Passwords do not match"}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}

              {!loading && (
                <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
              )}
            </button>

          </form>

          {/* Login */}
          <div className="mt-7 border-t border-slate-100 pt-6 text-center">

            <p className="text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-blue-600 transition hover:text-blue-800"
              >
                Sign in
              </Link>
            </p>

          </div>

          {/* Footer */}
          <p className="mt-7 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} PostPilot AI. All rights reserved.
          </p>

        </div>
      </section>
    </main>
  );
};

export default Register;
