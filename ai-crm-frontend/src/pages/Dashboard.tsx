import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Avatar,
} from '@mui/material';
import {
  People,
  Phone,
  TrendingUp,
  Psychology,
  CheckCircle,
  Schedule,
  Warning,
} from '@mui/icons-material';
import { analyticsAPI } from '../services/api';

interface DashboardData {
  overview: {
    totalClients: number;
    totalInteractions: number;
    totalCalls: number;
    totalUsers: number;
  };
  recentInteractions: any[];
  clientStatusStats: { _id: string; count: number }[];
  interactionTypeStats: { _id: string; count: number }[];
  sentimentStats: { _id: string; count: number }[];
}

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getDashboard();
      setData(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!data) {
    return null;
  }

  const statCards = [
    {
      title: 'Total Clients',
      value: data.overview.totalClients,
      icon: <People />,
      color: '#1976d2',
    },
    {
      title: 'Total Calls',
      value: data.overview.totalCalls,
      icon: <Phone />,
      color: '#2e7d32',
    },
    {
      title: 'Interactions',
      value: data.overview.totalInteractions,
      icon: <TrendingUp />,
      color: '#ed6c02',
    },
    {
      title: 'AI Scripts',
      value: 12, // This would come from AI scripts API
      icon: <Psychology />,
      color: '#9c27b0',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Welcome to Vitam College AI-Enabled CRM System
      </Typography>

      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" gutterBottom variant="h6">
                      {card.title}
                    </Typography>
                    <Typography variant="h4" component="div">
                      {card.value}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: card.color, width: 56, height: 56 }}>
                    {card.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Client Status Distribution */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Client Status Distribution
              </Typography>
              <List>
                {data.clientStatusStats.map((status, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {status._id === 'student' && <CheckCircle color="success" />}
                      {status._id === 'lead' && <Schedule color="warning" />}
                      {status._id === 'prospect' && <TrendingUp color="info" />}
                      {status._id === 'alumni' && <People color="primary" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={status._id.charAt(0).toUpperCase() + status._id.slice(1)}
                      secondary={`${status.count} clients`}
                    />
                    <Chip label={status.count} color="primary" variant="outlined" />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Interaction Types */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Interaction Types
              </Typography>
              <List>
                {data.interactionTypeStats.map((type, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {type._id === 'call' && <Phone color="primary" />}
                      {type._id === 'ai_call' && <Psychology color="secondary" />}
                      {type._id === 'email' && <CheckCircle color="info" />}
                      {type._id === 'sms' && <Phone color="success" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={type._id.replace('_', ' ').toUpperCase()}
                      secondary={`${type.count} interactions`}
                    />
                    <Chip label={type.count} color="secondary" variant="outlined" />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Interactions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Interactions
              </Typography>
              {data.recentInteractions.length > 0 ? (
                <List>
                  {data.recentInteractions.slice(0, 5).map((interaction, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        {interaction.type === 'call' && <Phone color="primary" />}
                        {interaction.type === 'ai_call' && <Psychology color="secondary" />}
                        {interaction.type === 'email' && <CheckCircle color="info" />}
                      </ListItemIcon>
                      <ListItemText
                        primary={`${interaction.client?.firstName} ${interaction.client?.lastName}`}
                        secondary={`${interaction.type} - ${new Date(interaction.createdAt).toLocaleDateString()}`}
                      />
                      <Chip
                        label={interaction.type}
                        size="small"
                        color={interaction.type === 'ai_call' ? 'secondary' : 'primary'}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary">
                  No recent interactions found
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
