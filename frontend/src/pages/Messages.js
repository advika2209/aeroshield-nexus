import React, { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, Send, AlertCircle } from 'lucide-react';
import { axiosInstance } from '@/App';
import { toast } from 'sonner';

const Messages = ({ user, onLogout }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await axiosInstance.get('/messages');
      setMessages(response.data);
    } catch (error) {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await axiosInstance.post('/messages', {
        sender: user.name,
        content: newMessage,
        priority: 'medium',
        type: 'message'
      });
      setNewMessage('');
      toast.success('Message sent');
      fetchMessages();
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'border-l-red-500 bg-red-500/5';
      case 'high': return 'border-l-orange-500 bg-orange-500/5';
      case 'medium': return 'border-l-yellow-500 bg-yellow-500/5';
      default: return 'border-l-emerald-500 bg-emerald-500/5';
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen cyber-bg flex items-center justify-center">
        <div className="text-center">
          <MessageSquare className="w-16 h-16 neon-text animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cyber-bg">
      <Navigation user={user} onLogout={onLogout} activePage="messages" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 pt-24" data-testid="messages-container">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 neon-text" style={{ fontFamily: 'Space Grotesk' }}>ALERTS & MESSAGING</h1>
          <p className="text-gray-400">Encrypted crisis communication</p>
        </div>

        <Card className="glass p-6 neon-border" data-testid="messages-feed">
          <div className="mb-6" style={{ maxHeight: '600px', overflowY: 'auto' }}>
            {messages.length === 0 ? (
              <p className="text-gray-500 text-center py-12">No messages yet</p>
            ) : (
              <div className="space-y-4">
                {messages.map((message, idx) => (
                  <div 
                    key={message.id} 
                    className={`p-4 rounded-lg border-l-4 ${getPriorityColor(message.priority)} transition-all hover:bg-black/20`}
                    data-testid={`message-item-${idx}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                          {message.type === 'alert' ? (
                            <AlertCircle className="w-5 h-5 text-red-400" />
                          ) : (
                            <MessageSquare className="w-5 h-5 text-cyan-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{message.sender}</p>
                          <p className="text-xs text-gray-500">{new Date(message.created_at).toLocaleString()}</p>
                        </div>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded border ${getPriorityBadge(message.priority)}`}>
                        {message.priority.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-300 pl-13">{message.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-3" data-testid="message-form">
            <Input
              type="text"
              placeholder="Type encrypted message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 bg-black/40 border-emerald-500/30 text-white"
              data-testid="message-input"
            />
            <Button type="submit" className="cyber-button" data-testid="send-message-button">
              <Send className="w-4 h-4 mr-2" />
              Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Messages;