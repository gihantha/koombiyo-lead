import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { detectKeywords, calculateScore, KEYWORDS } from '../utils/scoring';
import { ArrowLeft, Plus, AlertCircle, CheckCircle, Sparkles, HelpCircle, TrendingUp, Users, Target } from 'lucide-react';

function AddSellerPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    platform: 'Facebook',
    followers: '',
    engagementRate: '',
    contactInfo: '',
    postContent: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [showEngagementHelp, setShowEngagementHelp] = useState(false);
  
  const keywordsDetected = detectKeywords(formData.postContent);
  const previewScore = calculateScore({
    followers: Number(formData.followers) || 0,
    engagementRate: Number(formData.engagementRate) || 0,
    keywordsDetected,
  });
  
  // Calculate engagement examples
  const estimatedLikes = formData.followers && formData.engagementRate 
    ? Math.round((Number(formData.followers) * Number(formData.engagementRate)) / 100)
    : 0;
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }
    if (!formData.followers || formData.followers < 0) {
      setError('Valid followers count is required');
      return;
    }
    if (!formData.engagementRate || formData.engagementRate < 0) {
      setError('Valid engagement rate is required');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const res = await api.post('/sellers', {
        name: formData.name.trim(),
        platform: formData.platform,
        followers: Number(formData.followers),
        engagementRate: Number(formData.engagementRate),
        contactInfo: formData.contactInfo.trim(),
        postContent: formData.postContent.trim(),
      });
      
      setSuccess({ score: res.data.score, name: res.data.name });
      setTimeout(() => {
        navigate(`/sellers/${res.data.id}`);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add seller');
      setLoading(false);
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/sellers" className="text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition">
          <ArrowLeft size={24} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Add New Seller</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Enter seller information to track and score leads</p>
        </div>
      </div>
      
      {success && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3">
          <CheckCircle className="text-green-600 dark:text-green-400" size={20} />
          <div>
            <span className="font-medium text-green-800 dark:text-green-300">Success!</span>
            <span className="text-green-700 dark:text-green-400 ml-2">"{success.name}" added with score {success.score}</span>
            {success.score >= 4 && (
              <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-400 rounded-full text-xs">
                🔥 Hot Lead
              </span>
            )}
          </div>
        </div>
      )}
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3">
          <AlertCircle className="text-red-600 dark:text-red-400" size={20} />
          <span className="text-red-700 dark:text-red-300">{error}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-200 dark:border-dark-border p-6">
        {/* Basic Information */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Seller Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="e.g., Nimasha Fashion LK"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Platform *
              </label>
              <select
                name="platform"
                value={formData.platform}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="Facebook">Facebook</option>
                <option value="TikTok">TikTok</option>
                <option value="Instagram">Instagram</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Engagement Metrics */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Engagement Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Followers *
              </label>
              <div className="relative">
                <Users size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  name="followers"
                  value={formData.followers}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., 15000"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Total number of followers/fans</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Engagement Rate (%) *
                <button
                  type="button"
                  onClick={() => setShowEngagementHelp(!showEngagementHelp)}
                  className="ml-2 inline-flex"
                >
                  <HelpCircle size={14} className="text-gray-400 hover:text-orange-500" />
                </button>
              </label>
              <div className="relative">
                <TrendingUp size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  name="engagementRate"
                  value={formData.engagementRate}
                  onChange={handleChange}
                  step="0.01"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., 125.5"
                  required
                />
              </div>
              {showEngagementHelp && (
                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-xs">
                  <p className="font-medium text-blue-800 dark:text-blue-300 mb-1">What is Engagement Rate?</p>
                  <p className="text-blue-700 dark:text-blue-400 mb-2">Engagement Rate = (Total Engagements / Followers) × 100</p>
                  <p className="text-blue-700 dark:text-blue-400">Example: 10,000 followers with 500 likes = 5% engagement</p>
                  <p className="text-blue-700 dark:text-blue-400 mt-1">💡 Score +2 points if rate &gt; 100%</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Engagement Preview */}
          {formData.followers && formData.engagementRate && (
            <div className="mt-4 p-3 bg-gray-50 dark:bg-dark-bg rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <Target size={16} className="text-gray-500" />
                <span className="text-gray-600 dark:text-gray-400">Estimated total engagements per post:</span>
                <span className="font-semibold text-gray-800 dark:text-white">{estimatedLikes.toLocaleString()}</span>
                <span className="text-gray-500 dark:text-gray-400">(likes, comments, shares, etc.)</span>
              </div>
            </div>
          )}
        </div>
        
        {/* Contact Information */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Contact Information</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contact Info
            </label>
            <input
              type="text"
              name="contactInfo"
              value={formData.contactInfo}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Email or phone number"
            />
          </div>
        </div>
        
        {/* Post Content */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Sample Post</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Post Content
            </label>
            <textarea
              name="postContent"
              value={formData.postContent}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Paste a sample post from this seller..."
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Posts containing delivery keywords will automatically get +3 score points
            </p>
          </div>
        </div>
        
        {/* Detected Keywords */}
        {formData.postContent && keywordsDetected.length > 0 && (
          <div className="mb-6 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400 mb-2">
              <Sparkles size={16} /> Detected Keywords:
            </div>
            <div className="flex flex-wrap gap-2">
              {keywordsDetected.map((kw, idx) => (
                <span key={idx} className="px-2 py-1 bg-orange-200 dark:bg-orange-800 text-orange-800 dark:text-orange-200 rounded-full text-xs font-medium">
                  {kw}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {/* Score Preview */}
        <div className="mb-6 p-4 bg-gray-50 dark:bg-dark-bg rounded-lg">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Preview Score:</span>
              <span className={`ml-2 text-2xl font-bold ${previewScore >= 4 ? 'text-orange-500' : 'text-gray-800 dark:text-white'}`}>
                {previewScore} / 7
              </span>
            </div>
            {previewScore >= 4 && (
              <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-400 rounded-full text-sm font-medium flex items-center gap-1">
                🔥 Hot Lead Candidate
              </span>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-dark-border">
            <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
              <p>✓ Followers &gt; 5,000: +2 points {Number(formData.followers) > 5000 && '(achieved)'}</p>
              <p>✓ Engagement Rate &gt; 100%: +2 points {Number(formData.engagementRate) > 100 && '(achieved)'}</p>
              <p>✓ Delivery Keywords: +3 points {keywordsDetected.length > 0 && '(achieved)'}</p>
            </div>
          </div>
        </div>
        
        {/* Form Actions */}
        <div className="flex gap-4 pt-4 border-t border-gray-200 dark:border-dark-border">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-50"
          >
            {loading ? 'Adding...' : <><Plus size={18} /> Add Seller</>}
          </button>
          <button
            type="button"
            onClick={() => navigate('/sellers')}
            className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          >
            Cancel
          </button>
        </div>
      </form>
      
      {/* Tips Section */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h3 className="font-medium text-blue-800 dark:text-blue-300 mb-2">📝 How to calculate Engagement Rate:</h3>
        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
          <li>• <strong>Formula:</strong> (Total likes + comments + shares) ÷ Followers × 100</li>
          <li>• <strong>Example:</strong> 10,000 followers, 1,200 total engagements = 12% engagement rate</li>
          <li>• <strong>High engagement (&gt;100%):</strong> Each follower engages multiple times (very active audience)</li>
          <li>• <strong>Where to find:</strong> Check seller's recent posts and calculate average engagement</li>
        </ul>
        <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
          <p className="text-xs text-blue-600 dark:text-blue-400">
            💡 <strong>Pro tip:</strong> For best results, look at the last 5-10 posts and calculate the average engagement rate
          </p>
        </div>
      </div>
    </div>
  );
}

export default AddSellerPage;