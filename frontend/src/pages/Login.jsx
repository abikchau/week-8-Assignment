
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <Link to="/login" className="auth-brand">
          <span className="brand-dot">T</span>
          TaskFlow
        </Link>

        <div className="auth-showcase-content">
          <span className="auth-eyebrow">YOUR WORKSPACE, SIMPLIFIED</span>
          <h1>Make every day a productive one.</h1>
          <p>
            Organize your tasks, focus on what matters, and make progress
            one step at a time.
          </p>

          <div className="auth-benefit">
            <span>✓</span>
            Keep all your tasks organized
          </div>
          <div className="auth-benefit">
            <span>✓</span>
            Track your daily progress
          </div>
          <div className="auth-benefit">
            <span>✓</span>
            Stay focused on your goals
          </div>
        </div>

        <p className="auth-bottom-note">
          A little progress every day adds up.
        </p>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-card">
          <span className="auth-form-label">WELCOME BACK</span>
          <h2>Sign in to TaskFlow</h2>
          <p className="auth-form-description">
            Enter your details to access your workspace.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
