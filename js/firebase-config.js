// ========================================
// SMART PG FINDER - Firebase Configuration
// ========================================

// TODO: Replace with your Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyDemoKeyReplaceMeWithYourKey",
  authDomain: "smart-pg-finder.firebaseapp.com",
  projectId: "smart-pg-finder",
  storageBucket: "smart-pg-finder.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Export services
const auth = firebase.auth();
const db = firebase.firestore();

// Enable offline persistence
db.enablePersistence().catch(err => {
  if (err.code === 'failed-precondition') {
    console.warn('Firestore persistence failed: multiple tabs open');
  } else if (err.code === 'unimplemented') {
    console.warn('Firestore persistence not available in this browser');
  }
});

export { auth, db };
