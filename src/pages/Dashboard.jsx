import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy, Plus, Users, Award, Calendar, TrendingUp, Briefcase, Gavel
} from 'lucide-react';
import { useAuthStore, useHackathonStore, useTeamStore } from '../store';
import { hackathonAPI, teamAPI } from '../services/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { format } from 'date-fns';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { myHackathons, setMyHackathons } = useHackathonStore();
  const { myTeams, setMyTeams } = useTeamStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    organized: 0,
    participating: 0,
    coordinating: 0,
    judging: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [hackathonsRes, teamsRes] = await Promise.all([
        hackathonAPI.getMyHackathons(),
        teamAPI.getMyTeams(),
      ]);

      setMyHackathons(hackathonsRes.data.hackathons);
      setMyTeams(teamsRes.data.teams);

      setStats({
        organized: hackathonsRes.data.hackathons.length,
        participating: teamsRes.data.teams.length,
        coordinating: user?.coordinatorFor?.filter(c => c.status === 'accepted').length || 0,
        judging: user?.judgeFor?.filter(j => j.status === 'accepted').length || 0,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Organized', value: stats.organized, icon: Trophy, color: 'primary' },
    { label: 'Participating', value: stats.participating, icon: Users, color: 'secondary' },
    { label: 'Coordinating', value: stats.coordinating, icon: Briefcase, color: 'accent' },
    { label: 'Judging', value: stats.judging, icon: Gavel, color: 'success' },
  ];

  return (
    <div className="min-h-screen bg-dark-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-dark-900 mb-2">
            Welcome back, {user?.fullName}!
          </h1>
          <p className="text-dark-600">Here's what's happening with your hackathons</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="text-center">
                  <Icon className={`w-8 h-8 mx-auto mb-3 text-${stat.color}-600`} />
                  <div className="text-3xl font-bold text-dark-900 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-dark-600">{stat.label}</div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* My Hackathons */}
          <Card
            title="My Hackathons"
            subtitle="Hackathons you're organizing"
            actions={
              <Link to="/create-hackathon">
                <Button variant="primary" size="sm" icon={Plus}>
                  Create New
                </Button>
              </Link>
            }
          >
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 skeleton rounded-lg"></div>
                ))}
              </div>
            ) : myHackathons.length === 0 ? (
              <div className="text-center py-8 text-dark-600">
                <Trophy className="w-12 h-12 mx-auto mb-3 text-dark-400" />
                <p>No hackathons yet</p>
                <Link to="/create-hackathon">
                  <Button variant="outline" size="sm" className="mt-4">
                    Create Your First Hackathon
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myHackathons.slice(0, 3).map((hackathon) => (
                  <Link
                    key={hackathon._id}
                    to={`/hackathons/${hackathon._id}`}
                    className="block p-4 border border-dark-200 rounded-lg hover:border-primary-500 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-dark-900">{hackathon.title}</h4>
                      <Badge variant={hackathon.status === 'published' ? 'success' : 'warning'}>
                        {hackathon.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-dark-600">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {hackathon.currentRegistrations} teams
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(hackathon.hackathonStartDate), 'MMM dd, yyyy')}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {/* My Teams */}
          <Card
            title="My Teams"
            subtitle="Teams you're participating in"
          >
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 skeleton rounded-lg"></div>
                ))}
              </div>
            ) : myTeams.length === 0 ? (
              <div className="text-center py-8 text-dark-600">
                <Users className="w-12 h-12 mx-auto mb-3 text-dark-400" />
                <p>Not part of any team yet</p>
                <Link to="/hackathons">
                  <Button variant="outline" size="sm" className="mt-4">
                    Browse Hackathons
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myTeams.slice(0, 3).map((team) => (
                  <Link
                    key={team._id}
                    to={`/teams/${team._id}`}
                    className="block p-4 border border-dark-200 rounded-lg hover:border-secondary-500 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-dark-900">{team.teamName}</h4>
                      <Badge variant={
                        team.registrationStatus === 'approved' ? 'success' :
                        team.registrationStatus === 'pending' ? 'warning' : 'danger'
                      }>
                        {team.registrationStatus}
                      </Badge>
                    </div>
                    <div className="text-sm text-dark-600">
                      {team.members.length} members • {team.hackathon?.title}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-dark-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/hackathons">
              <Card hoverable className="text-center cursor-pointer">
                <Trophy className="w-8 h-8 text-primary-600 mx-auto mb-2" />
                <h3 className="font-semibold text-dark-900">Browse Hackathons</h3>
              </Card>
            </Link>
            <Link to="/create-hackathon">
              <Card hoverable className="text-center cursor-pointer">
                <Plus className="w-8 h-8 text-secondary-600 mx-auto mb-2" />
                <h3 className="font-semibold text-dark-900">Create Hackathon</h3>
              </Card>
            </Link>
            {user?.roles?.includes('coordinator') && (
              <Link to="/my-coordinations">
                <Card hoverable className="text-center cursor-pointer">
                  <Briefcase className="w-8 h-8 text-accent-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-dark-900">My Coordinations</h3>
                </Card>
              </Link>
            )}
            <Link to="/profile">
              <Card hoverable className="text-center cursor-pointer">
                <Award className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-dark-900">My Profile</h3>
              </Card>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
