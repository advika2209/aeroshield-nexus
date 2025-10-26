import React, { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Shield, AlertCircle, TrendingUp, Play } from 'lucide-react';
import { axiosInstance } from '@/App';
import { toast } from 'sonner';

const VendorNetwork = ({ user, onLogout }) => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await axiosInstance.get('/vendors');
      setVendors(response.data);
    } catch (error) {
      toast.error('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleAudit = async (vendorId) => {
    try {
      const response = await axiosInstance.post(`/vendors/audit/${vendorId}`);
      toast.success(`Audit completed! New trust score: ${response.data.new_trust_score}`);
      fetchVendors();
    } catch (error) {
      toast.error('Audit failed');
    }
  };

  const getTrustColor = (score) => {
    if (score >= 90) return 'text-emerald-400';
    if (score >= 75) return 'text-cyan-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getRiskBadge = (level) => {
    const colors = {
      low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      high: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    return colors[level] || colors.low;
  };

  if (loading) {
    return (
      <div className="min-h-screen cyber-bg flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 neon-text animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading vendor network...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cyber-bg">
      <Navigation user={user} onLogout={onLogout} activePage="vendors" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 pt-24" data-testid="vendor-network-container">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 neon-text" style={{ fontFamily: 'Space Grotesk' }}>VENDOR NETWORK</h1>
          <p className="text-gray-400">Third-party risk management hub</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((vendor, idx) => (
            <Card key={vendor.id} className="glass p-6 neon-border hover:border-emerald-500/50 transition-all slide-up" style={{ animationDelay: `${idx * 0.1}s` }} data-testid={`vendor-card-${idx}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>{vendor.name}</h3>
                    <span className={`text-xs px-2 py-1 rounded border ${getRiskBadge(vendor.risk_level)}`}>
                      {vendor.risk_level.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Trust Score</span>
                  <span className={`text-2xl font-bold ${getTrustColor(vendor.trust_score)}`}>{vendor.trust_score}</span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all ${vendor.trust_score >= 90 ? 'bg-gradient-to-r from-emerald-500 to-cyan-500' : vendor.trust_score >= 75 ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-gradient-to-r from-yellow-500 to-orange-500'}`}
                    style={{ width: `${vendor.trust_score}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span className="text-gray-400">Compliance:</span>
                  <div className="flex gap-1">
                    {vendor.compliance_badges.map((badge, i) => (
                      <span key={i} className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span className="text-gray-400">API Calls (24h):</span>
                  <span className="text-white font-mono">{vendor.api_calls_24h.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <AlertCircle className="w-4 h-4 text-yellow-400" />
                  <span className="text-gray-400">Last Audit:</span>
                  <span className="text-white">{new Date(vendor.last_audit).toLocaleDateString()}</span>
                </div>
              </div>

              <Button 
                onClick={() => handleAudit(vendor.id)}
                className="w-full cyber-button text-sm"
                data-testid={`audit-button-${idx}`}
              >
                <Play className="w-4 h-4 mr-2" />
                Run Audit
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VendorNetwork;