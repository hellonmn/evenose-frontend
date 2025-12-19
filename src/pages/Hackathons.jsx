import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Calendar, MapPin, Users, Trophy, Filter } from 'lucide-react';
import { hackathonAPI } from '../services/api';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { format } from 'date-fns';

export default function Hackathons() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    mode: '',
  });

  useEffect(() => {
    fetchHackathons();
  }, [filters]);

  const fetchHackathons = async () => {
    try {
      const response = await hackathonAPI.getAll(filters);
      setHackathons(response.data.hackathons);
    } catch (error) {
      console.error('Failed to fetch hackathons:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold gradient-text mb-4">
            Discover Hackathons
          </h1>
          <p className="text-xl text-dark-600">
            Find and join exciting hackathons from around the world
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <Card>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Input
                  icon={Search}
                  placeholder="Search hackathons..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="input"
              >
                <option value="">All Status</option>
                <option value="registration_open">Registration Open</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={filters.mode}
                onChange={(e) => setFilters({ ...filters, mode: e.target.value })}
                className="input"
              >
                <option value="">All Modes</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
          </Card>
        </div>

        {/* Hackathons Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 skeleton rounded-xl"></div>
            ))}
          </div>
        ) : hackathons.length === 0 ? (
          <Card className="text-center py-12">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-dark-400" />
            <h3 className="text-xl font-semibold mb-2">No hackathons found</h3>
            <p className="text-dark-600 mb-6">Try adjusting your filters</p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hackathons.map((hackathon, index) => (
              <motion.div
                key={hackathon._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link to={`/hackathons/${hackathon._id}`}>
                  <Card hoverable className="h-full">
                    {hackathon.banner && (
                      <div className="h-48 bg-gradient-to-br from-primary-400 to-secondary-400 -m-6 mb-4"></div>
                    )}
                    <div className="flex items-start justify-between mb-3">
                      <Badge variant={hackathon.status === 'registration_open' ? 'success' : 'secondary'}>
                        {hackathon.status.replace('_', ' ')}
                      </Badge>
                      <Badge variant="info">{hackathon.mode}</Badge>
                    </div>
                    <h3 className="text-xl font-bold text-dark-900 mb-2 line-clamp-2">
                      {hackathon.title}
                    </h3>
                    <p className="text-dark-600 text-sm mb-4 line-clamp-2">
                      {hackathon.description}
                    </p>
                    <div className="space-y-2 text-sm text-dark-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(hackathon.hackathonStartDate), 'MMM dd, yyyy')}
                      </div>
                      {hackathon.venue?.city && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {hackathon.venue.city}, {hackathon.venue.country}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        {hackathon.currentRegistrations}/{hackathon.maxTeams} teams
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
