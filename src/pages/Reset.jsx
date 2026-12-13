import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resetData } from '../api/api';

// Test support: open /reset before a test to restore the seed data and log out.
export default function Reset() {
  const navigate = useNavigate();
  useEffect(() => {
    resetData();
    navigate('/login?reset=1', { replace: true });
  }, [navigate]);
  return null;
}
