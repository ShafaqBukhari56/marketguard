import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, Box, CalendarClock, BarChart3, MapPin, Settings, LogOut, ShoppingCart, User, AlertTriangle, Trash2, CheckCircle
} from 'lucide-react';

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // --- ACTIVE TAB STATE ---
  const [activeTab, setActiveTab] = useState('Dashboard');

  // --- STATES FOR PRODUCT FORM ---
  const [productName, setProductName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');

  // --- STATES FOR BATCH FORM ---
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [shelfLocation, setShelfLocation] = useState('');
  const [quantity, setQuantity] = useState('');
  const [batchMessage, setBatchMessage] = useState('');

  // --- STATE FOR TASK GENERATION & HISTORY ---
  const [taskMessage, setTaskMessage] = useState('');
  const [allTasks, setAllTasks] = useState([]);

  // --- STATES FOR DASHBOARD ANALYTICS ---
  const [allBatches, setAllBatches] = useState([]);
  const [stats, setStats] = useState({ total: 0, expiring: 0, expired: 0, healthy: 0 });

    // --- STATES FOR SETTINGS (Add Employee) ---
  const [employees, setEmployees] = useState([]);
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empMessage, setEmpMessage] = useState('');

  // --- STATES FOR REPORTS ---
  const [employeeReports, setEmployeeReports] = useState([]);

   useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(storedUser));
      fetchData();

      // Auto-refresh data every 10 seconds
      const interval = setInterval(() => {
        fetchData();
      }, 10000);

      return () => clearInterval(interval);
    }
  }, [navigate]);
  // Fetch Products, Batches, and Tasks together
    const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
       const timestamp = new Date().getTime();
      
      // Fetch all data simultaneously
      const [resProducts, resBatches, resTasks, resReports] = await Promise.all([
        axios.get('http://localhost:5000/api/products'),
        axios.get('http://localhost:5000/api/batches'),
        axios.get('http://localhost:5000/api/tasks', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:5000/api/reports/employee-performance', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      // Set Products
      setProducts(resProducts.data);
      if (resProducts.data.length > 0) setSelectedProduct(resProducts.data[0].id);
      
      // Set Batches & Tasks
      setAllBatches(resBatches.data);
      setAllTasks(resTasks.data);

      // Set Employees for Assignment
      setEmployees(resReports.data);

      // Set Employees for Reports Tab
      setEmployeeReports(resReports.data);

      // Calculate Dashboard Stats
      calculateStats(resBatches.data);

    } catch (err) {
      console.error("Failed to load data", err);
    }
  };

  const handleAssignTask = async (taskId, employeeId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/tasks/${taskId}/assign`, 
        { employee_id: employeeId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData(); // Refresh the tasks to show the new assignment
    } catch (err) {
      console.error(err);
      alert("Failed to assign task");
    }
  };

  const calculateStats = (batches) => {
    const today = new Date();
    let expiringCount = 0;
    let expiredCount = 0;

    batches.forEach(batch => {
      const expDate = new Date(batch.expiration_date);
      const diffTime = expDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        expiredCount++;
      } else if (diffDays <= 60) { // 60 days alert
        expiringCount++;
      }
    });

    const total = batches.length;
    const healthy = total - expiringCount - expiredCount;

    setStats({ total, expiring: expiringCount, expired: expiredCount, healthy });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/products', 
        { name: productName, barcode, category },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('Product added successfully!');
      setProductName(''); setBarcode(''); setCategory('');
      fetchData(); // Refresh data
      setTimeout(() => setMessage(''), 3000);
    } catch (err) { setMessage(err.response?.data?.error || 'Failed to add product.'); }
  };

  const handleAddBatch = async (e) => {
    e.preventDefault();
    setBatchMessage('');
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/batches', 
        { product_id: selectedProduct, batch_number: batchNumber, expiration_date: expirationDate, shelf_location: shelfLocation, quantity: quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBatchMessage('Batch added successfully!');
      setBatchNumber(''); setExpirationDate(''); setShelfLocation(''); setQuantity('');
      fetchData(); // Refresh data
      setTimeout(() => setBatchMessage(''), 3000);
    } catch (err) { setBatchMessage(err.response?.data?.error || 'Failed to add batch.'); }
  };

  const handleGenerateTasks = async () => {
    setTaskMessage('');
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/tasks/generate', {}, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTaskMessage(response.data.message);
      fetchData(); // Refresh data
      setTimeout(() => setTaskMessage(''), 5000);
    } catch (err) { setTaskMessage(err.response?.data?.error || 'Failed to generate tasks.'); }
  };

  // Helper to calculate days left for the Pending Actions list
  const getDaysLeft = (dateString) => {
    const today = new Date();
    const expDate = new Date(dateString);
    const diffTime = expDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };
    
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setEmpMessage('');
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/auth/add-employee', 
        { name: empName, email: empEmail, password: empPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEmpMessage('Employee added successfully!');
      setEmpName(''); setEmpEmail(''); setEmpPassword('');
      setTimeout(() => setEmpMessage(''), 3000);
    } catch (err) {
      setEmpMessage(err.response?.data?.error || 'Failed to add employee.');
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      
      {/* SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0B1527] text-white">
        <div className="h-32 flex flex-col items-center justify-center border-b border-gray-700/50">
          <ShoppingCart size={32} className="mb-2" />
          <h1 className="text-lg font-semibold text-center leading-tight">Smart Retail<br/>Product Expiry</h1>
        </div>

        {/* Navigation Links - Now Clickable */}
        <nav className="flex-1 py-6 space-y-2">
          {[
            { name: 'Dashboard', icon: LayoutDashboard },
            { name: 'Inventory', icon: Box },
            { name: 'Expirations', icon: CalendarClock },
            { name: 'Reports', icon: BarChart3 },
            { name: 'Settings', icon: Settings },
          ].map((item) => (
            <button 
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`flex items-center gap-4 px-6 py-3 w-full transition-colors ${
                activeTab === item.name 
                  ? 'bg-blue-600 text-white rounded-r-full mr-4' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              <item.icon size={20} /> {item.name}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gray-600 p-2 rounded-full"><User size={20} /></div>
              <div>
                <p className="text-sm font-medium">{user?.name || 'Manager'}</p>
                <p className="text-xs text-gray-400">Store Manager</p>
              </div>
            </div>
            <button onClick={handleLogout} className="text-gray-400 hover:text-white" title="Logout"><LogOut size={20} /></button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto">
        <div className="md:hidden bg-[#0B1527] text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-2"><ShoppingCart size={24} /><span className="font-bold">MarketGuard</span></div>
          <button onClick={handleLogout} className="text-sm bg-gray-800 px-3 py-1.5 rounded">Logout</button>
        </div>

        <div className="p-6 md:p-8 max-w-7xl mx-auto">
          
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900">{activeTab}</h2>
            <p className="text-gray-500">Welcome back, {user?.name}. Here is your store's overview.</p>
          </div>

          {/* ========================================= */}
          {/* DASHBOARD TAB CONTENT */}
          {/* ========================================= */}
          {activeTab === 'Dashboard' && (
            <>
              {/* 1. STAT CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex flex-col items-center justify-center text-center">
                  <div className="bg-blue-100 p-3 rounded-full mb-3 text-blue-600"><ShoppingCart size={24} /></div>
                  <p className="text-gray-600 font-medium">Total Batches</p>
                  <h3 className="text-3xl font-bold text-gray-900">{stats.total}</h3>
                </div>
                <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 flex flex-col items-center justify-center text-center">
                  <div className="bg-orange-100 p-3 rounded-full mb-3 text-orange-600"><AlertTriangle size={24} /></div>
                  <p className="text-gray-600 font-medium">Expiring Soon</p>
                  <h3 className="text-3xl font-bold text-orange-600">{stats.expiring}</h3>
                </div>
                <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex flex-col items-center justify-center text-center">
                  <div className="bg-red-100 p-3 rounded-full mb-3 text-red-600"><Trash2 size={24} /></div>
                  <p className="text-gray-600 font-medium">Expired</p>
                  <h3 className="text-3xl font-bold text-red-600">{stats.expired}</h3>
                </div>
                <div className="bg-green-50 p-6 rounded-2xl border border-green-100 flex flex-col items-center justify-center text-center">
                  <div className="bg-green-100 p-3 rounded-full mb-3 text-green-600"><CheckCircle size={24} /></div>
                  <p className="text-gray-600 font-medium">Healthy Stock</p>
                  <h3 className="text-3xl font-bold text-green-600">{stats.healthy}</h3>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* 2. PENDING ACTIONS LIST */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Pending Actions</h3>
                  <div className="space-y-4">
                    {allBatches.filter(b => {
                      const days = getDaysLeft(b.expiration_date);
                      return days >= 0 && days <= 60;
                    }).length === 0 ? (
                      <p className="text-gray-500 text-sm">No items expiring soon.</p>
                    ) : (
                      allBatches
                        .filter(b => {
                          const days = getDaysLeft(b.expiration_date);
                          return days >= 0 && days <= 60;
                        })
                        .sort((a, b) => new Date(a.expiration_date) - new Date(b.expiration_date))
                        .slice(0, 5) // Show top 5
                        .map(batch => {
                          const daysLeft = getDaysLeft(batch.expiration_date);
                          const isHighPriority = daysLeft <= 7;
                          return (
                            <div key={batch.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition">
                              <div className="flex items-center gap-4">
                                <div className="bg-gray-100 p-3 rounded-lg"><Box size={20} className="text-gray-600"/></div>
                                <div>
                                  <p className="font-bold text-gray-800">{batch.product_name}</p>
                                  <p className="text-sm text-gray-500">Expiring in {daysLeft} days</p>
                                </div>
                              </div>
                              <span className={`px-3 py-1 text-xs font-bold rounded-full ${isHighPriority ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}>
                                {isHighPriority ? 'High Priority' : 'Medium'}
                              </span>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>

                {/* 3. INVENTORY STATUS CHART (Mockup) */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-bold text-gray-800 mb-6 w-full text-left">Inventory Status</h3>
                  
                  {/* Simple CSS Donut Chart */}
                  <div className="relative w-40 h-40 rounded-full mb-6" style={{
                    background: `conic-gradient(
                      #22c55e 0% ${(stats.healthy / Math.max(stats.total, 1)) * 100}%, 
                      #f97316 ${(stats.healthy / Math.max(stats.total, 1)) * 100}% ${((stats.healthy + stats.expiring) / Math.max(stats.total, 1)) * 100}%, 
                      #ef4444 ${((stats.healthy + stats.expiring) / Math.max(stats.total, 1)) * 100}% 100%
                    )`
                  }}>
                    <div className="absolute inset-4 bg-white rounded-full flex flex-col items-center justify-center">
                      <span className="text-3xl font-extrabold text-gray-900">
                        {stats.total === 0 ? 0 : Math.round((stats.healthy / stats.total) * 100)}%
                      </span>
                      <span className="text-sm font-medium text-gray-500">Healthy</span>
                    </div>
                  </div>

                  <div className="flex gap-6 w-full justify-center">
                    <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1 text-sm font-medium text-gray-600"><span className="w-3 h-3 rounded-full bg-green-500"></span> Healthy</div>
                      <span className="font-bold text-gray-900">{stats.healthy}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1 text-sm font-medium text-gray-600"><span className="w-3 h-3 rounded-full bg-orange-500"></span> Expiring</div>
                      <span className="font-bold text-gray-900">{stats.expiring}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1 text-sm font-medium text-gray-600"><span className="w-3 h-3 rounded-full bg-red-500"></span> Expired</div>
                      <span className="font-bold text-gray-900">{stats.expired}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ========================================= */}
          {/* OTHER TABS (Inventory, etc) */}
          {/* ========================================= */}
          {activeTab === 'Inventory' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
               {/* Add Product Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Box className="text-blue-500" size={20} /> Add New Product
                </h3>
                {message && <div className={`p-2 mb-4 text-sm rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message}</div>}
                <form onSubmit={handleAddProduct} className="space-y-3">
                  <input type="text" placeholder="Product Name" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={productName} onChange={(e) => setProductName(e.target.value)} />
                  <input type="text" placeholder="Barcode" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={barcode} onChange={(e) => setBarcode(e.target.value)} />
                  <input type="text" placeholder="Category" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={category} onChange={(e) => setCategory(e.target.value)} />
                  <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition">Add Product</button>
                </form>
              </div>

              {/* Add Batch Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <CalendarClock className="text-blue-500" size={20} /> Receive New Stock
                </h3>
                {batchMessage && <div className={`p-2 mb-4 text-sm rounded ${batchMessage.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{batchMessage}</div>}
                <form onSubmit={handleAddBatch} className="space-y-3">
                  <select className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white" value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)} required>
                    {products.length === 0 && <option value="">No products found.</option>}
                    {products.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}
                  </select>
                  <input type="text" placeholder="Batch Number" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} />
                  <input type="date" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={expirationDate} onChange={(e) => setExpirationDate(e.target.value)} />
                  <input type="text" placeholder="Shelf Location" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={shelfLocation} onChange={(e) => setShelfLocation(e.target.value)} />
                  <input type="number" placeholder="Quantity" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                  <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition">Add Batch</button>
                </form>
              </div>
            </div>
          )}

          {/* ========================================= */}
          {/* EXPIRATIONS TAB (Task Generation) */}
          {/* ========================================= */}
          {activeTab === 'Expirations' && (
            <>
              <div className="bg-white border-l-4 border-blue-500 p-6 rounded-2xl shadow-sm mb-8 flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                  <h3 className="text-lg font-bold text-gray-800">Expiration Check</h3>
                  <p className="text-gray-500 text-sm">Scan inventory and generate tasks for products expiring within 2 months.</p>
                  {taskMessage && <p className="text-sm text-blue-600 font-medium mt-2">{taskMessage}</p>}
                </div>
                <button onClick={handleGenerateTasks} className="bg-[#0B1527] hover:bg-gray-800 text-white font-bold py-2 px-6 rounded-lg transition shadow-sm w-full md:w-auto">
                  Run Check Now
                </button>
              </div>

              {/* Task Lists */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                  <h3 className="text-md font-bold text-yellow-600 mb-4 flex items-center gap-2"><CalendarClock size={18}/> Pending Tasks (Assign Workers)</h3>
                  <div className="space-y-3">
                    {allTasks.filter(t => t.status === 'PENDING').length === 0 ? <p className="text-sm text-gray-400">None</p> : 
                    allTasks.filter(t => t.status === 'PENDING').map(t => (
                      <div key={t.id} className="p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                        <p className="font-bold text-gray-800 text-sm">{t.product_name}</p>
                        
                        {/* Dropdown to assign employee */}
                        <div className="mt-2">
                          <select 
                            className="w-full text-sm px-2 py-1.5 border rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            value={t.assigned_to || ''}
                            onChange={(e) => handleAssignTask(t.id, e.target.value)}
                          >
                            <option value="" disabled>-- Assign to Employee --</option>
                            {employees.map(emp => (
                              <option key={emp.id} value={emp.id}>{emp.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                  <h3 className="text-md font-bold text-green-600 mb-4 flex items-center gap-2"><CheckCircle size={18}/> Completed</h3>
                  <div className="space-y-3">
                    {allTasks.filter(t => t.status === 'COMPLETED').length === 0 ? <p className="text-sm text-gray-400">None</p> : 
                    allTasks.filter(t => t.status === 'COMPLETED').map(t => (
                      <div key={t.id} className="p-3 bg-green-50 rounded-lg border border-green-100">
                        <p className="font-bold text-gray-800 text-sm">{t.product_name}</p>
                        <p className="text-xs text-gray-500 mt-1">By: {t.assigned_to_name}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                  <h3 className="text-md font-bold text-red-600 mb-4 flex items-center gap-2"><Trash2 size={18}/> Removed</h3>
                  <div className="space-y-3">
                    {allTasks.filter(t => t.status === 'REMOVED').length === 0 ? <p className="text-sm text-gray-400">None</p> : 
                    allTasks.filter(t => t.status === 'REMOVED').map(t => (
                      <div key={t.id} className="p-3 bg-red-50 rounded-lg border border-red-100">
                        <p className="font-bold text-gray-800 text-sm">{t.product_name}</p>
                        <p className="text-xs text-gray-500 mt-1">By: {t.assigned_to_name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

        </div>

          {/* ========================================= */}
          {/* SETTINGS TAB */}
          {/* ========================================= */}
          {activeTab === 'Settings' && (
            <div className="max-w-2xl bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User className="text-blue-500" size={24} /> Add New Employee
              </h3>
              <p className="text-gray-500 text-sm mb-6">Create login credentials for a new store worker.</p>
              
              {empMessage && (
                <div className={`p-3 mb-4 text-sm font-medium rounded ${empMessage.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {empMessage}
                </div>
              )}

              <form onSubmit={handleAddEmployee} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input type="text" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={empName} onChange={(e) => setEmpName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input type="email" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Temporary Password</label>
                  <input type="text" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={empPassword} onChange={(e) => setEmpPassword(e.target.value)} />
                </div>
                <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition">Create Employee Account</button>
              </form>
            </div>
          )}

          {/* ========================================= */}
          {/* REPORTS TAB */}
          {/* ========================================= */}
          {activeTab === 'Reports' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-200 bg-gray-50">
                <h3 className="text-xl font-bold text-gray-800">Employee Performance Report</h3>
                <p className="text-gray-500 text-sm">See how many tasks each employee has assigned, completed, and removed.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-white">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Employee Name</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Assigned Tasks</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tasks Completed</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Items Removed</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {employeeReports.length === 0 ? (
                      <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">No employee data available.</td></tr>
                    ) : (
                      employeeReports.map((report) => (
                        <tr key={report.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{report.name}</td>
                          
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-blue-100 text-blue-800">
                              {report.assigned_tasks} Assigned
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-green-100 text-green-800">
                              {report.completed_tasks} Checked
                            </span>
                          </td>
                          
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-red-100 text-red-800">
                              {report.removed_tasks} Removed
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

      </main>
    </div>
  );
}