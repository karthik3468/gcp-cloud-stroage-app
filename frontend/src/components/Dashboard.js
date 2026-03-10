import React, { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import Navbar from "./Navbar";
import FileUpload from "./FileUpload";
import FileCard from "./FileCard";

function Dashboard() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "files"),
      where("userId", "==", user.uid),
      orderBy("uploadedAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fileList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setFiles(fileList);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching files:", err);
        setError("Failed to load files. Please refresh the page.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleFileDeleted = (fileId) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>My Files</h2>
          <span className="file-count">{files.length} file{files.length !== 1 ? "s" : ""}</span>
        </div>

        <FileUpload />

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading your files...</p>
          </div>
        ) : files.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <h3>No files yet</h3>
            <p>Upload your first file using the button above to get started.</p>
          </div>
        ) : (
          <div className="files-grid">
            {files.map((file) => (
              <FileCard
                key={file.id}
                file={file}
                onDeleted={handleFileDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
