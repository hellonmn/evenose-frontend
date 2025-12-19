import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  Calendar,
  MapPin,
  Users,
  Trophy,
  Clock,
  DollarSign,
  CheckCircle,
  ExternalLink,
  Edit,
  UserPlus,
  Download,
  Award,
  Target,
  AlertCircle,
} from 'lucide-react';
import { hackathonAPI, teamAPI } from '../services/api';
import { useAuthStore } from '../store';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';

export default function HackathonDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasAnyRole } = useAuthStore();
  
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [teams, setTeams] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteType, setInviteType] = useState('coordinator');

  useEffect(() => {
    fetchHackathon();
  }, [id]);

  const fetchHackathon = async () => {
    try {
      setLoading(true);
      const response = await hackathonAPI.getById(id);
      setHackathon(response.data.hackathon);

      // Fetch teams if organizer/coordinator
      if (isOrganizerOrCoordinator(response.data.hackathon)) {
        try {
          const teamsResponse = await teamAPI.getByHackathon(id);
          setTeams(teamsResponse.data.teams || []);
        } catch (error) {
          console.error('Failed to fetch teams:', error);
        }
      }

      // Fetch leaderboard
      try {
        const leaderboardResponse = await teamAPI.getLeaderboard(id);
        setLeaderboard(leaderboardResponse.data.leaderboard || []);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      }
    } catch (error) {
      console.error('Failed to fetch hackathon:', error);
      toast.error('Failed to load hackathon');
    } finally {
      setLoading(false);
    }
  };

  const isOrganizerOrCoordinator = (hack = hackathon) => {
    if (!hack || !user) return false;
    const isOrg = hack.organizer?._id === user._id || hack.organizer === user._id;
    const isCoord = user.coordinatorFor?.some(c => c.hackathon === hack._id || c.hackathon?._id === hack._id);
    return isOrg || isCoord;
  };

  const isOrganizer = (hack = hackathon) => {
    if (!hack || !user) return false;
    return hack.organizer?._id === user._id || hack.organizer === user._id;
  };

  const handleRegister = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowRegisterModal(true);
  };

  const handleInvite = async (data) => {
    try {
      if (inviteType === 'coordinator') {
        await hackathonAPI.inviteCoordinator(hackathon._id, {
          emailOrUsername: data.emailOrUsername,
          permissions: data.permissions || {
            canViewTeams: true,
            canCheckIn: true,
            canAssignTables: false,
            canViewSubmissions: true,
            canEliminateTeams: false,
            canCommunicate: true,
          }
        });
        toast.success('Coordinator invited successfully!');
      } else {
        await hackathonAPI.inviteJudge(hackathon._id, {
          emailOrUsername: data.emailOrUsername,
        });
        toast.success('Judge invited successfully!');
      }
      setShowInviteModal(false);
    } catch (error) {
      console.error('Failed to invite:', error);
      toast.error(error.response?.data?.message || 'Failed to send invitation');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!hackathon) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-12 text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Hackathon Not Found</h2>
          <Button onClick={() => navigate('/hackathons')}>Browse Hackathons</Button>
        </Card>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Target },
    { id: 'rounds', label: 'Rounds', icon: Award },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  if (isOrganizerOrCoordinator()) {
    tabs.push({ id: 'teams', label: 'Teams', icon: Users });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-red-600 to-red-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <Badge variant={hackathon.status === 'registration_open' ? 'success' : 'secondary'}>
                  {hackathon.status.replace('_', ' ').toUpperCase()}
                </Badge>
                <Badge variant="info">{hackathon.mode}</Badge>
                {hackathon.registrationFee?.amount > 0 && (
                  <Badge>₹{hackathon.registrationFee.amount}</Badge>
                )}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{hackathon.title}</h1>
              <p className="text-lg md:text-xl mb-6 text-red-100 max-w-3xl">{hackathon.description}</p>
              
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  {format(new Date(hackathon.hackathonStartDate), 'MMM dd')} - 
                  {format(new Date(hackathon.hackathonEndDate), 'MMM dd, yyyy')}
                </div>
                {hackathon.venue?.name && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    {hackathon.venue.name}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  {hackathon.currentRegistrations || 0}/{hackathon.maxTeams} Teams
                </div>
              </div>
            </div>

            <div className="flex gap-2 flex-col sm:flex-row">
              {isOrganizer() && (
                <Button
                  variant="outline"
                  icon={Edit}
                  onClick={() => navigate(`/hackathons/${hackathon._id}/edit`)}
                  className="bg-white text-red-600 hover:bg-red-50"
                >
                  Edit
                </Button>
              )}
              {hackathon.status === 'registration_open' && !isOrganizerOrCoordinator() && (
                <Button
                  icon={UserPlus}
                  onClick={handleRegister}
                  className="bg-white text-red-600 hover:bg-red-50"
                >
                  Register Team
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-4 md:gap-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-2 border-b-2 font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-red-600 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {activeTab === 'overview' && <OverviewTab hackathon={hackathon} />}
        {activeTab === 'rounds' && <RoundsTab rounds={hackathon.rounds} />}
        {activeTab === 'leaderboard' && <LeaderboardTab leaderboard={leaderboard} />}
        {activeTab === 'teams' && isOrganizerOrCoordinator() && (
          <TeamsTab 
            teams={teams} 
            hackathon={hackathon}
            isOrganizer={isOrganizer()}
            onInvite={(type) => {
              setInviteType(type);
              setShowInviteModal(true);
            }}
          />
        )}
      </div>

      {/* Register Modal */}
      <RegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        hackathon={hackathon}
        onSuccess={fetchHackathon}
      />

      {/* Invite Modal */}
      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        type={inviteType}
        onSubmit={handleInvite}
      />
    </div>
  );
}

// Overview Tab
function OverviewTab({ hackathon }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-4">About</h2>
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
            {hackathon.description}
          </p>
        </Card>

        {hackathon.judgingCriteria && (
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Judging Criteria</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{hackathon.judgingCriteria}</p>
          </Card>
        )}

        {hackathon.prizes && hackathon.prizes.length > 0 && (
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-500" />
              Prizes
            </h2>
            <div className="space-y-4">
              {hackathon.prizes.map((prize, index) => (
                <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-semibold text-gray-900">{prize.position}</h3>
                    {prize.description && (
                      <p className="text-sm text-gray-600">{prize.description}</p>
                    )}
                  </div>
                  <div className="text-xl md:text-2xl font-bold text-red-600">
                    {prize.amount ? `₹${prize.amount.toLocaleString()}` : 'TBA'}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <div className="space-y-6">
        <Card className="p-6 sticky top-24">
          <h2 className="text-xl font-bold mb-4">Quick Info</h2>
          <div className="space-y-4">
            <InfoItem
              icon={Calendar}
              label="Registration"
              value={`${format(new Date(hackathon.registrationStartDate), 'MMM dd')} - ${format(new Date(hackathon.registrationEndDate), 'MMM dd, yyyy')}`}
            />
            <InfoItem
              icon={Users}
              label="Team Size"
              value={`${hackathon.teamConfig.minMembers}-${hackathon.teamConfig.maxMembers} members`}
            />
            <InfoItem
              icon={DollarSign}
              label="Registration Fee"
              value={hackathon.registrationFee?.amount === 0 ? 'Free' : `₹${hackathon.registrationFee?.amount}`}
            />
            {hackathon.mode !== 'online' && hackathon.venue?.name && (
              <InfoItem
                icon={MapPin}
                label="Venue"
                value={hackathon.venue.name}
              />
            )}
          </div>
        </Card>

        {hackathon.tags && hackathon.tags.length > 0 && (
          <Card className="p-6">
            <h3 className="font-semibold mb-3">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {hackathon.tags.map((tag, index) => (
                <Badge key={index} variant="secondary">{tag}</Badge>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// Rounds Tab
function RoundsTab({ rounds }) {
  return (
    <div className="space-y-4">
      {rounds && rounds.length > 0 ? (
        rounds.map((round, index) => (
          <Card key={index} className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start mb-4 gap-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">{round.name}</h3>
                <p className="text-gray-600">{round.description}</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="info">{round.type}</Badge>
                <Badge>{round.mode}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Start Time</p>
                <p className="font-semibold">{format(new Date(round.startTime), 'MMM dd, yyyy HH:mm')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">End Time</p>
                <p className="font-semibold">{format(new Date(round.endTime), 'MMM dd, yyyy HH:mm')}</p>
              </div>
            </div>

            {round.judgingCriteria && round.judgingCriteria.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Judging Criteria:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {round.judgingCriteria.map((criteria, idx) => (
                    <div key={idx} className="flex justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm">{criteria.name}</span>
                      <span className="text-sm font-semibold">{criteria.maxPoints} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        ))
      ) : (
        <Card className="p-12 text-center">
          <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No rounds configured yet</p>
        </Card>
      )}
    </div>
  );
}

// Leaderboard Tab
function LeaderboardTab({ leaderboard }) {
  return (
    <Card className="overflow-hidden">
      {leaderboard && leaderboard.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Team</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Members</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leaderboard.map((team, index) => (
                <tr key={team._id} className={index < 3 ? 'bg-yellow-50' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {index === 0 && <Trophy className="w-5 h-5 text-yellow-500 mr-2" />}
                      {index === 1 && <Trophy className="w-5 h-5 text-gray-400 mr-2" />}
                      {index === 2 && <Trophy className="w-5 h-5 text-orange-600 mr-2" />}
                      <span className="text-lg font-semibold">{index + 1}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{team.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-lg font-bold text-red-600">{team.totalScore || 0}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {team.members?.length || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-12 text-center">
          <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No scores yet</p>
        </div>
      )}
    </Card>
  );
}

// Teams Tab
function TeamsTab({ teams, hackathon, isOrganizer, onInvite }) {
  return (
    <div className="space-y-6">
      {isOrganizer && (
        <div className="flex gap-4 flex-wrap">
          <Button icon={UserPlus} onClick={() => onInvite('coordinator')}>
            Invite Coordinator
          </Button>
          <Button variant="outline" icon={UserPlus} onClick={() => onInvite('judge')}>
            Invite Judge
          </Button>
        </div>
      )}

      <Card className="overflow-hidden">
        {teams && teams.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Team</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Members</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {teams.map((team) => (
                  <tr key={team._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{team.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {team.members?.length || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={team.status === 'approved' ? 'success' : 'warning'}>
                        {team.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={team.paymentStatus === 'completed' ? 'success' : 'secondary'}>
                        {team.paymentStatus || 'pending'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link to={`/teams/${team._id}`}>
                        <Button size="sm" variant="outline">View</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No teams registered yet</p>
          </div>
        )}
      </Card>
    </div>
  );
}

// Helper Components
function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-sm text-gray-600">{label}</p>
        <p className="font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

// Register Modal
function RegisterModal({ isOpen, onClose, hackathon, onSuccess }) {
  const [teamName, setTeamName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await teamAPI.register({
        hackathonId: hackathon._id,
        teamName,
        projectTitle,
        members: [],
      });
      toast.success('Team registered successfully!');
      onClose();
      onSuccess();
      setTeamName('');
      setProjectTitle('');
    } catch (error) {
      console.error('Failed to register team:', error);
      toast.error(error.response?.data?.message || 'Failed to register team');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Register Your Team">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Team Name *"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          required
        />
        <Input
          label="Project Title *"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          required
        />
        <div className="flex gap-4 justify-end mt-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Register Team
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// Invite Modal
function InviteModal({ isOpen, onClose, type, onSubmit }) {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [permissions, setPermissions] = useState({
    canViewTeams: true,
    canCheckIn: true,
    canAssignTables: false,
    canViewSubmissions: true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ emailOrUsername, permissions });
    setEmailOrUsername('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Invite ${type === 'coordinator' ? 'Coordinator' : 'Judge'}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email or Username *"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          required
        />
        {type === 'coordinator' && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Permissions:</p>
            {Object.keys(permissions).map((key) => (
              <label key={key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={permissions[key]}
                  onChange={(e) => setPermissions({ ...permissions, [key]: e.target.checked })}
                  className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                />
                <span className="ml-2 text-sm text-gray-700">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
              </label>
            ))}
          </div>
        )}
        <div className="flex gap-4 justify-end mt-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            Send Invitation
          </Button>
        </div>
      </form>
    </Modal>
  );
}