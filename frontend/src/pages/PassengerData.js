import React, { useState } from 'react';
import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database, Lock, Shield, Activity, FileSearch } from 'lucide-react';
import { toast } from 'sonner';

const PassengerData = ({ user, onLogout }) => {
  const [privacyHealth, setPrivacyHealth] = useState({
    encryption: 'Active',
    leakProbability: 2,
    dataIntegrity: 98,
    accessControls: 95
  });

  const handleEncryptNow = () => {
    toast.success('Re-encryption cycle initiated. Data vault secured.');
    setPrivacyHealth({ ...privacyHealth, dataIntegrity: 100 });
  };

  const handlePrivacyCheckup = () => {
    toast.info('Privacy checkup completed. No anomalies detected.');
  };

  return (
    <div className="min-h-screen cyber-bg">
      <Navigation user={user} onLogout={onLogout} activePage="passenger-data" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 pt-24" data-testid="passenger-data-container">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 neon-text" style={{ fontFamily: 'Space Grotesk' }}>DATA FORTRESS</h1>
          <p className="text-gray-400">Passenger data protection and monitoring</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="metric-card" data-testid="encryption-status-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Encryption Status</p>
                <p className="text-2xl font-bold status-low">{privacyHealth.encryption}</p>
              </div>
              <Lock className="w-10 h-10 text-emerald-400" />
            </div>
            <p className="text-sm text-gray-500">AES-256 End-to-End</p>
          </Card>

          <Card className="metric-card" data-testid="leak-probability-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Leak Probability</p>
                <p className="text-3xl font-bold status-low">{privacyHealth.leakProbability}%</p>
              </div>
              <Shield className="w-10 h-10 text-cyan-400" />
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500" style={{ width: `${100 - privacyHealth.leakProbability}%` }}></div>
            </div>
          </Card>

          <Card className="metric-card" data-testid="data-integrity-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Data Integrity</p>
                <p className="text-3xl font-bold status-low">{privacyHealth.dataIntegrity}%</p>
              </div>
              <Database className="w-10 h-10 text-purple-400" />
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: `${privacyHealth.dataIntegrity}%` }}></div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass p-6 neon-border" data-testid="data-flow-map">
            <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk' }}>DATA FLOW MAP</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-black/40 rounded-lg border border-gray-800">
                <div className="w-3 h-3 rounded-full bg-emerald-400 pulse"></div>
                <div className="flex-1">
                  <p className="font-semibold text-white">Booking System → Crew Portal</p>
                  <p className="text-sm text-gray-400">Encrypted | Active</p>
                </div>
                <Activity className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="flex items-center gap-4 p-4 bg-black/40 rounded-lg border border-gray-800">
                <div className="w-3 h-3 rounded-full bg-emerald-400 pulse"></div>
                <div className="flex-1">
                  <p className="font-semibold text-white">Crew Portal → Baggage System</p>
                  <p className="text-sm text-gray-400">Encrypted | Active</p>
                </div>
                <Activity className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="flex items-center gap-4 p-4 bg-black/40 rounded-lg border border-gray-800">
                <div className="w-3 h-3 rounded-full bg-emerald-400 pulse"></div>
                <div className="flex-1">
                  <p className="font-semibold text-white">Analytics → Data Warehouse</p>
                  <p className="text-sm text-gray-400">Encrypted | Active</p>
                </div>
                <Activity className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
          </Card>

          <Card className="glass p-6 neon-border" data-testid="recent-requests">
            <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk' }}>RECENT DATA REQUESTS</h2>
            <div className="space-y-3 mb-6">
              <div className="p-3 bg-black/40 rounded-lg border border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-white">Flight Analytics Team</span>
                  <span className="text-xs px-2 py-1 rounded bg-emerald-500/20 text-emerald-400">Approved</span>
                </div>
                <p className="text-xs text-gray-400">Access to anonymized passenger flow data</p>
              </div>

              <div className="p-3 bg-black/40 rounded-lg border border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-white">Security Audit Team</span>
                  <span className="text-xs px-2 py-1 rounded bg-emerald-500/20 text-emerald-400">Approved</span>
                </div>
                <p className="text-xs text-gray-400">Review of access logs and authentication data</p>
              </div>
            </div>

            <div className="space-y-3">
              <Button onClick={handleEncryptNow} className="w-full cyber-button" data-testid="encrypt-now-button">
                <Lock className="w-4 h-4 mr-2" />
                Encrypt Now
              </Button>
              <Button onClick={handlePrivacyCheckup} className="w-full cyber-button" data-testid="privacy-checkup-button">
                <FileSearch className="w-4 h-4 mr-2" />
                Run Privacy Checkup
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PassengerData;