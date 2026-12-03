import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  LogOut, 
  MapPin, 
  Package, 
  Check, 
  Trash2, 
  Bell, 
  LayoutDashboard, 
  ClipboardList, 
  CheckCircle, 
  AlertTriangle, 
  User // <-- I added User here so it doesn't crash!
} from 'lucide-react';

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

      // Background timer for automatic notifications (checks every 10 seconds)
      const interval = setInterval(() => {
        fetchTasks(true); 
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [navigate]);

  const fetchTasks = async (isBackgroundCheck = false) => {
    try {
      const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:5000/api/tasks?t=${new Date().getTime()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filter tasks to only show the ones assigned to this specific employee
      const myTasks = response.data;
      const pendingTasks = myTasks.filter(t => t.status === 'PENDING');

      if (isBackgroundCheck && pendingTasks.length > tasks.filter(t => t.status === 'PENDING').length) {
        setShowAlert(true);
        setTimeout(() => setShowAlert(false), 6000);
      }

      setTasks(myTasks);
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
      fetchTasks();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Failed to update task.');
    }
  };

  const pendingCount = tasks.filter(t => t.status === 'PENDING').length;
  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;
  const removedCount = tasks.filter(t => t.status === 'REMOVED').length;

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      
      {/* SIDEBAR (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0B1527] text-white">
        <div className="h-32 flex flex-col items-center justify-center border-b border-gray-700/50">
          <ClipboardList size={32} className="mb-2 text-indigo-400" />
          <h1 className="text-lg font-semibold text-center leading-tight">Employee<br/>Portal</h1>
        </div>

        <nav className="flex-1 py-6 space-y-2">
          <a href="#" className="flex items-center gap-4 px-6 py-3 bg-indigo-600 text-white rounded-r-full mr-4">
            <LayoutDashboard size={20} /> My Tasks
          </a>
        </nav>

        <div className="p-4 border-t border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-full"><User size={20} /></div>
              <div>
                <p className="text-sm font-medium">{user?.name || 'Employee'}</p>
                <p className="text-xs text-gray-400">Store Worker</p>
              </div>
            </div>
            <button onClick={handleLogout} className="text-gray-400 hover:text-white" title="Logout"><LogOut size={20} /></button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
        
        {/* MOBILE HEADER */}
        <div className="md:hidden bg-[#0B1527] text-white p-4 flex justify-between items-center sticky top-0 z-20 shadow-md">
          <div className="flex items-center gap-2">
            <ClipboardList size={24} className="text-indigo-400" />
            <span className="font-bold">MarketGuard</span>
          </div>
          <button onClick={handleLogout} className="text-sm bg-gray-800 px-3 py-1.5 rounded">Logout</button>
        </div>

        {/* NOTIFICATION BANNER */}
        {showAlert && (
          <div className="fixed top-16 left-0 right-0 z-50 p-4 animate-bounce">
            <div className="bg-red-500 text-white max-w-md mx-auto p-4 rounded-xl shadow-lg flex items-center justify-between">
              <div>
                <p className="font-bold flex items-center gap-2">
                  <Bell size={20} /> New Task Alert!
                </p>
                <p className="text-sm">A new product is approaching its expiration date.</p>
              </div>
              <button onClick={() => setShowAlert(false)} className="text-white font-bold text-xl ml-4">
                &times;
              </button>
            </div>
          </div>
        )}

        <div className="p-6 md:p-8 max-w-5xl mx-auto">
          
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900">My Dashboard</h2>
            <p className="text-gray-500">Welcome back, {user?.name}. Here is your daily workload.</p>
          </div>

          {/* STAT CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 flex items-center gap-4">
              <div className="bg-orange-100 p-4 rounded-full text-orange-600"><AlertTriangle size={28} /></div>
              <div>
                <p className="text-gray-600 font-medium">Action Needed</p>
                <h3 className="text-3xl font-bold text-orange-600">{pendingCount}</h3>
              </div>
            </div>
            <div className="bg-green-50 p-6 rounded-2xl border border-green-100 flex items-center gap-4">
              <div className="bg-green-100 p-4 rounded-full text-green-600"><CheckCircle size={28} /></div>
              <div>
                <p className="text-gray-600 font-medium">Completed</p>
                <h3 className="text-3xl font-bold text-green-600">{completedCount}</h3>
              </div>
            </div>
            <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex items-center gap-4">
              <div className="bg-red-100 p-4 rounded-full text-red-600"><Trash2 size={28} /></div>
              <div>
                <p className="text-gray-600 font-medium">Items Removed</p>
                <h3 className="text-3xl font-bold text-red-600">{removedCount}</h3>
              </div>
            </div>
          </div>

          {message && (
            <div className="bg-blue-100 text-blue-700 p-4 rounded-xl mb-6 text-sm font-bold flex items-center justify-center animate-pulse">
              {message}
            </div>
          )}

          {loading ? (
            <p className="text-center text-gray-500 mt-10">Loading tasks...</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* PENDING TASKS (ACTION NEEDED) */}
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <AlertTriangle className="text-orange-500" /> Action Needed
                </h3>
                {pendingCount === 0 ? (
                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                    <p className="text-gray-500 text-lg">🎉 You are all caught up!</p>
                    <p className="text-gray-400 text-sm mt-2">No pending tasks right now.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tasks.filter(t => t.status === 'PENDING').map((task) => (
                      <div key={task.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-orange-500">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="text-lg font-bold text-gray-900">{task.product_name}</h3>
                          <span className="bg-orange-100 text-orange-700 text-xs font-bold px-3 py-1 rounded-full">
                            PENDING
                          </span>
                        </div>
                        
                        <div className="text-sm text-gray-600 space-y-2 mb-5">
                          <p className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg">
                            <MapPin size={16} className="text-gray-400" /> 
                            <span className="font-semibold text-gray-700">Location:</span> {task.shelf_location}
                          </p>
                          <p className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg">
                            <Package size={16} className="text-gray-400" /> 
                            <span className="font-semibold text-gray-700">Batch:</span> {task.batch_number}
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <button 
                            onClick={() => handleUpdateTask(task.id, 'COMPLETED')}
                            className="flex-1 bg-green-500 text-white font-bold py-2.5 rounded-xl hover:bg-green-600 transition flex justify-center items-center gap-2 shadow-sm"
                          >
                            <Check size={18} /> Checked
                          </button>
                          <button 
                            onClick={() => handleUpdateTask(task.id, 'REMOVED')}
                            className="flex-1 bg-red-500 text-white font-bold py-2.5 rounded-xl hover:bg-red-600 transition flex justify-center items-center gap-2 shadow-sm"
                          >
                            <Trash2 size={18} /> Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* HISTORY TASKS (COMPLETED / REMOVED) */}
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <CheckCircle className="text-green-500" /> My History
                </h3>
                {tasks.filter(t => t.status !== 'PENDING').length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                    <p className="text-gray-400 text-sm">No history yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tasks.filter(t => t.status !== 'PENDING').map((task) => (
                      <div key={task.id} className="bg-white p-4 rounded-xl border border-gray-100 opacity-80 flex justify-between items-center shadow-sm">
                        <div>
                          <h4 className="text-sm font-bold text-gray-800">{task.product_name}</h4>
                          <p className="text-xs text-gray-500 mt-1">Batch: {task.batch_number}</p>
                        </div>
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {task.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </main>
    </div>
  );
}