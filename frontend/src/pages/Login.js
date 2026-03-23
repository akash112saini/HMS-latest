import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { seedAPI } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { Buildings, Eye, EyeSlash, Spinner } from '@phosphor-icons/react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      const response = await seedAPI.seed();
      toast.success(response.data.message);
      if (response.data.admin_credentials) {
        setEmail(response.data.admin_credentials.email);
        setPassword(response.data.admin_credentials.password);
      }
    } catch (error) {
      if (error.response?.data?.detail) {
        toast.info(error.response.data.detail);
      } else {
        toast.error('Failed to seed data');
      }
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="login-container" data-testid="login-page">
      {/* Background Image Side */}
      <div 
        className="login-image"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1759299615947-bc798076b479?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDB8MHwxfHNlYXJjaHwzfHxtb2Rlcm4lMjB1bml2ZXJzaXR5JTIwY2FtcHVzJTIwYnVpbGRpbmd8ZW58MHx8fHwxNzc0MjY5OTI2fDA&ixlib=rb-4.1.0&q=85)',
        }}
      >
        <div className="h-full w-full bg-gradient-to-br from-primary/80 to-primary/40 flex items-end p-12">
          <div className="text-white">
            <h2 className="font-heading text-4xl font-bold mb-4">Hostel Management System</h2>
            <p className="text-lg opacity-90 max-w-md">
              Streamline your hostel operations with our comprehensive management solution
            </p>
          </div>
        </div>
      </div>

      {/* Login Form Side */}
      <div className="login-form-container">
        <div className="login-form">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Buildings className="w-7 h-7 text-primary-foreground" weight="bold" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold tracking-tight">HMS</h1>
              <p className="text-sm text-muted-foreground">Hostel Management System</p>
            </div>
          </div>

          <Card className="border-0 shadow-none">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="font-heading text-2xl">Welcome back</CardTitle>
              <CardDescription>Sign in to your account to continue</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@hms.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="email-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      data-testid="password-input"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full rounded-full h-11"
                  disabled={loading}
                  data-testid="login-btn"
                >
                  {loading ? (
                    <Spinner className="animate-spin mr-2" size={18} />
                  ) : null}
                  Sign In
                </Button>
              </form>

              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground text-center mb-4">
                  First time? Click below to setup demo data
                </p>
                <Button 
                  variant="outline" 
                  className="w-full rounded-full"
                  onClick={handleSeedData}
                  disabled={seeding}
                  data-testid="seed-btn"
                >
                  {seeding ? (
                    <Spinner className="animate-spin mr-2" size={18} />
                  ) : null}
                  Initialize Demo Data
                </Button>
              </div>

              <div className="mt-6 p-4 bg-muted rounded-lg">
                <p className="label-overline mb-2">Demo Credentials</p>
                <p className="text-sm"><strong>Admin:</strong> admin@hms.com / admin123</p>
                <p className="text-sm"><strong>Student:</strong> rahul@student.com / student123</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
