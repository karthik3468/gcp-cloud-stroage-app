import React, { useEffect, useState, useCallback } from "react";
import api from "../api";
import Navbar from "./Navbar";
import FileUpload from "./FileUpload";
import FileCard from "./FileCard";

function Dashboard() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFiles = useCallback(async () => {
    try {
      const { data } = await api.get("/api/files");
      setFiles(data.files || []);
    } catch (err) {
      console.error("Error fetching files:", err);
      setError("Failed to load files. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const handleFileDeleted = (fileId) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  return (
    <div className="dashboard">
      <Navbar files={files} />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>My Files</h2>
          <span className="file-count">{files.length} file{files.length !== 1 ? "s" : ""}</span>
        </div>

        <FileUpload onUploaded={fetchFiles} />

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
