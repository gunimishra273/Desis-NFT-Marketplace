import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, User, ShieldCheck } from "lucide-react";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', username: '', password: '' });

  const validatePassword = (pass: string) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(pass);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLogin && !validatePassword(formData.password)) {
      alert("Password must be 8+ chars, including Uppercase, Lowercase, Number, and Special Character.");
      return;
    }
    console.log("Form Submitted:", formData);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-bg p-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-border-gray bg-card-bg p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-blue/10 text-accent-blue">
            <ShieldCheck size={28} />
          </div>
          <h2 className="text-3xl font-bold">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <User className="absolute top-3 left-3 text-text-dim" size={18} />
              <input 
                type="text" placeholder="Username" className="w-full rounded-lg border border-border-gray bg-black/50 py-2.5 pl-10 pr-4 outline-none focus:border-accent-blue" required
                onChange={(e) => setFormData({...formData, username: e.target.value})}
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute top-3 left-3 text-text-dim" size={18} />
            <input 
              type="email" placeholder="Email" className="w-full rounded-lg border border-border-gray bg-black/50 py-2.5 pl-10 pr-4 outline-none focus:border-accent-blue" required
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div className="relative">
            <Lock className="absolute top-3 left-3 text-text-dim" size={18} />
            <input 
              type={showPassword ? "text" : "password"} placeholder="Password"
              className="w-full rounded-lg border border-border-gray bg-black/50 py-2.5 pl-10 pr-12 outline-none focus:border-accent-blue" required
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-3 right-3 text-text-dim">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button className="w-full rounded-lg bg-accent-blue py-3 font-bold transition-all hover:bg-blue-600">
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        <button onClick={() => setIsLogin(!isLogin)} className="mt-6 w-full text-center text-sm text-accent-blue hover:underline">
          {isLogin ? "New here? Create an account" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}