import fs from 'fs';
import path from 'path';

const pagesDir = '/Users/ratan/Developer/saibhajan/frontend/src/pages';
const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.jsx'));

const titles = {
  'AboutPage.jsx': 'About Us - Shree Sai Bhajan Sanskrutik Mandal',
  'ActivitiesPage.jsx': 'Our Activities - Shree Sai Bhajan Sanskrutik Mandal',
  'AdminDashboard.jsx': 'Admin Dashboard - Shree Sai Bhajan',
  'AdminLogin.jsx': 'Admin Login - Shree Sai Bhajan',
  'ContactPage.jsx': 'Contact Us - Shree Sai Bhajan Sanskrutik Mandal',
  'HomePage.jsx': 'Home - Shree Sai Bhajan Sanskrutik Mandal',
  'PaymentPage.jsx': 'Complete Payment - Shree Sai Bhajan Sanskrutik Mandal',
  'RegistrationPage.jsx': 'Registration - Padyatra 2026'
};

for (const file of files) {
  let content = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  const title = titles[file];
  
  if (!content.includes('useEffect')) {
    if (content.includes("import { useState } from 'react';")) {
      content = content.replace("import { useState } from 'react';", "import { useState, useEffect } from 'react';");
    } else if (content.includes("import React, { useState } from 'react';")) {
      content = content.replace("import React, { useState } from 'react';", "import React, { useState, useEffect } from 'react';");
    } else {
      content = "import { useEffect } from 'react';\n" + content;
    }
  }

  // Identify component definition
  const componentRegex = /export default function \w+\([^)]*\)\s*{|function \w+\([^)]*\)\s*{|const \w+\s*=\s*\([^)]*\)\s*=>\s*{/;
  const match = content.match(componentRegex);
  
  if (match) {
    const insertPos = match.index + match[0].length;
    const effectString = `\n  useEffect(() => {\n    document.title = "${title}";\n  }, []);\n`;
    
    if (!content.includes(`document.title = "${title}"`)) {
        content = content.slice(0, insertPos) + effectString + content.slice(insertPos);
        fs.writeFileSync(path.join(pagesDir, file), content, 'utf8');
        console.log(`Updated ${file}`);
    }
  }
}
