import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showAlert, setShowAlert] = useState(false);

    useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(storedUser));
      fetchTasks();

      // Set up a background timer to check for new tasks every 10 seconds
      const interval = setInterval(() => {
        fetchTasks(true); // Pass 'true' to indicate this is an automatic check
      }, 10000);

      // Clean up the timer if the user leaves the page
      return () => clearInterval(interval);
    }
  }, [navigate]);

   const fetchTasks = async (isBackgroundCheck = false) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const pendingTasks = response.data.filter(t => t.status === 'PENDING');

      // If this is a background check AND there are more pending tasks than before, show the alert!
      if (isBackgroundCheck && pendingTasks.length > tasks.filter(t => t.status === 'PENDING').length) {
        setShowAlert(true);
        // Hide the alert after 6 seconds
        setTimeout(() => setShowAlert(false), 6000);
      }

      setTasks(response.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleUpdateTask = async (taskId, newStatus) => {
    setMessage('Updating task...');
    try {
      const token = localStorage.getItem('token');
      
      await axios.put(`http://localhost:5000/api/tasks/${taskId}`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setMessage(`Task marked as ${newStatus} successfully!`);
      
      // Refresh the task list to move the task to "History"
      fetchTasks();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Failed to update task.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-10">
            {/* AUTOMATIC NOTIFICATION BANNER */}
      {showAlert && (
        <div className="fixed top-16 left-0 right-0 z-50 p-4 animate-bounce">
          <div className="bg-red-500 text-white max-w-md mx-auto p-4 rounded-xl shadow-lg flex items-center justify-between">
            <div>
              <p className="font-bold">🚨 New Task Alert!</p>
              <p className="text-sm">A new product is approaching its expiration date.</p>
            </div>
            <button onClick={() => setShowAlert(false)} className="text-white font-bold text-xl ml-4">
              &times;
            </button>
          </div>
        </div>
      )}
      {/* Mobile-friendly Top Bar */}
      <nav className="bg-indigo-600 text-white shadow-md sticky top-0 z-10">
        <div className="px-4 h-16 flex justify-between items-center">
          <div className="flex items-center">
            <h1 className="text-lg font-bold tracking-wider">MarketGuard</h1>
            <span className="ml-3 bg-indigo-500 px-2 py-1 rounded text-xs uppercase font-semibold">
              Employee
            </span>
          </div>
          <button 
            onClick={handleLogout}
            className="text-sm font-medium bg-indigo-700 hover:bg-indigo-800 px-3 py-1.5 rounded"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 mt-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">My Dashboard</h2>
          <p className="text-gray-500 text-sm">Welcome, {user?.name}.</p>
        </div>

        {message && (
          <div className="bg-blue-100 text-blue-700 p-3 rounded-lg mb-4 text-sm font-medium">
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-500 mt-10">Loading tasks...</p>
        ) : (
          <>
            {/* ======================================= */}
            {/* PENDING TASKS (ACTION NEEDED) */}
            {/* ======================================= */}
            <h3 className="text-lg font-bold text-gray-700 mb-3 mt-4">Action Needed</h3>
            {tasks.filter(t => t.status === 'PENDING').length === 0 ? (
              <div className="bg-white p-6 rounded-xl shadow-sm text-center border border-gray-200 mb-8">
                <p className="text-gray-500">🎉 No pending tasks right now!</p>
              </div>
            ) : (
              <div className="space-y-4 mb-8">
                {tasks.filter(t => t.status === 'PENDING').map((task) => (
                  <div key={task.id} className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-red-500">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-800">{task.product_name}</h3>
                      <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded">
                        PENDING
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1 mb-4">
                      <p>📍 <span className="font-semibold">Location:</span> {task.shelf_location}</p>
                      <p>📦 <span className="font-semibold">Batch:</span> {task.batch_number}</p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleUpdateTask(task.id, 'COMPLETED')}
                        className="flex-1 bg-green-100 text-green-700 font-medium py-2 rounded-lg hover:bg-green-200 transition"
                      >
                        ✓ Mark Checked
                      </button>
                      <button 
                        onClick={() => handleUpdateTask(task.id, 'REMOVED')}
                        className="flex-1 bg-red-100 text-red-700 font-medium py-2 rounded-lg hover:bg-red-200 transition"
                      >
                        🗑 Remove Item
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ======================================= */}
            {/* HISTORY TASKS (COMPLETED / REMOVED) */}
            {/* ======================================= */}
            <h3 className="text-lg font-bold text-gray-700 mb-3">My History</h3>
            {tasks.filter(t => t.status !== 'PENDING').length === 0 ? (
              <p className="text-sm text-gray-500">No history yet.</p>
            ) : (
              <div className="space-y-3">
                {tasks.filter(t => t.status !== 'PENDING').map((task) => (
                  <div key={task.id} className="bg-gray-50 p-4 rounded-xl border border-gray-200 opacity-75">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="text-sm font-bold text-gray-700">{task.product_name}</h4>
                        <p className="text-xs text-gray-500">Batch: {task.batch_number}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-bold rounded ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}