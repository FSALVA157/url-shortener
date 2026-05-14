import { useState } from 'react';
import * as api from '../services/api';
import StatsBadge from './StatsBadge';

interface LinkRowProps {
  url: api.UrlResponse;
  onDeleted: (id: string) => void;
}

export default function LinkRow({ url, onDeleted }: LinkRowProps) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Delete this short URL?')) return;
    setDeleting(true);
    try {
      await api.deleteUrl(url.id);
      onDeleted(url.id);
    } catch (err: any) {
      alert(err?.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      style={{
        border: '1px solid #ddd',
        borderRadius: 6,
        padding: '12px 16px',
        marginBottom: 8,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ flex: 1 }}>
        <a href={url.short_url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>
          {url.short_code}
        </a>
        <div
          style={{
            color: '#666',
            fontSize: 13,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: 400,
          }}
          title={url.destination_url}
        >
          {url.destination_url}
        </div>
        <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>
          Created: {new Date(url.created_at).toLocaleDateString()}
          {url.expires_at && ` · Expires: ${new Date(url.expires_at).toLocaleDateString()}`}
        </div>
      </div>
      <StatsBadge count={url.click_count} />
      <button
        onClick={handleDelete}
        disabled={deleting}
        style={{ color: 'red', background: 'none', border: '1px solid red', padding: '4px 10px', borderRadius: 4, cursor: 'pointer' }}
      >
        {deleting ? 'Deleting...' : 'Delete'}
      </button>
    </div>
  );
}
