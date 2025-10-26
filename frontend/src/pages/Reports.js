import React, { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, TrendingUp } from 'lucide-react';
import { axiosInstance } from '@/App';
import { toast } from 'sonner';

const Reports = ({ user, onLogout }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axiosInstance.get('/reports');
      setReports(response.data);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async (type) => {
    try {
      await axiosInstance.post(`/reports/generate?report_type=${type}`);
      toast.success(`${type.toUpperCase()} report generated successfully`);
      fetchReports();
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen cyber-bg flex items-center justify-center">
        <div className="text-center">
          <FileText className="w-16 h-16 neon-text animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cyber-bg">
      <Navigation user={user} onLogout={onLogout} activePage="reports" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 pt-24" data-testid="reports-container">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 neon-text" style={{ fontFamily: 'Space Grotesk' }}>REPORTS & COMPLIANCE</h1>
          <p className="text-gray-400">Security insights and regulatory audits</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Button onClick={() => handleGenerateReport('security')} className="cyber-button py-6" data-testid="generate-security-report">
            <FileText className="w-5 h-5 mr-2" />
            Generate Security Report
          </Button>
          <Button onClick={() => handleGenerateReport('compliance')} className="cyber-button py-6" data-testid="generate-compliance-report">
            <FileText className="w-5 h-5 mr-2" />
            Generate Compliance Report
          </Button>
          <Button onClick={() => handleGenerateReport('vendor')} className="cyber-button py-6" data-testid="generate-vendor-report">
            <FileText className="w-5 h-5 mr-2" />
            Generate Vendor Report
          </Button>
        </div>

        <Card className="glass p-6 neon-border" data-testid="reports-list">
          <h2 className="text-xl font-bold mb-6" style={{ fontFamily: 'Space Grotesk' }}>GENERATED REPORTS</h2>
          <div className="space-y-4">
            {reports.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No reports generated yet</p>
            ) : (
              reports.map((report, idx) => (
                <div key={report.id} className="flex items-center justify-between p-4 bg-black/40 rounded-lg border border-gray-800 hover:border-emerald-500/30 transition-all" data-testid={`report-item-${idx}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>{report.title}</h3>
                      <p className="text-sm text-gray-400">{report.period} | {new Date(report.generated_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Compliance Score</p>
                      <div className="flex items-center gap-2">
                        <p className="text-2xl font-bold status-low">{report.compliance_score}</p>
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                      </div>
                    </div>
                    <Button className="cyber-button text-sm" data-testid={`download-report-${idx}`}>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Reports;