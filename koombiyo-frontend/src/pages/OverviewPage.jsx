import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { Users, Flame, TrendingUp, Layers, Eye, Clock } from 'lucide-react';

const platformColors = {
  Facebook: '#1877F2',
  TikTok: '#000000',
  Instagram: '#E1306C',
};

function OverviewPage() {
  const [stats, setStats] = useState({ total: 0, hot: 0, recentlyAdded: 0, platforms: 0 });
  const [platformDist, setPlatformDist] = useState([]);
  const [recentSellers, setRecentSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
      try {
        const res = await api.get('/sellers?limit=1000');
        const sellers = res.data.data;
        
        const total = sellers.length;
        const hot = sellers.filter(s => s.score >= 4).length;
        
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentlyAdded = sellers.filter(s => new Date(s.created_at) >= thirtyDaysAgo).length;
        
        const uniquePlatforms = new Set(sellers.map(s => s.platform));
        const platforms = uniquePlatforms.size;
        
        setStats({ total, hot, recentlyAdded, platforms });
        
        const plat = ['Facebook', 'TikTok', 'Instagram'].map(p => ({
          name: p,
          value: sellers.filter(s => s.platform === p).length,
        }));
        setPlatformDist(plat);
        
        const recent = [...sellers]
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 5);
        setRecentSellers(recent);
        
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    fetchStats();
  }, []);

  const getHotBadge = (score) => {
    if (score >= 4) {
      return <span className="ml-2 text-xs bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-400 px-2 py-0.5 rounded-full flex items-center gap-1">🔥 Hot</span>;
    }
    return null;
  };

  return (
    <div className="max-w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track your Sri Lankan social media seller leads</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Sellers</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <Users size={24} className="text-blue-500" />
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Hot Leads</p>
              <p className="text-3xl font-bold text-orange-500">{stats.hot}</p>
            </div>
            <div className="w-12 h-12 bg-orange-50 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
              <Flame size={24} className="text-orange-500" />
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Recently Added</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.recentlyAdded}</p>
            </div>
            <div className="w-12 h-12 bg-green-50 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
              <Clock size={24} className="text-green-500" />
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Platforms</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.platforms}</p>
            </div>
            <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
              <Layers size={24} className="text-purple-500" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Charts and Recent Sellers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Platform Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie 
                data={platformDist} 
                dataKey="value" 
                nameKey="name" 
                cx="50%" 
                cy="50%" 
                outerRadius={80}
                label={({ name, value }) => `${name} ${value}`}
              >
                {platformDist.map((entry) => (
                  <Cell key={entry.name} fill={platformColors[entry.name] || '#ccc'} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', border: 'none', color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4">
            {platformDist.map(p => (
              <div key={p.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: platformColors[p.name] }}></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">{p.name}</span>
                <span className="text-sm font-semibold text-gray-800 dark:text-white">{p.value}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-dark-border">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Recent Sellers</h2>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-dark-border">
            {recentSellers.map(seller => (
              <Link 
                key={seller.id} 
                to={`/sellers/${seller.id}`}
                className="block p-4 hover:bg-gray-50 dark:hover:bg-dark-hover transition group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-800 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition">
                        {seller.name}
                      </span>
                      <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-dark-bg text-gray-600 dark:text-gray-400 rounded-full">
                        {seller.platform}
                      </span>
                      {getHotBadge(seller.score)}
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className={`px-2 py-0.5 rounded-full ${
                        seller.status === 'New' ? 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300' :
                        seller.status === 'Contacted' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                        'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                      }`}>
                        {seller.status}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">{seller.followers.toLocaleString()} followers</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-semibold ${seller.score >= 4 ? 'text-orange-500' : 'text-gray-600 dark:text-gray-400'}`}>
                      Score: {seller.score}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {new Date(seller.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
            {recentSellers.length === 0 && !loading && (
              <div className="p-8 text-center text-gray-400 dark:text-gray-500">No sellers found</div>
            )}
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link 
          to="/hot-leads" 
          className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-5 text-white hover:shadow-lg transition"
        >
          <div className="flex items-center justify-between">
            <div>
              <Flame size={28} />
              <p className="text-lg font-semibold mt-2">Hot Leads</p>
              <p className="text-sm opacity-90">View all hot leads</p>
            </div>
            <div className="text-3xl font-bold">{stats.hot}</div>
          </div>
        </Link>
        
        <Link 
          to="/add" 
          className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-5 text-white hover:shadow-lg transition"
        >
          <div className="flex items-center justify-between">
            <div>
              <Users size={28} />
              <p className="text-lg font-semibold mt-2">Add Seller</p>
              <p className="text-sm opacity-90">Add new seller manually</p>
            </div>
            <div className="text-3xl font-bold">+</div>
          </div>
        </Link>
        
        <Link 
          to="/sellers" 
          className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-5 text-white hover:shadow-lg transition"
        >
          <div className="flex items-center justify-between">
            <div>
              <Eye size={28} />
              <p className="text-lg font-semibold mt-2">All Sellers</p>
              <p className="text-sm opacity-90">View complete list</p>
            </div>
            <div className="text-3xl font-bold">{stats.total}</div>
          </div>
        </Link>
      </div>
      
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        </div>
      )}
    </div>
  );
}

export default OverviewPage;