import React, { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Rss, AlertTriangle, Shield, Brain } from 'lucide-react';
import { axiosInstance } from '@/App';
import { toast } from 'sonner';

const ThreatIntel = ({ user, onLogout }) => {
  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(null);

  useEffect(() => {
    fetchThreats();
  }, []);

  const fetchThreats = async () => {
    try {
      const response = await axiosInstance.get('/threats');
      setThreats(response.data);
    } catch (error) {
      toast.error('Failed to load threat intelligence');
    } finally {
      setLoading(false);
    }
  };

  const handleQuarantine = async (threatId) => {
    try {
      await axiosInstance.post(`/threats/${threatId}/quarantine`);
      toast.success('Threat quarantined successfully');
      fetchThreats();
    } catch (error) {
      toast.error('Failed to quarantine threat');
    }
  };

  const handleAIAnalysis = async (threat) => {
    setAnalyzing(threat.id);
    try {
      const response = await axiosInstance.post('/ai/analyze', {
        context: `${threat.title}: ${threat.description} affecting ${threat.affected_system}`,
        analysis_type: 'threat_analysis'
      });
      toast.success('AI analysis completed');
      toast.info(response.data.analysis, { duration: 10000 });
    } catch (error) {
      toast.error('AI analysis failed');
    } finally {
      setAnalyzing(null);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'status-critical';
      case 'high': return 'status-high';
      case 'medium': return 'status-medium';
      default: return 'status-low';
    }
  };

  const getSeverityBg = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/20 border-red-500/30';
      case 'high': return 'bg-orange-500/20 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 border-yellow-500/30';
      default: return 'bg-emerald-500/20 border-emerald-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen cyber-bg flex items-center justify-center">
        <div className="text-center">
          <Rss className="w-16 h-16 neon-text animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading threat intelligence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cyber-bg">
      <Navigation user={user} onLogout={onLogout} activePage="threats" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 pt-24" data-testid="threat-intel-container">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 neon-text" style={{ fontFamily: 'Space Grotesk' }}>THREAT INTELLIGENCE</h1>
          <p className="text-gray-400">AI-driven aviation threat feed</p>
        </div>

        <div className="space-y-6">
          {threats.map((threat, idx) => (
            <Card key={threat.id} className="glass p-6 neon-border hover:border-emerald-500/50 transition-all slide-up" style={{ animationDelay: `${idx * 0.1}s` }} data-testid={`threat-card-${idx}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg ${getSeverityBg(threat.severity)} flex items-center justify-center`}>
                    <AlertTriangle className={`w-6 h-6 ${getSeverityColor(threat.severity)}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>{threat.title}</h3>
                      <span className={`text-xs px-3 py-1 rounded border ${getSeverityBg(threat.severity)} ${getSeverityColor(threat.severity)}`}>
                        {threat.severity.toUpperCase()}
                      </span>
                      <span className="text-xs px-3 py-1 rounded border border-gray-700 text-gray-400">
                        {threat.type.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-400 mb-2">{threat.description}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-500">Affected: <span className="text-white">{threat.affected_system}</span></span>
                      <span className="text-gray-500">Detected: <span className="text-white">{new Date(threat.detected_at).toLocaleString()}</span></span>
                      <span className={`text-xs px-2 py-1 rounded ${threat.status === 'active' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {threat.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {threat.ai_recommendation && (
                <div className="mb-4 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Brain className="w-5 h-5 text-cyan-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-cyan-400 mb-1">AI Recommendation</p>
                      <p className="text-sm text-gray-300">{threat.ai_recommendation}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                {threat.status === 'active' && (
                  <Button 
                    onClick={() => handleQuarantine(threat.id)}
                    className="cyber-button text-sm"
                    data-testid={`quarantine-button-${idx}`}
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Quarantine
                  </Button>
                )}
                <Button 
                  onClick={() => handleAIAnalysis(threat)}
                  disabled={analyzing === threat.id}
                  className="cyber-button text-sm"
                  data-testid={`ai-analysis-button-${idx}`}
                >
                  <Brain className="w-4 h-4 mr-2" />
                  {analyzing === threat.id ? 'Analyzing...' : 'AI Analysis'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ThreatIntel;