import React from 'react';
import { Typography, Box } from '@mui/material';

const Clients: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Clients
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Client management functionality will be implemented here.
      </Typography>
    </Box>
  );
};

export default Clients;
