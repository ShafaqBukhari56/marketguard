import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import bgImage from '../assets/login-bg.webp'; // <-- Import the image you saved

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      if (response.data.user.role === 'MANAGER') {
        navigate('/manager');
      } else {
        navigate('/employee');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side: Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white p-8">
        <div className="w-full max-w-md">
          
          <div className="text-center mb-10">
            <h1 className="text-4xl font-extrabold text-blue-600 mb-2">MarketGuard</h1>
            <p className="text-gray-500">Sign in to manage your store's inventory</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-sm font-medium border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                placeholder="manager@test.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input 
                type="password" 
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition duration-200"
            >
              Sign In
            </button>
          </form>
          
          <p className="text-center text-sm text-gray-500 mt-8">
            Don't have an account? Contact your store manager.
          </p>
        </div>
      </div>

      {/* Right Side: Background Image (Hidden on mobile) */}
      <div className="hidden md:block md:w-1/2 relative">
        <img 
          src={bgImage} 
          alt="Supermarket Aisle" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* A subtle dark overlay so the image isn't too bright */}
        <div className="absolute inset-0 bg-blue-900/40 mix-blend-multiply"></div>
        
        {/* Optional text on top of the image */}
        <div className="absolute bottom-10 left-10 text-white z-10">
          <h2 className="text-3xl font-bold mb-2">Smart Inventory Management.</h2>
          <p className="text-blue-100">Reduce waste. Track expiration dates. Assign tasks.</p>
        </div>
      </div>
    </div>
  );
}