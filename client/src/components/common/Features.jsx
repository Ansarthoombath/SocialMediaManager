// import React from "react";
// import "./Features.css";

// const Features = ({ icon, title, description, buttonText, onClick }) => {  // Add onClick to props
//   return (
//     <div className="feature-box">
//       <div className="icon">{icon}</div>
//       <h3>{title}</h3>
//       <p>{description}</p>
//       <button onClick={onClick}>{buttonText}</button>
//     </div>
//   );
// };

// export default Features;


import React from "react";

const Features = ({
  icon,
  title,
  description,
  buttonText,
  onClick
}) => {
  return (
    <div className="flex h-full flex-col items-start">

      {/* Icon */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
        {icon}
      </div>

      {/* Title */}
      <h3 className="mb-3 text-xl font-bold text-slate-800">
        {title}
      </h3>

      {/* Description */}
      <p className="mb-8 flex-1 text-sm leading-7 text-slate-500">
        {description}
      </p>

      {/* Button */}
      <button
        onClick={onClick}
        disabled={!onClick}
        className="mt-auto w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:bg-slate-400 disabled:text-white"
      >
        {buttonText}
      </button>

    </div>
  );
};

export default Features;
