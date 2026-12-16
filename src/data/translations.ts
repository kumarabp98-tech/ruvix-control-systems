export type Language = 'en' | 'kn';

export const COMPANY_WA = '916363394224';
export const SUPPORT_WA = '918884044448';
export const UNIT_PRICE = 5605;
export const MRP_PRICE = 8999;

export const ASSETS = {
  brandLogo: '/assets/aistudio/1797220207445_87b60f3f.png',
  controllerHero: '/assets/aistudio/1797188987585_e1a5995f.png',
  industrialInternals: '/src/assets/images/ruvix_industrial_internals_1797181440036.jpg',
  completeKit: '/assets/aistudio/1797188987585_e1a5995f.png',
  demoVideo: '/ruvix-demo.mp4',
} as const;

export const BRANCHES = [
  {
    cityEn: 'Mysuru',
    cityKn: 'ಮೈಸೂರು',
    roleEn: 'Branch',
    roleKn: 'ಶಾಖೆ',
    phoneDisplay: '6363394224',
    phoneIntl: '+91 6363394224',
    telHref: 'tel:+916363394224',
  },
  {
    cityEn: 'Hassan',
    cityKn: 'ಹಾಸನ',
    roleEn: 'Branch',
    roleKn: 'ಶಾಖೆ',
    phoneDisplay: '9008201036',
    phoneIntl: '+91 9008201036',
    telHref: 'tel:+919008201036',
  },
  {
    cityEn: 'Bengaluru',
    cityKn: 'ಬೆಂಗಳೂರು',
    roleEn: 'Branch',
    roleKn: 'ಶಾಖೆ',
    phoneDisplay: '8884044448',
    phoneIntl: '+91 8884044448',
    telHref: 'tel:+918884044448',
  },
] as const;

export type OrderBranchId = 'mysuru' | 'bengaluru' | 'hassan' | 'other';

export interface OrderBranchOption {
  id: OrderBranchId;
  labelEn: string;
  labelKn: string;
  waNumber: string;
  phoneIntl: string;
  deskEn: string;
  deskKn: string;
}

export const ORDER_BRANCHES: readonly OrderBranchOption[] = [
  {
    id: 'mysuru',
    labelEn: 'Mysuru Branch',
    labelKn: 'ಮೈಸೂರು ಶಾಖೆ',
    waNumber: '916363394224',
    phoneIntl: '+91 6363394224',
    deskEn: 'Mysuru Head Office',
    deskKn: 'ಮೈಸೂರು ಮುಖ್ಯ ಕಚೇರಿ',
  },
  {
    id: 'bengaluru',
    labelEn: 'Bengaluru Branch',
    labelKn: 'ಬೆಂಗಳೂರು ಶಾಖೆ',
    waNumber: '918884044448',
    phoneIntl: '+91 8884044448',
    deskEn: 'Bengaluru Sales & Service',
    deskKn: 'ಬೆಂಗಳೂರು ಸೇಲ್ಸ್ & ಸರ್ವಿಸ್',
  },
  {
    id: 'hassan',
    labelEn: 'Hassan Branch',
    labelKn: 'ಹಾಸನ ಶಾಖೆ',
    waNumber: '919008201036',
    phoneIntl: '+91 9008201036',
    deskEn: 'Hassan Sales & Service',
    deskKn: 'ಹಾಸನ ಸೇಲ್ಸ್ & ಸರ್ವಿಸ್',
  },
  {
    id: 'other',
    labelEn: 'Other City (Karnataka)',
    labelKn: 'ಇತರೆ ನಗರ (ಕರ್ನಾಟಕ)',
    waNumber: '916363394224',
    phoneIntl: '+91 6363394224',
    deskEn: 'Mysuru Central Dispatch',
    deskKn: 'ಮೈಸೂರು ಕೇಂದ್ರ ಡೆಲಿವರಿ ಡೆಸ್ಕ್',
  },
] as const;

export const CONTENT = {
  en: {
    topOrigin: 'Proudly Engineered in Karnataka: Mysuru · Hassan · Bengaluru',
    toggleLangLabel: 'ಕನ್ನಡದಲ್ಲಿ ನೋಡಿ',
    nav: {
      box: 'Kit & Quality',
      demo: 'Live Demo',
      reviews: 'Reviews',
      wiringFaq: 'Wiring & FAQ',
      warranty: 'Warranty',
      orderCta: 'Order Now',
    },
    hero: {
      heritage: 'Mysuru Craft · Hoysala Durability · Bengaluru Tech',
      title: 'RUVIX Smart Automatic Water Level Controller',
      tagline: '“Precision in Every Drop, Trust in Every Control”',
      desc: 'Complete Sump + Overhead Tank automation up to 1.5 HP Single-Phase pumps. 100% Shock-proof 12V Low-Voltage Safe Sensors and Heavy Industrial Material Used for Controller Build — zero cheap motherboards!',
      discountLabel: 'Special Launch Offer · 38% Off',
      mrpLabel: 'MRP ₹8,999',
      allInclusive: 'All-Inclusive Price · Free Delivery Across Karnataka',
      cta: 'Book Your RUVIX Controller Now',
      photoCaption: 'IP65 Waterproof Enclosure · Live LED Status Panel · 15A Auto/Bypass Switch',
    },
    specs: [
      { label: 'Pump Support', value: 'Up to 1.5 HP (1-Phase)' },
      { label: 'Build Quality', value: 'Heavy Industrial Material Used for Controller Build' },
      { label: 'Protection Rating', value: 'IP65 Waterproof Box' },
      { label: 'Sensor Safety', value: '12V Low-Voltage Safe Sensors' },
      { label: 'Assured Service', value: '1-Year Assured Service' },
    ],
    productInAction: {
      kicker: 'Watch RUVIX Solve Daily Tank Overflow',
      title: 'Product In Action',
      subtitle:
        'See how RUVIX automatically stops overhead tank overflow, protects your sump pump from dry-run burnout, and delivers complete peace of mind for every home.',
      highlights: [
        'Stops terrace water overflow automatically the second your overhead tank fills',
        'Prevents pump coil burning with automatic Sump Empty dry-run cut-off',
        '12V Low-Voltage Safe Sensors — 100% shock-proof protection for your family',
        'Direct sales & service across Mysuru, Hassan & Bengaluru',
      ],
      unmuteBtn: 'Unmute Sound',
      muteBtn: 'Mute Sound',
      fullscreenBtn: 'Fullscreen',
      orderWaBtn: 'Order Now on WhatsApp',
      orderWaText:
        'Hello RUVIX Control Systems! I watched the Product In Action video and want to order the RUVIX Smart Automatic Water Level Controller.',
    },
    boxSection: {
      kicker: 'Complete Ready-to-Install Kit',
      title: 'What You Get in the Box & Quality Guarantee',
      kitHeading: 'Complete Box Contents (1 Set)',
      kitCaption: 'Ready-to-mount hardware kit with pre-terminated float switch cables and installation guide.',
      kitItems: [
        '1x RUVIX Smart Controller Unit (IP65 Waterproof Enclosure)',
        '2x Heavy-Duty Float Switches (3m for Tank & 5m for Sump)',
        '1x Wall Mounting Kit (Screws & Wall Plugs)',
        '1x Easy Wiring Guide & Installation Manual',
        '1x Official 1-Year Company Warranty Card',
      ],
      warrantyTitle: 'Built Like a Tank — Buy Once, Relax for Years!',
      warrantyDesc:
        'Unlike low-quality local circuit boards that burn out within months, RUVIX is engineered with heavy-duty industrial-grade durability to withstand daily pump loads and deliver years of trouble-free performance.',
      warrantyChip:
        '1-Year Assured Service · 1-Year Warranty on Controller Unit & 6-Month Warranty on Float Switches (Manufacturing defects only)',
      internalsCaption: 'Industrial-grade internal engineering built for continuous daily operation and long-term reliability.',
    },
    sim: {
      kicker: 'Interactive Panel Preview',
      title: 'See How RUVIX Live LED Indicators Work',
      subtitle: 'Select a water condition or flip the hardware switch below to test real-time pump automation:',
      tankLabel: 'TANK LEVEL (Blue)',
      sumpLabel: 'SUMP LEVEL (Blue)',
      motorLabel: 'MOTOR STATUS (Green)',
      switchLabel: '15A Hardware Mode Switch',
      modes: {
        auto: 'Auto',
        off: 'Off',
        manual: 'Manual Bypass',
      },
      states: {
        filling: '1. Tank Empty & Sump OK (Normal Pumping)',
        full: '2. Overhead Tank Full (Auto Stop)',
        dry: '3. Sump Empty (Dry-Run Protection)',
      },
      readouts: {
        tankEmpty: 'Tank Empty (Low)',
        tankFull: 'Water Available (Full)',
        waterAvailableOk: 'Water Available (OK)',
        sumpAvailable: 'Water Available (OK)',
        sumpEmpty: 'Sump Empty',
        motorRunning: 'Pump Running (ON)',
        motorStopped: 'Auto Stopped (OFF)',
        motorProtected: 'Motor Not Working (Sump Empty / Dry-Run Protection)',
        motorManualOff: 'Motor OFF',
        motorManualOn: 'Manual Bypass Active (ON)',
      },
      diagram: {
        overheadTank: 'Overhead Tank',
        undergroundSump: 'Underground Sump',
        pumpUnit: '1.5 HP Pump',
        flowActive: 'Pumping Water',
        flowIdle: 'Pump Idle',
      },
    },
    features: {
      kicker: 'Why Choose RUVIX?',
      title: 'Engineered for Safety, Power & Long Life',
      items: [
        {
          num: '01.',
          title: '100% Shock-Proof Safety',
          desc: 'Zero AC voltage enters your water tank or sump. 12V Low-Voltage Safe Sensors (12 Volts) protect your entire family.',
        },
        {
          num: '02.',
          title: 'Heavy Industrial Material Used for Controller Build',
          desc: 'Heavy Industrial Material Used for Controller Build to smoothly handle motor starting surges up to 1.5 HP without burning or failure.',
        },
        {
          num: '03.',
          title: 'Auto / Off / Manual Bypass',
          desc: 'Heavy-duty 15A toggle switch lets you run the pump manually anytime with one flip.',
        },
        {
          num: '04.',
          title: 'Zero Water & Power Waste',
          desc: 'Prevents terrace overflow and protects your pump coil from dry-running when sump water finishes.',
        },
      ],
    },
    reviews: {
      kicker: 'Verified Customer Reviews',
      title: 'Trusted Across Karnataka — 5.0 ★★★★★ Rating',
      subtitle: 'Real installations across independent homes, duplex houses, and apartments in Karnataka.',
      summaryMeta: '5.0 out of 5 · Verified Buyers Across Mysuru, Bengaluru, Hassan, Mandya & Tumakuru',
      verifiedLabel: 'Verified Buyer',
      items: [
        {
          name: 'Manjunath S.',
          city: 'Mysuru',
          pumpContext: '1.5 HP Openwell Sump Pump',
          quote:
            'Two cheap circuit-board controllers burnt out in my house within a year. After installing RUVIX, the heavy industrial material used for the controller build handles our 1.5 HP motor smoothly every day with zero overflow.',
        },
        {
          name: 'Kavitha Rao',
          city: 'Bengaluru',
          pumpContext: '1 HP Monoblock + Sump',
          quote:
            'During irregular Cauvery supply days, dry-run protection automatically cuts off the pump when the sump runs low. We can check tank and sump status from inside the utility area using the clear blue and green LEDs.',
        },
        {
          name: 'Pradeep Gowda',
          city: 'Hassan',
          pumpContext: '1 HP Submersible Pump',
          quote:
            'Our local electrician finished the installation in 20 minutes using the printed wiring guide. Knowing that only 12V Low-Voltage Safe Sensors go to the tank and sump gives complete peace of mind for my family.',
        },
        {
          name: 'Raghavendra K.',
          city: 'Mandya',
          pumpContext: '1.5 HP Borewell-to-Tank',
          quote:
            'Build quality feels truly industrial, not lightweight plastic. The 15A Manual Bypass toggle switch is very handy whenever I need direct water for washing the courtyard or garden.',
        },
        {
          name: 'Suma Bhat',
          city: 'Tumakuru',
          pumpContext: '1 HP Overhead + Sump Setup',
          quote:
            'Mounted right outside near our sump in an IP65 box — rain and humidity have not affected it at all. Our terrace water wastage stopped completely from day one and delivery was super fast.',
        },
      ],
    },
    wiringFaq: {
      kicker: 'Simple Installation & Answers',
      title: '3-Step Wiring Overview & Frequently Asked Questions',
      wiringHeading: 'Simple 3-Step Wiring & Installation Guide',
      wiringSub: 'Any local electrician can mount and wire the RUVIX panel in under 25 minutes using the color-coded terminal strip.',
      diagramLabels: {
        panelTitle: 'RUVIX IP65 PANEL',
        powerIn: '230V AC Mains',
        motorOut: '1.5 HP Motor',
        tankFloat: 'Tank Float (3m · 12V)',
        sumpFloat: 'Sump Float (5m · 12V)',
      },
      steps: [
        {
          num: '01.',
          title: 'Power Input (230V AC Supply)',
          desc: 'Connect single-phase domestic mains Live (L) and Neutral (N) wires directly to the marked AC Power Input terminals inside the enclosure.',
        },
        {
          num: '02.',
          title: 'Motor Output (Up to 1.5 HP)',
          desc: 'Connect your pump motor supply wires to the heavy-duty Motor Output terminals (supports single-phase pumps up to 1.5 HP with Heavy Industrial Material Used for Controller Build).',
        },
        {
          num: '03.',
          title: 'Tank & Sump Float Switches',
          desc: 'Install the 3m float switch in the overhead tank and the 5m float switch in the underground sump, then wire them to the isolated 12V Low-Voltage Safe Sensor terminals.',
        },
      ],
      faqHeading: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Does RUVIX auto-resume after a power cut?',
          a: 'Yes. Because RUVIX uses Heavy Industrial Material Used for Controller Build rather than a fragile microcontroller that hangs, it automatically reads both float switch levels and resumes safe Auto operation the moment electricity returns.',
        },
        {
          q: 'Is there any electric shock risk in the overhead tank or sump?',
          a: 'Zero risk. No 230V AC mains electricity ever enters your water tanks. The sealed float switches operate exclusively on 12V Low-Voltage Safe Sensors (12 Volts).',
        },
        {
          q: 'Is it compatible with borewell and monoblock pumps up to 1.5 HP?',
          a: 'Yes. It supports single-phase monoblock, openwell, centrifugal, and single-phase borewell/submersible pumps up to 1.5 HP. Heavy Industrial Material Used for Controller Build comfortably handles high starting current surges.',
        },
        {
          q: 'How does the Manual Bypass mode work?',
          a: 'Simply flip the heavy-duty 15A front toggle switch to Manual Bypass whenever you want to run the pump manually (for garden watering, car washing, or emergency filling). Flip it to Off to shut down power, or back to Auto for hands-free control.',
        },
      ],
    },
    refer: {
      kicker: 'RUVIX Referral Rewards',
      title: 'Refer a Friend & Get ₹150 Gift Voucher!',
      highlight: 'Earn up to ₹1,00,000!',
      desc: 'Generate your Unique Referral ID right now and share it on WhatsApp with friends, neighbors, plumbers, or new home builders. Every time someone buys RUVIX using your ID, you get ₹150!',
      formTitle: 'Generate Your Unique Referral ID',
      nameLabel: 'Your Full Name',
      namePlaceholder: 'e.g. Rajesh Kumar',
      phoneLabel: 'Your WhatsApp Mobile Number',
      phonePlaceholder: 'e.g. 9876543210',
      generateBtn: 'Generate ID & Share on WhatsApp',
      validationErr: 'Please enter your full name and a valid mobile number (at least 4 digits).',
      resultLabel: 'Your Unique RUVIX Referral ID:',
      shareBtn: 'Share on WhatsApp to Friend',
      copyBtn: 'Copy ID',
      copiedBtn: 'Copied',
      applyBtn: 'Use in Order Form',
    },
    order: {
      kicker: 'Direct Factory Dispatch',
      title: 'Order RUVIX Controller (₹5,605)',
      branchLabel: 'Select Nearest Branch / City *',
      branchPlaceholder: 'Select Nearest Branch / City...',
      branchRoutingNote: 'WhatsApp dispatch routed to:',
      nameLabel: 'Customer Name *',
      namePlaceholder: 'Enter your full name',
      phoneLabel: 'Mobile Number *',
      phonePlaceholder: '10-digit mobile number',
      addressLabel: 'Delivery Address & City *',
      addressPlaceholder: 'House No, Area, City, Pincode',
      qtyLabel: 'Quantity',
      refLabel: "Friend's Referral ID (Optional)",
      refPlaceholder: 'e.g. RUVIX-RAJ-3210',
      totalLabel: 'All-Inclusive Total',
      freeDelivery: 'Free Delivery Across Karnataka',
      submitBtn: 'Confirm Order on WhatsApp',
      validationErr: 'Please select your nearest branch and fill in your name, 10-digit mobile number, and delivery address.',
      readyTitle: 'Order Ready to Confirm on WhatsApp',
      readySubPrefix: 'Click below to send your pre-filled order directly to',
      sendWaBtn: 'Open WhatsApp & Confirm Order',
      copyMsgBtn: 'Copy Order Details',
      copiedMsg: 'Copied',
      editBtn: 'Edit Details',
    },
    warranty: {
      kicker: 'Instant Digital Activation',
      title: 'Register 1-Year Product Warranty',
      coverageNote:
        '1-Year Warranty on Controller Unit & 6-Month Warranty on Float Switches (Manufacturing defects only).',
      helpLabel: 'Warranty Help (WhatsApp):',
      nameLabel: 'Buyer Full Name *',
      namePlaceholder: 'Enter buyer name',
      phoneLabel: 'Mobile Number *',
      phonePlaceholder: '10-digit mobile number',
      serialLabel: 'Product Serial Number (On Box/Card) *',
      serialPlaceholder: 'e.g. RVX-2026-00105',
      cityDateLabel: 'City & Purchase Date *',
      cityDatePlaceholder: 'e.g. Mysuru - 14/12/2026',
      submitBtn: 'Activate 1-Year Warranty Now',
      validationErr: 'Please complete all four warranty registration fields.',
      duplicateSerialErr:
        'Already Registered! This Serial Number / Product ID has already been registered for warranty. Duplicate registration is not allowed.',
      readyTitle: 'Warranty Activation Ready',
      readySub:
        'Send this verified serial registration via WhatsApp to activate your coverage (Support: +91 8884044448 / +91 6363394224):',
      sendWaBtn: 'Send Activation on WhatsApp',
      copyMsgBtn: 'Copy Registration',
      copiedMsg: 'Copied',
      editBtn: 'Edit Details',
    },
    floatingWa: {
      label: 'Need Help? Chat with Us',
      prefillText: 'Hello RUVIX Control Systems! I need help regarding the RUVIX Smart Automatic Water Level Controller.',
    },
    footer: {
      desc: 'Precision in Every Drop, Trust in Every Control. Industrial-grade water level automation built for Indian homes & apartments.',
      headOffice: 'Head Office & Manufacturing: Mysuru, Karnataka',
      salesHeading: 'Sales, Service & Spares',
      careHeading: 'Customer Care',
      waSupportLabel: 'WhatsApp Support:',
      copyright: '© 2026 RUVIX CONTROL SYSTEMS. All Rights Reserved. · Made in Karnataka',
    },
  },
  kn: {
    topOrigin: 'ಕರ್ನಾಟಕದ ಹೆಮ್ಮೆಯ ತಯಾರಿಕೆ: ಮೈಸೂರು · ಹಾಸನ · ಬೆಂಗಳೂರು',
    toggleLangLabel: 'View in English',
    nav: {
      box: 'ಬಾಕ್ಸ್ & ಕ್ವಾಲಿಟಿ',
      demo: 'ಲೈವ್ ಡೆಮೊ',
      reviews: 'ವಿಮರ್ಶೆಗಳು',
      wiringFaq: 'ವೈರಿಂಗ್ & FAQ',
      warranty: 'ವಾರಂಟಿ',
      orderCta: 'ಈಗಲೇ ಆರ್ಡರ್ ಮಾಡಿ',
    },
    hero: {
      heritage: 'ಮೈಸೂರು ಪರಂಪರೆ · ಹೊಯ್ಸಳ ಬಾಳಿಕೆ · ಬೆಂಗಳೂರು ತಂತ್ರಜ್ಞಾನ',
      title: 'ರುವಿಕ್ಸ್ ಸ್ಮಾರ್ಟ್ ಆಟೋಮ್ಯಾಟಿಕ್ ವಾಟರ್ ಲೆವೆಲ್ ಕಂಟ್ರೋಲರ್',
      tagline: '“ಪ್ರತಿ ಹನಿಯಲ್ಲೂ ನಿಖರತೆ, ಪ್ರತಿ ನಿಯಂತ್ರಣದಲ್ಲೂ ನಂಬಿಕೆ”',
      desc: '1.5 HP ವರೆಗಿನ ಸಿಂಗಲ್-ಫೇಸ್ ಪಂಪ್‌ಗಳಿಗೆ ಸಂಪೂರ್ಣ ಸಂಪ್ + ಓವರ್‌ಹೆಡ್ ಟ್ಯಾಂಕ್ ಆಟೋಮೇಷನ್. 100% ಶಾಕ್-ಪ್ರೂಫ್ 12V ಲೋ-ವೋಲ್ಟೇಜ್ ಸುರಕ್ಷಿತ ಸೆನ್ಸರ್‌ಗಳು ಮತ್ತು ಕಂಟ್ರೋಲರ್ ತಯಾರಿಕೆಯಲ್ಲಿ ಹೆವಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಮೆಟೀರಿಯಲ್ ಬಳಕೆ — ಕಡಿಮೆ ಗುಣಮಟ್ಟದ ಮದರ್‌ಬೋರ್ಡ್‌ಗಳಲ್ಲ!',
      discountLabel: 'ವಿಶೇಷ ಕೊಡುಗೆ · 38% ರಿಯಾಯಿತಿ',
      mrpLabel: 'MRP ₹8,999',
      allInclusive: 'ಎಲ್ಲಾ ತೆರಿಗೆ ಸೇರಿ ಅಂತಿಮ ಬೆಲೆ · ಕರ್ನಾಟಕದಾದ್ಯಂತ ಉಚಿತ ಡೆಲಿವರಿ',
      cta: 'ನಿಮ್ಮ ರುವಿಕ್ಸ್ ಕಂಟ್ರೋಲರ್ ಈಗಲೇ ಬುಕ್ ಮಾಡಿ',
      photoCaption: 'IP65 ವಾಟರ್‌ಪ್ರೂಫ್ ಬಾಕ್ಸ್ · ಲೈವ್ LED ಪ್ಯಾನೆಲ್ · 15A ಆಟೋ/ಬೈಪಾಸ್ ಸ್ವಿಚ್',
    },
    specs: [
      { label: 'ಪಂಪ್ ಸಾಮರ್ಥ್ಯ', value: '1.5 HP ವರೆಗೆ (ಸಿಂಗಲ್-ಫೇಸ್)' },
      { label: 'ಕಂಟ್ರೋಲರ್ ಗುಣಮಟ್ಟ', value: 'ಕಂಟ್ರೋಲರ್ ತಯಾರಿಕೆಯಲ್ಲಿ ಹೆವಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಮೆಟೀರಿಯಲ್' },
      { label: 'ರಕ್ಷಣಾ ದರ್ಜೆ', value: 'IP65 ವಾಟರ್‌ಪ್ರೂಫ್ ಬಾಕ್ಸ್' },
      { label: 'ಸೆನ್ಸರ್ ಸುರಕ್ಷತೆ', value: '12V ಲೋ-ವೋಲ್ಟೇಜ್ ಸುರಕ್ಷಿತ ಸೆನ್ಸರ್‌ಗಳು' },
      { label: 'ಖಚಿತ ಸರ್ವಿಸ್', value: '1 ವರ್ಷದ ಖಚಿತ ಸರ್ವಿಸ್' },
    ],
    productInAction: {
      kicker: 'ನೀರಿನ ಓವರ್‌ಫ್ಲೋಗೆ ಶಾಶ್ವತ ಪರಿಹಾರ',
      title: 'Product In Action — ರುವಿಕ್ಸ್ ಕಾರ್ಯವೈಖರಿ ನೋಡಿ',
      subtitle:
        'ಓವರ್‌ಹೆಡ್ ಟ್ಯಾಂಕ್ ತುಂಬಿದ ತಕ್ಷಣ ಮೋಟರ್ ಆಟೋ ಆಫ್ ಆಗಿ ನೀರು ಮತ್ತು ಕರೆಂಟ್ ಹೇಗೆ ಉಳಿತಾಯವಾಗುತ್ತದೆ ಹಾಗೂ ಸಂಪ್ ಖಾಲಿಯಾದಾಗ ಮೋಟರ್ ಸುಡದಂತೆ ಹೇಗೆ ರಕ್ಷಿಸುತ್ತದೆ ಎಂಬುದನ್ನು ವೀಡಿಯೊದಲ್ಲಿ ನೋಡಿ.',
      highlights: [
        'ಟ್ಯಾಂಕ್ ತುಂಬಿದ ಸೆಕೆಂಡ್‌ನಲ್ಲೇ ಆಟೋ ಆಫ್ — ಒಂದು ಹನಿ ನೀರೂ ವ್ಯರ್ಥವಾಗದು',
        'ಸಂಪ್ ಖಾಲಿಯಾದಾಗ ಆಟೋಮ್ಯಾಟಿಕ್ ಡ್ರೈ-ರನ್ ಕಟ್-ಆಫ್ ಮೂಲಕ ಮೋಟರ್ ರಕ್ಷಣೆ',
        '12V ಲೋ-ವೋಲ್ಟೇಜ್ ಸುರಕ್ಷಿತ ಸೆನ್ಸರ್‌ಗಳು — ಕುಟುಂಬಕ್ಕೆ 100% ಶಾಕ್-ಪ್ರೂಫ್ ಸುರಕ್ಷತೆ',
        'ಮೈಸೂರು, ಹಾಸನ ಮತ್ತು ಬೆಂಗಳೂರಿನಲ್ಲಿ ನೇರ ಸೇವೆ ಮತ್ತು ಬೆಂಬಲ',
      ],
      unmuteBtn: 'ಶಬ್ದ ಆನ್ ಮಾಡಿ',
      muteBtn: 'ಮ್ಯೂಟ್ ಮಾಡಿ',
      fullscreenBtn: 'ಫುಲ್‌ಸ್ಕ್ರೀನ್',
      orderWaBtn: 'Order Now on WhatsApp',
      orderWaText:
        'ನಮಸ್ಕಾರ RUVIX Control Systems! ನಾನು ವೀಡಿಯೊ ನೋಡಿದೆ ಮತ್ತು ರುವಿಕ್ಸ್ ಸ್ಮಾರ್ಟ್ ಆಟೋಮ್ಯಾಟಿಕ್ ವಾಟರ್ ಲೆವೆಲ್ ಕಂಟ್ರೋಲರ್ ಆರ್ಡರ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.',
    },
    boxSection: {
      kicker: 'ಅಳವಡಿಕೆಗೆ ಸಿದ್ಧವಿರುವ ಸಂಪೂರ್ಣ ಪ್ಯಾಕೇಜ್',
      title: 'ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಏನೇನು ಸಿಗುತ್ತದೆ & ಗುಣಮಟ್ಟದ ಗ್ಯಾರಂಟಿ',
      kitHeading: 'ಬಾಕ್ಸ್‌ನಲ್ಲಿರುವ ಸಂಪೂರ್ಣ ವಸ್ತುಗಳು (1 ಸೆಟ್)',
      kitCaption: 'ಟ್ಯಾಂಕ್ ಮತ್ತು ಸಂಪ್ ಫ್ಲೋಟ್ ಸ್ವಿಚ್ ವೈರ್‌ಗಳು ಹಾಗೂ ವೈರಿಂಗ್ ಗೈಡ್ ಜೊತೆಗೆ ಸಂಪೂರ್ಣ ಕಿಟ್.',
      kitItems: [
        '1x ರುವಿಕ್ಸ್ ಸ್ಮಾರ್ಟ್ ಕಂಟ್ರೋಲರ್ ಯೂನಿಟ್ (IP65 ವಾಟರ್‌ಪ್ರೂಫ್ ಬಾಕ್ಸ್)',
        '2x ಹೆವಿ-ಡ್ಯೂಟಿ ಫ್ಲೋಟ್ ಸ್ವಿಚ್‌ಗಳು (ಟ್ಯಾಂಕ್‌ಗೆ 3m & ಸಂಪ್‌ಗೆ 5m ವೈರ್)',
        '1x ವಾಲ್ ಮೌಂಟಿಂಗ್ ಕಿಟ್ (ಗೋಡೆಗೆ ಅಳವಡಿಸುವ ಸ್ಕ್ರೂ ಮತ್ತು ಪ್ಲಗ್‌ಗಳು)',
        '1x ಸುಲಭ ವೈರಿಂಗ್ ಗೈಡ್ ಮತ್ತು ಇನ್‌ಸ್ಟಾಲೇಷನ್ ಮ್ಯಾನ್ಯುವಲ್',
        '1x ಅಧಿಕೃತ 1 ವರ್ಷದ ಕಂಪನಿ ವಾರಂಟಿ ಕಾರ್ಡ್',
      ],
      warrantyTitle: 'ಒಮ್ಮೆ ಅಳವಡಿಸಿ, ವರ್ಷಗಟ್ಟಲೆ ನಿಶ್ಚಿಂತೆಯಿಂದ ಇರಿ — ಅಸಲಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಕ್ವಾಲಿಟಿ!',
      warrantyDesc:
        'ಕೆಲವೇ ತಿಂಗಳಲ್ಲಿ ಸುಟ್ಟುಹೋಗುವ ಕಡಿಮೆ ಗುಣಮಟ್ಟದ ಬೋರ್ಡ್‌ಗಳಂತಲ್ಲ! ರುವಿಕ್ಸ್ ಅನ್ನು ಹೆವಿ-ಡ್ಯೂಟಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ದರ್ಜೆಯ ಬಾಳಿಕೆಯೊಂದಿಗೆ ರೂಪಿಸಲಾಗಿದ್ದು, ಪ್ರತಿದಿನದ ಪಂಪ್ ಲೋಡ್ ಅನ್ನು ಸುಲಭವಾಗಿ ತಡೆದುಕೊಂಡು ವರ್ಷಗಟ್ಟಲೆ ಯಾವುದೇ ತೊಂದರೆ ಇಲ್ಲದೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.',
      warrantyChip:
        '1 ವರ್ಷದ ಖಚಿತ ಸರ್ವಿಸ್ · ಕಂಟ್ರೋಲರ್ ಯೂನಿಟ್‌ಗೆ 1 ವರ್ಷದ ವಾರಂಟಿ & ಫ್ಲೋಟ್ ಸ್ವಿಚ್‌ಗಳಿಗೆ 6 ತಿಂಗಳ ವಾರಂಟಿ (ತಯಾರಿಕಾ ದೋಷಗಳಿಗೆ ಮಾತ್ರ)',
      internalsCaption: 'ನಿರಂತರ ದೈನಂದಿನ ಬಳಕೆ ಮತ್ತು ದೀರ್ಘಕಾಲದ ವಿಶ್ವಾಸಾರ್ಹತೆಗಾಗಿ ರೂಪಿಸಲಾದ ಇಂಡಸ್ಟ್ರಿಯಲ್ ದರ್ಜೆಯ ವಿನ್ಯಾಸ.',
    },
    sim: {
      kicker: 'ಲೈವ್ ಪ್ಯಾನೆಲ್ ಡೆಮೊ',
      title: 'ರುವಿಕ್ಸ್ ಲೈವ್ LED ಇಂಡಿಕೇಟರ್‌ಗಳು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತವೆ ನೋಡಿ',
      subtitle: 'ಕೆಳಗಿನ ಬಟನ್‌ಗಳನ್ನು ಒತ್ತಿ ಅಥವಾ ಸ್ವಿಚ್ ಬದಲಿಸಿ ನೀರು ಮತ್ತು ಮೋಟರ್ ಸ್ಥಿತಿಯನ್ನು ಪರೀಕ್ಷಿಸಿ:',
      tankLabel: 'ಟ್ಯಾಂಕ್ ನೀರು (ನೀಲಿ)',
      sumpLabel: 'ಸಂಪ್ ನೀರು (ನೀಲಿ)',
      motorLabel: 'ಮೋಟರ್ ಸ್ಥಿತಿ (ಹಸಿರು)',
      switchLabel: '15A ಹಾರ್ಡ್‌ವೇರ್ ಮೋಡ್ ಸ್ವಿಚ್',
      modes: {
        auto: 'ಆಟೋ',
        off: 'ಆಫ್',
        manual: 'ಮ್ಯಾನುವಲ್ ಬೈಪಾಸ್',
      },
      states: {
        filling: '1. ಟ್ಯಾಂಕ್ ಖಾಲಿ & ಸಂಪ್ ಭರ್ತಿ (ಪಂಪಿಂಗ್ ಆನ್)',
        full: '2. ಟ್ಯಾಂಕ್ ತುಂಬಿದೆ (ಆಟೋ ಆಫ್)',
        dry: '3. ಸಂಪ್ ಖಾಲಿ (ಡ್ರೈ-ರನ್ ರಕ್ಷಣೆ)',
      },
      readouts: {
        tankEmpty: 'ಟ್ಯಾಂಕ್ ಖಾಲಿ (ಕಡಿಮೆ)',
        tankFull: 'ನೀರು ಇದೆ (ಟ್ಯಾಂಕ್ ಭರ್ತಿ)',
        waterAvailableOk: 'ನೀರು ಇದೆ (OK)',
        sumpAvailable: 'ನೀರು ಇದೆ (OK)',
        sumpEmpty: 'ಸಂಪ್ ಖಾಲಿ',
        motorRunning: 'ಮೋಟರ್ ಚಾಲನೆಯಲ್ಲಿದೆ (ON)',
        motorStopped: 'ಆಟೋ ಆಫ್ ಆಗಿದೆ (OFF)',
        motorProtected: 'ಮೋಟರ್ ಚಾಲನೆಯಲ್ಲಿಲ್ಲ (ಸಂಪ್ ಖಾಲಿ / ಡ್ರೈ-ರನ್ ರಕ್ಷಣೆ)',
        motorManualOff: 'ಮೋಟರ್ ಆಫ್ (OFF)',
        motorManualOn: 'ಬೈಪಾಸ್ ಮೋಡ್ ಚಾಲನೆ (ON)',
      },
      diagram: {
        overheadTank: 'ಓವರ್‌ಹೆಡ್ ಟ್ಯಾಂಕ್',
        undergroundSump: 'ನೆಲದಡಿಯ ಸಂಪ್',
        pumpUnit: '1.5 HP ಪಂಪ್',
        flowActive: 'ನೀರು ಪಂಪ್ ಆಗುತ್ತಿದೆ',
        flowIdle: 'ಪಂಪ್ ನಿಂತಿದೆ',
      },
    },
    features: {
      kicker: 'ರುವಿಕ್ಸ್ ಏಕೆ ಬೆಸ್ಟ್?',
      title: 'ಸುರಕ್ಷತೆ, ಶಕ್ತಿ ಮತ್ತು ದೀರ್ಘ ಬಾಳಿಕೆಗಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ',
      items: [
        {
          num: '01.',
          title: '100% ಶಾಕ್-ಪ್ರೂಫ್ ಸುರಕ್ಷತೆ',
          desc: 'ನೀರಿನ ಟ್ಯಾಂಕ್ ಅಥವಾ ಸಂಪ್‌ಗೆ ಯಾವುದೇ AC ಕರೆಂಟ್ ಹೋಗುವುದಿಲ್ಲ. 12V ಲೋ-ವೋಲ್ಟೇಜ್ ಸುರಕ್ಷಿತ ಸೆನ್ಸರ್‌ಗಳು (12 ವೋಲ್ಟ್) ಕುಟುಂಬಕ್ಕೆ ಸಂಪೂರ್ಣ ರಕ್ಷಣೆ ನೀಡುತ್ತವೆ.',
        },
        {
          num: '02.',
          title: 'ಕಂಟ್ರೋಲರ್ ತಯಾರಿಕೆಯಲ್ಲಿ ಹೆವಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಮೆಟೀರಿಯಲ್',
          desc: '1.5 HP ವರೆಗಿನ ಮೋಟರ್ ಸ್ಟಾರ್ಟಿಂಗ್ ಲೋಡ್ ಅನ್ನು ಸುಲಭವಾಗಿ ತಡೆದುಕೊಳ್ಳುವಂತೆ ಹೆವಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಮೆಟೀರಿಯಲ್ ಬಳಸಿ ನಿರ್ಮಿಸಲಾಗಿದೆ; ಸುಟ್ಟುಹೋಗುವ ಭಯವೇ ಇಲ್ಲ.',
        },
        {
          num: '03.',
          title: 'ಆಟೋ / ಆಫ್ / ಬೈಪಾಸ್ ಸ್ವಿಚ್',
          desc: 'ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಬೇಕಾದರೂ ಮ್ಯಾನುವಲ್ ಬೈಪಾಸ್ ಮೋಡ್ ಮೂಲಕ ಮೋಟರ್ ಆನ್ ಮಾಡುವ ಸೌಲಭ್ಯವಿದೆ.',
        },
        {
          num: '04.',
          title: 'ನೀರು ಮತ್ತು ವಿದ್ಯುತ್ ಉಳಿತಾಯ',
          desc: 'ಟ್ಯಾಂಕ್ ತುಂಬಿ ನೀರು ವ್ಯರ್ಥವಾಗುವುದನ್ನು ತಡೆಯುತ್ತದೆ ಮತ್ತು ಸಂಪ್ ಖಾಲಿಯಾದಾಗ ಮೋಟರ್ ಸುಡದಂತೆ ಕಾಪಾಡುತ್ತದೆ.',
        },
      ],
    },
    reviews: {
      kicker: 'ದೃಢೀಕೃತ ಗ್ರಾಹಕರ ವಿಮರ್ಶೆಗಳು',
      title: 'ಕರ್ನಾಟಕದಾದ್ಯಂತ ಗ್ರಾಹಕರ ವಿಶ್ವಾಸ — 5.0 ★★★★★ ರೇಟಿಂಗ್',
      subtitle: 'ಕರ್ನಾಟಕದ ಮನೆಗಳು, ಡ್ಯೂಪ್ಲೆಕ್ಸ್ ಮನೆಗಳು ಮತ್ತು ಅಪಾರ್ಟ್‌ಮೆಂಟ್‌ಗಳಲ್ಲಿ ಯಶಸ್ವಿಯಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿದೆ.',
      summaryMeta: '5ಕ್ಕೆ 5.0 ರೇಟಿಂಗ್ · ಮೈಸೂರು, ಬೆಂಗಳೂರು, ಹಾಸನ, ಮಂಡ್ಯ & ತುಮಕೂರು ಗ್ರಾಹಕರು',
      verifiedLabel: 'ದೃಢೀಕೃತ ಖರೀದಿದಾರರು',
      items: [
        {
          name: 'ಮಂಜುನಾಥ್ ಎಸ್.',
          city: 'ಮೈಸೂರು',
          pumpContext: '1.5 HP ಓಪನ್‌ವೆಲ್ ಸಂಪ್ ಪಂಪ್',
          quote:
            'ನಮ್ಮ ಮನೆಯಲ್ಲಿ ಎರಡು ಕಡಿಮೆ ಬೆಲೆಯ ಸರ್ಕ್ಯೂಟ್ ಬೋರ್ಡ್ ಕಂಟ್ರೋಲರ್‌ಗಳು ಒಂದೇ ವರ್ಷದಲ್ಲಿ ಸುಟ್ಟುಹೋಗಿದ್ದವು. ರುವಿಕ್ಸ್ ಹಾಕಿಸಿದ ಮೇಲೆ ಇದರ ಹೆವಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಮೆಟೀರಿಯಲ್ ಬಿಲ್ಡ್ 1.5 HP ಮೋಟರ್ ಅನ್ನು ದಿನವೂ ಸುಗಮವಾಗಿ ನಡೆಸುತ್ತಿದೆ, ಒಂದು ಹನಿ ನೀರೂ ವ್ಯರ್ಥವಾಗುತ್ತಿಲ್ಲ.',
        },
        {
          name: 'ಕವಿತಾ ರಾವ್',
          city: 'ಬೆಂಗಳೂರು',
          pumpContext: '1 HP ಮೋನೋಬ್ಲಾಕ್ + ಸಂಪ್',
          quote:
            'ಕಾವೇರಿ ನೀರು ಬರದ ದಿನಗಳಲ್ಲಿ ಸಂಪ್ ಖಾಲಿಯಾದ ತಕ್ಷಣ ಡ್ರೈ-ರನ್ ರಕ್ಷಣೆ ಮೋಟರ್ ಆಫ್ ಮಾಡುತ್ತದೆ. ನೀಲಿ ಮತ್ತು ಹಸಿರು LED ಲೈಟ್‌ಗಳಿಂದ ಮನೆಯೊಳಗಿನಿಂದಲೇ ಟ್ಯಾಂಕ್ ಮತ್ತು ಸಂಪ್ ಸ್ಥಿತಿ ಸುಲಭವಾಗಿ ತಿಳಿಯುತ್ತದೆ.',
        },
        {
          name: 'ಪ್ರದೀಪ್ ಗೌಡ',
          city: 'ಹಾಸನ',
          pumpContext: '1 HP ಸಬ್‌ಮರ್ಸಿಬಲ್ ಪಂಪ್',
          quote:
            'ಬಾಕ್ಸ್ ಜೊತೆ ಬಂದ ವೈರಿಂಗ್ ಗೈಡ್ ನೋಡಿ ನಮ್ಮ ಸ್ಥಳೀಯ ಎಲೆಕ್ಟ್ರಿಷಿಯನ್ ಕೇವಲ 20 ನಿಮಿಷದಲ್ಲಿ ಅಳವಡಿಸಿದರು. ಟ್ಯಾಂಕ್‌ಗೆ 12V ಲೋ-ವೋಲ್ಟೇಜ್ ಸುರಕ್ಷಿತ ಸೆನ್ಸರ್‌ಗಳು ಮಾತ್ರ ಹೋಗುವುದರಿಂದ ಕುಟುಂಬಕ್ಕೆ ಸಂಪೂರ್ಣ ನೆಮ್ಮದಿ ಇದೆ.',
        },
        {
          name: 'ರಾಘವೇಂದ್ರ ಕೆ.',
          city: 'ಮಂಡ್ಯ',
          pumpContext: '1.5 HP ಬೋರ್‌ವೆಲ್-ಟು-ಟ್ಯಾಂಕ್',
          quote:
            'ಇದರ ಬಾಳಿಕೆ ನಿಜವಾಗಲೂ ಇಂಡಸ್ಟ್ರಿಯಲ್ ದರ್ಜೆಯದ್ದಾಗಿದೆ. ಗಾರ್ಡನ್ ಅಥವಾ ಅಂಗಳ ತೊಳೆಯುವಾಗ 15A ಮ್ಯಾನುವಲ್ ಬೈಪಾಸ್ ಸ್ವಿಚ್ ತುಂಬಾ ಉಪಯುಕ್ತವಾಗಿದೆ, ಕೆಲಸ ಮುಗಿದ ಮೇಲೆ ಮತ್ತೆ ಆಟೋ ಮೋಡ್‌ಗೆ ಹಾಕಬಹುದು.',
        },
        {
          name: 'ಸುಮಾ ಭಟ್',
          city: 'ತುಮಕೂರು',
          pumpContext: '1 HP ಓವರ್‌ಹೆಡ್ + ಸಂಪ್ ಸೆಟಪ್',
          quote:
            'ಸಂಪ್ ಪಕ್ಕದ ಹೊರಗೋಡೆಯಲ್ಲಿ IP65 ವಾಟರ್‌ಪ್ರೂಫ್ ಬಾಕ್ಸ್ ಅಳವಡಿಸಿದ್ದೇವೆ — ಮಳೆ ಮತ್ತು ತೇವಾಂಶದಿಂದ ಯಾವುದೇ ತೊಂದರೆಯಾಗಿಲ್ಲ. ಮೊದಲ ದಿನದಿಂದಲೇ ಟೆರೇಸ್ ಓವರ್‌ಫ್ಲೋ ನಿಂತಿದೆ ಮತ್ತು ಡೆಲಿವರಿ ಕೂಡ ವೇಗವಾಗಿತ್ತು.',
        },
      ],
    },
    wiringFaq: {
      kicker: 'ಸುಲಭ ಅಳವಡಿಕೆ & ಪ್ರಶ್ನೋತ್ತರ',
      title: '3 ಹಂತಗಳ ಸರಳ ವೈರಿಂಗ್ ಗೈಡ್ & ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು',
      wiringHeading: '3 ಹಂತಗಳ ಸರಳ ವೈರಿಂಗ್ & ಇನ್‌ಸ್ಟಾಲೇಷನ್',
      wiringSub: 'ಯಾವುದೇ ಸ್ಥಳೀಯ ಎಲೆಕ್ಟ್ರಿಷಿಯನ್ ಕಲರ್-ಕೋಡೆಡ್ ಟರ್ಮಿನಲ್ ಮೂಲಕ 25 ನಿಮಿಷದಲ್ಲಿ ಸುಲಭವಾಗಿ ಅಳವಡಿಸಬಹುದು.',
      diagramLabels: {
        panelTitle: 'ರುವಿಕ್ಸ್ IP65 ಪ್ಯಾನೆಲ್',
        powerIn: '230V AC ಪವರ್',
        motorOut: '1.5 HP ಮೋಟರ್',
        tankFloat: 'ಟ್ಯಾಂಕ್ ಫ್ಲೋಟ್ (3m · 12V)',
        sumpFloat: 'ಸಂಪ್ ಫ್ಲೋಟ್ (5m · 12V)',
      },
      steps: [
        {
          num: '01.',
          title: 'ಪವರ್ ಇನ್‌ಪುಟ್ (230V AC ಸಪ್ಲೈ)',
          desc: 'ಮನೆಯ ಸಿಂಗಲ್-ಫೇಸ್ ಲೈವ್ (L) ಮತ್ತು ನ್ಯೂಟ್ರಲ್ (N) ವೈರ್‌ಗಳನ್ನು ಪ್ಯಾನೆಲ್ ಒಳಗೆ ಗುರುತಿಸಿರುವ AC ಪವರ್ ಇನ್‌ಪುಟ್ ಟರ್ಮಿನಲ್‌ಗೆ ಜೋಡಿಸಿ.',
        },
        {
          num: '02.',
          title: 'ಮೋಟರ್ ಔಟ್‌ಪುಟ್ (1.5 HP ವರೆಗೆ)',
          desc: 'ನಿಮ್ಮ ಪಂಪ್ ಮೋಟರ್ ವೈರ್‌ಗಳನ್ನು ಹೆವಿ-ಡ್ಯೂಟಿ ಮೋಟರ್ ಔಟ್‌ಪುಟ್ ಟರ್ಮಿನಲ್‌ಗೆ ಜೋಡಿಸಿ (1.5 HP ವರೆಗಿನ ಸಿಂಗಲ್-ಫೇಸ್ ಪಂಪ್‌ಗಳಿಗೆ ಸೂಕ್ತ; ಕಂಟ್ರೋಲರ್ ತಯಾರಿಕೆಯಲ್ಲಿ ಹೆವಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಮೆಟೀರಿಯಲ್ ಬಳಸಲಾಗಿದೆ).',
        },
        {
          num: '03.',
          title: 'ಟ್ಯಾಂಕ್ & ಸಂಪ್ ಫ್ಲೋಟ್ ಸ್ವಿಚ್‌ಗಳು',
          desc: '3m ಫ್ಲೋಟ್ ಸ್ವಿಚ್ ಅನ್ನು ಓವರ್‌ಹೆಡ್ ಟ್ಯಾಂಕ್‌ನಲ್ಲಿ ಮತ್ತು 5m ಫ್ಲೋಟ್ ಸ್ವಿಚ್ ಅನ್ನು ಸಂಪ್‌ನಲ್ಲಿ ಇಳಿಸಿ, ಅವುಗಳ ವೈರ್‌ಗಳನ್ನು ಸುರಕ್ಷಿತ 12V ಲೋ-ವೋಲ್ಟೇಜ್ ಸೆನ್ಸರ್ ಟರ್ಮಿನಲ್‌ಗೆ ಜೋಡಿಸಿ.',
        },
      ],
      faqHeading: 'ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು (FAQ)',
      faqs: [
        {
          q: 'ಕರೆಂಟ್ ಹೋಗಿ ಮತ್ತೆ ಬಂದಾಗ ರುವಿಕ್ಸ್ ತಾನಾಗಿಯೇ ಕೆಲಸ ಮುಂದುವರಿಸುತ್ತದೆಯೇ?',
          a: 'ಹೌದು. ರುವಿಕ್ಸ್‌ನಲ್ಲಿ ಹ್ಯಾಂಗ್ ಆಗುವ ಸಾಧಾರಣ ಮೈಕ್ರೋಕಂಟ್ರೋಲರ್ ಬದಲಾಗಿ ಕಂಟ್ರೋಲರ್ ತಯಾರಿಕೆಯಲ್ಲಿ ಹೆವಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಮೆಟೀರಿಯಲ್ ಬಳಸಿರುವುದರಿಂದ, ಕರೆಂಟ್ ಬಂದ ತಕ್ಷಣ ಎರಡೂ ಟ್ಯಾಂಕ್ ನೀರಿನ ಮಟ್ಟ ಪರಿಶೀಲಿಸಿ ತಾನಾಗಿಯೇ ಆಟೋ ಮೋಡ್‌ನಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.',
        },
        {
          q: 'ನೀರಿನ ಟ್ಯಾಂಕ್ ಅಥವಾ ಸಂಪ್‌ನಲ್ಲಿ ಶಾಕ್ ಹೊಡೆಯುವ ಭಯ ಇದೆಯೇ?',
          a: 'ಖಂಡಿತ ಇಲ್ಲ — 100% ಶಾಕ್-ಪ್ರೂಫ್. ಟ್ಯಾಂಕ್ ಅಥವಾ ಸಂಪ್‌ಗೆ ಯಾವುದೇ 230V AC ಕರೆಂಟ್ ಹೋಗುವುದಿಲ್ಲ. ಸೀಲ್ಡ್ ಫ್ಲೋಟ್ ಸ್ವಿಚ್‌ಗಳು 12V ಲೋ-ವೋಲ್ಟೇಜ್ ಸುರಕ್ಷಿತ ಸೆನ್ಸರ್ ಸರ್ಕ್ಯೂಟ್‌ನಲ್ಲಿ (12 ವೋಲ್ಟ್) ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತವೆ.',
        },
        {
          q: '1.5 HP ವರೆಗಿನ ಬೋರ್‌ವೆಲ್ ಮತ್ತು ಮೋನೋಬ್ಲಾಕ್ ಪಂಪ್‌ಗಳಿಗೆ ಇದು ಸೂಕ್ತವೇ?',
          a: 'ಹೌದು. 1.5 HP ವರೆಗಿನ ಎಲ್ಲಾ ಸಿಂಗಲ್-ಫೇಸ್ ಮೋನೋಬ್ಲಾಕ್, ಓಪನ್‌ವೆಲ್, ಸೆಂಟ್ರಿಫ್ಯೂಗಲ್ ಮತ್ತು ಬೋರ್‌ವೆಲ್ ಸಬ್‌ಮರ್ಸಿಬಲ್ ಪಂಪ್‌ಗಳಿಗೆ ಸಂಪೂರ್ಣವಾಗಿ ಸೂಕ್ತವಾಗಿದೆ. ಕಂಟ್ರೋಲರ್ ತಯಾರಿಕೆಯಲ್ಲಿ ಬಳಸಿರುವ ಹೆವಿ ಇಂಡಸ್ಟ್ರಿಯಲ್ ಮೆಟೀರಿಯಲ್ ಸ್ಟಾರ್ಟಿಂಗ್ ಸರ್ಜ್ ಅನ್ನು ಸುಲಭವಾಗಿ ತಡೆದುಕೊಳ್ಳುತ್ತದೆ.',
        },
        {
          q: 'ಮ್ಯಾನುವಲ್ ಬೈಪಾಸ್ ಮೋಡ್ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?',
          a: 'ಟ್ಯಾಂಕ್ ತುಂಬಿದ್ದರೂ ಗಾರ್ಡನ್ ಅಥವಾ ಸ್ವಚ್ಛತೆಗೆ ನೀರು ಬೇಕಾದಾಗ ಮುಂಭಾಗದ 15A ಟಾಗಲ್ ಸ್ವಿಚ್ ಅನ್ನು ಮ್ಯಾನುವಲ್ ಬೈಪಾಸ್‌ಗೆ ಹಾಕಿ ಪಂಪ್ ಆನ್ ಮಾಡಬಹುದು. ಬೇಡದಿದ್ದಾಗ ಆಫ್ ಮಾಡಬಹುದು ಅಥವಾ ಮತ್ತೆ ಆಟೋ ಮೋಡ್‌ಗೆ ಬದಲಾಯಿಸಬಹುದು.',
        },
      ],
    },
    refer: {
      kicker: 'ರುವಿಕ್ಸ್ ರೆಫರಲ್ ಬಹುಮಾನ',
      title: 'ಸ್ನೇಹಿತರಿಗೆ ಪರಿಚಯಿಸಿ & ಪ್ರತಿ ಆರ್ಡರ್‌ಗೆ ₹150 ಗಿಫ್ಟ್ ವೋಚರ್ ಪಡೆಯಿರಿ!',
      highlight: '₹1,00,000 ವರೆಗೂ ಗಳಿಸಿ!',
      desc: 'ಈಗಲೇ ನಿಮ್ಮ Unique Referral ID ಜನರೇಟ್ ಮಾಡಿ ನಿಮ್ಮ ಸ್ನೇಹಿತರು, ನೆರೆಹೊರೆಯವರು, ಪ್ಲಂಬರ್ ಅಥವಾ ಹೊಸ ಮನೆ ಕಟ್ಟುವವರಿಗೆ WhatsApp ಮೂಲಕ ಕಳುಹಿಸಿ. ನಿಮ್ಮ ID ಬಳಸಿ ಅವರು ಖರೀದಿಸಿದ ಪ್ರತಿ ಬಾರಿಯೂ ನಿಮಗೆ ₹150 ಸಿಗುತ್ತದೆ!',
      formTitle: 'ನಿಮ್ಮ Unique Referral ID ಪಡೆಯಿರಿ',
      nameLabel: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು',
      namePlaceholder: 'ಉದಾ: ರಾಜೇಶ್ ಕುಮಾರ್',
      phoneLabel: 'ನಿಮ್ಮ ವಾಟ್ಸಾಪ್ ಮೊಬೈಲ್ ನಂಬರ್',
      phonePlaceholder: 'ಉದಾ: 9876543210',
      generateBtn: 'ID ಜನರೇಟ್ ಮಾಡಿ & WhatsApp ನಲ್ಲಿ ಶೇರ್ ಮಾಡಿ',
      validationErr: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಸರಿಯಾದ ಮೊಬೈಲ್ ನಂಬರ್ ನಮೂದಿಸಿ.',
      resultLabel: 'ನಿಮ್ಮ ಯುನಿಕ್ ರುವಿಕ್ಸ್ ರೆಫರಲ್ ID:',
      shareBtn: 'ಸ್ನೇಹಿತರಿಗೆ WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ',
      copyBtn: 'ID ಕಾಪಿ ಮಾಡಿ',
      copiedBtn: 'ಕಾಪಿ ಆಯಿತು',
      applyBtn: 'ಆರ್ಡರ್ ಫಾರ್ಮ್‌ನಲ್ಲಿ ಬಳಸಿ',
    },
    order: {
      kicker: 'ನೇರ ಕಂಪನಿ ಆರ್ಡರ್',
      title: 'ರುವಿಕ್ಸ್ ಕಂಟ್ರೋಲರ್ ಆರ್ಡರ್ ಮಾಡಿ (₹5,605)',
      branchLabel: 'ನಿಮ್ಮ ಸಮೀಪದ ಶಾಖೆ / ನಗರ ಆಯ್ಕೆಮಾಡಿ *',
      branchPlaceholder: 'ಸಮೀಪದ ಶಾಖೆ / ನಗರ ಆಯ್ಕೆಮಾಡಿ...',
      branchRoutingNote: 'WhatsApp ಆರ್ಡರ್ ತಲುಪುವ ಶಾಖೆ:',
      nameLabel: 'ಗ್ರಾಹಕರ ಹೆಸರು *',
      namePlaceholder: 'ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ',
      phoneLabel: 'ಮೊಬೈಲ್ ನಂಬರ್ *',
      phonePlaceholder: '10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ನಂಬರ್',
      addressLabel: 'ವಿಳಾಸ ಮತ್ತು ಊರು *',
      addressPlaceholder: 'ಮನೆ ಸಂಖ್ಯೆ, ಏರಿಯಾ, ಊರು, ಪಿನ್‌ಕೋಡ್',
      qtyLabel: 'ಸಂಖ್ಯೆ (Qty)',
      refLabel: 'ಸ್ನೇಹಿತರ ರೆಫರಲ್ ID (ಇದ್ದರೆ ಮಾತ್ರ)',
      refPlaceholder: 'ಉದಾ: RUVIX-RAJ-3210',
      totalLabel: 'ಒಟ್ಟು ಅಂತಿಮ ಬೆಲೆ',
      freeDelivery: 'ಕರ್ನಾಟಕದಾದ್ಯಂತ ಉಚಿತ ಡೆಲಿವರಿ',
      submitBtn: 'WhatsApp ಮೂಲಕ ಆರ್ಡರ್ ಕನ್ಫರ್ಮ್ ಮಾಡಿ',
      validationErr: 'ದಯವಿಟ್ಟು ಸಮೀಪದ ಶಾಖೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಹೆಸರು, 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ನಂಬರ್ ಹಾಗೂ ವಿಳಾಸವನ್ನು ಭರ್ತಿ ಮಾಡಿ.',
      readyTitle: 'WhatsApp ಆರ್ಡರ್ ಕಳುಹಿಸಲು ಸಿದ್ಧವಾಗಿದೆ',
      readySubPrefix: 'ನೇರವಾಗಿ ಆರ್ಡರ್ ಕಳುಹಿಸಲು ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ — ತಲುಪುವ ಶಾಖೆ:',
      sendWaBtn: 'WhatsApp ತೆರೆಯಿರಿ & ಆರ್ಡರ್ ಕಳುಹಿಸಿ',
      copyMsgBtn: 'ವಿವರ ಕಾಪಿ ಮಾಡಿ',
      copiedMsg: 'ಕಾಪಿ ಆಯಿತು',
      editBtn: 'ತಿದ್ದುಪಡಿ ಮಾಡಿ',
    },
    warranty: {
      kicker: 'ತಕ್ಷಣದ ಡಿಜಿಟಲ್ ವಾರಂಟಿ',
      title: '1 ವರ್ಷದ ವಾರಂಟಿ ರಿಜಿಸ್ಟರ್ ಮಾಡಿ',
      coverageNote:
        'ಕಂಟ್ರೋಲರ್ ಯೂನಿಟ್‌ಗೆ 1 ವರ್ಷದ ವಾರಂಟಿ ಮತ್ತು ಫ್ಲೋಟ್ ಸ್ವಿಚ್‌ಗಳಿಗೆ 6 ತಿಂಗಳ ವಾರಂಟಿ (ತಯಾರಿಕಾ ದೋಷಗಳಿಗೆ ಮಾತ್ರ).',
      helpLabel: 'ವಾರಂಟಿ ಸಹಾಯ (WhatsApp):',
      nameLabel: 'ಖರೀದಿದಾರರ ಹೆಸರು *',
      namePlaceholder: 'ಖರೀದಿದಾರರ ಹೆಸರು ನಮೂದಿಸಿ',
      phoneLabel: 'ಮೊಬೈಲ್ ನಂಬರ್ *',
      phonePlaceholder: '10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ನಂಬರ್',
      serialLabel: 'ಬಾಕ್ಸ್ ಮೇಲಿರುವ ಸೀರಿಯಲ್ ನಂಬರ್ *',
      serialPlaceholder: 'ಉದಾ: RVX-2026-00105',
      cityDateLabel: 'ಊರು ಮತ್ತು ಖರೀದಿಸಿದ ದಿನಾಂಕ *',
      cityDatePlaceholder: 'ಉದಾ: ಮೈಸೂರು - 14/12/2026',
      submitBtn: '1 ವರ್ಷದ ವಾರಂಟಿ ಆಕ್ಟಿವೇಟ್ ಮಾಡಿ',
      validationErr: 'ದಯವಿಟ್ಟು ವಾರಂಟಿಯ ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.',
      duplicateSerialErr:
        'ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಲಾಗಿದೆ! ಈ ಸೀರಿಯಲ್ ನಂಬರ್ / ಪ್ರಾಡಕ್ಟ್ ID ಈಗಾಗಲೇ ವಾರಂಟಿಗಾಗಿ ನೋಂದಾಯಿಸಲ್ಪಟ್ಟಿದೆ. ಮತ್ತೊಮ್ಮೆ ನೋಂದಣಿಗೆ ಅನುಮತಿ ಇಲ್ಲ.',
      readyTitle: 'ವಾರಂಟಿ ಆಕ್ಟಿವೇಷನ್ ಸಿದ್ಧವಾಗಿದೆ',
      readySub:
        'ವಾರಂಟಿ ಆಕ್ಟಿವೇಟ್ ಮಾಡಲು WhatsApp ಮೂಲಕ ಕಳುಹಿಸಿ (ಸಹಾಯ: +91 8884044448 / +91 6363394224):',
      sendWaBtn: 'WhatsApp ಮೂಲಕ ವಾರಂಟಿ ಕಳುಹಿಸಿ',
      copyMsgBtn: 'ವಿವರ ಕಾಪಿ ಮಾಡಿ',
      copiedMsg: 'ಕಾಪಿ ಆಯಿತು',
      editBtn: 'ತಿದ್ದುಪಡಿ ಮಾಡಿ',
    },
    floatingWa: {
      label: 'ಸಹಾಯ ಬೇಕೇ? ಚಾಟ್ ಮಾಡಿ',
      prefillText: 'ನಮಸ್ಕಾರ RUVIX Control Systems! ನನಗೆ ರುವಿಕ್ಸ್ ಸ್ಮಾರ್ಟ್ ಆಟೋಮ್ಯಾಟಿಕ್ ವಾಟರ್ ಲೆವೆಲ್ ಕಂಟ್ರೋಲರ್ ಬಗ್ಗೆ ಮಾಹಿತಿ ಬೇಕಾಗಿದೆ.',
    },
    footer: {
      desc: 'ಪ್ರತಿ ಹನಿಯಲ್ಲೂ ನಿಖರತೆ, ಪ್ರತಿ ನಿಯಂತ್ರಣದಲ್ಲೂ ನಂಬಿಕೆ. ಮನೆಗಳು ಮತ್ತು ಅಪಾರ್ಟ್‌ಮೆಂಟ್‌ಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾದ ಇಂಡಸ್ಟ್ರಿಯಲ್ ದರ್ಜೆಯ ವಾಟರ್ ಕಂಟ್ರೋಲರ್.',
      headOffice: 'ಮುಖ್ಯ ಕಚೇರಿ ಮತ್ತು ತಯಾರಿಕಾ ಘಟಕ: ಮೈಸೂರು, ಕರ್ನಾಟಕ',
      salesHeading: 'ಸೇಲ್ಸ್, ಸರ್ವಿಸ್ & ಸ್ಪೇರ್ಸ್',
      careHeading: 'ಗ್ರಾಹಕ ಸೇವೆ',
      waSupportLabel: 'WhatsApp ಸಪೋರ್ಟ್:',
      copyright: '© 2026 RUVIX CONTROL SYSTEMS. All Rights Reserved. · ಕರ್ನಾಟಕದ ತಯಾರಿಕೆ',
    },
  },
} as const;
