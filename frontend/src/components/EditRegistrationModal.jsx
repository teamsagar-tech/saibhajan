import toast from 'react-hot-toast';
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { X, Lock, KeyRound, Save } from 'lucide-react';

export default function EditRegistrationModal({ registration, token, onClose, onRefresh }) {
  const [requestSent, setRequestSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [applicantOtp, setApplicantOtp] = useState('');
  const [adminOtp, setAdminOtp] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: registration.fullName || '',
    marathiName: registration.marathiName || '',
    mobileNumber: registration.mobileNumber || '',
    bloodGroup: registration.bloodGroup || '',
    address: registration.address || '',
    profession: registration.profession || '',
    dateOfBirth: registration.dateOfBirth ? registration.dateOfBirth.split('T')[0] : '',
    guardianName: registration.guardianName || '',
    guardianMobileNumber: registration.guardianMobileNumber || ''
  });

  const handleRequestEdit = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/registrations/${registration.id}/request-edit`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRequestSent(true);
        toast.success('OTPs sent successfully to Applicant and Admin!');
      } else {
        toast.error(data.message || 'Failed to request edit.');
      }
    } catch (err) {
      toast.error('Error requesting edit access.');
    }
    setLoading(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/registrations/${registration.id}/edit`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          applicantOtp,
          adminOtp,
          updatedFields: formData
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Registration updated successfully!');
        onRefresh();
        onClose();
      } else {
        toast.error(data.message || 'Failed to verify OTPs or update record.');
      }
    } catch (err) {
      toast.error('Error saving record.');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <Card className="w-full max-w-3xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <CardHeader className="border-b border-slate-100 bg-slate-50 flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-xl">Edit Registration #{registration.formNumber || registration.id}</CardTitle>
            <p className="text-sm text-slate-500 font-normal mt-1">
              Secure Double-OTP verification required to modify this record.
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full text-slate-400 hover:text-slate-600">
            <X size={20} />
          </Button>
        </CardHeader>
        
        <CardContent className="p-6 overflow-y-auto">
          {!requestSent ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-16 w-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4">
                <Lock size={32} />
              </div>
              <h3 className="text-lg font-semibold text-slate-800">Edit Access Locked</h3>
              <p className="text-sm text-slate-500 mt-2 max-w-md">
                To edit <b>{registration.fullName}</b>'s registration, we must verify authorization from both the Applicant and the Admin.
              </p>
              <Button 
                onClick={handleRequestEdit} 
                disabled={loading}
                className="mt-6 bg-indigo-600 hover:bg-indigo-700 h-12 px-8 rounded-xl"
              >
                {loading ? 'Sending...' : 'Request Edit Access (Send OTPs)'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-6 mt-4">
              
              {/* OTP Verification Section */}
              <div className="bg-amber-50 border border-amber-100 p-5 rounded-2xl flex flex-col sm:flex-row gap-4 mb-8">
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-amber-800 uppercase flex items-center gap-1">
                    <KeyRound size={12} /> Applicant OTP
                  </label>
                  <Input 
                    placeholder="6-digit OTP" 
                    value={applicantOtp}
                    onChange={e => setApplicantOtp(e.target.value)}
                    required
                    className="bg-white border-amber-200 focus-visible:ring-amber-500"
                  />
                  <p className="text-[10px] text-amber-600">Sent to {registration.mobileNumber}</p>
                </div>
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-indigo-800 uppercase flex items-center gap-1">
                    <KeyRound size={12} /> Admin OTP
                  </label>
                  <Input 
                    placeholder="6-digit OTP" 
                    value={adminOtp}
                    onChange={e => setAdminOtp(e.target.value)}
                    required
                    className="bg-white border-indigo-200 focus-visible:ring-indigo-500"
                  />
                  <p className="text-[10px] text-indigo-600">Sent to your mobile</p>
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* Form Data Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Full Name</label>
                  <Input value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Marathi Name</label>
                  <Input value={formData.marathiName} onChange={e => setFormData({...formData, marathiName: e.target.value})} required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Mobile Number</label>
                  <Input value={formData.mobileNumber} onChange={e => setFormData({...formData, mobileNumber: e.target.value})} required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Blood Group</label>
                  <Input value={formData.bloodGroup} onChange={e => setFormData({...formData, bloodGroup: e.target.value})} />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-semibold text-slate-600">Address</label>
                  <Input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Date of Birth</label>
                  <Input type="date" value={formData.dateOfBirth} onChange={e => setFormData({...formData, dateOfBirth: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Profession</label>
                  <Input value={formData.profession} onChange={e => setFormData({...formData, profession: e.target.value})} />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button type="button" variant="ghost" onClick={onClose} className="mr-2">Cancel</Button>
                <Button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
                  <Save size={16} className="mr-2" /> {loading ? 'Saving...' : 'Verify & Save Changes'}
                </Button>
              </div>

            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
