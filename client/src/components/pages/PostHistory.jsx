



// import React, { useEffect, useState, useCallback } from "react";
// import {
//   FaFacebook,
//   FaClock,
//   FaCheckCircle,
//   FaExclamationCircle,
//   FaSpinner,
//   FaHistory,
//   FaImage,
//   FaVideo,
//   FaSync,
//   FaTimesCircle,
//   FaBan,
//   FaTrash,
//   FaEdit,
//   FaPlus,
//   FaUpload,
// } from "react-icons/fa";

// const API_URL = "http://localhost:5000/api";

// const MAX_FILE_SIZE = 100 * 1024 * 1024;

// function PostHistory() {
//   const [posts, setPosts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [processingId, setProcessingId] = useState(null);
//   const [processingAction, setProcessingAction] = useState("");

//   const [actionMessage, setActionMessage] = useState("");
//   const [actionType, setActionType] = useState("");

//   // EDIT MODAL STATES
//   const [editingPost, setEditingPost] = useState(null);
//   const [editContent, setEditContent] = useState("");
//   const [editScheduledTime, setEditScheduledTime] = useState("");
//   const [savingEdit, setSavingEdit] = useState(false);
//   const [editError, setEditError] = useState("");

//   // MEDIA EDITING STATES
//   const [existingMedia, setExistingMedia] = useState([]);
//   const [newMedia, setNewMedia] = useState([]);

//   // FETCH POSTS
//   const fetchPosts = useCallback(async () => {
//     try {
//       setActionMessage("");
//       setLoading(true);
//       setError("");

//       const token = sessionStorage.getItem("token");

//       if (!token) {
//         throw new Error("Please log in to view your post history.");
//       }

//       const response = await fetch(`${API_URL}/posts`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Unable to load posts.");
//       }

//       setPosts(data.posts || []);
//     } catch (err) {
//       setError(err.message || "Something went wrong.");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchPosts();
//   }, [fetchPosts]);

//   // CLEANUP NEW MEDIA PREVIEWS
//   useEffect(() => {
//     return () => {
//       newMedia.forEach((item) => {
//         URL.revokeObjectURL(item.preview);
//       });
//     };
//   }, [newMedia]);

//   // AUTO HIDE ACTION MESSAGE
//   useEffect(() => {
//     if (!actionMessage) return;

//     const timer = setTimeout(() => {
//       setActionMessage("");
//     }, 3000);

//     return () => clearTimeout(timer);
//   }, [actionMessage]);

//   // SHOW MESSAGE
//   const showMessage = (message, type) => {
//     setActionMessage(message);
//     setActionType(type);
//   };

//   // DATE CONVERSION
//   const toLocalDateTime = (date) => {
//     if (!date) return "";

//     const parsedDate = new Date(date);

//     if (Number.isNaN(parsedDate.getTime())) return "";

//     const offset = parsedDate.getTimezoneOffset();

//     const localDate = new Date(
//       parsedDate.getTime() - offset * 60000
//     );

//     return localDate.toISOString().slice(0, 16);
//   };

//   // FORMAT DATE
//   const formatDate = (date) => {
//     if (!date) return "Not available";

//     const parsedDate = new Date(date);

//     if (Number.isNaN(parsedDate.getTime())) {
//       return "Not available";
//     }

//     return parsedDate.toLocaleString("en-IN", {
//       dateStyle: "medium",
//       timeStyle: "short",
//     });
//   };

//   // OPEN EDIT MODAL
//   const handleOpenEdit = (post) => {
//     setEditingPost(post);
//     setEditContent(post.content || "");
//     setEditScheduledTime(toLocalDateTime(post.scheduledTime));

//     setExistingMedia(
//       Array.isArray(post.mediaUrls) ? [...post.mediaUrls] : []
//     );

//     setNewMedia([]);
//     setEditError("");
//     setActionMessage("");
//   };

//   // CLOSE EDIT MODAL
//   const handleCloseEdit = () => {
//     if (savingEdit) return;

//     setEditingPost(null);
//     setEditContent("");
//     setEditScheduledTime("");
//     setExistingMedia([]);
//     setNewMedia([]);
//     setEditError("");
//   };

//   // REMOVE EXISTING MEDIA
//   const handleRemoveExistingMedia = (mediaId) => {
//     setExistingMedia((previous) =>
//       previous.filter((item) => item._id !== mediaId)
//     );
//   };

//   // ADD NEW MEDIA
//   const handleAddMedia = (e) => {
//     const selectedFiles = Array.from(e.target.files || []);

//     // Allow selecting the same file again later
//     e.target.value = "";

//     if (selectedFiles.length === 0) return;

//     setEditError("");

//     const validFiles = [];

//     for (const file of selectedFiles) {
//       const isImage = file.type.startsWith("image/");
//       const isVideo = file.type.startsWith("video/");

//       if (!isImage && !isVideo) {
//         setEditError(
//           `${file.name}: Only image and video files are allowed.`
//         );
//         return;
//       }

//       if (
//         ![
//           "image/jpeg",
//           "image/png",
//           "image/webp",
//           "image/gif",
//           "video/mp4",
//           "video/quicktime",
//         ].includes(file.type)
//       ) {
//         setEditError(
//           `${file.name}: Supported formats are JPG, PNG, WEBP, GIF, MP4 and MOV.`
//         );
//         return;
//       }

//       if (file.size > MAX_FILE_SIZE) {
//         setEditError(
//           `${file.name}: File size cannot exceed 100 MB.`
//         );
//         return;
//       }

//       validFiles.push(file);
//     }

//     const combinedTypes = [
//       ...existingMedia.map((item) => item.type),
//       ...newMedia.map((item) =>
//         item.file.type.startsWith("video/") ? "video" : "image"
//       ),
//       ...validFiles.map((file) =>
//         file.type.startsWith("video/") ? "video" : "image"
//       ),
//     ];

//     const videoCount = combinedTypes.filter(
//       (type) => type === "video"
//     ).length;

//     const imageCount = combinedTypes.filter(
//       (type) => type === "image"
//     ).length;

//     if (videoCount > 1 || (videoCount > 0 && imageCount > 0)) {
//       setEditError(
//         "You can upload one video OR up to 10 images. You cannot mix images and videos."
//       );
//       return;
//     }

//     if (imageCount > 10) {
//       setEditError("You can upload a maximum of 10 images.");
//       return;
//     }

//     const preparedFiles = validFiles.map((file) => ({
//       id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
//       file,
//       preview: URL.createObjectURL(file),
//     }));

//     setNewMedia((previous) => [
//       ...previous,
//       ...preparedFiles,
//     ]);
//   };

//   // REMOVE NEW MEDIA
//   const handleRemoveNewMedia = (mediaId) => {
//     setNewMedia((previous) => {
//       const item = previous.find((media) => media.id === mediaId);

//       if (item) {
//         URL.revokeObjectURL(item.preview);
//       }

//       return previous.filter((media) => media.id !== mediaId);
//     });
//   };

//   // UPDATE SCHEDULED POST
//   const handleUpdatePost = async (e) => {
//     e.preventDefault();

//     if (!editingPost) return;

//     setEditError("");

//     if (!editContent.trim()) {
//       setEditError("Please enter post content.");
//       return;
//     }

//     const selectedDate = new Date(editScheduledTime);

//     if (
//       !editScheduledTime ||
//       Number.isNaN(selectedDate.getTime()) ||
//       selectedDate <= new Date()
//     ) {
//       setEditError("Please select a future date and time.");
//       return;
//     }

//     const combinedTypes = [
//       ...existingMedia.map((item) => item.type),
//       ...newMedia.map((item) =>
//         item.file.type.startsWith("video/") ? "video" : "image"
//       ),
//     ];

//     const videoCount = combinedTypes.filter(
//       (type) => type === "video"
//     ).length;

//     const imageCount = combinedTypes.filter(
//       (type) => type === "image"
//     ).length;

//     if (videoCount > 1 || (videoCount > 0 && imageCount > 0)) {
//       setEditError(
//         "Upload one video or up to 10 images. Videos and images cannot be mixed."
//       );
//       return;
//     }

//     if (imageCount > 10) {
//       setEditError("You can upload a maximum of 10 images.");
//       return;
//     }

//     try {
//       setSavingEdit(true);

//       const token = sessionStorage.getItem("token");

//       if (!token) {
//         throw new Error("Please log in again.");
//       }

//       // CREATE FORMDATA
//       const formData = new FormData();

//       formData.append("content", editContent.trim());

//       formData.append(
//         "scheduledTime",
//         selectedDate.toISOString()
//       );

//       formData.append(
//         "keepMediaIds",
//         JSON.stringify(existingMedia.map((item) => item._id))
//       );

//       // Append new files
//       newMedia.forEach((item) => {
//         formData.append("media", item.file);
//       });

//       const response = await fetch(
//         `${API_URL}/posts/${editingPost._id}`,
//         {
//           method: "PATCH",
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//           body: formData,
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           data.message || "Unable to update scheduled post."
//         );
//       }

//       // CLOSE MODAL
//       setEditingPost(null);
//       setEditContent("");
//       setEditScheduledTime("");
//       setExistingMedia([]);
//       setNewMedia([]);
//       setEditError("");

//       showMessage(
//         "Scheduled post and media updated successfully.",
//         "success"
//       );

//       await fetchPosts();
//     } catch (err) {
//       setEditError(
//         err.message || "Unable to update scheduled post."
//       );
//     } finally {
//       setSavingEdit(false);
//     }
//   };

//   // CANCEL SCHEDULED POST
//   const handleCancelPost = async (postId) => {
//     const confirmed = window.confirm(
//       "Are you sure you want to cancel this scheduled post?"
//     );

//     if (!confirmed) return;

//     try {
//       setProcessingId(postId);
//       setProcessingAction("cancel");
//       setActionMessage("");

//       const token = sessionStorage.getItem("token");

//       if (!token) {
//         throw new Error("Please log in again.");
//       }

//       const response = await fetch(
//         `${API_URL}/posts/${postId}/cancel`,
//         {
//           method: "PATCH",
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Unable to cancel post.");
//       }

//       showMessage(
//         "Scheduled post cancelled successfully.",
//         "success"
//       );

//       await fetchPosts();
//     } catch (err) {
//       showMessage(
//         err.message || "Unable to cancel post.",
//         "error"
//       );
//     } finally {
//       setProcessingId(null);
//       setProcessingAction("");
//     }
//   };

//   // DELETE POST
//   const handleDeletePost = async (postId) => {
//     const confirmed = window.confirm(
//       "Permanently delete this post from PostPilot? This action cannot be undone."
//     );

//     if (!confirmed) return;

//     try {
//       setProcessingId(postId);
//       setProcessingAction("delete");
//       setActionMessage("");

//       const token = sessionStorage.getItem("token");

//       if (!token) {
//         throw new Error("Please log in again.");
//       }

//       const response = await fetch(
//         `${API_URL}/posts/${postId}`,
//         {
//           method: "DELETE",
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Unable to delete post.");
//       }

//       showMessage("Post deleted successfully.", "success");

//       await fetchPosts();
//     } catch (err) {
//       showMessage(
//         err.message || "Unable to delete post.",
//         "error"
//       );
//     } finally {
//       setProcessingId(null);
//       setProcessingAction("");
//     }
//   };

//   // STATUS ICON
//   const getStatusIcon = (status) => {
//     switch (status) {
//       case "published":
//         return <FaCheckCircle />;
//       case "scheduled":
//         return <FaClock />;
//       case "failed":
//         return <FaExclamationCircle />;
//       case "cancelled":
//         return <FaTimesCircle />;
//       default:
//         return <FaExclamationCircle />;
//     }
//   };

//   // STATUS STYLE
//   const getStatusStyle = (status) => {
//     switch (status) {
//       case "published":
//         return "bg-green-100 text-green-700";
//       case "scheduled":
//         return "bg-yellow-100 text-yellow-700";
//       case "failed":
//         return "bg-red-100 text-red-700";
//       case "cancelled":
//         return "bg-gray-200 text-gray-700";
//       default:
//         return "bg-gray-100 text-gray-600";
//     }
//   };

//   // COUNTS
//   const publishedCount = posts.filter(
//     (post) => post.status === "published"
//   ).length;

//   const scheduledCount = posts.filter(
//     (post) => post.status === "scheduled"
//   ).length;

//   const failedCount = posts.filter(
//     (post) => post.status === "failed"
//   ).length;

//   const cancelledCount = posts.filter(
//     (post) => post.status === "cancelled"
//   ).length;

//   return (
//     <div className="min-h-screen bg-gray-50 p-5 md:p-8">
//       <div className="mx-auto max-w-7xl">

//         {/* HEADER */}
//         <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
//           <div className="flex items-center gap-3">
//             <div className="rounded-xl bg-blue-100 p-3">
//               <FaHistory className="text-xl text-blue-600" />
//             </div>

//             <div>
//               <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
//                 Post History
//               </h1>
//               <p className="mt-1 text-sm text-gray-500">
//                 View and manage your published and scheduled posts.
//               </p>
//             </div>
//           </div>

//           <button
//             onClick={fetchPosts}
//             disabled={loading || processingId !== null || savingEdit}
//             className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
//           >
//             <FaSync className={loading ? "animate-spin" : ""} />
//             Refresh
//           </button>
//         </div>

//         {/* ACTION MESSAGE */}
//         {actionMessage && (
//           <div
//             role="status"
//             className={`mb-5 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
//               actionType === "success"
//                 ? "border-green-200 bg-green-50 text-green-700"
//                 : "border-red-200 bg-red-50 text-red-700"
//             }`}
//           >
//             {actionType === "success" ? (
//               <FaCheckCircle />
//             ) : (
//               <FaExclamationCircle />
//             )}
//             {actionMessage}
//           </div>
//         )}

//         {/* SUMMARY CARDS */}
//         <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
//           <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
//             <p className="text-sm font-medium text-gray-500">Total Posts</p>
//             <h2 className="mt-2 text-3xl font-bold text-gray-800">
//               {posts.length}
//             </h2>
//             <p className="mt-2 text-xs text-gray-400">All your posts</p>
//           </div>

//           <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
//             <p className="text-sm font-medium text-gray-500">Published</p>
//             <h2 className="mt-2 text-3xl font-bold text-green-600">
//               {publishedCount}
//             </h2>
//             <p className="mt-2 text-xs text-gray-400">
//               Successfully published
//             </p>
//           </div>

//           <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
//             <p className="text-sm font-medium text-gray-500">Scheduled</p>
//             <h2 className="mt-2 text-3xl font-bold text-yellow-600">
//               {scheduledCount}
//             </h2>
//             <p className="mt-2 text-xs text-gray-400">
//               Waiting to publish
//             </p>
//           </div>

//           <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
//             <p className="text-sm font-medium text-gray-500">Failed</p>
//             <h2 className="mt-2 text-3xl font-bold text-red-600">
//               {failedCount}
//             </h2>
//             <p className="mt-2 text-xs text-gray-400">
//               Publishing failures
//             </p>
//           </div>

//           <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
//             <p className="text-sm font-medium text-gray-500">Cancelled</p>
//             <h2 className="mt-2 text-3xl font-bold text-gray-600">
//               {cancelledCount}
//             </h2>
//             <p className="mt-2 text-xs text-gray-400">
//               Cancelled posts
//             </p>
//           </div>
//         </div>

//         {/* POSTS SECTION */}
//         <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
//           <div className="mb-6">
//             <h2 className="text-lg font-bold text-gray-800">
//               Your Posts
//             </h2>
//             <p className="mt-1 text-sm text-gray-500">
//               Your latest social media activity
//             </p>
//           </div>

//           {loading ? (
//             <div className="flex flex-col items-center justify-center py-16">
//               <FaSpinner className="animate-spin text-3xl text-blue-600" />
//               <p className="mt-4 text-sm text-gray-500">
//                 Loading your posts...
//               </p>
//             </div>
//           ) : error ? (
//             <div className="rounded-xl bg-red-50 p-6 text-center">
//               <FaExclamationCircle className="mx-auto text-2xl text-red-500" />
//               <p className="mt-3 font-medium text-red-700">{error}</p>
//               <button
//                 onClick={fetchPosts}
//                 className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
//               >
//                 Try Again
//               </button>
//             </div>
//           ) : posts.length === 0 ? (
//             <div className="py-16 text-center">
//               <FaHistory className="mx-auto mb-4 text-5xl text-gray-300" />
//               <h3 className="text-lg font-semibold text-gray-700">
//                 No posts yet
//               </h3>
//               <p className="mt-2 text-sm text-gray-500">
//                 Your published and scheduled posts will appear here.
//               </p>
//             </div>
//           ) : (
//             <div className="space-y-5">
//               {posts.map((post) => {
//                 const media = Array.isArray(post.mediaUrls)
//                   ? post.mediaUrls
//                   : [];

//                 const isProcessing = processingId === post._id;

//                 return (
//                   <div
//                     key={post._id}
//                     className="overflow-hidden rounded-xl border border-gray-200 transition hover:border-blue-200 hover:shadow-md"
//                   >
//                     {/* POST HEADER */}
//                     <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
//                       <div className="flex items-center gap-3">
//                         <div className="rounded-lg bg-blue-50 p-3">
//                           <FaFacebook className="text-xl text-blue-600" />
//                         </div>
//                         <div>
//                           <h3 className="text-sm font-bold capitalize text-gray-800">
//                             {post.platform || "Facebook"}
//                           </h3>
//                           <p className="mt-1 text-xs text-gray-400">
//                             {formatDate(post.createdAt)}
//                           </p>
//                         </div>
//                       </div>

//                       <span
//                         className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(post.status)}`}
//                       >
//                         {getStatusIcon(post.status)}
//                         {post.status || "Unknown"}
//                       </span>
//                     </div>

//                     {/* POST CONTENT */}
//                     <div className="p-5">
//                       <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
//                         {post.content}
//                       </p>

//                       {media.length > 0 && (
//                         <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
//                           {media.map((item, index) => (
//                             <div
//                               key={item?._id || index}
//                               className="overflow-hidden rounded-xl bg-gray-100"
//                             >
//                               {item?.type === "video" ? (
//                                 <video
//                                   src={item.url}
//                                   controls
//                                   preload="metadata"
//                                   className="h-52 w-full object-cover"
//                                 />
//                               ) : (
//                                 <img
//                                   src={item?.url}
//                                   alt="Post media"
//                                   loading="lazy"
//                                   className="h-52 w-full object-cover transition duration-300 hover:scale-105"
//                                   onError={(e) => {
//                                     e.currentTarget.alt = "Image unavailable";
//                                   }}
//                                 />
//                               )}
//                             </div>
//                           ))}
//                         </div>
//                       )}
//                     </div>

//                     {/* POST FOOTER */}
//                     <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-gray-50 px-5 py-4">
//                       <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
//                         <span className="flex items-center gap-2">
//                           {media.some((item) => item?.type === "video") ? (
//                             <FaVideo />
//                           ) : media.length > 0 ? (
//                             <FaImage />
//                           ) : (
//                             <FaFacebook />
//                           )}

//                           {media.length > 0
//                             ? `${media.length} media file(s)`
//                             : "Text post"}
//                         </span>

//                         <span className="flex items-center gap-1">
//                           <FaClock />
//                           {post.status === "published"
//                             ? "Published: "
//                             : post.status === "scheduled"
//                             ? "Scheduled: "
//                             : "Created: "}
//                           {formatDate(
//                             post.publishedAt ||
//                               post.scheduledTime ||
//                               post.createdAt
//                           )}
//                         </span>

//                         <span>Page ID: {post.pageId || "N/A"}</span>
//                       </div>

//                       <div className="flex flex-wrap items-center gap-2">
//                         {post.status === "scheduled" && (
//                           <button
//                             onClick={() => handleOpenEdit(post)}
//                             disabled={isProcessing || savingEdit}
//                             className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-600 shadow-sm transition hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50"
//                           >
//                             <FaEdit />
//                             Edit
//                           </button>
//                         )}

//                         {post.status === "scheduled" && (
//                           <button
//                             onClick={() => handleCancelPost(post._id)}
//                             disabled={isProcessing || savingEdit}
//                             className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 disabled:opacity-50"
//                           >
//                             {isProcessing && processingAction === "cancel" ? (
//                               <FaSpinner className="animate-spin" />
//                             ) : (
//                               <FaBan />
//                             )}
//                             {isProcessing && processingAction === "cancel"
//                               ? "Cancelling..."
//                               : "Cancel"}
//                           </button>
//                         )}

//                         <button
//                           onClick={() => handleDeletePost(post._id)}
//                           disabled={isProcessing || savingEdit}
//                           title="Delete this post from PostPilot"
//                           className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 shadow-sm transition hover:border-red-400 hover:bg-red-50 disabled:opacity-50"
//                         >
//                           {isProcessing && processingAction === "delete" ? (
//                             <FaSpinner className="animate-spin" />
//                           ) : (
//                             <FaTrash />
//                           )}
//                           {isProcessing && processingAction === "delete"
//                             ? "Deleting..."
//                             : "Delete"}
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>

//         {/* ================================= */}
//         {/* EDIT SCHEDULED POST MODAL */}
//         {/* ================================= */}
//         {editingPost && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5">
//             <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

//               {/* MODAL HEADER */}
//               <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Edit Scheduled Post
//                   </h2>
//                   <p className="mt-1 text-sm text-gray-500">
//                     Update caption, media and publishing time.
//                   </p>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handleCloseEdit}
//                   disabled={savingEdit}
//                   className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
//                 >
//                   <FaTimesCircle className="text-xl" />
//                 </button>
//               </div>

//               {/* MODAL FORM */}
//               <form
//                 onSubmit={handleUpdatePost}
//                 className="flex min-h-0 flex-1 flex-col"
//               >
//                 <div className="space-y-6 overflow-y-auto p-5 sm:p-6">

//                   {/* CAPTION */}
//                   <div>
//                     <label className="mb-2 block text-sm font-semibold text-gray-700">
//                       Post Caption
//                     </label>

//                     <textarea
//                       value={editContent}
//                       onChange={(e) => setEditContent(e.target.value)}
//                       rows={4}
//                       placeholder="Write your post caption..."
//                       disabled={savingEdit}
//                       className="w-full resize-none rounded-xl border border-gray-200 p-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
//                     />

//                     <p className="mt-1 text-right text-xs text-gray-400">
//                       {editContent.length} characters
//                     </p>
//                   </div>

//                   {/* EXISTING MEDIA */}
//                   <div>
//                     <div className="mb-3 flex items-center justify-between">
//                       <div>
//                         <h3 className="text-sm font-semibold text-gray-700">
//                           Existing Media
//                         </h3>
//                         <p className="mt-1 text-xs text-gray-400">
//                           Remove files you no longer want in this post.
//                         </p>
//                       </div>

//                       <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
//                         {existingMedia.length} remaining
//                       </span>
//                     </div>

//                     {existingMedia.length === 0 ? (
//                       <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
//                         <FaImage className="mx-auto text-2xl text-gray-300" />
//                         <p className="mt-2 text-sm text-gray-500">
//                           No existing media attached.
//                         </p>
//                       </div>
//                     ) : (
//                       <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
//                         {existingMedia.map((item) => (
//                           <div
//                             key={item._id}
//                             className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
//                           >
//                             {item.type === "video" ? (
//                               <video
//                                 src={item.url}
//                                 controls
//                                 preload="metadata"
//                                 className="h-36 w-full object-cover"
//                               />
//                             ) : (
//                               <img
//                                 src={item.url}
//                                 alt="Existing media"
//                                 className="h-36 w-full object-cover"
//                               />
//                             )}

//                             <button
//                               type="button"
//                               onClick={() =>
//                                 handleRemoveExistingMedia(item._id)
//                               }
//                               disabled={savingEdit}
//                               title="Remove this media"
//                               className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition hover:bg-red-700 disabled:opacity-50"
//                             >
//                               <FaTrash className="text-xs" />
//                             </button>

//                             <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1.5 text-xs font-medium text-white">
//                               {item.type === "video" ? "Video" : "Image"}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </div>

//                   {/* ADD NEW MEDIA */}
//                   <div>
//                     <div className="mb-3">
//                       <h3 className="text-sm font-semibold text-gray-700">
//                         Add New Media
//                       </h3>
//                       <p className="mt-1 text-xs text-gray-400">
//                         Select new images or a video to attach.
//                       </p>
//                     </div>

//                     <label
//                       className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-6 text-center transition hover:border-blue-400 hover:bg-blue-50 ${
//                         savingEdit
//                           ? "pointer-events-none opacity-50"
//                           : ""
//                       }`}
//                     >
//                       <div className="mb-3 rounded-full bg-blue-100 p-3">
//                         <FaUpload className="text-xl text-blue-600" />
//                       </div>

//                       <p className="text-sm font-semibold text-blue-700">
//                         Click to add media files
//                       </p>

//                       <p className="mt-1 text-xs text-gray-500">
//                         JPG, PNG, WEBP, GIF, MP4 or MOV
//                       </p>

//                       <p className="mt-1 text-xs text-gray-400">
//                         Maximum 100 MB per file
//                       </p>

//                       <input
//                         type="file"
//                         accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime"
//                         multiple
//                         onChange={handleAddMedia}
//                         disabled={savingEdit}
//                         className="hidden"
//                       />
//                     </label>

//                     {/* NEW MEDIA PREVIEWS */}
//                     {newMedia.length > 0 && (
//                       <div className="mt-4">
//                         <div className="mb-3 flex items-center justify-between">
//                           <h4 className="text-sm font-semibold text-gray-700">
//                             New Files
//                           </h4>

//                           <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
//                             {newMedia.length} added
//                           </span>
//                         </div>

//                         <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
//                           {newMedia.map((item) => (
//                             <div
//                               key={item.id}
//                               className="relative overflow-hidden rounded-xl border border-blue-200 bg-gray-100"
//                             >
//                               {item.file.type.startsWith("video/") ? (
//                                 <video
//                                   src={item.preview}
//                                   controls
//                                   className="h-36 w-full object-cover"
//                                 />
//                               ) : (
//                                 <img
//                                   src={item.preview}
//                                   alt={item.file.name}
//                                   className="h-36 w-full object-cover"
//                                 />
//                               )}

//                               <button
//                                 type="button"
//                                 onClick={() =>
//                                   handleRemoveNewMedia(item.id)
//                                 }
//                                 disabled={savingEdit}
//                                 title="Remove new file"
//                                 className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition hover:bg-red-700 disabled:opacity-50"
//                               >
//                                 <FaTrash className="text-xs" />
//                               </button>

//                               <div className="truncate bg-white px-2 py-2 text-xs text-gray-600">
//                                 {item.file.name}
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     )}

//                     {/* MEDIA LIMIT INFO */}
//                     <div className="mt-3 rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-500">
//                       <p>
//                         <strong>Media limits:</strong>
//                       </p>
//                       <p>• Maximum 10 images per post.</p>
//                       <p>• One video per post.</p>
//                       <p>• Images and videos cannot be mixed.</p>
//                     </div>
//                   </div>

//                   {/* SCHEDULED TIME */}
//                   <div>
//                     <label className="mb-2 block text-sm font-semibold text-gray-700">
//                       Scheduled Date & Time
//                     </label>

//                     <input
//                       type="datetime-local"
//                       value={editScheduledTime}
//                       min={toLocalDateTime(new Date())}
//                       onChange={(e) =>
//                         setEditScheduledTime(e.target.value)
//                       }
//                       required
//                       disabled={savingEdit}
//                       className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
//                     />

//                     <p className="mt-2 text-xs text-gray-400">
//                       Choose a future date and time for publishing.
//                     </p>
//                   </div>

//                   {/* ERROR */}
//                   {editError && (
//                     <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
//                       <FaExclamationCircle className="mt-0.5 shrink-0" />
//                       <span>{editError}</span>
//                     </div>
//                   )}
//                 </div>

//                 {/* MODAL FOOTER */}
//                 <div className="flex justify-end gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:px-6">
//                   <button
//                     type="button"
//                     onClick={handleCloseEdit}
//                     disabled={savingEdit}
//                     className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
//                   >
//                     Cancel
//                   </button>

//                   <button
//                     type="submit"
//                     disabled={savingEdit}
//                     className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
//                   >
//                     {savingEdit ? (
//                       <>
//                         <FaSpinner className="animate-spin" />
//                         Saving...
//                       </>
//                     ) : (
//                       <>
//                         <FaEdit />
//                         Save Changes
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default PostHistory;



import React, { useEffect, useState, useCallback } from "react";
import {
  FaFacebook,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaSpinner,
  FaHistory,
  FaImage,
  FaVideo,
  FaSync,
  FaTimesCircle,
  FaBan,
  FaTrash,
  FaEdit,
  FaUpload,
} from "react-icons/fa";

const API_URL = "http://localhost:5000/api";
const MAX_FILE_SIZE = 100 * 1024 * 1024;

function PostHistory() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [processingId, setProcessingId] = useState(null);
  const [processingAction, setProcessingAction] = useState("");

  const [actionMessage, setActionMessage] = useState("");
  const [actionType, setActionType] = useState("");

  // EDIT MODAL STATES
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editScheduledTime, setEditScheduledTime] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  // MEDIA EDITING STATES
  const [existingMedia, setExistingMedia] = useState([]);
  const [newMedia, setNewMedia] = useState([]);

  // FETCH POSTS
  const fetchPosts = useCallback(async () => {
    try {
      setActionMessage("");
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view your post history.");
      }

      const response = await fetch(`${API_URL}/posts`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load posts.");
      }

      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // CLEANUP NEW MEDIA PREVIEWS
  useEffect(() => {
    return () => {
      newMedia.forEach((item) => {
        URL.revokeObjectURL(item.preview);
      });
    };
  }, [newMedia]);

  // AUTO HIDE ACTION MESSAGE
  useEffect(() => {
    if (!actionMessage) return;

    const timer = setTimeout(() => {
      setActionMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [actionMessage]);

  // SHOW MESSAGE
  const showMessage = (message, type) => {
    setActionMessage(message);
    setActionType(type);
  };

  // DATE CONVERSION
  const toLocalDateTime = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    const offset = parsedDate.getTimezoneOffset();

    const localDate = new Date(
      parsedDate.getTime() - offset * 60000
    );

    return localDate.toISOString().slice(0, 16);
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // OPEN EDIT MODAL
  const handleOpenEdit = (post) => {
    setEditingPost(post);
    setEditContent(post.content || "");
    setEditScheduledTime(toLocalDateTime(post.scheduledTime));

    setExistingMedia(
      Array.isArray(post.mediaUrls) ? [...post.mediaUrls] : []
    );

    setNewMedia([]);
    setEditError("");
    setActionMessage("");
  };

  // CLOSE EDIT MODAL
  const handleCloseEdit = () => {
    if (savingEdit) return;

    setEditingPost(null);
    setEditContent("");
    setEditScheduledTime("");
    setExistingMedia([]);
    setNewMedia([]);
    setEditError("");
  };

  // REMOVE EXISTING MEDIA
  const handleRemoveExistingMedia = (mediaId) => {
    setExistingMedia((previous) =>
      previous.filter((item) => item._id !== mediaId)
    );
  };

  // ADD NEW MEDIA
  const handleAddMedia = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    e.target.value = "";

    if (selectedFiles.length === 0) return;

    setEditError("");

    const validFiles = [];

    for (const file of selectedFiles) {
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        setEditError(
          `${file.name}: Only image and video files are allowed.`
        );
        return;
      }

      if (
        ![
          "image/jpeg",
          "image/png",
          "image/webp",
          "image/gif",
          "video/mp4",
          "video/quicktime",
        ].includes(file.type)
      ) {
        setEditError(
          `${file.name}: Supported formats are JPG, PNG, WEBP, GIF, MP4 and MOV.`
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setEditError(
          `${file.name}: File size cannot exceed 100 MB.`
        );
        return;
      }

      validFiles.push(file);
    }

    const combinedTypes = [
      ...existingMedia.map((item) => item.type),
      ...newMedia.map((item) =>
        item.file.type.startsWith("video/") ? "video" : "image"
      ),
      ...validFiles.map((file) =>
        file.type.startsWith("video/") ? "video" : "image"
      ),
    ];

    const videoCount = combinedTypes.filter(
      (type) => type === "video"
    ).length;

    const imageCount = combinedTypes.filter(
      (type) => type === "image"
    ).length;

    if (videoCount > 1 || (videoCount > 0 && imageCount > 0)) {
      setEditError(
        "You can upload one video OR up to 10 images. You cannot mix images and videos."
      );
      return;
    }

    if (imageCount > 10) {
      setEditError("You can upload a maximum of 10 images.");
      return;
    }

    const preparedFiles = validFiles.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setNewMedia((previous) => [
      ...previous,
      ...preparedFiles,
    ]);
  };

  // REMOVE NEW MEDIA
  const handleRemoveNewMedia = (mediaId) => {
    setNewMedia((previous) => {
      const item = previous.find((media) => media.id === mediaId);

      if (item) {
        URL.revokeObjectURL(item.preview);
      }

      return previous.filter((media) => media.id !== mediaId);
    });
  };

  // UPDATE SCHEDULED POST
  const handleUpdatePost = async (e) => {
    e.preventDefault();

    if (!editingPost) return;

    setEditError("");

    if (!editContent.trim()) {
      setEditError("Please enter post content.");
      return;
    }

    const selectedDate = new Date(editScheduledTime);

    if (
      !editScheduledTime ||
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate <= new Date()
    ) {
      setEditError("Please select a future date and time.");
      return;
    }

    const combinedTypes = [
      ...existingMedia.map((item) => item.type),
      ...newMedia.map((item) =>
        item.file.type.startsWith("video/") ? "video" : "image"
      ),
    ];

    const videoCount = combinedTypes.filter(
      (type) => type === "video"
    ).length;

    const imageCount = combinedTypes.filter(
      (type) => type === "image"
    ).length;

    if (videoCount > 1 || (videoCount > 0 && imageCount > 0)) {
      setEditError(
        "Upload one video or up to 10 images. Videos and images cannot be mixed."
      );
      return;
    }

    if (imageCount > 10) {
      setEditError("You can upload a maximum of 10 images.");
      return;
    }

    try {
      setSavingEdit(true);

      const token = sessionStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const formData = new FormData();

      formData.append("content", editContent.trim());

      formData.append(
        "scheduledTime",
        selectedDate.toISOString()
      );

      formData.append(
        "keepMediaIds",
        JSON.stringify(existingMedia.map((item) => item._id))
      );

      newMedia.forEach((item) => {
        formData.append("media", item.file);
      });

      const response = await fetch(
        `${API_URL}/posts/${editingPost._id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update scheduled post."
        );
      }

      setEditingPost(null);
      setEditContent("");
      setEditScheduledTime("");
      setExistingMedia([]);
      setNewMedia([]);
      setEditError("");

      showMessage(
        "Scheduled post and media updated successfully.",
        "success"
      );

      await fetchPosts();
    } catch (err) {
      setEditError(
        err.message || "Unable to update scheduled post."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // CANCEL SCHEDULED POST
  const handleCancelPost = async (postId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this scheduled post?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(postId);
      setProcessingAction("cancel");
      setActionMessage("");

      const token = sessionStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/posts/${postId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel post.");
      }

      showMessage(
        "Scheduled post cancelled successfully.",
        "success"
      );

      await fetchPosts();
    } catch (err) {
      showMessage(
        err.message || "Unable to cancel post.",
        "error"
      );
    } finally {
      setProcessingId(null);
      setProcessingAction("");
    }
  };

  // DELETE POST
  const handleDeletePost = async (postId) => {
    const confirmed = window.confirm(
      "Permanently delete this post from PostPilot? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setProcessingId(postId);
      setProcessingAction("delete");
      setActionMessage("");

      const token = sessionStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/posts/${postId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete post.");
      }

      showMessage("Post deleted successfully.", "success");

      await fetchPosts();
    } catch (err) {
      showMessage(
        err.message || "Unable to delete post.",
        "error"
      );
    } finally {
      setProcessingId(null);
      setProcessingAction("");
    }
  };

  // STATUS ICON
  const getStatusIcon = (status) => {
    switch (status) {
      case "published":
        return <FaCheckCircle />;
      case "scheduled":
        return <FaClock />;
      case "failed":
        return <FaExclamationCircle />;
      case "cancelled":
        return <FaTimesCircle />;
      default:
        return <FaExclamationCircle />;
    }
  };

  // STATUS STYLE
  const getStatusStyle = (status) => {
    switch (status) {
      case "published":
        return "bg-green-100 text-green-700";
      case "scheduled":
        return "bg-yellow-100 text-yellow-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "cancelled":
        return "bg-gray-200 text-gray-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // COUNTS
  const publishedCount = posts.filter(
    (post) => post.status === "published"
  ).length;

  const scheduledCount = posts.filter(
    (post) => post.status === "scheduled"
  ).length;

  const failedCount = posts.filter(
    (post) => post.status === "failed"
  ).length;

  const cancelledCount = posts.filter(
    (post) => post.status === "cancelled"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3">
              <FaHistory className="text-xl text-blue-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
                Post History
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                View and manage your published and scheduled posts.
              </p>
            </div>
          </div>

          <button
            onClick={fetchPosts}
            disabled={loading || processingId !== null || savingEdit}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaSync className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* ACTION MESSAGE */}
        {actionMessage && (
          <div
            role="status"
            className={`mb-5 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              actionType === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {actionType === "success" ? (
              <FaCheckCircle />
            ) : (
              <FaExclamationCircle />
            )}
            {actionMessage}
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total Posts</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-800">
              {posts.length}
            </h2>
            <p className="mt-2 text-xs text-gray-400">All your posts</p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Published</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {publishedCount}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Successfully published
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Scheduled</p>
            <h2 className="mt-2 text-3xl font-bold text-yellow-600">
              {scheduledCount}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Waiting to publish
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Failed</p>
            <h2 className="mt-2 text-3xl font-bold text-red-600">
              {failedCount}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Publishing failures
            </p>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Cancelled</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-600">
              {cancelledCount}
            </h2>
            <p className="mt-2 text-xs text-gray-400">
              Cancelled posts
            </p>
          </div>
        </div>

        {/* POSTS SECTION */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-800">
              Your Posts
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your latest social media activity
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <FaSpinner className="animate-spin text-3xl text-blue-600" />
              <p className="mt-4 text-sm text-gray-500">
                Loading your posts...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-6 text-center">
              <FaExclamationCircle className="mx-auto text-2xl text-red-500" />
              <p className="mt-3 font-medium text-red-700">{error}</p>
              <button
                onClick={fetchPosts}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="py-16 text-center">
              <FaHistory className="mx-auto mb-4 text-5xl text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-700">
                No posts yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Your published and scheduled posts will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {posts.map((post) => {
                const media = Array.isArray(post.mediaUrls)
                  ? post.mediaUrls
                  : [];

                const isProcessing = processingId === post._id;

                return (
                  <div
                    key={post._id}
                    className="overflow-hidden rounded-xl border border-gray-200 transition hover:border-blue-200 hover:shadow-md"
                  >
                    {/* POST HEADER */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-3">
                          <FaFacebook className="text-xl text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold capitalize text-gray-800">
                            {post.platform || "Facebook"}
                          </h3>
                          <p className="mt-1 text-xs text-gray-400">
                            {formatDate(post.createdAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(post.status)}`}
                      >
                        {getStatusIcon(post.status)}
                        {post.status || "Unknown"}
                      </span>
                    </div>

                    {/* POST CONTENT */}
                    <div className="p-5">
                      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                        {post.content}
                      </p>

                      {media.length > 0 && (
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {media.map((item, index) => (
                            <div
                              key={item?._id || index}
                              className="overflow-hidden rounded-xl bg-gray-100"
                            >
                              {item?.type === "video" ? (
                                <video
                                  src={item.url}
                                  controls
                                  preload="metadata"
                                  className="h-52 w-full object-cover"
                                />
                              ) : (
                                <img
                                  src={item?.url}
                                  alt="Post media"
                                  loading="lazy"
                                  className="h-52 w-full object-cover transition duration-300 hover:scale-105"
                                  onError={(e) => {
                                    e.currentTarget.alt = "Image unavailable";
                                  }}
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* POST FOOTER */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-gray-50 px-5 py-4">
                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-2">
                          {media.some((item) => item?.type === "video") ? (
                            <FaVideo />
                          ) : media.length > 0 ? (
                            <FaImage />
                          ) : (
                            <FaFacebook />
                          )}

                          {media.length > 0
                            ? `${media.length} media file(s)`
                            : "Text post"}
                        </span>

                        <span className="flex items-center gap-1">
                          <FaClock />
                          {post.status === "published"
                            ? "Published: "
                            : post.status === "scheduled"
                            ? "Scheduled: "
                            : "Created: "}
                          {formatDate(
                            post.publishedAt ||
                              post.scheduledTime ||
                              post.createdAt
                          )}
                        </span>

                        <span>Page ID: {post.pageId || "N/A"}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {post.status === "scheduled" && (
                          <button
                            onClick={() => handleOpenEdit(post)}
                            disabled={isProcessing || savingEdit}
                            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-600 shadow-sm transition hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50"
                          >
                            <FaEdit />
                            Edit
                          </button>
                        )}

                        {post.status === "scheduled" && (
                          <button
                            onClick={() => handleCancelPost(post._id)}
                            disabled={isProcessing || savingEdit}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 disabled:opacity-50"
                          >
                            {isProcessing && processingAction === "cancel" ? (
                              <FaSpinner className="animate-spin" />
                            ) : (
                              <FaBan />
                            )}
                            {isProcessing && processingAction === "cancel"
                              ? "Cancelling..."
                              : "Cancel"}
                          </button>
                        )}

                        <button
                          onClick={() => handleDeletePost(post._id)}
                          disabled={isProcessing || savingEdit}
                          title="Delete this post from PostPilot"
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 shadow-sm transition hover:border-red-400 hover:bg-red-50 disabled:opacity-50"
                        >
                          {isProcessing && processingAction === "delete" ? (
                            <FaSpinner className="animate-spin" />
                          ) : (
                            <FaTrash />
                          )}
                          {isProcessing && processingAction === "delete"
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* EDIT SCHEDULED POST MODAL */}
        {editingPost && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-3 pt-[85px] pb-5 sm:px-5">

            <div className="my-auto flex max-h-[calc(100dvh-110px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

              {/* MODAL HEADER */}
              <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Edit Scheduled Post
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Update caption, media and publishing time.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseEdit}
                  disabled={savingEdit}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                >
                  <FaTimesCircle className="text-xl" />
                </button>
              </div>

              {/* MODAL FORM */}
              <form
                onSubmit={handleUpdatePost}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-6">

                  {/* CAPTION */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Post Caption
                    </label>

                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={4}
                      placeholder="Write your post caption..."
                      disabled={savingEdit}
                      className="w-full resize-none rounded-xl border border-gray-200 p-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
                    />

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {editContent.length} characters
                    </p>
                  </div>

                  {/* EXISTING MEDIA */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700">
                          Existing Media
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                          Remove files you no longer want in this post.
                        </p>
                      </div>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                        {existingMedia.length} remaining
                      </span>
                    </div>

                    {existingMedia.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
                        <FaImage className="mx-auto text-2xl text-gray-300" />
                        <p className="mt-2 text-sm text-gray-500">
                          No existing media attached.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {existingMedia.map((item) => (
                          <div
                            key={item._id}
                            className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
                          >
                            {item.type === "video" ? (
                              <video
                                src={item.url}
                                controls
                                preload="metadata"
                                className="h-36 w-full object-cover"
                              />
                            ) : (
                              <img
                                src={item.url}
                                alt="Existing media"
                                className="h-36 w-full object-cover"
                              />
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveExistingMedia(item._id)
                              }
                              disabled={savingEdit}
                              title="Remove this media"
                              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition hover:bg-red-700 disabled:opacity-50"
                            >
                              <FaTrash className="text-xs" />
                            </button>

                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1.5 text-xs font-medium text-white">
                              {item.type === "video" ? "Video" : "Image"}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* ADD NEW MEDIA */}
                  <div>
                    <div className="mb-3">
                      <h3 className="text-sm font-semibold text-gray-700">
                        Add New Media
                      </h3>
                      <p className="mt-1 text-xs text-gray-400">
                        Select new images or a video to attach.
                      </p>
                    </div>

                    <label
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-6 text-center transition hover:border-blue-400 hover:bg-blue-50 ${
                        savingEdit
                          ? "pointer-events-none opacity-50"
                          : ""
                      }`}
                    >
                      <div className="mb-3 rounded-full bg-blue-100 p-3">
                        <FaUpload className="text-xl text-blue-600" />
                      </div>

                      <p className="text-sm font-semibold text-blue-700">
                        Click to add media files
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        JPG, PNG, WEBP, GIF, MP4 or MOV
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Maximum 100 MB per file
                      </p>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime"
                        multiple
                        onChange={handleAddMedia}
                        disabled={savingEdit}
                        className="hidden"
                      />
                    </label>

                    {/* NEW MEDIA PREVIEWS */}
                    {newMedia.length > 0 && (
                      <div className="mt-4">
                        <div className="mb-3 flex items-center justify-between">
                          <h4 className="text-sm font-semibold text-gray-700">
                            New Files
                          </h4>

                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                            {newMedia.length} added
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {newMedia.map((item) => (
                            <div
                              key={item.id}
                              className="relative overflow-hidden rounded-xl border border-blue-200 bg-gray-100"
                            >
                              {item.file.type.startsWith("video/") ? (
                                <video
                                  src={item.preview}
                                  controls
                                  className="h-36 w-full object-cover"
                                />
                              ) : (
                                <img
                                  src={item.preview}
                                  alt={item.file.name}
                                  className="h-36 w-full object-cover"
                                />
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveNewMedia(item.id)
                                }
                                disabled={savingEdit}
                                title="Remove new file"
                                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition hover:bg-red-700 disabled:opacity-50"
                              >
                                <FaTrash className="text-xs" />
                              </button>

                              <div className="truncate bg-white px-2 py-2 text-xs text-gray-600">
                                {item.file.name}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* MEDIA LIMIT INFO */}
                    <div className="mt-3 rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-500">
                      <p>
                        <strong>Media limits:</strong>
                      </p>
                      <p>• Maximum 10 images per post.</p>
                      <p>• One video per post.</p>
                      <p>• Images and videos cannot be mixed.</p>
                    </div>
                  </div>

                  {/* SCHEDULED TIME */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Scheduled Date & Time
                    </label>

                    <input
                      type="datetime-local"
                      value={editScheduledTime}
                      min={toLocalDateTime(new Date())}
                      onChange={(e) =>
                        setEditScheduledTime(e.target.value)
                      }
                      required
                      disabled={savingEdit}
                      className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
                    />

                    <p className="mt-2 text-xs text-gray-400">
                      Choose a future date and time for publishing.
                    </p>
                  </div>

                  {/* ERROR */}
                  {editError && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <FaExclamationCircle className="mt-0.5 shrink-0" />
                      <span>{editError}</span>
                    </div>
                  )}
                </div>

                {/* MODAL FOOTER */}
                <div className="flex shrink-0 justify-end gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    onClick={handleCloseEdit}
                    disabled={savingEdit}
                    className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingEdit ? (
                      <>
                        <FaSpinner className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <FaEdit />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PostHistory;
