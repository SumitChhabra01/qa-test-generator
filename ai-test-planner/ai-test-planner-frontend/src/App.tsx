import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import FileUpload from './components/FileUpload';
import RequirementsDisplay from './components/RequirementsDisplay';
import TestCasesDisplay from './components/TestCasesDisplay';
import ExportOptions from './components/ExportOptions';
import './App.css';

const steps = ['Upload Requirements', 'Review Requirements', 'View Test Cases', 'Export'];

function App() {
  const [activeStep, setActiveStep] = useState(0);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [testPlan, setTestPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [teamSize, setTeamSize] = useState(1);

  const handleFileUpload = async (file: File, teamSize: number) => {
    setLoading(true);
    setError(null);
    setTeamSize(teamSize);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('teamSize', teamSize.toString());

      const response = await fetch('http://localhost:3001/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to upload file');
      }

      const data = await response.json();
      setRequirements(data.requirements || []);
      // Don't set testPlan here - wait for user to select requirements
      setActiveStep(1);
    } catch (err: any) {
      setError(err.message || 'An error occurred while processing the file');
    } finally {
      setLoading(false);
    }
  };

  const handleRequirementsSelected = async (selectedRequirements: any[]) => {
    if (selectedRequirements.length === 0) {
      setError('Please select at least one requirement');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3001/api/generate-test-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requirements: selectedRequirements,
          teamSize: teamSize,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate test plan');
      }

      const data = await response.json();
      setTestPlan(data.testPlan);
      setActiveStep(2);
    } catch (err: any) {
      setError(err.message || 'An error occurred while generating test plan');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (activeStep === 1 && requirements.length > 0) {
      setActiveStep(2);
    } else if (activeStep === 2) {
      setActiveStep(3);
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleReset = () => {
    setActiveStep(0);
    setRequirements([]);
    setTestPlan(null);
    setError(null);
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <FileUpload
            onFileUpload={handleFileUpload}
            loading={loading}
          />
        );
      case 1:
        return (
          <RequirementsDisplay
            requirements={requirements}
            onNext={handleRequirementsSelected}
            onBack={handleBack}
          />
        );
      case 2:
        return (
          <TestCasesDisplay
            testPlan={testPlan}
            onNext={handleNext}
            onBack={handleBack}
          />
        );
      case 3:
        return (
          <ExportOptions
            testPlan={testPlan}
            onReset={handleReset}
            onBack={handleBack}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom color="primary">
          AI Test Planner
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Automatically generate test plans and test cases from requirements
        </Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 4, minHeight: '400px' }}>
        {loading && activeStep === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <CircularProgress size={60} />
            <Typography variant="h6" sx={{ ml: 2 }}>
              Processing your file...
            </Typography>
          </Box>
        ) : (
          renderStepContent(activeStep)
        )}
      </Paper>
    </Container>
  );
}

export default App;
