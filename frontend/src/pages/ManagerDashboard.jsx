import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Check if user is logged in when the page loads
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login'); // Kick them out if not logged in
    } else {
      setUser(JSON.parse(storedUser));
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="bg-blue-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <h1 className="text-xl font-bold tracking-wider">MarketGuard</h1>
              <span className="ml-4 bg-blue-500 px-2 py-1 rounded text-xs uppercase font-semibold">
                Manager
              </span>
            </div>
            <button 
              onClick={handleLogout}
              className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Welcome, {user?.name}</h2>
          <p className="text-gray-500">Manage your store's inventory and expiration tasks here.</p>
        </div>

        {/* Dashboard Grid - Stacks on mobile, side-by-side on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Add Product Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Add New Product</h3>
            <p className="text-gray-500 text-sm mb-4">Add a new item to the store's master catalog.</p>
            
            {/* We will build the actual form in the next step */}
            <div className="bg-gray-100 h-32 rounded-lg flex items-center justify-center text-gray-400">
              Form goes here
            </div>
          </div>

          {/* Add Batch Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Receive New Stock (Batch)</h3>
            <p className="text-gray-500 text-sm mb-4">Log incoming deliveries with expiration dates.</p>
            
            {/* We will build the actual form in the next step */}
            <div className="bg-gray-100 h-32 rounded-lg flex items-center justify-center text-gray-400">
              Form goes here
            </div>
          </div>

        </div>

        {/* Button to Generate Tasks */}
        <div className="mt-8 bg-green-50 border border-green-200 p-6 rounded-xl">
          <h3 className="text-lg font-bold text-green-800 mb-2">Expiration Check</h3>
          <p className="text-green-700 text-sm mb-4">Run the system to check for products expiring within 2 months and generate tasks for employees.</p>
          <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition">
            Generate Tasks Now
          </button>
        </div>

      </main>
    </div>
  );
}