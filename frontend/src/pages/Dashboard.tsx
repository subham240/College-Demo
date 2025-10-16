import { Box, Card, CardContent, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

export function Dashboard() {
  const { data } = useQuery({
    queryKey: ['analytics'],
    queryFn: async () => (await axios.get('/api/analytics/summary')).data,
  })

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
      gap: 2,
    }}>
      <Card>
        <CardContent>
          <Typography variant="h6">Total Interactions</Typography>
          <Typography variant="h3">{data?.total_interactions ?? 0}</Typography>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Typography variant="h6">Average Sentiment</Typography>
          <Typography variant="h4">{data?.avg_sentiment?.toFixed(2) ?? '—'}</Typography>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Typography variant="h6">By Channel</Typography>
          <Typography variant="body1">{data ? JSON.stringify(data.by_type) : '—'}</Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
