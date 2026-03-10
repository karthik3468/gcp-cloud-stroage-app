import React, { useState, useRef } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:8080";

function FileUpload() {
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
      const user = auth.currentUser;
      if (!user) throw new Error("You must be logged in to upload files.");

      // Step 1: Get signed URL from backend
      const token = await user.getIdToken();
      const response = await axios.post(
        `${BACKEND_URL}/get-upload-url`,
        { filename: file.name, contentType: file.type || "application/octet-stream" },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const { signedUrl, fileUrl, filePath } = response.data;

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

      // Step 3: Save file metadata to Firestore
      await addDoc(collection(db, "files"), {
        userId: user.uid,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        fileUrl,
        filePath,
        uploadedAt: serverTimestamp(),
      });

      setSuccess(`"${file.name}" uploaded successfully!`);
      setFile(null);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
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
