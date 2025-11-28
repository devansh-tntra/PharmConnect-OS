
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Icons, MENU_ITEMS } from './constants';
import { InventoryItem, Supplier, PurchaseOrder, Delivery } from './types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from './services/api';

// --- Context ---
const AppContext = React.createContext<{
  inventory: InventoryItem[];
  suppliers: Supplier[];
  orders: PurchaseOrder[];
  deliveries: Delivery[];
  setOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  updateInventory: (newData: InventoryItem[]) => void;
  refreshData: () => void;
}>({
  inventory: [],
  suppliers: [],
  orders: [],
  deliveries: [],
  setOrders: () => {},
  updateInventory: () => {},
  refreshData: () => {},
});

// --- Components ---

const Sidebar = () => {
  const location = useLocation();
  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 z-20 shadow-xl">
      <div className="p-6 border-b border-slate-700 flex items-center gap-3">
        <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
            <span className="font-bold text-lg text-white">P</span>
        </div>
        <div>
            <h1 className="text-xl font-bold tracking-tight">PharmConnect</h1>
            <p className="text-xs text-slate-400">OS v1.0.4</p>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {MENU_ITEMS.map((item) => {
          const isActive = location.pathname === `/${item.id}` || (location.pathname === '/' && item.id === 'dashboard');
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              to={`/${item.id}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">JD</div>
          <div>
            <p className="text-sm font-medium">Jane Doe</p>
            <p className="text-xs text-slate-400">Head Pharmacist</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Pages ---

const Dashboard = () => {
  const { inventory, deliveries, orders } = React.useContext(AppContext);

  const lowStockCount = inventory.filter(i => i.stockLevel <= i.safetyStock).length;
  const activeDeliveries = deliveries.filter(d => d.status === 'Out for Delivery').length;
  const pendingOrdersValue = orders
    .filter(o => o.status === 'Draft' || o.status === 'Pending Approval')
    .reduce((acc, curr) => acc + curr.totalCost, 0);

  // Chart Data preparation
  const expiryData = useMemo(() => {
     return [
        { month: 'Jun', expiring: 2 },
        { month: 'Jul', expiring: 0 },
        { month: 'Aug', expiring: 5 },
        { month: 'Sep', expiring: 1 },
        { month: 'Oct', expiring: 3 },
     ];
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">Pharmacy Overview</h2>
        <p className="text-slate-500">Real-time operational snapshot.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="flex justify-between items-start z-10 relative">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase">Low Stock Alerts</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-2">{lowStockCount}</h3>
              <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                 <Icons.AlertTriangle className="w-4 h-4" /> Immediate Action Required
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg text-red-500">
              <Icons.Box className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase">Pending Orders</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-2">${pendingOrdersValue.toLocaleString()}</h3>
              <p className="text-sm text-teal-600 mt-1">Awaiting approval</p>
            </div>
            <div className="p-3 bg-teal-50 rounded-lg text-teal-600">
              <Icons.ShoppingCart className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
           <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase">Active Deliveries</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-2">{activeDeliveries}</h3>
              <p className="text-sm text-blue-500 mt-1">Currently on route</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg text-blue-500">
              <Icons.Truck className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
             <h3 className="font-semibold text-slate-800 mb-4">Upcoming Expiries (6 Months)</h3>
             <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={expiryData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="expiring" fill="#f87171" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
             </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
            <h3 className="font-semibold text-slate-800 mb-4">System Alerts</h3>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                {inventory.filter(i => i.stockLevel < i.safetyStock).slice(0, 5).map(item => (
                    <div key={item.ndc} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-red-500"></div>
                            <div>
                                <p className="font-medium text-slate-700 text-sm">{item.name}</p>
                                <p className="text-xs text-slate-500">Stock: {item.stockLevel} / Safety: {item.safetyStock}</p>
                            </div>
                        </div>
                        <Link to="/ordering" className="text-xs font-medium text-teal-600 hover:text-teal-700 hover:underline">
                            Order Now
                        </Link>
                    </div>
                ))}
                {deliveries.filter(d => d.status === 'Failed').map(del => (
                     <div key={del.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                        <div className="flex items-center gap-3">
                            <Icons.AlertTriangle className="w-4 h-4 text-red-500" />
                            <div>
                                <p className="font-medium text-slate-700 text-sm">Delivery Issue</p>
                                <p className="text-xs text-slate-500">{del.patientName} - {del.address}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

const Inventory = () => {
  const { inventory } = React.useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  const filtered = inventory.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.ndc.includes(searchTerm));

  const handleAiAnalyze = async () => {
      setAnalyzing(true);
      const result = await api.analyzeRisks(inventory);
      setAiAnalysis(result);
      setAnalyzing(false);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
       <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Inventory Management</h2>
            <p className="text-slate-500">Live feed from PioneerRx (Simulated).</p>
        </div>
        <div className="flex items-center gap-3">
            <button 
                onClick={handleAiAnalyze}
                disabled={analyzing}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
            >
                <Icons.Sparkles className="w-4 h-4" />
                {analyzing ? 'Analyzing...' : 'AI Risk Analysis'}
            </button>
            <button className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50">
                Import CSV
            </button>
        </div>
      </header>

      {aiAnalysis && (
          <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-xl animate-fade-in relative">
              <button 
                onClick={() => setAiAnalysis(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
              >
                  ✕
              </button>
              <h3 className="flex items-center gap-2 text-indigo-900 font-bold mb-3">
                  <Icons.Sparkles className="w-5 h-5 text-indigo-600" />
                  Gemini Insight
              </h3>
              <div className="prose prose-sm max-w-none text-slate-700">
                  <pre className="whitespace-pre-wrap font-sans">{aiAnalysis}</pre>
              </div>
          </div>
      )}

      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100">
            <div className="relative max-w-md">
                <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search by name or NDC..." 
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
        <div className="overflow-x-auto flex-1 custom-scrollbar">
            <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold sticky top-0">
                    <tr>
                        <th className="px-6 py-4">Drug Name</th>
                        <th className="px-6 py-4">NDC</th>
                        <th className="px-6 py-4">Stock Level</th>
                        <th className="px-6 py-4">Daily Usage (Avg)</th>
                        <th className="px-6 py-4">Days Remaining</th>
                        <th className="px-6 py-4">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                    {filtered.map(item => {
                        const daysRemaining = item.averageDailyUsage > 0 ? Math.floor(item.stockLevel / item.averageDailyUsage) : 999;
                        const isLow = item.stockLevel <= item.safetyStock;
                        return (
                            <tr key={item.ndc} className="hover:bg-slate-50 transition">
                                <td className="px-6 py-4 font-medium">{item.name}</td>
                                <td className="px-6 py-4 text-slate-500">{item.ndc}</td>
                                <td className="px-6 py-4">{item.stockLevel}</td>
                                <td className="px-6 py-4">{item.averageDailyUsage}</td>
                                <td className="px-6 py-4">
                                    <span className={`${daysRemaining < 5 ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                                        {daysRemaining > 365 ? '> 1 Year' : `${daysRemaining} days`}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    {isLow ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                            Low Stock
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            Healthy
                                        </span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

const SmartOrdering = () => {
    const { inventory, suppliers, orders, setOrders } = React.useContext(AppContext);
    const [generatedOrders, setGeneratedOrders] = useState<Record<string, PurchaseOrder>>({});
    const [view, setView] = useState<'generate' | 'history'>('generate');
    const [loading, setLoading] = useState(false);

    const loadSuggestions = useCallback(async () => {
        setLoading(true);
        const suggestions = await api.getOrderSuggestions(inventory, suppliers);
        setGeneratedOrders(suggestions);
        setLoading(false);
    }, [inventory, suppliers]);

    useEffect(() => {
        loadSuggestions();
    }, [loadSuggestions]);

    const approveOrder = async (orderId: string, supplierId: string) => {
        const order = generatedOrders[supplierId];
        if (order) {
            const confirmedOrder = await api.submitOrder(order);
            setOrders(prev => [...prev, confirmedOrder]);
            const newGenerated = { ...generatedOrders };
            delete newGenerated[supplierId];
            setGeneratedOrders(newGenerated);
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Smart Ordering</h2>
                    <p className="text-slate-500">Automated PO generation based on depletion usage.</p>
                </div>
                <div className="flex bg-slate-200 p-1 rounded-lg">
                    <button 
                        onClick={() => setView('generate')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${view === 'generate' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
                    >
                        Suggestions
                    </button>
                    <button 
                        onClick={() => setView('history')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${view === 'history' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
                    >
                        Order History
                    </button>
                </div>
            </header>

            {view === 'generate' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {loading ? (
                         <div className="col-span-full py-12 text-center text-slate-400">Thinking...</div>
                    ) : Object.keys(generatedOrders).length === 0 ? (
                        <div className="col-span-full p-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
                            <div className="inline-flex p-4 bg-green-50 rounded-full text-green-500 mb-4">
                                <Icons.CheckCircle className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-medium text-slate-800">All Stock Levels Optimal</h3>
                            <p className="text-slate-500">No purchase orders needed at this time based on current usage trends.</p>
                        </div>
                    ) : (
                        (Object.values(generatedOrders) as PurchaseOrder[]).map(order => {
                            const supplier = suppliers.find(s => s.id === order.supplierId);
                            if (!supplier) return null;
                            const isBelowMin = order.totalCost < supplier.minOrderAmount;

                            return (
                                <div key={order.supplierId} className="bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col">
                                    <div className="p-5 border-b border-slate-100 flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-lg text-slate-800">{supplier.name}</h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                                                    {supplier.shippingType} Shipping
                                                </span>
                                                <span className="text-xs text-slate-500">Cutoff: {supplier.cutoffTime}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-slate-800">${order.totalCost.toLocaleString()}</p>
                                            <p className="text-xs text-slate-500">Min Order: ${supplier.minOrderAmount}</p>
                                        </div>
                                    </div>
                                    <div className="p-5 flex-1 overflow-y-auto max-h-64 custom-scrollbar">
                                        <table className="w-full text-sm text-left">
                                            <thead>
                                                <tr className="text-slate-400 border-b border-slate-100">
                                                    <th className="pb-2 font-medium">Item</th>
                                                    <th className="pb-2 font-medium text-right">Qty (Packs)</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {order.items.map(item => {
                                                    const invItem = inventory.find(i => i.ndc === item.ndc);
                                                    return (
                                                        <tr key={item.ndc}>
                                                            <td className="py-2">
                                                                <p className="font-medium text-slate-700">{invItem?.name}</p>
                                                                <p className="text-xs text-slate-400">{item.ndc}</p>
                                                            </td>
                                                            <td className="py-2 text-right text-slate-700">{item.quantity}</td>
                                                        </tr>
                                                    )
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="p-5 bg-slate-50 border-t border-slate-100 rounded-b-xl">
                                        {isBelowMin && (
                                            <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 text-sm rounded border border-yellow-200 flex items-start gap-2">
                                                <Icons.AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                                                This order is below the minimum order amount ($ {supplier.minOrderAmount}). Shipping fees may apply.
                                            </div>
                                        )}
                                        <button 
                                            onClick={() => approveOrder(order.id, supplier.id)}
                                            className="w-full py-2.5 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 transition shadow-sm hover:shadow"
                                        >
                                            Approve & Send PO
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {view === 'history' && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Order ID</th>
                                <th className="px-6 py-4">Supplier</th>
                                <th className="px-6 py-4">Total</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {orders.map(order => {
                                 const supplier = suppliers.find(s => s.id === order.supplierId);
                                return (
                                    <tr key={order.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 font-mono text-slate-600">{order.id}</td>
                                        <td className="px-6 py-4">{supplier?.name || 'Unknown'}</td>
                                        <td className="px-6 py-4 font-medium">${order.totalCost.toLocaleString()}</td>
                                        <td className="px-6 py-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const Deliveries = () => {
    const { deliveries } = React.useContext(AppContext);

    return (
        <div className="space-y-6">
            <header>
                <h2 className="text-2xl font-bold text-slate-800">Outbound Deliveries</h2>
                <p className="text-slate-500">Track driver status and patient receipts.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {/* Columns for Kanban-like view */}
                 {(['Preparing', 'Out for Delivery', 'Delivered'] as const).map(status => (
                     <div key={status} className="bg-slate-100/50 p-4 rounded-xl flex flex-col h-[calc(100vh-12rem)]">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase mb-4 flex items-center justify-between">
                            {status}
                            <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full text-xs">
                                {deliveries.filter(d => d.status === status).length}
                            </span>
                        </h3>
                        <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1">
                            {deliveries.filter(d => d.status === status).map(delivery => (
                                <div key={delivery.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-100 group hover:shadow-md transition">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-slate-800">{delivery.patientName}</h4>
                                        <span className="text-xs font-mono text-slate-400">#{delivery.id.split('_')[1]}</span>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-3">{delivery.address}</p>
                                    <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-50 pt-3">
                                        <div className="flex items-center gap-1">
                                            <Icons.Truck className="w-3 h-3" />
                                            {delivery.driverName || 'Unassigned'}
                                        </div>
                                        <span>ETA: {delivery.estimatedArrival}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                     </div>
                 ))}
            </div>
        </div>
    );
};

// --- Main App Shell ---

const AIAssistant = () => {
    const { inventory } = React.useContext(AppContext);
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{role: 'user'|'ai', text: string}[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setLoading(true);

        const response = await api.chat(userMsg, inventory);
        
        setMessages(prev => [...prev, { role: 'ai', text: response }]);
        setLoading(false);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
            {isOpen && (
                <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-80 mb-4 overflow-hidden pointer-events-auto flex flex-col animate-fade-in-up" style={{maxHeight: '500px'}}>
                    <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
                        <div className="flex items-center gap-2">
                             <Icons.Sparkles className="w-4 h-4 text-teal-400" />
                             <span className="font-medium">PharmConnect AI</span>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-3 custom-scrollbar" style={{height: '300px'}}>
                        {messages.length === 0 && (
                            <p className="text-center text-sm text-slate-400 mt-8">Ask me about stock levels, suppliers, or usage trends.</p>
                        )}
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-lg text-sm ${
                                    m.role === 'user' 
                                    ? 'bg-teal-600 text-white rounded-br-none' 
                                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                                }`}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                             <div className="flex justify-start">
                                <div className="bg-white border border-slate-200 px-4 py-2 rounded-lg rounded-bl-none shadow-sm text-xs text-slate-500 italic">
                                    Thinking...
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
                        <input 
                            type="text" 
                            className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                            placeholder="Ask about inventory..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button 
                            onClick={handleSend}
                            disabled={loading}
                            className="p-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50"
                        >
                            <Icons.ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="pointer-events-auto w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition flex items-center justify-center"
            >
                <Icons.Sparkles className="w-6 h-6" />
            </button>
        </div>
    )
}

const App = () => {
  // Global State implementation
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);

  const refreshData = async () => {
     // Parallel fetch for initial load
     const [invData, supData, ordData, delData] = await Promise.all([
        api.getInventory(),
        api.getSuppliers(),
        api.getOrders(),
        api.getDeliveries()
     ]);
     setInventory(invData);
     setSuppliers(supData);
     setOrders(ordData);
     setDeliveries(delData);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const contextValue = {
    inventory,
    suppliers,
    orders,
    deliveries,
    setOrders,
    updateInventory: setInventory,
    refreshData
  };

  return (
    <AppContext.Provider value={contextValue}>
      <Router>
        <div className="flex min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
          <Sidebar />
          <div className="flex-1 ml-64 p-8 relative">
             <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/ordering" element={<SmartOrdering />} />
                <Route path="/deliveries" element={<Deliveries />} />
             </Routes>
             <AIAssistant />
          </div>
        </div>
      </Router>
    </AppContext.Provider>
  );
};

export default App;
