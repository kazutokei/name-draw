import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { showSuccess, showError } from '../services/alertService';

function AuthScreen() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    if (isRegistering) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        showError("Registration Failed", error.message);
      } else {
        showSuccess("Account Created!", "You can now log in with your credentials.");
      }
      setLoading(false);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        showError("Login Failed", "Incorrect email or password. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="hero-title">{isRegistering ? "Create host account" : "Host sign in"}</h1>
        <p className="hero-subtitle">Sign in to manage party rooms</p>
        
        <form onSubmit={handleAuth}>
          <div className="input-group">
            <label>Email address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button className="btn-primary" disabled={loading}>
            {loading ? "Signing in" : (isRegistering ? "Sign up" : "Log in")}
          </button>
        </form>
        
        <p className="auth-toggle" onClick={() => setIsRegistering(!isRegistering)}>
          {isRegistering ? "Already have an account? Log in" : "Need an account? Sign up"}
        </p>
      </div>
    </div>
  );
}

export default AuthScreen;