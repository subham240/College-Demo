import { Box, Button, Card, CardContent, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'

export function Scripts() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['scripts'],
    queryFn: async () => (await axios.get('/api/crm/scripts')).data as Array<{ id: number, name: string }>,
  })

  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  const [language, setLanguage] = useState('en-US')
  const [voice, setVoice] = useState('Polly.Joanna')
  const [style, setStyle] = useState('friendly')

  const create = useMutation({
    mutationFn: async () => {
      await axios.post('/api/crm/scripts', { name, content, language, voice, style })
    },
    onSuccess: () => { setName(''); setContent(''); qc.invalidateQueries({ queryKey: ['scripts'] }) },
  })

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
      <Card>
        <CardContent>
          <Typography variant="h6">Create Script</Typography>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Name" value={name} onChange={e => setName(e.target.value)} />
            <TextField label="Content" value={content} onChange={e => setContent(e.target.value)} multiline rows={6} />
            <TextField select label="Language" value={language} onChange={e => setLanguage(e.target.value)}>
              <MenuItem value="en-US">English (US)</MenuItem>
            </TextField>
            <TextField label="Voice" value={voice} onChange={e => setVoice(e.target.value)} />
            <TextField label="Style" value={style} onChange={e => setStyle(e.target.value)} />
            <Button variant="contained" onClick={() => create.mutate()} disabled={!name || !content}>Create</Button>
          </Stack>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Typography variant="h6">Scripts</Typography>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {data?.map(s => (
              <div key={s.id}>{s.name}</div>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}
