
import { useState } from 'react';
import { verifyBackendAuthentication } from '../lib/api';

export default function BackendAuthTest() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const testConnection = async () => {
    setLoading(true);
    setResult('');
    setError('');

    try {
      const data = await verifyBackendAuthentication();

      setResult(
        `Success! Authenticated user: ${data.user.email}`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Connection failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ margin: '20px 0' }}>
      <button
        onClick={testConnection}
        disabled={loading}
        style={{
          padding: '12px 20px',
          borderRadius: '8px',
          border: 'none',
          background: '#242421',
          color: '#EDE9DC',
          cursor: 'pointer',
        }}
      >
        {loading ? 'Testing...' : 'Test Backend Authentication'}
      </button>

      {result && (
        <p style={{ color: 'green', marginTop: '12px' }}>
          {result}
        </p>
      )}

      {error && (
        <p style={{ color: 'red', marginTop: '12px' }}>
          {error}
        </p>
      )}
    </div>
  );
}
