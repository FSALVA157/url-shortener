import { useState } from 'react';
import * as api from '../services/api';

interface LinkFormProps {
  onCreated: (url: api.UrlResponse) => void;
}

export default function LinkForm({ onCreated }: LinkFormProps) {
  const [destinationUrl, setDestinationUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const dto: Parameters<typeof api.createUrl>[0] = { destination_url: destinationUrl };
      if (customCode) dto.custom_code = customCode;
      if (expiresAt) dto.expires_at = new Date(expiresAt).toISOString();
      const created = await api.createUrl(dto);
      onCreated(created);
      setDestinationUrl('');
      setCustomCode('');
      setExpiresAt('');
    } catch (err: any) {
      const msgs = err?.message;
      setError(Array.isArray(msgs) ? msgs.join(', ') : msgs || 'Failed to create URL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
      <h2>Shorten a URL</h2>
      <div style={{ marginBottom: 12 }}>
        <label>Destination URL *</label>
        <br />
        <input
          type="url"
          value={destinationUrl}
          onChange={e => setDestinationUrl(e.target.value)}
          required
          placeholder="https://example.com/long/path"
          style={{ width: '100%', padding: 8, marginTop: 4 }}
        />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label>Custom code (optional, 4–16 chars)</label>
        <br />
        <input
          type="text"
          value={customCode}
          onChange={e => setCustomCode(e.target.value)}
          placeholder="my-link"
          maxLength={16}
          style={{ width: '100%', padding: 8, marginTop: 4 }}
        />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label>Expiry date (optional)</label>
        <br />
        <input
          type="datetime-local"
          value={expiresAt}
          onChange={e => setExpiresAt(e.target.value)}
          style={{ width: '100%', padding: 8, marginTop: 4 }}
        />
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Shorten URL'}
      </button>
    </form>
  );
}
