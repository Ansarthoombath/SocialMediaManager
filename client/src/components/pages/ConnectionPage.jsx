import React from 'react';
import FacebookPages from "./FacebookPages";

function ConnectionPage() {
  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">
        Social Media Connections
      </h1>

      <p className="mb-6 text-gray-500">
        Manage your connected social media accounts.
      </p>

      <FacebookPages />
    </div>
  );
}

export default ConnectionPage;