import React from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

function Navbar() {
  const user = auth.currentUser;

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">☁️</span>
        <span className="navbar-title">GCP Cloud Storage</span>
      </div>
      <div className="navbar-user">
        <span className="user-email" title={user?.email}>
          {user?.displayName || user?.email}
        </span>
        <button onClick={handleLogout} className="btn btn-logout">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
