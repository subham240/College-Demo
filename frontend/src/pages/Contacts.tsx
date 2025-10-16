import { Box, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'

export function Contacts() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['contacts'],
    queryFn: async () => (await axios.get('/api/crm/contacts')).data as Array<{ id: number, name: string, phone?: string, email?: string }>,
  })

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  const create = useMutation({
    mutationFn: async () => {
      await axios.post('/api/crm/contacts', { name, phone, email })
    },
    onSuccess: () => { setName(''); setPhone(''); setEmail(''); qc.invalidateQueries({ queryKey: ['contacts'] }) },
  })

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 2 }}>
      <Card>
        <CardContent>
          <Typography variant="h6">Add Contact</Typography>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Name" value={name} onChange={e => setName(e.target.value)} />
            <TextField label="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
            <TextField label="Email" value={email} onChange={e => setEmail(e.target.value)} />
            <Button variant="contained" onClick={() => create.mutate()} disabled={!name}>Create</Button>
          </Stack>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Typography variant="h6">Contacts</Typography>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {data?.map(c => (
              <div key={c.id}>{c.name} — {c.phone ?? 'no phone'} — {c.email ?? 'no email'}</div>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}
