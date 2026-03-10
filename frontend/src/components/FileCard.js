import React, { useState } from "react";
import { doc, deleteDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:8080";

const FILE_ICONS = {
  "application/pdf": "📄",
  "application/zip": "🗜️",
  "application/x-zip-compressed": "🗜️",
  "application/msword": "📝",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "📝",
  "application/vnd.ms-excel": "📊",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "📊",
  "application/vnd.ms-powerpoint": "📊",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "📊",
  "text/plain": "📃",
  "text/html": "🌐",
  "text/css": "🎨",
  "application/javascript": "⚙️",
  "application/json": "⚙️",
  default: "📁",
};

function getFileIcon(type) {
  if (type.startsWith("image/")) return "🖼️";
  if (type.startsWith("video/")) return "🎬";
  if (type.startsWith("audio/")) return "🎵";
  return FILE_ICONS[type] || FILE_ICONS.default;
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(timestamp) {
  if (!timestamp) return "Unknown date";
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function FileCard({ file, onDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const isImage = file.type && file.type.startsWith("image/");
  const isVideo = file.type && file.type.startsWith("video/");

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${file.name}"?`)) {
      return;
    }

    setDeleting(true);
    setError("");
    try {
      const token = await auth.currentUser.getIdToken();
      await axios.delete(`${BACKEND_URL}/files/${file.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await deleteDoc(doc(db, "files", file.id));
      onDeleted(file.id);
    } catch (err) {
      console.error("Delete error:", err);
      setError(err.response?.data?.error || "Failed to delete file.");
      setDeleting(false);
    }
  };

  const handleDownload = async () => {
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await axios.get(
        `${BACKEND_URL}/files/${file.id}/download`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const link = document.createElement("a");
      link.href = response.data.signedUrl;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download error:", err);
      // Fallback to direct URL
      const link = document.createElement("a");
      link.href = file.fileUrl;
      link.download = file.name;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className={`file-card ${deleting ? "deleting" : ""}`}>
      <div className="file-preview">
        {isImage ? (
          <img
            src={file.fileUrl}
            alt={file.name}
            className="file-thumbnail"
            loading="lazy"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.nextSibling.style.display = "flex";
            }}
          />
        ) : isVideo ? (
          <video
            src={file.fileUrl}
            className="file-thumbnail"
            controls
            preload="metadata"
          />
        ) : (
          <div className="file-icon-preview">
            {getFileIcon(file.type || "")}
          </div>
        )}
        {isImage && (
          <div
            className="file-icon-preview"
            style={{ display: "none" }}
          >
            {getFileIcon(file.type || "")}
          </div>
        )}
      </div>

      <div className="file-info">
        <p className="file-name" title={file.name}>
          {file.name}
        </p>
        <p className="file-meta">
          {formatFileSize(file.size)} &bull; {formatDate(file.uploadedAt)}
        </p>
        {error && <p className="file-error">{error}</p>}
      </div>

      <div className="file-actions">
        <button
          onClick={handleDownload}
          className="btn btn-sm btn-outline"
          title="Download file"
          disabled={deleting}
        >
          ⬇️ Download
        </button>
        <button
          onClick={handleDelete}
          className="btn btn-sm btn-danger"
          title="Delete file"
          disabled={deleting}
        >
          {deleting ? "Deleting..." : "🗑️ Delete"}
        </button>
      </div>
    </div>
  );
}

export default FileCard;
