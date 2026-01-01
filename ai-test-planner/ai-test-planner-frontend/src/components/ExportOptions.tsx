import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import DescriptionIcon from '@mui/icons-material/Description';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

interface ExportOptionsProps {
  testPlan: any;
  onReset: () => void;
  onBack: () => void;
}

const ExportOptions: React.FC<ExportOptionsProps> = ({
  testPlan,
  onReset,
  onBack,
}) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async (format: 'excel' | 'json') => {
    setLoading(format);
    setError(null);

    try {
      const testCases = testPlan?.testCases?.all || [];
      
      if (testCases.length === 0) {
        throw new Error('No test cases to export');
      }

      const response = await fetch(`http://localhost:3001/api/export/${format}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ testCases }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `test-cases.${format === 'excel' ? 'xlsx' : 'json'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setError(err.message || 'Failed to export test cases');
    } finally {
      setLoading(null);
    }
  };

  const handleExportJSON = () => {
    const testCases = testPlan?.testCases?.all || [];
    const dataStr = JSON.stringify(testCases, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'test-cases.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Export Test Cases
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Download your test cases in your preferred format
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        <Paper
          sx={{
            p: 3,
            flex: 1,
            textAlign: 'center',
            border: '2px solid',
            borderColor: 'primary.main',
            '&:hover': {
              backgroundColor: 'action.hover',
            },
            cursor: 'pointer',
          }}
          onClick={() => handleExport('excel')}
        >
          <FileDownloadIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Export to Excel
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Download as .xlsx file
          </Typography>
          <Button
            variant="contained"
            startIcon={loading === 'excel' ? <CircularProgress size={20} /> : <DownloadIcon />}
            disabled={loading !== null}
            fullWidth
          >
            {loading === 'excel' ? 'Exporting...' : 'Download Excel'}
          </Button>
        </Paper>

        <Paper
          sx={{
            p: 3,
            flex: 1,
            textAlign: 'center',
            border: '2px solid',
            borderColor: 'success.main',
            '&:hover': {
              backgroundColor: 'action.hover',
            },
            cursor: 'pointer',
          }}
          onClick={handleExportJSON}
        >
          <DescriptionIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Export to JSON
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Download as .json file
          </Typography>
          <Button
            variant="contained"
            color="success"
            startIcon={loading === 'json' ? <CircularProgress size={20} /> : <DownloadIcon />}
            disabled={loading !== null}
            fullWidth
          >
            {loading === 'json' ? 'Exporting...' : 'Download JSON'}
          </Button>
        </Paper>
      </Box>

      <Paper sx={{ p: 2, mt: 3, backgroundColor: 'info.light' }}>
        <Typography variant="body2">
          <strong>Test Plan Summary:</strong>
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          • Total Requirements: {testPlan?.requirements?.length || 0}
        </Typography>
        <Typography variant="body2">
          • Total Test Cases: {testPlan?.testCases?.all?.length || 0}
        </Typography>
        <Typography variant="body2">
          • Team Size: {testPlan?.teamSize || 1}
        </Typography>
        <Typography variant="body2">
          • Created: {testPlan?.createdAt ? new Date(testPlan.createdAt).toLocaleString() : 'N/A'}
        </Typography>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button onClick={onBack}>Back</Button>
        <Button
          variant="outlined"
          startIcon={<RestartAltIcon />}
          onClick={onReset}
        >
          Start Over
        </Button>
      </Box>
    </Box>
  );
};

export default ExportOptions;


