import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(storedUser));
      fetchTasks();
    }
  }, [navigate]);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      // Note: In a real app, this route would filter by the specific employee's ID.
      // Our backend route currently fetches all tasks, so we will filter them here in React.
      const response = await axios.get('http://localhost:5000/api/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filter tasks to only show the ones assigned to this specific employee
     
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

  // We will build the update function in the next step
     const handleUpdateTask = async (taskId, newStatus) => {
    setMessage('Updating task...');
    try {
      const token = localStorage.getItem('token');
      
      // Send a PUT request to update the task status
      await axios.put(`http://localhost:5000/api/tasks/${taskId}`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setMessage(`Task marked as ${newStatus} successfully!`);
      
      // Refresh the task list to remove the completed task from the screen
      fetchTasks();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Failed to update task.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-10">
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
          <h2 className="text-xl font-bold text-gray-800">My Tasks</h2>
          <p className="text-gray-500 text-sm">Welcome, {user?.name}. Here are your assigned checks.</p>
        </div>

        {message && (
          <div className="bg-blue-100 text-blue-700 p-3 rounded-lg mb-4 text-sm font-medium">
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-500 mt-10">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-sm text-center border border-gray-200 mt-4">
            <p className="text-gray-500 text-lg">🎉 You are all caught up!</p>
            <p className="text-gray-400 text-sm mt-2">No pending tasks for you right now.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div key={task.id} className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-red-500">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-gray-800">{task.product_name}</h3>
                  <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded">
                    {task.status}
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
      </main>
    </div>
  );
}