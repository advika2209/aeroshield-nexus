import React, { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap, Trophy, Target, Clock } from 'lucide-react';
import { axiosInstance } from '@/App';
import { toast } from 'sonner';

const Training = ({ user, onLogout }) => {
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leaderboard] = useState([
    { name: 'Sarah Chen', score: 985, badge: 'Ransomware Expert' },
    { name: 'Michael Torres', score: 920, badge: 'Phishing Hunter' },
    { name: 'Emma Wilson', score: 890, badge: 'DDoS Defender' },
  ]);

  useEffect(() => {
    fetchSimulations();
  }, []);

  const fetchSimulations = async () => {
    try {
      const response = await axiosInstance.get('/simulations');
      setSimulations(response.data);
    } catch (error) {
      toast.error('Failed to load training scenarios');
    } finally {
      setLoading(false);
    }
  };

  const handleStartTraining = async (simId) => {
    try {
      const response = await axiosInstance.post(`/simulations/${simId}/start`);
      toast.success(`Training completed! Score: ${response.data.score}/100`);
      fetchSimulations();
    } catch (error) {
      toast.error('Training failed');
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
          <GraduationCap className="w-16 h-16 neon-text animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading training center...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cyber-bg">
      <Navigation user={user} onLogout={onLogout} activePage="training" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 pt-24" data-testid="training-container">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 neon-text" style={{ fontFamily: 'Space Grotesk' }}>TRAINING CENTER</h1>
          <p className="text-gray-400">Gamified cybersecurity awareness</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="glass p-6 neon-border col-span-2" data-testid="scenario-library">
            <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk' }}>SCENARIO LIBRARY</h2>
            <div className="space-y-4">
              {simulations.map((sim, idx) => (
                <div key={sim.id} className="p-4 bg-black/40 rounded-lg border border-gray-800 hover:border-emerald-500/30 transition-all" data-testid={`training-scenario-${idx}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>{sim.name}</h3>
                        <span className={`text-xs px-2 py-1 rounded border ${getDifficultyColor(sim.difficulty)}`}>
                          {sim.difficulty.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 mb-3">{sim.description}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1 text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span>{sim.duration} min</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-500">
                          <Target className="w-4 h-4" />
                          <span>{sim.type}</span>
                        </div>
                        {sim.completed && sim.score && (
                          <div className="flex items-center gap-1 text-emerald-400">
                            <Trophy className="w-4 h-4" />
                            <span>Score: {sim.score}/100</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Button 
                      onClick={() => handleStartTraining(sim.id)}
                      disabled={sim.completed}
                      className="cyber-button text-xs ml-4"
                      data-testid={`start-training-${idx}`}
                    >
                      {sim.completed ? 'Completed' : 'Start'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass p-6 neon-border" data-testid="leaderboard">
            <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk' }}>LEADERBOARD</h2>
            <div className="space-y-4">
              {leaderboard.map((entry, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-black/40 rounded-lg border border-gray-800" data-testid={`leaderboard-entry-${idx}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    idx === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                    idx === 1 ? 'bg-gray-400/20 text-gray-400' :
                    'bg-orange-500/20 text-orange-400'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white">{entry.name}</p>
                    <p className="text-xs text-gray-400">{entry.badge}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-400">{entry.score}</p>
                    <p className="text-xs text-gray-500">pts</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Training;