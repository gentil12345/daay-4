import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const emptyForm = { sparePartId: '', stockOutQuantity: '', stockOutUnitPrice: '', stockOutDate: '' };

export default function StockOut() {
  const [records, setRecords] = useState([]);
  const [parts, setParts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchData = async () => {
    try {
      const [recRes, partsRes] = await Promise.all([
        api.get('/stock-out'),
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
    if (Number(form.stockOutQuantity) <= 0) return toast.error('Quantity must be greater than 0.');
    if (Number(form.stockOutUnitPrice) <= 0) return toast.error('Unit price must be greater than 0.');
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/stock-out/${editId}`, {
          sparePartId: form.sparePartId,
          stockOutQuantity: Number(form.stockOutQuantity),
          stockOutUnitPrice: Number(form.stockOutUnitPrice),
          stockOutDate: form.stockOutDate,
        });
        toast.success('Stock Out record updated!');
        setEditId(null);
      } else {
        await api.post('/stock-out', {
          sparePartId: form.sparePartId,
          stockOutQuantity: Number(form.stockOutQuantity),
          stockOutUnitPrice: Number(form.stockOutUnitPrice),
          stockOutDate: form.stockOutDate,
        });
        toast.success('Stock Out recorded successfully!');
      }
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (r) => {
    setEditId(r._id);
    setForm({
      sparePartId: r.sparePart?._id || '',
      stockOutQuantity: String(r.stockOutQuantity),
      stockOutUnitPrice: String(r.stockOutUnitPrice),
      stockOutDate: r.stockOutDate?.split('T')[0] || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/stock-out/${id}`);
      toast.success('Record deleted.');
      setDeleteConfirm(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    }
  };

  const cancelEdit = () => { setEditId(null); setForm(emptyForm); };

  const selectedPart = parts.find(p => p._id === form.sparePartId);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Stock Out Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
              {editId ? '✏️ Edit Stock Out Record' : 'Record Stock Out'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Spare Part *</label>
                <select name="sparePartId" value={form.sparePartId} onChange={handleChange} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400">
                  <option value="">Select spare part</option>
                  {parts.map(p => (
                    <option key={p._id} value={p._id}>{p.name} — Stock: {p.quantity}</option>
                  ))}
                </select>
              </div>

              {selectedPart && (
                <div className="bg-orange-50 rounded-lg p-3 text-sm">
                  <p><span className="text-gray-500">Available:</span> <span className={`font-semibold ${selectedPart.quantity === 0 ? 'text-red-600' : 'text-gray-800'}`}>{selectedPart.quantity} units</span></p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Quantity *</label>
                <input type="number" name="stockOutQuantity" value={form.stockOutQuantity} onChange={handleChange}
                  required min="1" placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Unit Price (RWF) *</label>
                <input type="number" name="stockOutUnitPrice" value={form.stockOutUnitPrice} onChange={handleChange}
                  required min="0" step="0.01" placeholder="0.00"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Date *</label>
                <input type="date" name="stockOutDate" value={form.stockOutDate} onChange={handleChange} required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400" />
              </div>

              {form.stockOutQuantity && form.stockOutUnitPrice && (
                <div className="bg-red-50 rounded-lg p-3 text-sm">
                  <span className="text-gray-500">Total Price: </span>
                  <span className="font-semibold text-red-700">
                    {(Number(form.stockOutQuantity) * Number(form.stockOutUnitPrice)).toLocaleString()} RWF
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                <button type="submit" disabled={loading}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60">
                  {loading ? 'Saving...' : editId ? 'Update Record' : 'Record Stock Out'}
                </button>
                {editId && (
                  <button type="button" onClick={cancelEdit}
                    className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Table */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Stock Out Records</h2>
            {fetching ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-left">
                      <th className="px-3 py-3 font-semibold">#</th>
                      <th className="px-3 py-3 font-semibold">Spare Part</th>
                      <th className="px-3 py-3 font-semibold text-right">Qty</th>
                      <th className="px-3 py-3 font-semibold text-right">Unit Price</th>
                      <th className="px-3 py-3 font-semibold text-right">Total</th>
                      <th className="px-3 py-3 font-semibold text-right">Date</th>
                      <th className="px-3 py-3 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {records.length === 0 ? (
                      <tr><td colSpan={7} className="text-center py-8 text-gray-400">No stock out records yet.</td></tr>
                    ) : records.map((r, i) => (
                      <tr key={r._id} className={`hover:bg-gray-50 ${editId === r._id ? 'bg-yellow-50' : ''}`}>
                        <td className="px-3 py-3 text-gray-400">{i + 1}</td>
                        <td className="px-3 py-3 font-medium text-gray-800">{r.sparePart?.name}</td>
                        <td className="px-3 py-3 text-right font-semibold text-red-600">-{r.stockOutQuantity}</td>
                        <td className="px-3 py-3 text-right text-gray-600">{Number(r.stockOutUnitPrice).toLocaleString()}</td>
                        <td className="px-3 py-3 text-right font-semibold text-gray-800">{Number(r.stockOutTotalPrice).toLocaleString()}</td>
                        <td className="px-3 py-3 text-right text-gray-600">{new Date(r.stockOutDate).toLocaleDateString()}</td>
                        <td className="px-3 py-3 text-center">
                          <div className="flex gap-1 justify-center">
                            <button onClick={() => handleEdit(r)}
                              className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 text-xs px-2 py-1 rounded font-medium">Edit</button>
                            <button onClick={() => setDeleteConfirm(r._id)}
                              className="bg-red-100 hover:bg-red-200 text-red-700 text-xs px-2 py-1 rounded font-medium">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Confirm Delete</h3>
            <p className="text-gray-600 text-sm mb-6">Are you sure? The quantity will be restored to the spare part.</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 rounded-lg">Delete</button>
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-300 text-gray-600 hover:bg-gray-50 font-medium py-2 rounded-lg">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
