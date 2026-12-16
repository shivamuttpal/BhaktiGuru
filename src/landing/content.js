// All words on the landing page live here, apart from UI inside the drawings.
// Headings and button labels marked "brief" are the client's own wording.

export const NAV_LINKS = [
  { id: 'features', label: 'Features' },
  { id: 'preview', label: 'App Preview' },
  { id: 'maharishi', label: 'Maharishi' },
  { id: 'temples', label: 'Temples' },
  { id: 'vision', label: 'Our Vision' },
  { id: 'supporters', label: 'Support Us' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'faq', label: 'FAQ' },
];

export const HERO = {
  lead: 'Discover daily prayers, Vedic astrology and sacred temples in one place, in Hindi and English.',
  primary: 'Become a Founding Supporter',
  secondary: 'Take the temple tour',
  pillars: ['Devotion', 'Astrology', 'Temples', 'Bhakti Tunes', 'Muhurat'],
};

export const BHAKTI = {
  title: 'Bring Bhakti Into Your Everyday Life', // brief
  lead: 'Your daily connection with devotion, tradition and spirituality.', // brief
  cards: [
    { key: 'wallpapers', title: 'Bhagwan wallpapers', body: 'Divine wallpapers for your phone, picked for each festival and weekday.' },
    { key: 'tunes', title: 'Bhakti tunes', body: 'Bhajans, chants and stotras to play during puja or on the way to work.' },
    { key: 'aarti', title: 'Aarti and devotional songs', body: 'Morning and evening aarti with the words on screen, so the family can sing along.' },
    { key: 'mantra', title: 'Mantras and knowledge', body: 'Mantras with their meaning, and short reads on the stories behind each festival.' },
    { key: 'daily', title: 'Daily devotion', body: 'Check the day’s Panchang and set an aarti alarm for your puja time.' },
  ],
};

export const MAHARISHI = {
  title: 'Meet Maharishi – Your Spiritual Guide', // brief
  lead: 'Explore traditional Vedic astrology and receive personalized insights based on your birth details.', // brief
  note: 'Maharishi reads your chart by the rules of Jyotish. Its insights are guidance for reflection, not a promise about health, money or the future.',
  cards: [
    { title: 'Kundli generation', body: 'Your birth chart from date, time and place of birth.' },
    { title: 'Rashi analysis', body: 'Your Moon sign and what Jyotish says it shapes.' },
    { title: 'Future guidance', body: 'Questions about the year ahead, read through your dashas.' },
    { title: 'Love and compatibility', body: 'What your chart says about partnership.' },
    { title: 'Health and prosperity', body: 'Traditional readings of the houses for wellbeing and wealth.' },
    { title: 'Shubh Muhurat', body: 'Good times for the work you are planning.' },
  ],
};

export const KUNDLI = {
  title: 'Understand Your Stars and Relationships', // brief
  lead: 'Make your birth chart, find your Moon sign, and match two kundlis by the eight kootas of Ashtakoot Gun Milan.',
  points: [
    'Birth chart from date, time and place',
    'Moon sign and Rashi',
    'Kundli matching for two people',
    'Ashtakoot Gun Milan, out of 36',
    'A plain reading of what each koota means',
  ],
  kootas: [
    { name: 'Varna', max: 1 },
    { name: 'Vashya', max: 2 },
    { name: 'Tara', max: 3 },
    { name: 'Yoni', max: 4 },
    { name: 'Graha Maitri', max: 5 },
    { name: 'Gana', max: 6 },
    { name: 'Bhakoot', max: 7 },
    { name: 'Nadi', max: 8 },
  ],
};

export const MUHURAT = {
  title: 'Every Auspicious Beginning Deserves the Right Moment', // brief
  lead: 'Find good times for the moments that matter, worked out from the Panchang for your city.',
  kinds: [
    { title: 'Griha Pravesh', body: 'Moving into a new home.' },
    { title: 'Vivah', body: 'Wedding dates and ceremony times.' },
    { title: 'Business opening', body: 'Opening a shop, office or new venture.' },
    { title: 'Panchang and festivals', body: 'Tithi, nakshatra and the year’s Hindu dates.' },
  ],
  panchang: ['Tithi', 'Vaar', 'Nakshatra', 'Yoga', 'Karana'],
};

export const TEMPLES = {
  title: 'Explore Sacred Places Around You', // brief
  lead: 'Find mandirs near you and plan visits to India’s great pilgrimages, with directions and temple timings in one place.',
  kinds: ['Mandirs near you', 'ISKCON temples', 'Shaktipeeths', 'Char Dham', 'Jyotirlingas', 'Temples worldwide'],
  features: [
    { title: 'Distance', body: 'How far each mandir is from where you stand.' },
    { title: 'Directions', body: 'Opens your maps app with the route.' },
    { title: 'Temple information', body: 'Deity, history and darshan timings.' },
    { title: 'Location-based discovery', body: 'Uses your location only when you allow it.' },
  ],
  cta: 'Discover Temples', // brief
};

export const DAILY = {
  title: 'Make Every Day More Meaningful', // brief
  lead: 'The BhaktiGuru app keeps your daily practice in one place on your phone.',
  screens: [
    { key: 'wallpapers', label: 'Divine wallpapers' },
    { key: 'tunes', label: 'Bhakti tunes' },
    { key: 'alarm', label: 'Aarti alarms' },
    { key: 'rashifal', label: 'Daily Rashifal' },
  ],
};

export const VISION = {
  title: 'One Platform. A Complete Spiritual Experience.', // brief
  lead: 'Devotion, Jyotish and pilgrimage usually live in five different apps. BhaktiGuru brings them together.',
  items: [
    { title: 'Complete spiritual companion', body: 'Puja, astrology, muhurat and temples in one app.' },
    { title: 'Traditional knowledge, modern technology', body: 'Classical Jyotish rules, worked out by software you can question.' },
    { title: 'Available in Hindi and English', body: 'Switch language any time, for every feature.' },
    { title: 'Built with devotion for our culture', body: 'Made for Sanatan families in India and around the world.' },
  ],
};

export const COMMUNITY = {
  title: 'Growing Together With Our Community', // brief
  lead: 'The BhaktiGuru app is coming soon. Founding Supporters get in first and shape what we build next.',
  items: [
    { title: 'Early access', body: 'Use new features before anyone else and tell us what works.' },
    { title: 'Feature requests', body: 'Ask for the aarti, temple or festival you want added.' },
    { title: 'Feedback in the app', body: 'Send a note from any screen with the feedback button.' },
    { title: 'Hindi and English', body: 'Write to us in the language you are comfortable in.' },
  ],
  cta: 'Support and get free beta access',
};

export const SUPPORTERS = {
  title: 'Be a Part of Our Journey', // brief
  lead: 'We are building BhaktiGuru to bring devotion, Hindu traditions and technology together.', // brief
  program: 'Founding Supporters help pay for servers and development before launch. As our thank-you, every supporter gets a free BhaktiGuru beta subscription when the app opens on Google Play.',
  benefits: [
    'Free beta subscription when the app launches',
    'Your place on the Founding Supporters leaderboard',
    'Early access and product updates from the team',
    'A direct line to share feedback and feature ideas',
  ],
  legend: 'Choose an amount',
  customLabel: 'Or enter your own amount',
  nameLabel: 'Your name',
  emailLabel: 'Email for your beta invitation',
  consent: 'Show my name on the public leaderboard (otherwise you appear as “A devotee”)',
  cta: 'Support with', // followed by the amount
  closed: 'Online contributions open soon. Please check back in a few days.',
  disclaimer: 'Payments are handled securely by Razorpay. A contribution supports the team building BhaktiGuru. It is not a donation to a temple and does not buy any puja, blessing or result.',
  thanks: {
    title: 'Dhanyavaad',
    body: 'Your support means a lot to us. We will email your free beta invitation as soon as the app launches.',
    again: 'Support again',
  },
};

export const LEADERBOARD = {
  title: 'Founding Supporters',
  lead: 'Every member who has helped build BhaktiGuru, with their contribution.',
  anonymous: 'A devotee',
  empty: 'No supporters yet. Your name could be the first on this list.',
  error: 'The leaderboard could not be loaded right now.',
  cta: 'Join the leaderboard',
};

export const PREVIEW = {
  title: 'A First Look at the App',
  lead: 'Real screens from the BhaktiGuru Android app, coming soon on Google Play. Founding Supporters get the beta free.',
  note: 'Screens shown in Hindi. Switch to English any time.',
  cta: 'Become a Founding Supporter',
  screens: [
    { key: 'splash', title: 'A calm welcome', body: 'The app opens on a temple sunrise.', alt: 'BhaktiGuru splash screen with the logo and a temple at sunrise' },
    { key: 'home', title: 'Your daily home', body: 'Your Moon sign, today’s insight and daily Rashifal.', alt: 'Home screen with the Moon sign card, today’s insight and daily Rashifal' },
    { key: 'guides', title: 'Choose your guide', body: 'Maharishi and other guides, each for a part of life.', alt: 'Guide picker showing Maharishi, a Vedic sage, with a start reading button' },
    { key: 'chat', title: 'Ask your questions', body: 'Personal guidance on love, career and timing.', alt: 'Chat with Mukti, the guide for love and relationships, with suggested questions' },
    { key: 'kundli', title: 'Your kundli', body: 'Lagna, Moon sign, nakshatra, planets and dashas, with a PDF report.', alt: 'Kundli screen with lagna, Moon sign, Sun sign and nakshatra cards' },
    { key: 'menu', title: 'Everything in one place', body: 'Kundli matching, baby naming and Maharishi AI.', alt: 'App menu with kundli matching, kundli, baby naming and Maharishi AI' },
  ],
};

export const APP_LAUNCH = {
  badge: 'Coming soon on Google Play',
  live: 'Get it on Google Play',
  feature: 'Coming soon in the app',
};

export const FAQ = {
  title: 'Questions about BhaktiGuru',
  items: [
    {
      q: 'What is BhaktiGuru?',
      a: 'A devotional companion app: wallpapers, bhakti tunes, aarti, Vedic astrology with Maharishi AI, kundli matching, muhurat and temple discovery, in Hindi and English.',
    },
    {
      q: 'When does the app launch, and how do I get the free beta?',
      a: 'The Android app is coming soon on Google Play. Every Founding Supporter gets a free beta subscription: we email the invitation to the address you give when you support.',
    },
    {
      q: 'How accurate is Maharishi AI?',
      a: 'Maharishi follows the classical rules of Jyotish for your birth details. Astrology is a tradition of interpretation, so treat its readings as guidance, not as medical, financial or legal advice.',
    },
    {
      q: 'What do you do with my details?',
      a: 'When you support us we keep your name, email and amount to send your beta invitation and show the leaderboard. Your name is shown only if you agree, and your email is never shown or sold.',
    },
    {
      q: 'Does a Founding Supporter contribution buy blessings?',
      a: 'No. It helps pay for building the app. It never buys a puja, a blessing or a better reading, and supporters get the same astrology as everyone else.',
    },
    {
      q: 'Can I see who has supported?',
      a: 'Yes. The leaderboard lists every Founding Supporter with their amount. Supporters who did not choose to show their name appear as “A devotee”.',
    },
  ],
};

export const FINALE = {
  title: 'Your Journey of Bhakti Starts Here', // brief
  lead: 'Connect • Pray • Discover', // brief
  primary: 'Become a Founding Supporter', // brief
  secondary: 'See the leaderboard',
};
