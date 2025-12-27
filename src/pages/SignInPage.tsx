import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Building2, Mail, Lock, Github, Facebook } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { supabase } from '@/lib/supabase';

const SignInPage = () => {
  const navigate = useNavigate();
  const { setUserRole } = useApp();
  const [selectedRole, setSelectedRole] = useState<'user' | 'admin' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(false);

  const handleAuth = async (isSignUpMode: boolean) => {
    if (!selectedRole || !email || !password) return;
    if (isSignUpMode && !name) return;
    setLoading(true);

    try {
      if (import.meta.env.VITE_SUPABASE_URL === "https://YOUR_PROJECT_ID.supabase.co") {
        // Mock fallback if env not set
        setUserRole(selectedRole);
        if (selectedRole === 'user') navigate('/consent');
        else navigate(selectedRole === 'admin' ? '/admin' : '/merchant');
        return;
      }

      const { data, error } = isSignUpMode
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

      if (error) throw error;

      if (data.user) {
        setUserRole(selectedRole);
        if (selectedRole === 'user') {
          navigate('/consent');
        } else {
          navigate(selectedRole === 'admin' ? '/admin' : '/merchant');
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error.message);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    {
      id: 'user' as const,
      icon: User,
      title: 'User (Shopper)',
    },
    {
      id: 'admin' as const,
      icon: Building2,
      title: 'Merchant / Admin',
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{
      background: 'linear-gradient(to right, #e2e2e2, #c9d6ff)'
    }}>
      <div className={`auth-container ${isActive ? 'active' : ''}`} id="container">
        {/* Sign Up Form */}
        <div className="form-container sign-up">
          <form onSubmit={(e) => { e.preventDefault(); handleAuth(true); }}>
            <h1 className="text-3xl font-bold mb-5">Create Account</h1>
            <div className="social-icons">
              <a href="#" className="icon"><i className="fa-brands fa-google-plus-g"></i></a>
              <a href="#" className="icon"><Facebook className="w-4 h-4" /></a>
              <a href="#" className="icon"><Github className="w-4 h-4" /></a>
              <a href="#" className="icon"><i className="fa-brands fa-linkedin-in"></i></a>
            </div>
            <span className="text-xs mb-4">or use your email for registration</span>

            {/* Role Selection for Sign Up */}
            <div className="flex gap-2 mb-3 w-full">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRole(role.id)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all ${selectedRole === role.id
                      ? 'bg-[#512da8] text-white'
                      : 'bg-[#eee] text-[#333]'
                    }`}
                >
                  <role.icon className="w-3 h-3 inline mr-1" />
                  {role.id === 'user' ? 'User' : 'Admin'}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-[#eee] border-none my-2 px-4 py-2.5 text-sm rounded-lg w-full outline-none"
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#eee] border-none my-2 px-4 py-2.5 text-sm rounded-lg w-full outline-none"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#eee] border-none my-2 px-4 py-2.5 text-sm rounded-lg w-full outline-none"
            />
            <button
              type="submit"
              disabled={loading || !selectedRole}
              className="bg-[#512da8] text-white text-xs py-2.5 px-11 border border-transparent rounded-lg font-semibold tracking-wide uppercase mt-2.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Sign Up'}
            </button>
          </form>
        </div>

        {/* Sign In Form */}
        <div className="form-container sign-in">
          <form onSubmit={(e) => { e.preventDefault(); handleAuth(false); }}>
            <h1 className="text-3xl font-bold mb-5">Sign In</h1>
            <div className="social-icons">
              <a href="#" className="icon"><i className="fa-brands fa-google-plus-g"></i></a>
              <a href="#" className="icon"><Facebook className="w-4 h-4" /></a>
              <a href="#" className="icon"><Github className="w-4 h-4" /></a>
              <a href="#" className="icon"><i className="fa-brands fa-linkedin-in"></i></a>
            </div>
            <span className="text-xs mb-4">or use your email password</span>

            {/* Role Selection for Sign In */}
            <div className="flex gap-2 mb-3 w-full">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRole(role.id)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all ${selectedRole === role.id
                      ? 'bg-[#512da8] text-white'
                      : 'bg-[#eee] text-[#333]'
                    }`}
                >
                  <role.icon className="w-3 h-3 inline mr-1" />
                  {role.id === 'user' ? 'User' : 'Admin'}
                </button>
              ))}
            </div>

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#eee] border-none my-2 px-4 py-2.5 text-sm rounded-lg w-full outline-none"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#eee] border-none my-2 px-4 py-2.5 text-sm rounded-lg w-full outline-none"
            />
            <a href="#" className="text-[#333] text-xs no-underline my-4">Forget Your Password?</a>
            <button
              type="submit"
              disabled={loading || !selectedRole}
              className="bg-[#512da8] text-white text-xs py-2.5 px-11 border border-transparent rounded-lg font-semibold tracking-wide uppercase mt-2.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Toggle Container */}
        <div className="toggle-container">
          <div className="toggle">
            <div className="toggle-panel toggle-left">
              <h1 className="text-3xl font-bold mb-3">Welcome Back!</h1>
              <p className="text-sm leading-5 tracking-wide my-5">Enter your personal details to use all of site features</p>
              <button
                className="bg-transparent border border-white text-white text-xs py-2.5 px-11 rounded-lg font-semibold tracking-wide uppercase mt-2.5 cursor-pointer"
                onClick={() => setIsActive(false)}
              >
                Sign In
              </button>
            </div>
            <div className="toggle-panel toggle-right">
              <h1 className="text-3xl font-bold mb-3">Hello, Friend!</h1>
              <p className="text-sm leading-5 tracking-wide my-5">Register with your personal details to use all of site features</p>
              <button
                className="bg-transparent border border-white text-white text-xs py-2.5 px-11 rounded-lg font-semibold tracking-wide uppercase mt-2.5 cursor-pointer"
                onClick={() => setIsActive(true)}
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .auth-container {
          background-color: #fff;
          border-radius: 30px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.35);
          position: relative;
          overflow: hidden;
          width: 768px;
          max-width: 100%;
          min-height: 480px;
        }

        .auth-container p {
          font-size: 14px;
          line-height: 20px;
          letter-spacing: 0.3px;
          margin: 20px 0;
        }

        .auth-container span {
          font-size: 12px;
        }

        .auth-container a {
          color: #333;
          font-size: 13px;
          text-decoration: none;
          margin: 15px 0 10px;
        }

        .auth-container form {
          background-color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 40px;
          height: 100%;
        }

        .form-container {
          position: absolute;
          top: 0;
          height: 100%;
          transition: all 0.6s ease-in-out;
        }

        .sign-in {
          left: 0;
          width: 50%;
          z-index: 2;
        }

        .auth-container.active .sign-in {
          transform: translateX(100%);
        }

        .sign-up {
          left: 0;
          width: 50%;
          opacity: 0;
          z-index: 1;
        }

        .auth-container.active .sign-up {
          transform: translateX(100%);
          opacity: 1;
          z-index: 5;
          animation: move 0.6s;
        }

        @keyframes move {
          0%, 49.99% {
            opacity: 0;
            z-index: 1;
          }
          50%, 100% {
            opacity: 1;
            z-index: 5;
          }
        }

        .social-icons {
          margin: 20px 0;
        }

        .social-icons a {
          border: 1px solid #ccc;
          border-radius: 20%;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          margin: 0 3px;
          width: 40px;
          height: 40px;
        }

        .toggle-container {
          position: absolute;
          top: 0;
          left: 50%;
          width: 50%;
          height: 100%;
          overflow: hidden;
          transition: all 0.6s ease-in-out;
          border-radius: 150px 0 0 100px;
          z-index: 1000;
        }

        .auth-container.active .toggle-container {
          transform: translateX(-100%);
          border-radius: 0 150px 100px 0;
        }

        .toggle {
          background-color: #512da8;
          height: 100%;
          background: linear-gradient(to right, #5c6bc0, #512da8);
          color: #fff;
          position: relative;
          left: -100%;
          height: 100%;
          width: 200%;
          transform: translateX(0);
          transition: all 0.6s ease-in-out;
        }

        .auth-container.active .toggle {
          transform: translateX(50%);
        }

        .toggle-panel {
          position: absolute;
          width: 50%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 30px;
          text-align: center;
          top: 0;
          transform: translateX(0);
          transition: all 0.6s ease-in-out;
        }

        .toggle-left {
          transform: translateX(-200%);
        }

        .auth-container.active .toggle-left {
          transform: translateX(0);
        }

        .toggle-right {
          right: 0;
          transform: translateX(0);
        }

        .auth-container.active .toggle-right {
          transform: translateX(200%);
        }
      `}</style>
    </div>
  );
};

export default SignInPage;
