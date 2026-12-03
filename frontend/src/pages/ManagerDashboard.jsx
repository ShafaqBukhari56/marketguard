import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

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

  // Check if user is logged in when the page loads
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(storedUser));
      fetchProducts();
      fetchAllTasks();
    }
  }, [navigate]);

  // Function to fetch products for the dropdown
  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products');
      setProducts(response.data);
      if (response.data.length > 0) {
        setSelectedProduct(response.data[0].id);
      }
    } catch (err) {
      console.error("Failed to load products", err);
    }
  };

  // Function to fetch tasks for the history table
  const fetchAllTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllTasks(response.data);
    } catch (err) {
      console.error("Failed to load tasks", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // --- FUNCTION TO ADD PRODUCT ---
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
      setProductName('');
      setBarcode('');
      setCategory('');
      fetchProducts(); // Refresh dropdown
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to add product.');
    }
  };

  // --- FUNCTION TO ADD BATCH ---
  const handleAddBatch = async (e) => {
    e.preventDefault();
    setBatchMessage('');
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/batches', 
        { 
          product_id: selectedProduct, 
          batch_number: batchNumber, 
          expiration_date: expirationDate, 
          shelf_location: shelfLocation, 
          quantity: quantity 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setBatchMessage('Batch added successfully!');
      setBatchNumber('');
      setExpirationDate('');
      setShelfLocation('');
      setQuantity('');
      setTimeout(() => setBatchMessage(''), 3000);
    } catch (err) {
      setBatchMessage(err.response?.data?.error || 'Failed to add batch.');
    }
  };

  // --- FUNCTION TO GENERATE TASKS ---
  const handleGenerateTasks = async () => {
    setTaskMessage('');
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/tasks/generate', {}, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setTaskMessage(response.data.message);
      fetchAllTasks(); // Refresh the table instantly
      setTimeout(() => setTaskMessage(''), 5000);
    } catch (err) {
      setTaskMessage(err.response?.data?.error || 'Failed to generate tasks.');
    }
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

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Add Product Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Add New Product</h3>
            <p className="text-gray-500 text-sm mb-4">Add a new item to the store's master catalog.</p>
            
            {message && (
              <div className={`p-2 mb-4 text-sm rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {message}
              </div>
            )}
            
            <form onSubmit={handleAddProduct} className="space-y-3">
              <input 
                type="text" 
                placeholder="Product Name (e.g. Bread)" 
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
              <input 
                type="text" 
                placeholder="Barcode (numbers only)" 
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
              />
              <input 
                type="text" 
                placeholder="Category (e.g. Bakery)" 
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <button 
                type="submit" 
                className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Add Product
              </button>
            </form>
          </div>

          {/* Add Batch Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Receive New Stock (Batch)</h3>
            <p className="text-gray-500 text-sm mb-4">Log incoming deliveries with expiration dates.</p>
            
            {batchMessage && (
              <div className={`p-2 mb-4 text-sm rounded ${batchMessage.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {batchMessage}
              </div>
            )}

            <form onSubmit={handleAddBatch} className="space-y-3">
              <select 
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                required
              >
                {products.length === 0 && <option value="">No products found. Add a product first.</option>}
                {products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} (Barcode: {product.barcode})
                  </option>
                ))}
              </select>

              <input 
                type="text" 
                placeholder="Batch Number (e.g. BATCH-A1)" 
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
              />
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Expiration Date</label>
                <input 
                  type="date" 
                  required
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={expirationDate}
                  onChange={(e) => setExpirationDate(e.target.value)}
                />
              </div>

              <input 
                type="text" 
                placeholder="Shelf Location (e.g. Aisle 4)" 
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={shelfLocation}
                onChange={(e) => setShelfLocation(e.target.value)}
              />

              <input 
                type="number" 
                placeholder="Quantity (e.g. 50)" 
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />

              <button 
                type="submit" 
                className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Add Batch
              </button>
            </form>
          </div>

        </div>

        {/* Button to Generate Tasks */}
        <div className="mt-8 bg-green-50 border border-green-200 p-6 rounded-xl">
          <h3 className="text-lg font-bold text-green-800 mb-2">Expiration Check</h3>
          <p className="text-green-700 text-sm mb-4">Run the system to check for products expiring within 2 months and generate tasks for employees.</p>
          
          {taskMessage && (
            <div className="mb-4 p-3 bg-white text-green-700 rounded-lg border border-green-300 font-medium">
              {taskMessage}
            </div>
          )}

          <button 
            onClick={handleGenerateTasks}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition shadow-sm"
          >
            Generate Tasks Now
          </button>
        </div>

        {/* Task History Table */}
                {/* Task History Sections */}
        <div className="mt-8 grid grid-cols-1 gap-8">
          
          {/* 1. PENDING TASKS */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-yellow-50">
              <h3 className="text-lg font-bold text-yellow-800">Pending Tasks</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batch</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {allTasks.filter(task => task.status === 'PENDING').length === 0 ? (
                    <tr><td colSpan="3" className="px-6 py-4 text-center text-gray-500">No pending tasks.</td></tr>
                  ) : (
                    allTasks.filter(task => task.status === 'PENDING').map(task => (
                      <tr key={task.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.product_name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.batch_number}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.assigned_to_name}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. COMPLETED TASKS */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-green-50">
              <h3 className="text-lg font-bold text-green-800">Completed Tasks</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batch</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {allTasks.filter(task => task.status === 'COMPLETED').length === 0 ? (
                    <tr><td colSpan="3" className="px-6 py-4 text-center text-gray-500">No completed tasks yet.</td></tr>
                  ) : (
                    allTasks.filter(task => task.status === 'COMPLETED').map(task => (
                      <tr key={task.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.product_name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.batch_number}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.assigned_to_name}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. REMOVED TASKS */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-red-50">
              <h3 className="text-lg font-bold text-red-800">Removed Tasks</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batch</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {allTasks.filter(task => task.status === 'REMOVED').length === 0 ? (
                    <tr><td colSpan="3" className="px-6 py-4 text-center text-gray-500">No removed tasks yet.</td></tr>
                  ) : (
                    allTasks.filter(task => task.status === 'REMOVED').map(task => (
                      <tr key={task.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.product_name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.batch_number}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.assigned_to_name}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}