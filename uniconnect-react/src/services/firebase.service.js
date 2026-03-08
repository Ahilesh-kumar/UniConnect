// Firebase Storage and Firestore Services
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
import {
    collection, doc, addDoc, updateDoc, deleteDoc,
    getDocs, query, where, orderBy, limit,
    onSnapshot, serverTimestamp
} from 'firebase/firestore'
import { db, storage } from '../config/firebase'

// =====================================================
// STORAGE SERVICES
// =====================================================

/**
 * Upload a file to Firebase Storage
 * @param {File} file - The file to upload
 * @param {string} path - Storage path (e.g., 'materials/course123/file.pdf')
 * @param {function} onProgress - Progress callback (optional)
 * @returns {Promise<{url: string, path: string}>}
 */
export async function uploadFile(file, path) {
    const storageRef = ref(storage, path)

    try {
        const snapshot = await uploadBytes(storageRef, file)
        const downloadURL = await getDownloadURL(snapshot.ref)

        return {
            success: true,
            url: downloadURL,
            path: path,
            name: file.name,
            size: file.size,
            type: file.type
        }
    } catch (error) {
        console.error('Upload error:', error)
        return { success: false, error: error.message }
    }
}

/**
 * Delete a file from Firebase Storage
 * @param {string} path - Storage path of the file
 */
export async function deleteFile(path) {
    const storageRef = ref(storage, path)

    try {
        await deleteObject(storageRef)
        return { success: true }
    } catch (error) {
        console.error('Delete error:', error)
        return { success: false, error: error.message }
    }
}

/**
 * Upload profile image
 * @param {File} file - Image file
 * @param {string} userId - User ID
 */
export async function uploadProfileImage(file, userId) {
    const path = `profiles/${userId}/avatar_${Date.now()}`
    return uploadFile(file, path)
}

/**
 * Upload course material
 * @param {File} file - Material file
 * @param {string} courseId - Course ID
 * @param {string} uploaderId - Uploader user ID
 */
export async function uploadMaterial(file, courseId) {
    const path = `materials/${courseId}/${Date.now()}_${file.name}`
    return uploadFile(file, path)
}

// =====================================================
// FIRESTORE SERVICES - MATERIALS
// =====================================================

/**
 * Save material metadata to Firestore
 */
export async function saveMaterialToFirestore(materialData) {
    try {
        const docRef = await addDoc(collection(db, 'materials'), {
            ...materialData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        })
        return { success: true, id: docRef.id }
    } catch (error) {
        console.error('Save material error:', error)
        return { success: false, error: error.message }
    }
}

/**
 * Get materials for a course
 */
export async function getMaterialsByCourse(courseId) {
    try {
        const q = query(
            collection(db, 'materials'),
            where('courseId', '==', courseId),
            orderBy('createdAt', 'desc')
        )
        const snapshot = await getDocs(q)
        const materials = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        return { success: true, materials }
    } catch (error) {
        console.error('Get materials error:', error)
        return { success: false, error: error.message, materials: [] }
    }
}

/**
 * Delete a material
 */
export async function deleteMaterial(materialId, storagePath) {
    try {
        // Delete from Firestore
        await deleteDoc(doc(db, 'materials', materialId))
        // Delete from Storage
        if (storagePath) {
            await deleteFile(storagePath)
        }
        return { success: true }
    } catch (error) {
        return { success: false, error: error.message }
    }
}

// =====================================================
// FIRESTORE SERVICES - REAL-TIME MESSAGES
// =====================================================

/**
 * Subscribe to messages for a conversation
 * @param {string} conversationId - Conversation ID
 * @param {function} callback - Callback when messages change
 * @returns {function} Unsubscribe function
 */
export function subscribeToMessages(conversationId, callback) {
    const q = query(
        collection(db, 'messages'),
        where('conversationId', '==', conversationId),
        orderBy('createdAt', 'asc')
    )

    return onSnapshot(q, (snapshot) => {
        const messages = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate?.() || new Date()
        }))
        callback(messages)
    })
}

/**
 * Send a message
 */
export async function sendFirebaseMessage(conversationId, senderId, content) {
    try {
        const docRef = await addDoc(collection(db, 'messages'), {
            conversationId,
            senderId,
            content,
            createdAt: serverTimestamp(),
            read: false
        })
        return { success: true, id: docRef.id }
    } catch (error) {
        return { success: false, error: error.message }
    }
}

/**
 * Subscribe to notifications
 */
export function subscribeToNotifications(userId, callback) {
    const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId),
        where('read', '==', false),
        orderBy('createdAt', 'desc'),
        limit(20)
    )

    return onSnapshot(q, (snapshot) => {
        const notifications = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate?.() || new Date()
        }))
        callback(notifications)
    })
}

/**
 * Mark notification as read
 */
export async function markNotificationRead(notificationId) {
    try {
        await updateDoc(doc(db, 'notifications', notificationId), {
            read: true,
            readAt: serverTimestamp()
        })
        return { success: true }
    } catch (error) {
        return { success: false, error: error.message }
    }
}
