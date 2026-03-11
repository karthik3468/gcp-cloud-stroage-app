import React from "react";
import { useAuth } from "../context/AuthContext";

function Navbar({ files }) {
  const { user, logout } = useAuth();

  const totalSize = (files || []).reduce((sum, f) => sum + (f.size || 0), 0);

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">☁️</span>
        <span className="navbar-title">CloudStore</span>
      </div>
      <div className="navbar-user">
        {files && files.length > 0 && (
          <span className="storage-used" title="Total storage used">
            {formatSize(totalSize)} used
          </span>
        )}
        <span className="user-email" title={user?.email}>
          {user?.fullName || user?.email}
        </span>
        <button onClick={handleLogout} className="btn btn-logout">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
