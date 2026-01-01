import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  List,
  ListItem,
  ListItemText,
  Paper,
  Chip,
  Checkbox,
  FormControlLabel,
  Alert,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface RequirementsDisplayProps {
  requirements: any[];
  onNext: (selectedRequirements: any[]) => void;
  onBack: () => void;
}

const RequirementsDisplay: React.FC<RequirementsDisplayProps> = ({
  requirements,
  onNext,
  onBack,
}) => {
  const [selectedRequirements, setSelectedRequirements] = useState<Set<string>>(
    new Set(requirements.map((req) => req.id))
  );

  // Update selected requirements when requirements change
  useEffect(() => {
    setSelectedRequirements(new Set(requirements.map((req) => req.id)));
  }, [requirements]);

  const handleToggle = (requirementId: string) => {
    setSelectedRequirements((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(requirementId)) {
        newSet.delete(requirementId);
      } else {
        newSet.add(requirementId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    setSelectedRequirements(new Set(requirements.map((req) => req.id)));
  };

  const handleDeselectAll = () => {
    setSelectedRequirements(new Set());
  };

  const handleNext = () => {
    const selected = requirements.filter((req) => selectedRequirements.has(req.id));
    onNext(selected);
  };

  const selectedCount = selectedRequirements.size;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Select Requirements
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Review and select the requirements you want to include in the test plan
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Button size="small" onClick={handleSelectAll}>
          Select All
        </Button>
        <Button size="small" onClick={handleDeselectAll}>
          Deselect All
        </Button>
        <Typography variant="body2" sx={{ ml: 'auto', alignSelf: 'center' }}>
          {selectedCount} of {requirements.length} selected
        </Typography>
      </Box>

      {selectedCount === 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Please select at least one requirement to continue.
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 3, maxHeight: '500px', overflow: 'auto' }}>
        {requirements.length === 0 ? (
          <Typography color="text.secondary">No requirements found</Typography>
        ) : (
          <List>
            {requirements.map((req, index) => {
              const isSelected = selectedRequirements.has(req.id);
              return (
                <ListItem
                  key={req.id || index}
                  sx={{
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '&:last-child': { borderBottom: 'none' },
                    backgroundColor: isSelected ? 'action.selected' : 'transparent',
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                >
                  <Checkbox
                    checked={isSelected}
                    onChange={() => handleToggle(req.id)}
                    sx={{ mr: 1 }}
                  />
                  {isSelected && (
                    <CheckCircleIcon color="success" sx={{ mr: 1, fontSize: 20 }} />
                  )}
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {req.title || `Requirement ${index + 1}`}
                        </Typography>
                        <Chip label={req.id} size="small" variant="outlined" />
                      </Box>
                    }
                    secondary={
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {req.description}
                      </Typography>
                    }
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button onClick={onBack}>Back</Button>
        <Button
          variant="contained"
          onClick={handleNext}
          disabled={selectedCount === 0}
        >
          Generate Test Cases ({selectedCount})
        </Button>
      </Box>
    </Box>
  );
};

export default RequirementsDisplay;


