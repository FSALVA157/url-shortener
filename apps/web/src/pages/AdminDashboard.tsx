import { useEffect, useState } from 'react';
import * as api from '../services/api';

export default function AdminDashboard() {
  const [urls, setUrls] = useState<api.AdminUrlResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const limit = 50;

  const fetchUrls = async (p = page) => {
    setLoading(true);
    try {
      const result = await api.getAdminUrls(p, limit);
      setUrls(result.data);
      setTotal(result.total);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls(1);
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this URL?')) return;
    try {
      await api.adminDeleteUrl(id);
      setUrls(prev => prev.filter(u => u.id !== id));
      setTotal(prev => prev - 1);
    } catch (err: any) {
      alert(err?.message || 'Failed to delete');
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1>Admin Dashboard</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <a href="/dashboard">My Dashboard</a>
          <button
            onClick={() => { api.clearAuthData(); window.location.href = '/login'; }}
            style={{ background: 'none', border: '1px solid #ccc', padding: '6px 12px', cursor: 'pointer' }}
          >
            Log out
          </button>
        </div>
      </div>
      <h2>All Links ({total})</h2>
      {loading ? (
        <p>Loading...</p>
      ) : urls.length === 0 ? (
        <p>No links in the system.</p>
      ) : (
        <>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd' }}>
                <th style={{ textAlign: 'left', padding: '8px 4px' }}>Code</th>
                <th style={{ textAlign: 'left', padding: '8px 4px' }}>Destination</th>
                <th style={{ textAlign: 'left', padding: '8px 4px' }}>Owner</th>
                <th style={{ textAlign: 'right', padding: '8px 4px' }}>Clicks</th>
                <th style={{ textAlign: 'left', padding: '8px 4px' }}>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {urls.map(url => (
                <tr key={url.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px 4px' }}>
                    <a href={url.short_url} target="_blank" rel="noopener noreferrer">
                      {url.short_code}
                    </a>
                  </td>
                  <td
                    style={{
                      padding: '8px 4px',
                      maxWidth: 300,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={url.destination_url}
                  >
                    {url.destination_url}
                  </td>
                  <td style={{ padding: '8px 4px' }}>{url.owner_email}</td>
                  <td style={{ padding: '8px 4px', textAlign: 'right' }}>{url.click_count}</td>
                  <td style={{ padding: '8px 4px' }}>{new Date(url.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '8px 4px' }}>
                    <button
                      onClick={() => handleDelete(url.id)}
                      style={{ color: 'red', background: 'none', border: '1px solid red', padding: '2px 8px', borderRadius: 4, cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {totalPages > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button disabled={page <= 1} onClick={() => { setPage(p => p - 1); fetchUrls(page - 1); }}>
                Previous
              </button>
              <span>Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => { setPage(p => p + 1); fetchUrls(page + 1); }}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
