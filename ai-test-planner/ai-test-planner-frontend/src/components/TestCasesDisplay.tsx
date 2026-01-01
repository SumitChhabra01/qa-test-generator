import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Tabs,
  Tab,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';

interface TestCasesDisplayProps {
  testPlan: any;
  onNext: () => void;
  onBack: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`test-case-tabpanel-${index}`}
      aria-labelledby={`test-case-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const TestCasesDisplay: React.FC<TestCasesDisplayProps> = ({
  testPlan,
  onNext,
  onBack,
}) => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const renderTestCases = (testCases: any[], type: string) => {
    if (!testCases || testCases.length === 0) {
      return (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
          No {type} test cases generated
        </Typography>
      );
    }

    return (
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'action.hover' }}>
              <TableCell><strong>ID</strong></TableCell>
              <TableCell><strong>Description</strong></TableCell>
              <TableCell><strong>Expected Result</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {testCases.map((testCase, index) => (
              <TableRow key={testCase.id || index} hover>
                <TableCell>
                  <Chip label={testCase.id} size="small" variant="outlined" />
                </TableCell>
                <TableCell>{testCase.description}</TableCell>
                <TableCell>{testCase.expectedResult}</TableCell>
                <TableCell>
                  <Chip
                    label={testCase.status || 'not executed'}
                    size="small"
                    color={
                      testCase.status === 'pass'
                        ? 'success'
                        : testCase.status === 'fail'
                        ? 'error'
                        : 'default'
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  const testCases = testPlan?.testCases || {};
  const positiveCount = testCases.positive?.length || 0;
  const negativeCount = testCases.negative?.length || 0;
  const edgeCount = testCases.edge?.length || 0;
  const totalCount = testCases.all?.length || 0;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Generated Test Cases
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Review the test cases generated from your requirements
      </Typography>

      <Paper sx={{ mb: 3, p: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Chip
            icon={<CheckCircleIcon />}
            label={`Total: ${totalCount}`}
            color="primary"
            variant="outlined"
          />
          <Chip
            icon={<CheckCircleIcon />}
            label={`Positive: ${positiveCount}`}
            color="success"
            variant="outlined"
          />
          <Chip
            icon={<ErrorIcon />}
            label={`Negative: ${negativeCount}`}
            color="error"
            variant="outlined"
          />
          <Chip
            icon={<WarningIcon />}
            label={`Edge: ${edgeCount}`}
            color="warning"
            variant="outlined"
          />
        </Box>
      </Paper>

      <Paper>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="test case tabs">
          <Tab label={`All (${totalCount})`} />
          <Tab label={`Positive (${positiveCount})`} />
          <Tab label={`Negative (${negativeCount})`} />
          <Tab label={`Edge (${edgeCount})`} />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          {renderTestCases(testCases.all || [], 'all')}
        </TabPanel>
        <TabPanel value={tabValue} index={1}>
          {renderTestCases(testCases.positive || [], 'positive')}
        </TabPanel>
        <TabPanel value={tabValue} index={2}>
          {renderTestCases(testCases.negative || [], 'negative')}
        </TabPanel>
        <TabPanel value={tabValue} index={3}>
          {renderTestCases(testCases.edge || [], 'edge')}
        </TabPanel>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button onClick={onBack}>Back</Button>
        <Button variant="contained" onClick={onNext}>
          Continue to Export
        </Button>
      </Box>
    </Box>
  );
};

export default TestCasesDisplay;


