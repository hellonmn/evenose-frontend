import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  Users,
  CheckCircle,
  XCircle,
  Upload,
  Award,
  Settings as SettingsIcon,
  UserPlus,
  UserMinus,
  ArrowLeft,
} from 'lucide-react';
import { teamAPI } from '../services/api';
import { useAuthStore } from '../store';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';

export default function TeamDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [submissionData, setSubmissionData] = useState({
    roundId: '',
    projectLink: '',
    videoLink: '',
    description: '',
  });
  const [newMemberEmail, setNewMemberEmail] = useState('');

  useEffect(() => {
    fetchTeam();
  }, [id]);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const response = await teamAPI.getById(id);
      setTeam(response.data.team);
    } catch (error) {
      console.error('Failed to fetch team:', error);
      toast.error('Failed to load team');
    } finally {
      setLoading(false);
    }
  };

  const isTeamLead = () => {
    return team?.leader === user?._id || team?.leader?._id === user?._id;
  };

  const handleSubmitProject = async (e) => {
    e.preventDefault();
    try {
      await teamAPI.submit(team._id, submissionData);
      toast.success('Project submitted successfully!');
      setShowSubmitModal(false);
      setSubmissionData({ roundId: '', projectLink: '', videoLink: '', description: '' });
      fetchTeam();
    } catch (error) {
      console.error('Failed to submit project:', error);
      toast.error(error.response?.data?.message || 'Failed to submit project');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      await teamAPI.addMember(team._id, { emailOrUsername: newMemberEmail });
      toast.success('Member added successfully!');
      setShowAddMemberModal(false);
      setNewMemberEmail('');
      fetchTeam();
    } catch (error) {
      console.error('Failed to add member:', error);
      toast.error(error.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;
    
    try {
      await teamAPI.removeMember(team._id, memberId);
      toast.success('Member removed successfully!');
      fetchTeam();
    } catch (error) {
      console.error('Failed to remove member:', error);
      toast.error(error.response?.data?.message || 'Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Users },
    { id: 'submissions', label: 'Submissions', icon: Upload },
    { id: 'scores', label: 'Scores', icon: Award },
  ];

  if (isTeamLead()) {
    tabs.push({ id: 'settings', label: 'Settings', icon: SettingsIcon });
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            icon={ArrowLeft}
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            Back
          </Button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{team.name}</h1>
              <p className="text-gray-600">{team.hackathon?.title}</p>
            </div>
            <div className="flex gap-2">
              <Badge variant={team.status === 'approved' ? 'success' : 'warning'}>
                {team.status}
              </Badge>
              {team.checkIn?.status === 'checked-in' && (
                <Badge variant="success">
                  <CheckCircle className="w-3 h-3 mr-1" /> Checked In
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-2 border-b-2 font-medium flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'border-red-600 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2 p-6">
              <h2 className="text-2xl font-bold mb-4">Team Members</h2>
              <div className="space-y-3">
                {team.members?.map((member) => (
                  <div key={member._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium">{member.user?.fullName || member.fullName}</div>
                      <div className="text-sm text-gray-500">{member.user?.email || member.email}</div>
                      {member.role === 'leader' && (
                        <Badge variant="info" className="mt-1">Team Lead</Badge>
                      )}
                    </div>
                    {member.checkIn?.status === 'checked-in' && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                ))}
              </div>
            </Card>

            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Team Info</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-600">Project:</span>
                    <p className="font-medium">{team.projectTitle || 'Not specified'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Table Number:</span>
                    <p className="font-medium">{team.tableNumber || 'Not assigned'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Team Number:</span>
                    <p className="font-medium">{team.teamNumber || 'Not assigned'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Payment:</span>
                    <Badge variant={team.paymentStatus === 'completed' ? 'success' : 'secondary'}>
                      {team.paymentStatus || 'Pending'}
                    </Badge>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'submissions' && (
          <div className="space-y-6">
            {isTeamLead() && (
              <Button icon={Upload} onClick={() => setShowSubmitModal(true)}>
                Submit Project
              </Button>
            )}
            
            <div className="grid gap-4">
              {team.submissions?.map((submission, index) => (
                <Card key={index} className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{submission.round?.name}</h3>
                      <p className="text-sm text-gray-500">
                        Submitted {format(new Date(submission.submittedAt), 'MMM dd, yyyy HH:mm')}
                      </p>
                    </div>
                    <Badge variant="success">Submitted</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    {submission.projectLink && (
                      <div>
                        <span className="text-gray-600">Project Link:</span>
                        <a href={submission.projectLink} target="_blank" rel="noopener noreferrer" className="text-red-600 ml-2">
                          View Project
                        </a>
                      </div>
                    )}
                    {submission.videoLink && (
                      <div>
                        <span className="text-gray-600">Video Link:</span>
                        <a href={submission.videoLink} target="_blank" rel="noopener noreferrer" className="text-red-600 ml-2">
                          Watch Video
                        </a>
                      </div>
                    )}
                    {submission.description && (
                      <div>
                        <span className="text-gray-600">Description:</span>
                        <p className="mt-1">{submission.description}</p>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
              {!team.submissions || team.submissions.length === 0 && (
                <Card className="p-12 text-center">
                  <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No submissions yet</p>
                </Card>
              )}
            </div>
          </div>
        )}

        {activeTab === 'scores' && (
          <div className="space-y-4">
            {team.scores?.map((score, index) => (
              <Card key={index} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{score.round?.name}</h3>
                    <p className="text-sm text-gray-500">Judge: {score.judge?.fullName}</p>
                  </div>
                  <div className="text-2xl font-bold text-red-600">{score.totalScore}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {score.criteriaScores?.map((cs, idx) => (
                    <div key={idx} className="flex justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm">{cs.criteriaName}</span>
                      <span className="font-semibold">{cs.score}</span>
                    </div>
                  ))}
                </div>
                {score.remarks && (
                  <div className="text-sm">
                    <span className="font-semibold">Remarks:</span>
                    <p className="mt-1">{score.remarks}</p>
                  </div>
                )}
                {score.feedback && (
                  <div className="text-sm mt-3">
                    <span className="font-semibold">Feedback:</span>
                    <p className="mt-1">{score.feedback}</p>
                  </div>
                )}
              </Card>
            ))}
            {!team.scores || team.scores.length === 0 && (
              <Card className="p-12 text-center">
                <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No scores yet</p>
              </Card>
            )}
          </div>
        )}

        {activeTab === 'settings' && isTeamLead() && (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Team Management</h3>
              <div className="space-y-4">
                <Button icon={UserPlus} onClick={() => setShowAddMemberModal(true)}>
                  Add Member
                </Button>
                
                <div>
                  <h4 className="font-semibold mb-2">Current Members:</h4>
                  <div className="space-y-2">
                    {team.members?.map((member) => (
                      <div key={member._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">{member.user?.fullName || member.fullName}</div>
                          <div className="text-sm text-gray-500">{member.role}</div>
                        </div>
                        {member.role !== 'leader' && (
                          <Button
                            size="sm"
                            variant="outline"
                            icon={UserMinus}
                            onClick={() => handleRemoveMember(member._id)}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Submit Modal */}
        <Modal
          isOpen={showSubmitModal}
          onClose={() => setShowSubmitModal(false)}
          title="Submit Project"
        >
          <form onSubmit={handleSubmitProject} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Round *</label>
              <select
                value={submissionData.roundId}
                onChange={(e) => setSubmissionData({ ...submissionData, roundId: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                required
              >
                <option value="">Select a round</option>
                {team.hackathon?.rounds?.map((round) => (
                  <option key={round._id} value={round._id}>{round.name}</option>
                ))}
              </select>
            </div>
            <Input
              label="Project Link *"
              value={submissionData.projectLink}
              onChange={(e) => setSubmissionData({ ...submissionData, projectLink: e.target.value })}
              required
            />
            <Input
              label="Video Link (optional)"
              value={submissionData.videoLink}
              onChange={(e) => setSubmissionData({ ...submissionData, videoLink: e.target.value })}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={submissionData.description}
                onChange={(e) => setSubmissionData({ ...submissionData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="flex gap-4 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowSubmitModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit</Button>
            </div>
          </form>
        </Modal>

        {/* Add Member Modal */}
        <Modal
          isOpen={showAddMemberModal}
          onClose={() => setShowAddMemberModal(false)}
          title="Add Team Member"
        >
          <form onSubmit={handleAddMember} className="space-y-4">
            <Input
              label="Email or Username *"
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
              required
            />
            <div className="flex gap-4 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowAddMemberModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Member</Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}