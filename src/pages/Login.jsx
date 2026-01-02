import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const { signUp, signIn } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { error } = isSignUp ? await signUp(email, password) : await signIn(email, password)
    setMessage(error ? error.message : isSignUp ? 'Check your email!' : '')
  }

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>{isSignUp ? 'Sign Up' : 'Sign In'}</h2>
        {message && <div className={`alert ${message.includes('error') ? 'alert-error' : 'alert-success'}`}>{message}</div>}
        <div className="form-group">
          <label>Email</label>
          <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary" style={{width: '100%', marginBottom: '1rem'}}>
          {isSignUp ? 'Sign Up' : 'Sign In'}
        </button>
        <p style={{textAlign: 'center'}}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" onClick={() => setIsSignUp(!isSignUp)} style={{background: 'none', border: 'none', color: '#007bff', cursor: 'pointer'}}>
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </form>
    </div>
  )
}

export default Login