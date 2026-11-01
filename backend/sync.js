import sequelize from './config/database.js';
import Admin from './models/Admin.js';
import Counter from './models/Counter.js';
import Coupon from './models/Coupon.js';
import Prebooking from './models/Prebooking.js';
import Registration from './models/Registration.js';
import Setting from './models/Setting.js';
import OTP from './models/OTP.js';
import Payment from './models/Payment.js';
import FormField from './models/FormField.js';
import PageContent from './models/PageContent.js';
import GalleryImage from './models/GalleryImage.js';

async function syncAndSeed() {
  try {
    console.log('Syncing database...');
    // Drop and recreate all tables for dev
    await sequelize.sync({ force: true });
    
    console.log('Database synced. Seeding initial data...');

    // 1. Seed Admin
    await Admin.create({
      email: 'admin@saibhajan.com',
      password: 'password123',
      name: 'Super Admin',
      mobileNumber: '9876543210', // Default admin mobile for OTP
      role: 'SuperAdmin'
    });

    await Admin.create({
      email: 'cashier@saibhajan.com',
      password: 'password123',
      name: 'Cash Counter',
      mobileNumber: '9999999999',
      role: 'Cashier'
    });

    // 2. Seed Settings
    const currentYear = new Date().getFullYear();
    await Setting.bulkCreate([
      { key: 'REGISTRATION_FEE', value: '1700' },
      { key: 'ALLOW_MULTIPLE_FORMS_PER_NUMBER', value: 'false' },
      { key: 'ID_CARD_BACKGROUND_URL', value: '' },
      { key: 'CURRENT_EVENT_YEAR', value: currentYear.toString() }
    ]);

    // 3. Seed Counter for current year
    await Counter.create({
      year: currentYear,
      seq: 1
    });

    // 4. Seed sample Prebooking
    await Prebooking.create({
      mobileNumber: '9999999999',
      formNumber: 50,
      year: currentYear,
      isClaimed: false
    });

    // 5. Seed sample Coupon
    await Coupon.create({
      code: 'FREEFORM',
      discountAmount: 1700,
      isActive: true,
      maxUses: 10,
      currentUses: 0,
      year: currentYear
    });

    // 6. Seed core form fields
    const coreFields = [
      { name: 'fullName', label: 'Full Name', type: 'text', group: 'स्वतःची माहिती (Personal Information)', isCore: true, order: 1, validations: { required: true } },
      { name: 'marathiName', label: 'Marathi Name (Optional)', type: 'text', group: 'स्वतःची माहिती (Personal Information)', isCore: true, order: 2, validations: { required: false } },
      { name: 'dateOfBirth', label: 'Date of Birth', type: 'date', group: 'स्वतःची माहिती (Personal Information)', isCore: true, order: 3, validations: { required: true } },
      { name: 'bloodGroup', label: 'Blood Group', type: 'select', group: 'स्वतःची माहिती (Personal Information)', isCore: true, order: 4, options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Don\'t Know'], validations: { required: true } },
      
      { name: 'mobileNumber', label: 'Mobile Number', type: 'text', group: 'वैयक्तिक माहिती (Personal Details)', isCore: true, order: 5, validations: { required: true, pattern: '^[0-9]{10}$' } },
      { name: 'email', label: 'Email Address', type: 'email', group: 'वैयक्तिक माहिती (Personal Details)', isCore: true, order: 6, validations: { required: false } },
      { name: 'address', label: 'Full Residential Address', type: 'text', group: 'वैयक्तिक माहिती (Personal Details)', isCore: true, order: 7, validations: { required: true } },
      
      { name: 'profession', label: 'Profession', type: 'text', group: 'व्यवसायाची माहिती (Professional Details)', isCore: true, order: 8, validations: { required: true } },
      { name: 'occupationAddress', label: 'Occupation/Office Address', type: 'text', group: 'व्यवसायाची माहिती (Professional Details)', isCore: true, order: 9, validations: { required: false } },
      
      { name: 'guardianName', label: 'Guardian Name', type: 'text', group: 'पालकाची माहिती (Guardian Details)', isCore: true, order: 10, validations: { required: true } },
      { name: 'guardianRelationship', label: 'Relationship with Guardian', type: 'text', group: 'पालकाची माहिती (Guardian Details)', isCore: true, order: 11, validations: { required: true } },
      { name: 'guardianMobileNumber', label: 'Guardian WhatsApp / Mobile Number', type: 'text', group: 'पालकाची माहिती (Guardian Details)', isCore: true, order: 12, validations: { required: true, pattern: '^[0-9]{10}$' } },
      
      { name: 'idProofType', label: 'ID Proof Type', type: 'select', group: 'कागदपत्रे (Document Upload)', isCore: true, order: 13, options: ['Aadhaar Card'], validations: { required: true } },
      { name: 'idNumber', label: 'Aadhaar Card Number', type: 'text', group: 'कागदपत्रे (Document Upload)', isCore: true, order: 14, validations: { required: true, pattern: '^[0-9]{12}$', minLength: 12, maxLength: 12 } },
      { name: 'photoUrl', label: 'Passport Photo', type: 'file', group: 'कागदपत्रे (Document Upload)', isCore: true, order: 15, validations: { required: true } },
      { name: 'idProofUrl', label: 'ID Proof Document', type: 'file', group: 'कागदपत्रे (Document Upload)', isCore: true, order: 16, validations: { required: true } }
    ];
    await FormField.bulkCreate(coreFields);

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error syncing database:', err);
    process.exit(1);
  }
}

syncAndSeed();
