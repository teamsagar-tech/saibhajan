import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/dialog';
import { Checkbox } from '../components/ui/checkbox';

export default function RegistrationPage({ isCashier = false, isVolunteerForm = false }) {
  useEffect(() => {
    document.title = isCashier ? "New Cash Registration" : "Registration - Padyatra 2026";
  }, [isCashier]);

  const navigate = useNavigate();
  const location = useLocation();
  
  // State for form configuration
  const [formFields, setFormFields] = useState([]);
  const [loadingFields, setLoadingFields] = useState(true);

  // State for form data
  const [formData, setFormData] = useState({});
  const [dynamicData, setDynamicData] = useState({});
  const [files, setFiles] = useState({});
  
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  
  // Registration Status
  const [registrationStatus, setRegistrationStatus] = useState('OPEN');
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [serverTerms, setServerTerms] = useState('');
  
  // Hardcoded OTP field since it's required for auth logic
  const [otp, setOtp] = useState('');

  useEffect(() => {
    fetchStatusAndFields();
    const params = new URLSearchParams(location.search);
    const volunteerId = params.get('volunteerId');
    if (volunteerId) {
      console.log('Volunteer link active for form:', volunteerId);
    }
  }, [location]);

  const fetchStatusAndFields = async () => {
    try {
      const statusRes = await fetch('/api/registrations/status');
      const statusData = await statusRes.json();
      if (statusData.success) {
        setRegistrationStatus(statusData.status);
        if (statusData.terms) setServerTerms(statusData.terms);
      }
    } catch (err) {
      console.error('Failed to fetch status:', err);
    }
    setLoadingStatus(false);
    
    // Continue fetching fields
    fetchFormFields();
  };

  const fetchFormFields = async () => {
    try {
      const res = await fetch('/api/registrations/form-fields');
      const data = await res.json();
      if (data.success) {
        setFormFields(data.data);
        
        // Initialize state based on fields
        const initialForm = {};
        const initialDynamic = {};
        data.data.forEach(field => {
          if (field.isCore && field.type !== 'file') {
            initialForm[field.name] = '';
          } else if (!field.isCore && field.type !== 'file') {
            initialDynamic[field.name] = '';
          }
        });
        setFormData(initialForm);
        setDynamicData(initialDynamic);
      }
    } catch (error) {
      console.error('Error fetching form fields:', error);
    }
    setLoadingFields(false);
  };

  const handleInputChange = (e, field) => {
    if (field.isCore) {
      setFormData({ ...formData, [field.name]: e.target.value });
    } else {
      setDynamicData({ ...dynamicData, [field.name]: e.target.value });
    }
  };

  const handleSelectChange = (value, field) => {
    if (field.isCore) {
      setFormData({ ...formData, [field.name]: value });
    } else {
      setDynamicData({ ...dynamicData, [field.name]: value });
    }
  };

  const handleFileChange = (e, field) => {
    setFiles({ ...files, [field.name]: e.target.files[0] });
  };

  const validateForm = () => {
    // Basic validation based on required fields
    for (const field of formFields) {
      if (field.validations?.required) {
        if (field.type === 'file' && !files[field.name]) {
          toast.error(`Please upload ${field.label}.`);
          return false;
        } else if (field.type !== 'file') {
          const val = field.isCore ? formData[field.name] : dynamicData[field.name];
          if (!val || val.trim() === '') {
            toast.error(`Please fill the required field: ${field.label}.`);
            return false;
          }
        }
      }
    }
    if (!isCashier && (!otp || otp.trim() === '')) {
      toast.error("Please enter the OTP.");
      return false;
    }
    return true;
  };

  const requestOTP = async () => {
    if (!formData.mobileNumber) {
      toast.error("Please enter a mobile number first.");
      return;
    }
    try {
      const res = await fetch('/api/registrations/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber: formData.mobileNumber })
      });
      const data = await res.json();
      if (data.success) {
        setOtpSent(true);
        toast.error('OTP has been sent to your mobile via WhatsApp!');
      } else {
        toast.error(data.message || 'Failed to send OTP.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error requesting OTP.');
    }
  };

  const handleInitialSubmit = () => {
    if (validateForm()) {
      setShowTerms(true);
    }
  };

  const submitRegistration = async () => {
    if (!termsAccepted) {
      toast.error("Please accept the terms and conditions.");
      return;
    }

    setLoading(true);
    setShowTerms(false);
    
    try {
      // 1. Submit form data
      const params = new URLSearchParams(window.location.search);
      const volunteerId = params.get('volunteerId');

      const payload = {
        ...formData,
        dynamicData,
        otp: isCashier ? 'CASH' : otp,
        volunteerId,
        isVolunteerForm
      };
      
      const endpoint = isCashier 
        ? '/api/admin/registrations/cash' 
        : '/api/registrations';

      const headers = { 'Content-Type': 'application/json' };
      if (isCashier) {
        headers['Authorization'] = `Bearer ${localStorage.getItem('adminToken')}`;
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success && Object.keys(files).length > 0) {
        // 2. Upload documents
        const formNumber = data.data.formNumber;
        const uploadData = new FormData();
        uploadData.append('formNumber', formNumber);
        
        Object.entries(files).forEach(([key, file]) => {
          if (file) uploadData.append(key, file);
        });

        await fetch('/api/upload', {
          method: 'POST',
          body: uploadData
        });
      }
      
      if (data.success) {
        if (isCashier) {
          // Finalize Cash Payment after upload so ID Card generates properly with photos
          const payRes = await fetch(`/api/admin/registrations/${data.data.id}/pay-cash`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
          });
          const payData = await payRes.json();
          if (payData.success) {
            toast.success("Cash Registration & Payment Successful!");
            setRegistrationSuccess(true);
          } else {
            toast.error(payData.message || 'Payment step failed.');
          }
        } else {
          setRegistrationSuccess(true);
        }
      } else {
        toast.error(data.message || 'Registration failed.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Registration failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-orange-50/50 p-4 md:p-8 flex justify-center py-10">
      <Card className="w-full max-w-4xl shadow-lg border-orange-200">
        <CardHeader className="bg-red-600 text-white rounded-t-lg">
          <CardTitle className="text-3xl text-center font-bold tracking-wide">
            {isCashier ? "Cash Registration" : "पदयात्री प्रवेश पत्रिका"} <br/> <span className="text-xl font-normal">Pilgrim Entry Form</span>
          </CardTitle>
          <CardDescription className="text-red-100 text-center">
            Shree Sai Bhajan Sanskrutik Mandal, Bhandup
          </CardDescription>
        </CardHeader>
        
        {loadingStatus ? (
          <div className="py-20 text-center text-slate-500 font-medium">Checking registration status...</div>
        ) : !isCashier && registrationStatus === 'CLOSED' ? (
          <CardContent className="py-20 flex flex-col items-center justify-center">
            <div className="bg-red-50 p-8 rounded-2xl border border-red-100 max-w-lg text-center">
              <h2 className="text-2xl font-bold text-red-700 mb-2">Registrations are Closed</h2>
              <p className="text-red-900/70">
                The public registration form for the upcoming Padyatra is currently locked. 
                Please check back later or contact the organizers for more information.
              </p>
            </div>
          </CardContent>
        ) : registrationSuccess ? (
          <CardContent className="py-20 flex flex-col items-center justify-center">
            <div className="bg-emerald-50 p-8 rounded-2xl border border-emerald-100 max-w-lg text-center shadow-sm">
              <h2 className="text-2xl font-bold text-emerald-700 mb-4">Registration Submitted!</h2>
              <p className="text-emerald-900/80 mb-6 text-lg">
                Your application has been received and is currently under review by our team.
              </p>
              {!isCashier && (
                <div className="bg-white p-4 rounded-xl border border-emerald-200 text-left text-sm text-slate-700">
                  <p className="mb-2"><strong>What happens next?</strong></p>
                  <ol className="list-decimal pl-5 space-y-1">
                    <li>Our admins will verify your uploaded documents.</li>
                    <li>Once approved, you will receive a WhatsApp message.</li>
                    <li>The message will contain a secure link to complete your payment.</li>
                  </ol>
                </div>
              )}
            </div>
          </CardContent>
        ) : (
          <>
            <CardContent className="space-y-8 mt-6">
              {loadingFields ? (
                <div className="py-12 text-center text-slate-500">Loading form fields...</div>
              ) : (
            Object.entries(
              formFields.reduce((acc, field) => {
                if (!acc[field.group]) acc[field.group] = [];
                acc[field.group].push(field);
                return acc;
              }, {})
            ).map(([groupName, groupFields], idx) => (
              <div key={idx} className="space-y-4">
                <h3 className="text-xl font-bold text-red-700 border-b-2 border-red-200 pb-2">
                  {groupName}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {groupFields.map(field => {
                    const value = field.isCore ? formData[field.name] || '' : dynamicData[field.name] || '';
                    let isRequired = field.validations?.required;
                    if (isCashier && (field.name === 'mobileNumber' || field.name === 'email')) {
                      isRequired = false;
                    }
                    
                    return (
                      <div key={field.name} className={`space-y-2 ${field.type === 'file' || field.name === 'address' ? 'md:col-span-2' : ''}`}>
                        <Label htmlFor={field.name} className="text-red-900 font-bold">
                          {field.label} {isRequired && '*'}
                        </Label>
                        
                        {field.type === 'select' ? (
                          <Select onValueChange={(val) => handleSelectChange(val, field)} value={value}>
                            <SelectTrigger className="border-red-200 focus:ring-red-500 bg-white">
                              <SelectValue placeholder={`Select ${field.label}`} />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options?.map((opt) => (
                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : field.type === 'file' ? (
                          <Input 
                            id={field.name} 
                            type="file" 
                            accept="image/*,application/pdf" 
                            onChange={(e) => handleFileChange(e, field)} 
                            className="border-red-200 focus-visible:ring-red-500 bg-white" 
                          />
                        ) : (
                          <div className={field.name === 'mobileNumber' ? 'flex gap-2' : ''}>
                            <Input 
                              id={field.name} 
                              type={field.type} 
                              value={value} 
                              onChange={(e) => handleInputChange(e, field)} 
                              placeholder={`Enter ${field.label.toLowerCase()}`} 
                              className={`border-red-200 focus-visible:ring-red-500 bg-white ${field.name === 'mobileNumber' ? 'flex-1' : ''}`}
                            />
                            {field.name === 'mobileNumber' && !isCashier && (
                              <Button type="button" onClick={requestOTP} variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                                Get OTP
                              </Button>
                            )}
                          </div>
                        )}
                        
                        {field.name === 'mobileNumber' && !isCashier && otpSent && (
                          <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-100">
                            <Label htmlFor="otp" className="text-red-900 font-bold block mb-2">Enter 4-digit OTP *</Label>
                            <Input 
                              id="otp" 
                              value={otp} 
                              onChange={(e) => setOtp(e.target.value)} 
                              placeholder="Enter OTP" 
                              className="border-red-300 focus-visible:ring-red-500 bg-white max-w-xs" 
                            />
                            <p className="text-xs text-red-600 mt-1">Sent to {formData.mobileNumber}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                </div>
              ))
            )}
            </CardContent>
            <CardFooter className="bg-slate-50 border-t p-6 rounded-b-lg">
              <Button className="w-full text-lg h-12 bg-red-600 hover:bg-red-700" onClick={handleInitialSubmit} disabled={!isCashier && !otpSent}>
                {isCashier ? 'Review & Submit Cash Form' : 'Proceed'}
              </Button>
            </CardFooter>
          </>
        )}
      </Card>

      {/* Terms and Conditions Dialog */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="max-w-[100vw] max-h-[100vh] w-screen h-screen m-0 p-0 rounded-none border-none flex flex-col bg-white">
          <div className="flex-1 overflow-y-auto p-6 md:p-12">
            <DialogHeader>
              <DialogTitle className="text-3xl font-bold text-center text-red-700 bg-red-100 rounded-full py-3 mb-8 mx-auto w-64 shadow-sm border border-red-200">
                प्रतिज्ञा / Terms
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6 text-gray-800 my-8 text-lg md:text-xl text-justify max-w-4xl mx-auto">
              {serverTerms ? (
                serverTerms.split('\n').map((paragraph, index) => (
                  paragraph.trim() ? (
                    <p key={index} className="flex gap-3">
                      <span className="text-red-600 font-bold">{index + 1}.</span> 
                      <span>{paragraph}</span>
                    </p>
                  ) : null
                ))
              ) : (
                <>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">१.</span> <span>मी साईबाबांचा अनन्य दास असून मी श्री साईभजन सांस्कृतिक मंडळाच्या पदयात्रेत सहभागी होऊ इच्छितो.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">२.</span> <span>मी नित्यनियमाने पालखी घेण्यास प्रयत्न करेन व बाबांच्या नामस्मरणात व भजनात वेळ घालवीन.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">३.</span> <span>मी पालखी सोहळ्यात मद्यपान, अंमली पदार्थांचे सेवन (चरस, गांजा,गर्द वगैरे) करणार नाही. तसेच धुम्रपान व तंबाखू सेवन करणार नाही.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">४.</span> <span>मी श्री साईभजन सांस्कृतिक मंडळ व मंडळासाठी पुरस्कृत असलेली संस्था किंवा कंपनीच्या व्यतिरिक्त कोणत्याही वैयक्तिक पक्षाची, मंडळाची संस्थेची अथवा कंपनीची जाहिरात करणार नाही.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">५.</span> <span>पालखी सोहळ्यादरम्यान देण्यात येणारे भोजन हा साईप्रसाद समजून त्याबाबत कोणत्याही प्रकारची तक्रार न करता सेवन करीन. तसेच त्याव्यतिरिक्त इतरत्र कोठेही खाणार नाही.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">६.</span> <span>मी मंडळाने योजलेल्या दोन निशाणांपैकी पुढील निशाणाच्यापुढे जाणार नाही. तसेच शेवटच्या सांकेतिक निशाणाच्या मागे राहणार नाही.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">७.</span> <span>मी पदयात्रे दरम्यान चप्पल (स्लीपर) घालूनच चालीन.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">८.</span> <span>मी वैयक्तिक आवश्यक वस्तू उदा. बॅटरी, टॉवेल, चादर, झोळी, कानटोपी, स्वेटर, पाण्याची बाटली, इत्यादी न विसरता सोबत घेईन.</span></p>
                  <p className="flex gap-3"><span className="text-red-600 font-bold">९.</span> <span>मंडळाकडून वेळोवेळी येणारे SMS आणि त्याद्वारे येणारी माहिती व सुचना मला मान्य असतील.</span></p>
                </>
              )}
              
              <div className="mt-12 pt-6 border-t-2 border-red-100 flex items-start space-x-4 bg-red-50 p-6 rounded-xl">
                <Checkbox 
                  id="terms" 
                  checked={termsAccepted} 
                  onCheckedChange={setTermsAccepted}
                  className="mt-1 w-6 h-6 border-red-500 data-[state=checked]:bg-red-600 data-[state=checked]:text-white"
                />
                <label 
                  htmlFor="terms" 
                  className="text-red-900 font-bold cursor-pointer leading-tight text-xl"
                >
                  वरील सर्व नियम मला मान्य आहेत. त्याचे जर उल्लंघन झाले तर उपरोक्त मंडळ जो निर्णय घेईल तो मला मान्य असेल.
                  <span className="block font-normal text-base text-gray-600 mt-2">
                    (I accept all the above rules. If violated, I accept whatever decision the mandal takes.)
                  </span>
                </label>
              </div>
            </div>
          </div>
          
          <div className="bg-slate-50 border-t border-slate-200 p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] shrink-0">
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg" onClick={() => setShowTerms(false)}>
                Cancel
              </Button>
              <Button 
                size="lg"
                onClick={submitRegistration} 
                disabled={!termsAccepted || loading}
                className="w-full sm:w-auto h-14 px-12 bg-red-600 hover:bg-red-700 text-white text-lg font-bold shadow-lg shadow-red-600/30"
              >
                {loading ? 'Submitting...' : 'Confirm & Register'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
