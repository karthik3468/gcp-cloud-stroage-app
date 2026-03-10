const express = require("express");
const { Storage } = require("@google-cloud/storage");
const admin = require("firebase-admin");
const authenticate = require("../middleware/auth");

const router = express.Router();
const storage = new Storage();
const BUCKET_NAME = process.env.GCP_BUCKET_NAME;

/**
 * DELETE /files/:fileId
 * Deletes a file from GCS and its metadata document from Firestore.
 * Only the file owner can delete their files.
 */
router.delete("/files/:fileId", authenticate, async (req, res) => {
  try {
    const { fileId } = req.params;

    if (!BUCKET_NAME) {
      return res.status(500).json({ error: "Server storage is not configured." });
    }

    const db = admin.firestore();
    const fileRef = db.collection("files").doc(fileId);
    const fileDoc = await fileRef.get();

    if (!fileDoc.exists) {
      return res.status(404).json({ error: "File not found." });
    }

    const fileData = fileDoc.data();

    // Ensure the file belongs to the authenticated user
    if (fileData.userId !== req.user.uid) {
      return res.status(403).json({ error: "Access denied." });
    }

    // Delete from GCS
    if (fileData.filePath) {
      try {
        await storage.bucket(BUCKET_NAME).file(fileData.filePath).delete();
      } catch (gcsErr) {
        // Log but continue — the GCS file may already be gone
        console.warn("GCS delete warning:", gcsErr.message);
      }
    }

    // Delete from Firestore
    await fileRef.delete();

    res.json({ success: true, message: "File deleted successfully." });
  } catch (err) {
    console.error("Error deleting file:", err);
    res.status(500).json({ error: "Failed to delete file." });
  }
});

module.exports = router;
