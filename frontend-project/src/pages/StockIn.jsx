import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const emptyForm = { sparePartId: '', stockInQuantity: '', stockInDate: '' };

export default function StockIn() {
  const [records, setRecords] = useState([]);
  const [parts, setParts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const fetchData = async () => {
    try {
      const [recRes, partsRes] = await Promise.all([
        api.get('/stock-in'),
        api.get('/spare-parts'),
      ]);
      setRecords(recRes.data);
      setParts(partsRes.data);
    } catch {
      toast.error('Failed to load data.');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (Number(form.stockInQuantity) <= 0) return toast.error('Quantity must be greater than 0.');
    setLoading(true);
    try {
      await api.post('/stock-in', {
        sparePartId: form.sparePartId,
        stockInQuantity: Number(form.stockInQuantity),
        stockInDate: form.stockInDate,
      });
      toast.success('Stock In recorded successfully!');
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record stock in.');
    } finally {
      setLoading(false);
    }
  };

  const selectedPart = parts.find(p => p._id === form.sparePartId);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Stock In Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Record Stock In</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Spare Part *</label>
                <select name="sparePartId" value={form.sparePartId} onChange={handleChange} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select spare part</option>
                  {parts.map(p => (
                    <option key={p._id} value={p._id}>{p.name} ({p.category})</option>
                  ))}
                </select>
              </div>

              {selectedPart && (
                <div className="bg-blue-50 rounded-lg p-3 text-sm space-y-1">
                  <p><span className="text-gray-500">Current Stock:</span> <span className="font-semibold">{selectedPart.quantity} units</span></p>
                  <p><span className="text-gray-500">Unit Price:</span> <span className="font-semibold">{Number(selectedPart.unitPrice).toLocaleString()} RWF</span></p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Quantity *</label>
                <input type="number" name="stockInQuantity" value={form.stockInQuantity} onChange={handleChange}
                  required min="1" placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Date *</label>
                <input type="date" name="stockInDate" value={form.stockInDate} onChange={handleChange} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              {selectedPart && form.stockInQuantity && (
                <div className="bg-green-50 rounded-lg p-3 text-sm">
                  <p><span className="text-gray-500">Total Value:</span> <span className="font-semibold text-green-700">{(Number(form.stockInQuantity) * Number(selectedPart.unitPrice)).toLocaleString()} RWF</span></p>
                  <p><span className="text-gray-500">New Stock Level:</span> <span className="font-semibold">{selectedPart.quantity + Number(form.stockInQuantity)} units</span></p>
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60">
                {loading ? 'Recording...' : 'Record Stock In'}
              </button>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Stock In Records</h2>
            {fetching ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-left">
                      <th className="px-3 py-3 font-semibold">#</th>
                      <th className="px-3 py-3 font-semibold">Spare Part</th>
                      <th className="px-3 py-3 font-semibold">Category</th>
                      <th className="px-3 py-3 font-semibold text-right">Qty In</th>
                      <th className="px-3 py-3 font-semibold text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {records.length === 0 ? (
                      <tr><td colSpan={5} className="text-center py-8 text-gray-400">No stock in records yet.</td></tr>
                    ) : records.map((r, i) => (
                      <tr key={r._id} className="hover:bg-gray-50">
                        <td className="px-3 py-3 text-gray-400">{i + 1}</td>
                        <td className="px-3 py-3 font-medium text-gray-800">{r.sparePart?.name}</td>
                        <td className="px-3 py-3">
                          <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">{r.sparePart?.category}</span>
                        </td>
                        <td className="px-3 py-3 text-right font-semibold text-green-700">+{r.stockInQuantity}</td>
                        <td className="px-3 py-3 text-right text-gray-600">{new Date(r.stockInDate).toLocaleDateString()}</td>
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
