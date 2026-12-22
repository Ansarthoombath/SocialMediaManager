import React, { useEffect, useState } from "react";
import { FaFacebook, FaCheckCircle } from "react-icons/fa";

const FacebookPages = () => {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/facebook/pages",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch Pages");
        }

        setPages(data.pages || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPages();
  }, []);

  if (loading) {
    return <p className="p-4">Loading connected Pages...</p>;
  }

  if (error) {
    return <p className="p-4 text-red-500">{error}</p>;
  }

  return (
    <div className="p-6">
      <h2 className="mb-5 text-xl font-bold">
        Connected Facebook Pages
      </h2>

      {pages.length === 0 ? (
        <p>No Facebook Pages connected yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pages.map((page) => (
            <div
              key={page._id}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <FaFacebook className="text-3xl text-blue-600" />

                <div>
                  <h3 className="font-semibold text-gray-800">
                    {page.pageName}
                  </h3>

                  <p className="text-sm text-gray-500">
                    Page ID: {page.pageId}
                  </p>
                </div>
              </div>

              <span className="flex items-center gap-1 text-sm text-green-600">
                <FaCheckCircle />
                Connected
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FacebookPages;