const { Firestore } = require("@google-cloud/firestore");

let _firestore;

function getFirestore() {
  if (!_firestore) {
    _firestore = new Firestore({ projectId: process.env.GCP_PROJECT_ID });
  }
  return _firestore;
}

module.exports = getFirestore;
