
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../utils/api';

const Login = ({ setIsAuthenticated }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(formData);

      const token = response.data?.token;

      if (!token) {
        throw new Error('Server did not return a token.');
      }

      const user = {
        _id: response.data._id,
        name: response.data.name,
        email: response.data.email
      };

      // Save authentication data
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Update authentication state
      setIsAuthenticated(true);

      // Navigate after successful login
      navigate('/profile', { replace: true });

    } catch (err) {
      console.error('Login error:', err.response?.data || err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    authAPI.googleAuth();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-700">

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome Back
            </h1>
            <p className="text-gray-400">
              Sign in to continue
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
              placeholder="Email Address"
              required
              disabled={loading}
            />

            <div className="relative">
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                placeholder="Password"
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white py-3 rounded-lg font-semibold"
            >
              {loading ? 'SIGNING IN...' : 'LOG IN'}
            </button>

          </form>

          <div className="relative my-6">
            <div className="border-t border-gray-700"></div>
            <div className="text-center text-gray-400 mt-3">or</div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white text-gray-800 py-3 rounded-lg font-semibold"
          >
            Sign in with Google
          </button>

          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Don't have an account yet?{' '}
              <Link
                to="/register"
                className="text-pink-500 font-semibold"
              >
                CREATE ONE NOW
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
