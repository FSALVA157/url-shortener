import { useEffect, useState } from 'react';
import LinkForm from '../components/LinkForm';
import LinkRow from '../components/LinkRow';
import * as api from '../services/api';

export default function Dashboard() {
  const [urls, setUrls] = useState<api.UrlResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const limit = 20;

  const fetchUrls = async (p = page) => {
    setLoading(true);
    try {
      const result = await api.getUrls(p, limit);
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

  const handleCreated = (newUrl: api.UrlResponse) => {
    setUrls(prev => [newUrl, ...prev]);
    setTotal(prev => prev + 1);
  };

  const handleDeleted = (id: string) => {
    setUrls(prev => prev.filter(u => u.id !== id));
    setTotal(prev => prev - 1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div style={{ maxWidth: 700, margin: '40px auto', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1>Dashboard</h1>
        <button
          onClick={() => { api.clearAuthData(); window.location.href = '/login'; }}
          style={{ background: 'none', border: '1px solid #ccc', padding: '6px 12px', cursor: 'pointer' }}
        >
          Log out
        </button>
      </div>
      <LinkForm onCreated={handleCreated} />
      <h2>Your Links ({total})</h2>
      {loading ? (
        <p>Loading...</p>
      ) : urls.length === 0 ? (
        <p>No links yet. Create one above.</p>
      ) : (
        <>
          {urls.map(url => (
            <LinkRow key={url.id} url={url} onDeleted={handleDeleted} />
          ))}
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
