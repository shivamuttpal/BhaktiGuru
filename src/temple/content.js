// Every word on the 3D homepage. Headings marked "brief" are the client's wording.

export const NAV = [
  { id: 'courtyard', label: 'Courtyard' },
  { id: 'maharishi', label: 'Maharishi' },
  { id: 'kundli', label: 'Kundli' },
  { id: 'muhurat', label: 'Muhurat' },
  { id: 'temples', label: 'Temples' },
  { id: 'companion', label: 'App' },
  { id: 'supporters', label: 'Support' },
];

export const HERO = {
  title: 'Enter the World of Bhakti', // brief
  lead: 'Discover devotion, ancient wisdom and spiritual guidance in one beautiful place.', // brief
  primary: 'Begin Your Journey', // brief
  cue: 'Scroll to begin the Parikrama',
};

export const GATES = {
  title: 'A circle of',
  emphasis: 'devotion',
  invite: 'Start the Parikrama',
  skip: 'Skip to shrines',
  enter: 'View the six shrines',
  next: 'Next reflection',
  reflections: [
    {
      name: 'Sankalp', hindi: 'संकल्प', title: 'Make time for prayer',
      body: 'Let bhaktiGuru’s morning bell call you to a quiet moment with the Divine.',
    },
    {
      name: 'Shravan', hindi: 'श्रवण', title: 'Listen with your heart',
      body: 'Even far from home, a familiar bhajan can bring the mandir close.',
    },
    {
      name: 'Kirtan', hindi: 'कीर्तन', title: 'Sing the aarti together',
      body: 'Follow the words in bhaktiGuru and share a prayer with someone you love.',
    },
    {
      name: 'Seva', hindi: 'सेवा', title: 'Let prayer become kindness',
      body: 'As the circle closes, think of one person you can help today.',
    },
  ],
  arrival: 'Step inside the',
  mandir: 'mandir',
  prayer: 'Offer a silent prayer to Shri Ganesha.',
};

export const COURTYARD = {
  title: 'The Courtyard of Devotion',
  destinations: [
    {
      key: 'wallpapers', deity: 'Shri Ganesha', nameHi: 'श्री गणेश',
      img: '/assets/temple/ganesha.webp', alt: 'Ganesha in saffron silk and flower garlands inside a sunlit sandstone shrine',
      title: 'Divine Wallpapers', hi: 'दिव्य वॉलपेपर', body: 'Carry a glimpse of the mandir with you. Choose a devotional wallpaper for each weekday or festival.', cta: 'See the wallpapers', to: 'companion',
    },
    {
      key: 'tunes', deity: 'Shri Krishna', nameHi: 'श्री कृष्ण',
      img: '/assets/temple/krishna.webp', alt: 'Krishna playing the flute beneath a marble arch inlaid with flowers',
      title: 'Bhakti Tunes', hi: 'भक्ति संगीत', body: 'Bhajans, chants and stotras for the puja room, the commute or a quiet evening.', cta: 'Hear the tunes', to: 'companion',
    },
    {
      key: 'aarti', deity: 'Shri Hanuman', nameHi: 'श्री हनुमान',
      img: '/assets/temple/hanuman.webp', alt: 'Hanuman with folded hands among brass lamps and rows of diyas',
      title: 'Mantras and Aarti', hi: 'मंत्र और आरती', body: 'Morning and evening aarti with the words on screen, and mantras with their meaning.', cta: 'Open the aarti', to: 'companion',
    },
    {
      key: 'alarms', deity: 'Maa Durga', nameHi: 'माँ दुर्गा',
      img: '/assets/temple/durga.webp', alt: 'Durga in red silk seated on a lion beneath garlands of jasmine and roses',
      title: 'Devotional Alarms', hi: 'भक्ति अलार्म', body: 'Wake to a shankh, a bell or the Gayatri mantra, and set reminders for your puja time.', cta: 'Set an alarm', to: 'companion',
    },
    {
      key: 'rashifal', deity: 'Lord Shiva', nameHi: 'भगवान शिव',
      img: '/assets/temple/shiva.webp', alt: 'A Shiva lingam adorned with flowers beneath a brass abhishek vessel',
      title: 'Daily Rashifal', hi: 'दैनिक राशिफल', body: 'A short reading for your Moon sign each morning, in Hindi or English.', cta: 'Read today’s rashifal', to: 'kundli',
    },
    {
      key: 'knowledge', deity: 'Maa Saraswati', nameHi: 'माँ सरस्वती',
      img: '/assets/temple/saraswati.webp', alt: 'Saraswati seated on a lotus with a veena in a carved stone shrine',
      title: 'Spiritual Knowledge', hi: 'आध्यात्मिक ज्ञान', body: 'The stories behind festivals, vrats and temples, told simply and accurately.', cta: 'Ask Maharishi', to: 'maharishi',
    },
  ],
};

export const MAHARISHI = {
  eyebrow: 'The Secret Chamber',
  title: 'Meet Maharishi – Your Personal Spiritual Guide', // brief
  lead: 'Explore personalized Vedic astrology insights using your birth details and discover traditional wisdom.', // brief
  cta: 'Explore Maharishi AI', // brief
  note: 'Maharishi follows the classical rules of Jyotish. Its readings are guidance for reflection, not medical, financial or legal advice.',
  insights: [
    { title: 'Kundli generation', body: 'Your birth chart from date, time and place.' },
    { title: 'Rashi analysis', body: 'Your Moon sign and what it shapes.' },
    { title: 'Future guidance', body: 'The year ahead, read through your dashas.' },
    { title: 'Love and compatibility', body: 'What your chart says about partnership.' },
    { title: 'Health and prosperity', body: 'Traditional readings of wellbeing and wealth.' },
    { title: 'Shubh Muhurat', body: 'Good times for the work you are planning.' },
  ],
  chatLabel: 'Sample conversation',
  chat: [
    { from: 'me', text: 'Pranam Maharishi. Here are my birth details. What is my rashi?' },
    { from: 'guru', text: 'Pranam. The Moon was in Vrishabha when you were born, so your rashi is Vrishabha (Taurus), in Rohini nakshatra.' },
    { from: 'guru', text: 'Jyotish describes this Moon as steady and devoted to family. Shall I read your current dasha next?' },
    { from: 'me', text: 'Yes, and a good day to start my new job.' },
  ],
};

export const KUNDLI = {
  eyebrow: 'The Hall of Kundli and Compatibility',
  title: 'Understand Your Stars. Explore Your Compatibility.', // brief
  lead: 'A traditional North Indian kundli from your birth details, your rashi, and Kundli Milan for two people by Ashtakoot Gun Milan.',
  sample: 'Sample reading for illustration',
  rashi: [
    { k: 'Lagna', v: 'Meena' },
    { k: 'Rashi', v: 'Vrishabha' },
    { k: 'Nakshatra', v: 'Rohini' },
    { k: 'Dasha', v: 'Chandra' },
  ],
  partners: ['Aarav', 'Diya'],
  kootas: [
    { name: 'Varna', max: 1, got: 1, about: 'Spiritual temperament and outlook.' },
    { name: 'Vashya', max: 2, got: 2, about: 'Mutual attraction and influence.' },
    { name: 'Tara', max: 3, got: 1.5, about: 'Harmony of the two birth stars.' },
    { name: 'Yoni', max: 4, got: 3, about: 'Nature, instinct and intimacy.' },
    { name: 'Graha Maitri', max: 5, got: 5, about: 'Friendship of the Moon-sign lords: mental bond.' },
    { name: 'Gana', max: 6, got: 6, about: 'Temperament: deva, manushya or rakshasa.' },
    { name: 'Bhakoot', max: 7, got: 0, about: 'Relative Moon signs: family welfare and prosperity.' },
    { name: 'Nadi', max: 8, got: 8, about: 'Health and progeny; the weightiest koota.' },
  ],
};

export const MUHURAT = {
  eyebrow: 'The Chamber of Auspicious Beginnings',
  title: 'Find the Right Moment for Every New Beginning', // brief
  lead: 'Muhurats worked out from the Panchang for your city, for the moments that matter most.',
  disclaimer: 'Preview of the app’s calendar. Highlighted dates are examples, not real muhurats.',
  kinds: [
    { key: 'griha', title: 'Griha Pravesh', body: 'Moving into a new home.', days: [3, 9, 17, 24] },
    { key: 'vivah', title: 'Marriage', body: 'Wedding dates and ceremony times.', days: [5, 12, 13, 26] },
    { key: 'business', title: 'Business opening', body: 'A shop, office or new venture.', days: [2, 10, 19, 28] },
    { key: 'panchang', title: 'Panchang', body: 'Tithi, nakshatra and festival dates.', days: [1, 15, 22, 30] },
  ],
  panchang: ['Tithi', 'Vaar', 'Nakshatra', 'Yoga', 'Karana'],
};

export const TEMPLES = {
  eyebrow: 'The Sacred Temple Map',
  title: 'Your Next Spiritual Journey Awaits', // brief
  lead: 'Nearby mandirs, ISKCON temples, Shaktipeeths, Char Dham and Hindu temples worldwide, with directions and distance.',
  cta: 'Discover Nearby Temples', // brief
  distance: 'Show distance from me',
  filters: ['All', 'Char Dham', 'Jyotirlinga', 'Shaktipeeth', 'ISKCON', 'Temples'],
  sites: [
    { name: 'Badrinath', place: 'Uttarakhand', cat: 'Char Dham', lat: 30.7433, lon: 79.4938 },
    { name: 'Dwarkadhish', place: 'Dwarka, Gujarat', cat: 'Char Dham', lat: 22.2378, lon: 68.9674 },
    { name: 'Jagannath', place: 'Puri, Odisha', cat: 'Char Dham', lat: 19.8048, lon: 85.8179 },
    { name: 'Ramanathaswamy', place: 'Rameswaram, Tamil Nadu', cat: 'Char Dham', lat: 9.2881, lon: 79.3174 },
    { name: 'Kedarnath', place: 'Uttarakhand', cat: 'Jyotirlinga', lat: 30.7352, lon: 79.0669 },
    { name: 'Kashi Vishwanath', place: 'Varanasi, Uttar Pradesh', cat: 'Jyotirlinga', lat: 25.3109, lon: 83.0107 },
    { name: 'Somnath', place: 'Gujarat', cat: 'Jyotirlinga', lat: 20.888, lon: 70.4012 },
    { name: 'Mahakaleshwar', place: 'Ujjain, Madhya Pradesh', cat: 'Jyotirlinga', lat: 23.1828, lon: 75.7682 },
    { name: 'Kamakhya', place: 'Guwahati, Assam', cat: 'Shaktipeeth', lat: 26.1664, lon: 91.7055 },
    { name: 'Kalighat', place: 'Kolkata, West Bengal', cat: 'Shaktipeeth', lat: 22.5203, lon: 88.3424 },
    { name: 'Vaishno Devi', place: 'Katra, Jammu', cat: 'Shaktipeeth', lat: 33.0297, lon: 74.9488 },
    { name: 'ISKCON Vrindavan', place: 'Vrindavan, Uttar Pradesh', cat: 'ISKCON', lat: 27.5723, lon: 77.6773 },
    { name: 'ISKCON Mayapur', place: 'Mayapur, West Bengal', cat: 'ISKCON', lat: 23.4237, lon: 88.3888 },
    { name: 'ISKCON Bengaluru', place: 'Bengaluru, Karnataka', cat: 'ISKCON', lat: 13.0098, lon: 77.551 },
    { name: 'Tirumala Venkateswara', place: 'Tirupati, Andhra Pradesh', cat: 'Temples', lat: 13.6833, lon: 79.3474 },
    { name: 'Meenakshi Amman', place: 'Madurai, Tamil Nadu', cat: 'Temples', lat: 9.9195, lon: 78.1193 },
  ],
  worldwide: [
    { name: 'Pashupatinath', place: 'Kathmandu, Nepal', lat: 27.7104, lon: 85.3488 },
    { name: 'Batu Caves', place: 'Selangor, Malaysia', lat: 3.2379, lon: 101.684 },
    { name: 'Angkor Wat', place: 'Siem Reap, Cambodia', lat: 13.4125, lon: 103.867 },
    { name: 'BAPS Shri Swaminarayan Mandir', place: 'Neasden, London', lat: 51.5476, lon: -0.2627 },
    { name: 'BAPS Swaminarayan Akshardham', place: 'Robbinsville, New Jersey', lat: 40.2286, lon: -74.5897 },
    { name: 'Sri Venkateswara Temple', place: 'Penn Hills, Pittsburgh', lat: 40.4258, lon: -79.7958 },
  ],
};

export const COMPANION = {
  eyebrow: 'Your Daily Bhakti Companion',
  title: 'Carry Your Bhakti Everywhere', // brief
  lead: 'The bhaktiGuru app keeps your whole daily practice in your pocket.',
  features: [
    { title: 'Divine wallpapers', body: 'New darshan for every weekday and festival.' },
    { title: 'Bhakti music', body: 'Bhajans and chants that play offline.' },
    { title: 'Aarti', body: 'Sing along with the words on screen.' },
    { title: 'Custom alarms', body: 'Shankh, bell or mantra at your puja time.' },
    { title: 'Daily Rashifal', body: 'Your Moon sign’s day, every morning.' },
    { title: 'Spiritual reminders', body: 'Ekadashi, vrats and festivals ahead of time.' },
  ],
};

/** Real screens from the Android app (personal details blurred in the files). */
export const APP_SCREENS = {
  eyebrow: 'A First Look',
  title: 'Real Screens From the App',
  lead: 'This is the bhaktiGuru Android app as it stands today, shown in Hindi. Switch to English any time.',
  member: 'Founding Members get the beta free when the app launches.',
  screens: [
    { key: 'splash', title: 'A calm welcome', body: 'The app opens on a temple at sunrise.', alt: 'bhaktiGuru splash screen with the logo and a temple at sunrise' },
    { key: 'home', title: 'Your daily home', body: 'Moon sign, today’s insight and daily Rashifal.', alt: 'Home screen with the Moon sign card, today’s insight and daily Rashifal' },
    { key: 'guides', title: 'Choose your guide', body: 'Maharishi and other guides, each for a part of life.', alt: 'Guide picker showing Maharishi, a Vedic sage, with a start reading button' },
    { key: 'chat', title: 'Ask your questions', body: 'Personal guidance on love, career and timing.', alt: 'Chat with Mukti, the guide for love and relationships, with suggested questions' },
    { key: 'kundli', title: 'Your kundli', body: 'Lagna, Moon sign, nakshatra and dashas, with a PDF report.', alt: 'Kundli screen with lagna, Moon sign, Sun sign and nakshatra cards' },
    { key: 'menu', title: 'Everything in one place', body: 'Kundli milan, baby naming and Maharishi AI.', alt: 'App menu with kundli milan, kundli, baby naming and Maharishi AI' },
  ],
};

export const PHILOSOPHY = {
  eyebrow: 'Our Philosophy',
  title: 'Ancient Wisdom. Modern Experience.', // brief
  values: [
    { key: 'tradition', title: 'Rooted in Tradition', body: 'Classical sources, correct pronunciation and respectful presentation of every deity and ritual.' },
    { key: 'tech', title: 'Powered by Technology', body: 'Accurate Panchang and Jyotish calculations, worked out by software you can question.' },
    { key: 'language', title: 'Available in Hindi and English', body: 'Switch language at any time, for every feature.' },
    { key: 'everyone', title: 'Created for Everyone', body: 'For every family, every sampradaya, in India and around the world.' },
  ],
};

export const COMMUNITY = {
  eyebrow: 'Join the bhaktiGuru Community',
  title: 'Build It With Us',
  lead: 'We’re preparing BhaktiGuru for the Google Play Store. Join us early and help shape the app.',
  steps: [
    { title: 'Become a Founding Member', body: 'Any amount from ₹11 helps pay for servers and development.' },
    { title: 'Get your beta invitation', body: 'We email a free beta subscription when the app opens on Google Play.' },
    { title: 'Shape what comes next', body: 'Request aartis, temples and festivals, and send feedback from any screen.' },
  ],
  benefits: ['Early access to every feature', 'Name on the Founding Supporters leaderboard', 'Direct line to the team, in Hindi or English'],
  counter: (n) => `${n.toLocaleString('en-IN')} founding ${n === 1 ? 'supporter' : 'supporters'} so far`,
};

export const SUPPORT_COPY = {
  title: 'Help BhaktiGuru Grow', // brief
  lead: 'Contribute from ₹11 to help build the app. We’ll email your free beta invitation when BhaktiGuru launches.', // brief
};

export const FINALE = {
  title: 'Your Journey of Bhakti Starts Here', // brief
  tagline: 'Connect • Pray • Discover', // brief
};
