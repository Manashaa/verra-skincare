import { useEffect, useState } from 'react';

export default function App() {
  const [message, setMessage] = useState('Connecting to VERRA…');

  useEffect(() => {
    const controller = new AbortController();

    async function checkBackend() {
      try {
        const response = await fetch('/api/health', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }

        const data = await response.json();
        setMessage(data.message);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setMessage('Could not connect. Check that the Express server is running.');
        }
      }
    }

    checkBackend();
    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>VERRA Skincare</h1>
      <p role="status">{message}</p>
    </main>
  );
}