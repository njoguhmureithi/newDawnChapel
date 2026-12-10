// Sample content used to populate the chapel views in the preview build.
// In the production app this data comes from Prisma + the admin dashboard,
// but the preview slot has no database, so we ship realistic static content
// that mirrors what a chapel admin would publish.

export interface Devotion {
  id: string;
  title: string;
  scripture: string;
  content: string;
  date: string;
}

export interface Sermon {
  id: string;
  title: string;
  speaker: string;
  date: string;
  duration: string;
  thumbnailUrl: string;
  youtubeId: string;
  description: string;
}

export interface Publication {
  id: string;
  title: string;
  type: 'newsletter' | 'article' | 'magazine' | 'pdf';
  publishDate: string;
  description: string;
  coverUrl?: string;
  excerpt: string;
  author: string;
  pages: number;
  fileFormat: 'pdf' | 'ppt' | 'docx' | 'epub';
  fileSize: string;
  fileUrl: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  capacity: number;
  rsvps: { guests: number }[];
  flierUrl: string;
}

export type BookStatus = 'published' | 'forthcoming';

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  excerpt: string;
  coverUrl: string;
  status: BookStatus;
  publishDate: string;
  pages: number;
  isbn: string;
  price: string;
  buyUrl: string;
  genre: string;
}

export const devotions: Devotion[] = [
  {
    id: 'd1',
    title: 'Walking by Faith, Not by Sight',
    scripture: '2 Corinthians 5:7',
    date: '2026-11-21',
    content:
      'Faith is the assurance of things hoped for, the conviction of things not seen. Today, choose to trust the Lord with the path ahead even when you cannot see the next step. He has promised never to leave you nor forsake you, and His word is a lamp to your feet. As you go about your day, may the peace of God guard your heart and mind in Christ Jesus, and may you find fresh courage to obey His voice in every decision you face.',
  },
  {
    id: 'd2',
    title: 'The Grace of Giving',
    scripture: '2 Corinthians 9:7',
    date: '2026-11-20',
    content:
      'God loves a cheerful giver. Giving is not merely a duty but a delight when we remember that everything we have comes from His hand. As we sow bountifully, we reap bountifully \u2014 not always in material wealth, but in joy, peace, and the deep satisfaction of participating in God\u2019s work on the earth.',
  },
  {
    id: 'd3',
    title: 'A Heart of Worship',
    scripture: 'Psalm 95:6',
    date: '2026-11-19',
    content:
      'Come, let us bow down in worship, let us kneel before the Lord our Maker. Worship is the response of a heart that has seen the greatness of God. Today, take time to adore Him \u2014 not for what He has given you, but for who He is. The Lord inhabits the praises of His people.',
  },
  {
    id: 'd4',
    title: 'Standing on the Promises',
    scripture: '2 Peter 1:4',
    date: '2026-11-18',
    content:
      'He has given us His great and precious promises, so that through them we may participate in the divine nature. The promises of God are yes and amen in Christ Jesus. Hold fast to what He has spoken, even when circumstances whisper otherwise.',
  },
  {
    id: 'd5',
    title: 'The Power of Intercession',
    scripture: 'Ezekiel 22:30',
    date: '2026-11-17',
    content:
      'The Lord looked for someone among them who would build up the wall and stand before Him in the gap on behalf of the land. Intercession is the priestly privilege of every believer. Stand in the gap today for your family, your church, and your nation.',
  },
  {
    id: 'd6',
    title: 'Called to Be Salt and Light',
    scripture: 'Matthew 5:13-14',
    date: '2026-11-16',
    content:
      'You are the salt of the earth. You are the light of the world. A city on a hill cannot be hidden. Let your light shine before others, that they may see your good deeds and glorify your Father in heaven.',
  },
  {
    id: 'd7',
    title: 'Abiding in the Vine',
    scripture: 'John 15:5',
    date: '2026-11-15',
    content:
      'I am the vine; you are the branches. If you remain in me and I in you, you will bear much fruit; apart from me you can do nothing. Abide in Christ today through prayer, the word, and conscious dependence on His Spirit.',
  },
  {
    id: 'd8',
    title: 'The Comfort of the Holy Spirit',
    scripture: 'John 14:26',
    date: '2026-11-14',
    content:
      'The Advocate, the Holy Spirit, whom the Father will send in my name, will teach you all things and will remind you of everything I have said to you. Receive His comfort today, and let Him guide you into all truth.',
  },
  {
    id: 'd9',
    title: 'Hope That Does Not Disappoint',
    scripture: 'Romans 5:5',
    date: '2026-11-13',
    content:
      'Hope does not put us to shame, because God\u2019s love has been poured out into our hearts through the Holy Spirit, who has been given to us. Let this hope anchor your soul in every season.',
  },
];

export const sermons: Sermon[] = [
  {
    id: 's1',
    title: 'The Kingdom of God Is at Hand',
    speaker: 'Pastor Daniel Mararo Kimani',
    date: '2026-11-17',
    duration: '52:14',
    thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    youtubeId: 'dQw4w9WgXcQ',
    description:
      'A powerful opening message on the nearness of God\u2019s Kingdom. Pastor Daniel unpacks what it means for the Kingdom to be at hand and how we are called to respond in repentance, faith, and active participation in what God is doing in our generation.',
  },
  {
    id: 's2',
    title: 'Walking in Your God-Given Purpose',
    speaker: 'Pastor Mary Waithera Mararo',
    date: '2026-11-10',
    duration: '48:30',
    thumbnailUrl: 'https://img.youtube.com/vi/9bZkp7q19f0/maxresdefault.jpg',
    youtubeId: '9bZkp7q19f0',
    description:
      'Pastor Mary teaches on discovering and walking in your God-given purpose. Drawing from Scripture and personal testimony, she encourages believers to embrace their unique calling and to trust the Lord\u2019s timing as He shapes them for Kingdom service.',
  },
  {
    id: 's3',
    title: 'The Grace That Changes Everything',
    speaker: 'Pastor Daniel Mararo Kimani',
    date: '2026-11-03',
    duration: '55:02',
    thumbnailUrl: 'https://img.youtube.com/vi/kJQP7kiw5Fk/maxresdefault.jpg',
    youtubeId: 'kJQP7kiw5Fk',
    description:
      'An in-depth exploration of the grace of God \u2014 what it is, what it does, and how it changes everything. Pastor Daniel shows how grace is not just unmerited favour but the empowering presence of God that enables us to live lives pleasing to Him.',
  },
  {
    id: 's4',
    title: 'A Heart of Intercession',
    speaker: 'Pastor Mary Waithera Mararo',
    date: '2026-10-27',
    duration: '46:18',
    thumbnailUrl: 'https://img.youtube.com/vi/RgKAFK5djSk/maxresdefault.jpg',
    youtubeId: 'RgKAFK5djSk',
    description:
      'Pastor Mary calls the church back to the ministry of intercession. This message explores the biblical pattern of standing in the gap for families, churches, and nations, and invites believers to take up the priestly privilege of prayer.',
  },
  {
    id: 's5',
    title: 'Raising Kingdom Representatives',
    speaker: 'Pastor Daniel Mararo Kimani',
    date: '2026-10-20',
    duration: '51:47',
    thumbnailUrl: 'https://img.youtube.com/vi/JGwWNGJdvx8/maxresdefault.jpg',
    youtubeId: 'JGwWNGJdvx8',
    description:
      'What does it mean to represent the Kingdom of God on the earth? Pastor Daniel teaches on the calling of every believer to be a Kingdom representative \u2014 in the home, the workplace, the marketplace, and every sphere of life.',
  },
  {
    id: 's6',
    title: 'The Holy Spirit and the Last Days',
    speaker: 'Pastor Mary Waithera Mararo',
    date: '2026-10-13',
    duration: '49:55',
    thumbnailUrl: 'https://img.youtube.com/vi/OPf0YbXqDm0/maxresdefault.jpg',
    youtubeId: 'OPf0YbXqDm0',
    description:
      'A timely message on the person and work of the Holy Spirit in the last days. Pastor Mary unpacks the promises of Jesus concerning the Comforter and how the Spirit is moving today to prepare the bride of Christ.',
  },
  {
    id: 's7',
    title: 'Equipping the Saints for Ministry',
    speaker: 'Pastor Daniel Mararo Kimani',
    date: '2026-10-06',
    duration: '54:21',
    thumbnailUrl: 'https://img.youtube.com/vi/CevxZvSJLk8/maxresdefault.jpg',
    youtubeId: 'CevxZvSJLk8',
    description:
      'Based on Ephesians 4:11-12, this message explores how Christ equips His church through the five-fold ministry gifts. Pastor Daniel explains how apostles, prophets, evangelists, pastors, and teachers work together to mature the saints for service.',
  },
  {
    id: 's8',
    title: 'The Promise of the Father',
    speaker: 'Pastor Mary Waithera Mararo',
    date: '2026-09-29',
    duration: '47:39',
    thumbnailUrl: 'https://img.youtube.com/vi/hLQl3W88oHc/maxresdefault.jpg',
    youtubeId: 'hLQl3W88oHc',
    description:
      'Pastor Mary teaches on the promise of the Father \u2014 the outpouring of the Holy Spirit. This message traces the promise from the Old Testament to the Day of Pentecost and into the present, inviting believers to receive and walk in the Spirit\u2019s power.',
  },
];

export const publications: Publication[] = [
  {
    id: 'p1',
    title: 'New Dawn Chapel Quarterly Newsletter \u2014 Q4 2026',
    type: 'newsletter',
    publishDate: '2026-11-01',
    description:
      'A recap of God\u2019s faithfulness through the third quarter, upcoming events, and a word from our Senior Pastors.',
    excerpt:
      'As we close this quarter, we testify of the Lord\u2019s goodness. From the School of Grace graduation to the Prophetic Conference, every gathering has been a fresh encounter with His presence. We look forward to what He will do in the coming season...',
    author: 'New Dawn Chapel Editorial Team',
    pages: 12,
    fileFormat: 'pdf',
    fileSize: '3.2 MB',
    fileUrl: '',
    coverUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p2',
    title: 'The Apostolic Pattern of the New Testament Church',
    type: 'article',
    publishDate: '2026-10-15',
    description:
      'An in-depth teaching on the five-fold ministry and how the Lord is restoring His church in these last days.',
    excerpt:
      'The church that Jesus is building is not a denomination but a living temple of living stones. The apostolic pattern is not an organisational structure but a spiritual reality \u2014 Christ Himself being the chief cornerstone...',
    author: 'Pastor Daniel Mararo Kimani',
    pages: 24,
    fileFormat: 'pdf',
    fileSize: '1.8 MB',
    fileUrl: '',
    coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p3',
    title: 'School of Grace \u2014 Term 3 Magazine',
    type: 'magazine',
    publishDate: '2026-09-28',
    description:
      'Highlights from the School of Grace: student testimonies, course outlines, and graduation photos.',
    excerpt:
      'This term, the School of Grace explored the foundations of grace, faith, and the Spirit-filled life. Students share how the teaching transformed their walk with God and equipped them for ministry...',
    author: 'School of Grace Faculty',
    pages: 36,
    fileFormat: 'pdf',
    fileSize: '8.4 MB',
    fileUrl: '',
    coverUrl: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p4',
    title: 'Walking in the Spirit \u2014 Daily Devotional Guide',
    type: 'pdf',
    publishDate: '2026-09-10',
    description:
      'A 30-day devotional guide compiled by Pastor Mary to help you cultivate a daily walk with the Holy Spirit.',
    excerpt:
      'Day 1: The Holy Spirit is not a force or an influence. He is a Person \u2014 the third Person of the Godhead \u2014 and He desires intimate fellowship with every believer. To walk in the Spirit is to live in step with Him...',
    author: 'Pastor Mary Waithera Mararo',
    pages: 64,
    fileFormat: 'pdf',
    fileSize: '2.1 MB',
    fileUrl: '',
    coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p5',
    title: 'New Dawn Chapel Quarterly Newsletter \u2014 Q3 2026',
    type: 'newsletter',
    publishDate: '2026-08-01',
    description:
      'Mission reports, ministry updates, and a celebration of what the Lord has done among us this quarter.',
    excerpt:
      'This quarter we saw the Lord move powerfully through our community outreach in Kiambu County. Lives were transformed, families restored, and the gospel preached to dozens who had never heard...',
    author: 'New Dawn Chapel Editorial Team',
    pages: 12,
    fileFormat: 'pdf',
    fileSize: '2.8 MB',
    fileUrl: '',
    coverUrl: 'https://images.unsplash.com/photo-1589998059171-988d882df646?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p6',
    title: 'Kingdom Representation in the Marketplace',
    type: 'article',
    publishDate: '2026-07-18',
    description:
      'How to carry the presence and power of God into your workplace, business, and everyday vocation.',
    excerpt:
      'The marketplace is one of the seven mountains of societal influence, and the Lord is calling His people to ascend and represent Him there. Your workplace is your mission field...',
    author: 'Pastor Mary Waithera Mararo',
    pages: 18,
    fileFormat: 'ppt',
    fileSize: '5.6 MB',
    fileUrl: '',
    coverUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e650?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p7',
    title: 'Instruments of Valour \u2014 Year Book',
    type: 'magazine',
    publishDate: '2026-06-30',
    description:
      'A celebration of the Instruments of Valour ministry and the young adults who are rising up as mighty warriors for Christ.',
    excerpt:
      'There is a generation rising that will not bow to the idols of this age. This yearbook captures their stories, their faith, and their vision for the Kingdom of God...',
    author: 'Instruments of Valour Committee',
    pages: 48,
    fileFormat: 'pdf',
    fileSize: '12.3 MB',
    fileUrl: '',
    coverUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p8',
    title: 'Foundations of the Faith \u2014 Membership Manual',
    type: 'pdf',
    publishDate: '2026-05-12',
    description:
      'A new members\u2019 manual covering the core doctrines, values, and vision of New Dawn Chapel.',
    excerpt:
      'Welcome to the New Dawn Chapel family. This manual will guide you through the foundational truths we hold dear \u2014 our statement of faith, our values, our vision, and how you can get connected and serve...',
    author: 'Pastor Daniel Mararo Kimani',
    pages: 28,
    fileFormat: 'docx',
    fileSize: '420 KB',
    fileUrl: '',
    coverUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3cf84e650?auto=format&fit=crop&w=800&q=80',
  },
];

// Build event dates relative to a fixed "today" so the upcoming/past split is always live.
const todayIso = '2026-11-21T00:00:00Z';
const todayMs = Date.parse(todayIso);
function shiftDate(days: number): string {
  const d = new Date(todayMs);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const upcomingEvents: EventItem[] = [
  {
    id: 'e1',
    title: 'Sunday Family Worship Service',
    description:
      'Join us for our weekly family worship service. Expect Spirit-filled worship, the word, and warm fellowship.',
    date: shiftDate(2),
    time: '10:35 AM - 12:30 PM',
    location: 'New Dawn Chapel Main Sanctuary, Muchatha',
    capacity: 300,
    rsvps: [{ guests: 1 }, { guests: 2 }, { guests: 1 }],
    flierUrl:
      'https://images.unsplash.com/photo-1438032105730-772b80df0c91?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'e2',
    title: 'School of Grace \u2014 Term 4 Graduation',
    description:
      'Celebrating the graduation of our School of Grace class of 2026. A night of worship, testimony, and commissioning.',
    date: shiftDate(9),
    time: '5:00 PM - 7:00 PM',
    location: 'New Dawn Chapel Main Sanctuary, Muchatha',
    capacity: 200,
    rsvps: [{ guests: 1 }, { guests: 3 }, { guests: 2 }, { guests: 1 }],
    flierUrl:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'e3',
    title: 'Instruments of Valour Night Vigil',
    description:
      'An all-night prayer and intercession gathering for young adults. Come prepared to seek the face of the Lord.',
    date: shiftDate(14),
    time: '8:00 PM - 1:00 AM',
    location: 'New Dawn Chapel Prayer Hall, Muchatha',
    capacity: 150,
    rsvps: [{ guests: 1 }, { guests: 1 }],
    flierUrl:
      'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'e4',
    title: 'Community Outreach \u2014 Kiambu County',
    description:
      'A medical camp and evangelism outreach to the surrounding community. Volunteers needed across all teams.',
    date: shiftDate(21),
    time: '9:00 AM - 4:00 PM',
    location: 'Muchatha Trading Center, Kiambu County',
    capacity: 100,
    rsvps: [{ guests: 1 }, { guests: 2 }],
    flierUrl:
      'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80',
  },
];

export const pastEvents: EventItem[] = [
  {
    id: 'e5',
    title: 'Easter Sunday Celebration 2026',
    description:
      'A glorious celebration of the resurrection of our Lord Jesus Christ. He is risen indeed!',
    date: shiftDate(-35),
    time: '10:35 AM - 1:00 PM',
    location: 'New Dawn Chapel Main Sanctuary, Muchatha',
    capacity: 400,
    rsvps: [{ guests: 1 }, { guests: 2 }, { guests: 4 }, { guests: 1 }, { guests: 3 }],
    flierUrl:
      'https://images.unsplash.com/photo-1551431009-a802eeec77b1?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'e6',
    title: 'Prophetic Conference 2026',
    description:
      'Three days of intensive teaching and impartation on the prophetic ministry. Speakers from across the body of Christ.',
    date: shiftDate(-60),
    time: '6:00 PM - 9:00 PM daily',
    location: 'New Dawn Chapel Main Sanctuary, Muchatha',
    capacity: 350,
    rsvps: [{ guests: 1 }, { guests: 2 }, { guests: 1 }, { guests: 1 }],
    flierUrl:
      'https://images.unsplash.com/photo-1517048676732-d65bc537f594?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'e7',
    title: 'New Dawn Chapel Anniversary',
    description:
      'Celebrating another year of God\u2019s faithfulness to New Dawn Chapel. A day of thanksgiving and worship.',
    date: shiftDate(-90),
    time: '10:00 AM - 3:00 PM',
    location: 'New Dawn Chapel Main Sanctuary, Muchatha',
    capacity: 500,
    rsvps: [{ guests: 1 }, { guests: 3 }, { guests: 2 }],
    flierUrl:
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
  },
];

export const books: Book[] = [
  {
    id: 'b1',
    title: 'The Apostolic Pattern: Building the Church of the Last Days',
    author: 'Pastor Daniel Mararo Kimani',
    description:
      'A foundational teaching on the apostolic pattern of the New Testament church and how the Lord is restoring His church in preparation for the consummation of the age.',
    excerpt:
      'The church that Jesus is building is not a denomination, nor a movement, nor an organisation. It is a living temple, made of living stones, fitted together upon the chief cornerstone, Jesus Christ Himself...',
    coverUrl:
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    status: 'published',
    publishDate: '2026-09-15',
    pages: 312,
    isbn: '978-9966-100-21-4',
    price: 'KES 1,200',
    buyUrl: '#',
    genre: 'Theology / Ecclesiology',
  },
  {
    id: 'b2',
    title: 'Walking in the Spirit: A Daily Devotional',
    author: 'Pastor Mary Waithera Mararo',
    description:
      'A 30-day devotional guide to help you cultivate a daily, conscious dependence on the Holy Spirit. Each day includes a scripture, reflection, and prayer.',
    excerpt:
      'The Holy Spirit is not a force or an influence. He is a Person \u2014 the third Person of the Godhead \u2014 and He desires intimate fellowship with every believer. To walk in the Spirit is to live in step with Him...',
    coverUrl:
      'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80',
    status: 'published',
    publishDate: '2026-07-22',
    pages: 224,
    isbn: '978-9966-100-22-1',
    price: 'KES 850',
    buyUrl: '#',
    genre: 'Devotional',
  },
  {
    id: 'b3',
    title: 'Instruments of Valour: Raising Kingdom Warriors',
    author: 'Pastor Daniel Mararo Kimani',
    description:
      'A clarion call to young adults to rise up as mighty warriors for Christ in every sphere of life \u2014 family, marketplace, church, and nation.',
    excerpt:
      'There is a generation rising that will not bow to the idols of this age. They will not be conformed to the pattern of this world, but they will be transformed by the renewing of their minds...',
    coverUrl:
      'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=800&q=80',
    status: 'forthcoming',
    publishDate: '2027-02-28',
    pages: 280,
    isbn: '978-9966-100-23-8',
    price: 'KES 1,000',
    buyUrl: '#',
    genre: 'Christian Living',
  },
  {
    id: 'b4',
    title: 'Kingdom Representation in the Marketplace',
    author: 'Pastor Mary Waithera Mararo',
    description:
      'How to carry the presence and power of God into your workplace, business, and everyday vocation. A practical theology of work for the modern believer.',
    excerpt:
      'The marketplace is not a secular sphere divorced from the sacred. It is one of the seven mountains of societal influence, and the Lord is calling His people to ascend and represent Him there...',
    coverUrl:
      'https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&w=800&q=80',
    status: 'forthcoming',
    publishDate: '2027-04-30',
    pages: 256,
    isbn: '978-9966-100-24-5',
    price: 'KES 950',
    buyUrl: '#',
    genre: 'Christian Living / Vocation',
  },
  {
    id: 'b5',
    title: 'Praying Through: A Manual for Intercessors',
    author: 'Pastor Daniel Mararo Kimani',
    description:
      'A comprehensive manual on the ministry of intercession \u2014 its biblical foundations, practical disciplines, and the spiritual warfare that accompanies it.',
    excerpt:
      'Intercession is the priestly privilege of every believer. To stand in the gap \u2014 between God and man, between heaven and earth, between life and death \u2014 is the highest calling of the saints...',
    coverUrl:
      'https://images.unsplash.com/photo-1532012197267-da84d127e650?auto=format&fit=crop&w=800&q=80',
    status: 'published',
    publishDate: '2026-03-10',
    pages: 198,
    isbn: '978-9966-100-20-7',
    price: 'KES 700',
    buyUrl: '#',
    genre: 'Prayer / Spiritual Warfare',
  },
  {
    id: 'b6',
    title: 'The Genesis Mandate: Stewardship of Creation',
    author: 'Pastor Mary Waithera Mararo',
    description:
      'A biblical theology of creation care and stewardship \u2014 recovering the lost mandate of Genesis 1:28 for a generation facing ecological crisis.',
    excerpt:
      'In the beginning, God created the heavens and the earth. And He placed man in the garden \u2014 not to exploit it, but to tend and keep it. The cultural mandate of Genesis 1:28 is the first commission...',
    coverUrl:
      'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?auto=format&fit=crop&w=800&q=80',
    status: 'forthcoming',
    publishDate: '2027-06-15',
    pages: 240,
    isbn: '978-9966-100-25-2',
    price: 'KES 900',
    buyUrl: '#',
    genre: 'Theology / Creation Care',
  },
];
