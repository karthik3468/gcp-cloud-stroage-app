import React, { useState, useRef } from "react";
import axios from "axios";
import api from "../api";

function FileUpload({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setError("");
      setSuccess("");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      setFile(dropped);
      setError("");
      setSuccess("");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    setUploading(true);
    setProgress(0);
    setError("");
    setSuccess("");

    try {
      // Step 1: Get signed URL from backend (JWT token is attached by api interceptor)
      const response = await api.post("/api/get-upload-url", {
        filename: file.name,
        contentType: file.type || "application/octet-stream",
        size: file.size,
      });

      const { signedUrl } = response.data;

      // Step 2: Upload file directly to GCS via signed URL
      await axios.put(signedUrl, file, {
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
        onUploadProgress: (progressEvent) => {
          const pct = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(pct);
        },
      });

      setSuccess(`"${file.name}" uploaded successfully!`);
      setFile(null);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (onUploaded) onUploaded();
    } catch (err) {
      console.error("Upload error:", err);
      setError(
        err.response?.data?.error ||
          err.message ||
          "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-section">
      <div
        className={`upload-dropzone ${file ? "has-file" : ""}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="*/*"
          onChange={handleFileChange}
          style={{ display: "none" }}
          disabled={uploading}
        />
        {file ? (
          <div className="selected-file">
            <span className="file-icon">📄</span>
            <div className="file-details">
              <span className="file-name">{file.name}</span>
              <span className="file-size">{formatFileSize(file.size)}</span>
            </div>
            <button
              className="remove-file"
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              disabled={uploading}
              aria-label="Remove selected file"
            >
              ✕
            </button>
          </div>
        ) : (
          <div className="dropzone-placeholder">
            <span className="upload-icon">⬆️</span>
            <p>Drag &amp; drop a file here, or click to select</p>
            <span className="upload-hint">Supports all file types</span>
          </div>
        )}
      </div>

      {uploading && (
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
          <span className="progress-text">{progress}%</span>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <button
        onClick={handleUpload}
        className="btn btn-primary btn-upload"
        disabled={!file || uploading}
      >
        {uploading ? (
          <>
            <span className="btn-spinner"></span> Uploading...
          </>
        ) : (
          "Upload File"
        )}
      </button>
    </div>
  );
}

export default FileUpload;
