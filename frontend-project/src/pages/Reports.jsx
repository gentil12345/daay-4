import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const TABS = ['Stock Status', 'Stock In Summary', 'Stock Out Summary'];

export default function Reports() {
  const [activeTab, setActiveTab] = useState(0);
  const [stockStatus, setStockStatus] = useState([]);
  const [stockInSummary, setStockInSummary] = useState([]);
  const [stockOutSummary, setStockOutSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, si, so] = await Promise.all([
          api.get('/reports/stock-status'),
          api.get('/reports/stock-in-summary'),
          api.get('/reports/stock-out-summary'),
        ]);
        setStockStatus(s.data);
        setStockInSummary(si.data);
        setStockOutSummary(so.data);
      } catch {
        toast.error('Failed to load reports.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const totalStockValue = stockStatus.reduce((s, r) => s + Number(r.totalPrice || 0), 0);
  const totalStockIn = stockInSummary.reduce((s, r) => s + Number(r.totalValue || 0), 0);
  const totalStockOut = stockOutSummary.reduce((s, r) => s + Number(r.stockOutTotalPrice || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Reports & Stock Status</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
          <p className="text-sm text-blue-600 font-medium">Current Stock Value</p>
          <p className="text-2xl font-bold text-blue-800 mt-1">{totalStockValue.toLocaleString()} RWF</p>
          <p className="text-xs text-blue-500 mt-1">{stockStatus.length} spare part types</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <p className="text-sm text-green-600 font-medium">Total Stock In Value</p>
          <p className="text-2xl font-bold text-green-800 mt-1">{totalStockIn.toLocaleString()} RWF</p>
          <p className="text-xs text-green-500 mt-1">{stockInSummary.length} transactions</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-5">
          <p className="text-sm text-red-600 font-medium">Total Stock Out Value</p>
          <p className="text-2xl font-bold text-red-800 mt-1">{totalStockOut.toLocaleString()} RWF</p>
          <p className="text-xs text-red-500 mt-1">{stockOutSummary.length} transactions</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200">
          {TABS.map((tab, i) => (
            <button key={tab} onClick={() => setActiveTab(i)}
              className={`px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === i ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}>
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700"></div>
            </div>
          ) : (
            <>
              {/* Stock Status */}
              {activeTab === 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 text-left">
                        <th className="px-3 py-3 font-semibold">#</th>
                        <th className="px-3 py-3 font-semibold">Spare Part</th>
                        <th className="px-3 py-3 font-semibold">Category</th>
                        <th className="px-3 py-3 font-semibold text-right">Current Qty</th>
                        <th className="px-3 py-3 font-semibold text-right">Total In</th>
                        <th className="px-3 py-3 font-semibold text-right">Total Out</th>
                        <th className="px-3 py-3 font-semibold text-right">Unit Price</th>
                        <th className="px-3 py-3 font-semibold text-right">Stock Value</th>
                        <th className="px-3 py-3 font-semibold text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {stockStatus.length === 0 ? (
                        <tr><td colSpan={9} className="text-center py-8 text-gray-400">No data available.</td></tr>
                      ) : stockStatus.map((r, i) => (
                        <tr key={r._id} className="hover:bg-gray-50">
                          <td className="px-3 py-3 text-gray-400">{i + 1}</td>
                          <td className="px-3 py-3 font-medium text-gray-800">{r.name}</td>
                          <td className="px-3 py-3"><span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{r.category}</span></td>
                          <td className="px-3 py-3 text-right font-bold text-gray-800">{r.currentQuantity}</td>
                          <td className="px-3 py-3 text-right text-green-600">+{r.totalStockIn}</td>
                          <td className="px-3 py-3 text-right text-red-600">-{r.totalStockOut}</td>
                          <td className="px-3 py-3 text-right text-gray-600">{Number(r.unitPrice).toLocaleString()}</td>
                          <td className="px-3 py-3 text-right font-semibold">{Number(r.totalPrice).toLocaleString()}</td>
                          <td className="px-3 py-3 text-center">
                            {r.currentQuantity === 0 ? (
                              <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-medium">Out of Stock</span>
                            ) : r.currentQuantity < 5 ? (
                              <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full font-medium">Low Stock</span>
                            ) : (
                              <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">In Stock</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Stock In Summary */}
              {activeTab === 1 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 text-left">
                        <th className="px-3 py-3 font-semibold">#</th>
                        <th className="px-3 py-3 font-semibold">Spare Part</th>
                        <th className="px-3 py-3 font-semibold">Category</th>
                        <th className="px-3 py-3 font-semibold text-right">Qty In</th>
                        <th className="px-3 py-3 font-semibold text-right">Unit Price</th>
                        <th className="px-3 py-3 font-semibold text-right">Total Value</th>
                        <th className="px-3 py-3 font-semibold text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {stockInSummary.length === 0 ? (
                        <tr><td colSpan={7} className="text-center py-8 text-gray-400">No stock in records.</td></tr>
                      ) : stockInSummary.map((r, i) => (
                        <tr key={r._id} className="hover:bg-gray-50">
                          <td className="px-3 py-3 text-gray-400">{i + 1}</td>
                          <td className="px-3 py-3 font-medium text-gray-800">{r.sparePartName}</td>
                          <td className="px-3 py-3"><span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">{r.category}</span></td>
                          <td className="px-3 py-3 text-right text-green-600 font-semibold">+{r.stockInQuantity}</td>
                          <td className="px-3 py-3 text-right text-gray-600">{Number(r.unitPrice).toLocaleString()}</td>
                          <td className="px-3 py-3 text-right font-semibold">{Number(r.totalValue).toLocaleString()}</td>
                          <td className="px-3 py-3 text-right text-gray-600">{new Date(r.stockInDate).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    {stockInSummary.length > 0 && (
                      <tfoot>
                        <tr className="bg-green-50 font-semibold">
                          <td colSpan={5} className="px-3 py-3 text-right text-gray-700">Grand Total:</td>
                          <td className="px-3 py-3 text-right text-green-700">{totalStockIn.toLocaleString()} RWF</td>
                          <td></td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              )}

              {/* Stock Out Summary */}
              {activeTab === 2 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 text-left">
                        <th className="px-3 py-3 font-semibold">#</th>
                        <th className="px-3 py-3 font-semibold">Spare Part</th>
                        <th className="px-3 py-3 font-semibold">Category</th>
                        <th className="px-3 py-3 font-semibold text-right">Qty Out</th>
                        <th className="px-3 py-3 font-semibold text-right">Unit Price</th>
                        <th className="px-3 py-3 font-semibold text-right">Total Price</th>
                        <th className="px-3 py-3 font-semibold text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {stockOutSummary.length === 0 ? (
                        <tr><td colSpan={7} className="text-center py-8 text-gray-400">No stock out records.</td></tr>
                      ) : stockOutSummary.map((r, i) => (
                        <tr key={r._id} className="hover:bg-gray-50">
                          <td className="px-3 py-3 text-gray-400">{i + 1}</td>
                          <td className="px-3 py-3 font-medium text-gray-800">{r.sparePartName}</td>
                          <td className="px-3 py-3"><span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full">{r.category}</span></td>
                          <td className="px-3 py-3 text-right text-red-600 font-semibold">-{r.stockOutQuantity}</td>
                          <td className="px-3 py-3 text-right text-gray-600">{Number(r.stockOutUnitPrice).toLocaleString()}</td>
                          <td className="px-3 py-3 text-right font-semibold">{Number(r.stockOutTotalPrice).toLocaleString()}</td>
                          <td className="px-3 py-3 text-right text-gray-600">{new Date(r.stockOutDate).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    {stockOutSummary.length > 0 && (
                      <tfoot>
                        <tr className="bg-red-50 font-semibold">
                          <td colSpan={5} className="px-3 py-3 text-right text-gray-700">Grand Total:</td>
                          <td className="px-3 py-3 text-right text-red-700">{totalStockOut.toLocaleString()} RWF</td>
                          <td></td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
