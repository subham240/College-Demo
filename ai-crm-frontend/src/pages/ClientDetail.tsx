import React from 'react';
import { Typography, Box } from '@mui/material';

const ClientDetail: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Client Detail
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Client detail functionality will be implemented here.
      </Typography>
    </Box>
  );
};

export default ClientDetail;
