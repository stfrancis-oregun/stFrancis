import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import AboutSection from '../models/AboutSection.js';
import Contact from '../models/Contact.js';
import DonationCategory from '../models/DonationCategory.js';
import Event from '../models/Event.js';
import FooterSetting from '../models/FooterSetting.js';
import GalleryItem from '../models/GalleryItem.js';
import HeroContent from '../models/HeroContent.js';
import HeroSlide from '../models/HeroSlide.js';
import LiturgicalEvent from '../models/LiturgicalEvent.js';
import MassSchedule from '../models/MassSchedule.js';
import ParishSociety from '../models/ParishSociety.js';
import PostSection from '../models/PostSection.js';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const readJsonSafe = (filePath, fallback) => {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch (err) {
    console.warn(`Could not read seed file ${filePath}:`, err.message);
  }
  return fallback;
};

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(9, 0, 0, 0);
  return d;
};

export const seedDefaults = {
  heroSlides: [
    {
      title: 'Welcome to St. Francis Catholic Church',
      subtitle: 'Oregun, Ikeja, Lagos',
      description:
        'A vibrant Catholic community in the Archdiocese of Lagos dedicated to worship, fellowship, and service to God and our neighbors.',
      image: '/uploads/hero/hero-1751843521698-435922948.jpeg',
      cta: {
        primary: { text: 'Join Sunday Mass', link: '/#mass-times' },
        secondary: { text: 'About Our Parish', link: '/about' },
      },
      isActive: true,
      order: 0,
    },
    {
      title: 'Growing Together in Faith & Service',
      subtitle: 'Parish Societies & Ministries',
      description:
        'Discover parish societies, ministries, and community gatherings across St. Francis and our Mother of Perpetual Help outstation.',
      image: '/uploads/hero/hero-1751843115943-857114606.jpeg',
      cta: {
        primary: { text: 'Parish Societies', link: '/parish-groups/societies' },
        secondary: { text: 'Upcoming Events', link: '/events' },
      },
      isActive: true,
      order: 1,
    },
    {
      title: 'Support the Work of Our Parish',
      subtitle: 'Building & Outreach',
      description:
        'Your generous contributions sustain our liturgy, charitable outreach, and parish development.',
      image: '/uploads/hero/hero-1751843536593-126416630.png',
      cta: {
        primary: { text: 'Donate Now', link: '/donation' },
        secondary: { text: 'Contact Parish Office', link: '/contact' },
      },
      isActive: true,
      order: 2,
    },
  ],

  // Mass times sourced from src/server/data/aboutSection.json
  massSchedule: {
    sunday: [
      { time: '6:30 AM', type: 'First Mass', language: 'English', special: '' },
      { time: '9:00 AM', type: 'Second Mass', language: 'English', special: '' },
    ],
    weekday: [
      { day: 'Monday', time: '6:30 AM', type: 'Morning Mass' },
      { day: 'Monday', time: '6:30 PM', type: 'Evening Mass' },
      { day: 'Tuesday', time: '6:30 AM', type: 'Morning Mass' },
      { day: 'Wednesday', time: '6:30 AM', type: 'Morning Mass' },
      { day: 'Wednesday', time: '6:30 PM', type: 'Evening Mass' },
      { day: 'Thursday', time: '6:30 AM', type: 'Morning Mass' },
      { day: 'Thursday', time: '6:30 PM', type: 'Evening Mass' },
      { day: 'Friday', time: '6:30 AM', type: 'Morning Mass' },
      { day: 'Friday', time: '6:30 PM', type: 'Evening Mass' },
      { day: 'Saturday', time: '6:30 AM', type: 'Morning Mass' },
    ],
    confession: [
      { day: 'Wednesday', time: 'Immediately after Mass' },
      { day: 'Saturday', time: 'Immediately after Mass' },
    ],
    specialEvents: [],
  },

  contact: {
    address: 'St. Francis Catholic Church, Oregun, Ikeja, Lagos',
    phone: '+234 000 000 0000 (Update in Admin)',
    email: 'info@stfrancisoregun.org',
  },

  footerSetting: {
    churchInfo: {
      name: 'St. Francis Catholic Church',
      location: 'Oregun, Ikeja, Lagos',
      description:
        'A vibrant Catholic community in the Archdiocese of Lagos committed to worship, fellowship, and service to God and our neighbors.',
      logo: '✚',
    },
    contactInfo: {
      address: {
        street: 'Oregun',
        city: 'Ikeja, Lagos State',
        country: 'Nigeria',
      },
      phone: '+234 000 000 0000',
      email: 'info@stfrancisoregun.org',
      whatsapp: true,
    },
    officeHours: {
      weekdays: '9:00 AM - 4:00 PM',
      saturday: '9:00 AM - 2:00 PM',
      sunday: 'After Mass',
    },
    massTimes: [
      { day: 'Sunday', times: '6:30 AM, 9:00 AM' },
      { day: 'Weekdays (Morning)', times: '6:30 AM (Daily)' },
      { day: 'Weekdays (Evening)', times: '6:30 PM (Mon, Wed, Thu, Fri)' },
    ],
    quickLinks: [
      { name: 'About Us', url: '/about' },
      { name: 'Events', url: '/events' },
      { name: 'Donate', url: '/donation' },
      { name: 'Gallery', url: '/gallery' },
      { name: 'Contact', url: '/contact' },
    ],
    socialMedia: {
      facebook: { enabled: true, url: '#' },
      instagram: { enabled: true, url: '#' },
      youtube: { enabled: true, url: '#' },
    },
  },

  donationCategories: [
    {
      title: 'Parish Support & Harvest (Sample — Update in Admin)',
      image: '/uploads/donation-1753305955370-361191767.jpeg',
      bankName: 'Update Bank Name in Admin',
      accountNumber: '0000000000',
      accountName: 'St. Francis Catholic Church Oregun',
      theme: 'brown',
      status: 'Active',
    },
  ],

  postSections: [
    {
      header: 'Welcome to St. Francis Parish Updates',
      paragraph:
        'Stay informed with parish announcements, pastoral reflections, and community outreach updates from St. Francis Catholic Church, Oregun, Ikeja. You can edit or add new posts anytime from the Admin Dashboard.',
      images: [
        {
          url: '/uploads/1751720302484-6675095.jpg',
          alt: 'St. Francis Catholic Church Oregun',
          isActive: true,
        },
      ],
    },
  ],

  liturgicalEvents: [
    {
      name: 'Sunday Eucharist Celebration',
      date: daysFromNow(6),
      description: 'Join the parish community for Sunday Masses at 6:30 AM and 9:00 AM.',
      liturgicalSeason: 'Advent',
      color: 'purple',
      isHighlight: true,
    },
    {
      name: 'Midweek Evening Mass & Devotion',
      date: daysFromNow(10),
      description: 'Evening Mass held on Mondays, Wednesdays, Thursdays, and Fridays at 6:30 PM.',
      liturgicalSeason: 'Advent',
      color: 'purple',
      isHighlight: false,
    },
    {
      name: 'Solemnity of the Nativity (Christmas)',
      date: daysFromNow(18),
      description: 'Update parish vigil and Christmas Mass details in the Liturgical Calendar admin tab.',
      liturgicalSeason: 'Christmas',
      color: 'white',
      isHighlight: true,
    },
  ],

  parishSocieties: [
    {
      name: 'Catholic Men Organization (CMO)',
      howToJoin: 'Speak with the parish coordinator after Sunday Mass or visit the parish office.',
      meetingDate: '1st Sunday of the Month',
      meetingTime: 'Update in Admin',
      coordinator: 'Update Coordinator in Admin',
      contacts: [{ name: 'Parish Office', phone: '+234 000 000 0000' }],
      isActive: true,
    },
    {
      name: 'Catholic Women Organization (CWO)',
      howToJoin: 'Register through the CWO secretary after Sunday Mass at the parish hall.',
      meetingDate: '2nd Sunday of the Month',
      meetingTime: 'Update in Admin',
      coordinator: 'Update Coordinator in Admin',
      contacts: [{ name: 'Parish Office', phone: '+234 000 000 0000' }],
      isActive: true,
    },
    {
      name: 'Catholic Youth Organization of Nigeria (CYON)',
      howToJoin: 'Open to youth and young adults; join us at our monthly fellowship meeting.',
      meetingDate: '3rd Sunday of the Month',
      meetingTime: 'After 6:30 AM Mass',
      coordinator: 'Update Coordinator in Admin',
      contacts: [{ name: 'Parish Office', phone: '+234 000 000 0000' }],
      isActive: true,
    },
  ],
};

export const ensureSeedData = async () => {
  const results = {};

  const seedIfEmpty = async (name, Model, creator) => {
    const existing = await Model.findOne();
    if (!existing) {
      await creator();
      results[name] = 'seeded';
    } else {
      results[name] = 'existing';
    }
  };

  await seedIfEmpty('heroSlides', HeroSlide, async () => {
    for (const slide of seedDefaults.heroSlides) {
      await HeroSlide.create(slide);
    }
  });

  await seedIfEmpty('massSchedule', MassSchedule, async () => {
    await MassSchedule.create(seedDefaults.massSchedule);
  });

  await seedIfEmpty('contact', Contact, async () => {
    await Contact.create(seedDefaults.contact);
  });

  await seedIfEmpty('footerSetting', FooterSetting, async () => {
    await FooterSetting.create(seedDefaults.footerSetting);
  });

  await seedIfEmpty('heroContent', HeroContent, async () => {
    await HeroContent.getHeroContent();
  });

  await seedIfEmpty('donationCategories', DonationCategory, async () => {
    for (const cat of seedDefaults.donationCategories) {
      await DonationCategory.create(cat);
    }
  });

  await seedIfEmpty('postSections', PostSection, async () => {
    for (const post of seedDefaults.postSections) {
      await PostSection.create(post);
    }
  });

  await seedIfEmpty('liturgicalEvents', LiturgicalEvent, async () => {
    for (const ev of seedDefaults.liturgicalEvents) {
      await LiturgicalEvent.create(ev);
    }
  });

  await seedIfEmpty('parishSocieties', ParishSociety, async () => {
    for (const soc of seedDefaults.parishSocieties) {
      await ParishSociety.create(soc);
    }
  });

  await seedIfEmpty('aboutSection', AboutSection, async () => {
    const aboutJson = readJsonSafe(path.resolve(__dirname, './aboutSection.json'), {
      mainDescription:
        'St. Francis Catholic Church, Oregun, Ikeja Lagos. Sunday masses are held at 6:30AM & 9:00AM. Daily masses are at 6:30AM, with evening masses on Monday, Wednesday, Thursday, and Friday at 6:30PM.',
      image: '',
    });
    await AboutSection.create({
      mainDescription: aboutJson.mainDescription,
      image: aboutJson.image || '',
    });
  });

  await seedIfEmpty('events', Event, async () => {
    const eventsJson = readJsonSafe(path.resolve(__dirname, '../../data/events.json'), []);
    for (const ev of eventsJson) {
      await Event.create({
        title: ev.title,
        date: ev.date,
        time: ev.time || '',
        description: ev.description,
        location: ev.location || '',
        coordinator: ev.coordinator || '',
      });
    }
  });

  await seedIfEmpty('gallery', GalleryItem, async () => {
    const galleryJson = readJsonSafe(path.resolve(__dirname, '../../data/gallery.json'), []);
    for (let i = 0; i < galleryJson.length; i += 1) {
      const item = galleryJson[i];
      await GalleryItem.create({
        url: String(item.url || '').replace(/^'+/, ''),
        title: item.title || '',
        description: item.description || '',
        category: item.category || 'general',
        isActive: item.isActive !== false,
        dateAdded: item.dateAdded || new Date().toISOString().split('T')[0],
        order: i,
      });
    }
  });

  await seedIfEmpty('users', User, async () => {
    const initialUsername = process.env.ADMIN_USERNAME || 'admin';
    const initialPassword = process.env.ADMIN_PASSWORD || 'church2025';
    const hashedPassword = await bcrypt.hash(initialPassword, 10);
    await User.create({
      username: initialUsername,
      password: hashedPassword,
    });
  });

  return results;
};
