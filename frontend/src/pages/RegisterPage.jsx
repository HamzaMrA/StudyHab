// RegisterPage.jsx - Registration form with validation.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Name is required.';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = 'Enter a valid email.';
    }

    if (!form.password.trim()) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await api.post('/auth/register', form);
      await login(form.email, form.password);
      setToast({ type: 'success', message: 'Account created!' });
      navigate('/studyzone');
    } catch (error) {
      setToast({
        type: 'error',
        message: error.response?.data?.message || 'Registration failed.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page">
      <div className="card" style={{ maxWidth: 420, margin: '0 auto' }}>
        <h2 className="section-title">Create your account</h2>
        <form onSubmit={handleSubmit}>
          <label className="form-field">
            Name
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            {errors.name ? <small>{errors.name}</small> : null}
          </label>
          <label className="form-field">
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
            {errors.email ? <small>{errors.email}</small> : null}
          </label>
          <label className="form-field">
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
            {errors.password ? <small>{errors.password}</small> : null}
          </label>
          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create account'}
            </button>
            {loading ? <LoadingSpinner label="Creating account" /> : null}
          </div>
        </form>
      </div>
      {toast ? (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      ) : null}
    </section>
  );
};

export default RegisterPage;
