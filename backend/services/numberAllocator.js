import fs from 'fs';
import path from 'path';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';
import Prebooking from '../models/Prebooking.js';
import Registration from '../models/Registration.js';
import Counter from '../models/Counter.js';
import Setting from '../models/Setting.js';

/**
 * Checks whether a prebooking record is currently active (not claimed and not expired).
 */
export function isPrebookingActive(prebooking, globalExpiryDate = null, now = new Date()) {
  if (!prebooking) return false;
  if (prebooking.isClaimed) return false;

  // 1. If individual record has an explicit expiresAt date
  if (prebooking.expiresAt) {
    return now <= new Date(prebooking.expiresAt);
  }

  // 2. If global reservation expiry setting is active
  if (globalExpiryDate) {
    return now <= new Date(globalExpiryDate);
  }

  // 3. If no expiry date is set, reservation stays active indefinitely
  return true;
}

/**
 * Resolves the global reservation expiry date from settings.
 */
export async function getGlobalReservationExpiry(transaction = null) {
  try {
    const setting = await Setting.findByPk('RESERVATION_EXPIRY_DATE', { transaction });
    if (setting && setting.value && String(setting.value).trim()) {
      const raw = String(setting.value).trim();
      let normalized = raw;
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
        normalized = `${raw}:00+05:30`;
      } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(raw)) {
        normalized = `${raw}+05:30`;
      }
      const parsed = new Date(normalized);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error fetching RESERVATION_EXPIRY_DATE:', err);
  }
  return null;
}

/**
 * Smart Number Allocator:
 * - Allocates Form #0 for Sai Baba.
 * - Respects manual customFormNumber if provided by Admin.
 * - Allocates prebooked reserved number if devotee Aadhaar matches an active prebooking.
 * - For regular devotees: Skips all currently active/locked prebooked numbers and already registered numbers.
 * - When prebooking deadline passes: Unclaimed numbers automatically become available for regular devotees!
 */
export async function allocateFormNumber({
  aadharNumber = '',
  currentYear = new Date().getFullYear(),
  isSaiBaba = false,
  customFormNumber = null,
  prebookedOnly = false,
  transaction = null
}) {
  // 1. Special token for Shri Sai Baba
  if (isSaiBaba) {
    return 0;
  }

  // 2. Manual Admin Form Number override
  if (customFormNumber !== null && customFormNumber !== undefined && !isNaN(customFormNumber)) {
    return parseInt(customFormNumber, 10);
  }

  const cleanAadhar = String(aadharNumber || '').replace(/\D/g, '').trim();
  const now = new Date();
  const globalExpiryDate = await getGlobalReservationExpiry(transaction);

  // 3. Prebooked Devotee Check:
  // If the devotee provided a matching 12-digit Aadhaar that has an active (unclaimed & unexpired) reservation
  if (/^[0-9]{12}$/.test(cleanAadhar)) {
    const prebooking = await Prebooking.findOne({
      where: { 
        aadharNumber: cleanAadhar, 
        year: currentYear, 
        isClaimed: false 
      },
      transaction,
      lock: transaction ? transaction.LOCK.UPDATE : undefined
    });

    if (prebooking && isPrebookingActive(prebooking, globalExpiryDate, now)) {
      // Defense-in-depth: Ensure this reserved formNumber is not already claimed/registered by anyone else
      const alreadyTaken = await Registration.findOne({
        where: {
          formNumber: prebooking.formNumber,
          year: currentYear
        },
        transaction
      });
      if (alreadyTaken && alreadyTaken.idNumber !== cleanAadhar) {
        console.error(`CRITICAL DUPLICATE CONFLICT: Form #${prebooking.formNumber} is already registered to ${alreadyTaken.fullName} (${alreadyTaken.idNumber}). Refusing to assign to ${cleanAadhar}!`);
        const err = new Error(`फॉर्म क्रमांक #${prebooking.formNumber} आधीच प्रत्यक्ष नोंदणीमध्ये नोंदणीकृत झाला आहे (${alreadyTaken.fullName}). कृपया मंडळाशी संपर्क साधा.`);
        err.code = 'FORM_NUMBER_CONFLICT';
        throw err;
      }

      prebooking.isClaimed = true;
      prebooking.claimedAt = now;
      await prebooking.save({ transaction });
      return prebooking.formNumber;
    }
  }

  // Defense-in-depth: Never fall back to the open counter pool when PREBOOKED_ONLY is enforced
  if (prebookedOnly) {
    const err = new Error('Registrations are currently restricted to reserved Aadhaar numbers only.');
    err.code = 'PREBOOKED_ONLY_VIOLATION';
    throw err;
  }

  // 4. Regular Devotee Allocation:
  // Fetch and lock the year counter
  let counter = await Counter.findByPk(currentYear, { 
    transaction, 
    lock: transaction ? transaction.LOCK.UPDATE : undefined 
  });
  if (!counter) {
    counter = await Counter.create({ year: currentYear, seq: 1 }, { transaction });
  }

  // Set of all numbers that cannot be assigned to regular devotees
  const unavailableNumbers = new Set();
  unavailableNumbers.add(0); // Reserved for Shri Sai Baba

  // (a) Numbers already registered for this year
  const existingRegistrations = await Registration.findAll({
    where: { 
      year: currentYear,
      formNumber: { [Op.ne]: null }
    },
    attributes: ['formNumber'],
    transaction
  });
  for (const reg of existingRegistrations) {
    if (reg.formNumber !== null && reg.formNumber !== undefined) {
      unavailableNumbers.add(Number(reg.formNumber));
    }
  }

  // (b) Numbers currently locked in ACTIVE (unclaimed & unexpired) prebookings
  const pendingPrebookings = await Prebooking.findAll({
    where: { 
      year: currentYear, 
      isClaimed: false 
    },
    transaction
  });

  for (const pb of pendingPrebookings) {
    if (isPrebookingActive(pb, globalExpiryDate, now)) {
      unavailableNumbers.add(Number(pb.formNumber));
    }
  }

  // (c) Numbers 1801-2100 reserved for drivers and internal team free forms
  for (let num = 1801; num <= 2100; num++) {
    unavailableNumbers.add(num);
  }

  // Find lowest positive integer candidate not in unavailableNumbers
  let candidate = 1;
  while (unavailableNumbers.has(candidate)) {
    candidate++;
  }

  // Keep counter sequence in sync
  if (candidate >= counter.seq) {
    counter.seq = candidate + 1;
    await counter.save({ transaction });
  }

  return candidate;
}

/**
 * Checks if an Aadhaar matches an active (unclaimed & unexpired) prebooking.
 * If matched, claims and returns the reserved formNumber immediately so reserved holders keep their ID.
 * If not matched, returns null (allowing open registration to defer ID allocation until payment succeeds).
 */
export async function claimPrebookingFormNumberIfAny({
  aadharNumber = '',
  currentYear = new Date().getFullYear(),
  transaction = null
}) {
  const cleanAadhar = String(aadharNumber || '').replace(/\D/g, '').trim();
  if (!/^[0-9]{12}$/.test(cleanAadhar)) return null;

  const now = new Date();
  const globalExpiryDate = await getGlobalReservationExpiry(transaction);

  const prebooking = await Prebooking.findOne({
    where: {
      aadharNumber: cleanAadhar,
      year: currentYear,
      isClaimed: false
    },
    transaction,
    lock: transaction ? transaction.LOCK.UPDATE : undefined
  });

  if (prebooking && isPrebookingActive(prebooking, globalExpiryDate, now)) {
    const alreadyTaken = await Registration.findOne({
      where: {
        formNumber: prebooking.formNumber,
        year: currentYear
      },
      transaction
    });
    if (alreadyTaken && alreadyTaken.idNumber !== cleanAadhar) {
      console.error(`CRITICAL DUPLICATE CONFLICT: Form #${prebooking.formNumber} is already registered to ${alreadyTaken.fullName} (${alreadyTaken.idNumber}). Refusing to assign to ${cleanAadhar}!`);
      const err = new Error(`फॉर्म क्रमांक #${prebooking.formNumber} आधीच प्रत्यक्ष नोंदणीमध्ये नोंदणीकृत झाला आहे (${alreadyTaken.fullName}). कृपया मंडळाशी संपर्क साधा.`);
      err.code = 'FORM_NUMBER_CONFLICT';
      throw err;
    }

    prebooking.isClaimed = true;
    prebooking.claimedAt = now;
    await prebooking.save({ transaction });
    return prebooking.formNumber;
  }

  return null;
}

/**
 * Payment-First ID Allocation:
 * Atomically assigns a formNumber to an unpaid open registration upon successful payment,
 * and moves any documents stored in uploads/pending_<regId>/ into uploads/<formNumber>/.
 * Safe against concurrent /verify + background sweeper hits via SELECT ... FOR UPDATE.
 */
export async function assignFormNumberOnPayment(registrationId, externalTransaction = null) {
  const run = async (t) => {
    const reg = await Registration.findByPk(registrationId, {
      transaction: t,
      lock: t.LOCK.UPDATE
    });
    if (!reg) return null;

    if (reg.formNumber !== null && reg.formNumber !== undefined) {
      return reg.formNumber;
    }

    const assignedFormNumber = await allocateFormNumber({
      aadharNumber: reg.idNumber || '',
      currentYear: reg.year || new Date().getFullYear(),
      isSaiBaba: false,
      prebookedOnly: false,
      transaction: t
    });

    const oldPrefix = `/uploads/pending_${reg.id}/`;
    const newPrefix = `/uploads/${assignedFormNumber}/`;
    const updatePayload = { formNumber: assignedFormNumber };

    for (const col of ['photoUrl', 'idProofUrl', 'panUrl', 'drivingLicenceUrl', 'otherUrl']) {
      if (reg[col] && String(reg[col]).startsWith(oldPrefix)) {
        updatePayload[col] = String(reg[col]).replace(oldPrefix, newPrefix);
      }
    }

    await reg.update(updatePayload, { transaction: t });

    // Move uploaded files from uploads/pending_<id>/ to uploads/<assignedFormNumber>/
    try {
      const uploadsRoot = path.join(process.cwd(), 'uploads');
      const oldDir = path.join(uploadsRoot, `pending_${reg.id}`);
      const newDir = path.join(uploadsRoot, String(assignedFormNumber));
      if (fs.existsSync(oldDir)) {
        if (!fs.existsSync(newDir)) {
          fs.mkdirSync(newDir, { recursive: true });
        }
        for (const file of fs.readdirSync(oldDir)) {
          const src = path.join(oldDir, file);
          const dst = path.join(newDir, file);
          if (fs.statSync(src).isFile()) {
            fs.copyFileSync(src, dst);
            fs.unlinkSync(src);
          }
        }
        try { fs.rmdirSync(oldDir); } catch {}
        console.log(`[NumberAllocator] Moved pending uploads from pending_${reg.id}/ to ${assignedFormNumber}/`);
      }
    } catch (moveErr) {
      console.error(`[NumberAllocator] Failed to move pending_${reg.id} uploads to ${assignedFormNumber}:`, moveErr);
    }

    console.log(`[NumberAllocator] Payment-First assigned Form #${assignedFormNumber} to Registration ID #${reg.id} (${reg.fullName})`);
    return assignedFormNumber;
  };

  if (externalTransaction) {
    return run(externalTransaction);
  }
  return sequelize.transaction(run);
}

export default {
  allocateFormNumber,
  claimPrebookingFormNumberIfAny,
  assignFormNumberOnPayment,
  isPrebookingActive,
  getGlobalReservationExpiry
};

