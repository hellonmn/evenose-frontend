import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { User, Lock, CreditCard, Activity, Save } from 'lucide-react';
import { authAPI, paymentAPI } from '../services/api';
import { useAuthStore } from '../store';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function Profile() {
  const { user: storeUser, setUser } = useAuthStore();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [plans, setPlans] = useState([]);
  
  // Profile form
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    institution: '',
  });

  // Password form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    fetchUser();
    fetchPlans();
  }, []);

  const fetchUser = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getMe();
      const userData = response.data.user;
      setUserState(userData);
      setProfileForm({
        fullName: userData.fullName || '',
        email: userData.email || '',
        phone: userData.phone || '',
        institution: userData.institution || '',
      });
    } catch (error) {
      console.error('Failed to fetch user:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      const response = await paymentAPI.getSubscriptionPlans();
      setPlans(response.data.plans || []);
    } catch (error) {
      console.error('Failed to fetch plans:', error);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setUpdating(true);
      await authAPI.updateProfile(profileForm);
      toast.success('Profile updated successfully!');
      setUser({ ...storeUser, ...profileForm }); // Update Zustand store
      fetchUser();
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setUpdating(true);
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Failed to change password:', error);
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setUpdating(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{user?.fullName}</h1>
              <p className="text-gray-600">{user?.email}</p>
              <div className="flex gap-2 mt-2">
                {user?.roles?.map((role) => (
                  <Badge key={role} variant="info">{role}</Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-6">Personal Information</h2>
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <Input
                    label="Full Name *"
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    required
                  />
                  <Input
                    label="Email *"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    required
                  />
                  <Input
                    label="Phone"
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                  <Input
                    label="Institution"
                    value={profileForm.institution}
                    onChange={(e) => setProfileForm({ ...profileForm, institution: e.target.value })}
                  />
                  <Button type="submit" loading={updating} icon={Save}>
                    Save Changes
                  </Button>
                </form>
              </Card>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-6">Change Password</h2>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <Input
                    label="Current Password *"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    required
                  />
                  <Input
                    label="New Password *"
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    required
                  />
                  <Input
                    label="Confirm New Password *"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    required
                  />
                  <Button type="submit" loading={updating} icon={Lock}>
                    Change Password
                  </Button>
                </form>
              </Card>
            )}

            {/* Subscription Tab */}
            {activeTab === 'subscription' && (
              <div className="space-y-6">
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Current Subscription</h2>
                  {user?.subscription ? (
                    <div className="space-y-4">
                      <div>
                        <span className="text-gray-600">Plan:</span>
                        <p className="text-lg font-semibold">{user.subscription.plan?.name || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Status:</span>
                        <Badge variant={user.subscription.status === 'active' ? 'success' : 'warning'}>
                          {user.subscription.status}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-gray-600">Valid Until:</span>
                        <p className="font-medium">
                          {user.subscription.endDate ? new Date(user.subscription.endDate).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Features:</span>
                        <ul className="list-disc list-inside mt-2">
                          {Object.entries(user.subscription.features || {}).map(([key, value]) => (
                            value && <li key={key} className="text-sm">{key}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-600">No active subscription</p>
                  )}
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-bold mb-4">Available Plans</h3>
                  <div className="grid gap-4">
                    {plans.map((plan) => (
                      <div key={plan._id} className="p-4 border border-gray-200 rounded-lg">
                        <h4 className="font-semibold text-lg">{plan.name}</h4>
                        <p className="text-2xl font-bold text-red-600 my-2">
                          ₹{plan.price}/{plan.duration}
                        </p>
                        <ul className="text-sm space-y-1 mb-4">
                          {Object.entries(plan.features || {}).map(([key, value]) => (
                            value && <li key={key}>• {key}</li>
                          ))}
                        </ul>
                        <Button size="sm" variant="outline">
                          {user?.subscription?.plan?._id === plan._id ? 'Current Plan' : 'Upgrade'}
                        </Button>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-6">Recent Activity</h2>
                <div className="space-y-4">
                  <p className="text-gray-600">Activity log coming soon...</p>
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Account Stats</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-600">Member Since:</span>
                  <p className="font-medium">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Account Type:</span>
                  <p className="font-medium">{user?.roles?.[0] || 'User'}</p>
                </div>
                <div>
                  <span className="text-gray-600">Email Verified:</span>
                  <Badge variant={user?.isVerified ? 'success' : 'secondary'}>
                    {user?.isVerified ? 'Verified' : 'Not Verified'}
                  </Badge>
                </div>
              </div>
            </Card>

            {user?.coordinatorFor && user.coordinatorFor.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Coordinating</h3>
                <p className="text-2xl font-bold text-red-600">{user.coordinatorFor.length}</p>
                <p className="text-sm text-gray-600">Active hackathons</p>
              </Card>
            )}

            {user?.judgeFor && user.judgeFor.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Judging</h3>
                <p className="text-2xl font-bold text-red-600">{user.judgeFor.length}</p>
                <p className="text-sm text-gray-600">Active hackathons</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}