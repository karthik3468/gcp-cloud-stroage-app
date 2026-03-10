const express = require("express");
const { Storage } = require("@google-cloud/storage");
const authenticate = require("../middleware/auth");

const router = express.Router();
const storage = new Storage();
const BUCKET_NAME = process.env.GCP_BUCKET_NAME;

/**
 * POST /get-upload-url
 * Generates a GCS v4 signed URL for a PUT upload.
 * Returns the signed URL and the public file URL.
 */
router.post("/get-upload-url", authenticate, async (req, res) => {
  try {
    const { filename, contentType } = req.body;

    if (!filename) {
      return res.status(400).json({ error: "filename is required." });
    }

    if (!BUCKET_NAME) {
      return res.status(500).json({ error: "Server storage is not configured." });
    }

    const userId = req.user.uid;
    const timestamp = Date.now();
    // Sanitize filename to prevent path traversal
    const safeName = filename.replace(/[^a-zA-Z0-9._\-\s]/g, "_");
    const filePath = `users/${userId}/${timestamp}_${safeName}`;
    const mimeType = contentType || "application/octet-stream";

    const options = {
      version: "v4",
      action: "write",
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
      contentType: mimeType,
    };

    const [signedUrl] = await storage
      .bucket(BUCKET_NAME)
      .file(filePath)
      .getSignedUrl(options);

    const fileUrl = `https://storage.googleapis.com/${BUCKET_NAME}/${filePath}`;

    res.json({ signedUrl, fileUrl, filePath });
  } catch (err) {
    console.error("Error generating signed URL:", err);
    res.status(500).json({ error: "Failed to generate upload URL." });
  }
});

module.exports = router;
