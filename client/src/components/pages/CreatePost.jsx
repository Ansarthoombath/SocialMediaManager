
// import React, { useEffect, useState } from "react";
// import {
//   FaFacebook,
//   FaImage,
//   FaPaperPlane,
//   FaSpinner,
//   FaCheckCircle,
//   FaExclamationCircle,
// } from "react-icons/fa";

// const API_URL = "http://localhost:5000/api/facebook";

// function CreatePost() {
//   const [pages, setPages] = useState([]);
//   const [selectedPage, setSelectedPage] = useState("");
//   const [message, setMessage] = useState("");

//   const [loadingPages, setLoadingPages] = useState(true);
//   const [publishing, setPublishing] = useState(false);

//   const [success, setSuccess] = useState("");
//   const [error, setError] = useState("");

//   // Fetch connected Facebook Pages
//   useEffect(() => {
//     const fetchPages = async () => {
//       try {
//         const token = sessionStorage.getItem("token");

//         const response = await fetch(`${API_URL}/pages`, {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         });

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(data.message || "Unable to load Facebook Pages");
//         }

//         const connectedPages = data.pages || [];

//         setPages(connectedPages);

//         if (connectedPages.length > 0) {
//           setSelectedPage(connectedPages[0].pageId);
//         }
//       } catch (err) {
//         setError(err.message);
//       } finally {
//         setLoadingPages(false);
//       }
//     };

//     fetchPages();
//   }, []);

//   // Publish Facebook Post
//   const handlePublish = async () => {
//     setSuccess("");
//     setError("");

//     if (!selectedPage) {
//       setError("Please select a Facebook Page.");
//       return;
//     }

//     if (!message.trim()) {
//       setError("Please enter your post message.");
//       return;
//     }

//     try {
//       setPublishing(true);

//       const token = sessionStorage.getItem("token");

//       const response = await fetch(
//         `${API_URL}/pages/${selectedPage}/posts`,
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//           body: JSON.stringify({ message }),
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Post publishing failed.");
//       }

//       setSuccess("Your Facebook post was published successfully!");
//       setMessage("");

//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setPublishing(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-5 md:p-8">
//       <div className="mx-auto max-w-4xl">

//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-800">
//             Create Post
//           </h1>
//           <p className="mt-2 text-gray-500">
//             Create and publish content to your connected Facebook Pages.
//           </p>
//         </div>

//         <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

//           {/* Header */}
//           <div className="mb-6 flex items-center gap-3">
//             <div className="rounded-xl bg-blue-100 p-3">
//               <FaFacebook className="text-2xl text-blue-600" />
//             </div>

//             <div>
//               <h2 className="font-semibold text-gray-800">
//                 Facebook Post
//               </h2>
//               <p className="text-sm text-gray-500">
//                 Publish to your Facebook Page
//               </p>
//             </div>
//           </div>

//           {/* Notifications */}
//           {success && (
//             <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-green-700">
//               <FaCheckCircle />
//               {success}
//             </div>
//           )}

//           {error && (
//             <div className="mb-5 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
//               <FaExclamationCircle />
//               {error}
//             </div>
//           )}

//           {/* Page selection */}
//           <div className="mb-6">
//             <label className="mb-2 block font-medium text-gray-700">
//               Select Facebook Page
//             </label>

//             {loadingPages ? (
//               <p className="text-gray-500">Loading Pages...</p>
//             ) : pages.length === 0 ? (
//               <div className="rounded-lg border border-dashed p-4 text-gray-500">
//                 No Facebook Pages connected.
//               </div>
//             ) : (
//               <select
//                 value={selectedPage}
//                 onChange={(e) => setSelectedPage(e.target.value)}
//                 className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-blue-500"
//               >
//                 {pages.map((page) => (
//                   <option key={page._id} value={page.pageId}>
//                     {page.pageName}
//                   </option>
//                 ))}
//               </select>
//             )}
//           </div>

//           {/* Post editor */}
//           <div className="mb-5">
//             <label className="mb-2 block font-medium text-gray-700">
//               Post Content
//             </label>

//             <textarea
//               rows="8"
//               value={message}
//               onChange={(e) => setMessage(e.target.value)}
//               placeholder="What's on your mind? Write your Facebook post here..."
//               className="w-full resize-y rounded-xl border border-gray-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//             />

//             <div className="mt-2 flex justify-between text-sm text-gray-400">
//               <span>Write something engaging for your audience.</span>
//               <span>{message.length} characters</span>
//             </div>
//           </div>

//           {/* Image placeholder */}
//           <div className="mb-6 rounded-xl border border-dashed border-gray-300 p-5">
//             <div className="flex items-center gap-3 text-gray-500">
//               <FaImage className="text-xl" />
//               <div>
//                 <p className="font-medium">Media upload</p>
//                 <p className="text-xs">
//                   Image publishing will be added in the next stage.
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Publish */}
//           <div className="flex justify-end">
//             <button
//               onClick={handlePublish}
//               disabled={
//                 publishing ||
//                 loadingPages ||
//                 pages.length === 0 ||
//                 !selectedPage ||
//                 !message.trim()
//               }
//               className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
//             >
//               {publishing ? (
//                 <>
//                   <FaSpinner className="animate-spin" />
//                   Publishing...
//                 </>
//               ) : (
//                 <>
//                   <FaPaperPlane />
//                   Publish to Facebook
//                 </>
//               )}
//             </button>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// }

// export default CreatePost;



// import React, { useEffect, useState } from "react";
// import {
//   FaFacebook,
//   FaImage,
//   FaPaperPlane,
//   FaSpinner,
//   FaCheckCircle,
//   FaExclamationCircle,
//   FaTimes,
//   FaVideo,
// } from "react-icons/fa";

// const API_URL = "http://localhost:5000/api/facebook";

// function CreatePost() {
//   const [pages, setPages] = useState([]);
//   const [selectedPage, setSelectedPage] = useState("");
//   const [message, setMessage] = useState("");
//   const [media, setMedia] = useState([]);

//   const [loadingPages, setLoadingPages] = useState(true);
//   const [publishing, setPublishing] = useState(false);
//   const [success, setSuccess] = useState("");
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchPages = async () => {
//       try {
//         const token = sessionStorage.getItem("token");

//         const response = await fetch(`${API_URL}/pages`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(data.message || "Unable to load Facebook Pages");
//         }

//         setPages(data.pages || []);

//         if (data.pages?.length > 0) {
//           setSelectedPage(data.pages[0].pageId);
//         }
//       } catch (err) {
//         setError(err.message);
//       } finally {
//         setLoadingPages(false);
//       }
//     };

//     fetchPages();
//   }, []);

//   // Clean up preview URLs
//   useEffect(() => {
//     return () => {
//       media.forEach((file) => URL.revokeObjectURL(file.preview));
//     };
//   }, [media]);

//   const handleMediaChange = (e) => {
//     setError("");
//     setSuccess("");

//     const selectedFiles = Array.from(e.target.files || []);
//     e.target.value = "";

//     if (!selectedFiles.length) return;

//     const allFiles = [...media.map((item) => item.file), ...selectedFiles];

//     if (allFiles.length > 10) {
//       setError("You can select a maximum of 10 images.");
//       return;
//     }

//     const videos = allFiles.filter((file) =>
//       file.type.startsWith("video/")
//     );

//     const images = allFiles.filter((file) =>
//       file.type.startsWith("image/")
//     );

//     if (
//       videos.length > 1 ||
//       (videos.length > 0 && images.length > 0)
//     ) {
//       setError("Select either one video or up to 10 images, not both.");
//       return;
//     }

//     const allowedTypes = [
//       "image/jpeg",
//       "image/png",
//       "image/webp",
//       "image/gif",
//       "video/mp4",
//       "video/quicktime",
//     ];

//     for (const file of selectedFiles) {
//       if (!allowedTypes.includes(file.type)) {
//         setError("Unsupported file type. Use JPG, PNG, WEBP, GIF, MP4 or MOV.");
//         return;
//       }

//       if (file.size > 100 * 1024 * 1024) {
//         setError(`${file.name} exceeds the 100 MB file limit.`);
//         return;
//       }
//     }

//     const newMedia = selectedFiles.map((file) => ({
//       file,
//       preview: URL.createObjectURL(file),
//       type: file.type.startsWith("video/") ? "video" : "image",
//     }));

//     setMedia((prev) => [...prev, ...newMedia]);
//   };

//   const removeMedia = (index) => {
//     setMedia((prev) => {
//       const updated = [...prev];
//       URL.revokeObjectURL(updated[index].preview);
//       updated.splice(index, 1);
//       return updated;
//     });
//   };

//   const handlePublish = async () => {
//     setSuccess("");
//     setError("");

//     if (!selectedPage) {
//       setError("Please select a Facebook Page.");
//       return;
//     }

//     if (!message.trim() && media.length === 0) {
//       setError("Enter a caption or select media.");
//       return;
//     }

//     try {
//       setPublishing(true);

//       const token = sessionStorage.getItem("token");
//       const formData = new FormData();

//       formData.append("message", message);

//       media.forEach((item) => {
//         formData.append("media", item.file);
//       });

//       const response = await fetch(
//         `${API_URL}/pages/${selectedPage}/posts`,
//         {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//           body: formData,
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Post publishing failed.");
//       }

//       setSuccess(data.message || "Post published successfully!");
//       setMessage("");
//       setMedia([]);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setPublishing(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-5 md:p-8">
//       <div className="mx-auto max-w-4xl">

//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-800">
//             Create Post
//           </h1>
//           <p className="mt-2 text-gray-500">
//             Create and publish content to your Facebook Pages.
//           </p>
//         </div>

//         <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

//           <div className="mb-6 flex items-center gap-3">
//             <div className="rounded-xl bg-blue-100 p-3">
//               <FaFacebook className="text-2xl text-blue-600" />
//             </div>

//             <div>
//               <h2 className="font-semibold text-gray-800">
//                 Facebook Post
//               </h2>
//               <p className="text-sm text-gray-500">
//                 Publish text, images or videos.
//               </p>
//             </div>
//           </div>

//           {success && (
//             <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-green-700">
//               <FaCheckCircle />
//               {success}
//             </div>
//           )}

//           {error && (
//             <div className="mb-5 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
//               <FaExclamationCircle />
//               <span>{error}</span>
//             </div>
//           )}

//           <div className="mb-6">
//             <label className="mb-2 block font-medium text-gray-700">
//               Select Facebook Page
//             </label>

//             {loadingPages ? (
//               <p className="text-gray-500">Loading Pages...</p>
//             ) : pages.length === 0 ? (
//               <div className="rounded-lg border border-dashed p-4 text-gray-500">
//                 No Facebook Pages connected.
//               </div>
//             ) : (
//               <select
//                 value={selectedPage}
//                 onChange={(e) => setSelectedPage(e.target.value)}
//                 className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-blue-500"
//               >
//                 {pages.map((page) => (
//                   <option key={page._id} value={page.pageId}>
//                     {page.pageName}
//                   </option>
//                 ))}
//               </select>
//             )}
//           </div>

//           <div className="mb-6">
//             <label className="mb-2 block font-medium text-gray-700">
//               Post Content
//             </label>

//             <textarea
//               rows="7"
//               value={message}
//               onChange={(e) => setMessage(e.target.value)}
//               placeholder="What's on your mind? Write your post here..."
//               className="w-full resize-y rounded-xl border border-gray-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//             />

//             <div className="mt-2 flex justify-between text-sm text-gray-400">
//               <span>Write something engaging.</span>
//               <span>{message.length} characters</span>
//             </div>
//           </div>

//           {/* Media upload */}
//           <div className="mb-6">
//             <label className="mb-3 block font-medium text-gray-700">
//               Add Photos or Video
//             </label>

//             <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 transition hover:border-blue-400 hover:bg-blue-50">
//               <div className="mb-3 flex gap-3 text-3xl text-blue-600">
//                 <FaImage />
//                 <FaVideo />
//               </div>

//               <p className="font-semibold text-gray-700">
//                 Click to upload media
//               </p>

//               <p className="mt-1 text-sm text-gray-500">
//                 Up to 10 images or one video · Maximum 100 MB per file
//               </p>

//               <input
//                 type="file"
//                 accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime"
//                 multiple
//                 onChange={handleMediaChange}
//                 disabled={publishing}
//                 className="hidden"
//               />
//             </label>

//             {media.length > 0 && (
//               <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
//                 {media.map((item, index) => (
//                   <div
//                     key={`${item.file.name}-${index}`}
//                     className="relative overflow-hidden rounded-xl border bg-gray-100"
//                   >
//                     {item.type === "image" ? (
//                       <img
//                         src={item.preview}
//                         alt={item.file.name}
//                         className="h-36 w-full object-cover"
//                       />
//                     ) : (
//                       <video
//                         src={item.preview}
//                         className="h-36 w-full object-cover"
//                         controls
//                       />
//                     )}

//                     <button
//                       type="button"
//                       onClick={() => removeMedia(index)}
//                       disabled={publishing}
//                       className="absolute right-2 top-2 rounded-full bg-red-600 p-2 text-white hover:bg-red-700 disabled:opacity-50"
//                       title="Remove media"
//                     >
//                       <FaTimes />
//                     </button>

//                     <p className="truncate p-2 text-xs text-gray-600">
//                       {item.file.name}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>

//           <div className="flex justify-between border-t pt-5">
//             <p className="self-center text-sm text-gray-500">
//               {media.length > 0
//                 ? `${media.length} media file(s) selected`
//                 : "Text-only post or add media"}
//             </p>

//             <button
//               onClick={handlePublish}
//               disabled={
//                 publishing ||
//                 loadingPages ||
//                 pages.length === 0 ||
//                 !selectedPage ||
//                 (!message.trim() && media.length === 0)
//               }
//               className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
//             >
//               {publishing ? (
//                 <>
//                   <FaSpinner className="animate-spin" />
//                   Publishing...
//                 </>
//               ) : (
//                 <>
//                   <FaPaperPlane />
//                   Publish to Facebook
//                 </>
//               )}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default CreatePost;



import React, { useEffect, useState } from "react";
import {
  FaFacebook,
  FaImage,
  FaPaperPlane,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
  FaTimes,
  FaVideo,
  FaClock,
} from "react-icons/fa";

const API_URL = "http://localhost:5000/api/facebook";

const getLocalDateTime = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

function CreatePost() {
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState("");
  const [message, setMessage] = useState("");
  const [media, setMedia] = useState([]);
  const [scheduledTime, setScheduledTime] = useState("");

  const [loadingPages, setLoadingPages] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(`${API_URL}/pages`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load Facebook Pages");
        }

        setPages(data.pages || []);

        if (data.pages?.length > 0) {
          setSelectedPage(data.pages[0].pageId);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingPages(false);
      }
    };

    fetchPages();
  }, []);

  useEffect(() => {
    return () => {
      media.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, [media]);

  const handleMediaChange = (e) => {
    setError("");
    setSuccess("");

    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";

    if (!selectedFiles.length) return;

    const allFiles = [...media.map((item) => item.file), ...selectedFiles];

    if (allFiles.length > 10) {
      setError("You can select a maximum of 10 images.");
      return;
    }

    const videos = allFiles.filter((file) =>
      file.type.startsWith("video/")
    );

    const images = allFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    if (videos.length > 1 || (videos.length > 0 && images.length > 0)) {
      setError("Select either one video or up to 10 images, not both.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "video/mp4",
      "video/quicktime",
    ];

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        setError("Unsupported file type. Use JPG, PNG, WEBP, GIF, MP4 or MOV.");
        return;
      }

      if (file.size > 100 * 1024 * 1024) {
        setError(`${file.name} exceeds the 100 MB file limit.`);
        return;
      }
    }

    const newMedia = selectedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith("video/") ? "video" : "image",
    }));

    setMedia((prev) => [...prev, ...newMedia]);
  };

  const removeMedia = (index) => {
    setMedia((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const validatePost = () => {
    if (!selectedPage) {
      setError("Please select a Facebook Page.");
      return false;
    }

    if (!message.trim() && media.length === 0) {
      setError("Enter a caption or select media.");
      return false;
    }

    return true;
  };

  const createFormData = () => {
    const formData = new FormData();

    formData.append("message", message);

    media.forEach((item) => {
      formData.append("media", item.file);
    });

    return formData;
  };

  // Publish immediately
  const handlePublish = async () => {
    setSuccess("");
    setError("");

    if (!validatePost()) return;

    try {
      setPublishing(true);

      const token = sessionStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/pages/${selectedPage}/posts`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: createFormData(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Post publishing failed.");
      }

      setSuccess(data.message || "Post published successfully!");
      setMessage("");
      setMedia([]);
      setScheduledTime("");
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  };

  // Schedule post
  const handleSchedule = async () => {
    setSuccess("");
    setError("");

    if (!validatePost()) return;

    if (!scheduledTime) {
      setError("Please select a date and time for scheduling.");
      return;
    }

    const selectedDate = new Date(scheduledTime);

    if (Number.isNaN(selectedDate.getTime()) || selectedDate <= new Date()) {
      setError("Please select a future date and time.");
      return;
    }

    try {
      setScheduling(true);

      const token = sessionStorage.getItem("token");
      const formData = createFormData();

      formData.append("scheduledTime", selectedDate.toISOString());

      const response = await fetch(
        `${API_URL}/pages/${selectedPage}/schedule`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Post scheduling failed.");
      }

      setSuccess(data.message || "Post scheduled successfully!");
      setMessage("");
      setMedia([]);
      setScheduledTime("");
    } catch (err) {
      setError(err.message);
    } finally {
      setScheduling(false);
    }
  };

  const busy = publishing || scheduling;

  return (
    <div className="min-h-screen bg-gray-50 p-5 md:p-8">
      <div className="mx-auto max-w-4xl">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Create Post
          </h1>
          <p className="mt-2 text-gray-500">
            Create, publish or schedule content to your Facebook Pages.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3">
              <FaFacebook className="text-2xl text-blue-600" />
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">
                Facebook Post
              </h2>
              <p className="text-sm text-gray-500">
                Publish text, images or videos.
              </p>
            </div>
          </div>

          {success && (
            <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-green-700">
              <FaCheckCircle />
              {success}
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
              <FaExclamationCircle />
              <span>{error}</span>
            </div>
          )}

          {/* Facebook Page */}
          <div className="mb-6">
            <label className="mb-2 block font-medium text-gray-700">
              Select Facebook Page
            </label>

            {loadingPages ? (
              <p className="text-gray-500">Loading Pages...</p>
            ) : pages.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-gray-500">
                No Facebook Pages connected.
              </div>
            ) : (
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-blue-500"
              >
                {pages.map((page) => (
                  <option key={page._id} value={page.pageId}>
                    {page.pageName}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Post Content */}
          <div className="mb-6">
            <label className="mb-2 block font-medium text-gray-700">
              Post Content
            </label>

            <textarea
              rows="7"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What's on your mind? Write your post here..."
              disabled={busy}
              className="w-full resize-y rounded-xl border border-gray-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <div className="mt-2 flex justify-between text-sm text-gray-400">
              <span>Write something engaging.</span>
              <span>{message.length} characters</span>
            </div>
          </div>

          {/* Media Upload */}
          <div className="mb-6">
            <label className="mb-3 block font-medium text-gray-700">
              Add Photos or Video
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 transition hover:border-blue-400 hover:bg-blue-50">
              <div className="mb-3 flex gap-3 text-3xl text-blue-600">
                <FaImage />
                <FaVideo />
              </div>

              <p className="font-semibold text-gray-700">
                Click to upload media
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Up to 10 images or one video · Maximum 100 MB per file
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime"
                multiple
                onChange={handleMediaChange}
                disabled={busy}
                className="hidden"
              />
            </label>

            {media.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {media.map((item, index) => (
                  <div
                    key={`${item.file.name}-${index}`}
                    className="relative overflow-hidden rounded-xl border bg-gray-100"
                  >
                    {item.type === "image" ? (
                      <img
                        src={item.preview}
                        alt={item.file.name}
                        className="h-36 w-full object-cover"
                      />
                    ) : (
                      <video
                        src={item.preview}
                        className="h-36 w-full object-cover"
                        controls
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => removeMedia(index)}
                      disabled={busy}
                      className="absolute right-2 top-2 rounded-full bg-red-600 p-2 text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <FaTimes />
                    </button>

                    <p className="truncate p-2 text-xs text-gray-600">
                      {item.file.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Schedule Date and Time */}
          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
            <div className="mb-3 flex items-center gap-2">
              <FaClock className="text-blue-600" />
              <h3 className="font-semibold text-gray-800">
                Schedule Your Post
              </h3>
            </div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Select publishing date and time
            </label>

            <input
              type="datetime-local"
              value={scheduledTime}
              min={getLocalDateTime()}
              onChange={(e) => setScheduledTime(e.target.value)}
              disabled={busy}
              className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-blue-500"
            />

            <p className="mt-2 text-xs text-gray-500">
              Your post will be automatically published at the selected time.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-sm text-gray-500">
              {media.length > 0
                ? `${media.length} media file(s) selected`
                : "Text-only post or add media"}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">

              <button
                type="button"
                onClick={handleSchedule}
                disabled={
                  busy ||
                  loadingPages ||
                  pages.length === 0 ||
                  !selectedPage
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {scheduling ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  <>
                    <FaClock />
                    Schedule Post
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePublish}
                disabled={
                  busy ||
                  loadingPages ||
                  pages.length === 0 ||
                  !selectedPage
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {publishing ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <FaPaperPlane />
                    Publish Now
                  </>
                )}
              </button>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default CreatePost;
