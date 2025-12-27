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
  ChevronRight,
} from 'lucide-react';
import { hackathonAPI, teamAPI } from '../services/api';
import { useAuthStore } from '../store';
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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Trophy className="w-8 h-8 text-indigo-600" />
          </div>
          <p className="text-gray-600 font-medium">Loading hackathon...</p>
        </div>
      </div>
    );
  }

  if (!hackathon) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="bg-white border-2 border-gray-200 rounded-3xl p-12 text-center max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Hackathon Not Found</h2>
          <p className="text-gray-600 mb-6">The hackathon you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/hackathons')}>Browse Hackathons</Button>
        </div>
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
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:20px_20px]"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-6 flex-wrap">
                  <Badge variant={hackathon.status === 'registration_open' ? 'success' : 'secondary'}>
                    {hackathon.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <Badge variant="info">{hackathon.mode}</Badge>
                  {hackathon.registrationFee?.amount > 0 && (
                    <Badge>₹{hackathon.registrationFee.amount}</Badge>
                  )}
                </div>
                
                <h1 className="text-4xl lg:text-5xl font-bold mb-4 tracking-tight">
                  {hackathon.title}
                </h1>
                <p className="text-lg lg:text-xl mb-8 text-indigo-100 max-w-3xl leading-relaxed">
                  {hackathon.description}
                </p>
                
                <div className="flex flex-wrap gap-6 text-sm">
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl">
                    <Calendar className="w-5 h-5" />
                    <span>
                      {format(new Date(hackathon.hackathonStartDate), 'MMM dd')} - 
                      {format(new Date(hackathon.hackathonEndDate), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  {hackathon.venue?.name && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl">
                      <MapPin className="w-5 h-5" />
                      <span>{hackathon.venue.name}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl">
                    <Users className="w-5 h-5" />
                    <span>{hackathon.currentRegistrations || 0}/{hackathon.maxTeams} Teams</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 flex-wrap">
                {isOrganizer() && (
                  <Button
                    variant="outline"
                    icon={Edit}
                    onClick={() => navigate(`/hackathons/${hackathon._id}/edit`)}
                    className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
                  >
                    Edit
                  </Button>
                )}
                {hackathon.status === 'registration_open' && !isOrganizerOrCoordinator() && (
                  <Button
                    icon={UserPlus}
                    onClick={handleRegister}
                    className="bg-white text-indigo-600 hover:bg-indigo-50"
                  >
                    Register Team
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b-2 border-gray-200 bg-white/90 backdrop-blur-xl sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-2 overflow-x-auto hide-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-6 font-semibold flex items-center gap-2 transition-all whitespace-nowrap rounded-t-xl ${
                    activeTab === tab.id
                      ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600'
                      : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'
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
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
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
        </motion.div>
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border-2 border-gray-200 rounded-3xl p-8"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">About</h2>
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
            {hackathon.description}
          </p>
        </motion.div>

        {hackathon.judgingCriteria && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border-2 border-gray-200 rounded-3xl p-8"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <Target className="w-5 h-5 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Judging Criteria</h2>
            </div>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{hackathon.judgingCriteria}</p>
          </motion.div>
        )}

        {hackathon.prizes && hackathon.prizes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white border-2 border-gray-200 rounded-3xl p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Prizes</h2>
            </div>
            <div className="space-y-4">
              {hackathon.prizes.map((prize, index) => (
                <div key={index} className="flex justify-between items-center p-6 bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl hover:border-indigo-300 transition-all">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{prize.position}</h3>
                    {prize.description && (
                      <p className="text-sm text-gray-600 mt-1">{prize.description}</p>
                    )}
                  </div>
                  <div className="text-2xl lg:text-3xl font-bold text-indigo-600">
                    {prize.amount ? `₹${prize.amount.toLocaleString()}` : 'TBA'}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white border-2 border-gray-200 rounded-3xl p-8 sticky top-32"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6 tracking-tight">Quick Info</h2>
          <div className="space-y-5">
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
        </motion.div>

        {hackathon.tags && hackathon.tags.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border-2 border-gray-200 rounded-3xl p-8"
          >
            <h3 className="font-bold text-gray-900 mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {hackathon.tags.map((tag, index) => (
                <Badge key={index} variant="secondary">{tag}</Badge>
              ))}
            </div>
          </motion.div>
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
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white border-2 border-gray-200 rounded-3xl p-8 hover:border-indigo-300 transition-all"
          >
            <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <Award className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">{round.name}</h3>
                </div>
                <p className="text-gray-600 ml-13">{round.description}</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="info">{round.type}</Badge>
                <Badge>{round.mode}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 ml-13">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1 font-medium">Start Time</p>
                <p className="font-bold text-gray-900">{format(new Date(round.startTime), 'MMM dd, yyyy HH:mm')}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1 font-medium">End Time</p>
                <p className="font-bold text-gray-900">{format(new Date(round.endTime), 'MMM dd, yyyy HH:mm')}</p>
              </div>
            </div>

            {round.judgingCriteria && round.judgingCriteria.length > 0 && (
              <div className="ml-13">
                <h4 className="font-bold text-gray-900 mb-3">Judging Criteria:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {round.judgingCriteria.map((criteria, idx) => (
                    <div key={idx} className="flex justify-between items-center p-4 bg-gradient-to-br from-indigo-50 to-white border-2 border-gray-200 rounded-xl">
                      <span className="font-medium text-gray-900">{criteria.name}</span>
                      <span className="font-bold text-indigo-600">{criteria.maxPoints} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ))
      ) : (
        <div className="bg-white border-2 border-gray-200 rounded-3xl p-12 text-center">
          <div className="w-20 h-20 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
            <Award className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-gray-600">No rounds configured yet</p>
        </div>
      )}
    </div>
  );
}

// Leaderboard Tab
function LeaderboardTab({ leaderboard }) {
  return (
    <div className="bg-white border-2 border-gray-200 rounded-3xl overflow-hidden">
      {leaderboard && leaderboard.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Rank</th>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Team</th>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Score</th>
                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Members</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y-2 divide-gray-200">
              {leaderboard.map((team, index) => (
                <motion.tr 
                  key={team._id} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`hover:bg-gray-50 transition-colors ${
                    index === 0 ? 'bg-gradient-to-r from-yellow-50 to-white' : 
                    index === 1 ? 'bg-gradient-to-r from-gray-50 to-white' :
                    index === 2 ? 'bg-gradient-to-r from-orange-50 to-white' : ''
                  }`}
                >
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      {index === 0 && (
                        <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center">
                          <Trophy className="w-5 h-5 text-yellow-600" />
                        </div>
                      )}
                      {index === 1 && (
                        <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center">
                          <Trophy className="w-5 h-5 text-gray-600" />
                        </div>
                      )}
                      {index === 2 && (
                        <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                          <Trophy className="w-5 h-5 text-orange-600" />
                        </div>
                      )}
                      {index > 2 && <div className="w-8"></div>}
                      <span className="text-xl font-bold text-gray-900">{index + 1}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="font-semibold text-gray-900">{team.name}</div>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="text-2xl font-bold text-indigo-600">{team.totalScore || 0}</div>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="w-4 h-4" />
                      <span>{team.members?.length || 0}</span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-12 text-center">
          <div className="w-20 h-20 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-gray-600">No scores yet</p>
        </div>
      )}
    </div>
  );
}

// Teams Tab
function TeamsTab({ teams, hackathon, isOrganizer, onInvite }) {
  return (
    <div className="space-y-6">
      {isOrganizer && (
        <div className="flex gap-3 flex-wrap">
          <Button icon={UserPlus} onClick={() => onInvite('coordinator')}>
            Invite Coordinator
          </Button>
          <Button variant="outline" icon={UserPlus} onClick={() => onInvite('judge')}>
            Invite Judge
          </Button>
        </div>
      )}

      <div className="bg-white border-2 border-gray-200 rounded-3xl overflow-hidden">
        {teams && teams.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Team</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Members</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Payment</th>
                  <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y-2 divide-gray-200">
                {teams.map((team, index) => (
                  <motion.tr 
                    key={team._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="font-semibold text-gray-900">{team.name}</div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>{team.members?.length || 0}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <Badge variant={team.status === 'approved' ? 'success' : 'warning'}>
                        {team.status}
                      </Badge>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <Badge variant={team.paymentStatus === 'completed' ? 'success' : 'secondary'}>
                        {team.paymentStatus || 'pending'}
                      </Badge>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <Link to={`/teams/${team._id}`}>
                        <Button size="sm" variant="outline">View Details</Button>
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="w-20 h-20 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-600">No teams registered yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper Components
function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-indigo-600" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
        <p className="font-bold text-gray-900">{value}</p>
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
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Team Name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          required
        />
        <Input
          label="Project Title"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          required
        />
        <div className="flex gap-3 justify-end mt-6">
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
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email or Username"
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          required
        />
        {type === 'coordinator' && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">Permissions:</p>
            <div className="space-y-2">
              {Object.keys(permissions).map((key) => (
                <label key={key} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={permissions[key]}
                    onChange={(e) => setPermissions({ ...permissions, [key]: e.target.checked })}
                    className="w-5 h-5 rounded border-2 border-gray-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
        <div className="flex gap-3 justify-end mt-6">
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