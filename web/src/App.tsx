import { useEffect, useState } from 'react'
import './App.css'
import { api } from './lib/api'

type Contact = { id: string; name: string; phone?: string; email?: string; createdAt: string }

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    api.get('/api/contacts').then(r => setContacts(r.data))
  }, [])

  const add = async () => {
    if (!name) return
    const r = await api.post('/api/contacts', { name, phone, consentCall: true })
    setContacts([r.data, ...contacts])
    setName(''); setPhone('')
  }

  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif' }}>
      <h2>Vitam CRM</h2>
      <div style={{ display: 'flex', gap: 8 }}>
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)} />
        <button onClick={add}>Add</button>
      </div>
      <h3>Contacts</h3>
      <ul>
        {contacts.map(c => (<li key={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</li>))}
      </ul>
    </div>
  )
}
