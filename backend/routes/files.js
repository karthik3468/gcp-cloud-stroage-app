const express = require("express");
const { Storage } = require("@google-cloud/storage");
const getFirestore = require("../config/firestore");
const authenticate = require("../middleware/auth");

const router = express.Router();
const storage = new Storage();
const BUCKET_NAME = process.env.GCP_BUCKET_NAME;

/**
 * GET /api/files
 * Returns the authenticated user's file metadata from Firestore.
 */
router.get("/files", authenticate, async (req, res) => {
  try {
    const db = getFirestore();
    const snapshot = await db
      .collection("files")
      .where("userId", "==", req.user.id)
      .orderBy("uploadedAt", "desc")
      .get();

    const files = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ files });
  } catch (err) {
    console.error("Error fetching files:", err);
    res.status(500).json({ error: "Failed to fetch files." });
  }
});

/**
 * GET /api/files/:fileId/download
 * Returns a signed download URL for the specified file.
 */
router.get("/files/:fileId/download", authenticate, async (req, res) => {
  try {
    const { fileId } = req.params;

    if (!BUCKET_NAME) {
      return res.status(500).json({ error: "Server storage is not configured." });
    }

    const db = getFirestore();
    const fileDoc = await db.collection("files").doc(fileId).get();

    if (!fileDoc.exists) {
      return res.status(404).json({ error: "File not found." });
    }

    const fileData = fileDoc.data();

    // Ensure the file belongs to the authenticated user
    if (fileData.userId !== req.user.id) {
      return res.status(403).json({ error: "Access denied." });
    }

    const [signedUrl] = await storage
      .bucket(BUCKET_NAME)
      .file(fileData.filePath)
      .getSignedUrl({
        version: "v4",
        action: "read",
        expires: Date.now() + 60 * 60 * 1000, // 1 hour
      });

    res.json({ signedUrl });
  } catch (err) {
    console.error("Error generating download URL:", err);
    res.status(500).json({ error: "Failed to generate download URL." });
  }
});

module.exports = router;
