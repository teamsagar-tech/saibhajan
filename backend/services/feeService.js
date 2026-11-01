import Setting from '../models/Setting.js';

export const DEFAULT_FEE_SLABS = [
  {
    id: 'slab-1',
    label: 'पहिली मुदत (Till 21 Dec, 6:00 AM)',
    until: '2026-12-21T06:00',
    fee: 1700
  },
  {
    id: 'slab-2',
    label: 'दुसरी मुदत (21 Dec 6:00 AM - 25 Dec 6:00 AM)',
    until: '2026-12-25T06:00',
    fee: 2000
  },
  {
    id: 'slab-3',
    label: 'अंतिम मुदत (Post 25 Dec - 30 Dec)',
    until: '2026-12-30T23:59',
    fee: 2200
  }
];

/**
 * Calculates current registration fee dynamically based on configured slabs and current timestamp.
 */
export async function getCurrentRegistrationFee() {
  try {
    const slabsSetting = await Setting.findByPk('FEE_SLABS');
    let slabs = DEFAULT_FEE_SLABS;
    
    if (slabsSetting && slabsSetting.value) {
      try {
        const parsed = JSON.parse(slabsSetting.value);
        if (Array.isArray(parsed) && parsed.length > 0) {
          slabs = parsed;
        }
      } catch (e) {
        console.error('Error parsing FEE_SLABS setting, using defaults:', e);
      }
    }

    const now = new Date();
    
    // Sort slabs by date ascending
    const sortedSlabs = [...slabs].sort((a, b) => new Date(a.until) - new Date(b.until));

    for (const slab of sortedSlabs) {
      if (slab.until) {
        const slabDate = new Date(slab.until);
        if (now <= slabDate) {
          return {
            amount: parseInt(slab.fee, 10) || 1700,
            currentSlab: slab,
            allSlabs: sortedSlabs
          };
        }
      }
    }

    // If past all slabs, use the last slab's fee
    const lastSlab = sortedSlabs[sortedSlabs.length - 1];
    return {
      amount: parseInt(lastSlab?.fee, 10) || 2200,
      currentSlab: lastSlab || null,
      allSlabs: sortedSlabs
    };
  } catch (err) {
    console.error('Error in getCurrentRegistrationFee:', err);
    return {
      amount: 1700,
      currentSlab: DEFAULT_FEE_SLABS[0],
      allSlabs: DEFAULT_FEE_SLABS
    };
  }
}

