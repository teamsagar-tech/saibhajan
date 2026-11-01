import sequelize from './config/database.js';
import FormField from './models/FormField.js';
import Defaulter from './models/Defaulter.js';
import Attendance from './models/Attendance.js';
import Setting from './models/Setting.js';
import Admin from './models/Admin.js';
import { DEFAULT_FEE_SLABS } from './services/feeService.js';

async function migrate() {
  try {
    console.log('--- Starting Migration for 15 Form Change Tracker Items ---');

    // 1. Sync new models
    await Defaulter.sync({ alter: true });
    console.log('✓ Synced Defaulter model.');

    await Attendance.sync({ alter: true });
    console.log('✓ Synced Attendance model.');

    // 2. Add columns to payments and registrations if not present
    try {
      await sequelize.query("ALTER TABLE `payments` MODIFY COLUMN `paymentMode` VARCHAR(50) DEFAULT 'Razorpay';");
    } catch (e) { console.log('Notice: paymentMode modify:', e.message); }

    try {
      await sequelize.query("ALTER TABLE `payments` ADD COLUMN `collectorId` INT NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `payments` ADD COLUMN `collectorName` VARCHAR(255) NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `payments` ADD COLUMN `couponCode` VARCHAR(100) NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `cashCollectorId` INT NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `cashCollectorName` VARCHAR(255) NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `kitDelivered` TINYINT(1) DEFAULT 0;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `kitDeliveredAt` DATETIME NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `kitDeliveredBy` VARCHAR(255) NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `kitDeliveryChannel` VARCHAR(50) NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `ipAddress` VARCHAR(255) NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `userAgent` TEXT NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `registrations` ADD COLUMN `browserConfig` JSON NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `attendances` ADD COLUMN `session` VARCHAR(20) DEFAULT 'Morning' NOT NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `admins` MODIFY COLUMN `role` VARCHAR(50) DEFAULT 'Organizer';");
    } catch (e) { /* Column modify */ }

    try {
      await sequelize.query("ALTER TABLE `admins` ADD COLUMN `marathiName` VARCHAR(255) NULL;");
    } catch (e) { /* Column may already exist */ }

    try {
      await sequelize.query("ALTER TABLE `admins` ADD COLUMN `signatureUrl` TEXT NULL;");
    } catch (e) { /* Column may already exist */ }

    // Seed Attendance Taker Account
    const [attAdmin, attCreated] = await Admin.findOrCreate({
      where: { email: 'attendance@saibhajan.com' },
      defaults: {
        email: 'attendance@saibhajan.com',
        password: 'password123',
        name: 'Attendance Counter',
        mobileNumber: '9999988888',
        role: 'AttendanceTaker'
      }
    });
    if (attCreated) {
      console.log('✓ Created default AttendanceTaker user (attendance@saibhajan.com / password123)');
    }

    // Seed / Update Manish Parab Account with Signature
    let manishAdmin = await Admin.findOne({
      where: {
        [sequelize.Sequelize.Op.or]: [
          { email: 'manish@saibhajan.com' },
          { email: 'manishparab@saibhajan.com' },
          { name: 'Manish Parab' }
        ]
      }
    });

    if (!manishAdmin) {
      manishAdmin = await Admin.create({
        name: 'Manish Parab',
        marathiName: 'मनिष परब',
        email: 'manish@saibhajan.com',
        password: 'password123',
        mobileNumber: '9869183860',
        role: 'Cashier',
        signatureUrl: '/vasul_karnara_signature.png'
      });
      console.log('✓ Created Manish Parab user (manish@saibhajan.com / password123)');
    } else {
      manishAdmin.name = 'Manish Parab';
      manishAdmin.marathiName = 'मनिष परब';
      manishAdmin.signatureUrl = '/vasul_karnara_signature.png';
      await manishAdmin.save();
      console.log('✓ Updated Manish Parab user with signature (/vasul_karnara_signature.png) and Marathi name (मनिष परब)');
    }

    // Set Manish Parab as DEFAULT_CASHIER_ID for website registrations
    const [defCashierSetting] = await Setting.findOrCreate({
      where: { key: 'DEFAULT_CASHIER_ID' },
      defaults: { key: 'DEFAULT_CASHIER_ID', value: String(manishAdmin.id) }
    });
    if (defCashierSetting) {
      defCashierSetting.value = String(manishAdmin.id);
      await defCashierSetting.save();
      console.log(`✓ Set Manish Parab (ID: ${manishAdmin.id}) as DEFAULT_CASHIER_ID`);
    }

    console.log('✓ Updated payments, registrations, and attendances table schema.');

    // 3. Dynamic Form Fields Updates (in form_fields table)
    // Item 4: Remove homeContactNumber
    await FormField.destroy({ where: { name: 'homeContactNumber' } });
    console.log('✓ Removed homeContactNumber from form_fields.');

    // Item 1, 2, 3, 5, 7, 8, 9: Define exact target fields in dynamic form
    const dynamicFieldsConfig = [
      {
        name: 'fullName',
        label: 'Full Name',
        label_mr: 'पूर्ण नाव',
        label_hi: 'पूरा नाम',
        type: 'text',
        group: 'स्वतःची माहिती (Personal Information)',
        isCore: true,
        order: 1,
        validations: { required: true }
      },
      {
        name: 'marathiName',
        label: 'Marathi Name (Optional)',
        label_mr: 'मराठीत नाव (ऐच्छिक)',
        label_hi: 'मराठी में नाम (वैकल्पिक)',
        type: 'text',
        group: 'स्वतःची माहिती (Personal Information)',
        isCore: true,
        order: 2,
        validations: { required: false }
      },
      {
        name: 'dateOfBirth',
        label: 'Date of Birth',
        label_mr: 'जन्म तारीख',
        label_hi: 'जन्म तिथि',
        type: 'date',
        group: 'स्वतःची माहिती (Personal Information)',
        isCore: true,
        order: 3,
        validations: { required: true }
      },
      {
        name: 'bloodGroup',
        label: 'Blood Group',
        label_mr: 'रक्त गट',
        label_hi: 'रक्त समूह',
        type: 'select',
        group: 'स्वतःची माहिती (Personal Information)',
        isCore: true,
        order: 4,
        options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', "Don't Know"],
        validations: { required: true }
      },
      // Personal Details (Renamed from Contact Details)
      {
        name: 'mobileNumber',
        label: 'Mobile Number',
        label_mr: 'व्हॉट्सॲप / मोबाइल नंबर',
        label_hi: 'व्हाट्सएप / मोबाइल नंबर',
        type: 'text',
        group: 'वैयक्तिक माहिती (Personal Details)',
        isCore: true,
        order: 5,
        validations: { required: true, pattern: '^[0-9]{10}$' }
      },
      {
        name: 'email',
        label: 'Email Address (Optional)',
        label_mr: 'ईमेल पत्ता (ऐच्छिक)',
        label_hi: 'ईमेल पता (वैकल्पिक)',
        type: 'email',
        group: 'वैयक्तिक माहिती (Personal Details)',
        isCore: true,
        order: 6,
        validations: { required: false }
      },
      {
        name: 'address',
        label: 'Full Residential Address',
        label_mr: 'पूर्ण निवासी पत्ता',
        label_hi: 'पूरा आवासीय पता',
        type: 'text',
        group: 'वैयक्तिक माहिती (Personal Details)',
        isCore: true,
        order: 7,
        validations: { required: true }
      },
      // Professional Details
      {
        name: 'profession',
        label: 'Profession',
        label_mr: 'व्यवसाय / नोकरी',
        label_hi: 'व्यवसाय / नौकरी',
        type: 'text',
        group: 'व्यवसायाची माहिती (Professional Details)',
        isCore: true,
        order: 8,
        validations: { required: true }
      },
      {
        name: 'occupationAddress',
        label: 'Occupation/Office Address',
        label_mr: 'कामाचे ठिकाण / ऑफिस पत्ता',
        label_hi: 'कार्यस्थल / कार्यालय का पता',
        type: 'text',
        group: 'व्यवसायाची माहिती (Professional Details)',
        isCore: true,
        order: 9,
        validations: { required: false }
      },
      // Guardian Details (Mandatory)
      {
        name: 'guardianName',
        label: 'Guardian Name',
        label_mr: 'पालकाचे नाव',
        label_hi: 'अभिभावक का नाम',
        type: 'text',
        group: 'पालकाची माहिती (Guardian Details)',
        isCore: true,
        order: 10,
        validations: { required: true }
      },
      {
        name: 'guardianRelationship',
        label: 'Relationship with Guardian',
        label_mr: 'पालकाशी नाते (उदा. वडील, आई, पती)',
        label_hi: 'अभिभावक से संबंध (उदा. पिता, माता, पति)',
        type: 'text',
        group: 'पालकाची माहिती (Guardian Details)',
        isCore: true,
        order: 11,
        validations: { required: true }
      },
      {
        name: 'guardianMobileNumber',
        label: 'Guardian WhatsApp / Mobile Number',
        label_mr: 'पालकाचा व्हॉट्सॲप / मोबाइल नंबर',
        label_hi: 'अभिभावक का व्हाट्सएप / मोबाइल नंबर',
        type: 'text',
        group: 'पालकाची माहिती (Guardian Details)',
        isCore: true,
        order: 12,
        validations: { required: true, pattern: '^[0-9]{10}$' }
      },
      // Document Upload - Aadhaar Only & 12 digits
      {
        name: 'idProofType',
        label: 'ID Proof Type',
        label_mr: 'ओळख पुरावा (आधार कार्ड)',
        label_hi: 'पहचान प्रमाण (आधार कार्ड)',
        type: 'select',
        group: 'कागदपत्रे (Document Upload)',
        isCore: true,
        order: 13,
        options: ['Aadhaar Card'],
        validations: { required: true }
      },
      {
        name: 'idNumber',
        label: 'Aadhaar Card Number',
        label_mr: 'आधार कार्ड क्रमांक (१२ अंक)',
        label_hi: 'आधार कार्ड नंबर (१२ अंक)',
        type: 'text',
        group: 'कागदपत्रे (Document Upload)',
        isCore: true,
        order: 14,
        validations: { required: true, pattern: '^[0-9]{12}$', minLength: 12, maxLength: 12 }
      },
      {
        name: 'photoUrl',
        label: 'Passport Photo (Live Camera)',
        label_mr: 'पासपोर्ट फोटो (लाईव्ह कॅमेरा)',
        label_hi: 'पासपोर्ट फोटो (लाइव कैमरा)',
        type: 'file',
        group: 'कागदपत्रे (Document Upload)',
        isCore: true,
        order: 15,
        validations: { required: true }
      },
      {
        name: 'idProofUrl',
        label: 'Aadhaar Card Document',
        label_mr: 'आधार कार्ड प्रत (कागदपत्र)',
        label_hi: 'आधार कार्ड प्रति (दस्तावेज़)',
        type: 'file',
        group: 'कागदपत्रे (Document Upload)',
        isCore: true,
        order: 16,
        validations: { required: true }
      }
    ];

    for (const f of dynamicFieldsConfig) {
      const existing = await FormField.findOne({ where: { name: f.name } });
      if (existing) {
        await existing.update(f);
      } else {
        await FormField.create(f);
      }
    }
    console.log('✓ Successfully upserted all dynamic form fields in database.');

    // 4. Update Settings
    await Setting.upsert({ key: 'TOTAL_PADYATRA_DAYS', value: '10' });
    await Setting.findOrCreate({
      where: { key: 'DAILY_REPORT_EMAILS' },
      defaults: { key: 'DAILY_REPORT_EMAILS', value: 'admin@shrisaibhajansanskrutikmandal.com' }
    });
    await Setting.findOrCreate({
      where: { key: 'ATTENDANCE_SCANNER_PIN' },
      defaults: { key: 'ATTENDANCE_SCANNER_PIN', value: '1234' }
    });
    await Setting.findOrCreate({
      where: { key: 'KIT_SCANNER_PIN' },
      defaults: { key: 'KIT_SCANNER_PIN', value: '1234' }
    });
    await Setting.findOrCreate({
      where: { key: 'BHANDARA_DATE' },
      defaults: { key: 'BHANDARA_DATE', value: 'शनिवार दि. ९ जानेवारी २०२७' }
    });
    await Setting.findOrCreate({
      where: { key: 'PADYATRA_START_DATE' },
      defaults: { key: 'PADYATRA_START_DATE', value: 'बुधवार दि. २३ डिसेंबर २०२६ रोजी सकाळी ठिक ७.०० वाजता' }
    });
    await Setting.findOrCreate({
      where: { key: 'REGISTRATION_NUMBER' },
      defaults: { key: 'REGISTRATION_NUMBER', value: 'M-960/99' }
    });
    await Setting.findOrCreate({
      where: { key: 'FEE_SLABS' },
      defaults: { key: 'FEE_SLABS', value: JSON.stringify(DEFAULT_FEE_SLABS) }
    });
    console.log('✓ Set default settings for TOTAL_PADYATRA_DAYS, DAILY_REPORT_EMAILS, ATTENDANCE_SCANNER_PIN, BHANDARA_DATE, PADYATRA_START_DATE, REGISTRATION_NUMBER, and FEE_SLABS.');

    console.log('--- Migration Finished Successfully! ---');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed with error:', err);
    process.exit(1);
  }
}

migrate();
