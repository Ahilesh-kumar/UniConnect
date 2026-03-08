/**
 * UniConnect API Service
 * Centralized API client for Flask backend communication
 */

const API_BASE_URL = 'http://localhost:5000/api';

// Helper to get auth token
const getToken = () => localStorage.getItem('uniconnect_token');

// Generic fetch wrapper with auth
async function apiRequest(endpoint, options = {}) {
    const token = getToken();

    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
        ...options,
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'API request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ==================== AUTH API ====================
export const authAPI = {
    async login(email, password) {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        if (data.token) {
            localStorage.setItem('uniconnect_token', data.token);
        }
        return data;
    },

    async register(userData) {
        const data = await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
        if (data.token) {
            localStorage.setItem('uniconnect_token', data.token);
        }
        return data;
    },

    async logout() {
        try {
            await apiRequest('/auth/logout', { method: 'POST' });
        } finally {
            localStorage.removeItem('uniconnect_token');
        }
    },

    async getCurrentUser() {
        return apiRequest('/auth/me');
    },

    async changePassword(currentPassword, newPassword) {
        return apiRequest('/auth/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword }),
        });
    },
};

// ==================== USERS API ====================
export const usersAPI = {
    async getUsers(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/users?${queryString}`);
    },

    async getUser(userId) {
        return apiRequest(`/users/${userId}`);
    },

    async updateProfile(profileData) {
        return apiRequest('/users/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData),
        });
    },

    async getAlumni(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/users/alumni?${queryString}`);
    },

    async addEducation(eduData) {
        return apiRequest('/users/education', {
            method: 'POST',
            body: JSON.stringify(eduData),
        });
    },

    async deleteEducation(eduId) {
        return apiRequest(`/users/education/${eduId}`, { method: 'DELETE' });
    },

    async updateEducation(eduId, eduData) {
        return apiRequest(`/users/education/${eduId}`, {
            method: 'PUT',
            body: JSON.stringify(eduData),
        });
    },

    async addExperience(expData) {
        return apiRequest('/users/experience', {
            method: 'POST',
            body: JSON.stringify(expData),
        });
    },

    async deleteExperience(expId) {
        return apiRequest(`/users/experience/${expId}`, { method: 'DELETE' });
    },

    async updateExperience(expId, expData) {
        return apiRequest(`/users/experience/${expId}`, {
            method: 'PUT',
            body: JSON.stringify(expData),
        });
    },
};

// ==================== MESSAGES API ====================
export const messagesAPI = {
    async getConversations() {
        return apiRequest('/messages/conversations');
    },

    async getConversationMessages(userId, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/messages/conversation/${userId}?${queryString}`);
    },

    async sendMessage(receiverId, content) {
        return apiRequest('/messages/send', {
            method: 'POST',
            body: JSON.stringify({ receiverId, content }),
        });
    },

    async getUnreadCount() {
        return apiRequest('/messages/unread-count');
    },
};

// ==================== EVENTS API ====================
export const eventsAPI = {
    async getEvents(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/events?${queryString}`);
    },

    async getUpcomingEvents(limit = 5) {
        return apiRequest(`/events/upcoming?limit=${limit}`);
    },

    async getEvent(eventId) {
        return apiRequest(`/events/${eventId}`);
    },

    async createEvent(eventData) {
        return apiRequest('/events', {
            method: 'POST',
            body: JSON.stringify(eventData),
        });
    },

    async updateEvent(eventId, eventData) {
        return apiRequest(`/events/${eventId}`, {
            method: 'PUT',
            body: JSON.stringify(eventData),
        });
    },

    async registerForEvent(eventId) {
        return apiRequest(`/events/${eventId}/register`, { method: 'POST' });
    },

    async unregisterFromEvent(eventId) {
        return apiRequest(`/events/${eventId}/unregister`, { method: 'POST' });
    },

    async getMyEvents() {
        return apiRequest('/events/my-events');
    },
};

// ==================== JOBS API ====================
export const jobsAPI = {
    async getJobs(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/jobs?${queryString}`);
    },

    async getRecentJobs(limit = 5) {
        return apiRequest(`/jobs/recent?limit=${limit}`);
    },

    async getJob(jobId) {
        return apiRequest(`/jobs/${jobId}`);
    },

    async createJob(jobData) {
        return apiRequest('/jobs', {
            method: 'POST',
            body: JSON.stringify(jobData),
        });
    },

    async updateJob(jobId, jobData) {
        return apiRequest(`/jobs/${jobId}`, {
            method: 'PUT',
            body: JSON.stringify(jobData),
        });
    },

    async deleteJob(jobId) {
        return apiRequest(`/jobs/${jobId}`, { method: 'DELETE' });
    },
};

// ==================== CAREER API ====================
export const careerAPI = {
    async getCareerPaths(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return apiRequest(`/career/paths?${queryString}`);
    },

    async getCareerPath(pathId) {
        return apiRequest(`/career/paths/${pathId}`);
    },

    async getMyProgress() {
        return apiRequest('/career/my-progress');
    },

    async startCareerPath(pathId) {
        return apiRequest(`/career/start/${pathId}`, { method: 'POST' });
    },

    async updateProgress(pathId, progressData) {
        return apiRequest(`/career/progress/${pathId}`, {
            method: 'PUT',
            body: JSON.stringify(progressData),
        });
    },

    async stopCareerPath(pathId) {
        return apiRequest(`/career/stop/${pathId}`, { method: 'DELETE' });
    },

    async getCategories() {
        return apiRequest('/career/categories');
    },
};

// ==================== SETTINGS API ====================
export const settingsAPI = {
    async getSettings() {
        return apiRequest('/settings');
    },

    async updateSettings(settings) {
        return apiRequest('/settings', {
            method: 'PUT',
            body: JSON.stringify(settings),
        });
    },

    async updateNotificationSettings(settings) {
        return apiRequest('/settings/notifications', {
            method: 'PUT',
            body: JSON.stringify(settings),
        });
    },

    async updatePrivacySettings(settings) {
        return apiRequest('/settings/privacy', {
            method: 'PUT',
            body: JSON.stringify(settings),
        });
    },
};

// ==================== NOTIFICATIONS API ====================
export const notificationsAPI = {
    async getNotifications() {
        return apiRequest('/notifications');
    },

    async markAsRead(notificationId) {
        return apiRequest(`/notifications/${notificationId}/read`, {
            method: 'PUT',
        });
    },

    async markAllAsRead() {
        return apiRequest('/notifications/read-all', {
            method: 'PUT',
        });
    },

    async deleteNotification(notificationId) {
        return apiRequest(`/notifications/${notificationId}`, {
            method: 'DELETE',
        });
    },

    async getUnreadCount() {
        return apiRequest('/notifications/unread-count');
    },
};

// ==================== FORUMS API ====================
export const forumsAPI = {
    async getTopics(category, search) {
        let queryString = '';
        const params = new URLSearchParams();
        if (category) params.append('category', category);
        if (search) params.append('search', search);

        if (params.toString()) {
            queryString = `?${params.toString()}`;
        }
        return apiRequest(`/forums/topics${queryString}`);
    },

    async createTopic(topicData) {
        return apiRequest('/forums/topics', {
            method: 'POST',
            body: JSON.stringify(topicData),
        });
    },

    async getTopic(topicId) {
        return apiRequest(`/forums/topics/${topicId}`);
    },

    async toggleLike(topicId) {
        return apiRequest(`/forums/topics/${topicId}/like`, {
            method: 'POST',
        });
    },

    async getReplies(topicId) {
        return apiRequest(`/forums/topics/${topicId}/replies`);
    },

    async addReply(topicId, content) {
        return apiRequest(`/forums/topics/${topicId}/replies`, {
            method: 'POST',
            body: JSON.stringify({ content }),
        });
    },
};

// ==================== GRADES API ====================
export const gradesAPI = {
    async getGrades() {
        return apiRequest('/grades/');
    },

    async addGrade(gradeData) {
        return apiRequest('/grades/', {
            method: 'POST',
            body: JSON.stringify(gradeData),
        });
    },

    async updateGrade(gradeId, updates) {
        return apiRequest(`/grades/${gradeId}`, {
            method: 'PUT',
            body: JSON.stringify(updates),
        });
    },

    async deleteGrade(gradeId) {
        return apiRequest(`/grades/${gradeId}`, {
            method: 'DELETE',
        });
    },

    async getCatalog() {
        return apiRequest('/grades/courses');
    },

    async addAssignment(gradeId, assignmentData) {
        return apiRequest(`/grades/${gradeId}/assignments`, {
            method: 'POST',
            body: JSON.stringify(assignmentData),
        });
    },

    async updateAssignment(assignmentId, updates) {
        return apiRequest(`/grades/assignments/${assignmentId}`, {
            method: 'PUT',
            body: JSON.stringify(updates),
        });
    },

    async deleteAssignment(assignmentId) {
        return apiRequest(`/grades/assignments/${assignmentId}`, {
            method: 'DELETE',
        });
    }
};

// ==================== TIMETABLE API ====================
export const timetableAPI = {
    async getTimetable(classId) {
        return apiRequest(`/timetable/${classId}`);
    },

    async addSlot(slotData) {
        return apiRequest('/timetable/', {
            method: 'POST',
            body: JSON.stringify(slotData),
        });
    },

    async updateSlot(slotId, updates) {
        return apiRequest(`/timetable/${slotId}`, {
            method: 'PUT',
            body: JSON.stringify(updates),
        });
    },

    async deleteSlot(slotId) {
        return apiRequest(`/timetable/${slotId}`, {
            method: 'DELETE',
        });
    }
};

// ==================== MATERIALS API ====================
export const materialsAPI = {
    async getStudentMaterials() {
        return apiRequest('/materials/student');
    },

    async getCourseMaterials(courseId) {
        return apiRequest(`/materials/course/${courseId}`);
    },

    // For teachers
    async getTeacherMaterials() {
        return apiRequest('/materials/teacher');
    },

    async deleteMaterial(materialId) {
        return apiRequest(`/materials/${materialId}`, { method: 'DELETE' });
    }
};

// ==================== PRODUCTIVITY API ====================
export const productivityAPI = {
    async getGoals() {
        return apiRequest('/productivity/goals');
    },

    async addGoal(goalData) {
        return apiRequest('/productivity/goals', {
            method: 'POST',
            body: JSON.stringify(goalData),
        });
    },

    async toggleGoal(goalId) {
        return apiRequest(`/productivity/goals/${goalId}/toggle`, {
            method: 'PUT',
        });
    },

    async getNotes() {
        return apiRequest('/productivity/notes');
    },

    async saveNote(noteData) {
        return apiRequest('/productivity/notes', {
            method: 'POST',
            body: JSON.stringify(noteData),
        });
    },

    async updateNote(noteId, noteData) {
        return apiRequest(`/productivity/notes/${noteId}`, {
            method: 'PUT',
            body: JSON.stringify(noteData),
        });
    },

    async deleteNote(noteId) {
        return apiRequest(`/productivity/notes/${noteId}`, {
            method: 'DELETE',
        });
    },

    async getDeadlines() {
        return apiRequest('/productivity/deadlines');
    },

    async addDeadline(deadlineData) {
        return apiRequest('/productivity/deadlines', {
            method: 'POST',
            body: JSON.stringify(deadlineData),
        });
    },
};

// ==================== HEALTH CHECK ====================
export async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        return response.ok;
    } catch {
        return false;
    }
}

export default {
    auth: authAPI,
    users: usersAPI,
    messages: messagesAPI,
    events: eventsAPI,
    jobs: jobsAPI,
    career: careerAPI,
    settings: settingsAPI,
    notifications: notificationsAPI,
    forums: forumsAPI,
    grades: gradesAPI,
    timetable: timetableAPI,
    materials: materialsAPI,
    productivity: productivityAPI,
    checkHealth: checkAPIHealth,
};
