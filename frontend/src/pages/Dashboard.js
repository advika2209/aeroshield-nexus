import React from 'react';
import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Shield, AlertTriangle, Users, Database, Activity } from 'lucide-react';
import { useEffect, useState } from 'react';
import { axiosInstance } from '@/App';
import { toast } from 'sonner';

const Dashboard = ({ user, onLogout }) => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    try {
      await axiosInstance.post('/init-data');
      fetchMetrics();
    } catch (error) {
      console.error('Init error:', error);
      fetchMetrics();
    }
  };

  const fetchMetrics = async () => {
    try {
      const response = await axiosInstance.get('/dashboard/metrics');
      setMetrics(response.data);
    } catch (error) {
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  const getThreatColor = (level) => {
    switch (level) {
      case 'critical': return 'status-critical';
      case 'high': return 'status-high';
      case 'medium': return 'status-medium';
      default: return 'status-low';
    }
  };

  if (loading || !metrics) {
    return (
      <div className="min-h-screen cyber-bg flex items-center justify-center">
        <div className="text-center">
          <Activity className="w-16 h-16 neon-text animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Initializing command center...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cyber-bg">
      <Navigation user={user} onLogout={onLogout} activePage="dashboard" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 pt-24" data-testid="dashboard-container">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 neon-text" style={{ fontFamily: 'Space Grotesk' }}>COMMAND CENTER</h1>
          <p className="text-gray-400">Real-time security posture overview</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="metric-card slide-up" data-testid="system-health-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">System Health</p>
                <p className="text-3xl font-bold status-low">{metrics.system_health}%</p>
              </div>
              <Shield className="w-10 h-10 text-emerald-400" />
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500" style={{ width: `${metrics.system_health}%` }}></div>
            </div>
          </Card>

          <Card className="metric-card slide-up" style={{ animationDelay: '0.1s' }} data-testid="threat-level-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Threat Level</p>
                <p className={`text-2xl font-bold uppercase ${getThreatColor(metrics.threat_level)}`}>{metrics.threat_level}</p>
              </div>
              <AlertTriangle className="w-10 h-10 text-yellow-400" />
            </div>
            <p className="text-sm text-gray-500">{metrics.active_threats} active threats</p>
          </Card>

          <Card className="metric-card slide-up" style={{ animationDelay: '0.2s' }} data-testid="vendor-trust-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Vendor Trust Avg</p>
                <p className="text-3xl font-bold status-low">{metrics.vendor_trust_avg}</p>
              </div>
              <Users className="w-10 h-10 text-cyan-400" />
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500" style={{ width: `${metrics.vendor_trust_avg}%` }}></div>
            </div>
          </Card>

          <Card className="metric-card slide-up" style={{ animationDelay: '0.3s' }} data-testid="data-risk-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Data Risk Level</p>
                <p className={`text-2xl font-bold uppercase ${getThreatColor(metrics.data_risk_level)}`}>{metrics.data_risk_level}</p>
              </div>
              <Database className="w-10 h-10 text-purple-400" />
            </div>
            <p className="text-sm text-gray-500">Encryption active</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="glass p-6 neon-border col-span-2" data-testid="alerts-timeline">
            <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk' }}>LIVE ALERTS TIMELINE</h2>
            <div className="space-y-4">
              {metrics.recent_alerts.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No active alerts</p>
              ) : (
                metrics.recent_alerts.map((alert, idx) => (
                  <div key={alert.id} className="flex items-start gap-4 p-4 bg-black/40 rounded-lg border border-gray-800 hover:border-emerald-500/30 transition-colors" data-testid={`alert-item-${idx}`}>
                    <div className={`w-3 h-3 rounded-full mt-1 ${getThreatColor(alert.severity)} pulse`}></div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-white mb-1">{alert.title}</h3>
                      <p className="text-sm text-gray-400">{new Date(alert.time).toLocaleString()}</p>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full ${getThreatColor(alert.severity)}`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="glass p-6 neon-border" data-testid="quick-actions">
            <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk' }}>QUICK ACTIONS</h2>
            <div className="space-y-3">
              <button className="w-full cyber-button text-sm py-3" data-testid="run-audit-button">
                Run System Audit
              </button>
              <button className="w-full cyber-button text-sm py-3" data-testid="encrypt-data-button">
                Encrypt Data Now
              </button>
              <button className="w-full cyber-button text-sm py-3" data-testid="start-simulation-button">
                Start Simulation
              </button>
              <button className="w-full cyber-button text-sm py-3" data-testid="generate-report-button">
                Generate Report
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;