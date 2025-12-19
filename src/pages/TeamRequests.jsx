import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Users,
  Check,
  X,
  Mail,
  Clock,
  AlertCircle,
  UserPlus,
  MessageSquare,
} from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { teamAPI } from '../services/api';
import { useAuthStore } from '../store';
import { format } from 'date-fns';

export default function TeamRequests() {
  const { user } = useAuthStore();
  const [requests, setRequests] = useState({
    received: [],
    sent: [],
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('received');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await teamAPI.getJoinRequests();
      setRequests(response.data);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
      toast.error('Failed to load join requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    setActionLoading(true);
    try {
      await teamAPI.acceptJoinRequest(requestId);
      toast.success('Request accepted! Member added to team');
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectRequest = async (requestId, reason = '') => {
    setActionLoading(true);
    try {
      await teamAPI.rejectJoinRequest(requestId, { reason });
      toast.success('Request rejected');
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRequest = async (requestId) => {
    setActionLoading(true);
    try {
      await teamAPI.cancelJoinRequest(requestId);
      toast.success('Request cancelled');
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel request');
    } finally {
      setActionLoading(false);
    }
  };

  const viewRequestDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'accepted':
        return 'success';
      case 'rejected':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-dark-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-dark-900 mb-2">
            Team Join Requests
          </h1>
          <p className="text-dark-600">
            Manage requests to join your teams or track your sent requests
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-dark-200">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('received')}
              className={`pb-4 px-2 font-semibold transition-colors relative ${
                activeTab === 'received'
                  ? 'text-primary-600'
                  : 'text-dark-600 hover:text-dark-900'
              }`}
            >
              Received Requests
              {requests.received.filter(r => r.status === 'pending').length > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-primary-600 text-white text-xs rounded-full">
                  {requests.received.filter(r => r.status === 'pending').length}
                </span>
              )}
              {activeTab === 'received' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('sent')}
              className={`pb-4 px-2 font-semibold transition-colors relative ${
                activeTab === 'sent'
                  ? 'text-primary-600'
                  : 'text-dark-600 hover:text-dark-900'
              }`}
            >
              Sent Requests
              {requests.sent.filter(r => r.status === 'pending').length > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-secondary-600 text-white text-xs rounded-full">
                  {requests.sent.filter(r => r.status === 'pending').length}
                </span>
              )}
              {activeTab === 'sent' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"
                />
              )}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 skeleton rounded-xl" />
            ))}
          </div>
        ) : (
          <>
            {/* Received Requests Tab */}
            {activeTab === 'received' && (
              <div className="space-y-4">
                {requests.received.length === 0 ? (
                  <Card>
                    <div className="text-center py-12">
                      <Mail className="w-16 h-16 mx-auto mb-4 text-dark-400" />
                      <h3 className="text-xl font-semibold mb-2">No requests yet</h3>
                      <p className="text-dark-600">
                        You haven't received any join requests for your teams
                      </p>
                    </div>
                  </Card>
                ) : (
                  requests.received.map((request) => (
                    <motion.div
                      key={request._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Card>
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-lg font-semibold text-primary-600">
                                {request.user.fullName.charAt(0)}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-lg font-bold">{request.user.fullName}</h3>
                                <Badge variant={getStatusColor(request.status)}>
                                  {request.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-dark-600 mb-2">
                                @{request.user.username} • {request.user.institution || 'No institution'}
                              </p>
                              <p className="text-sm text-dark-600 mb-3">
                                <strong>Team:</strong>{' '}
                                <Link
                                  to={`/teams/${request.team._id}`}
                                  className="text-primary-600 hover:underline"
                                >
                                  {request.team.teamName}
                                </Link>
                                {' • '}
                                <strong>Hackathon:</strong> {request.team.hackathon.title}
                              </p>
                              {request.message && (
                                <div className="p-3 bg-dark-50 rounded-lg mb-3">
                                  <p className="text-sm text-dark-700">{request.message}</p>
                                </div>
                              )}
                              <p className="text-xs text-dark-500">
                                Requested {format(new Date(request.createdAt), 'MMM dd, yyyy • HH:mm')}
                              </p>
                            </div>
                          </div>
                        </div>

                        {request.status === 'pending' && (
                          <div className="flex gap-3">
                            <Button
                              onClick={() => handleAcceptRequest(request._id)}
                              loading={actionLoading}
                              size="sm"
                              icon={Check}
                              variant="primary"
                            >
                              Accept
                            </Button>
                            <Button
                              onClick={() => handleRejectRequest(request._id)}
                              loading={actionLoading}
                              size="sm"
                              icon={X}
                              variant="danger"
                            >
                              Reject
                            </Button>
                            <Button
                              onClick={() => viewRequestDetails(request)}
                              size="sm"
                              variant="ghost"
                            >
                              View Profile
                            </Button>
                          </div>
                        )}

                        {request.status === 'rejected' && request.rejectionReason && (
                          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">
                              <strong>Rejection Reason:</strong> {request.rejectionReason}
                            </p>
                          </div>
                        )}
                      </Card>
                    </motion.div>
                  ))
                )}
              </div>
            )}

            {/* Sent Requests Tab */}
            {activeTab === 'sent' && (
              <div className="space-y-4">
                {requests.sent.length === 0 ? (
                  <Card>
                    <div className="text-center py-12">
                      <Users className="w-16 h-16 mx-auto mb-4 text-dark-400" />
                      <h3 className="text-xl font-semibold mb-2">No requests sent</h3>
                      <p className="text-dark-600 mb-6">
                        You haven't sent any join requests yet
                      </p>
                      <Link to="/hackathons">
                        <Button icon={UserPlus}>Browse Hackathons</Button>
                      </Link>
                    </div>
                  </Card>
                ) : (
                  requests.sent.map((request) => (
                    <motion.div
                      key={request._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Card>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-lg font-bold">{request.team.teamName}</h3>
                              <Badge variant={getStatusColor(request.status)}>
                                {request.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-dark-600 mb-2">
                              <strong>Hackathon:</strong> {request.team.hackathon.title}
                            </p>
                            <p className="text-sm text-dark-600 mb-2">
                              <strong>Team Leader:</strong> {request.team.leader.fullName}
                            </p>
                            {request.message && (
                              <div className="p-3 bg-dark-50 rounded-lg mb-3">
                                <p className="text-sm text-dark-700">{request.message}</p>
                              </div>
                            )}
                            <p className="text-xs text-dark-500 mb-3">
                              Sent {format(new Date(request.createdAt), 'MMM dd, yyyy • HH:mm')}
                            </p>

                            {request.status === 'pending' && (
                              <div className="flex items-center gap-2 text-sm text-accent-700">
                                <Clock className="w-4 h-4" />
                                Waiting for team leader's response
                              </div>
                            )}

                            {request.status === 'accepted' && (
                              <div className="flex items-center gap-2 text-sm text-green-700">
                                <Check className="w-4 h-4" />
                                You're now a member of this team!
                              </div>
                            )}

                            {request.status === 'rejected' && (
                              <div className="p-3 bg-red-50 border border-red-200 rounded-lg mt-2">
                                <div className="flex items-center gap-2 text-sm text-red-700 mb-1">
                                  <X className="w-4 h-4" />
                                  Request was rejected
                                </div>
                                {request.rejectionReason && (
                                  <p className="text-sm text-red-600">
                                    <strong>Reason:</strong> {request.rejectionReason}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          {request.status === 'pending' && (
                            <Button
                              onClick={() => handleCancelRequest(request._id)}
                              loading={actionLoading}
                              size="sm"
                              variant="outline"
                            >
                              Cancel
                            </Button>
                          )}

                          {request.status === 'accepted' && (
                            <Link to={`/teams/${request.team._id}`}>
                              <Button size="sm" variant="primary">
                                View Team
                              </Button>
                            </Link>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Request Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="User Profile"
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-2xl font-semibold text-primary-600">
                  {selectedRequest.user.fullName.charAt(0)}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold">{selectedRequest.user.fullName}</h3>
                <p className="text-dark-600">@{selectedRequest.user.username}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-sm text-dark-600">Email:</span>
                <p className="font-medium">{selectedRequest.user.email}</p>
              </div>
              {selectedRequest.user.institution && (
                <div>
                  <span className="text-sm text-dark-600">Institution:</span>
                  <p className="font-medium">{selectedRequest.user.institution}</p>
                </div>
              )}
              {selectedRequest.user.profile?.skills && selectedRequest.user.profile.skills.length > 0 && (
                <div>
                  <span className="text-sm text-dark-600">Skills:</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedRequest.user.profile.skills.map((skill, idx) => (
                      <Badge key={idx} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
