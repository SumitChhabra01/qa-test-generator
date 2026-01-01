import React, { useState, useCallback } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Alert,
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DescriptionIcon from '@mui/icons-material/Description';

interface FileUploadProps {
  onFileUpload: (file: File, teamSize: number) => void;
  loading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, loading }) => {
  const [teamSize, setTeamSize] = useState(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const allowedTypes = ['.docx', '.pdf', '.txt'];
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      
      if (allowedTypes.includes(fileExtension)) {
        setSelectedFile(file);
        setError(null);
      } else {
        setError(`Invalid file type. Please upload a ${allowedTypes.join(', ')} file.`);
        setSelectedFile(null);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
    },
    multiple: false,
  });

  const handleUpload = () => {
    if (selectedFile && teamSize > 0) {
      onFileUpload(selectedFile, teamSize);
    } else {
      setError('Please select a file and enter a valid team size');
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Upload Requirements File
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Upload a requirements document in DOCX, PDF, or TXT format
      </Typography>

      <Box sx={{ mb: 3 }}>
        <TextField
          label="Team Size"
          type="number"
          value={teamSize}
          onChange={(e) => setTeamSize(parseInt(e.target.value) || 1)}
          inputProps={{ min: 1, max: 100 }}
          sx={{ width: '200px' }}
          helperText="Number of team members for test planning"
        />
      </Box>

      <Paper
        {...getRootProps()}
        sx={{
          p: 3,
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
          cursor: 'pointer',
          textAlign: 'center',
          mb: 2,
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'action.hover',
          },
        }}
      >
        <input {...getInputProps()} />
        <CloudUploadIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
        {isDragActive ? (
          <Typography variant="h6">Drop the file here...</Typography>
        ) : (
          <>
            <Typography variant="h6" gutterBottom>
              Drag & drop a file here, or click to select
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Supports: DOCX, PDF, TXT files
            </Typography>
          </>
        )}
      </Paper>

      {selectedFile && (
        <Alert severity="success" sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <DescriptionIcon sx={{ mr: 1 }} />
            <Typography variant="body2">
              Selected: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(2)} KB)
            </Typography>
          </Box>
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Button
        variant="contained"
        size="large"
        onClick={handleUpload}
        disabled={!selectedFile || loading || teamSize < 1}
        fullWidth
        sx={{ mt: 2 }}
      >
        {loading ? 'Processing...' : 'Upload & Generate Test Plan'}
      </Button>
    </Box>
  );
};

export default FileUpload;


