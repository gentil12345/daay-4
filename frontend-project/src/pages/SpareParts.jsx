import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CATEGORIES = ['Engine', 'Brakes', 'Suspension', 'Electrical', 'Body', 'Transmission', 'Cooling', 'Exhaust', 'Other'];
const emptyForm = { name: '', category: '', quantity: '', unitPrice: '' };

export default function SpareParts() {
  const [parts, setParts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState('');

  const fetchParts = async () => {
    try {
      const res = await api.get('/spare-parts');
      setParts(res.data);
    } catch {
      toast.error('Failed to load spare parts.');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { fetchParts(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (Number(form.quantity) < 0 || Number(form.unitPrice) < 0)
      return toast.error('Quantity and Unit Price must be positive.');
    setLoading(true);
    try {
      await api.post('/spare-parts', {
        name: form.name,
        category: form.category,
        quantity: Number(form.quantity),
        unitPrice: Number(form.unitPrice),
      });
      toast.success('Spare part added successfully!');
      setForm(emptyForm);
      fetchParts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add spare part.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = parts.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const totalValue = parts.reduce((sum, p) => sum + (p.totalPrice || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Spare Parts Management</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-600 font-medium">Total Parts</p>
          <p className="text-3xl font-bold text-blue-800">{parts.length}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-sm text-green-600 font-medium">Total Units in Stock</p>
          <p className="text-3xl font-bold text-green-800">{parts.reduce((s, p) => s + p.quantity, 0)}</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
          <p className="text-sm text-purple-600 font-medium">Total Stock Value</p>
          <p className="text-3xl font-bold text-purple-800">{totalValue.toLocaleString()} RWF</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Add New Spare Part</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Part Name *</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} required
                  placeholder="e.g. Brake Pad"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Category *</label>
                <select name="category" value={form.category} onChange={handleChange} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Quantity *</label>
                <input type="number" name="quantity" value={form.quantity} onChange={handleChange} required min="0"
                  placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Unit Price (RWF) *</label>
                <input type="number" name="unitPrice" value={form.unitPrice} onChange={handleChange} required min="0" step="0.01"
                  placeholder="0.00"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              {form.quantity && form.unitPrice && (
                <div className="bg-gray-50 rounded-lg p-3 text-sm">
                  <span className="text-gray-500">Total Price: </span>
                  <span className="font-semibold text-gray-800">
                    {(Number(form.quantity) * Number(form.unitPrice)).toLocaleString()} RWF
                  </span>
                </div>
              )}
              <button type="submit" disabled={loading}
                className="w-full bg-blue-700 hover:bg-blue-800 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60">
                {loading ? 'Adding...' : 'Add Spare Part'}
              </button>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-semibold text-gray-700">Spare Parts List</h2>
              <input type="text" placeholder="Search by name or category..." value={search}
                onChange={e => setSearch(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64" />
            </div>
            {fetching ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-left">
                      <th className="px-3 py-3 font-semibold">#</th>
                      <th className="px-3 py-3 font-semibold">Name</th>
                      <th className="px-3 py-3 font-semibold">Category</th>
                      <th className="px-3 py-3 font-semibold text-right">Qty</th>
                      <th className="px-3 py-3 font-semibold text-right">Unit Price</th>
                      <th className="px-3 py-3 font-semibold text-right">Total Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filtered.length === 0 ? (
                      <tr><td colSpan={6} className="text-center py-8 text-gray-400">No spare parts found.</td></tr>
                    ) : filtered.map((p, i) => (
                      <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-3 py-3 text-gray-400">{i + 1}</td>
                        <td className="px-3 py-3 font-medium text-gray-800">{p.name}</td>
                        <td className="px-3 py-3">
                          <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{p.category}</span>
                        </td>
                        <td className={`px-3 py-3 text-right font-semibold ${p.quantity === 0 ? 'text-red-500' : p.quantity < 5 ? 'text-orange-500' : 'text-gray-800'}`}>
                          {p.quantity}
                        </td>
                        <td className="px-3 py-3 text-right text-gray-600">{Number(p.unitPrice).toLocaleString()}</td>
                        <td className="px-3 py-3 text-right font-semibold text-gray-800">{Number(p.totalPrice).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
