import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  Calendar, 
  MessageCircle, 
  CheckCircle, 
  TrendingUp, 
  Users, 
  FileText, 
  Edit2, 
  Trash2,
  ExternalLink,
  Clock,
  Award,
  Facebook,
  Instagram,
  Music,
  AtSign,
  MapPin
} from 'lucide-react';

function SellerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchSeller();
  }, [id]);

  async function fetchSeller() {
    setLoading(true);
    try {
      const res = await api.get(`/sellers/${id}`);
      setSeller(res.data);
    } catch (err) {
      console.error(err);
      navigate('/sellers');
    }
    setLoading(false);
  }

  async function updateStatus(newStatus) {
    setUpdating(true);
    try {
      const res = await api.put(`/sellers/${id}/status`, { status: newStatus });
      setSeller(prev => ({ ...prev, status: res.data.status }));
      
      // Show success feedback
      const statusMessage = newStatus === 'Contacted' ? 'marked as contacted' : 'marked as converted';
      alert(`✓ Seller ${statusMessage} successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to update status. Please try again.');
    }
    setUpdating(false);
  }

  async function deleteSeller() {
    try {
      await api.delete(`/sellers/${id}`);
      navigate('/sellers');
    } catch (err) {
      console.error(err);
      alert('Failed to delete seller');
    }
  }

  const getPlatformIcon = () => {
    switch (seller?.platform) {
      case 'Facebook': return <Facebook size={20} />;
      case 'Instagram': return <Instagram size={20} />;
      case 'TikTok': return <Music size={20} />;
      default: return null;
    }
  };

  const getStatusColor = () => {
    switch (seller?.status) {
      case 'New': return 'bg-gray-100 text-gray-700';
      case 'Contacted': return 'bg-blue-100 text-blue-700';
      case 'Converted': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getScoreBreakdown = () => {
    if (!seller) return [];
    return [
      { 
        label: 'Followers > 5,000', 
        achieved: seller.followers > 5000,
        points: 2,
        value: `${seller.followers.toLocaleString()} followers`
      },
      { 
        label: 'Engagement Rate > 100%', 
        achieved: seller.engagement_rate > 100,
        points: 2,
        value: `${seller.engagement_rate}% engagement`
      },
      { 
        label: 'Delivery Keywords Found', 
        achieved: seller.posts?.some(p => p.keywords_detected?.length > 0) || false,
        points: 3,
        value: seller.posts?.some(p => p.keywords_detected?.length > 0) ? 'Keywords detected' : 'No keywords found'
      }
    ];
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!seller) return null;

  const scoreBreakdown = getScoreBreakdown();
  const totalPossibleScore = 7;
  const postsCount = seller.posts?.length || 0;

  // Parse contact info (could be email or phone)
  const contactEmail = seller.contact_info?.includes('@') ? seller.contact_info : null;
  const contactPhone = seller.contact_info && !seller.contact_info.includes('@') ? seller.contact_info : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with back button */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/sellers')}
              className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition" />
              <span className="font-medium">Back to Sellers</span>
            </button>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                <Trash2 size={18} />
                <span className="hidden sm:inline">Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Profile Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  {getPlatformIcon()}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-white">{seller.name}</h1>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/20 rounded-full text-white text-sm">
                      {getPlatformIcon()}
                      <span>{seller.platform}</span>
                    </span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`}>
                      {seller.status}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                {seller.status === 'New' && (
                  <button
                    onClick={() => updateStatus('Contacted')}
                    disabled={updating}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition disabled:opacity-50 shadow-sm"
                  >
                    <MessageCircle size={18} />
                    Mark as Contacted
                  </button>
                )}
                
                {(seller.status === 'New' || seller.status === 'Contacted') && (
                  <button
                    onClick={() => updateStatus('Converted')}
                    disabled={updating}
                    className="flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition disabled:opacity-50 shadow-sm"
                  >
                    <CheckCircle size={18} />
                    Mark as Converted
                  </button>
                )}
                
                {seller.status === 'Converted' && (
                  <div className="flex items-center gap-2 px-5 py-2.5 bg-green-100 text-green-700 rounded-xl font-medium">
                    <CheckCircle size={18} />
                    Converted ✓
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-200">
            <div className="bg-white p-6">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Users size={18} />
                <span className="text-sm">Followers</span>
              </div>
              <div className="text-2xl font-bold text-gray-800">{seller.followers.toLocaleString()}</div>
            </div>
            
            <div className="bg-white p-6">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <TrendingUp size={18} />
                <span className="text-sm">Engagement Rate</span>
              </div>
              <div className="text-2xl font-bold text-gray-800">{seller.engagement_rate}%</div>
            </div>
            
            <div className="bg-white p-6">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Award size={18} />
                <span className="text-sm">Lead Score</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold ${seller.score >= 4 ? 'text-orange-500' : 'text-gray-800'}`}>
                  {seller.score}
                </span>
                <span className="text-gray-400">/{totalPossibleScore}</span>
                {seller.score >= 4 && (
                  <span className="ml-2 text-orange-500 text-sm">🔥 Hot Lead</span>
                )}
              </div>
            </div>
            
            <div className="bg-white p-6">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <FileText size={18} />
                <span className="text-sm">Posts Tracked</span>
              </div>
              <div className="text-2xl font-bold text-gray-800">{postsCount}</div>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Contact & Score Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <AtSign size={18} className="text-gray-500" />
                Contact Information
              </h2>
              
              <div className="space-y-3">
                {contactEmail && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Mail size={18} className="text-gray-400" />
                    <div>
                      <div className="text-xs text-gray-500">Email</div>
                      <a href={`mailto:${contactEmail}`} className="text-gray-800 hover:text-orange-600">
                        {contactEmail}
                      </a>
                    </div>
                  </div>
                )}
                
                {contactPhone && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Phone size={18} className="text-gray-400" />
                    <div>
                      <div className="text-xs text-gray-500">Phone</div>
                      <a href={`tel:${contactPhone}`} className="text-gray-800 hover:text-orange-600">
                        {contactPhone}
                      </a>
                    </div>
                  </div>
                )}
                {/* Social Media URL */}
{seller.social_media_url && (
  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-dark-border">
    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-2">
      <LinkIcon size={16} />
      <span className="text-sm font-medium">Social Media Profile</span>
    </div>
    <a 
      href={seller.social_media_url} 
      target="_blank" 
      rel="noopener noreferrer"
      className="text-orange-600 dark:text-orange-400 hover:underline text-sm break-all flex items-center gap-1"
    >
      {seller.social_media_url}
      <ExternalLink size={12} />
    </a>
  </div>
)}
                
                {!seller.contact_info && (
                  <div className="text-center py-6 text-gray-400">
                    No contact information provided
                  </div>
                )}
              </div>
            </div>

            {/* Score Breakdown */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Award size={18} className="text-gray-500" />
                Score Breakdown
              </h2>
              
              <div className="space-y-3">
                {scoreBreakdown.map((item, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{item.label}</span>
                      <span className={`text-sm font-bold ${item.achieved ? 'text-green-600' : 'text-gray-400'}`}>
                        {item.achieved ? `+${item.points}` : '0'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">{item.value}</div>
                    {item.achieved && (
                      <div className="mt-1 text-xs text-green-600 flex items-center gap-1">
                        <CheckCircle size={12} /> Achieved
                      </div>
                    )}
                  </div>
                ))}
                
                <div className="pt-3 mt-2 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-800">Total Score</span>
                    <span className={`text-xl font-bold ${seller.score >= 4 ? 'text-orange-500' : 'text-gray-800'}`}>
                      {seller.score} / {totalPossibleScore}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar size={18} className="text-gray-500" />
                Seller Information
              </h2>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm text-gray-600">Added on</span>
                  <span className="text-sm font-medium text-gray-800">
                    {new Date(seller.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm text-gray-600">Last updated</span>
                  <span className="text-sm font-medium text-gray-800">
                    {new Date(seller.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Posts */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <FileText size={18} className="text-gray-500" />
                  Posts
                  {postsCount > 0 && (
                    <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                      {postsCount}
                    </span>
                  )}
                </h2>
              </div>
              
              <div className="divide-y divide-gray-100">
                {seller.posts && seller.posts.length > 0 ? (
                  seller.posts.map((post, index) => (
                    <div key={post.id} className="p-6 hover:bg-gray-50 transition">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Clock size={14} />
                          {new Date(post.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'numeric',
                            day: 'numeric'
                          })}
                        </div>
                        <span className="text-xs text-gray-400">Post #{index + 1}</span>
                      </div>
                      
                      <p className="text-gray-700 mb-4 leading-relaxed">
                        {post.content}
                      </p>
                      
                      {post.keywords_detected && post.keywords_detected.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {post.keywords_detected.map((keyword, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2.5 py-1 bg-orange-100 text-orange-700 rounded-lg text-xs font-medium"
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center text-gray-400">
                    <FileText size={48} className="mx-auto mb-3 opacity-50" />
                    <p>No posts tracked for this seller yet</p>
                    <p className="text-sm mt-1">Add posts when creating or editing the seller</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions Note */}
            {seller.status !== 'Converted' && (
              <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <MessageCircle size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-blue-800 mb-1">Next Steps</h3>
                    <p className="text-sm text-blue-700">
                      {seller.status === 'New' 
                        ? "Contact this seller to introduce Koombiyo delivery services. Use the 'Mark as Contacted' button when done."
                        : "Follow up with this seller to close the deal. Use 'Mark as Converted' when they start using Koombiyo."}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Delete Seller</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <span className="font-semibold">{seller.name}</span>? 
              This action cannot be undone and will remove all associated posts.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={deleteSeller}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerDetailPage;