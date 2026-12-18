import toast from 'react-hot-toast';
import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Download,
  Eye,
  Send,
  FileText,
  X,
  Phone,
  MapPin,
  CreditCard,
  UserCheck,
  ShieldAlert,
  Mail,
  KeyRound,
  QrCode,
  Calendar,
  Sun,
  Moon,
  Camera,
  Sparkles,
  PackageCheck,
  AlertCircle,
  Clock,
  Upload,
  ArrowLeftRight,
  Printer,
  Truck
} from 'lucide-react';
import DriversHelpersPanel from '../components/DriversHelpersPanel';
import ChangeFormNumberModal from '../components/ChangeFormNumberModal';
import EditRegistrationModal from '../components/EditRegistrationModal';
import ExportRegistrationsModal from '../components/ExportRegistrationsModal';
import AttendanceScanner from '../components/AttendanceScanner';
import KitDeliveryScanner from '../components/KitDeliveryScanner';
import DocumentVerificationPanel from '../components/DocumentVerificationPanel';
import RegistrationPage from './RegistrationPage';
import FormBuilder from '../components/FormBuilder';
import { DataTable } from '../components/ui/DataTable';
import Papa from 'papaparse';

export default function AdminDashboard() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const activeTab = tab || 'overview';

  useEffect(() => {
    if (activeTab === 'idcard-studio' || activeTab === 'studio') {
      navigate('/admin/studio');
      return;
    }
    const tabNames = {
      overview: 'Overview',
      registrations: 'Registrations',
      documents: 'Document Verification',
      'kit-delivery': 'Kit Delivery',
      attendance: 'Attendance',
      transactions: 'Transactions',
      'id-cards': 'ID Cards',
      idcards: 'ID Cards',
      'idcard-studio': 'ID Card Studio',
      studio: 'ID Card Studio',
      'drivers-helpers': 'Drivers & Helpers',
      prebookings: 'Pre-Bookings',
      defaulters: 'Defaulters List',
      coupons: 'Coupons',
      form: 'Form Builder',
      'users-pins': 'Users & Scanner PINs',
      users: 'Users & Scanner PINs',
      settings: 'Settings'
    };
    const currentTabName = tabNames[activeTab] || 'Dashboard';
    document.title = `${currentTabName} - Admin Panel`;
  }, [activeTab, navigate]);

  const [registrations, setRegistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [transactionFilter, setTransactionFilter] = useState('paid');
  const [coupons, setCoupons] = useState([]);
  const [prebookings, setPrebookings] = useState([]);
  const [settings, setSettings] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  // Defaulters State
  const [defaulters, setDefaulters] = useState([]);
  const [newDefaulter, setNewDefaulter] = useState({ aadharNumber: '', name: '', reason: '' });

  // Attendance State
  const [attendanceDay, setAttendanceDay] = useState(1);
  const [attendanceSession, setAttendanceSession] = useState(() => (new Date().getHours() < 14 ? 'Morning' : 'Evening'));
  const [attendanceData, setAttendanceData] = useState({ registrations: [], attendanceMap: {}, totalDays: 10 });
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceSearch, setAttendanceSearch] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('ALL');

  // Cash Collection Modal State
  const [cashTarget, setCashTarget] = useState(null);
  const [cashPassword, setCashPassword] = useState('');
  const [processingCash, setProcessingCash] = useState(false);

  // Resend Email Settings State
  const [resendConfig, setResendConfig] = useState({
    apiKey: '',
    from: '',
    dailyEmails: '',
    totalDays: '10'
  });
  const [testEmailRecipient, setTestEmailRecipient] = useState('');
  const [sendingTestEmail, setSendingTestEmail] = useState(false);

  // Year Filter
  const [selectedYear, setSelectedYear] = useState(null);
  const [availableYears, setAvailableYears] = useState([]);

  // Batch Print State
  const [selectedRegistrations, setSelectedRegistrations] = useState([]);
  const [printingIDs, setPrintingIDs] = useState(false);
  const [printConfirmOpen, setPrintConfirmOpen] = useState(false);
  const [idCardPrintFilter, setIdCardPrintFilter] = useState('ALL'); // 'ALL' | 'NOT_PRINTED' | 'PRINTED'

  // Form states
  const [newCoupon, setNewCoupon] = useState({ code: '', discountAmount: '', maxUses: 1 });
  const [newPrebooking, setNewPrebooking] = useState({ aadharNumber: '', formNumber: '', devoteeName: '', expiresAt: '' });
  const [reservationExpiryDate, setReservationExpiryDate] = useState('');
  const [savingExpiry, setSavingExpiry] = useState(false);
  const [newSetting, setNewSetting] = useState({ key: '', value: '' });

  // Users & Scanner PINs State
  const [usersList, setUsersList] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [newUserModalOpen, setNewUserModalOpen] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: '',
    email: '',
    password: '',
    mobileNumber: '',
    role: 'Cashier'
  });
  const [creatingUser, setCreatingUser] = useState(false);
  const [scannerPins, setScannerPins] = useState({
    attendancePin: '1234',
    kitPin: '1234'
  });
  const [savingPins, setSavingPins] = useState(false);

  // Cashier Signature Modal State
  const [signatureModalUser, setSignatureModalUser] = useState(null);
  const [sigMarathiName, setSigMarathiName] = useState('');
  const [sigMode, setSigMode] = useState('DRAW'); // 'DRAW' | 'UPLOAD'
  const [uploadSigDataUrl, setUploadSigDataUrl] = useState('');
  const [savingSignature, setSavingSignature] = useState(false);
  const sigCanvasRef = useRef(null);
  const [isSigDrawing, setIsSigDrawing] = useState(false);
  const [hasSigDrawn, setHasSigDrawn] = useState(false);
  const [defaultCashierId, setDefaultCashierId] = useState('');
  const [updatingDefaultCashier, setUpdatingDefaultCashier] = useState(false);
  const [razorpayKeys, setRazorpayKeys] = useState({ keyId: '', keySecret: '' });
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState('');
  const [registrationStatus, setRegistrationStatus] = useState('OPEN');
  const [registrationEndDate, setRegistrationEndDate] = useState('');
  const [eventSchedule, setEventSchedule] = useState({
    bhandaraDate: 'शनिवार दि. ९ जानेवारी २०२७',
    padyatraStartDate: 'बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता'
  });
  const [feeSlabs, setFeeSlabs] = useState([
    { id: 'slab-1', label: 'पहिली मुदत (Till 21 Dec, 6:00 AM)', until: '2026-12-21T06:00', fee: 1700 },
    { id: 'slab-2', label: 'दुसरी मुदत (21 Dec 6:00 AM - 25 Dec 6:00 AM)', until: '2026-12-25T06:00', fee: 2000 },
    { id: 'slab-3', label: 'अंतिम मुदत (Post 25 Dec - 30 Dec)', until: '2026-12-30T23:59', fee: 2200 }
  ]);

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
  const [focusDocRegId, setFocusDocRegId] = useState(null);

  // Prebooking Edit Modal State
  const [editingPrebooking, setEditingPrebooking] = useState(null);
  const [editPrebookingData, setEditPrebookingData] = useState({ aadharNumber: '', devoteeName: '', mobileNumber: '', formNumber: '', expiresAt: '' });
  const [savingPrebooking, setSavingPrebooking] = useState(false);

  // Registration Details Modal & Quick Filter
  const [viewingRegistration, setViewingRegistration] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showExportModal, setShowExportModal] = useState(false);
  const [downloadingPdfId, setDownloadingPdfId] = useState(null);

  // Change / Swap Form Number Modal State
  const [changeFormNoModalOpen, setChangeFormNoModalOpen] = useState(false);
  const [changeFormNoSource, setChangeFormNoSource] = useState('');

  const handleOpenChangeFormNoModal = (sourceFormNo = '') => {
    setChangeFormNoSource(sourceFormNo !== undefined && sourceFormNo !== null ? String(sourceFormNo) : '');
    setChangeFormNoModalOpen(true);
  };

  const token = localStorage.getItem('adminToken');
  const adminRole = localStorage.getItem('adminRole');

  const handleAuthError = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminRole');
    fetch('/api/admin/logout', { method: 'POST' }).catch(() => { });
    toast.error('Session expired or unauthorized. Please log in again.');
    navigate('/admin/login');
  };

  useEffect(() => {
    if (!token) {
      handleAuthError();
      return;
    }
    fetchAvailableYears();
  }, [token]);

  useEffect(() => {
    if (adminRole === 'AttendanceTaker' && activeTab !== 'attendance') {
      navigate('/admin/dashboard/attendance', { replace: true });
    } else if (adminRole === 'Cashier' && activeTab !== 'cash-registration') {
      navigate('/admin/dashboard/cash-registration', { replace: true });
    }
  }, [adminRole, activeTab, navigate]);

  useEffect(() => {
    if (selectedYear !== null && token) {
      if (adminRole !== 'AttendanceTaker' && adminRole !== 'Cashier') {
        fetchAllData(selectedYear);
      }
    }
  }, [selectedYear, adminRole]);

  useEffect(() => {
    if (activeTab === 'attendance' && selectedYear && token) {
      fetchAttendance(attendanceDay, attendanceSession, selectedYear);
    } else if (activeTab === 'defaulters' && token) {
      fetchDefaulters();
    } else if ((activeTab === 'users-pins' || activeTab === 'settings') && token) {
      fetchUsers();
    }
  }, [activeTab, attendanceDay, attendanceSession, selectedYear, token]);

  const fetchAvailableYears = async () => {
    try {
      const res = await fetch('/api/admin/available-years', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.status === 401 || res.status === 400) {
        handleAuthError();
        return;
      }
      const data = await res.json();
      if (data.success) {
        setAvailableYears(data.data);
        if (!selectedYear) {
          setSelectedYear(data.defaultYear);
        }
      } else if (data.message?.toLowerCase().includes('token') || data.message?.toLowerCase().includes('denied')) {
        handleAuthError();
      }
    } catch (err) {
      console.error('Failed to fetch years');
    }
  };

  const handleOpenCashModal = (reg) => {
    setCashTarget(reg);
    setCashPassword('');
  };

  const handleConfirmCashPayment = async (e) => {
    e.preventDefault();
    if (!cashTarget) return;
    if (!cashPassword) {
      toast.error('Please enter your password to authenticate.');
      return;
    }
    setProcessingCash(true);
    try {
      const res = await fetch(`/api/admin/registrations/${cashTarget.id}/pay-cash`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ password: cashPassword })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'Marked as Paid via Cash');
        setCashTarget(null);
        setCashPassword('');
        fetchRegistrations(selectedYear);
        fetchStats(selectedYear);
        fetchPayments(selectedYear);
        if (viewingRegistration && viewingRegistration.id === cashTarget.id) {
          setViewingRegistration(prev => prev ? { ...prev, paymentStatus: 'paid' } : null);
        }
      } else {
        toast.error(data.message || 'Error processing cash payment');
      }
    } catch (err) {
      toast.error('Error processing cash payment');
    } finally {
      setProcessingCash(false);
    }
  };

  const fetchDefaulters = async () => {
    try {
      const res = await fetch('/api/admin/defaulters', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.status === 401) { handleAuthError(); return; }
      const data = await res.json();
      if (data.success) setDefaulters(data.data);
    } catch (err) {
      console.error('Failed to fetch defaulters:', err);
    }
  };

  const handleAddDefaulter = async (e) => {
    e.preventDefault();
    const cleanAadhaar = newDefaulter.aadharNumber.replace(/[^0-9]/g, '');
    if (cleanAadhaar.length !== 12) {
      toast.error('Aadhaar number must be exactly 12 digits');
      return;
    }
    try {
      const res = await fetch('/api/admin/defaulters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...newDefaulter, aadharNumber: cleanAadhaar })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Defaulter blocked successfully');
        setNewDefaulter({ aadharNumber: '', name: '', reason: '' });
        fetchDefaulters();
      } else {
        toast.error(data.message || 'Failed to add defaulter');
      }
    } catch (err) {
      toast.error('Error adding defaulter');
    }
  };

  const handleDeleteDefaulter = async (id) => {
    if (!window.confirm('Are you sure you want to unblock this Aadhaar number?')) return;
    try {
      const res = await fetch(`/api/admin/defaulters/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Defaulter unblocked successfully');
        fetchDefaulters();
      } else {
        toast.error(data.message || 'Failed to unblock defaulter');
      }
    } catch (err) {
      toast.error('Error removing defaulter');
    }
  };

  const fetchAttendance = async (day = attendanceDay, session = attendanceSession, year = selectedYear) => {
    if (!year) return;
    setAttendanceLoading(true);
    try {
      const res = await fetch(`/api/admin/attendance?day=${day}&session=${session}&year=${year}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401) { handleAuthError(); return; }
      const data = await res.json();
      if (data.success) {
        const payload = data.data || data;
        setAttendanceData({
          registrations: payload.registrations || [],
          attendanceMap: payload.attendanceMap || {},
          totalDays: payload.totalDays || 10
        });
      }
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleMarkAttendance = async (registrationId, status) => {
    try {
      const res = await fetch('/api/admin/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          registrationId,
          day: attendanceDay,
          session: attendanceSession,
          status,
          year: selectedYear
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Marked as ${status}`);
        setAttendanceData(prev => ({
          ...prev,
          attendanceMap: {
            ...prev.attendanceMap,
            [registrationId]: status
          }
        }));
      } else {
        toast.error(data.message || 'Failed to update attendance');
      }
    } catch (err) {
      toast.error('Error updating attendance');
    }
  };

  const handleExportAttendanceCsv = async () => {
    try {
      const res = await fetch(`/api/admin/attendance/matrix?year=${selectedYear}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.success) return toast.error('Failed to fetch attendance matrix');

      const payload = data.data || data;
      const rows = (payload.registrations || []).map(r => {
        const row = {
          'Form No': r.formNumber !== undefined ? r.formNumber : r.id,
          'Full Name': r.fullName,
          'Mobile': r.mobileNumber,
          'Aadhaar': r.idNumber || '',
          'Blood Group': r.bloodGroup || ''
        };
        for (let d = 1; d <= (payload.totalDays || 10); d++) {
          row[`Day ${d} (Morn)`] = payload.attendanceMatrix?.[r.id]?.[`${d}_Morning`] || payload.attendanceMatrix?.[r.id]?.[d] || 'Absent';
          row[`Day ${d} (Eve)`] = payload.attendanceMatrix?.[r.id]?.[`${d}_Evening`] || 'Absent';
        }
        return row;
      });

      const csv = Papa.unparse(rows);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `padyatra_attendance_${selectedYear}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      toast.error('Failed to export attendance CSV');
    }
  };

  const handleUpdateResendSettings = async (e) => {
    e.preventDefault();
    try {
      const updateSetting = async (key, value) => {
        await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ key, value })
        });
      };
      await updateSetting('RESEND_API_KEY', resendConfig.apiKey);
      await updateSetting('RESEND_FROM', resendConfig.from);
      await updateSetting('DAILY_REPORT_EMAILS', resendConfig.dailyEmails);
      await updateSetting('TOTAL_PADYATRA_DAYS', resendConfig.totalDays);
      toast.success('Email reporting settings saved!');
      fetchSettings();
    } catch (err) {
      toast.error('Failed to save email settings');
    }
  };

  const handleSendTestEmail = async (e) => {
    e.preventDefault();
    if (!testEmailRecipient) return toast.error('Please enter a recipient email address.');
    setSendingTestEmail(true);
    try {
      const res = await fetch('/api/admin/send-test-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ recipientEmail: testEmailRecipient })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'Test report email sent via Resend!');
      } else {
        toast.error(data.message || 'Failed to send test email');
      }
    } catch (err) {
      toast.error('Error sending test email');
    } finally {
      setSendingTestEmail(false);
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
    const res = await fetch(`/api/admin/payments?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` } });
    if (res.status === 401) { handleAuthError(); return; }
    const data = await res.json();
    if (data.success) setPayments(data.data);
  };

  const fetchRegistrations = async (year) => {
    const res = await fetch(`/api/admin/registrations?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` } });
    if (res.status === 401) { handleAuthError(); return; }
    const data = await res.json();
    if (data.success) setRegistrations(data.data);
  };

  const fetchStats = async (year) => {
    const res = await fetch(`/api/admin/stats?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` } });
    if (res.status === 401) { handleAuthError(); return; }
    const data = await res.json();
    if (data.success) setStats(data.stats);
  };

  const fetchCoupons = async (year) => {
    const res = await fetch(`/api/admin/coupons?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` } });
    if (res.status === 401) { handleAuthError(); return; }
    const data = await res.json();
    if (data.success) setCoupons(data.data);
  };

  const fetchPrebookings = async (year) => {
    const res = await fetch(`/api/admin/prebookings?year=${year}`, { headers: { 'Authorization': `Bearer ${token}` } });
    if (res.status === 401) { handleAuthError(); return; }
    const data = await res.json();
    if (data.success) {
      setPrebookings(data.data);
      if (data.globalExpiry !== undefined) {
        setReservationExpiryDate(data.globalExpiry);
      }
    }
  };

  const fetchSettings = async () => {
    const res = await fetch('/api/admin/settings', { headers: { 'Authorization': `Bearer ${token}` } });
    if (res.status === 401) { handleAuthError(); return; }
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

      const rEndDate = data.data.find(s => s.key === 'REGISTRATION_END_DATE')?.value || '';
      // Format it for datetime-local input: YYYY-MM-DDThh:mm
      if (rEndDate) {
        setRegistrationEndDate(rEndDate.slice(0, 16));
      }

      setWabaConfig({
        apiUrl: data.data.find(s => s.key === 'WABA_API_URL')?.value || '',
        token: data.data.find(s => s.key === 'WABA_ACCESS_TOKEN')?.value || '',
        phoneId: data.data.find(s => s.key === 'WABA_PHONE_NUMBER_ID')?.value || '',
        templateOtp: data.data.find(s => s.key === 'WABA_TEMPLATE_OTP')?.value || '',
        templateRegistration: data.data.find(s => s.key === 'WABA_TEMPLATE_REGISTRATION')?.value || '',
        templatePayment: data.data.find(s => s.key === 'WABA_TEMPLATE_PAYMENT')?.value || '',
        templatePaymentLink: data.data.find(s => s.key === 'WABA_TEMPLATE_PAYMENT_LINK')?.value || ''
      });

      setResendConfig({
        apiKey: data.data.find(s => s.key === 'RESEND_API_KEY')?.value || '',
        from: data.data.find(s => s.key === 'RESEND_FROM')?.value || '',
        dailyEmails: data.data.find(s => s.key === 'DAILY_REPORT_EMAILS')?.value || '',
        totalDays: data.data.find(s => s.key === 'TOTAL_PADYATRA_DAYS')?.value || '10'
      });

      const bhandara = data.data.find(s => s.key === 'BHANDARA_DATE');
      const padyatra = data.data.find(s => s.key === 'PADYATRA_START_DATE');
      setEventSchedule({
        bhandaraDate: bhandara !== undefined ? bhandara.value : 'शनिवार दि. ९ जानेवारी २०२७',
        padyatraStartDate: padyatra !== undefined ? padyatra.value : 'बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता'
      });

      const slabsSetting = data.data.find(s => s.key === 'FEE_SLABS');
      if (slabsSetting && slabsSetting.value) {
        try {
          const parsed = JSON.parse(slabsSetting.value);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setFeeSlabs(parsed);
          }
        } catch (e) {
          console.error('Failed to parse FEE_SLABS:', e);
        }
      }

      const attPin = data.data.find(s => s.key === 'ATTENDANCE_SCANNER_PIN')?.value || '1234';
      const kitPin = data.data.find(s => s.key === 'KIT_SCANNER_PIN')?.value || attPin || '1234';
      setScannerPins({ attendancePin: attPin, kitPin: kitPin });

      const defCashier = data.data.find(s => s.key === 'DEFAULT_CASHIER_ID')?.value || '';
      setDefaultCashierId(defCashier);
    }
  };

  const handleSetDefaultCashier = async (newId) => {
    setUpdatingDefaultCashier(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ key: 'DEFAULT_CASHIER_ID', value: String(newId) })
      });
      const data = await res.json();
      if (data.success) {
        setDefaultCashierId(String(newId));
        toast.success('Default Cashier for website receipts updated!');
        fetchSettings();
      } else {
        toast.error('Failed to update default cashier');
      }
    } catch (e) {
      toast.error('Error updating default cashier');
    } finally {
      setUpdatingDefaultCashier(false);
    }
  };

  const fetchUsers = async () => {
    if (adminRole === 'Cashier' || adminRole === 'AttendanceTaker') return;
    try {
      setUsersLoading(true);
      const res = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUsersList(data.data || []);
      }
    } catch (e) {
      console.error('Error fetching users:', e);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserData.name.trim() || !newUserData.email.trim() || !newUserData.password.trim()) {
      return toast.error('Please enter name, email, and password.');
    }
    setCreatingUser(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newUserData)
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'User created successfully!');
        setNewUserData({ name: '', email: '', password: '', mobileNumber: '', role: 'Cashier' });
        setNewUserModalOpen(false);
        fetchUsers();
      } else {
        toast.error(data.message || 'Failed to create user');
      }
    } catch (err) {
      toast.error('Network error creating user');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to remove user "${userName}"?`)) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'User removed');
        fetchUsers();
      } else {
        toast.error(data.message || 'Failed to remove user');
      }
    } catch (err) {
      toast.error('Error deleting user');
    }
  };

  const handleResetUserPassword = async (userId, userName) => {
    const newPass = window.prompt(`Enter new password for ${userName}:`);
    if (!newPass || newPass.trim().length < 4) {
      if (newPass !== null) toast.error('Password must be at least 4 characters');
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${userId}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ password: newPass.trim() })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'Password updated');
      } else {
        toast.error(data.message || 'Failed to update password');
      }
    } catch (err) {
      toast.error('Error updating password');
    }
  };

  const handleSaveScannerPins = async (e) => {
    e.preventDefault();
    if (!scannerPins.attendancePin || scannerPins.attendancePin.trim().length < 4) {
      return toast.error('Attendance Scanner PIN must be at least 4 digits');
    }
    if (!scannerPins.kitPin || scannerPins.kitPin.trim().length < 4) {
      return toast.error('Kit Delivery Scanner PIN must be at least 4 digits');
    }
    setSavingPins(true);
    try {
      const update = async (key, value) => {
        await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ key, value })
        });
      };
      await update('ATTENDANCE_SCANNER_PIN', scannerPins.attendancePin.trim());
      await update('KIT_SCANNER_PIN', scannerPins.kitPin.trim());
      toast.success('Scanner Station PINs updated successfully!');
      fetchSettings();
    } catch (err) {
      toast.error('Failed to save scanner PINs');
    } finally {
      setSavingPins(false);
    }
  };

  // Cashier Signature Handlers
  const handleOpenSignatureModal = (user) => {
    setSignatureModalUser(user);
    setSigMarathiName(user.marathiName || user.name || '');
    setSigMode('DRAW');
    setUploadSigDataUrl(user.signatureUrl || '');
    setHasSigDrawn(false);
    setTimeout(() => {
      if (sigCanvasRef.current) {
        const canvas = sigCanvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }, 150);
  };

  const getCanvasPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const handleSigStart = (e) => {
    e.preventDefault();
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getCanvasPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setIsSigDrawing(true);
    setHasSigDrawn(true);
  };

  const handleSigMove = (e) => {
    if (!isSigDrawing) return;
    e.preventDefault();
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getCanvasPos(e, canvas);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const handleSigEnd = (e) => {
    if (isSigDrawing) {
      e.preventDefault();
      setIsSigDrawing(false);
    }
  };

  const handleClearCanvas = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigDrawn(false);
  };

  const handleSigFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.includes('png') && !file.type.includes('jpeg') && !file.type.includes('jpg')) {
      return toast.error('Please upload a PNG or JPG image');
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadSigDataUrl(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSignature = async (e) => {
    e.preventDefault();
    if (!signatureModalUser) return;
    setSavingSignature(true);
    try {
      let finalSignature = null;
      if (sigMode === 'DRAW') {
        if (sigCanvasRef.current && hasSigDrawn) {
          finalSignature = sigCanvasRef.current.toDataURL('image/png');
        } else if (signatureModalUser.signatureUrl) {
          finalSignature = signatureModalUser.signatureUrl;
        }
      } else {
        finalSignature = uploadSigDataUrl;
      }

      const res = await fetch(`/api/admin/users/${signatureModalUser.id}/signature`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          signatureBase64: finalSignature,
          marathiName: sigMarathiName.trim()
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'Signature saved successfully!');
        setSignatureModalUser(null);
        fetchUsers();
      } else {
        toast.error(data.message || 'Failed to save signature');
      }
    } catch (err) {
      toast.error('Network error saving signature');
    } finally {
      setSavingSignature(false);
    }
  };

  const handleDownloadFormPdf = (id) => {
    window.open(`/admin/registrations/${id}/form`, '_blank');
  };

  // Handlers
  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/admin/registrations/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Registration marked as ${status}`);
        fetchRegistrations(selectedYear);
        fetchStats(selectedYear);
        if (viewingRegistration && viewingRegistration.id === id) {
          setViewingRegistration(prev => prev ? { ...prev, status } : null);
        }
      } else {
        toast.error(data.message || 'Failed to update status');
      }
    } catch (err) {
      toast.error('Error updating status');
    }
  };

  const handleResendPaymentLink = async (id) => {
    try {
      const res = await fetch(`/api/admin/registrations/${id}/resend-payment-link`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || 'Payment link resent successfully!');
      } else {
        toast.error(data.message || 'Failed to resend payment link');
      }
    } catch (err) {
      toast.error('Error resending payment link');
    }
  };

  const handleNewVolunteer = () => {
    navigate('/admin/dashboard/volunteer-registration');
  };

  const handleExportCSV = () => {
    setShowExportModal(true);
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...newCoupon, year: selectedYear })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Coupon generated successfully!');
        setNewCoupon({ code: '', discountAmount: '', maxUses: 1 });
        fetchCoupons(selectedYear);
      } else {
        toast.error(data.message || 'Failed to create coupon');
      }
    } catch (err) {
      toast.error('Error creating coupon');
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await fetch(`/api/admin/coupons/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      toast.success('Coupon deleted');
      fetchCoupons(selectedYear);
    } catch (err) {
      toast.error('Error deleting coupon');
    }
  };

  const handleAddPrebooking = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/prebookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...newPrebooking, year: selectedYear })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Pre-booking locked successfully!');
        setNewPrebooking({ aadharNumber: '', formNumber: '', devoteeName: '', expiresAt: '' });
        fetchPrebookings(selectedYear);
      } else {
        toast.error(data.message || 'Failed to lock number', { duration: 6000 });
      }
    } catch (err) {
      toast.error('Error locking number');
    }
  };

  const formatForDateTimeLocal = (val) => {
    if (!val) return '';
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(str)) {
      return str.slice(0, 16);
    }
    const d = new Date(str);
    if (isNaN(d.getTime())) return '';
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(d);
    const get = (t) => parts.find(p => p.type === t)?.value || '00';
    const hh = get('hour') === '24' ? '00' : get('hour');
    return `${get('year')}-${get('month')}-${get('day')}T${hh}:${get('minute')}`;
  };

  const handleSaveReservationExpiry = async (e, overrideValue = undefined) => {
    if (e) e.preventDefault();
    const targetExpiry = overrideValue !== undefined ? overrideValue : reservationExpiryDate;
    setSavingExpiry(true);
    try {
      const res = await fetch('/api/admin/prebookings/expiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ expiryDate: targetExpiry })
      });
      const data = await res.json();
      if (data.success) {
        setReservationExpiryDate(data.globalExpiry || '');
        toast.success(targetExpiry ? 'Reservation expiry date updated successfully!' : 'Reservation expiry cleared (Permanent lock)!');
        fetchPrebookings(selectedYear);
      } else {
        toast.error(data.message || 'Failed to update reservation expiry');
      }
    } catch (err) {
      toast.error('Error saving reservation expiry');
    }
    setSavingExpiry(false);
  };

  const handleDeletePrebooking = async (id) => {
    try {
      await fetch(`/api/admin/prebookings/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      toast.success('Pre-booking released/deleted');
      fetchPrebookings(selectedYear);
    } catch (err) {
      toast.error('Error deleting prebooking');
    }
  };

  const handleOpenEditPrebooking = (pb) => {
    setEditingPrebooking(pb);
    setEditPrebookingData({
      aadharNumber: pb.aadharNumber || '',
      devoteeName: pb.devoteeName || '',
      mobileNumber: pb.mobileNumber || '',
      formNumber: pb.formNumber || '',
      expiresAt: formatForDateTimeLocal(pb.expiresAt)
    });
  };

  const handleUpdatePrebooking = async (e) => {
    e.preventDefault();
    if (!editingPrebooking) return;

    const cleanAadhar = String(editPrebookingData.aadharNumber).trim();
    if (!cleanAadhar) {
      return toast.error('Aadhaar number cannot be empty');
    }

    setSavingPrebooking(true);
    try {
      const res = await fetch(`/api/admin/prebookings/${editingPrebooking.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          aadharNumber: cleanAadhar,
          devoteeName: editPrebookingData.devoteeName,
          mobileNumber: editPrebookingData.mobileNumber,
          formNumber: editPrebookingData.formNumber,
          expiresAt: editPrebookingData.expiresAt || null
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success(`Form #${editPrebookingData.formNumber || editingPrebooking.formNumber} updated successfully!`);
        setEditingPrebooking(null);
        fetchPrebookings(selectedYear);
      } else {
        toast.error(data.message || 'Failed to update prebooking', { duration: 6000 });
      }
    } catch (err) {
      toast.error('Error updating prebooking');
    } finally {
      setSavingPrebooking(false);
    }
  };

  const handleDownloadCsv = () => {
    if (prebookings.length === 0) return toast.error('No pre-bookings to download.');
    const csv = Papa.unparse(prebookings.map(pb => ({
      FormNumber: pb.formNumber,
      DevoteeName: pb.devoteeName || '',
      MobileNumber: pb.mobileNumber || '',
      AadhaarNumber: pb.aadharNumber,
      Year: pb.year,
      Status: pb.isClaimed ? 'Claimed' : (pb.isExpired ? 'Expired' : 'Active'),
      ExpiresAt: pb.expiresAt || reservationExpiryDate || ''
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

  const handleDownloadNonRegisteredCsv = () => {
    if (prebookings.length === 0) return toast.error('No pre-bookings available.');
    const list = prebookings.filter(pb => !pb.isClaimed && pb.devoteeName && !pb.devoteeName.startsWith('Reserved Slot #'));
    if (list.length === 0) return toast.error('No non-registered devotees found.');

    const rows = [];
    const seen = new Set();
    for (const pb of list) {
      const name = pb.devoteeName.trim();
      let rawMobile = String(pb.mobileNumber || '').replace(/\D/g, '');
      if (rawMobile.startsWith('91') && rawMobile.length === 12) rawMobile = rawMobile.slice(2);
      const mobile = rawMobile.length === 10 ? `91${rawMobile}` : (rawMobile ? `91${rawMobile}` : '');
      if (name && mobile && !seen.has(mobile)) {
        seen.add(mobile);
        rows.push({
          'name': name,
          'mobile(with 91)': mobile
        });
      }
    }

    if (rows.length === 0) return toast.error('No non-registered devotees with valid mobile numbers found.');

    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `non_registered_devotees_${selectedYear}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Downloaded ${rows.length} non-registered devotees CSV!`);
  };

  const handleDownloadRegisteredCsv = async () => {
    let list = registrations;
    if (!list || list.length === 0) {
      try {
        const res = await fetch(`/api/admin/registrations?year=${selectedYear}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          list = data.data;
          setRegistrations(list);
        }
      } catch (err) {
        console.error('Error fetching registrations:', err);
      }
    }

    const rows = [];
    const seen = new Set();

    if (Array.isArray(list)) {
      for (const r of list) {
        const name = (r.fullName || '').trim();
        let rawMobile = String(r.mobileNumber || '').replace(/\D/g, '');
        if (rawMobile.startsWith('91') && rawMobile.length === 12) rawMobile = rawMobile.slice(2);
        const mobile = rawMobile.length === 10 ? `91${rawMobile}` : (rawMobile ? `91${rawMobile}` : '');
        if (name && mobile && !seen.has(mobile)) {
          seen.add(mobile);
          rows.push({
            'name': name,
            'mobile(with 91)': mobile
          });
        }
      }
    }

    // Also include claimed prebookings if any are not yet in registrations state
    for (const pb of prebookings) {
      if (pb.isClaimed && pb.devoteeName) {
        const name = pb.devoteeName.trim();
        let rawMobile = String(pb.mobileNumber || '').replace(/\D/g, '');
        if (rawMobile.startsWith('91') && rawMobile.length === 12) rawMobile = rawMobile.slice(2);
        const mobile = rawMobile.length === 10 ? `91${rawMobile}` : (rawMobile ? `91${rawMobile}` : '');
        if (name && mobile && !seen.has(mobile)) {
          seen.add(mobile);
          rows.push({
            'name': name,
            'mobile(with 91)': mobile
          });
        }
      }
    }

    if (rows.length === 0) return toast.error('No registered devotees with valid mobile numbers found.');

    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `registered_devotees_${selectedYear}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Downloaded ${rows.length} registered devotees CSV!`);
  };

  const handleUploadCsv = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const records = results.data.map(row => ({
          aadharNumber: row.AadhaarNumber || row.aadharNumber || row['Aadhaar Number'] || row.MobileNumber || row.mobileNumber,
          formNumber: row.FormNumber || row.formNumber || row['Form Number'],
          devoteeName: row.DevoteeName || row.devoteeName || row.Name || row.name || row['Devotee Name'] || '',
          mobileNumber: row.MobileNumber || row.mobileNumber || row.Mobile || row.mobile || '',
          expiresAt: row.ExpiresAt || row.expiresAt || null
        })).filter(r => r.aadharNumber && r.formNumber);

        if (records.length === 0) {
          return toast.error('No valid records found. Ensure CSV has Aadhaar Number and Form Number columns.');
        }

        try {
          const res = await fetch('/api/admin/prebookings/bulk', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ records, year: selectedYear })
          });
          const data = await res.json();
          if (data.success) {
            toast.success(data.message || `Successfully imported ${data.count || records.length} pre-bookings!`);
            fetchPrebookings(selectedYear);
          } else if (data.hasDuplicates) {
            const conflictPreview = (data.conflicts || []).slice(0, 4).map(c => `• फॉर्म #${c.formNumber}: ${c.reason}`).join('\n');
            const confirmMsg = `${data.message}\n\nतपशील (Preview):\n${conflictPreview}\n\nएकूण ${data.totalConflicts} डुप्लिकेट वगळून उरलेले ${data.validCount} नवीन रेकॉर्ड्स इम्पोर्ट करायचे का?\n(Skip duplicates and import ${data.validCount} valid records?)`;

            if (data.validCount > 0 && window.confirm(confirmMsg)) {
              const retryRes = await fetch('/api/admin/prebookings/bulk', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ records, year: selectedYear, skipDuplicates: true })
              });
              const retryData = await retryRes.json();
              if (retryData.success) {
                toast.success(retryData.message || `Imported ${retryData.count} pre-bookings!`);
                fetchPrebookings(selectedYear);
              } else {
                toast.error(retryData.message || 'Failed to import CSV');
              }
            } else {
              toast.error('इम्पोर्ट रद्द केले. डुप्लिकेट क्रमांक दुरुस्त करून फाईल पुन्हा अपलोड करा.', { duration: 6000 });
            }
          } else {
            toast.error(data.message || 'Failed to import CSV', { duration: 6000 });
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

  const handleUpdateRegistrationEndDate = async (newDate) => {
    try {
      const formattedDate = new Date(newDate).toISOString();
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ key: 'REGISTRATION_END_DATE', value: formattedDate })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Registration End Date updated successfully!');
        setRegistrationEndDate(newDate);
      } else {
        toast.error(data.message || 'Failed to update End Date');
      }
    } catch (err) {
      toast.error('Server error');
    }
  };

  const handleUpdateEventSchedule = async (e) => {
    e.preventDefault();
    try {
      const update = async (key, value) => {
        await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ key, value: value || '' })
        });
      };
      await update('BHANDARA_DATE', eventSchedule.bhandaraDate);
      await update('PADYATRA_START_DATE', eventSchedule.padyatraStartDate);
      toast.success('Padyatra & Bhandara schedule dates updated successfully!');
      fetchSettings();
    } catch (err) {
      toast.error('Failed to update event schedule');
    }
  };

  const handleUpdateSlab = (index, field, value) => {
    const updated = [...feeSlabs];
    updated[index] = { ...updated[index], [field]: value };
    setFeeSlabs(updated);
  };

  const handleAddSlab = () => {
    const newId = `slab-${Date.now()}`;
    setFeeSlabs([
      ...feeSlabs,
      { id: newId, label: `मुदत ${feeSlabs.length + 1}`, until: '', fee: 2000 }
    ]);
  };

  const handleRemoveSlab = (index) => {
    if (feeSlabs.length <= 1) {
      return toast.error('At least one fee slab must remain configured.');
    }
    const updated = feeSlabs.filter((_, idx) => idx !== index);
    setFeeSlabs(updated);
  };

  const handleSaveFeeSlabs = async (e) => {
    e?.preventDefault?.();
    try {
      // Calculate current active fee
      const now = new Date();
      let activeFee = feeSlabs[0]?.fee || 1700;
      const sorted = [...feeSlabs].sort((a, b) => new Date(a.until) - new Date(b.until));
      for (const s of sorted) {
        if (s.until && now <= new Date(s.until)) {
          activeFee = s.fee;
          break;
        }
        activeFee = s.fee;
      }

      await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ key: 'FEE_SLABS', value: JSON.stringify(feeSlabs) })
      });

      await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ key: 'REGISTRATION_FEE', value: String(activeFee) })
      });

      toast.success('Registration fee slabs updated successfully!');
      fetchSettings();
    } catch (err) {
      toast.error('Failed to save fee slabs');
    }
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
    } catch (err) {
      toast.error('Error uploading file');
    }
    setUploading(false);
    setUploadFile(null);
  };

  const handleLogout = async () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminRole');
    try { await fetch('/api/admin/logout', { method: 'POST' }); } catch { }
    window.location.href = '/admin/login';
  };

  const handlePrintSelected = () => {
    if (selectedRegistrations.length === 0) return toast.error('Select at least one registration to print.');
    setPrintConfirmOpen(true);
  };

  const executeBatchPrint = async (markAsPrinted) => {
    if (selectedRegistrations.length === 0) return;
    setPrintConfirmOpen(false);
    setPrintingIDs(true);
    try {
      const res = await fetch('/api/admin/print-ids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          registrationIds: selectedRegistrations,
          markAsPrinted: Boolean(markAsPrinted)
        })
      });
      const data = await res.json();
      if (data.success) {
        // Fetch PDF with Authorization header so protected /uploads/ files always download reliably without 401
        const downloadUrl = data.url;
        const filename = downloadUrl.split('/').pop() || 'Batch_ID_Cards.pdf';
        const fileRes = await fetch(downloadUrl, {
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (!fileRes.ok) {
          throw new Error(`PDF download failed (${fileRes.status})`);
        }
        const pdfBlob = await fileRes.blob();
        const blobUrl = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);

        if (markAsPrinted && Array.isArray(data.printedIds) && data.printedIds.length > 0) {
          const printedSet = new Set(data.printedIds);
          setRegistrations((prev) =>
            prev.map((r) =>
              printedSet.has(r.id)
                ? {
                    ...r,
                    idCardPrinted: true,
                    idCardPrintedAt: data.printedAt || new Date().toISOString(),
                    idCardPrintedBy: data.printedBy || 'Admin'
                  }
                : r
            )
          );
          setSelectedRegistrations([]);
          toast.success(`${data.printedIds.length} ओळखपत्र Printed म्हणून नोंदवले व PDF डाउनलोड सुरू झाले!`);
        } else {
          toast.success('PDF डाउनलोड सुरू झाले (Print status बदललेला नाही).');
        }
      } else {
        toast.error('Failed to generate IDs: ' + data.message);
      }
    } catch (err) {
      toast.error('Error generating IDs');
    }
    setPrintingIDs(false);
  };

  const approvedRegistrations = useMemo(
    () =>
      registrations.filter(
        (r) =>
          r.status === 'Approved' &&
          (r.paymentStatus === 'Completed' || r.paymentStatus === 'Free' || r.formNumber === 0) &&
          Boolean(r.photoUrl && String(r.photoUrl).trim())
      ),
    [registrations]
  );

  const displayedIdCardRegistrations = useMemo(() => {
    if (idCardPrintFilter === 'PRINTED') return approvedRegistrations.filter((r) => Boolean(r.idCardPrinted));
    if (idCardPrintFilter === 'NOT_PRINTED') return approvedRegistrations.filter((r) => !r.idCardPrinted);
    return approvedRegistrations;
  }, [approvedRegistrations, idCardPrintFilter]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRegistrations(displayedIdCardRegistrations.map(r => r.id));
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

  const displayedRegistrations = useMemo(() => {
    if (statusFilter === 'ALL') return registrations;
    return registrations.filter(r => r.status === statusFilter);
  }, [registrations, statusFilter]);

  const regMap = useMemo(() => new Map(registrations.map(r => [r.id, r])), [registrations]);

  const displayedPayments = useMemo(() => {
    if (transactionFilter === 'ALL') return payments;
    if (transactionFilter === 'created' || transactionFilter === 'pending') {
      return payments.filter(p => p.status === 'created');
    }
    return payments.filter(p => p.status === transactionFilter);
  }, [payments, transactionFilter]);

  const registrationsColumns = [
    {
      key: 'formNumber',
      title: 'Form ID',
      searchable: true,
      render: (row) => (
        row.formNumber !== undefined && row.formNumber !== null
          ? <span className="font-semibold text-slate-700">#{row.formNumber}</span>
          : <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200" title="पेमेंट पूर्ण झाल्यावर क्रमांक मिळेल">Unpaid (No ID)</span>
      )
    },
    {
      key: 'fullName',
      title: 'Applicant',
      searchable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.photoUrl ? (
            <img
              src={row.photoUrl}
              alt={row.fullName}
              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0 bg-slate-100"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
              {row.fullName ? row.fullName.charAt(0).toUpperCase() : '?'}
            </div>
          )}
          <div>
            <div className="font-medium text-slate-900 flex items-center gap-1.5">
              <span>{row.fullName}</span>
              {row.marathiName && <span className="text-xs text-slate-500 font-normal">({row.marathiName})</span>}
            </div>
            <div className="text-slate-500 text-xs mt-0.5">{row.mobileNumber || 'No mobile'}</div>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      searchable: true,
      render: (row) => (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${row.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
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
      render: (row) => {
        const isFree = row.formNumber === 0 || (row.formNumber >= 1801 && row.formNumber <= 2100) || row.paymentStatus === 'Free';
        if (isFree) {
          return (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200 inline-flex items-center gap-1">
              <Sparkles size={12} className="text-purple-600" />
              विनामूल्य {row.formNumber === 0 ? '(ॐ)' : '(Free)'}
            </span>
          );
        }
        return (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${row.paymentStatus === 'Completed' || row.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
            {row.paymentStatus === 'Completed' || row.paymentStatus === 'Paid' ? 'Paid (पूर्ण)' : (row.paymentStatus || 'Pending')}
          </span>
        );
      }
    },
    {
      key: 'idCardPrinted',
      title: 'ID Print',
      render: (row) =>
        row.idCardPrinted ? (
          <div className="inline-flex flex-col">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 w-fit">
              <CheckCircle2 size={12} className="text-emerald-600" />
              Printed
            </span>
            {row.idCardPrintedAt && (
              <span className="text-[10px] text-slate-400 mt-0.5">
                {new Date(row.idCardPrintedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
            <Clock size={12} className="text-slate-400" />
            Not Printed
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
            className="text-slate-700 border-slate-200 hover:bg-slate-100 h-8 rounded-lg"
            onClick={() => setViewingRegistration(row)}
          >
            <Eye size={14} className="mr-1" /> View
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300 h-8 rounded-lg"
            onClick={() => setEditingRegistration(row)}
          >
            <Edit size={14} className="mr-1" /> Edit
          </Button>
          {Number(row.formNumber) !== 0 && (
            <Button
              size="sm"
              variant="outline"
              className="text-amber-700 border-amber-200 hover:bg-amber-50 hover:border-amber-300 h-8 rounded-lg"
              onClick={() => handleOpenChangeFormNoModal(row.formNumber)}
              title="Change or Swap Devotee ID / Form Number"
            >
              <ArrowLeftRight size={14} className="mr-1" /> Change ID
            </Button>
          )}
          {Number(row.formNumber) !== 0 && row.fullName !== 'Volunteer Reserved' && (
            <Button
              size="sm"
              variant="outline"
              className="text-rose-700 border-rose-200 hover:bg-rose-50 hover:border-rose-300 h-8 rounded-lg"
              onClick={() => {
                setFocusDocRegId(row.id);
                navigate('/admin/dashboard/documents');
              }}
              title="Inspect documents & request Aadhaar/Photo re-upload via Marathi WhatsApp"
            >
              <FileText size={14} className="mr-1" /> Docs / Re-upload
            </Button>
          )}
          {row.status !== 'Approved' && row.fullName !== 'Volunteer Reserved' && (
            <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 h-8 rounded-lg" onClick={() => updateStatus(row.id, 'Approved')}>Approve</Button>
          )}
          {row.status !== 'Rejected' && row.status !== 'Approved' && (
            <Button size="sm" variant="outline" className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300 h-8 rounded-lg" onClick={() => updateStatus(row.id, 'Rejected')}>Reject</Button>
          )}
          {row.status === 'Approved' && row.paymentStatus !== 'Completed' && row.mobileNumber && (
            <Button
              size="sm"
              variant="outline"
              className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300 h-8 rounded-lg ml-2"
              onClick={() => handleResendPaymentLink(row.id)}
            >
              <Send size={14} className="mr-1" /> Resend Link
            </Button>
          )}
          {row.status !== 'Rejected' && row.paymentStatus !== 'Completed' && row.fullName !== 'Volunteer Reserved' && (
            <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white h-8 rounded-lg ml-2 cursor-pointer" onClick={() => handleOpenCashModal(row)}>
              Collect Cash
            </Button>
          )}
          {(row.paymentStatus === 'Completed' || row.otherUrl) && (
            <a
              href={row.formNumber ? `/uploads/ID_Card_${row.formNumber}.pdf` : row.otherUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center h-8 px-3 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors text-xs font-medium ml-2 border border-indigo-100"
            >
              <ExternalLink size={14} className="mr-1.5" /> ID Card
            </a>
          )}
          <Button
            size="sm"
            variant="outline"
            className="text-amber-700 border-amber-200 hover:bg-amber-50 h-8 rounded-lg ml-2 cursor-pointer"
            onClick={() => navigate('/admin/studio')}
            title="ओळखपत्र स्टुडिओमध्ये उघडा"
          >
            <Sparkles size={13} className="mr-1 text-amber-500" /> Studio ID
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300 h-8 rounded-lg ml-2"
            onClick={() => handleDownloadFormPdf(row.id)}
          >
            Form PDF
          </Button>
        </div>
      )
    }
  ];

  const idCardsColumns = [
    {
      key: 'select',
      title: <input type="checkbox" checked={displayedIdCardRegistrations.length > 0 && displayedIdCardRegistrations.every(r => selectedRegistrations.includes(r.id))} onChange={handleSelectAll} className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer" />,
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
      render: (row) => (
        row.formNumber !== undefined && row.formNumber !== null
          ? <span className="font-semibold text-slate-700">#{row.formNumber}</span>
          : <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200" title="पेमेंट पूर्ण झाल्यावर क्रमांक मिळेल">Unpaid (No ID)</span>
      )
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
    },
    {
      key: 'paymentStatus',
      title: 'Payment Status',
      searchable: true,
      render: (row) => {
        const isFree = row.formNumber === 0 || (row.formNumber >= 1801 && row.formNumber <= 2100) || row.paymentStatus === 'Free';
        if (isFree) {
          return (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200 inline-flex items-center gap-1">
              <Sparkles size={12} className="text-purple-600" />
              Free {row.formNumber === 0 ? '(ॐ)' : ''}
            </span>
          );
        }
        return (
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${row.paymentStatus === 'Completed' || row.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            {row.paymentStatus === 'Completed' || row.paymentStatus === 'Paid' ? 'Paid' : (row.paymentStatus || 'Pending')}
          </span>
        );
      }
    },
    {
      key: 'idCardPrinted',
      title: 'Print Status',
      render: (row) =>
        row.idCardPrinted ? (
          <div className="inline-flex flex-col">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 w-fit">
              <CheckCircle2 size={12} className="text-emerald-600" />
              Printed
            </span>
            {row.idCardPrintedAt && (
              <span className="text-[10px] text-slate-400 mt-0.5">
                {new Date(row.idCardPrintedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                {row.idCardPrintedBy ? ` • ${row.idCardPrintedBy}` : ''}
              </span>
            )}
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock size={12} className="text-amber-600" />
            Not Printed
          </span>
        )
    }
  ];

  const prebookingsColumns = [
    {
      key: 'formNumber',
      title: 'Locked Form No',
      render: (row) => (
        <span className="font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-md text-xs">
          #{row.formNumber}
        </span>
      )
    },
    {
      key: 'devoteeName',
      title: 'Devotee / Holder',
      searchable: true,
      render: (row) => (
        <span className="font-semibold text-slate-800">
          {row.devoteeName || '—'}
        </span>
      )
    },
    {
      key: 'mobileNumber',
      title: 'Mobile No',
      searchable: true,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-slate-700">
          {row.mobileNumber ? (
            <a href={`tel:${row.mobileNumber}`} className="hover:text-indigo-600 hover:underline">
              {row.mobileNumber}
            </a>
          ) : '—'}
        </span>
      )
    },
    {
      key: 'aadharNumber',
      title: 'Aadhaar Card No',
      searchable: true,
      render: (row) => {
        const isDummy = String(row.aadharNumber).startsWith('PENDING_');
        if (isDummy) {
          return (
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                <AlertCircle size={13} className="text-amber-600" />
                {row.aadharNumber} (Dummy/Pending)
              </span>
              <button
                type="button"
                onClick={() => handleOpenEditPrebooking(row)}
                className="text-xs text-indigo-600 hover:text-indigo-800 underline font-semibold cursor-pointer ml-1"
                title="Update Real Aadhaar Card"
              >
                + आधार टाका
              </button>
            </div>
          );
        }
        return (
          <span className="font-mono text-xs font-bold text-slate-800 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
            {row.aadharNumber}
          </span>
        );
      }
    },
    { key: 'year', title: 'Year' },
    {
      key: 'status',
      title: 'Reservation Status',
      render: (row) => {
        if (row.isClaimed) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <CheckCircle2 size={12} /> Claimed / नोंदणी पूर्ण
            </span>
          );
        }
        if (row.isExpired) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200" title="मुदत संपल्यामुळे हा नंबर रेग्युलर नोंदणीसाठी खुला झाला आहे">
              <Clock size={12} className="text-slate-400" /> Expired / Released
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200" title="हा नंबर आधारधारकासाठी राखीव व सुरक्षित आहे">
            <Lock size={12} className="text-amber-600" /> Active Lock / राखीव
          </span>
        );
      }
    },
    {
      key: 'expiresAt',
      title: 'Valid Until',
      render: (row) => {
        const isCustom = Boolean(row.expiresAt);
        const exp = row.expiresAt || reservationExpiryDate;
        if (!exp) {
          return (
            <button
              type="button"
              onClick={() => handleOpenEditPrebooking(row)}
              className="group inline-flex items-center gap-1 text-xs text-slate-400 hover:text-indigo-600 italic cursor-pointer transition-colors"
              title="वैधता बदलण्यासाठी क्लिक करा (Click to edit Valid Until)"
            >
              <span>No expiry (कायमस्वरूपी)</span>
              <Edit size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          );
        }
        const d = new Date(exp);
        return (
          <button
            type="button"
            onClick={() => handleOpenEditPrebooking(row)}
            className={`group inline-flex items-center gap-1 text-xs font-mono cursor-pointer transition-colors ${new Date() > d ? 'text-slate-400 line-through hover:text-indigo-600' : (isCustom ? 'text-indigo-700 font-bold hover:text-indigo-900' : 'text-slate-700 font-medium hover:text-indigo-600')}`}
            title={isCustom ? 'Custom expiry — क्लिक करून बदला' : 'Global expiry — वैयक्तिक मुदत देण्यासाठी क्लिक करा'}
          >
            <span>{d.toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })}</span>
            {isCustom && <span className="text-[10px] font-sans px-1 py-0.5 rounded bg-indigo-50 text-indigo-700 no-underline">Custom</span>}
            <Edit size={11} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          </button>
        );
      }
    },
    {
      key: 'actions',
      title: 'Action',
      sortable: false,
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 h-8 w-8 cursor-pointer rounded-lg"
            onClick={() => handleOpenEditPrebooking(row)}
            title="Edit Aadhaar / Details (आधार बदला)"
          >
            <Edit size={15} />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 h-8 w-8 cursor-pointer rounded-lg"
            onClick={() => handleDeletePrebooking(row.id)}
            title="Release / Delete number"
          >
            <Trash2 size={15} />
          </Button>
        </div>
      )
    }
  ];

  const transactionsColumns = [
    {
      key: 'formNumber',
      title: 'Form No',
      searchable: true,
      render: (row) => (
        <span className="font-mono text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg inline-block">
          #{row.formNumber || row.registrationId}
        </span>
      )
    },
    {
      key: 'devoteeName',
      title: 'Devotee Name',
      searchable: true,
      render: (row) => (
        <div>
          <span className="font-bold text-slate-800 text-sm block">
            {row.devoteeName || '—'}
          </span>
          {row.marathiName && (
            <span className="text-xs text-slate-500 font-medium block">
              ({row.marathiName})
            </span>
          )}
          {row.mobileNumber && (
            <span className="text-[11px] text-slate-400 font-mono block">
              📞 {row.mobileNumber}
            </span>
          )}
        </div>
      )
    },
    {
      key: 'txnId',
      title: 'Txn ID / Mode',
      searchable: true,
      render: (row) => (
        <div>
          <span className="font-mono text-xs text-slate-800 font-bold block">
            {row.paymentMode === 'Cash'
              ? 'Cash'
              : row.paymentMode === 'Coupon'
                ? `Coupon (${row.couponCode || 'FREE'})`
                : (row.razorpayPaymentId || row.razorpayOrderId || 'Pending')}
          </span>
          <span className="text-[11px] text-slate-500 font-normal">
            Mode: {row.paymentMode || 'Razorpay'}
          </span>
        </div>
      )
    },
    {
      key: 'amount',
      title: 'Amount',
      render: (row) => (
        <span className="font-bold text-slate-900 text-sm">
          ₹{row.amount}
        </span>
      )
    },
    {
      key: 'status',
      title: 'Status',
      searchable: true,
      render: (row) => (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${row.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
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
    },
    {
      key: 'collectorName',
      title: 'Collector',
      render: (row) => (
        <div>
          {row.collectorName ? (
            <span className="text-xs text-emerald-700 font-medium block">
              {row.collectorName}
            </span>
          ) : (
            <span className="text-xs text-slate-400">Online</span>
          )}
          <span className="text-[10px] text-indigo-500 font-mono block">
            Reg #{row.registrationId}
          </span>
        </div>
      )
    }
  ];

  const defaultersColumns = [
    {
      key: 'aadharNumber',
      title: 'Aadhaar Number',
      searchable: true,
      render: (row) => <span className="font-mono font-bold text-slate-900 tracking-wider">{row.aadharNumber}</span>
    },
    {
      key: 'name',
      title: 'Devotee Name',
      searchable: true,
      render: (row) => <span className="font-semibold text-slate-800">{row.name || '—'}</span>
    },
    {
      key: 'reason',
      title: 'Reason / Remarks',
      render: (row) => <span className="text-rose-700 text-xs font-medium">{row.reason || 'Blocked by Admin'}</span>
    },
    {
      key: 'addedBy',
      title: 'Blocked By',
      render: (row) => <span className="text-slate-500 text-xs">{row.addedBy || 'Admin'}</span>
    },
    {
      key: 'createdAt',
      title: 'Date Added',
      render: (row) => <span className="text-slate-500 text-xs">{new Date(row.createdAt).toLocaleDateString()}</span>
    },
    {
      key: 'actions',
      title: 'Action',
      sortable: false,
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          className="text-rose-600 border-rose-200 hover:bg-rose-50 h-8 rounded-lg cursor-pointer"
          onClick={() => handleDeleteDefaulter(row.id)}
        >
          <Trash2 size={13} className="mr-1" /> Unblock
        </Button>
      )
    }
  ];

  const displayedAttendanceRegistrations = useMemo(() => {
    let list = attendanceData.registrations || [];
    if (attendanceSearch) {
      const q = attendanceSearch.toLowerCase();
      list = list.filter(r =>
        (r.fullName && r.fullName.toLowerCase().includes(q)) ||
        (r.formNumber && String(r.formNumber).includes(q)) ||
        (r.mobileNumber && r.mobileNumber.includes(q)) ||
        (r.idNumber && r.idNumber.includes(q))
      );
    }
    if (attendanceFilter === 'PRESENT') {
      list = list.filter(r => attendanceData.attendanceMap[r.id] === 'Present');
    } else if (attendanceFilter === 'ABSENT') {
      list = list.filter(r => !attendanceData.attendanceMap[r.id] || attendanceData.attendanceMap[r.id] === 'Absent');
    }
    return list;
  }, [attendanceData, attendanceSearch, attendanceFilter]);

  const attendanceStats = useMemo(() => {
    const total = (attendanceData.registrations || []).length;
    let present = 0;
    (attendanceData.registrations || []).forEach(r => {
      if (attendanceData.attendanceMap[r.id] === 'Present') present++;
    });
    const absent = total - present;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, percentage };
  }, [attendanceData]);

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
    { name: 'Documents', id: 'documents', icon: FileText },
    { name: 'Kit Delivery', id: 'kit-delivery', icon: PackageCheck },
    { name: 'Attendance', id: 'attendance', icon: Calendar },
    { name: 'Transactions', id: 'transactions', icon: Ticket },
    { name: 'ID Cards', id: 'idcards', icon: Badge },
    { name: 'ID Card Studio', id: 'idcard-studio', icon: Sparkles },
    { name: 'Drivers & Helpers', id: 'drivers-helpers', icon: Truck },
    { name: 'Pre-Bookings', id: 'prebookings', icon: Lock },
    { name: 'Defaulters', id: 'defaulters', icon: ShieldAlert },
    { name: 'Coupons', id: 'coupons', icon: Ticket },
    { name: 'Form Builder', id: 'formBuilder', icon: ClipboardList },
    { name: 'Users & PINs', id: 'users-pins', icon: KeyRound },
    { name: 'Settings', id: 'settings', icon: SettingsIcon },
  ];

  if (adminRole === 'AttendanceTaker') {
    navigation = [
      { name: 'Attendance Scanner', id: 'attendance', icon: Calendar }
    ];
  } else if (adminRole === 'Cashier') {
    navigation = [
      { name: 'New Cash Reg.', id: 'cash-registration', icon: ClipboardList }
    ];
  }

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-50 flex flex-col md:flex-row font-sans">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 md:h-full md:overflow-y-auto">
        <div className="p-5 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl p-2 shadow-sm flex items-center justify-center shrink-0">
              <img src="/shri_saibhajan_logo.png" alt="Shri Saibhajan Logo" className="h-10 w-auto object-contain" />
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-black text-white leading-tight truncate">श्री साईभजन</div>
              <div className="text-[10px] font-semibold text-slate-400">Admin Portal</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'idcard-studio') {
                    navigate('/admin/studio');
                  } else {
                    navigate(`/admin/dashboard/${item.id}`);
                  }
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer ${isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20'
                    : item.id === 'idcard-studio'
                      ? 'text-amber-300 hover:bg-slate-800 hover:text-amber-200 bg-amber-500/10 border border-amber-500/20'
                      : 'hover:bg-slate-800 hover:text-white'
                  }`}
              >
                <Icon size={20} className={isActive ? "text-indigo-200" : item.id === 'idcard-studio' ? "text-amber-400" : "text-slate-400"} />
                <span className="font-medium">{item.name}</span>
                {item.id === 'idcard-studio' && (
                  <span className="ml-auto text-[9px] font-bold bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                    Studio
                  </span>
                )}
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
      <main className="flex-1 p-4 md:p-8 overflow-y-auto min-h-screen md:min-h-0 md:h-full flex flex-col">
        <div className="max-w-6xl mx-auto space-y-8 w-full flex-1 flex flex-col">

          <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
                  {navigation.find(n => n.id === activeTab)?.name || 'Attendance Scanner'}
                </h2>
                {adminRole === 'AttendanceTaker' && (
                  <span className="bg-amber-100 text-amber-800 text-xs font-black px-2.5 py-1 rounded-lg border border-amber-200 uppercase tracking-wide">
                    Attendance Taker
                  </span>
                )}
                {adminRole === 'Cashier' && (
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-1 rounded-lg border border-emerald-200 uppercase tracking-wide">
                    Cashier (Cash Desk)
                  </span>
                )}
              </div>
              <p className="text-slate-500 mt-1">
                {adminRole === 'AttendanceTaker'
                  ? 'Padyatra Pilgrim QR Check-in & Live Scanner'
                  : adminRole === 'Cashier'
                    ? 'Cash Registration Desk • New Devotee Entry'
                    : 'Manage and oversee the platform operations.'}
              </p>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">

                {/* Total Registrations */}
                <Card
                  onClick={() => navigate('/admin/dashboard/registrations')}
                  className="group border-none shadow-lg shadow-slate-200/50 hover:shadow-xl hover:-translate-y-0.5 transition-all bg-white/60 backdrop-blur-xl cursor-pointer"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Regs (एकूण)</p>
                        <p className="text-4xl font-extrabold text-slate-800 mt-2">{stats.totalRegistrations || 0}</p>
                        <p className="text-[11px] text-blue-600 font-bold mt-1.5 flex items-center gap-1 group-hover:underline">
                          सर्व नोंदणी पाहा →
                        </p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center transition-transform group-hover:scale-110">
                        <Users className="text-blue-600" size={24} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Paid Registrations */}
                <Card
                  onClick={() => {
                    setTransactionFilter('paid');
                    navigate('/admin/dashboard/transactions');
                  }}
                  className="group border-none shadow-lg shadow-emerald-200/50 hover:shadow-xl hover:-translate-y-0.5 transition-all bg-white/60 backdrop-blur-xl border-l-4 border-l-emerald-500 cursor-pointer"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle2 size={16} className="text-emerald-600" />
                          शुल्क भरलेले (Paid)
                        </p>
                        <p className="text-4xl font-extrabold text-emerald-600 mt-2">{stats.paidRegistrations || 0}</p>
                        <p className="text-[11px] text-emerald-700 font-bold mt-1.5 flex items-center gap-1 group-hover:underline">
                          {stats.paidRegistrations || 0} भाविक जमा →
                        </p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center transition-transform group-hover:scale-110">
                        <CreditCard className="text-emerald-600" size={24} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Free / Om Dedicated Registrations */}
                <Card
                  onClick={() => {
                    setStatusFilter('ALL');
                    setSearchTerm('0');
                    navigate('/admin/dashboard/registrations');
                  }}
                  className="group border-none shadow-lg shadow-purple-200/50 hover:shadow-xl hover:-translate-y-0.5 transition-all bg-white/60 backdrop-blur-xl border-l-4 border-l-purple-500 cursor-pointer"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-purple-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles size={16} className="text-purple-600" />
                          विनामूल्य (Free / ॐ)
                        </p>
                        <p className="text-4xl font-extrabold text-purple-600 mt-2">{stats.freeRegistrations ?? 1}</p>
                        <p className="text-[11px] text-purple-700 font-bold mt-1.5 flex items-center gap-1 group-hover:underline">
                          फॉर्म ० (ॐ समर्पित) →
                        </p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center transition-transform group-hover:scale-110">
                        <Sparkles className="text-purple-600" size={24} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Pending Payment Registrations */}
                <Card
                  onClick={() => {
                    setTransactionFilter('created');
                    navigate('/admin/dashboard/transactions');
                  }}
                  className="group border-none shadow-lg shadow-amber-200/50 hover:shadow-xl hover:-translate-y-0.5 transition-all bg-white/60 backdrop-blur-xl border-l-4 border-l-amber-500 cursor-pointer"
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-amber-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Clock size={16} className="text-amber-600" />
                          शुल्क बाकी (Pending)
                        </p>
                        <p className="text-4xl font-extrabold text-amber-600 mt-2">{stats.pendingPaymentRegistrations ?? stats.pendingRegistrations ?? 0}</p>
                        <p className="text-[11px] text-amber-800 font-bold mt-1.5 flex items-center gap-1 group-hover:underline">
                          बाकी व्यवहार पाहा →
                        </p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center transition-transform group-hover:scale-110">
                        <Clock className="text-amber-600" size={24} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Total Revenue */}
                <Card
                  onClick={() => {
                    setTransactionFilter('paid');
                    navigate('/admin/dashboard/transactions');
                  }}
                  className="group border-none shadow-lg shadow-slate-200/50 hover:shadow-xl hover:-translate-y-0.5 transition-all bg-white/60 backdrop-blur-xl ring-1 ring-indigo-50 cursor-pointer"
                >
                  <CardContent className="p-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-indigo-100 uppercase tracking-wider">Total Revenue (एकूण जमा)</p>
                        <p className="text-4xl font-extrabold mt-2">₹{(stats.totalRevenue || 0).toLocaleString('en-IN')}</p>
                        <p className="text-[11px] text-indigo-100 font-bold mt-1.5 flex items-center gap-1 group-hover:underline">
                          {stats.paidRegistrations || 0} भाविक × ₹1,700 →
                        </p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center transition-transform group-hover:scale-110">
                        <CreditCard className="text-white" size={24} />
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
              {/* Status Quick Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'ALL', label: 'All Registrations', count: registrations.length },
                  { id: 'Pending Approval', label: 'Pending Approval', count: registrations.filter(r => r.status === 'Pending Approval').length },
                  { id: 'Approved', label: 'Approved', count: registrations.filter(r => r.status === 'Approved').length },
                  { id: 'Rejected', label: 'Rejected', count: registrations.filter(r => r.status === 'Rejected').length },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setStatusFilter(item.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${statusFilter === item.id
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                  >
                    {item.label} <span className="ml-1.5 opacity-75 font-normal">({item.count})</span>
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="p-12 text-center text-slate-500 bg-white rounded-2xl shadow-sm border border-slate-100">Loading registrations...</div>
              ) : (
                <DataTable
                  title="Participant Registrations"
                  description="View all form submissions and approve or reject participants."
                  action={
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      <Button
                        onClick={() => handleOpenChangeFormNoModal('')}
                        variant="outline"
                        className="h-11 rounded-xl px-5 border-amber-300 bg-amber-50/50 hover:bg-amber-100 text-amber-900 font-bold w-full sm:w-auto shadow-sm"
                      >
                        <ArrowLeftRight className="mr-2 h-4 w-4 text-amber-700" /> Change / Swap ID
                      </Button>
                      <Button onClick={handleExportCSV} variant="outline" className="h-11 rounded-xl px-6 border-slate-200 hover:bg-slate-50 w-full sm:w-auto shadow-sm">
                        <Download className="mr-2 h-4 w-4" /> Export CSV
                      </Button>
                      <Button onClick={handleNewVolunteer} className="bg-indigo-600 hover:bg-indigo-700 h-11 rounded-xl px-6 shadow-md shadow-indigo-200 w-full sm:w-auto">
                        <Plus className="mr-2 h-4 w-4" /> New Volunteer
                      </Button>
                    </div>
                  }
                  columns={registrationsColumns}
                  data={displayedRegistrations}
                  searchPlaceholder="Search by name, phone, or form ID..."
                  emptyMessage="No registrations found for this filter."
                />
              )}
            </div>
          )}

          {/* DOCUMENT VERIFICATION TAB */}
          {activeTab === 'documents' && (
            <DocumentVerificationPanel
              registrations={registrations}
              token={token}
              onUpdated={() => fetchRegistrations(selectedYear)}
              initialRegistrationId={focusDocRegId}
              onClearInitial={() => setFocusDocRegId(null)}
            />
          )}

          {/* KIT DELIVERY TAB */}
          {activeTab === 'kit-delivery' && (
            <KitDeliveryScanner selectedYear={selectedYear} token={token} />
          )}

          {/* ATTENDANCE TAB */}
          {activeTab === 'attendance' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

              {/* QR Scanner Component with Front-Camera Default */}
              <AttendanceScanner
                selectedYear={selectedYear}
                token={token}
                currentDay={attendanceDay}
                currentSession={attendanceSession}
                onDayChange={(d) => {
                  setAttendanceDay(d);
                  fetchAttendance(d, attendanceSession, selectedYear);
                }}
                onSessionChange={(s) => {
                  setAttendanceSession(s);
                  fetchAttendance(attendanceDay, s, selectedYear);
                }}
                onAttendanceMarked={(reg, day, session) => {
                  if (day === attendanceDay && session === attendanceSession) {
                    setAttendanceData(prev => ({
                      ...prev,
                      attendanceMap: {
                        ...prev.attendanceMap,
                        [reg.id]: 'Present'
                      }
                    }));
                  }
                }}
                totalDays={Number(attendanceData.totalDays) || 10}
                autoOpen={adminRole === 'AttendanceTaker'}
              />

              {/* Day & Session Selector Pills */}
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                    <span className="text-xs font-bold uppercase text-slate-500 mr-1 flex items-center gap-1 shrink-0">
                      <Calendar size={14} className="text-indigo-600" /> Day:
                    </span>
                    {Array.from({ length: Number(attendanceData.totalDays) || 10 }, (_, i) => i + 1).map(day => (
                      <button
                        key={day}
                        onClick={() => {
                          setAttendanceDay(day);
                          fetchAttendance(day, attendanceSession, selectedYear);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${attendanceDay === day
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                      >
                        Day {day}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
                    <span className="text-[11px] font-bold text-slate-500 uppercase px-1.5">Session:</span>
                    <button
                      onClick={() => {
                        setAttendanceSession('Morning');
                        fetchAttendance(attendanceDay, 'Morning', selectedYear);
                      }}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${attendanceSession === 'Morning'
                          ? 'bg-amber-500 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      <Sun size={13} /> Morning (सकाळ)
                    </button>
                    <button
                      onClick={() => {
                        setAttendanceSession('Evening');
                        fetchAttendance(attendanceDay, 'Evening', selectedYear);
                      }}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${attendanceSession === 'Evening'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      <Moon size={13} /> Evening (संध्याकाळ)
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => window.open('/attendance-scanner', '_blank')}
                    className="h-10 rounded-xl px-4 bg-orange-600 hover:bg-orange-700 text-xs font-bold text-white shadow-sm cursor-pointer flex items-center gap-1.5"
                    title="Open dedicated full-screen kiosk scanner"
                  >
                    <ExternalLink size={14} /> Open Scanner in Separate Window ↗
                  </Button>
                  <Button
                    onClick={handleExportAttendanceCsv}
                    variant="outline"
                    className="h-10 rounded-xl px-4 border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-sm cursor-pointer"
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5" /> Export All Days CSV
                  </Button>
                </div>
              </div>

              {/* Attendance Quick Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Pilgrims</span>
                  <span className="text-2xl font-black text-slate-800 mt-1 block">{attendanceStats.total}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">
                    Present (Day {attendanceDay} • {attendanceSession === 'Morning' ? 'सकाळ' : 'संध्याकाळ'})
                  </span>
                  <span className="text-2xl font-black text-emerald-600 mt-1 block">{attendanceStats.present}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                  <span className="text-xs font-bold text-rose-500 uppercase tracking-wider block">
                    Absent (Day {attendanceDay} • {attendanceSession === 'Morning' ? 'सकाळ' : 'संध्याकाळ'})
                  </span>
                  <span className="text-2xl font-black text-rose-600 mt-1 block">{attendanceStats.absent}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">Attendance Rate</span>
                  <span className="text-2xl font-black text-indigo-600 mt-1 block">{attendanceStats.percentage}%</span>
                </div>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <Input
                    placeholder="Search name, form #, Aadhaar..."
                    value={attendanceSearch}
                    onChange={e => setAttendanceSearch(e.target.value)}
                    className="pl-10 bg-slate-50 border-slate-200 h-10 rounded-xl text-xs"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {[
                    { id: 'ALL', label: `All (${attendanceStats.total})` },
                    { id: 'PRESENT', label: `Present (${attendanceStats.present})` },
                    { id: 'ABSENT', label: `Absent (${attendanceStats.absent})` }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setAttendanceFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${attendanceFilter === f.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Attendance Table */}
              {attendanceLoading ? (
                <div className="p-12 text-center text-slate-500 bg-white rounded-2xl shadow-sm border border-slate-100">
                  Loading attendance for Day {attendanceDay} ({attendanceSession === 'Morning' ? 'Morning / सकाळ' : 'Evening / संध्याकाळ'})...
                </div>
              ) : displayedAttendanceRegistrations.length === 0 ? (
                <div className="p-12 text-center text-slate-400 bg-white rounded-2xl shadow-sm border border-slate-100">
                  No pilgrims found matching search criteria.
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <tr>
                          <th className="py-3.5 px-4">Form #</th>
                          <th className="py-3.5 px-4">Padyatri</th>
                          <th className="py-3.5 px-4">Mobile & Aadhaar</th>
                          <th className="py-3.5 px-4">Blood Group</th>
                          <th className="py-3.5 px-4 text-center">Day {attendanceDay} ({attendanceSession === 'Morning' ? 'सकाळ' : 'संध्याकाळ'}) Status</th>
                          <th className="py-3.5 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {displayedAttendanceRegistrations.map(r => {
                          const isPresent = attendanceData.attendanceMap[r.id] === 'Present';
                          return (
                            <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3 px-4 font-mono font-bold text-indigo-600">
                                #{r.formNumber !== undefined ? r.formNumber : r.id}
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  {r.photoUrl ? (
                                    <img src={r.photoUrl} alt="" className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0" />
                                  ) : (
                                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center text-xs shrink-0">
                                      {r.fullName?.charAt(0) || 'P'}
                                    </div>
                                  )}
                                  <div>
                                    <span className="font-semibold text-slate-900 block leading-tight">{r.fullName}</span>
                                    {r.marathiName && <span className="text-[11px] text-slate-500">{r.marathiName}</span>}
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-600">
                                <div>{r.mobileNumber || '—'}</div>
                                <div className="font-mono text-slate-400">{r.idNumber || '—'}</div>
                              </td>
                              <td className="py-3 px-4">
                                <span className="inline-block px-2 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-600">
                                  {r.bloodGroup || 'N/A'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-center">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${isPresent
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                                  }`}>
                                  {isPresent ? '✓ Present' : '✗ Absent'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                {isPresent ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleMarkAttendance(r.id, 'Absent')}
                                    className="text-xs h-8 text-rose-600 border-rose-200 hover:bg-rose-50 rounded-lg cursor-pointer"
                                  >
                                    Mark Absent
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    onClick={() => handleMarkAttendance(r.id, 'Present')}
                                    className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                                  >
                                    Mark Present
                                  </Button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TRANSACTIONS TAB */}
          {activeTab === 'transactions' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Transactions Status Quick Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'ALL', label: 'All Transactions', count: payments.length },
                  { id: 'paid', label: 'शुल्क भरलेले (Paid)', count: payments.filter(p => p.status === 'paid').length },
                  { id: 'created', label: 'शुल्क बाकी (Pending / Created)', count: payments.filter(p => p.status === 'created').length },
                  { id: 'failed', label: 'अयशस्वी (Failed)', count: payments.filter(p => p.status === 'failed').length },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setTransactionFilter(item.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${transactionFilter === item.id
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                  >
                    {item.label} <span className="ml-1.5 opacity-80 font-normal">({item.count})</span>
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="p-12 text-center text-slate-500 bg-white rounded-2xl shadow-sm border border-slate-100">Loading transactions...</div>
              ) : (
                <DataTable
                  title="Razorpay Transactions"
                  description="View all initiated and completed payments."
                  columns={transactionsColumns}
                  data={displayedPayments.map(p => {
                    const reg = p.Registration || regMap.get(p.registrationId);
                    return {
                      ...p,
                      formNumber: reg?.formNumber !== undefined && reg?.formNumber !== null ? reg.formNumber : p.registrationId,
                      devoteeName: reg?.fullName || '—',
                      marathiName: reg?.marathiName || '',
                      mobileNumber: reg?.mobileNumber || '',
                      txnId: p.paymentMode === 'Cash' ? 'Cash' : (p.razorpayPaymentId || p.razorpayOrderId || 'Pending')
                    };
                  })}
                  searchPlaceholder="Search transactions by Form No, Devotee Name, Txn ID..."
                  emptyMessage="No transactions found."
                />
              )}
            </div>
          )}

          {/* ID CARDS BATCH PRINTING TAB */}
          {activeTab === 'idcards' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

              {/* Studio Launch Hero Banner */}
              <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-indigo-900 rounded-2xl p-6 text-white shadow-xl shadow-orange-950/20 flex flex-col md:flex-row items-center justify-between gap-6 border border-amber-400/30">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-20 rounded-xl overflow-hidden border-2 border-white/40 shadow-lg shrink-0 bg-white/10 flex items-center justify-center p-1">
                    <img src="/id_2026_front.jpg" alt="ID Card Template" className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-xs font-bold mb-1.5 backdrop-blur-md text-amber-200 border border-white/20">
                      <Sparkles size={13} className="text-amber-300" />
                      Visual Designer & Live Studio
                    </div>
                    <h2 className="text-xl font-extrabold text-white tracking-wide">
                      ओळखपत्र स्टुडिओ (ID Card Studio & Designer)
                    </h2>
                    <p className="text-xs text-white/85 mt-1 max-w-xl leading-relaxed">
                      फोटो, पदयात्री क्रमांक, नाव, रक्तगट आणि QR कोड यांचे स्थान थेट ड्रॅग-अँड-ड्रॉप करून बदला. थेट प्रिव्ह्यू, एक-क्लिक PNG डाऊनलोड व प्रिंट करा.
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => navigate('/admin/studio')}
                  className="bg-white hover:bg-amber-50 text-slate-950 font-bold px-6 h-11 rounded-xl shadow-lg shrink-0 cursor-pointer text-sm transition-transform hover:scale-105"
                >
                  <Sparkles size={16} className="mr-2 text-amber-600" />
                  स्टुडिओ उघडा (Open Studio)
                </Button>
              </div>

              {/* Print Status Quick Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'ALL', label: 'All Approved', count: approvedRegistrations.length },
                  { id: 'NOT_PRINTED', label: 'Not Printed', count: approvedRegistrations.filter(r => !r.idCardPrinted).length },
                  { id: 'PRINTED', label: 'Printed', count: approvedRegistrations.filter(r => Boolean(r.idCardPrinted)).length },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setIdCardPrintFilter(item.id);
                      setSelectedRegistrations([]);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      idCardPrintFilter === item.id
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {item.label} <span className="ml-1.5 opacity-80 font-normal">({item.count})</span>
                  </button>
                ))}
              </div>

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
                      className="bg-indigo-600 hover:bg-indigo-700 h-11 rounded-xl px-6 shadow-md shadow-indigo-200 w-full sm:w-auto text-white disabled:opacity-50 cursor-pointer"
                    >
                      <Printer className="mr-2 h-4 w-4" />
                      {printingIDs ? 'Generating PDF...' : `Print Selected (${selectedRegistrations.length})`}
                    </Button>
                  }
                  columns={idCardsColumns}
                  data={displayedIdCardRegistrations}
                  searchPlaceholder="Search approved participants..."
                  emptyMessage="No registrations match this filter for this year."
                />
              )}
            </div>
          )}

          {/* DRIVERS & HELPERS TAB (FIXED 1801-2000) */}
          {activeTab === 'drivers-helpers' && (
            <DriversHelpersPanel
              token={token}
              selectedYear={selectedYear}
              onRefreshAll={fetchAllData}
            />
          )}

          {/* PREBOOKINGS TAB */}
          {activeTab === 'prebookings' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* RESERVATION EXPIRY & AUTO-RELEASE BANNER */}
              <Card className="border-none shadow-sm shadow-slate-200/50 border border-slate-100 bg-white overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-amber-50 to-orange-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <Clock className="text-amber-600" size={18} />
                      आरक्षण मुदत व ऑटो-रिलीज नियंत्रण (Reservation Expiry & Auto-Release Cutoff)
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                      या मुदतीपर्यंत राखीव नंबर संबंधित आधारधारकांसाठी सुरक्षित राहतील. मुदत संपताच न घेतलेले नंबर आपोआप <strong>रेग्युलर नोंदणीसाठी खुले (Auto-Released)</strong> होतील व नवीन भाविकांना मिळतील.
                    </p>
                  </div>
                  <form onSubmit={handleSaveReservationExpiry} className="flex flex-wrap items-center gap-2 shrink-0">
                    <Input
                      type="datetime-local"
                      className="h-10 text-xs bg-white border-amber-200 font-mono w-56"
                      value={formatForDateTimeLocal(reservationExpiryDate)}
                      onChange={e => setReservationExpiryDate(e.target.value)}
                    />
                    <Button
                      type="submit"
                      disabled={savingExpiry}
                      className="h-10 text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 rounded-lg shadow-sm"
                    >
                      {savingExpiry ? 'Saving...' : 'मुदत सेव्ह करा'}
                    </Button>
                    {reservationExpiryDate && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleSaveReservationExpiry(null, '')}
                        className="h-10 text-xs border-slate-200 text-slate-500 hover:bg-slate-100 px-3"
                        title="मुदत काढून टाका (Clear Expiry)"
                      >
                        Clear
                      </Button>
                    )}
                  </form>
                </div>
                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-xs flex flex-wrap items-center gap-3">
                  <span className="font-semibold text-slate-700">सद्यस्थिती (Current State):</span>
                  {(() => {
                    if (!reservationExpiryDate) {
                      return (
                        <span className="text-amber-700 flex items-center gap-1.5 font-medium">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                          मुदत सेट नाही — सर्व नंबर कायमस्वरूपी लॉक राहतील (रेग्युलर नोंदणी हे नंबर वगळून सुरू राहील).
                        </span>
                      );
                    }
                    const exp = new Date(reservationExpiryDate);
                    const isPassed = new Date() > exp;
                    if (isPassed) {
                      return (
                        <span className="text-rose-700 flex items-center gap-1.5 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          मुदत संपली आहे ({exp.toLocaleString('en-IN')}) — सर्व न घेतलेले नंबर आता रेग्युलर नोंदणीसाठी खुले आहेत.
                        </span>
                      );
                    }
                    return (
                      <span className="text-emerald-700 flex items-center gap-1.5 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        आरक्षण चालू आहे — {exp.toLocaleString('en-IN')} पर्यंत सुरक्षित राहील. (रेग्युलर नोंदणी हे नंबर वगळून सुरू राहील).
                      </span>
                    );
                  })()}
                </div>
              </Card>

              {/* SINGLE LOCK FORM */}
              <Card className="border-none shadow-sm shadow-slate-200/50 border border-slate-100 bg-white">
                <CardHeader className="border-b border-slate-100 bg-slate-50/50 pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Lock className="text-indigo-600" size={18} />
                    नवीन नंबर लॉक करा (Lock a Form Number)
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <form onSubmit={handleAddPrebooking} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Form Number *</label>
                      <Input
                        className="h-10 rounded-lg bg-slate-50 font-bold"
                        type="number"
                        placeholder="उदा. 5"
                        value={newPrebooking.formNumber}
                        onChange={e => setNewPrebooking({ ...newPrebooking, formNumber: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">12-Digit Aadhaar *</label>
                      <Input
                        className="h-10 rounded-lg bg-slate-50 font-mono"
                        placeholder="12-digit Aadhaar"
                        value={newPrebooking.aadharNumber}
                        onChange={e => setNewPrebooking({ ...newPrebooking, aadharNumber: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Devotee Name (Optional)</label>
                      <Input
                        className="h-10 rounded-lg bg-slate-50"
                        placeholder="भाविकाचे नाव"
                        value={newPrebooking.devoteeName}
                        onChange={e => setNewPrebooking({ ...newPrebooking, devoteeName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Valid Until (Optional)</label>
                      <Input
                        type="datetime-local"
                        className="h-10 rounded-lg bg-slate-50 font-mono text-xs"
                        value={newPrebooking.expiresAt || ''}
                        onChange={e => setNewPrebooking({ ...newPrebooking, expiresAt: e.target.value })}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button type="submit" className="h-10 rounded-lg w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold">
                        <Lock size={14} className="mr-1.5" /> Lock Number
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <DataTable
                title="Bulk Operations & Pre-bookings"
                description="Upload CSV to lock multiple numbers or download current data."
                action={
                  <div className="flex flex-col sm:flex-row flex-wrap items-center gap-2.5">
                    <Button
                      variant="outline"
                      className="text-amber-900 bg-amber-50/70 border-amber-300 hover:bg-amber-100 h-10 rounded-lg text-xs font-bold gap-1.5 shadow-sm cursor-pointer"
                      onClick={() => handleOpenChangeFormNoModal('')}
                      title="Change or Swap Devotee ID / Form Number"
                    >
                      <ArrowLeftRight size={14} className="text-amber-700" />
                      फॉर्म नंबर बदला / Swap ID
                    </Button>
                    <Button
                      variant="outline"
                      className="text-amber-700 bg-amber-50/50 border-amber-300 hover:bg-amber-100/70 h-10 rounded-lg text-xs font-bold gap-1.5 shadow-sm cursor-pointer"
                      onClick={handleDownloadNonRegisteredCsv}
                      title="Download CSV of all non-registered devotees (name, mobile with 91)"
                    >
                      <Download size={14} className="text-amber-600" />
                      नोंदणी बाकी (Non-Registered CSV)
                    </Button>
                    <Button
                      variant="outline"
                      className="text-emerald-700 bg-emerald-50/50 border-emerald-300 hover:bg-emerald-100/70 h-10 rounded-lg text-xs font-bold gap-1.5 shadow-sm cursor-pointer"
                      onClick={handleDownloadRegisteredCsv}
                      title="Download CSV of all registered devotees (name, mobile with 91)"
                    >
                      <Download size={14} className="text-emerald-600" />
                      नोंदणी पूर्ण (Registered CSV)
                    </Button>
                    <Button
                      variant="outline"
                      className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 h-10 rounded-lg text-xs font-semibold gap-1.5 cursor-pointer"
                      onClick={handleDownloadCsv}
                      title="Download complete prebookings table with all fields"
                    >
                      <Download size={14} />
                      Download CSV
                    </Button>
                    <label>
                      <Button as="span" className="bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer h-10 rounded-lg text-xs font-semibold gap-1.5" onClick={() => document.getElementById('csv-upload').click()}>
                        <Upload size={14} />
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
                searchPlaceholder="Search aadhaar numbers or names..."
                emptyMessage="No locked numbers yet."
              />
            </div>
          )}

          {/* DEFAULTERS BLACKLIST TAB */}
          {activeTab === 'defaulters' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <ShieldAlert className="text-rose-600" size={20} />
                      Blocked Defaulters (Aadhaar Blacklist)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Individuals listed here cannot register or receive an OTP for Padyatra.
                    </p>
                  </div>
                </div>

                <div className="p-6">
                  <form onSubmit={handleAddDefaulter} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Aadhaar Number (12 digits) *
                      </label>
                      <Input
                        placeholder="12-digit Aadhaar"
                        value={newDefaulter.aadharNumber}
                        onChange={e => setNewDefaulter({ ...newDefaulter, aadharNumber: e.target.value.replace(/[^0-9]/g, '').slice(0, 12) })}
                        required
                        className="bg-slate-50 font-mono text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Devotee Name (Optional)
                      </label>
                      <Input
                        placeholder="Name of individual"
                        value={newDefaulter.name}
                        onChange={e => setNewDefaulter({ ...newDefaulter, name: e.target.value })}
                        className="bg-slate-50 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 block">
                        Reason / Notes *
                      </label>
                      <Input
                        placeholder="e.g. Indiscipline in 2025"
                        value={newDefaulter.reason}
                        onChange={e => setNewDefaulter({ ...newDefaulter, reason: e.target.value })}
                        required
                        className="bg-slate-50 text-sm"
                      />
                    </div>
                    <Button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white font-bold h-10 rounded-xl shadow-xs cursor-pointer">
                      <Plus size={16} className="mr-1.5" /> Block Devotee
                    </Button>
                  </form>
                </div>
              </div>

              {/* Defaulters Table */}
              <DataTable
                title="Blocked Aadhaar Records"
                description="List of all restricted Aadhaar numbers."
                columns={defaultersColumns}
                data={defaulters}
                searchPlaceholder="Search by Aadhaar number, name, reason..."
                emptyMessage="No defaulters found. All devotees are currently eligible."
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
                    <Input className="h-11 rounded-xl bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-indigo-400" placeholder="Code (e.g. VIP100)" value={newCoupon.code} onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} required />
                    <Input className="h-11 rounded-xl bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-indigo-400" type="number" placeholder="Discount (₹)" value={newCoupon.discountAmount} onChange={e => setNewCoupon({ ...newCoupon, discountAmount: e.target.value })} required />
                    <Input className="h-11 rounded-xl bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-indigo-400" type="number" placeholder="Max Uses" value={newCoupon.maxUses} onChange={e => setNewCoupon({ ...newCoupon, maxUses: e.target.value })} required />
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

          {/* USERS & SCANNER PINS TAB */}
          {activeTab === 'users-pins' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

              {/* Header Banner */}
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 bg-amber-400/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 border border-amber-400/30">
                    <KeyRound size={13} /> Access Control & Security
                  </div>
                  <h2 className="text-2xl font-black tracking-tight">Users & Scanner PINs (वापरकर्ते व स्कॅनर पिन)</h2>
                  <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
                    Create Cashier accounts with access strictly restricted to the Cash Form only. Configure 4-digit station PINs for Attendance and Kit Delivery scanning.
                  </p>
                </div>
                <Button
                  onClick={() => setNewUserModalOpen(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-2xl px-5 h-12 shadow-md shrink-0 flex items-center gap-2 cursor-pointer"
                >
                  <Plus size={18} /> + Add Cashier / User
                </Button>
              </div>

              {/* 1. Station Scanner PINs Card */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                      <Lock className="w-5 h-5 text-amber-500" />
                      Station Scanner PINs (स्कॅनर 4-अंकी पिन)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Configure 4-digit PINs used by volunteers to unlock the Attendance and Kit Delivery Scanners on mobile phones and kiosks.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSaveScannerPins} className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Attendance Scanner PIN */}
                    <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-amber-900 tracking-wider flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-amber-600" /> Attendance Scanner PIN
                        </span>
                        <a
                          href="/attendance-scanner"
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-indigo-100 shadow-2xs"
                        >
                          Open Scanner <ExternalLink size={12} />
                        </a>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600 uppercase">4-Digit Unlock PIN</label>
                        <Input
                          type="text"
                          maxLength={8}
                          value={scannerPins.attendancePin}
                          onChange={(e) => setScannerPins({ ...scannerPins, attendancePin: e.target.value.replace(/[^0-9]/g, '') })}
                          placeholder="1234"
                          className="bg-white font-mono text-xl font-black tracking-widest text-slate-900 h-12"
                          required
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                        <span>URL: <code className="bg-white px-1.5 py-0.5 rounded font-mono text-slate-700 border">/attendance-scanner</code></span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/attendance-scanner`);
                            toast.success('Attendance scanner link copied!');
                          }}
                          className="text-indigo-600 hover:underline cursor-pointer font-semibold"
                        >
                          Copy Link
                        </button>
                      </div>
                    </div>

                    {/* Kit Delivery Scanner PIN */}
                    <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-emerald-900 tracking-wider flex items-center gap-1.5">
                          <PackageCheck className="w-4 h-4 text-emerald-600" /> Kit Delivery Scanner PIN
                        </span>
                        <a
                          href="/kit-scanner"
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-indigo-100 shadow-2xs"
                        >
                          Open Scanner <ExternalLink size={12} />
                        </a>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600 uppercase">4-Digit Unlock PIN</label>
                        <Input
                          type="text"
                          maxLength={8}
                          value={scannerPins.kitPin}
                          onChange={(e) => setScannerPins({ ...scannerPins, kitPin: e.target.value.replace(/[^0-9]/g, '') })}
                          placeholder="1234"
                          className="bg-white font-mono text-xl font-black tracking-widest text-slate-900 h-12"
                          required
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                        <span>URL: <code className="bg-white px-1.5 py-0.5 rounded font-mono text-slate-700 border">/kit-scanner</code></span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/kit-scanner`);
                            toast.success('Kit scanner link copied!');
                          }}
                          className="text-indigo-600 hover:underline cursor-pointer font-semibold"
                        >
                          Copy Link
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={savingPins}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 h-11 rounded-xl cursor-pointer"
                    >
                      {savingPins ? 'Saving PINs...' : 'Save Station PINs'}
                    </Button>
                  </div>
                </form>
              </div>

              {/* 2. Cashier & Staff User Accounts Card */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-600" />
                      Cashier & Staff User Accounts (कॅशियर व इतर लॉगिन खाते)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Users with role <b>Cashier</b> will have access strictly restricted to the <b>Cash Entry Form only</b>.
                    </p>
                  </div>
                  <Button
                    onClick={() => setNewUserModalOpen(true)}
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
                  >
                    <Plus size={16} className="mr-1" /> New Cashier Account
                  </Button>
                </div>

                <div className="p-6">
                  {/* Default Cashier Configuration for Website Forms */}
                  <div className="p-4 bg-indigo-50/70 border border-indigo-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                    <div>
                      <h4 className="text-xs font-black uppercase text-indigo-950 tracking-wider flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-indigo-600" /> Default Cashier for Website Registrations (वेबसाइट फॉर्मसाठी डीफॉल्ट सही)
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Devotees registering online directly via the website will receive receipts bearing this person's signature and Marathi name.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={defaultCashierId}
                        onChange={(e) => handleSetDefaultCashier(e.target.value)}
                        disabled={updatingDefaultCashier}
                        className="bg-white border border-indigo-200 text-slate-900 text-xs font-bold rounded-xl px-3 py-2 shadow-xs cursor-pointer focus:ring-indigo-500"
                      >
                        <option value="">-- Select Default Signatory --</option>
                        {usersList.map(u => (
                          <option key={u.id} value={String(u.id)}>
                            {u.name} {u.marathiName ? `(${u.marathiName})` : ''} • {u.role}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {usersLoading ? (
                    <div className="py-12 text-center text-slate-500 font-medium">Loading user accounts...</div>
                  ) : usersList.length === 0 ? (
                    <div className="py-12 text-center text-slate-500">No user accounts found.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-500 uppercase bg-slate-50 font-bold border-b border-slate-200">
                          <tr>
                            <th className="py-3.5 px-4">User</th>
                            <th className="py-3.5 px-4">Receipt Signature (पावती सही)</th>
                            <th className="py-3.5 px-4">Login Email</th>
                            <th className="py-3.5 px-4">Role / Access</th>
                            <th className="py-3.5 px-4">Mobile</th>
                            <th className="py-3.5 px-4">Created Date</th>
                            <th className="py-3.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-sans">
                          {usersList.map((u) => {
                            const isCashier = u.role === 'Cashier';
                            const isAttendance = u.role === 'AttendanceTaker';
                            const isKit = u.role === 'KitDistributor';
                            const isDefault = String(u.id) === String(defaultCashierId);

                            return (
                              <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${isCashier ? 'bg-amber-100 text-amber-800' :
                                        isAttendance ? 'bg-sky-100 text-sky-800' :
                                          isKit ? 'bg-emerald-100 text-emerald-800' :
                                            'bg-purple-100 text-purple-800'
                                      }`}>
                                      {u.name?.charAt(0)?.toUpperCase() || 'U'}
                                    </div>
                                    <div>
                                      <div className="font-bold text-slate-900">{u.name}</div>
                                      <div className="text-[11px] text-slate-400">ID #{u.id}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-2">
                                    {u.signatureUrl ? (
                                      <div className="flex flex-col items-start gap-0.5">
                                        <div className="bg-white border border-slate-200 p-1 rounded-lg shadow-2xs">
                                          <img src={u.signatureUrl} alt="Signature" className="h-6 w-auto object-contain max-w-[90px]" />
                                        </div>
                                        <div className="text-[10px] font-bold text-slate-900">
                                          ({u.marathiName || u.name})
                                        </div>
                                      </div>
                                    ) : (
                                      <span className="text-xs text-slate-400 italic">No sign</span>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => handleOpenSignatureModal(u)}
                                      className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold ml-1 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-lg border border-indigo-200/60 cursor-pointer"
                                      title="Sign on screen or upload PNG"
                                    >
                                      {u.signatureUrl ? 'Edit' : '+ Sign'}
                                    </button>

                                    {isDefault && (
                                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-black px-1.5 py-0.5 rounded-full border border-emerald-200">
                                        Default
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700">
                                  {u.email}
                                </td>
                                <td className="py-3.5 px-4">
                                  {isCashier ? (
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                      Cashier (Cash Form Only)
                                    </span>
                                  ) : isAttendance ? (
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200">
                                      Attendance Taker
                                    </span>
                                  ) : isKit ? (
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                      Kit Desk
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                                      Organizer (Full Admin)
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 text-xs text-slate-600 font-mono">
                                  {u.mobileNumber || '-'}
                                </td>
                                <td className="py-3.5 px-4 text-xs text-slate-500">
                                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '-'}
                                </td>
                                <td className="py-3.5 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleResetUserPassword(u.id, u.name)}
                                      className="text-slate-600 hover:text-indigo-600 text-xs h-8 px-2.5 cursor-pointer"
                                      title="Reset Password"
                                    >
                                      <KeyRound size={14} className="mr-1" /> Reset Pass
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDeleteUser(u.id, u.name)}
                                      className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-xs h-8 w-8 p-0 cursor-pointer"
                                      title="Delete User"
                                    >
                                      <Trash2 size={14} />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

            </div>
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
                          onChange={(e) => setRazorpayKeys({ ...razorpayKeys, keyId: e.target.value })}
                          className="bg-slate-50 focus-visible:ring-indigo-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-indigo-600 uppercase">Key Secret</label>
                        <Input
                          type="password"
                          placeholder="••••••••••••••••"
                          value={razorpayKeys.keySecret}
                          onChange={(e) => setRazorpayKeys({ ...razorpayKeys, keySecret: e.target.value })}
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

                {/* Registration Timer Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden md:col-span-2">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-lg font-semibold text-slate-800">Registration Closure Date</h3>
                    <p className="text-sm text-slate-500">Set the exact date and time when registrations will automatically close. This updates the countdown timer on the registration page.</p>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <Input
                        type="datetime-local"
                        value={registrationEndDate}
                        onChange={(e) => setRegistrationEndDate(e.target.value)}
                        className="bg-slate-50 focus-visible:ring-indigo-500 max-w-sm"
                      />
                      <Button onClick={() => handleUpdateRegistrationEndDate(registrationEndDate)} className="bg-slate-900 hover:bg-slate-800">
                        Save Close Date
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Event Schedule & Receipt Dates Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden md:col-span-2">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="text-lg font-semibold text-slate-800">Padyatra & Bhandara Schedule Settings (तारीख व वेळापत्रक)</h3>
                    <p className="text-sm text-slate-500">Configure annual dates shown on devotee receipts and registration form headers. You can customize these per year.</p>
                  </div>
                  <div className="p-6">
                    <form onSubmit={handleUpdateEventSchedule} className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                            श्री सत्यनारायणाची महापुजा व श्री साई भंडारा तारीख (Bhandara Date on Receipt)
                          </label>
                          <Input
                            placeholder="e.g. शनिवार दि. १० जानेवारी २०२६ किंवा शनिवार दि. ९ जानेवारी २०२७"
                            value={eventSchedule.bhandaraDate}
                            onChange={(e) => setEventSchedule({ ...eventSchedule, bhandaraDate: e.target.value })}
                            className="bg-slate-50 focus-visible:ring-indigo-500"
                          />
                          <p className="text-xs text-slate-500">
                            * रिकामे ठेवल्यास पावतीवरून ही तारीख काढली जाईल. (Leave empty to remove this line from the receipt).
                          </p>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                            पदयात्रा शुभारंभ तारीख व वेळ (Padyatra Start Schedule)
                          </label>
                          <Input
                            placeholder="e.g. बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता"
                            value={eventSchedule.padyatraStartDate}
                            onChange={(e) => setEventSchedule({ ...eventSchedule, padyatraStartDate: e.target.value })}
                            className="bg-slate-50 focus-visible:ring-indigo-500"
                          />
                          <p className="text-xs text-slate-500">
                            * पावतीवरील शुभारंभ तारीख आणि वेळेचा उल्लेख.
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <Button type="submit" className="bg-slate-900 hover:bg-slate-800">
                          Save Schedule Dates
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Dynamic Registration Fee & Slabs Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden md:col-span-2">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800">Dynamic Registration Fee Slabs (मुदतनिहाय प्रवेश शुल्क)</h3>
                      <p className="text-sm text-slate-500">Configure tiered fees based on registration dates & times. Fees update automatically when each cutoff arrives.</p>
                    </div>
                    <Button
                      type="button"
                      onClick={handleAddSlab}
                      variant="outline"
                      size="sm"
                      className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 shrink-0"
                    >
                      <Plus className="w-4 h-4 mr-1" /> Add Fee Slab
                    </Button>
                  </div>
                  <div className="p-6">
                    <form onSubmit={handleSaveFeeSlabs} className="space-y-4">
                      <div className="space-y-3">
                        {feeSlabs.map((slab, index) => {
                          const now = new Date();
                          const isPassed = slab.until && now > new Date(slab.until);
                          return (
                            <div
                              key={slab.id || index}
                              className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center gap-3 transition-colors ${isPassed ? 'bg-slate-50/60 border-slate-200 opacity-80' : 'bg-white border-amber-200 shadow-xs'
                                }`}
                            >
                              <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0">
                                {index + 1}
                              </div>

                              <div className="flex-1 w-full md:w-auto">
                                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
                                  मुदत नाव / Slab Label
                                </label>
                                <Input
                                  value={slab.label}
                                  onChange={(e) => handleUpdateSlab(index, 'label', e.target.value)}
                                  placeholder="उदा. पहिली मुदत (Till 21 Dec, 6:00 AM)"
                                  className="h-10 text-xs bg-slate-50 focus-visible:ring-indigo-500"
                                  required
                                />
                              </div>

                              <div className="w-full md:w-56">
                                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
                                  या वेळेपर्यंत (Valid Until)
                                </label>
                                <Input
                                  type="datetime-local"
                                  value={slab.until}
                                  onChange={(e) => handleUpdateSlab(index, 'until', e.target.value)}
                                  className="h-10 text-xs bg-slate-50 focus-visible:ring-indigo-500"
                                  required
                                />
                              </div>

                              <div className="w-full md:w-36">
                                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
                                  प्रवेश शुल्क (Fee ₹)
                                </label>
                                <div className="relative">
                                  <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">₹</span>
                                  <Input
                                    type="number"
                                    min="0"
                                    value={slab.fee}
                                    onChange={(e) => handleUpdateSlab(index, 'fee', parseInt(e.target.value, 10) || 0)}
                                    className="h-10 text-xs pl-7 bg-slate-50 font-bold text-slate-900 focus-visible:ring-indigo-500"
                                    required
                                  />
                                </div>
                              </div>

                              <div className="self-end md:self-center pt-2 md:pt-5 shrink-0">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleRemoveSlab(index)}
                                  className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 h-10 w-10"
                                  title="Remove this slab"
                                >
                                  <Trash2 size={16} />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
                        <div className="text-xs text-slate-500">
                          * मुदतीनुसार फी आपोआप बदलली जाईल आणि ऑनलाइन पेमेंट व पावतीवर लागू होईल.
                        </div>
                        <Button type="submit" className="bg-slate-900 hover:bg-slate-800 shrink-0">
                          Save Fee Slabs
                        </Button>
                      </div>
                    </form>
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
                              onChange={(e) => setWabaConfig({ ...wabaConfig, apiUrl: e.target.value })}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">Phone Number ID</label>
                            <Input
                              placeholder="e.g. 1029384756"
                              value={wabaConfig.phoneId}
                              onChange={(e) => setWabaConfig({ ...wabaConfig, phoneId: e.target.value })}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                          </div>

                          <div className="space-y-1 md:col-span-2">
                            <label className="text-xs font-semibold text-slate-600">Access Token / Bearer Token</label>
                            <Input
                              type="password"
                              placeholder="EAAL..."
                              value={wabaConfig.token}
                              onChange={(e) => setWabaConfig({ ...wabaConfig, token: e.target.value })}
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
                              onChange={(e) => setWabaConfig({ ...wabaConfig, templateOtp: e.target.value })}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Expected variables: <code>{'{{1}}'}</code> = OTP</p>
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">Registration Pending</label>
                            <Input
                              placeholder="registration_pending"
                              value={wabaConfig.templateRegistration}
                              onChange={(e) => setWabaConfig({ ...wabaConfig, templateRegistration: e.target.value })}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Expected variables: <code>{'{{1}}'}</code> = Name, <code>{'{{2}}'}</code> = Form #</p>
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">Payment Link (Approval)</label>
                            <Input
                              placeholder="payment_link"
                              value={wabaConfig.templatePaymentLink}
                              onChange={(e) => setWabaConfig({ ...wabaConfig, templatePaymentLink: e.target.value })}
                              className="bg-slate-50 focus-visible:ring-emerald-500"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">Expected variables: <code>{'{{1}}'}</code> = Name, <code>{'{{2}}'}</code> = Link</p>
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-600">Payment Success</label>
                            <Input
                              placeholder="payment_success"
                              value={wabaConfig.templatePayment}
                              onChange={(e) => setWabaConfig({ ...wabaConfig, templatePayment: e.target.value })}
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

                {/* Resend Email & Daily Midnight Reporting Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden md:col-span-2">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                        <Mail className="text-indigo-600" size={20} />
                        Automated Midnight Report (Resend Integration)
                      </h3>
                      <p className="text-sm text-slate-500">
                        Daily summaries of collections, registrations, and attendance are dispatched automatically every midnight via Resend.
                      </p>
                    </div>
                  </div>
                  <div className="p-6 space-y-6">
                    <form onSubmit={handleUpdateResendSettings} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-indigo-600 uppercase">Resend API Key</label>
                          <Input
                            type="password"
                            placeholder="re_..."
                            value={resendConfig.apiKey}
                            onChange={(e) => setResendConfig({ ...resendConfig, apiKey: e.target.value })}
                            className="bg-slate-50 focus-visible:ring-indigo-500 font-mono text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-indigo-600 uppercase">Resend From Address</label>
                          <Input
                            placeholder="e.g. reports@shrisaibhajansanskrutikmandal.com or onboarding@resend.dev"
                            value={resendConfig.from}
                            onChange={(e) => setResendConfig({ ...resendConfig, from: e.target.value })}
                            className="bg-slate-50 focus-visible:ring-indigo-500 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-indigo-600 uppercase">Daily Report Recipients (comma-separated)</label>
                          <Input
                            placeholder="admin@shrisaibhajansanskrutikmandal.com, treasurer@gmail.com"
                            value={resendConfig.dailyEmails}
                            onChange={(e) => setResendConfig({ ...resendConfig, dailyEmails: e.target.value })}
                            className="bg-slate-50 focus-visible:ring-indigo-500 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-indigo-600 uppercase">Total Padyatra Days</label>
                          <Input
                            type="number"
                            placeholder="10"
                            value={resendConfig.totalDays}
                            onChange={(e) => setResendConfig({ ...resendConfig, totalDays: e.target.value })}
                            className="bg-slate-50 focus-visible:ring-indigo-500 text-xs"
                          />
                        </div>
                      </div>
                      <Button type="submit" className="bg-slate-900 hover:bg-slate-800">
                        Save Reporting Settings
                      </Button>
                    </form>

                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Test Dispatch</h4>
                      <form onSubmit={handleSendTestEmail} className="flex flex-col sm:flex-row gap-3">
                        <Input
                          type="email"
                          placeholder="Enter recipient email to test dispatch now..."
                          value={testEmailRecipient}
                          onChange={(e) => setTestEmailRecipient(e.target.value)}
                          className="bg-slate-50 text-xs max-w-md"
                        />
                        <Button
                          type="submit"
                          disabled={sendingTestEmail || !testEmailRecipient}
                          className="bg-indigo-600 hover:bg-indigo-700 font-bold text-xs"
                        >
                          <Send size={14} className="mr-1.5" />
                          {sendingTestEmail ? 'Sending via Resend...' : 'Send Test Report Now'}
                        </Button>
                      </form>
                    </div>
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
                    <Input className="h-12 rounded-xl bg-slate-50 flex-1" placeholder="Key (e.g. REGISTRATION_FEE)" value={newSetting.key} onChange={e => setNewSetting({ ...newSetting, key: e.target.value.toUpperCase() })} required />
                    <textarea
                      className="min-h-[48px] h-12 rounded-xl bg-slate-50 flex-[2] p-3 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-y"
                      placeholder="Value"
                      value={newSetting.value}
                      onChange={e => setNewSetting({ ...newSetting, value: e.target.value })}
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
          {activeTab === 'cash-registration' && (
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

      {/* View Applicant Detail & Verification Modal */}
      {viewingRegistration && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold bg-indigo-600 text-white px-2.5 py-1 rounded-lg">
                  #{viewingRegistration.formNumber !== undefined && viewingRegistration.formNumber !== null ? viewingRegistration.formNumber : 'N/A'}
                </span>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    {viewingRegistration.fullName}
                    {viewingRegistration.marathiName && (
                      <span className="text-sm font-normal text-slate-500 font-sans">({viewingRegistration.marathiName})</span>
                    )}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${viewingRegistration.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        viewingRegistration.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                      {viewingRegistration.status}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${viewingRegistration.formNumber === 0 || (viewingRegistration.formNumber >= 1801 && viewingRegistration.formNumber <= 2100) || viewingRegistration.paymentStatus === 'Free'
                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                        : viewingRegistration.paymentStatus === 'Completed' || viewingRegistration.paymentStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                      Payment: {viewingRegistration.formNumber === 0 ? 'विनामूल्य / समर्पित (Free • ॐ)' : viewingRegistration.paymentStatus}
                    </span>
                    <span className="text-xs text-slate-400">
                      Registered: {new Date(viewingRegistration.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setViewingRegistration(null)}
                className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-200/50 rounded-xl transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
              {/* Grid 1: Personal & Photo */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Photo & Identity Proof Preview */}
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Passport Photo</label>
                    {viewingRegistration.photoUrl ? (
                      <div className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-[3/4] max-w-[180px] bg-slate-50 shadow-sm">
                        <img
                          src={viewingRegistration.photoUrl}
                          alt="Applicant"
                          className="w-full h-full object-cover"
                        />
                        <a
                          href={viewingRegistration.photoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1"
                        >
                          <ExternalLink size={14} /> Full View
                        </a>
                      </div>
                    ) : (
                      <div className="rounded-xl border-2 border-dashed border-slate-200 aspect-[3/4] max-w-[180px] flex items-center justify-center text-slate-400 text-xs font-medium">
                        No photo uploaded
                      </div>
                    )}
                  </div>
                </div>

                {/* Identity & Verification Documents */}
                <div className="md:col-span-2 space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-indigo-700">Identity Document Verification</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-xs text-slate-500 block">ID Proof Type</span>
                        <span className="font-semibold text-slate-900">{viewingRegistration.idProofType || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Document ID Number</span>
                        <span className="font-mono font-semibold text-slate-900">{viewingRegistration.idNumber || 'N/A'}</span>
                      </div>
                    </div>

                    {/* Document Preview Box */}
                    <div className="pt-2">
                      <span className="text-xs text-slate-500 block mb-1.5">Attached ID Document</span>
                      {viewingRegistration.idProofUrl ? (
                        <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200">
                          <FileText className="text-indigo-600 shrink-0" size={24} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-slate-800 truncate">{viewingRegistration.idProofUrl.split('/').pop()}</p>
                            <p className="text-[11px] text-slate-400">Click to view/verify applicant ID proof</p>
                          </div>
                          <a
                            href={viewingRegistration.idProofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
                          >
                            <ExternalLink size={13} /> View Document
                          </a>
                        </div>
                      ) : (
                        <p className="text-xs text-amber-600 italic">No ID proof document file uploaded</p>
                      )}
                    </div>
                  </div>

                  {/* Core Details Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-1">
                    <div>
                      <span className="text-xs text-slate-500 block">Date of Birth</span>
                      <span className="font-medium text-slate-900">
                        {(() => {
                          const dob = viewingRegistration.dateOfBirth;
                          if (!dob) return 'N/A';
                          const clean = String(dob).split('T')[0].trim();
                          const p = clean.split('-');
                          return (p.length === 3 && p[0].length === 4) ? `${p[2].padStart(2, '0')}/${p[1].padStart(2, '0')}/${p[0]}` : dob;
                        })()}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Blood Group</span>
                      <span className="font-bold text-rose-600">{viewingRegistration.bloodGroup || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Profession</span>
                      <span className="font-medium text-slate-900">{viewingRegistration.profession || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Primary Mobile</span>
                      <span className="font-medium text-slate-900 flex items-center gap-1">
                        <Phone size={12} className="text-slate-400" />
                        {viewingRegistration.mobileNumber || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Home / Alternate Phone</span>
                      <span className="font-medium text-slate-900">
                        {viewingRegistration.homeContactNumber || (viewingRegistration.guardianMobileNumber ? `${viewingRegistration.guardianMobileNumber} (Guardian)` : (viewingRegistration.emergencyContact || 'N/A'))}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Email Address</span>
                      <span className="font-medium text-slate-900 truncate block">{viewingRegistration.email || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Addresses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <MapPin size={13} className="text-indigo-600" /> Residential Address
                  </span>
                  <p className="text-slate-800 whitespace-pre-wrap">{viewingRegistration.address || 'N/A'}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <MapPin size={13} className="text-indigo-600" /> Workplace / Business Address
                  </span>
                  <p className="text-slate-800 whitespace-pre-wrap">{viewingRegistration.occupationAddress || 'N/A'}</p>
                </div>
              </div>

              {/* Guardian & Emergency */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Guardian & Emergency Information</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="text-xs text-slate-500 block">Guardian Name</span>
                    <span className="font-medium text-slate-900">{viewingRegistration.guardianName || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Relationship</span>
                    <span className="font-medium text-slate-900">{viewingRegistration.guardianRelationship || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Guardian Mobile</span>
                    <span className="font-medium text-slate-900 flex items-center gap-1">
                      <Phone size={12} className="text-slate-400" />
                      {viewingRegistration.guardianMobileNumber || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic Data Fields (if any) */}
              {viewingRegistration.dynamicData && Object.keys(viewingRegistration.dynamicData).length > 0 && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Custom Form Information</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {Object.entries(
                      typeof viewingRegistration.dynamicData === 'string'
                        ? JSON.parse(viewingRegistration.dynamicData || '{}')
                        : viewingRegistration.dynamicData
                    )
                      .filter(([k]) => k !== 'browserConfig' && k !== 'submissionIp')
                      .map(([k, v]) => (
                        <div key={k}>
                          <span className="text-xs text-slate-500 block capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
                          <span className="font-medium text-slate-900">{typeof v === 'object' ? JSON.stringify(v) : String(v || 'N/A')}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Submission Security & Browser Config Audit */}
              {(() => {
                const dyn = typeof viewingRegistration.dynamicData === 'string'
                  ? JSON.parse(viewingRegistration.dynamicData || '{}')
                  : (viewingRegistration.dynamicData || {});
                const bConfig = viewingRegistration.browserConfig || dyn.browserConfig || {};
                const clientIp = viewingRegistration.ipAddress || bConfig.clientIp || bConfig.ip || dyn.submissionIp;

                if (!clientIp && !bConfig.browserName && !viewingRegistration.userAgent) return null;

                return (
                  <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                          Security & Browser Audit (नोंदणी सुरक्षा व ब्राऊझर माहिती)
                        </span>
                      </div>
                      {clientIp && (
                        <span className="font-mono text-xs bg-slate-800 text-emerald-400 px-2.5 py-1 rounded-md border border-slate-700">
                          IP: {clientIp}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                      <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-slate-400 block text-[11px]">Device Type</span>
                        <span className="font-bold text-white mt-0.5 block">{bConfig.deviceType || 'Desktop'}</span>
                      </div>
                      <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-slate-400 block text-[11px]">Browser</span>
                        <span className="font-bold text-white mt-0.5 block truncate">
                          {bConfig.browserName ? `${bConfig.browserName} ${bConfig.browserVersion || ''}`.trim() : 'Unknown'}
                        </span>
                      </div>
                      <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-slate-400 block text-[11px]">Operating System</span>
                        <span className="font-bold text-white mt-0.5 block truncate">{bConfig.os || bConfig.platform || 'Unknown'}</span>
                      </div>
                      <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                        <span className="text-slate-400 block text-[11px]">Screen Resolution</span>
                        <span className="font-bold text-white mt-0.5 block">{bConfig.screenResolution || 'N/A'}</span>
                      </div>
                    </div>

                    {(bConfig.timezone || bConfig.language || viewingRegistration.userAgent) && (
                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                        <span>Timezone: <strong className="text-slate-200">{bConfig.timezone || 'Asia/Kolkata'}</strong></span>
                        {bConfig.language && <span>Language: <strong className="text-slate-200">{bConfig.language}</strong></span>}
                        {bConfig.connectionType && <span>Network: <strong className="text-slate-200 uppercase">{bConfig.connectionType}</strong></span>}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer with Actions */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(viewingRegistration.paymentStatus === 'Completed' || viewingRegistration.otherUrl) && (
                  <a
                    href={viewingRegistration.formNumber ? `/uploads/ID_Card_${viewingRegistration.formNumber}.pdf` : viewingRegistration.otherUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold border border-indigo-200"
                  >
                    <ExternalLink size={14} /> View ID Card
                  </a>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 h-9 text-xs"
                  onClick={() => handleDownloadFormPdf(viewingRegistration.id)}
                >
                  <FileText size={14} className="mr-1.5" /> Form PDF
                </Button>
              </div>

              <div className="flex items-center gap-2">
                {viewingRegistration.status !== 'Approved' && viewingRegistration.fullName !== 'Volunteer Reserved' && (
                  <Button
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl h-9 px-4 text-xs font-semibold"
                    onClick={() => updateStatus(viewingRegistration.id, 'Approved')}
                  >
                    <CheckCircle2 size={14} className="mr-1" /> Approve
                  </Button>
                )}
                {viewingRegistration.status !== 'Rejected' && viewingRegistration.status !== 'Approved' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl h-9 px-4 text-xs font-semibold"
                    onClick={() => updateStatus(viewingRegistration.id, 'Rejected')}
                  >
                    <XCircle size={14} className="mr-1" /> Reject
                  </Button>
                )}
                {viewingRegistration.status === 'Approved' && viewingRegistration.paymentStatus !== 'Completed' && viewingRegistration.mobileNumber && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-indigo-200 text-indigo-600 hover:bg-indigo-50 rounded-xl h-9 px-4 text-xs font-semibold"
                    onClick={() => handleResendPaymentLink(viewingRegistration.id)}
                  >
                    <Send size={14} className="mr-1" /> Resend Payment Link
                  </Button>
                )}
                {viewingRegistration.paymentStatus !== 'Completed' && (
                  <Button
                    size="sm"
                    className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl h-9 px-4 text-xs font-semibold cursor-pointer"
                    onClick={() => handleOpenCashModal(viewingRegistration)}
                  >
                    <CreditCard size={14} className="mr-1" /> Collect Cash
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-xl h-9 px-4 text-xs text-slate-500"
                  onClick={() => setViewingRegistration(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Registration Modal */}
      {editingRegistration && (
        <EditRegistrationModal
          registration={editingRegistration}
          token={token}
          onClose={() => setEditingRegistration(null)}
          onRefresh={fetchAllData}
        />
      )}

      {/* Change / Swap Form Number Modal */}
      <ChangeFormNumberModal
        isOpen={changeFormNoModalOpen}
        onClose={() => setChangeFormNoModalOpen(false)}
        initialSourceFormNumber={changeFormNoSource}
        token={token}
        selectedYear={selectedYear}
        onSuccess={fetchAllData}
      />

      {/* Cash Collection Confirmation Modal */}
      {cashTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-amber-600 font-bold text-lg">
                <CreditCard size={20} />
                <span>Collect Cash Payment</span>
              </div>
              <button onClick={() => setCashTarget(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 text-xs text-amber-900 space-y-1">
                <div><b>Pilgrim:</b> {cashTarget.fullName}</div>
                <div><b>Form No:</b> #{cashTarget.formNumber !== undefined ? cashTarget.formNumber : cashTarget.id}</div>
                <div><b>Amount:</b> ₹1,700</div>
              </div>

              <p className="text-xs text-slate-600">
                Please enter your admin / cashier password to authenticate this cash transaction. Your account will be recorded as the collector.
              </p>

              <form onSubmit={handleConfirmCashPayment} className="space-y-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Your Password *
                  </label>
                  <Input
                    type="password"
                    placeholder="Enter password to authenticate"
                    value={cashPassword}
                    onChange={(e) => setCashPassword(e.target.value)}
                    required
                    className="bg-slate-50 focus-visible:ring-amber-500 font-mono"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setCashTarget(null)} className="cursor-pointer">
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={processingCash || !cashPassword}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                  >
                    {processingCash ? 'Authenticating...' : 'Confirm Cash Payment'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Create New Cashier / User Modal */}
      {newUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center shadow-xs">
                  <Plus size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Create New User Account</h3>
                  <p className="text-xs text-slate-500">Add Cashier or Admin login</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNewUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4 font-sans">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase">Full Name (नाव) *</label>
                <Input
                  required
                  placeholder="e.g. Ramesh More (Cash Desk 1)"
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                  className="bg-slate-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase">Login Email (ईमेल) *</label>
                <Input
                  type="email"
                  required
                  placeholder="e.g. cashier1@saibhajan.com"
                  value={newUserData.email}
                  onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                  className="bg-slate-50 font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase">Password (पासवर्ड) *</label>
                <Input
                  type="password"
                  required
                  minLength={4}
                  placeholder="Minimum 4 characters"
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                  className="bg-slate-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase">Marathi Name on Receipt (मराठीत नाव)</label>
                <Input
                  placeholder="e.g. मनिष परब / रमेश मोरे"
                  value={newUserData.marathiName || ''}
                  onChange={(e) => setNewUserData({ ...newUserData, marathiName: e.target.value })}
                  className="bg-slate-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase">Mobile Number (मोबाईल)</label>
                <Input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={newUserData.mobileNumber}
                  onChange={(e) => setNewUserData({ ...newUserData, mobileNumber: e.target.value })}
                  className="bg-slate-50 font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase">User Role & Access (भूमिका) *</label>
                <select
                  value={newUserData.role}
                  onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 cursor-pointer"
                >
                  <option value="Cashier">Cashier (Cash Form Access ONLY - strictly restricted)</option>
                  <option value="Organizer">Organizer (Full Superadmin Access)</option>
                  <option value="AttendanceTaker">Attendance Taker (Attendance Scanner Only)</option>
                  <option value="KitDistributor">Kit Desk (Kit Scanner Only)</option>
                </select>
                <p className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200/60 mt-1 leading-relaxed">
                  💡 <b>Cashier accounts</b> will strictly only see the Cash Registration entry form upon login. They cannot view financial totals, reports, settings, or other sensitive data.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setNewUserModalOpen(false)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={creatingUser}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  {creatingUser ? 'Creating...' : 'Create Account'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cashier Signature & Marathi Name Modal */}
      {signatureModalUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[92vh]">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center shadow-xs">
                  <Edit size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-tight">Cashier Receipt Signature</h3>
                  <p className="text-xs text-slate-500">Sign on screen or upload transparent PNG for {signatureModalUser.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSignatureModalUser(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSignature} className="p-6 overflow-y-auto space-y-5">
              {/* Marathi Name Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase flex items-center justify-between">
                  <span>Marathi Name on Receipt (पावतीवर दिसणारे मराठी नाव) *</span>
                  <span className="text-[11px] text-slate-400 font-normal">उदा. मनिष परब</span>
                </label>
                <Input
                  required
                  placeholder="e.g. मनिष परब"
                  value={sigMarathiName}
                  onChange={(e) => setSigMarathiName(e.target.value)}
                  className="bg-slate-50 text-base font-bold text-slate-900"
                />
              </div>

              {/* Mode Tabs: Draw or Upload */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase block">Signature Input Method</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setSigMode('DRAW')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${sigMode === 'DRAW' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                  >
                    <Edit size={14} /> 1. Sign on Screen (बोटाने सही)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigMode('UPLOAD')}
                    className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${sigMode === 'UPLOAD' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                  >
                    <Download size={14} className="rotate-180" /> 2. Upload PNG (फाइल)
                  </button>
                </div>
              </div>

              {/* TAB 1: DRAW ON SCREEN CANVAS */}
              {sigMode === 'DRAW' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Use finger or mouse to sign in the box below:</span>
                    <button
                      type="button"
                      onClick={handleClearCanvas}
                      className="text-rose-600 hover:underline font-bold cursor-pointer"
                    >
                      Clear (पुसा)
                    </button>
                  </div>
                  <div className="border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-50/50 flex items-center justify-center relative touch-none">
                    <canvas
                      ref={sigCanvasRef}
                      width={400}
                      height={160}
                      onMouseDown={handleSigStart}
                      onMouseMove={handleSigMove}
                      onMouseUp={handleSigEnd}
                      onMouseLeave={handleSigEnd}
                      onTouchStart={handleSigStart}
                      onTouchMove={handleSigMove}
                      onTouchEnd={handleSigEnd}
                      className="w-full h-40 bg-white cursor-crosshair touch-none"
                    />
                    {!hasSigDrawn && (
                      <div className="absolute pointer-events-none text-slate-300 font-bold text-sm select-none">
                        ✍️ Sign Here with Finger / Mouse
                      </div>
                    )}
                  </div>
                  {signatureModalUser.signatureUrl && !hasSigDrawn && (
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
                      <span>Current Signature:</span>
                      <img src={signatureModalUser.signatureUrl} alt="Existing" className="h-6 object-contain" />
                      <span className="text-slate-400">(Will be kept if left untouched)</span>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: UPLOAD PNG */}
              {sigMode === 'UPLOAD' && (
                <div className="space-y-3">
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleSigFileUpload}
                    className="file:border-0 file:bg-amber-100 file:text-amber-800 file:font-bold file:px-3 file:py-1 file:rounded-xl bg-slate-50 border-dashed border-2 h-auto py-3 cursor-pointer"
                  />
                  {uploadSigDataUrl && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500">Preview:</span>
                        <img src={uploadSigDataUrl} alt="Preview" className="h-10 object-contain bg-white p-1 rounded border" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setUploadSigDataUrl('')}
                        className="text-xs text-rose-600 hover:underline font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* LIVE RECEIPT LOCKUP PREVIEW */}
              <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-2xl space-y-1">
                <span className="text-[11px] font-black uppercase text-amber-800 tracking-wider block">
                  पावतीवर कसे दिसेल (Live Receipt Preview):
                </span>
                <div className="flex flex-col items-end pt-2 pr-4">
                  <div className="flex items-baseline">
                    <span className="text-[#e3000f] font-bold mr-1 text-[11px]">वसुल करणार :</span>
                    <div className="w-28 border-b border-[#e3000f] h-3.5 relative flex items-center justify-center">
                      {(uploadSigDataUrl || signatureModalUser.signatureUrl) && (
                        <img
                          src={uploadSigDataUrl || signatureModalUser.signatureUrl}
                          alt="सही"
                          className="absolute -top-3.5 h-7 object-contain pointer-events-none"
                        />
                      )}
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-900 font-bold mt-0.5 text-right w-full pr-2">
                    ({sigMarathiName || 'मनिष परब'})
                  </div>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSignatureModalUser(null)}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingSignature || !sigMarathiName.trim()}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  {savingSignature ? 'Saving...' : 'Save Signature & Name'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic Export Modal */}
      <ExportRegistrationsModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        allRegistrations={registrations}
        filteredRegistrations={displayedRegistrations}
        selectedYear={selectedYear}
      />

      {/* Edit Prebooking / Aadhaar Modal */}
      {editingPrebooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[92vh] shadow-2xl overflow-hidden border border-slate-100 flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 to-purple-50/40 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-indigo-600 text-white font-bold flex items-center justify-center shadow-xs">
                  <Lock size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-tight">
                    राखीव फॉर्म अपडेट (Form #{editingPrebooking.formNumber})
                  </h3>
                  <p className="text-xs text-slate-500">Edit Aadhaar, holder details & Valid Until</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPrebooking(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleUpdatePrebooking} className="p-6 space-y-4 overflow-y-auto">
              {/* Notice if Dummy/Pending */}
              {String(editingPrebooking.aadharNumber).startsWith('PENDING_') && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                  <AlertCircle size={16} className="text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <strong>Dummy / Pending Aadhaar Detected:</strong>
                    <p className="mt-0.5 text-amber-700">
                      सध्या या फॉर्मवर तात्पुरता डमी कोड (<code className="font-mono bg-amber-100 px-1 rounded">{editingPrebooking.aadharNumber}</code>) आहे. पदयात्रीचा मूळ १२-अंकी आधार क्रमांक खाली प्रविष्ट करून सेव्ह करा.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  पदयात्रीचे नाव (Devotee / Holder Name)
                </label>
                <input
                  type="text"
                  value={editPrebookingData.devoteeName}
                  onChange={(e) => setEditPrebookingData({ ...editPrebookingData, devoteeName: e.target.value })}
                  placeholder="उदा. दादा दाहीतुले / Pradeep Surve"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>मोबाईल नंबर (Mobile Number)</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {String(editPrebookingData.mobileNumber || '').replace(/\D/g, '').length === 10 ? '✅ १० अंक बरोबर' : `${String(editPrebookingData.mobileNumber || '').length} अंक`}
                  </span>
                </label>
                <input
                  type="text"
                  value={editPrebookingData.mobileNumber || ''}
                  onChange={(e) => setEditPrebookingData({ ...editPrebookingData, mobileNumber: e.target.value })}
                  placeholder="१०-अंकी मोबाईल नंबर"
                  maxLength={15}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>१२-अंकी आधार क्रमांक (Aadhaar Card Number) *</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {String(editPrebookingData.aadharNumber).replace(/\D/g, '').length === 12 ? '✅ १२ अंक बरोबर' : `${String(editPrebookingData.aadharNumber).length} अक्षरे/अंक`}
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={editPrebookingData.aadharNumber}
                  onChange={(e) => setEditPrebookingData({ ...editPrebookingData, aadharNumber: e.target.value })}
                  placeholder="१२-अंकी आधार क्रमांक प्रविष्ट करा"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  पदयात्री नोंदणी करताना हा आधार क्रमांक टाकेल तेव्हा त्यांना थेट <strong>फॉर्म #{editPrebookingData.formNumber || editingPrebooking.formNumber}</strong> वाटप होईल.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  राखीव फॉर्म क्रमांक (Locked Form Number)
                </label>
                <input
                  type="number"
                  min="1"
                  value={editPrebookingData.formNumber}
                  onChange={(e) => setEditPrebookingData({ ...editPrebookingData, formNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} className="text-amber-600" />
                    वैधता तारीख व वेळ (Valid Until)
                  </span>
                  {editPrebookingData.expiresAt && (
                    <button
                      type="button"
                      onClick={() => setEditPrebookingData({ ...editPrebookingData, expiresAt: '' })}
                      className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                    >
                      Clear (कायमस्वरूपी)
                    </button>
                  )}
                </label>
                <input
                  type="datetime-local"
                  value={editPrebookingData.expiresAt || ''}
                  onChange={(e) => setEditPrebookingData({ ...editPrebookingData, expiresAt: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  या विशिष्ट फॉर्मसाठी वैयक्तिक मुदत सेट करा. रिकामे ठेवल्यास ग्लोबल मुदत / कायमस्वरूपी लागू राहील.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingPrebooking(null)}
                  className="cursor-pointer"
                >
                  रद्द करा (Cancel)
                </Button>
                <Button
                  type="submit"
                  disabled={savingPrebooking}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-sm font-bold"
                >
                  {savingPrebooking ? 'जतन करत आहे...' : 'अपडेट सेव्ह करा (Save Changes)'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Batch ID Card Mark-as-Printed Confirmation Modal */}
      {printConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Printer size={20} />
                <h3 className="font-bold text-base">Mark ID Cards as Printed?</h3>
              </div>
              <button
                type="button"
                onClick={() => setPrintConfirmOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed">
                तुम्ही <strong className="text-indigo-700">{selectedRegistrations.length}</strong> ओळखपत्रे निवडली आहेत. डाउनलोड केल्यानंतर ही ओळखपत्रे डेटाबेसमध्ये <strong>Printed</strong> म्हणून नोंदवायची का?
              </p>
              <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
                • <strong>Yes:</strong> Downloads the batch PDF and marks all {selectedRegistrations.length} selected ID cards as <strong>Printed</strong> in the database.<br />
                • <strong>No:</strong> Downloads the batch PDF without changing the print status.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <Button
                  type="button"
                  onClick={() => executeBatchPrint(true)}
                  className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm cursor-pointer flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={18} />
                  Yes — Mark as Printed &amp; Download PDF
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => executeBatchPrint(false)}
                  className="w-full h-11 border-indigo-300 text-indigo-700 hover:bg-indigo-50 font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download size={18} />
                  No — Download Only (Don&apos;t Change Status)
                </Button>
                <button
                  type="button"
                  onClick={() => setPrintConfirmOpen(false)}
                  className="text-xs text-slate-500 hover:text-slate-700 font-semibold py-1.5 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
