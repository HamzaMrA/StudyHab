// HomePage.jsx - Landing page content.
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <section className="page home-page">
      <div className="hero hero-wide">
        <div className="card hero-card fade-in-up">
          <p className="tag-chip">StudyHub</p>
          <h1 className="hero-title">Study calmer, plan smarter.</h1>
          <p className="hero-subtitle">
            Build a focused study flow with notes, reminders, and semester grades aligned in
            one workspace.
          </p>
          <div className="form-actions">
            {user ? (
              <Link to="/studyzone" className="primary-button">
                Go to StudyZone
              </Link>
            ) : (
              <>
                <Link to="/register" className="primary-button">
                  Get started
                </Link>
                <Link to="/login" className="secondary-button">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-stack">
          <div className="card glass-card fade-in-up delay-1">
            <h2 className="section-title">Capture notes</h2>
            <p className="hero-subtitle">A clean, wide canvas inspired by focused writing apps.</p>
          </div>
          <div className="card glass-card fade-in-up delay-2">
            <h2 className="section-title">Plan your week</h2>
            <p className="hero-subtitle">
              Monthly calendar with reminders and quick day details.
            </p>
          </div>
          <div className="card glass-card fade-in-up delay-3">
            <h2 className="section-title">Track semesters</h2>
            <p className="hero-subtitle">Grades, weights, and expectations in one table.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomePage;
