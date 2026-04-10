import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ScoreBadge from '../components/ScoreBadge';
import PlatformBadge from '../components/PlatformBadge';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { Search, Download, Plus, ChevronUp, ChevronDown, Eye } from 'lucide-react';

const platforms = ['All', 'Facebook', 'TikTok', 'Instagram'];
const scoreFilters = [
  { label: 'All', value: 'all' },
  { label: 'Hot Leads (≥4)', value: 'hot' },
  { label: 'Cold Leads (<4)', value: 'cold' },
];
const statusFilters = ['All', 'New', 'Contacted', 'Converted'];

function SellersPage() {
  const [sellers, setSellers] = useState([]);
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('All');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchSellers();
  }, [search, platform, scoreFilter, status, sortBy, sortDir, currentPage]);

  async function fetchSellers() {
    setLoading(true);
    try {
      const params = {
        sortBy,
        sortDir,
        limit: itemsPerPage,
        page: currentPage
      };
      if (search) params.search = search;
      if (platform !== 'All') params.platform = platform;
      if (status !== 'All') params.status = status;
      if (scoreFilter !== 'all') params.minScore = scoreFilter;
      
      const res = await api.get('/sellers', { params });
      setSellers(res.data.data);
      setTotalPages(Math.ceil(res.data.total / itemsPerPage));
      setTotalItems(res.data.total);
    } catch (e) {
      console.error(e);
      setSellers([]);
    }
    setLoading(false);
  }

  function handleSort(col) {
    if (sortBy === col) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
    setCurrentPage(1);
  }

  function exportToCSV() {
    const headers = ['Name', 'Platform', 'Followers', 'Engagement Rate', 'Score', 'Status', 'Contact Info', 'Added'];
    const rows = sellers.map(s => [
      s.name,
      s.platform,
      s.followers,
      s.engagement_rate,
      s.score,
      s.status,
      s.contact_info || '',
      new Date(s.created_at).toLocaleDateString()
    ]);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'koombiyo_sellers.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const SortIcon = ({ column }) => {
    if (sortBy !== column) return <ChevronUp size={14} className="opacity-30" />;
    return sortDir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  return (
    <div className="max-w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">All Sellers</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{totalItems} total sellers</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <Download size={18} /> Export CSV
          </button>
          <Link
            to="/add"
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
          >
            <Plus size={18} /> Add Seller
          </Link>
        </div>
      </div>
      
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-dark-border">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="Search name or contact..."
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              />
            </div>
            
            <select className="px-3 py-2 border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200" value={platform} onChange={e => { setPlatform(e.target.value); setCurrentPage(1); }}>
              {platforms.map(p => <option key={p}>{p}</option>)}
            </select>
            
            <select className="px-3 py-2 border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200" value={scoreFilter} onChange={e => { setScoreFilter(e.target.value); setCurrentPage(1); }}>
              {scoreFilters.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
            
            <select className="px-3 py-2 border border-gray-200 dark:border-dark-border rounded-lg bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200" value={status} onChange={e => { setStatus(e.target.value); setCurrentPage(1); }}>
              {statusFilters.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-card/50 border-b border-gray-200 dark:border-dark-border">
                <th className="table-header cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-hover" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">Name <SortIcon column="name" /></div>
                </th>
                <th className="table-header">Platform</th>
                <th className="table-header text-right cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-hover" onClick={() => handleSort('followers')}>
                  <div className="flex items-center justify-end gap-1">Followers <SortIcon column="followers" /></div>
                </th>
                <th className="table-header text-right cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-hover" onClick={() => handleSort('engagement_rate')}>
                  <div className="flex items-center justify-end gap-1">Engagement <SortIcon column="engagement_rate" /></div>
                </th>
                <th className="table-header text-center cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-hover" onClick={() => handleSort('score')}>
                  <div className="flex items-center justify-center gap-1">Score <SortIcon column="score" /></div>
                </th>
                <th className="table-header text-center">Status</th>
                <th className="table-header">Added</th>
                <th className="table-header text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {sellers.map(s => (
                <tr key={s.id} className={`border-b border-gray-100 dark:border-dark-border hover:bg-orange-50/30 dark:hover:bg-orange-900/20 transition ${s.score >= 4 ? 'bg-orange-50/20 dark:bg-orange-900/10' : ''}`}>
                  <td className="table-cell font-medium">{s.name}</td>
                  <td className="table-cell"><PlatformBadge platform={s.platform} /></td>
                  <td className="table-cell text-right">{s.followers.toLocaleString()}</td>
                  <td className="table-cell text-right">{s.engagement_rate}%</td>
                  <td className="table-cell text-center"><ScoreBadge score={s.score} /></td>
                  <td className="table-cell text-center"><StatusBadge status={s.status} /></td>
                  <td className="table-cell text-gray-500 dark:text-gray-400 text-sm">{new Date(s.created_at).toLocaleDateString()}</td>
                  <td className="table-cell text-center">
                    <Link to={`/sellers/${s.id}`} className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 hover:underline">
                      <Eye size={14} /> View
                    </Link>
                  </td>
                </tr>
              ))}
              {sellers.length === 0 && !loading && (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-400 dark:text-gray-500">
                    No sellers found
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

export default SellersPage;