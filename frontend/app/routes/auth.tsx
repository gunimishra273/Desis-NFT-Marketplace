import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, User, ShieldCheck } from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { useNavigate } from "react-router";
import { registerUser, loginUser, getMe } from "../api/auth";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ email: '', username: '', password: '' });
  
  const navigate = useNavigate();

  const validatePassword = (pass: string) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(pass);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isLogin && !validatePassword(formData.password)) {
      toast.error("Password must be 8+ chars, with Uppercase, Lowercase, Number, and Special Char.");
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading(isLogin ? "Signing in..." : "Creating account...");

    try {
      if (isLogin) {
        await loginUser({ username: formData.username || formData.email, password: formData.password });
        // Fetch profile after login
        const meRes = await getMe();
        const user = meRes.data;

        const isProfileIncomplete =
          !user.display_name ||
          !user.description ||
          !user.website;

        if (isProfileIncomplete) {
          toast.success("Welcome back!", { id: toastId });

          setTimeout(() => {
            toast("Complete your profile");
            navigate("/profile"); // redirect
          }, 800);

        } else {
          toast.success("Welcome back!", { id: toastId });
          navigate("/");
        }
      } else {
        await registerUser(formData);
        toast.success("Account created! You can now login.", { id: toastId });
        setFormData({ email: '', username: '', password: '' }); // <-- Clear here
        setIsLogin(true); // Switch to login mode
      }
    } catch (error: any) {
      const message = error.response?.data?.message || "Something went wrong";
      toast.error(message, { id: toastId });
      setFormData({ ...formData, password: '' }); // <-- Clear just password on error
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark-bg p-4 text-white">
      <Toaster />
      <div className="w-full max-w-md rounded-2xl border border-border-gray bg-card-bg p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-blue/10 text-accent-blue">
            <ShieldCheck size={28} />
          </div>
          <h2 className="text-3xl font-bold">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute top-3 left-3 text-text-dim" size={18} />
            <input 
              type="text" 
              placeholder={"Username"} 
              className="w-full rounded-lg border border-border-gray bg-black/50 py-2.5 pl-10 pr-4 outline-none focus:border-accent-blue disabled:opacity-50" 
              required
              disabled={isSubmitting}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
            />
          </div>

          {!isLogin && (
            <div className="relative">
              <Mail className="absolute top-3 left-3 text-text-dim" size={18} />
              <input 
                type="email" placeholder="Email" 
                className="w-full rounded-lg border border-border-gray bg-black/50 py-2.5 pl-10 pr-4 outline-none focus:border-accent-blue disabled:opacity-50" 
                required
                disabled={isSubmitting}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          )}

          <div className="relative">
            <Lock className="absolute top-3 left-3 text-text-dim" size={18} />
            <input 
              type={showPassword ? "text" : "password"} placeholder="Password"
              className="w-full rounded-lg border border-border-gray bg-black/50 py-2.5 pl-10 pr-12 outline-none focus:border-accent-blue disabled:opacity-50" 
              required
              disabled={isSubmitting}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-3 right-3 text-text-dim">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-accent-blue py-3 font-bold transition-all hover:bg-blue-600 disabled:bg-blue-800 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Processing..." : isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        <button 
          onClick={() => setIsLogin(!isLogin)} 
          disabled={isSubmitting}
          className="mt-6 w-full text-center text-sm text-accent-blue hover:underline disabled:opacity-50"
        >
          {isLogin ? "New here? Create an account" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}