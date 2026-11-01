import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  useEffect(() => {
    document.title = "Admin Login - Shri Sai Bhajan";
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminRole', data.admin.role);
        if (data.admin.name) localStorage.setItem('adminName', data.admin.name);
        if (data.admin.role === 'Cashier') {
          navigate('/admin/dashboard/cash-registration');
        } else if (data.admin.role === 'AttendanceTaker') {
          navigate('/admin/dashboard/attendance');
        } else {
          navigate('/admin/dashboard');
        }
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Server Error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-sm shadow-xl border-slate-200">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-3">
            <div className="bg-white p-2.5 rounded-2xl shadow-sm border border-slate-100">
              <img src="/shri_saibhajan_logo.png" alt="Shri Saibhajan Logo" className="h-16 w-auto object-contain" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold text-slate-900">Admin Login</CardTitle>
          <p className="text-xs text-slate-500 mt-1">श्री साईभजन सांस्कृतिक मंडळ</p>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {error && <p className="text-sm text-red-500 text-center">{error}</p>}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full">Login</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
