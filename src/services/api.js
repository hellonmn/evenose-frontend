import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    } else if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else {
      toast.error('An error occurred. Please try again.');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.put(`/auth/reset-password/${token}`, data),
  searchUsers: (params) => api.get('/auth/search', { params }),
  getNotifications: () => api.get('/auth/notifications'),
  markNotificationRead: (id) => api.put(`/auth/notifications/${id}/read`),
  markAllNotificationsRead: () => api.put('/auth/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/auth/notifications/${id}`),
};

// Hackathon API
export const hackathonAPI = {
  getAll: (params) => api.get('/hackathons', { params }),
  getById: (id) => api.get(`/hackathons/${id}`),
  create: (data) => api.post('/hackathons', data),
  update: (id, data) => api.put(`/hackathons/${id}`, data),
  delete: (id) => api.delete(`/hackathons/${id}`),
  getMyHackathons: () => api.get('/hackathons/my/organized'),
  getMyCoordinations: () => api.get('/hackathons/my/coordinations'),
  getCoordinatorInvitations: () => api.get('/hackathons/coordinator-invitations'),
  inviteCoordinator: (id, data) => api.post(`/hackathons/${id}/coordinators/invite`, data),
  acceptCoordinatorInvitation: (token, data) => api.post(`/hackathons/coordinators/accept/${token}`, data),
  declineCoordinatorInvitation: (id) => api.post(`/hackathons/coordinators/decline/${id}`),
  updateCoordinatorPermissions: (hackathonId, userId, data) => 
    api.put(`/hackathons/${hackathonId}/coordinators/${userId}/permissions`, data),
  inviteJudge: (id, data) => api.post(`/hackathons/${id}/judges/invite`, data),
  acceptJudgeInvitation: (token, data) => api.post(`/hackathons/judges/accept/${token}`, data),
  getAnalytics: (id, params) => api.get(`/hackathons/${id}/analytics`, { params }),
  exportAnalytics: (id) => api.get(`/hackathons/${id}/analytics/export`, { responseType: 'blob' }),
};

// Team API
export const teamAPI = {
  register: (data) => api.post('/teams/register', data),
  getByHackathon: (hackathonId, params) => api.get(`/teams/hackathon/${hackathonId}`, { params }),
  getById: (id) => api.get(`/teams/${id}`),
  update: (id, data) => api.put(`/teams/${id}`, data),
  getMyTeams: () => api.get('/teams/my'),
  checkIn: (id) => api.post(`/teams/${id}/checkin`),
  checkInMember: (teamId, memberId) => api.post(`/teams/${teamId}/members/${memberId}/checkin`),
  assign: (id, data) => api.put(`/teams/${id}/assign`, data),
  submit: (id, data) => api.post(`/teams/${id}/submit`, data),
  score: (id, data) => api.post(`/teams/${id}/score`, data),
  eliminate: (id, data) => api.post(`/teams/${id}/eliminate`, data),
  getLeaderboard: (hackathonId, params) => api.get(`/teams/hackathon/${hackathonId}/leaderboard`, { params }),
  
  // Join Requests
  requestToJoin: (teamId, data) => api.post(`/teams/${teamId}/join-request`, data),
  getJoinRequests: () => api.get('/teams/join-requests'),
  acceptJoinRequest: (requestId) => api.post(`/teams/join-requests/${requestId}/accept`),
  rejectJoinRequest: (requestId, data) => api.post(`/teams/join-requests/${requestId}/reject`, data),
  cancelJoinRequest: (requestId) => api.delete(`/teams/join-requests/${requestId}`),
  
  // Team Management
  updateTeamSettings: (id, data) => api.put(`/teams/${id}/settings`, data),
  inviteMember: (id, data) => api.post(`/teams/${id}/invite`, data),
  removeMember: (teamId, memberId) => api.delete(`/teams/${teamId}/members/${memberId}`),
  leaveTeam: (id) => api.post(`/teams/${id}/leave`),
  transferLeadership: (teamId, memberId) => api.put(`/teams/${teamId}/transfer-leadership`, { newLeader: memberId }),
};

// Payment API
export const paymentAPI = {
  getSubscriptionPlans: () => api.get('/payments/subscription-plans'),
  createHackathonOrder: (data) => api.post('/payments/hackathon/create-order', data),
  verifyHackathonPayment: (data) => api.post('/payments/hackathon/verify', data),
  subscribe: (data) => api.post('/payments/subscribe', data),
  cancelSubscription: () => api.post('/payments/subscription/cancel'),
  getPaymentHistory: () => api.get('/payments/history'),
  requestRefund: (paymentId, data) => api.post(`/payments/${paymentId}/refund`, data),
};

// Judge API
export const judgeAPI = {
  getAssignedHackathons: () => api.get('/judge/hackathons'),
  getTeamsForJudging: (hackathonId, roundId) => 
    api.get(`/judge/hackathons/${hackathonId}/rounds/${roundId}/teams`),
  submitScores: (teamId, data) => api.post(`/judge/teams/${teamId}/score`, data),
  updateScores: (scoreId, data) => api.put(`/judge/scores/${scoreId}`, data),
  getMyScores: (hackathonId) => api.get(`/judge/hackathons/${hackathonId}/my-scores`),
};

// Coordinator API
export const coordinatorAPI = {
  getAssignedHackathons: () => api.get('/coordinator/hackathons'),
  getTeams: (hackathonId, params) => api.get(`/coordinator/hackathons/${hackathonId}/teams`, { params }),
  bulkCheckIn: (hackathonId, data) => api.post(`/coordinator/hackathons/${hackathonId}/bulk-checkin`, data),
  exportTeams: (hackathonId) => api.get(`/coordinator/hackathons/${hackathonId}/teams/export`, { responseType: 'blob' }),
  sendAnnouncement: (hackathonId, data) => api.post(`/coordinator/hackathons/${hackathonId}/announcement`, data),
};

export default api;
