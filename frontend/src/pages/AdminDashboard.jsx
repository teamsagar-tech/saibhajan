import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  LayoutDashboard,
  Users,
  Lock,
  Ticket,
  Settings as SettingsIcon,
  LogOut,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Plus,
  Trash2,
  Edit,
  ClipboardList,
  Badge,
  Download
} from 'lucide-react';
import EditRegistrationModal from '../components/EditRegistrationModal';
import RegistrationPage from './RegistrationPage';
import FormBuilder from '../components/FormBuilder';
import { DataTable } from '../components/ui/DataTable';
import Papa from 'papaparse';

export default function AdminDashboard() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const activeTab = tab || 'overview';

  useEffect(() => {
    const tabNames = {
      overview: 'Overview',
      registrations: 'Registrations',
      transactions: 'Transactions',
      'id-cards': 'ID Cards',
      prebookings: 'Pre-Bookings',
      coupons: 'Coupons',
      form: 'Form Builder',
      settings: 'Settings'
    };
    const currentTabName = tabNames[activeTab] || 'Dashboard';
    document.title = `${currentTabName} - Admin Panel`;
  }, [activeTab]);
  
  const [registrations, setRegistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [prebookings, setPrebookings] = useState([]);
  const [settings, setSettings] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  
  // Year Filter
  const [selectedYear, setSelectedYear] = useState(null);
  const [availableYears, setAvailableYears] = useState([]);

  // Batch Print State
  const [selectedRegistrations, setSelectedRegistrations] = useState([]);
  const [printingIDs, setPrintingIDs] = useState(false);

  // Form states
  const [newCoupon, setNewCoupon] = useState({ code: '', discountAmount: '', maxUses: 1 });
  const [newPrebooking, setNewPrebooking] = useState({ mobileNumber: '', formNumber: '' });
  const [newSetting, setNewSetting] = useState({ key: '', value: '' });
  const [razorpayKeys, setRazorpayKeys] = useState({ keyId: '', keySecret: '' });
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState('');
  const [registrationStatus, setRegistrationStatus] = useState('OPEN');
  
  // WABA Config
  const [wabaConfig, setWabaConfig] = useState({
    apiUrl: '',
    token: '',
    phoneId: '',
    templateOtp: '',
    templateRegistration: '',
    templatePayment: '',
    templatePaymentLink: ''
  });

  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  // Edit Modal State
  const [editingRegistration, setEditingRegistration] = useState(null);

  const token = localStorage.getItem('adminToken');
  const adminRole = localStorage.getItem('adminRole');

  useEffect(() => {
    fetchAvailableYears();
  }, []);

  useEffect(() => {
    if (selectedYear !== null) {
      fetchAllData(selectedYear);
    }
  }, [selectedYear]);

  const fetchAvailableYears = async () => {
    try {
      const res = await fetch('/api/admin/available-years', { headers: { 'Authorization': `Bearer ${token}` }});
      const data = await res.json();
      if (data.success) {
        setAvailableYears(data.data);
        if (!selectedYear) {
          setSelectedYear(data.defaultYear);
        }
      }
    } catch (err) {
      console.error('Failed to fetch years');
    }
  };

  const handleCollectCash = async (id) => {
    if (!window.confirm("Are you sure you want to mark this registration as Paid via Cash? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/admin/registrations/${id}/pay-cash`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'Marked as Paid via Cash');
        fetchRegistrations(selectedYear);
        fetchStats(selectedYear);
      } else {
        toast.error(data.message || 'Error processing cash payment');
      }
    } catch (err) {
      toast.error('Error processing cash payment');
    }
  };

  const fetchAllData = async (year) => {
    setLoading(true);
    await Promise.all([
      fetchRegistrations(year),
      fetchStats(year),
      fetchCoupons(year),
      fetchPrebookings(year),
      fetchSettings(),
      fetchPayments(year)
    ]);
    setLoading(false);
  };

  const fetchPayments = async (year) => {
    const res = await fetch(`/api/admin/payments?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` }});
    const data = await res.json();
    if (data.success) setPayments(data.data);
  };

  const fetchRegistrations = async (year) => {
    const res = await fetch(`/api/admin/registrations?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` }});
    const data = await res.json();
    if (data.success) setRegistrations(data.data);
  };

  const fetchStats = async (year) => {
    const res = await fetch(`/api/admin/stats?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` }});
    const data = await res.json();
    if (data.success) setStats(data.stats);
  };

  const fetchCoupons = async (year) => {
    const res = await fetch(`/api/admin/coupons?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` }});
    const data = await res.json();
    if (data.success) setCoupons(data.data);
  };

  const fetchPrebookings = async (year) => {
    const res = await fetch(`/api/admin/prebookings?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` }});
    const data = await res.json();
    if (data.success) setPrebookings(data.data);
  };

  const fetchSettings = async () => {
    const res = await fetch('/api/admin/settings', { headers: { 'Authorization': `Bearer ${token}` }});
    const data = await res.json();
    if (data.success) {
      setSettings(data.data);
      const keyId = data.data.find(s => s.key === 'RAZORPAY_KEY_ID')?.value || '';
      const keySecret = data.data.find(s => s.key === 'RAZORPAY_KEY_SECRET')?.value || '';
      setRazorpayKeys({ keyId, keySecret });

      const gsUrl = data.data.find(s => s.key === 'GOOGLE_SHEETS_WEBHOOK_URL')?.value || '';
      setGoogleSheetsUrl(gsUrl);

      const rStatus = data.data.find(s => s.key === 'REGISTRATION_STATUS')?.value || 'OPEN';
      setRegistrationStatus(rStatus);

      setWabaConfig({
        apiUrl: data.data.find(s => s.key === 'WABA_API_URL')?.value || '',
        token: data.data.find(s => s.key === 'WABA_ACCESS_TOKEN')?.value || '',
        phoneId: data.data.find(s => s.key === 'WABA_PHONE_NUMBER_ID')?.value || '',
        templateOtp: data.data.find(s => s.key === 'WABA_TEMPLATE_OTP')?.value || '',
        templateRegistration: data.data.find(s => s.key === 'WABA_TEMPLATE_REGISTRATION')?.value || '',
        templatePayment: data.data.find(s => s.key === 'WABA_TEMPLATE_PAYMENT')?.value || '',
        templatePaymentLink: data.data.find(s => s.key === 'WABA_TEMPLATE_PAYMENT_LINK')?.value || ''
      });
    }
  };

  // Handlers
  const updateStatus = async (id, status) => {
    await fetch(`/api/admin/registrations/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    fetchRegistrations();
  };

  const handleNewVolunteer = () => {
    navigate('/admin/dashboard/volunteer-registration');
  };

  const handleExportCSV = () => {
    if (registrations.length === 0) return toast.error('No registrations to export.');
    
    const exportData = registrations.map(r => ({
      'Form Number': r.formNumber,
      'Full Name (English)': r.fullName,
      'Full Name (Marathi)': r.marathiName || '',
      'Mobile Number': r.mobileNumber,
      'Address': r.address,
      'Age/DOB': r.dateOfBirth,
      'Blood Group': r.bloodGroup,
      'Guardian Name': r.guardianName,
      'Guardian Contact': r.guardianMobileNumber,
      'Emergency Contact': r.emergencyContact || r.guardianMobileNumber,
      'Status': r.status,
      'Payment Status': r.paymentStatus,
      'Date Registered': new Date(r.createdAt).toLocaleString()
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Registrations_${selectedYear || new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV Exported successfully!');
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newCoupon)
    });
    setNewCoupon({ code: '', discountAmount: '', maxUses: 1 });
    fetchCoupons();
  };

  const handleDeleteCoupon = async (id) => {
    await fetch(`/api/admin/coupons/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchCoupons();
  };

  const handleAddPrebooking = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/prebookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newPrebooking)
    });
    setNewPrebooking({ mobileNumber: '', formNumber: '' });
    fetchPrebookings();
  };

  const handleDeletePrebooking = async (id) => {
    await fetch(`/api/admin/prebookings/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchPrebookings();
  };

  const handleDownloadCsv = () => {
    if (prebookings.length === 0) return toast.error('No pre-bookings to download.');
    const csv = Papa.unparse(prebookings.map(pb => ({
      MobileNumber: pb.mobileNumber,
      FormNumber: pb.formNumber,
      Year: pb.year,
      IsClaimed: pb.isClaimed ? 'Yes' : 'No'
    })));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `prebookings_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUploadCsv = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const records = results.data.map(row => ({
          mobileNumber: row.MobileNumber || row.mobileNumber || row['Mobile Number'],
          formNumber: row.FormNumber || row.formNumber || row['Form Number']
        })).filter(r => r.mobileNumber && r.formNumber);

        if (records.length === 0) {
          return toast.error('No valid records found. Ensure CSV has Mobile Number and Form Number columns.');
        }

        try {
          const res = await fetch('/api/admin/prebookings/bulk', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ records })
          });
          const data = await res.json();
          if (data.success) {
            toast.success(`Successfully imported ${records.length} pre-bookings!`);
            fetchPrebookings();
          } else {
            toast.error(data.message || 'Failed to import CSV');
          }
        } catch (err) {
          console.error(err);
          toast.error('Error importing CSV');
        }
      },
      error: (error) => {
        toast.error('Error parsing CSV: ' + error.message);
      }
    });
    
    // Reset input
    e.target.value = null;
  };

  const handleUpdateSetting = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newSetting)
    });
    setNewSetting({ key: '', value: '' });
    fetchSettings();
  };

  const handleUpdateRazorpayKeys = async (e) => {
    e.preventDefault();
    
    // Helper to update individual settings
    const update = async (key, value) => {
      await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ key, value })
      });
    };

    await update('RAZORPAY_KEY_ID', razorpayKeys.keyId);
    await update('RAZORPAY_KEY_SECRET', razorpayKeys.keySecret);
    toast.success('Razorpay keys saved successfully!');
    fetchSettings();
  };

  const handleUpdateRegistrationStatus = async (status) => {
    setRegistrationStatus(status);
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ key: 'REGISTRATION_STATUS', value: status })
    });
    fetchSettings();
    toast.success(`Registration status has been successfully updated to: ${status}`);
  };

  const handleUpdateGoogleSheetsUrl = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ key: 'GOOGLE_SHEETS_WEBHOOK_URL', value: googleSheetsUrl })
    });
    toast.success('Google Sheets Webhook URL saved successfully!');
    fetchSettings();
  };

  const handleUpdateWabaConfig = async (e) => {
    e.preventDefault();
    const update = async (k, v) => fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ key: k, value: v })
    });

    await update('WABA_API_URL', wabaConfig.apiUrl);
    await update('WABA_ACCESS_TOKEN', wabaConfig.token);
    await update('WABA_PHONE_NUMBER_ID', wabaConfig.phoneId);
    await update('WABA_TEMPLATE_OTP', wabaConfig.templateOtp);
    await update('WABA_TEMPLATE_REGISTRATION', wabaConfig.templateRegistration);
    await update('WABA_TEMPLATE_PAYMENT', wabaConfig.templatePayment);
    await update('WABA_TEMPLATE_PAYMENT_LINK', wabaConfig.templatePaymentLink);

    toast.success('WhatsApp Configuration saved successfully!');
    fetchSettings();
  };

  const handleUploadBg = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', uploadFile);
    
    try {
      const res = await fetch('/api/admin/upload-background', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Background updated successfully!');
        fetchSettings();
      } else {
        toast.error('Upload failed: ' + data.message);
      }
    } catch(err) {
      toast.error('Error uploading file');
    }
    setUploading(false);
    setUploadFile(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin/login';
  };

  const handlePrintSelected = async () => {
    if (selectedRegistrations.length === 0) return toast.error('Select at least one registration to print.');
    setPrintingIDs(true);
    try {
      const res = await fetch('/api/admin/print-ids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ registrationIds: selectedRegistrations })
      });
      const data = await res.json();
      if (data.success) {
        window.open(`${data.url}`, '_blank');
      } else {
        toast.error('Failed to generate IDs: ' + data.message);
      }
    } catch (err) {
      toast.error('Error generating IDs');
    }
    setPrintingIDs(false);
  };

  const approvedRegistrations = registrations.filter(r => r.status === 'Approved');

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRegistrations(approvedRegistrations.map(r => r.id));
    } else {
      setSelectedRegistrations([]);
    }
  };

  const handleSelectOne = (id) => {
    if (selectedRegistrations.includes(id)) {
      setSelectedRegistrations(selectedRegistrations.filter(rId => rId !== id));
    } else {
      setSelectedRegistrations([...selectedRegistrations, id]);
    }
  };

  const registrationsColumns = [
    {
      key: 'formNumber',
      title: 'Form ID',
      searchable: true,
      render: (row) => <span className="font-semibold text-slate-700">#{row.formNumber || 'N/A'}</span>
    },
    {
      key: 'fullName',
      title: 'Applicant',
      searchable: true,
      render: (row) => (
        <div>
          <div className="font-medium text-slate-900">{row.fullName}</div>
          <div className="text-slate-500 text-xs mt-0.5">{row.mobileNumber}</div>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      searchable: true,
      render: (row) => (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
          row.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
          row.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-700 border-amber-200'
        }`}>
          {row.status === 'Approved' && <CheckCircle2 className="w-3 h-3 mr-1" />}
          {row.status === 'Rejected' && <XCircle className="w-3 h-3 mr-1" />}
          {row.status}
        </span>
      )
    },
    {
      key: 'paymentStatus',
      title: 'Payment',
      searchable: true,
      render: (row) => (
        <span className={`text-xs font-medium ${row.paymentStatus === 'Completed' ? 'text-emerald-600' : 'text-slate-500'}`}>
          {row.paymentStatus}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Actions',
      sortable: false,
      render: (row) => (
        <div className="text-right space-x-2 whitespace-nowrap">
          <Button 
            size="sm" 
            variant="outline" 
            className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300 h-8 rounded-lg" 
            onClick={() => setEditingRegistration(row)}
          >
            <Edit size={14} className="mr-1" /> Edit
          </Button>
          {row.status !== 'Approved' && row.fullName !== 'Volunteer Reserved' && (
            <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 h-8 rounded-lg" onClick={() => updateStatus(row.id, 'Approved')}>Approve</Button>
          )}
          {row.status !== 'Rejected' && (
            <Button size="sm" variant="outline" className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300 h-8 rounded-lg" onClick={() => updateStatus(row.id, 'Rejected')}>Reject</Button>
          )}
          {row.status !== 'Rejected' && row.paymentStatus !== 'Completed' && row.fullName !== 'Volunteer Reserved' && (
            <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white h-8 rounded-lg ml-2" onClick={() => handleCollectCash(row.id)}>
              Collect Cash
            </Button>
          )}
          {row.otherUrl && (
             <a href={`${row.otherUrl}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center h-8 px-3 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors text-xs font-medium ml-2 border border-indigo-100">
               <ExternalLink size={14} className="mr-1.5" /> ID Card
             </a>
          )}
        </div>
      )
    }
  ];

  const idCardsColumns = [
    {
      key: 'select',
      title: <input type="checkbox" checked={selectedRegistrations.length > 0 && selectedRegistrations.length === approvedRegistrations.length} onChange={handleSelectAll} className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer" />,
      sortable: false,
      render: (row) => (
        <input 
          type="checkbox" 
          checked={selectedRegistrations.includes(row.id)} 
          onChange={() => handleSelectOne(row.id)}
          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer"
        />
      )
    },
    {
      key: 'formNumber',
      title: 'Form ID',
      searchable: true,
      render: (row) => <span className="font-semibold text-slate-700">#{row.formNumber || 'N/A'}</span>
    },
    {
      key: 'fullName',
      title: 'Applicant',
      searchable: true,
      render: (row) => (
        <div>
          <div className="font-medium text-slate-900">{row.fullName}</div>
          <div className="text-slate-500 text-xs mt-0.5">{row.mobileNumber}</div>
        </div>
      )
    },
    {
      key: 'bloodGroup',
      title: 'Blood Group',
      render: (row) => <span className="font-medium text-rose-600">{row.bloodGroup}</span>
    }
  ];

  const prebookingsColumns = [
    { key: 'mobileNumber', title: 'Mobile Number', searchable: true },
    { 
      key: 'formNumber', 
      title: 'Locked Form No',
      render: (row) => <span className="font-bold text-indigo-600">#{row.formNumber}</span>
    },
    { key: 'year', title: 'Year' },
    { 
      key: 'isClaimed', 
      title: 'Status',
      render: (row) => (
        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${row.isClaimed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
          {row.isClaimed ? 'Claimed' : 'Pending'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Action',
      sortable: false,
      render: (row) => (
        <div className="text-right">
          <Button size="icon" variant="ghost" className="text-rose-500 hover:text-rose-700 hover:bg-rose-50" onClick={() => handleDeletePrebooking(row.id)}>
            <Trash2 size={18} />
          </Button>
        </div>
      )
    }
  ];

  const transactionsColumns = [
    {
      key: 'txnId',
      title: 'Txn ID',
      searchable: true,
      render: (row) => <span className="font-mono text-xs text-slate-700">{row.razorpayPaymentId || row.razorpayOrderId || 'Pending'}</span>
    },
    {
      key: 'registrationId',
      title: 'Reg ID',
      searchable: true,
      render: (row) => <span className="text-indigo-600 font-semibold">#{row.registrationId}</span>
    },
    {
      key: 'amount',
      title: 'Amount',
      render: (row) => <span className="font-bold">₹{row.amount}</span>
    },
    {
      key: 'status',
      title: 'Status',
      searchable: true,
      render: (row) => (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
          row.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
          row.status === 'failed' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
        }`}>
          {row.status.toUpperCase()}
        </span>
      )
    },
    {
      key: 'createdAt',
      title: 'Date',
      render: (row) => <span className="text-slate-500 text-xs">{new Date(row.createdAt).toLocaleString()}</span>
    }
  ];

  const couponsColumns = [
    {
      key: 'code',
      title: 'Coupon Code',
      searchable: true,
      render: (row) => <span className="font-black text-slate-800 tracking-wider">{row.code}</span>
    },
    {
      key: 'discountAmount',
      title: 'Discount',
      render: (row) => <span className="font-bold text-emerald-600">₹{row.discountAmount}</span>
    },
    {
      key: 'uses',
      title: 'Usage',
      render: (row) => <span className="text-slate-500 font-medium">{row.currentUses} / {row.maxUses}</span>
    },
    {
      key: 'isActive',
      title: 'Status',
      searchable: true,
      render: (row) => (
        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${row.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
          {row.isActive ? 'Active' : 'Disabled'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Actions',
      sortable: false,
      render: (row) => (
        <Button size="icon" variant="ghost" className="text-rose-500 hover:text-rose-700 hover:bg-rose-50" onClick={() => handleDeleteCoupon(row.id)}>
          <Trash2 size={18} />
        </Button>
      )
    }
  ];

  let navigation = [
    { name: 'Overview', id: 'overview', icon: LayoutDashboard },
    { name: 'Registrations', id: 'registrations', icon: Users },
    { name: 'Transactions', id: 'transactions', icon: Ticket }, 
    { name: 'ID Cards', id: 'idcards', icon: Badge },
    { name: 'Pre-Bookings', id: 'prebookings', icon: Lock },
    { name: 'Coupons', id: 'coupons', icon: Ticket },
    { name: 'Form Builder', id: 'formBuilder', icon: ClipboardList },
    { name: 'Settings', id: 'settings', icon: SettingsIcon },
  ];

  if (adminRole === 'Cashier') {
    navigation = [
      { name: 'Registrations', id: 'registrations', icon: Users },
      { name: 'Transactions', id: 'transactions', icon: Ticket },
      { name: 'New Cash Reg.', id: 'cash-registration', icon: ClipboardList }
    ];
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-1">
              <LayoutDashboard size={24} className="text-white" />
            </span>
            SaiAdmin
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(`/admin/dashboard/${item.id}`)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20' 
                    : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={20} className={isActive ? "text-indigo-200" : "text-slate-400"} />
                <span className="font-medium">{item.name}</span>
              </button>
            );
          })}
        </nav>
        
        <div className="p-4 mt-auto">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
                {navigation.find(n => n.id === activeTab)?.name}
              </h2>
              <p className="text-slate-500 mt-1">Manage and oversee the platform operations.</p>
            </div>
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
              <span className="text-sm font-semibold text-slate-600">Event Year:</span>
              <select 
                value={selectedYear || ''}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                className="bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-indigo-700 px-3 h-9 focus:ring-indigo-500 focus:border-indigo-500 outline-none cursor-pointer"
              >
                {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </header>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <Card className="border-none shadow-lg shadow-slate-200/50 hover:shadow-xl transition-shadow bg-white/60 backdrop-blur-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Regs</p>
                        <p className="text-4xl font-extrabold text-slate-800 mt-2">{stats.totalRegistrations || 0}</p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <Users className="text-blue-600" size={24} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-lg shadow-slate-200/50 hover:shadow-xl transition-shadow bg-white/60 backdrop-blur-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Approved</p>
                        <p className="text-4xl font-extrabold text-emerald-600 mt-2">{stats.approvedRegistrations || 0}</p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
                        <CheckCircle2 className="text-emerald-600" size={24} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-lg shadow-slate-200/50 hover:shadow-xl transition-shadow bg-white/60 backdrop-blur-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending</p>
                        <p className="text-4xl font-extrabold text-amber-500 mt-2">{stats.pendingRegistrations || 0}</p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
                        <LayoutDashboard className="text-amber-600" size={24} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-lg shadow-slate-200/50 hover:shadow-xl transition-shadow bg-white/60 backdrop-blur-xl ring-1 ring-indigo-50">
                  <CardContent className="p-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-indigo-100 uppercase tracking-wider">Total Revenue</p>
                        <p className="text-4xl font-extrabold mt-2">₹{stats.totalRevenue || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

              </div>
            </div>
          )}

          {/* REGISTRATIONS TAB */}
          {activeTab === 'registrations' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {loading ? (
                <div className="p-12 text-center text-slate-500 bg-white rounded-2xl shadow-sm border border-slate-100">Loading registrations...</div>
              ) : (
                <DataTable 
                  title="Participant Registrations"
                  description="View all form submissions and approve or reject participants."
                  action={
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      <Button onClick={handleExportCSV} variant="outline" className="h-11 rounded-xl px-6 border-slate-200 hover:bg-slate-50 w-full sm:w-auto shadow-sm">
                        <Download className="mr-2 h-4 w-4" /> Export CSV
                      </Button>
                      <Button onClick={handleNewVolunteer} className="bg-indigo-600 hover:bg-indigo-700 h-11 rounded-xl px-6 shadow-md shadow-indigo-200 w-full sm:w-auto">
                        <Plus className="mr-2 h-4 w-4" /> New Volunteer
                      </Button>
                    </div>
                  }
                  columns={registrationsColumns}
                  data={registrations}
                  searchPlaceholder="Search by name, phone, or form ID..."
                  emptyMessage="No registrations found."
                />
              )}
            </div>
          )}

          {/* TRANSACTIONS TAB */}
          {activeTab === 'transactions' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {loading ? (
                <div className="p-12 text-center text-slate-500 bg-white rounded-2xl shadow-sm border border-slate-100">Loading transactions...</div>
              ) : (
                <DataTable 
                  title="Razorpay Transactions"
                  description="View all initiated and completed payments."
                  columns={transactionsColumns}
                  data={payments.map(p => ({
                    ...p,
                    txnId: p.razorpayPaymentId || p.razorpayOrderId || 'Pending'
                  }))}
                  searchPlaceholder="Search transactions by Txn ID or Reg ID..."
                  emptyMessage="No transactions found."
                />
              )}
            </div>
          )}

          {/* ID CARDS BATCH PRINTING TAB */}
          {activeTab === 'idcards' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {loading ? (
                <div className="p-12 text-center text-slate-500 bg-white rounded-2xl shadow-sm border border-slate-100">Loading registrations...</div>
              ) : (
                <DataTable 
                  title="Batch ID Card Generation"
                  description="Select approved registrations to generate a multi-page PDF for printing."
                  action={
                    <Button 
                      onClick={handlePrintSelected} 
                      disabled={selectedRegistrations.length === 0 || printingIDs}
                      className="bg-indigo-600 hover:bg-indigo-700 h-11 rounded-xl px-6 shadow-md shadow-indigo-200 w-full sm:w-auto text-white disabled:opacity-50"
                    >
                      <Badge className="mr-2 h-4 w-4" /> 
                      {printingIDs ? 'Generating PDF...' : `Print Selected (${selectedRegistrations.length})`}
                    </Button>
                  }
                  columns={idCardsColumns}
                  data={approvedRegistrations}
                  searchPlaceholder="Search approved participants..."
                  emptyMessage="No approved registrations available for this year."
                />
              )}
            </div>
          )}

          {/* PREBOOKINGS TAB */}
          {activeTab === 'prebookings' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Card className="border-none shadow-sm shadow-slate-200/50 border border-slate-100 bg-white">
                <CardHeader className="border-b border-slate-100 bg-slate-50/50 pb-4">
                  <CardTitle className="text-lg">Lock a Form Number</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <form onSubmit={handleAddPrebooking} className="flex flex-col sm:flex-row gap-4">
                    <Input className="h-11 rounded-xl bg-slate-50" placeholder="Mobile Number" value={newPrebooking.mobileNumber} onChange={e => setNewPrebooking({...newPrebooking, mobileNumber: e.target.value})} required />
                    <Input className="h-11 rounded-xl bg-slate-50" type="number" placeholder="Form Number to Lock" value={newPrebooking.formNumber} onChange={e => setNewPrebooking({...newPrebooking, formNumber: e.target.value})} required />
                    <Button type="submit" className="h-11 rounded-xl px-8 bg-slate-900 hover:bg-slate-800">Lock Number</Button>
                  </form>
                </CardContent>
              </Card>

              <DataTable 
                title="Bulk Operations & Pre-bookings"
                description="Upload CSV to lock multiple numbers or download current data."
                action={
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button variant="outline" className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 h-10 rounded-lg" onClick={handleDownloadCsv}>
                      Download CSV
                    </Button>
                    <label>
                      <Button as="span" className="bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer h-10 rounded-lg" onClick={() => document.getElementById('csv-upload').click()}>
                        Upload CSV
                      </Button>
                      <input 
                        type="file" 
                        id="csv-upload" 
                        accept=".csv" 
                        className="hidden" 
                        onChange={handleUploadCsv} 
                      />
                    </label>
                  </div>
                }
                columns={prebookingsColumns}
                data={prebookings}
                searchPlaceholder="Search mobile numbers..."
                emptyMessage="No locked numbers yet."
              />
            </div>
          )}

          {/* COUPONS TAB */}
          {activeTab === 'coupons' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Card className="border-none shadow-sm shadow-slate-200/50 bg-gradient-to-br from-indigo-900 to-slate-900 text-white">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-white">Create New Coupon</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddCoupon} className="flex flex-col md:flex-row gap-4">
                    <Input className="h-11 rounded-xl bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-indigo-400" placeholder="Code (e.g. VIP100)" value={newCoupon.code} onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})} required />
                    <Input className="h-11 rounded-xl bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-indigo-400" type="number" placeholder="Discount (₹)" value={newCoupon.discountAmount} onChange={e => setNewCoupon({...newCoupon, discountAmount: e.target.value})} required />
                    <Input className="h-11 rounded-xl bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-indigo-400" type="number" placeholder="Max Uses" value={newCoupon.maxUses} onChange={e => setNewCoupon({...newCoupon, maxUses: e.target.value})} required />
                    <Button type="submit" className="h-11 rounded-xl px-8 bg-indigo-500 hover:bg-indigo-400 text-white">Generate</Button>
                  </form>
                </CardContent>
              </Card>

              <DataTable 
                title="Active Coupons"
                description="Manage all your promotional discount codes."
                columns={couponsColumns}
                data={coupons}
                searchPlaceholder="Search coupons by code..."
                emptyMessage="No active coupons."
              />
            </div>
          )}

          {/* FORM BUILDER TAB */}
          {activeTab === 'formBuilder' && (
            <FormBuilder token={token} />
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* File Upload Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-lg font-semibold text-slate-800">ID Card Background</h3>
                    <p className="text-sm text-slate-500">Upload a custom JPG/PNG image for the ID card background.</p>
                  </div>
                  <div className="p-6">
                    <form onSubmit={handleUploadBg} className="flex flex-col gap-4">
                      <div className="flex items-center gap-4">
                        <Input 
                          type="file" 
                          accept=".jpg,.jpeg,.png"
                          onChange={e => setUploadFile(e.target.files[0])} 
                          className="file:border-0 file:bg-slate-100 file:text-indigo-600 file:font-semibold file:px-4 file:py-1 file:rounded-full bg-slate-50 border-dashed border-2 h-auto py-2"
                        />
                        <Button type="submit" disabled={!uploadFile || uploading} className="bg-indigo-600 hover:bg-indigo-700">
                          {uploading ? 'Uploading...' : 'Upload Image'}
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* API Keys Help Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-lg font-semibold text-slate-800">Razorpay Configuration</h3>
                    <p className="text-sm text-slate-500">Configure your live Razorpay API keys below.</p>
                  </div>
                  <div className="p-6">
                    <form onSubmit={handleUpdateRazorpayKeys} className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-indigo-600 uppercase">Key ID</label>
                        <Input 
                          placeholder="rzp_live_..." 
                          value={razorpayKeys.keyId} 
                          onChange={(e) => setRazorpayKeys({...razorpayKeys, keyId: e.target.value})}
                          className="bg-slate-50 focus-visible:ring-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-indigo-600 uppercase">Key Secret</label>
                        <Input 
                          type="password"
                          placeholder="••••••••••••••••" 
                          value={razorpayKeys.keySecret} 
                          onChange={(e) => setRazorpayKeys({...razorpayKeys, keySecret: e.target.value})}
                          className="bg-slate-50 focus-visible:ring-indigo-500"
                        />
                      </div>
                      <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800">
                        Save Razorpay Keys
                      </Button>
                    </form>
                  </div>
                </div>

                {/* Registration Status Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden md:col-span-2">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-lg font-semibold text-slate-800">Registration Status</h3>
                    <p className="text-sm text-slate-500">Control who can register for the current event year.</p>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <select 
                        value={registrationStatus}
                        onChange={(e) => handleUpdateRegistrationStatus(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-indigo-700 px-4 h-11 w-full sm:w-auto focus:ring-indigo-500 focus:border-indigo-500 outline-none cursor-pointer"
                      >
                        <option value="OPEN">Open (Anyone can register)</option>
                        <option value="PREBOOKED_ONLY">Pre-booked Only (Reserved numbers only)</option>
                        <option value="CLOSED">Closed (No registrations allowed)</option>
                      </select>
                      <div className="text-sm text-slate-500">
                        {registrationStatus === 'OPEN' && "Registration is currently active for all users."}
                        {registrationStatus === 'PREBOOKED_ONLY' && "Only numbers listed in the Pre-Bookings tab can register."}
                        {registrationStatus === 'CLOSED' && "The public registration form is currently locked."}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Google Sheets Integration Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden md:col-span-2">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-lg font-semibold text-slate-800">Google Sheets Integration</h3>
                    <p className="text-sm text-slate-500">Automatically sync successful registrations to a Google Sheet.</p>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="space-y-3">
                      <h4 className="font-semibold text-slate-700">1. Deploy this script in your Google Sheet</h4>
                      <p className="text-sm text-slate-600">Open your Google Sheet, go to <strong>Extensions &gt; Apps Script</strong>, paste the code below, and click <strong>Deploy &gt; New deployment</strong> (choose type "Web app", access "Anyone").</p>
                      <div className="relative">
                        <pre className="bg-slate-900 text-slate-200 p-4 rounded-xl text-xs overflow-x-auto">
{`function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  
  sheet.appendRow([
    data.formNumber, 
    data.fullName, 
    data.address, 
    data.mobileNumber, 
    data.amountPaid, 
    data.transactionId, 
    data.paymentDate
  ]);
  
  return ContentService.createTextOutput(JSON.stringify({success: true}))
    .setMimeType(ContentService.MimeType.JSON);
}`}
                        </pre>
                        <Button 
                          size="sm" 
                          className="absolute top-2 right-2 bg-slate-700 hover:bg-slate-600 text-xs h-7"
                          onClick={() => {
                            navigator.clipboard.writeText(`function doPost(e) {\n  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();\n  var data = JSON.parse(e.postData.contents);\n  \n  sheet.appendRow([\n    data.formNumber, \n    data.fullName, \n    data.address, \n    data.mobileNumber, \n    data.amountPaid, \n    data.transactionId, \n    data.paymentDate\n  ]);\n  \n  return ContentService.createTextOutput(JSON.stringify({success: true}))\n    .setMimeType(ContentService.MimeType.JSON);\n}`);
                            toast.success('Copied to clipboard!');
                          }}
                        >
                          <ClipboardList className="w-3 h-3 mr-1" /> Copy
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <h4 className="font-semibold text-slate-700">2. Save the Web App URL</h4>
                      <form onSubmit={handleUpdateGoogleSheetsUrl} className="flex flex-col sm:flex-row gap-4">
                        <Input 
                          placeholder="https://script.google.com/macros/s/.../exec" 
                          value={googleSheetsUrl} 
                          onChange={(e) => setGoogleSheetsUrl(e.target.value)}
                          className="flex-1 bg-slate-50 focus-visible:ring-indigo-500 h-11"
                        />
                        <Button type="submit" className="bg-slate-900 hover:bg-slate-800 h-11 px-6">
                          Save Webhook
                        </Button>
                      </form>
                    </div>
                  </div>
                </div>

                {/* WhatsApp Configuration Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden md:col-span-2">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-lg font-semibold text-slate-800">WhatsApp Configuration (WABA)</h3>
                    <p className="text-sm text-slate-500">Configure your official Meta WhatsApp Business API integration.</p>
                  </div>
                  <div className="p-6">
                    <form onSubmit={handleUpdateWabaConfig} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      <div className="space-y-4 md:col-span-2">
                        <h4 className="font-semibold text-slate-700 text-sm uppercase tracking-wide">API Credentials</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">WABA API URL</label>
                            <Input 
                              placeholder="https://waba.mpocket.in/api/v1/messages" 
                              value={wabaConfig.apiUrl} 
                              onChange={(e) => setWabaConfig({...wabaConfig, apiUrl: e.target.value})}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">Phone Number ID</label>
                            <Input 
                              placeholder="e.g. 1029384756" 
                              value={wabaConfig.phoneId} 
                              onChange={(e) => setWabaConfig({...wabaConfig, phoneId: e.target.value})}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                          </div>

                          <div className="space-y-1 md:col-span-2">
                            <label className="text-xs font-semibold text-slate-600">Access Token / Bearer Token</label>
                            <Input 
                              type="password"
                              placeholder="EAAL..." 
                              value={wabaConfig.token} 
                              onChange={(e) => setWabaConfig({...wabaConfig, token: e.target.value})}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4 md:col-span-2 mt-2">
                        <h4 className="font-semibold text-slate-700 text-sm uppercase tracking-wide">Template Names</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">OTP Template</label>
                            <Input 
                              placeholder="otp_verification" 
                              value={wabaConfig.templateOtp} 
                              onChange={(e) => setWabaConfig({...wabaConfig, templateOtp: e.target.value})}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Expected variables: <code>{'{{1}}'}</code> = OTP</p>
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">Registration Pending</label>
                            <Input 
                              placeholder="registration_pending" 
                              value={wabaConfig.templateRegistration} 
                              onChange={(e) => setWabaConfig({...wabaConfig, templateRegistration: e.target.value})}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Expected variables: <code>{'{{1}}'}</code> = Name, <code>{'{{2}}'}</code> = Form #</p>
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">Payment Link (Approval)</label>
                            <Input 
                              placeholder="payment_link" 
                              value={wabaConfig.templatePaymentLink} 
                              onChange={(e) => setWabaConfig({...wabaConfig, templatePaymentLink: e.target.value})}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Expected variables: <code>{'{{1}}'}</code> = Name, <code>{'{{2}}'}</code> = Link</p>
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">Payment Success</label>
                            <Input 
                              placeholder="payment_success" 
                              value={wabaConfig.templatePayment} 
                              onChange={(e) => setWabaConfig({...wabaConfig, templatePayment: e.target.value})}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Expected variables: <code>{'{{1}}'}</code> = Name, <code>{'{{2}}'}</code> = Amount, <code>{'{{3}}'}</code> = Receipt #</p>
                          </div>
                        </div>
                      </div>

                      <div className="md:col-span-2 pt-4 border-t border-slate-100">
                        <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
                          Save WhatsApp Configuration
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>

              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                  <h3 className="text-lg font-semibold text-slate-800">System Variables</h3>
                  <p className="text-sm text-slate-500">Add or update global configuration settings here.</p>
                </div>
                
                <div className="p-6">
                  <form onSubmit={handleUpdateSetting} className="flex flex-col sm:flex-row gap-4 mb-8 items-start">
                    <Input className="h-12 rounded-xl bg-slate-50 flex-1" placeholder="Key (e.g. REGISTRATION_FEE)" value={newSetting.key} onChange={e => setNewSetting({...newSetting, key: e.target.value.toUpperCase()})} required />
                    <textarea 
                      className="min-h-[48px] h-12 rounded-xl bg-slate-50 flex-[2] p-3 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-y" 
                      placeholder="Value" 
                      value={newSetting.value} 
                      onChange={e => setNewSetting({...newSetting, value: e.target.value})} 
                      required 
                    />
                    <Button type="submit" className="h-12 rounded-xl px-8 bg-slate-900 hover:bg-slate-800 shrink-0">Save Configuration</Button>
                  </form>
                  
                  <div className="border rounded-xl overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-500 uppercase bg-slate-50 font-semibold tracking-wider">
                        <tr><th className="px-6 py-4">Configuration Key</th><th className="px-6 py-4">Value</th><th className="px-6 py-4 text-right">Action</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {settings.map(s => (
                          <tr key={s.key} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-6 py-4">
                              <span className="font-mono text-xs font-semibold bg-indigo-50 text-indigo-700 px-2 py-1 rounded">
                                {s.key}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-medium text-slate-700 break-all">{s.value}</td>
                            <td className="px-6 py-4 text-right">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setNewSetting({ key: s.key, value: s.value })}
                                className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50"
                              >
                                <Edit className="w-4 h-4 mr-1" /> Edit
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* CASH REGISTRATION TAB */}
          {activeTab === 'cash-registration' && adminRole === 'Cashier' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <RegistrationPage isCashier={true} />
            </div>
          )}

          {/* VOLUNTEER REGISTRATION TAB */}
          {activeTab === 'volunteer-registration' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <RegistrationPage isCashier={true} isVolunteerForm={true} />
            </div>
          )}

        </div>
      </main>

      {/* Edit Registration Modal */}
      {editingRegistration && (
        <EditRegistrationModal 
          registration={editingRegistration}
          token={token}
          onClose={() => setEditingRegistration(null)}
          onRefresh={fetchAllData}
        />
      )}
    </div>
  );
}
