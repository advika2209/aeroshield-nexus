import React, { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Target, Play, Zap, Award } from 'lucide-react';
import { axiosInstance } from '@/App';
import { toast } from 'sonner';

const DefenseCenter = ({ user, onLogout }) => {
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [threatForecast, setThreatForecast] = useState(45);

  useEffect(() => {
    fetchSimulations();
  }, []);

  const fetchSimulations = async () => {
    try {
      const response = await axiosInstance.get('/simulations');
      setSimulations(response.data);
    } catch (error) {
      toast.error('Failed to load simulations');
    } finally {
      setLoading(false);
    }
  };

  const handleStartSimulation = async (simId) => {
    try {
      const response = await axiosInstance.post(`/simulations/${simId}/start`);
      toast.success(`Simulation completed! Score: ${response.data.score}/100`);
      fetchSimulations();
    } catch (error) {
      toast.error('Simulation failed');
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'hard': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen cyber-bg flex items-center justify-center">
        <div className="text-center">
          <Target className="w-16 h-16 neon-text animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading defense systems...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cyber-bg">
      <Navigation user={user} onLogout={onLogout} activePage="defense" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 pt-24" data-testid="defense-center-container">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 neon-text" style={{ fontFamily: 'Space Grotesk' }}>CYBER COMMAND</h1>
          <p className="text-gray-400">Proactive defense & simulation center</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="metric-card" data-testid="threat-forecast-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">24h Threat Forecast</p>
                <p className="text-3xl font-bold text-yellow-400">{threatForecast}%</p>
              </div>
              <Target className="w-10 h-10 text-yellow-400" />
            </div>
            <p className="text-sm text-gray-500">Moderate risk predicted</p>
          </Card>

          <Card className="metric-card" data-testid="active-playbooks-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Active Playbooks</p>
                <p className="text-3xl font-bold status-low">12</p>
              </div>
              <Zap className="w-10 h-10 text-cyan-400" />
            </div>
            <p className="text-sm text-gray-500">Auto-response ready</p>
          </Card>

          <Card className="metric-card" data-testid="simulations-completed-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Simulations Completed</p>
                <p className="text-3xl font-bold status-low">{simulations.filter(s => s.completed).length}</p>
              </div>
              <Award className="w-10 h-10 text-purple-400" />
            </div>
            <p className="text-sm text-gray-500">This month</p>
          </Card>
        </div>

        <Card className="glass p-6 neon-border" data-testid="simulation-console">
          <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk' }}>SIMULATION CONSOLE</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {simulations.map((sim, idx) => (
              <div key={sim.id} className="p-4 bg-black/40 rounded-lg border border-gray-800 hover:border-emerald-500/30 transition-all" data-testid={`simulation-card-${idx}`}>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>{sim.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded border ${getDifficultyColor(sim.difficulty)}`}>
                    {sim.difficulty.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-400 mb-4">{sim.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-gray-500">Duration: {sim.duration}min</span>
                  {sim.completed && sim.score && (
                    <span className="text-xs text-emerald-400">Score: {sim.score}/100</span>
                  )}
                </div>
                <Button 
                  onClick={() => handleStartSimulation(sim.id)}
                  disabled={sim.completed}
                  className="w-full cyber-button text-xs"
                  data-testid={`start-sim-button-${idx}`}
                >
                  <Play className="w-3 h-3 mr-2" />
                  {sim.completed ? 'Completed' : 'Start Simulation'}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DefenseCenter;