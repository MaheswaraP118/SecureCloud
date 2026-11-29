
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './Signup.css';

export default function Signup() {
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }

    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!strongPassword.test(password)) {
      setError(
        'Password must contain at least 8 characters, uppercase, lowercase, a number and a symbol.'
      );
      return;
    }

    setLoading(true);

    try {
      const { error: signupError } = await signUp(
        email.trim(),
        password,
        fullName.trim()
      );

      if (signupError) {
        setError(signupError.message);
        return;
      }

      setSuccess(
        'Your account has been created! Please check your email and confirm your address before signing in.'
      );

      setFullName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signup-page">
      <section className="signup-card">
        <Link to="/" className="signup-brand">
          <span className="signup-brand-icon">S</span>
          <span>
            Secure<span className="signup-brand-accent">Cloud</span>
          </span>
        </Link>

        <div className="signup-heading">
          <span className="signup-eyebrow">YOUR PRIVATE CLOUD SPACE</span>
          <h1>Create your account.</h1>
          <p>
            Start managing your files with privacy, ownership and control.
          </p>
        </div>

        <form onSubmit={handleSignup} className="signup-form">
          <div className="signup-field">
            <label htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="signup-field">
            <label htmlFor="signupEmail">Email address</label>
            <input
              id="signupEmail"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="signup-field">
            <label htmlFor="signupPassword">Password</label>
            <div className="signup-password-wrap">
              <input
                id="signupPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="signup-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <small>
              At least 8 characters with uppercase, lowercase, number and symbol.
            </small>
          </div>

          <div className="signup-field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <div className="signup-password-wrap">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="signup-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <div className="signup-message signup-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="signup-message signup-success" role="status">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="signup-submit"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create SecureCloud account'}
          </button>
        </form>

        <div className="signup-login-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>

        <div className="signup-security-note">
          <span>◇</span>
          Your files remain private and access is permission-based.
        </div>
      </section>
    </main>
  );
}
