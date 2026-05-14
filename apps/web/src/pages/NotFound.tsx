import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: 24, textAlign: 'center' }}>
      <h1>404</h1>
      <p>This link does not exist or has expired.</p>
      <Link to="/dashboard">Go to Dashboard</Link>
    </div>
  );
}
