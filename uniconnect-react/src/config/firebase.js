// Firebase configuration for React
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
    apiKey: "AIzaSyCkz44qNIq9wJ5v4Sj0WuyMgNk-xFpoGvM",
    authDomain: "uniconnect-app-9ba0a.firebaseapp.com",
    projectId: "uniconnect-app-9ba0a",
    storageBucket: "uniconnect-app-9ba0a.firebasestorage.app",
    messagingSenderId: "477119580598",
    appId: "1:477119580598:web:c3f360b34a7a57008b1917",
    measurementId: "G-59XJ4N77FD"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Export Firebase services
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)

export default app
