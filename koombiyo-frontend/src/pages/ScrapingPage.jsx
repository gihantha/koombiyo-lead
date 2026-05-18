import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Instagram, 
  Facebook, 
  Music, 
  Search, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Loader,
  TrendingUp,
  Users,
  Link as LinkIcon,
  Plus,
  Trash2
} from 'lucide-react';

function ScrapingPage() {
  const [scraping, setScraping] = useState({ instagram: false, facebook: false, tiktok: false });
  const [keyword, setKeyword] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
    // Refresh every 10 seconds
    const interval = setInterval(fetchHistory, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/scraper/history');
      setHistory(res.data);
    } catch (err) {
      console.error('Error fetching history:', err);
    }
  };

  const startScraping = async (platformName, searchKeyword = null) => {
    setScraping(prev => ({ ...prev, [platformName]: true }));
    setLoading(true);
    
    try {
      const response = await api.post(`/scraper/${platformName}`, {
        keyword: searchKeyword || keyword || undefined
      });
      
      if (response.data.success) {
        alert(`${platformName.charAt(0).toUpperCase() + platformName.slice(1)} scraping started! Check back in a few minutes.`);
        fetchHistory();
      } else {
        alert(`Failed to start ${platformName} scraping`);
      }
    } catch (err) {
      console.error(`Error scraping ${platformName}:`, err);
      alert(`Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setScraping(prev => ({ ...prev, [platformName]: false }));
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'completed') return <CheckCircle size={16} className="text-green-500" />;
    if (status === 'failed') return <XCircle size={16} className="text-red-500" />;
    if (status === 'running') return <Loader size={16} className="text-yellow-500 animate-spin" />;
    return <Clock size={16} className="text-gray-400" />;
  };

  const getPlatformIcon = (platformName) => {
    switch (platformName?.toLowerCase()) {
      case 'instagram': return <Instagram size={18} className="text-pink-500" />;
      case 'facebook': return <Facebook size={18} className="text-blue-600" />;
      case 'tiktok': return <Music size={18} className="text-black" />;
      default: return <Search size={18} className="text-gray-500" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Lead Scraper</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Automatically discover social media sellers in Sri Lanka</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-6 text-white">
          <Instagram size={32} className="mb-3" />
          <h3 className="text-lg font-semibold">Instagram</h3>
          <p className="text-sm opacity-90 mt-1">Find boutique and fashion accounts</p>
          <button
            onClick={() => startScraping('instagram')}
            disabled={scraping.instagram}
            className="mt-4 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition disabled:opacity-50"
          >
            {scraping.instagram ? <Loader size={18} className="animate-spin inline mr-2" /> : null}
            {scraping.instagram ? 'Scraping...' : 'Start Scraping'}
          </button>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
          <Facebook size={32} className="mb-3" />
          <h3 className="text-lg font-semibold">Facebook</h3>
          <p className="text-sm opacity-90 mt-1">Find business pages and shops</p>
          <button
            onClick={() => startScraping('facebook')}
            disabled={scraping.facebook}
            className="mt-4 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition disabled:opacity-50"
          >
            {scraping.facebook ? <Loader size={18} className="animate-spin inline mr-2" /> : null}
            {scraping.facebook ? 'Scraping...' : 'Start Scraping'}
          </button>
        </div>

        <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6 text-white">
          <Music size={32} className="mb-3" />
          <h3 className="text-lg font-semibold">TikTok</h3>
          <p className="text-sm opacity-90 mt-1">Find creators and shops</p>
          <button
            onClick={() => startScraping('tiktok')}
            disabled={scraping.tiktok}
            className="mt-4 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition disabled:opacity-50"
          >
            {scraping.tiktok ? <Loader size={18} className="animate-spin inline mr-2" /> : null}
            {scraping.tiktok ? 'Scraping...' : 'Start Scraping'}
          </button>
        </div>
      </div>

      {/* Custom Search */}
      <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <Search size={20} /> Custom Search
        </h2>
        <div className="flex flex-wrap gap-4">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-800 dark:text-gray-200"
          >
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
            <option value="tiktok">TikTok</option>
          </select>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Enter hashtag or keyword (e.g., srilankaboutique)"
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-800 dark:text-gray-200"
          />
          <button
            onClick={() => startScraping(platform, keyword)}
            disabled={scraping[platform] || !keyword}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 transition"
          >
            Search & Scrape
          </button>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
          💡 Tip: Use hashtags without spaces (e.g., "srilankaboutique" instead of "sri lanka boutique")
        </p>
      </div>

      {/* Sample Keywords */}
      <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">Popular Keywords</h2>
        <div className="flex flex-wrap gap-2">
          {['srilankaboutique', 'colombofashion', 'lkfashion', 'sareeshop', 'srilankafashion', 'colombostyle'].map((kw) => (
            <button
              key={kw}
              onClick={() => {
                setKeyword(kw);
                setPlatform('instagram');
              }}
              className="px-3 py-1 bg-gray-100 dark:bg-dark-bg text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-orange-100 dark:hover:bg-orange-900/30 transition"
            >
              #{kw}
            </button>
          ))}
        </div>
      </div>

      {/* Scraping History */}
      <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-dark-border">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
            <Clock size={20} /> Recent Scraping Activity
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-card/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Platform</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Keyword</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Started</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-dark-border">
              {history.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-dark-hover">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {getPlatformIcon(log.platform)}
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{log.platform}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{log.keyword || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      <span className={`text-sm capitalize ${
                        log.status === 'completed' ? 'text-green-600' :
                        log.status === 'failed' ? 'text-red-600' : 'text-yellow-600'
                      }`}>
                        {log.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {new Date(log.started_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {log.completed_at ? new Date(log.completed_at).toLocaleString() : '-'}
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No scraping activity yet. Click a button above to start!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-dark-card rounded-xl p-6 flex items-center gap-3">
            <Loader size={24} className="animate-spin text-orange-500" />
            <span className="text-gray-800 dark:text-white">Scraping in progress...</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ScrapingPage;