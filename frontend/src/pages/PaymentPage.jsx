import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';

export default function PaymentPage() {
  useEffect(() => {
    document.title = "Complete Payment - Shri Sai Bhajan Sanskrutik Mandal";
  }, []);

  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const registrationId = params.get('id') || location.state?.registrationId;

  const [loading, setLoading] = useState(false);
  const [basePrice, setBasePrice] = useState(1700);
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  const [regStatus, setRegStatus] = useState(null);
  const [payStatus, setPayStatus] = useState(null);
  const [userName, setUserName] = useState('');
  const [verifying, setVerifying] = useState(true);
  const [razorpayKey, setRazorpayKey] = useState('');

  useEffect(() => {
    if (!registrationId) {
      navigate('/register');
      return;
    }

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/payment/check-status/${registrationId}`);
        const data = await res.json();
        if (data.success) {
          setRegStatus(data.data.status);
          setPayStatus(data.data.paymentStatus);
          setUserName(data.data.fullName);
        } else {
          toast.error('Registration not found');
          navigate('/register');
        }
      } catch (err) {
        toast.error('Error verifying registration');
      }
      setVerifying(false);
    };

    const fetchPrice = async () => {
      try {
        const res = await fetch('/api/payment/price');
        const data = await res.json();
        if (data.success) {
          setBasePrice(data.price);
          if (data.razorpayKeyId) {
            setRazorpayKey(data.razorpayKeyId);
          }
        }
      } catch (err) {
        console.error(err);
      }
    };

    checkStatus();
    fetchPrice();
  }, [registrationId, navigate]);

  const handleApplyCoupon = async () => {
    try {
      const res = await fetch('/api/payment/apply-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode })
      });
      const data = await res.json();
      if (data.success) {
        setDiscountAmount(data.discountAmount);
        setCouponApplied(true);
        toast.success('Coupon applied successfully!');
      } else {
        toast.error(data.message || 'Invalid coupon');
        setCouponApplied(false);
        setDiscountAmount(0);
      }
    } catch (err) {
      console.error(err);
      toast.error('Error applying coupon');
    }
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    const res = await loadRazorpay();
    if (!res) {
      toast.error('Razorpay SDK failed to load. Are you online?');
      setLoading(false);
      return;
    }

    try {
      // 1. Create order on backend
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId, couponCode: couponApplied ? couponCode : undefined })
      });
      const orderData = await orderRes.json();
      
      if (!orderData.success) {
        toast.error('Failed to create order');
        setLoading(false);
        return;
      }

      if (orderData.isFree) {
        toast.success('Registration Successful! Your ID card will be sent shortly.');
        navigate('/register');
        return;
      }

      const resolvedKey = orderData.key || razorpayKey;
      if (!resolvedKey || resolvedKey === 'dummy_key_id') {
        toast.error('Payment gateway is not configured yet. Please contact Mandal admin.');
        setLoading(false);
        return;
      }

      // 2. Initialize Razorpay Checkout
      const options = {
        key: resolvedKey,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Saibhajan Padyatra 2026',
        description: 'Registration Fee',
        order_id: orderData.order.id,
        handler: async function (response) {
          // 3. Verify Payment Signature
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              registrationId
            })
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            toast.success('Payment Successful! Your digital receipt and ID card will be sent to your mobile/email shortly.');
            navigate('/register');
          } else {
            toast.error('Payment verification failed.');
          }
        },
        prefill: {
          name: '',
          email: '',
          contact: ''
        },
        theme: {
          color: '#3399cc'
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong.');
    }
    setLoading(false);
  };

  if (verifying) {
    return <div className="min-h-screen flex items-center justify-center text-lg text-slate-500">Verifying registration...</div>;
  }

  if (regStatus !== 'Approved') {
    return (
      <div className="min-h-screen bg-muted/30 p-4 md:p-8 flex justify-center items-center">
        <Card className="w-full max-w-md shadow-lg border-amber-200">
          <CardHeader className="bg-amber-50 rounded-t-lg border-b border-amber-100">
            <CardTitle className="text-2xl text-amber-700 text-center">Pending Approval</CardTitle>
          </CardHeader>
          <CardContent className="text-center text-slate-600 pt-6">
            Hi <strong>{userName}</strong>, your registration is currently under review by our team. 
            <br/><br/>
            You will receive a WhatsApp message when it is approved and ready for payment.
          </CardContent>
        </Card>
      </div>
    );
  }

  if (payStatus === 'Completed') {
    return (
      <div className="min-h-screen bg-muted/30 p-4 md:p-8 flex justify-center items-center">
        <Card className="w-full max-w-md shadow-lg border-emerald-200">
          <CardHeader className="bg-emerald-50 rounded-t-lg border-b border-emerald-100">
            <CardTitle className="text-2xl text-emerald-700 text-center">Payment Complete</CardTitle>
          </CardHeader>
          <CardContent className="text-center text-slate-600 pt-6">
            Hi <strong>{userName}</strong>, your payment has already been successfully completed!
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 p-4 md:p-8 flex justify-center items-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-primary text-center">Complete Payment</CardTitle>
          <CardDescription className="text-center">Please pay the registration fee to complete your enrollment.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-white border p-6 rounded-lg text-center shadow-sm">
            <p className="text-lg text-muted-foreground">Registration Fee</p>
            <p className="text-4xl font-bold mt-2">₹{Math.max(0, basePrice - discountAmount)}</p>
            {discountAmount > 0 && (
              <p className="text-sm text-green-600 mt-2 font-medium">Coupon applied: -₹{discountAmount}</p>
            )}
          </div>
          
          <div className="flex space-x-2 pt-2">
            <input 
              type="text" 
              placeholder="Coupon Code" 
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={couponCode} 
              onChange={(e) => setCouponCode(e.target.value)} 
              disabled={couponApplied}
            />
            <Button variant="outline" onClick={handleApplyCoupon} disabled={!couponCode || couponApplied}>
              {couponApplied ? 'Applied' : 'Apply'}
            </Button>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full text-lg h-12" onClick={handlePayment} disabled={loading}>
            {loading ? 'Processing...' : 'Pay with Razorpay'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
