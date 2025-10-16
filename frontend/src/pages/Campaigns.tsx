import { Box, Button, Card, CardContent, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useMutation, useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'

export function Campaigns() {
  const { data: scripts } = useQuery({
    queryKey: ['scripts'],
    queryFn: async () => (await axios.get('/api/crm/scripts')).data as Array<{ id: number, name: string }>,
  })
  const { data: contacts } = useQuery({
    queryKey: ['contacts'],
    queryFn: async () => (await axios.get('/api/crm/contacts')).data as Array<{ id: number, name: string, phone?: string }>,
  })

  const [scriptId, setScriptId] = useState<number | ''>('' as any)
  const [contactId, setContactId] = useState<number | ''>('' as any)

  const call = useMutation({
    mutationFn: async () => {
      await axios.post('/api/telephony/call', { script_id: scriptId, contact_id: contactId })
    },
  })

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr' }, gap: 2 }}>
      <Card>
        <CardContent>
          <Typography variant="h6">Initiate Call</Typography>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField select label="Script" value={scriptId} onChange={e => setScriptId(Number(e.target.value))}>
              {scripts?.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
            </TextField>
            <TextField select label="Contact" value={contactId} onChange={e => setContactId(Number(e.target.value))}>
              {contacts?.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
            <Button variant="contained" onClick={() => call.mutate()} disabled={!scriptId || !contactId}>Call</Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}
