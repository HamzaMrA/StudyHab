// LoadingSpinner.jsx - Visual loading indicator.
const LoadingSpinner = ({ label = 'Loading' }) => {
  return <div className="spinner" role="status" aria-label={label} />;
};

export default LoadingSpinner;
