
import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { schemeAPI, userAPI } from '../../utils/api';
import { User, Heart, TrendingUp, Filter } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [eligibleSchemes, setEligibleSchemes] = useState([]);
  const [savedSchemes, setSavedSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      // Get user profile
      const userResponse = await userAPI.getProfile();

      const profile =
        userResponse.data?.user ||
        userResponse.data?.data ||
        userResponse.data;

      if (!profile || !profile._id) {
        throw new Error('Invalid user profile response');
      }

      setUser(profile);

      // Get saved schemes
      const saved = Array.isArray(profile.savedSchemes)
        ? profile.savedSchemes.map(item =>
            typeof item === 'object' ? item._id : item
          ).filter(Boolean)
        : [];

      setSavedSchemes(saved);

      // Get eligible schemes
      const schemesResponse = await schemeAPI.getEligibleSchemes();

      const schemesData =
        schemesResponse.data?.data ||
        schemesResponse.data?.schemes ||
        schemesResponse.data;

      setEligibleSchemes(
        Array.isArray(schemesData) ? schemesData : []
      );

    } catch (err) {
      console.error(
        'Dashboard error:',
        err.response?.data || err.message || err
      );

      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        navigate('/login', { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load dashboard. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleSaveScheme = async (schemeId) => {
    if (savingId) return;

    try {
      setSavingId(schemeId);

      const alreadySaved = savedSchemes.includes(schemeId);

      if (alreadySaved) {
        await userAPI.unsaveScheme(schemeId);

        setSavedSchemes(prev =>
          prev.filter(id => id !== schemeId)
        );
      } else {
        await userAPI.saveScheme(schemeId);

        setSavedSchemes(prev => [...prev, schemeId]);
      }
    } catch (err) {
      console.error(
        'Save scheme error:',
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
        'Unable to update saved schemes.'
      );
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center max-w-md w-full">
          <h2 className="text-xl font-bold text-red-600 mb-3">
            Dashboard Loading Failed
          </h2>

          <p className="text-gray-600">{error}</p>

          <button
            onClick={fetchDashboardData}
            className="mt-5 px-6 py-3 bg-blue-600 text-white rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Welcome */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <User className="w-8 h-8 text-blue-600" />
              </div>

              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Welcome, {user?.name || 'User'}!
                </h1>
                <p className="text-gray-600">
                  Your personalized government schemes
                </p>
              </div>
            </div>

            <Link
              to="/profile"
              className="px-5 py-3 bg-blue-600 text-white rounded-lg"
            >
              Edit Profile
            </Link>
          </div>
        </div>

        {/* Profile */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-5">
            <Filter className="text-blue-600" />
            <h2 className="text-xl font-semibold">Your Profile</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Age', value: user?.age ? `${user.age} years` : 'Not provided' },
              { label: 'Annual Income', value: user?.income != null ? `₹${Number(user.income).toLocaleString('en-IN')}` : 'Not provided' },
              { label: 'State', value: user?.state || 'Not provided' },
              { label: 'Category', value: user?.category || 'Not provided' }
            ].map(item => (
              <div key={item.label} className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">{item.label}</p>
                <p className="text-lg font-bold text-blue-700">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {user?.gender && (
            <p className="mt-4 text-gray-600">
              Gender: <strong>{user.gender}</strong>
              {user.occupation && (
                <> | Occupation: <strong>{user.occupation}</strong></>
              )}
            </p>
          )}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <TrendingUp className="text-blue-600 w-8 h-8 mb-3" />
            <p className="text-gray-600">Eligible Schemes</p>
            <p className="text-3xl font-bold text-blue-600">
              {eligibleSchemes.length}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <Heart className="text-green-600 w-8 h-8 mb-3" />
            <p className="text-gray-600">Saved Schemes</p>
            <p className="text-3xl font-bold text-green-600">
              {savedSchemes.length}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <Filter className="text-purple-600 w-8 h-8 mb-3" />
            <p className="text-gray-600">Match Rate</p>
            <p className="text-3xl font-bold text-purple-600">
              {Math.round((eligibleSchemes.length / 30) * 100)}%
            </p>
          </div>
        </div>

        {/* Eligible Schemes */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">
              Your Eligible Schemes
            </h2>

            <Link
              to="/schemes"
              className="text-blue-600 font-semibold"
            >
              View All →
            </Link>
          </div>

          {eligibleSchemes.length === 0 ? (
            <div className="text-center py-12">
              <Filter className="w-14 h-14 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold">
                No Eligible Schemes Found
              </h3>
              <p className="text-gray-600 mt-2">
                Update your profile to discover suitable schemes.
              </p>

              <Link
                to="/profile"
                className="inline-block mt-5 px-6 py-3 bg-blue-600 text-white rounded-lg"
              >
                Update Profile
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {eligibleSchemes.slice(0, 6).map(scheme => {
                const isSaved = savedSchemes.includes(scheme._id);

                return (
                  <div
                    key={scheme._id}
                    className="border rounded-xl p-5 hover:shadow-lg transition"
                  >
                    <div className="flex justify-between mb-3">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        {scheme.category || 'Government Scheme'}
                      </span>

                      <button
                        onClick={() => handleSaveScheme(scheme._id)}
                        disabled={savingId === scheme._id}
                        aria-label={isSaved ? 'Unsave scheme' : 'Save scheme'}
                        className="p-2 rounded-full bg-gray-100 disabled:opacity-50"
                      >
                        <Heart
                          className="w-5 h-5"
                          fill={isSaved ? 'currentColor' : 'none'}
                          color={isSaved ? 'red' : 'gray'}
                        />
                      </button>
                    </div>

                    <h3 className="text-lg font-bold mb-2">
                      {scheme.name}
                    </h3>

                    <p className="text-gray-600 text-sm mb-4">
                      {scheme.description}
                    </p>

                    <div className="flex justify-between items-center">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {scheme.schemeType || 'Scheme'}
                      </span>

                      <Link
                        to={`/schemes/${scheme._id}`}
                        className="text-blue-600 font-semibold text-sm"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
