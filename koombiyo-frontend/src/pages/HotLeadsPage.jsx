import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Pagination from '../components/Pagination';
import { Flame, Download, Search, Phone, Mail, Eye, Filter } from 'lucide-react';

function HotLeadsPage() {
  const [sellers, setSellers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [scoreFilter, setScoreFilter] = useState('Any');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchHotLeads();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, platformFilter, scoreFilter]);

  async function fetchHotLeads() {
    setLoading(true);
    try {
      const res = await api.get('/sellers?minScore=4&limit=500');
      setSellers(res.data.data);
    } catch (err) {
      console.error(err);
      setSellers([]);
    }
    setLoading(false);
  }

  const getFilteredSellers = () => {
    let filtered = [...sellers];
    
    if (searchTerm) {
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.contact_info && s.contact_info.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (platformFilter !== 'All') {
      filtered = filtered.filter(s => s.platform === platformFilter);
    }
    
    if (scoreFilter !== 'Any') {
      if (scoreFilter === '7') {
        filtered = filtered.filter(s => s.score === 7);
      } else if (scoreFilter === '6-7') {
        filtered = filtered.filter(s => s.score >= 6);
      } else if (scoreFilter === '4-5') {
        filtered = filtered.filter(s => s.score >= 4 && s.score <= 5);
      }
    }
    
    return filtered;
  };

  const filteredSellers = getFilteredSellers();
  const totalPages = Math.ceil(filteredSellers.length / itemsPerPage);
  const paginatedSellers = filteredSellers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  function exportToCSV() {
    const headers = ['Name', 'Platform', 'Followers', 'Engagement', 'Score', 'Status', 'Contact Info'];
    const rows = filteredSellers.map(s => [
      s.name,
      s.platform,
      s.followers,
      s.engagement_rate,
      s.score,
      s.status,
      s.contact_info || ''
    ]);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hot_leads.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const getScoreBadge = (score) => {
    if (score === 7) return <span className="px-2 py-1 bg-orange-500 text-white rounded-lg text-sm font-bold">🔥 7</span>;
    if (score >= 5) return <span className="px-2 py-1 bg-orange-400 text-white rounded-lg text-sm font-bold">{score}</span>;
    return <span className="px-2 py-1 bg-orange-300 text-white rounded-lg text-sm font-bold">{score}</span>;
  };

  const getStatusBadge = (status) => {
    const colors = {
      New: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
      Contacted: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
      Converted: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
    };
    return <span className={`px-2 py-1 rounded-lg text-xs font-medium ${colors[status]}`}>{status}</span>;
  };

  return (
    <div className="max-w-full">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Flame size={32} className="text-orange-500" />
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Hot Leads</h1>
        </div>
        <p className="text-gray-500 dark:text-gray-400">{filteredSellers.length} hot sellers found</p>
      </div>
      
      <div className="card mb-6">
        <div className="p-4 border-b border-gray-200 dark:border-dark-border">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or contact..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="All">All Platforms</option>
                <option value="Facebook">Facebook</option>
                <option value="Instagram">Instagram</option>
                <option value="TikTok">TikTok</option>
              </select>
              
              <select
                value={scoreFilter}
                onChange={(e) => setScoreFilter(e.target.value)}
                className="px-4 py-2 border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="Any">Any Score</option>
                <option value="7">Score 7 🔥</option>
                <option value="6-7">Score 6-7</option>
                <option value="4-5">Score 4-5</option>
              </select>
            </div>
            
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              <Download size={18} />
              Export CSV
            </button>
          </div>
        </div>
      </div>
      
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-card/50 border-b border-gray-200 dark:border-dark-border">
                <th className="table-header">Name</th>
                <th className="table-header">Platform</th>
                <th className="table-header text-right">Followers</th>
                <th className="table-header text-right">Engagement</th>
                <th className="table-header text-center">Score</th>
                <th className="table-header text-center">Status</th>
                <th className="table-header">Contact</th>
                <th className="table-header text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedSellers.map((seller) => (
                <tr key={seller.id} className="border-b border-gray-100 dark:border-dark-border hover:bg-orange-50/30 dark:hover:bg-orange-900/20 transition">
                  <td className="table-cell font-medium">{seller.name}</td>
                  <td className="table-cell">
                    <span className={`inline-flex px-2 py-1 rounded-lg text-xs font-medium ${
                      seller.platform === 'Facebook' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                      seller.platform === 'Instagram' ? 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400' :
                      'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}>
                      {seller.platform}
                    </span>
                  </td>
                  <td className="table-cell text-right font-medium">{seller.followers.toLocaleString()}</td>
                  <td className="table-cell text-right font-medium">{seller.engagement_rate}%</td>
                  <td className="table-cell text-center">{getScoreBadge(seller.score)}</td>
                  <td className="table-cell text-center">{getStatusBadge(seller.status)}</td>
                  <td className="table-cell">
                    <div className="text-sm">
                      {seller.contact_info ? (
                        <div className="space-y-0.5">
                          {seller.contact_info.includes('@') ? (
                            <div className="flex items-center gap-1">
                              <Mail size={12} className="text-gray-400" />
                              <span className="text-xs break-all">{seller.contact_info}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <Phone size={12} className="text-gray-400" />
                              <span className="text-xs">{seller.contact_info}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </div>
                  </td>
                  <td className="table-cell text-center">
                    <Link to={`/sellers/${seller.id}`} className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 hover:underline">
                      <Eye size={14} /> View
                    </Link>
                  </td>
                </tr>
              ))}
              
              {paginatedSellers.length === 0 && !loading && (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-400 dark:text-gray-500">
                    <Flame size={48} className="mx-auto mb-3 opacity-50" />
                    No hot leads found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          </div>
        )}
        
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </div>
    </div>
  );
}

export default HotLeadsPage;