import React, { useState } from 'react';
import { axiosInstance } from '@/App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Shield, Lock, Mail, User, KeyRound } from 'lucide-react';
import { toast } from 'sonner';

const Login = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [showMFA, setShowMFA] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    mfaCode: ''
  });
  const [mfaEmail, setMfaEmail] = useState('');
  const [displayedMFACode, setDisplayedMFACode] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isRegister) {
        await axiosInstance.post('/auth/register', {
          email: formData.email,
          password: formData.password,
          name: formData.name
        });
        toast.success('Registration successful! Please login.');
        setIsRegister(false);
        setFormData({ email: '', password: '', name: '', mfaCode: '' });
      } else {
        const response = await axiosInstance.post('/auth/login', {
          email: formData.email,
          password: formData.password
        });
        setMfaEmail(response.data.email);
        setDisplayedMFACode(response.data.mfa_code);
        setShowMFA(true);
        toast.success('MFA code generated! (Demo: code shown below)');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Authentication failed');
    }
  };

  const handleMFAVerify = async (e) => {
    e.preventDefault();
    try {
      const response = await axiosInstance.post('/auth/verify-mfa', {
        email: mfaEmail,
        code: formData.mfaCode
      });
      onLogin(response.data.access_token, response.data.user);
      toast.success('Access granted! Welcome to AeroShield.');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'MFA verification failed');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (showMFA) {
    return (
      <div className="min-h-screen flex items-center justify-center cyber-bg p-4">
        <Card className="glass w-full max-w-md p-8 neon-border" data-testid="mfa-verification-card">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 mb-4">
              <KeyRound className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk' }}>MFA Verification</h2>
            <p className="text-gray-400 mt-2">Enter the 6-digit code</p>
          </div>

          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg" data-testid="mfa-code-display">
            <p className="text-sm text-gray-400 mb-1">Demo MFA Code:</p>
            <p className="text-2xl font-mono font-bold text-emerald-400 tracking-wider">{displayedMFACode}</p>
          </div>

          <form onSubmit={handleMFAVerify}>
            <div className="mb-6">
              <Input
                type="text"
                name="mfaCode"
                placeholder="Enter 6-digit code"
                value={formData.mfaCode}
                onChange={handleChange}
                maxLength={6}
                className="bg-black/40 border-emerald-500/30 text-white text-center text-xl tracking-widest font-mono"
                data-testid="mfa-code-input"
                required
              />
            </div>
            <Button type="submit" className="w-full cyber-button" data-testid="verify-mfa-button">
              VERIFY ACCESS
            </Button>
            <button
              type="button"
              onClick={() => {
                setShowMFA(false);
                setFormData({ ...formData, mfaCode: '' });
              }}
              className="w-full mt-3 text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              data-testid="back-to-login-button"
            >
              Back to login
            </button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center cyber-bg p-4">
      <Card className="glass w-full max-w-md p-8 neon-border slide-up" data-testid="login-card">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 mb-4 glow">
            <Shield className="w-10 h-10 neon-text" />
          </div>
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk' }}>AEROSHIELD</h1>
          <p className="text-gray-400">Aviation Cybersecurity Command</p>
        </div>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2 text-gray-300">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                <Input
                  type="text"
                  name="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  className="pl-11 bg-black/40 border-emerald-500/30 text-white"
                  data-testid="name-input"
                  required
                />
              </div>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 text-gray-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
              <Input
                type="email"
                name="email"
                placeholder="officer@aeroshield.com"
                value={formData.email}
                onChange={handleChange}
                className="pl-11 bg-black/40 border-emerald-500/30 text-white"
                data-testid="email-input"
                required
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2 text-gray-300">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
              <Input
                type="password"
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                className="pl-11 bg-black/40 border-emerald-500/30 text-white"
                data-testid="password-input"
                required
              />
            </div>
          </div>

          <Button type="submit" className="w-full cyber-button mb-4" data-testid="submit-button">
            {isRegister ? 'REGISTER OFFICER' : 'ACCESS SYSTEM'}
          </Button>

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setFormData({ email: '', password: '', name: '', mfaCode: '' });
            }}
            className="w-full text-sm text-gray-400 hover:text-emerald-400 transition-colors"
            data-testid="toggle-register-button"
          >
            {isRegister ? 'Already have access? Login' : 'New officer? Register'}
          </button>
        </form>
      </Card>
    </div>
  );
};

export default Login;