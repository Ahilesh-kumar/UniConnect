import { createContext, useContext, useState, useEffect } from 'react'
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile as firebaseUpdateProfile
} from 'firebase/auth'
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore'
import { auth, db } from '../config/firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [demoMode, _setDemoMode] = useState(false)

    // Listen for Firebase auth state changes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // User is signed in - fetch profile from Firestore
                try {
                    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
                    if (userDoc.exists()) {
                        const userData = userDoc.data()
                        setUser({
                            id: firebaseUser.uid,
                            email: firebaseUser.email,
                            name: userData.name || firebaseUser.displayName || firebaseUser.email.split('@')[0],
                            role: userData.role || 'student',
                            avatar: userData.avatar || firebaseUser.photoURL,
                            ...userData
                        })
                    } else {
                        // No Firestore profile yet - create basic user object
                        setUser({
                            id: firebaseUser.uid,
                            email: firebaseUser.email,
                            name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                            role: 'student'
                        })
                    }
                } catch (error) {
                    console.error('Error fetching user profile:', error)
                    // Fallback to basic user info
                    setUser({
                        id: firebaseUser.uid,
                        email: firebaseUser.email,
                        name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                        role: 'student'
                    })
                }
            } else {
                // User is signed out
                setUser(null)
            }
            setLoading(false)
        })

        return () => unsubscribe()
    }, [])

    const login = async (email, password) => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password)
            // User state will be updated by onAuthStateChanged listener
            return userCredential.user
        } catch (error) {
            // Handle specific Firebase auth errors
            let message = 'Login failed'
            switch (error.code) {
                case 'auth/user-not-found':
                    message = 'No account found with this email'
                    break
                case 'auth/wrong-password':
                    message = 'Incorrect password'
                    break
                case 'auth/invalid-email':
                    message = 'Invalid email address'
                    break
                case 'auth/too-many-requests':
                    message = 'Too many attempts. Please try again later'
                    break
                case 'auth/invalid-credential':
                    message = 'Invalid email or password'
                    break
                default:
                    message = error.message
            }
            throw new Error(message)
        }
    }

    const signup = async (email, password, name, options = {}) => {
        try {
            // Create Firebase auth user
            const userCredential = await createUserWithEmailAndPassword(auth, email, password)
            const firebaseUser = userCredential.user

            // Update display name in Firebase Auth
            await firebaseUpdateProfile(firebaseUser, { displayName: name })

            // Create user profile in Firestore
            const userProfile = {
                name,
                email,
                role: options.role || 'student',
                institutionId: options.institutionId || null,
                graduationYear: options.graduationYear || null,
                major: options.major || null,
                department: options.department || null,
                company: options.company || null,
                createdAt: new Date().toISOString(),
                avatar: null
            }

            await setDoc(doc(db, 'users', firebaseUser.uid), userProfile)

            // Return user object (onAuthStateChanged will also update state)
            return { id: firebaseUser.uid, ...userProfile }
        } catch (error) {
            let message = 'Signup failed'
            switch (error.code) {
                case 'auth/email-already-in-use':
                    message = 'An account with this email already exists'
                    break
                case 'auth/weak-password':
                    message = 'Password should be at least 6 characters'
                    break
                case 'auth/invalid-email':
                    message = 'Invalid email address'
                    break
                default:
                    message = error.message
            }
            throw new Error(message)
        }
    }

    const logout = async () => {
        try {
            await signOut(auth)
            // User state will be cleared by onAuthStateChanged listener
        } catch (error) {
            console.error('Logout error:', error)
            throw error
        }
    }

    const updateProfile = async (updates) => {
        if (!user || !auth.currentUser) return null

        try {
            // Update Firestore profile
            await updateDoc(doc(db, 'users', auth.currentUser.uid), updates)

            // Update local state
            const updatedUser = { ...user, ...updates }
            setUser(updatedUser)
            return updatedUser
        } catch (error) {
            console.error('Profile update error:', error)
            throw error
        }
    }

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            demoMode,
            login,
            signup,
            logout,
            updateProfile
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
