// Padyatra Content Index - Exports Marathi, Hindi, and English separate files
import padyatraMr from './padyatra.mr';
import padyatraHi from './padyatra.hi';
import padyatraEn from './padyatra.en';

export { padyatraMr, padyatraHi, padyatraEn };

export const getPadyatraContent = (lang = 'mr') => {
  const code = (lang || 'mr').toLowerCase().slice(0, 2);
  if (code === 'hi') return padyatraHi;
  if (code === 'en') return padyatraEn;
  return padyatraMr;
};

export default getPadyatraContent;

