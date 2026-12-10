export type ReportStatus = 'Needs review' | 'Escalated' | 'Removed' | 'Kept';
export type ContentType = 'post' | 'photo' | 'video';
export type ModerationPriority = 'High' | 'Normal';
export type ReportReason =
  | 'Spam'
  | 'Misleading info'
  | 'Privacy concern'
  | 'Duplicate post'
  | 'Abusive language';

export interface ReportedPost {
  id: string;
  contentType: ContentType;
  priority: ModerationPriority;
  title: string;
  placeName: string;
  placeRating: string;
  placeReviews: number;
  placeDistance: string;
  placePrice: string;
  placeCategory: string;
  placeHoursStatus: string;
  authorName: string;
  reportedBy: string;
  reason: ReportReason;
  status: ReportStatus;
  submittedAt: string;
  submittedTimestamp: number;
  postedAt: string;
  body: string;
  photoUrl: string;
  mediaUrls: string[];
  mediaDimensions?: string;
  videoDurationSec?: number;
  videoDurationLabel?: string;
  flaggedAtSec?: number;
  flaggedAtLabel?: string;
  sensitiveMedia?: boolean;
  photoCount: number;
  reportCount: number;
  reporterQuote: string;
  defaultPolicyReason: string;
  defaultDecisionNote: string;
}

export type ShopStatus = 'Pending review' | 'Approved' | 'Changes requested' | 'Rejected';
export type ShopCategory = string;
export type RankTier = 'Platinum' | 'Gold' | 'Silver' | 'Bronze';

export interface ShopCategoryItem {
  id: string;
  name: string;
  description: string;
}

export interface VerificationDocument {
  name: string;
  meta: string;
  status: 'Received' | 'Pending';
}

export interface ShopApplication {
  id: string;
  name: string;
  category: ShopCategory;
  tier: RankTier;
  tagline: string;
  ownerName: string;
  ownerEmail: string;
  submittedAt: string;
  submittedTimestamp: number;
  verificationSummary: 'Documents ready' | 'Location to verify';
  status: ShopStatus;
  locationLine1: string;
  locationLine2: string;
  lat: number;
  lng: number;
  hours: string;
  phone: string;
  description: string;
  amenities: string[];
  coverUrl: string;
  checklist: string[];
  documents: VerificationDocument[];
}

export type ManagedShopStatus = 'Active' | 'Inactive' | 'Pending review';

export interface AdminPlace {
  id: string;
  name: string;
  category: ShopCategory;
  tier: RankTier;
  status: ManagedShopStatus;
  rating: number;
  reviewsCount: number;
  distanceLabel: string;
  priceRange: string;
  locationLabel: string;
  lat: number;
  lng: number;
  ownerName: string;
  hours: string;
  phone: string;
  description: string;
  amenities: string[];
  coverUrl: string;
  applicationId?: string;
  deactivationReason?: string;
}

export const ABAC_CAMPUS_CENTER = {
  lat: 13.6122,
  lng: 100.8375,
} as const;

export type UserRole = 'User' | 'Shop owner' | 'Moderator' | 'Admin';
export type UserAccountStatus = 'Active' | 'Suspended' | 'Restricted';

export interface UserActivityItem {
  title: string;
  subtitle: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserAccountStatus;
  joinedAt: string;
  emailVerified: boolean;
  lastActive: string;
  avatarUrl?: string;
  publicExperiences: number;
  savedPlaces: number;
  previousViolations: number;
  recentActivity: UserActivityItem[];
  suspensionReason?: string;
  suspensionDuration?: string;
}

export type ActivityType = 'moderation' | 'shop' | 'user' | 'settings';

export interface ActivityLogEntry {
  id: string;
  title: string;
  subtitle: string;
  admin: string;
  timestampLabel: string;
  timestamp: number;
  type: ActivityType;
}

export interface WorkspaceSettings {
  workspaceName: string;
  defaultCampus: string;
  timeZone: string;
  defaultLanguage: string;
  reviewShopsBeforePublishing: boolean;
  notifyUsersOfModerationDecisions: boolean;
  hideReportedContentAutomatically: boolean;
  requireTwoFactorForAdmins: boolean;
  sendNewSessionSecurityAlerts: boolean;
  notifyNewReportedPosts: boolean;
  notifyNewShopApplications: boolean;
  weeklyCommunityDigest: boolean;
}

export const INITIAL_REPORTS: ReportedPost[] = [
  {
    id: 'RP-1048',
    contentType: 'post',
    priority: 'Normal',
    title: '“Best deals here...”',
    placeName: 'Soi Kitchen',
    placeRating: '4.7',
    placeReviews: 86,
    placeDistance: '400 m',
    placePrice: '฿60–120',
    placeCategory: 'Thai comfort food',
    placeHoursStatus: 'Closed · Opens tomorrow at 11:00',
    authorName: 'Ben T.',
    reportedBy: 'Narin P.',
    reason: 'Spam',
    status: 'Needs review',
    submittedAt: '10 Nov 2026, 09:12',
    submittedTimestamp: 1794301920000,
    postedAt: '09 Nov 2026',
    body: 'Best deals here! Great basil chicken and a quick lunch near campus. See the offer link in the comments for more discounts.',
    photoUrl: '/images/reported-post-photo.png',
    mediaUrls: ['/images/reported-post-photo.png', '/images/bean-bloom-cover.png'],
    mediaDimensions: '1600×1066 · JPG',
    photoCount: 2,
    reportCount: 1,
    reporterQuote:
      '“The comments link to an unrelated promotion. Please check whether this post is advertising instead of a real experience.”',
    defaultPolicyReason: 'Spam or unrelated promotion',
    defaultDecisionNote: 'Unrelated commercial link. Remove the post and notify the author.',
  },
  {
    id: 'RP-1049',
    contentType: 'post',
    priority: 'Normal',
    title: '“My visit today”',
    placeName: 'Courtyard',
    placeRating: '4.8',
    placeReviews: 124,
    placeDistance: '650 m',
    placePrice: '฿80–180',
    placeCategory: 'Coffee & bakery',
    placeHoursStatus: 'Open now · Closes 20:00',
    authorName: 'Arun V.',
    reportedBy: 'Ploy K.',
    reason: 'Misleading info',
    status: 'Needs review',
    submittedAt: '10 Nov 2026, 09:35',
    submittedTimestamp: 1794303300000,
    postedAt: '09 Nov 2026',
    body: 'Stopped by after morning class. Note that they now stay open until midnight every day and offer free parking across the street.',
    photoUrl: '/images/bean-bloom-cover.png',
    mediaUrls: ['/images/bean-bloom-cover.png'],
    mediaDimensions: '1600×1066 · JPG',
    photoCount: 1,
    reportCount: 2,
    reporterQuote:
      '“The opening hours mentioned in this post are inaccurate — the café still closes at 20:00 and parking is limited.”',
    defaultPolicyReason: 'Misleading place information',
    defaultDecisionNote: 'Inaccurate hours may confuse students visiting late in the evening.',
  },
  {
    id: 'RP-1050',
    contentType: 'photo',
    priority: 'High',
    title: '“Room tour gallery”',
    placeName: 'The Park Living',
    placeRating: '4.5',
    placeReviews: 52,
    placeDistance: '850 m',
    placePrice: '฿6,500–9,000/mo',
    placeCategory: 'Student apartment',
    placeHoursStatus: 'Office open · 09:00–18:00',
    authorName: 'Rin S.',
    reportedBy: 'Anon. report',
    reason: 'Privacy concern',
    status: 'Needs review',
    submittedAt: '10 Nov 2026, 09:48',
    submittedTimestamp: 1794304080000,
    postedAt: '09 Nov 2026',
    body: 'Uploaded 3 photos of the 5th-floor corridor, mailbox lobby, and balcony view facing campus.',
    photoUrl: '/images/bean-bloom-cover.png',
    mediaUrls: [
      '/images/bean-bloom-cover.png',
      '/images/reported-post-photo.png',
      '/images/bean-bloom-cover.png',
    ],
    mediaDimensions: '1920×1080 · JPG · 3 photos',
    sensitiveMedia: true,
    photoCount: 3,
    reportCount: 2,
    reporterQuote:
      '“Photo #2 clearly shows a neighbor’s room number and personal delivery package label.”',
    defaultPolicyReason: 'Personal or private information',
    defaultDecisionNote: 'Remove photo set exposing resident room details and notify uploader.',
  },
  {
    id: 'RP-1051',
    contentType: 'video',
    priority: 'Normal',
    title: '“Late-night café vlog”',
    placeName: 'Bean & Bloom',
    placeRating: '4.9',
    placeReviews: 41,
    placeDistance: '520 m',
    placePrice: '฿75–160',
    placeCategory: 'Coffee & pastries',
    placeHoursStatus: 'Open now · Closes 19:00',
    authorName: 'Ben T.',
    reportedBy: 'Mali S.',
    reason: 'Spam',
    status: 'Needs review',
    submittedAt: '10 Nov 2026, 10:02',
    submittedTimestamp: 1794304920000,
    postedAt: '09 Nov 2026',
    body: 'Short 42-second campus café reel with a QR code overlay promoting an external betting/promo page midway through.',
    photoUrl: '/images/bean-bloom-cover.png',
    mediaUrls: ['/images/bean-bloom-cover.png'],
    mediaDimensions: '1080×1920 · MP4 · 60fps',
    videoDurationSec: 42,
    videoDurationLabel: '0:42',
    flaggedAtSec: 18,
    flaggedAtLabel: '0:18',
    photoCount: 1,
    reportCount: 3,
    reporterQuote:
      '“At 0:18 the video flashes a full-screen QR code for an unrelated commercial promo.”',
    defaultPolicyReason: 'Spam or unrelated promotion',
    defaultDecisionNote: 'Video includes unauthorized third-party promotion overlay at 0:18.',
  },
  {
    id: 'RP-1052',
    contentType: 'video',
    priority: 'High',
    title: '“Soi Kitchen quick review”',
    placeName: 'Soi Kitchen',
    placeRating: '4.7',
    placeReviews: 86,
    placeDistance: '400 m',
    placePrice: '฿60–120',
    placeCategory: 'Thai comfort food',
    placeHoursStatus: 'Closed · Opens tomorrow at 11:00',
    authorName: 'Mali S.',
    reportedBy: 'Anon. report',
    reason: 'Abusive language',
    status: 'Needs review',
    submittedAt: '10 Nov 2026, 10:15',
    submittedTimestamp: 1794305700000,
    postedAt: '09 Nov 2026',
    body: '28-second clip filmed at the lunch counter complaining about wait times with hostile audio commentary.',
    photoUrl: '/images/reported-post-photo.png',
    mediaUrls: ['/images/reported-post-photo.png'],
    mediaDimensions: '1080×1920 · MP4 · 30fps',
    videoDurationSec: 28,
    videoDurationLabel: '0:28',
    flaggedAtSec: 11,
    flaggedAtLabel: '0:11',
    sensitiveMedia: true,
    photoCount: 1,
    reportCount: 4,
    reporterQuote:
      '“At 0:11 the narrator uses personal insults directed at kitchen staff while filming them without consent.”',
    defaultPolicyReason: 'Harassment or abusive language',
    defaultDecisionNote: 'Violates community guidelines on respectful conduct and staff privacy.',
  },
  {
    id: 'RP-1053',
    contentType: 'photo',
    priority: 'Normal',
    title: '“Updated menu priceboard”',
    placeName: 'Soi ABAC Café',
    placeRating: '4.6',
    placeReviews: 68,
    placeDistance: '300 m',
    placePrice: '฿65–140',
    placeCategory: 'Study café',
    placeHoursStatus: 'Open now · Closes 21:00',
    authorName: 'Nicha T.',
    reportedBy: 'Ben T.',
    reason: 'Misleading info',
    status: 'Needs review',
    submittedAt: '10 Nov 2026, 10:28',
    submittedTimestamp: 1794306480000,
    postedAt: '09 Nov 2026',
    body: 'Two photos of last year’s promotional menu board uploaded as current semester pricing.',
    photoUrl: '/images/reported-post-photo.png',
    mediaUrls: ['/images/reported-post-photo.png', '/images/bean-bloom-cover.png'],
    mediaDimensions: '1440×1080 · JPG · 2 photos',
    photoCount: 2,
    reportCount: 1,
    reporterQuote:
      '“These menu photos are from last semester; student discount prices shown are no longer valid.”',
    defaultPolicyReason: 'Misleading place information',
    defaultDecisionNote: 'Outdated menu photo may mislead students about current prices.',
  },
  {
    id: 'RP-1054',
    contentType: 'video',
    priority: 'High',
    title: '“Walkthrough of The Park Living”',
    placeName: 'The Park Living',
    placeRating: '4.5',
    placeReviews: 52,
    placeDistance: '850 m',
    placePrice: '฿6,500–9,000/mo',
    placeCategory: 'Student apartment',
    placeHoursStatus: 'Office open · 09:00–18:00',
    authorName: 'Arun V.',
    reportedBy: 'Rin S.',
    reason: 'Privacy concern',
    status: 'Escalated',
    submittedAt: '10 Nov 2026, 10:40',
    submittedTimestamp: 1794307200000,
    postedAt: '09 Nov 2026',
    body: '1m 15s entrance-to-parking tour of the residence grounds.',
    photoUrl: '/images/bean-bloom-cover.png',
    mediaUrls: ['/images/bean-bloom-cover.png'],
    mediaDimensions: '1920×1080 · MP4 · 30fps',
    videoDurationSec: 75,
    videoDurationLabel: '1:15',
    flaggedAtSec: 34,
    flaggedAtLabel: '0:34',
    sensitiveMedia: true,
    photoCount: 1,
    reportCount: 2,
    reporterQuote:
      '“Around 0:34 the camera lingers on parked resident license plates and the security keypad code.”',
    defaultPolicyReason: 'Personal or private information',
    defaultDecisionNote: 'Escalated for senior review due to visible access keypad in video.',
  },
  {
    id: 'RP-1055',
    contentType: 'photo',
    priority: 'Normal',
    title: '“Coffee break duplicate”',
    placeName: 'Courtyard',
    placeRating: '4.8',
    placeReviews: 124,
    placeDistance: '650 m',
    placePrice: '฿80–180',
    placeCategory: 'Coffee & bakery',
    placeHoursStatus: 'Open now · Closes 20:00',
    authorName: 'Ploy Kittiya',
    reportedBy: 'Arun V.',
    reason: 'Duplicate post',
    status: 'Needs review',
    submittedAt: '10 Nov 2026, 10:55',
    submittedTimestamp: 1794308100000,
    postedAt: '09 Nov 2026',
    body: 'Afternoon croissant and iced latte photo uploaded twice after a network retry.',
    photoUrl: '/images/bean-bloom-cover.png',
    mediaUrls: ['/images/bean-bloom-cover.png'],
    mediaDimensions: '1280×960 · JPG · 1 photo',
    photoCount: 1,
    reportCount: 1,
    reporterQuote: '“Exact duplicate of a photo uploaded 2 minutes earlier.”',
    defaultPolicyReason: 'Duplicate submission',
    defaultDecisionNote: 'Keep the earlier upload and remove the duplicate photo.',
  },
  {
    id: 'RP-1056',
    contentType: 'post',
    priority: 'Normal',
    title: '“Lunch rush complaint”',
    placeName: 'Soi Kitchen',
    placeRating: '4.7',
    placeReviews: 86,
    placeDistance: '400 m',
    placePrice: '฿60–120',
    placeCategory: 'Thai comfort food',
    placeHoursStatus: 'Closed · Opens tomorrow at 11:00',
    authorName: 'Mali S.',
    reportedBy: 'Suda K.',
    reason: 'Abusive language',
    status: 'Needs review',
    submittedAt: '10 Nov 2026, 11:10',
    submittedTimestamp: 1794309000000,
    postedAt: '10 Nov 2026',
    body: 'Waited 25 minutes during the lunch rush and wrote an angry follow-up reply in the thread.',
    photoUrl: '/images/reported-post-photo.png',
    mediaUrls: ['/images/reported-post-photo.png'],
    mediaDimensions: '1200×800 · JPG',
    photoCount: 1,
    reportCount: 2,
    reporterQuote: '“Reply thread includes disrespectful language directed at other students.”',
    defaultPolicyReason: 'Harassment or abusive language',
    defaultDecisionNote: 'Evaluate whether to remove post or keep with warning.',
  },
  {
    id: 'RP-1057',
    contentType: 'post',
    priority: 'Normal',
    title: '“Study corner Wi-Fi tip”',
    placeName: 'Soi ABAC Café',
    placeRating: '4.6',
    placeReviews: 68,
    placeDistance: '300 m',
    placePrice: '฿65–140',
    placeCategory: 'Study café',
    placeHoursStatus: 'Open now · Closes 21:00',
    authorName: 'Kanya W.',
    reportedBy: 'Arun V.',
    reason: 'Misleading info',
    status: 'Kept',
    submittedAt: '09 Nov 2026, 16:20',
    submittedTimestamp: 1794241200000,
    postedAt: '09 Nov 2026',
    body: 'Upstairs booths have power outlets at every table and reliable fiber Wi-Fi for group calls.',
    photoUrl: '/images/bean-bloom-cover.png',
    mediaUrls: ['/images/bean-bloom-cover.png'],
    mediaDimensions: '1600×1066 · JPG',
    photoCount: 1,
    reportCount: 1,
    reporterQuote: '“Wasn’t sure if upstairs was open on weekends.”',
    defaultPolicyReason: 'Misleading place information',
    defaultDecisionNote: 'Verified accurate with shop owner. No violation found.',
  },
];

export const INITIAL_SHOPS: ShopApplication[] = [
  {
    id: 'AP-2104',
    name: 'Bean & Bloom',
    category: 'Cafe',
    tier: 'Gold',
    tagline: 'Cafe · Coffee, bakery & light bites',
    ownerName: 'Kanya W.',
    ownerEmail: 'kanya@example.com',
    submittedAt: '09 Nov 2026',
    submittedTimestamp: 1794214800000,
    verificationSummary: 'Documents ready',
    status: 'Pending review',
    locationLine1: 'Bang Bo · Near Soi ABAC',
    locationLine2: 'Samut Prakan, Thailand',
    lat: 13.6134,
    lng: 100.8389,
    hours: 'Daily · 08:00–19:00',
    phone: '02 000 0214',
    description:
      'A friendly neighborhood café serving freshly brewed coffee, small-batch bakes, and easy afternoons near campus.',
    amenities: ['Wi-Fi', 'A/C', 'Takeaway', 'Parking'],
    coverUrl: '/images/bean-bloom-cover.png',
    checklist: [
      'Owner identity verified',
      'Business details complete',
      'Map location checked',
      'Appropriate page category',
    ],
    documents: [
      {
        name: 'Business registration.pdf',
        meta: 'PDF · 284 KB · Uploaded 09 Nov',
        status: 'Received',
      },
      {
        name: 'Owner verification.pdf',
        meta: 'PDF · 192 KB · Uploaded 09 Nov',
        status: 'Received',
      },
      {
        name: 'Location proof.jpg',
        meta: 'JPG · 1.2 MB · Uploaded 09 Nov',
        status: 'Received',
      },
    ],
  },
  {
    id: 'AP-2105',
    name: 'The River Residence',
    category: 'Apartment',
    tier: 'Silver',
    tagline: 'Apartment · Furnished student studios',
    ownerName: 'Anan S.',
    ownerEmail: 'anan@example.com',
    submittedAt: '09 Nov 2026',
    submittedTimestamp: 1794225600000,
    verificationSummary: 'Documents ready',
    status: 'Pending review',
    locationLine1: 'Bang Sao Thong · 600 m from campus',
    locationLine2: 'Samut Prakan, Thailand',
    lat: 13.6161,
    lng: 100.8342,
    hours: 'Mon–Sat · 09:00–18:00',
    phone: '02 000 0389',
    description:
      'Quiet student residence with keycard entry, study lounge, shuttle service to ABAC Suvarnabhumi, and high-speed fiber internet.',
    amenities: ['Keycard access', 'Shuttle', 'Study lounge', 'Parking'],
    coverUrl: '/images/bean-bloom-cover.png',
    checklist: [
      'Owner identity verified',
      'Business details complete',
      'Map location checked',
      'Appropriate page category',
    ],
    documents: [
      {
        name: 'Property license.pdf',
        meta: 'PDF · 410 KB · Uploaded 09 Nov',
        status: 'Received',
      },
      {
        name: 'Owner verification.pdf',
        meta: 'PDF · 178 KB · Uploaded 09 Nov',
        status: 'Received',
      },
      {
        name: 'Building exterior.jpg',
        meta: 'JPG · 980 KB · Uploaded 09 Nov',
        status: 'Received',
      },
    ],
  },
  {
    id: 'AP-2106',
    name: 'Noodle Corner',
    category: 'Restaurant',
    tier: 'Bronze',
    tagline: 'Restaurant · Boat noodles & quick lunch',
    ownerName: 'Krit P.',
    ownerEmail: 'krit@example.com',
    submittedAt: '10 Nov 2026',
    submittedTimestamp: 1794290400000,
    verificationSummary: 'Location to verify',
    status: 'Pending review',
    locationLine1: 'Soi ABAC Main Gate',
    locationLine2: 'Samut Prakan, Thailand',
    lat: 13.6088,
    lng: 100.8384,
    hours: 'Daily · 10:30–20:30',
    phone: '02 000 0412',
    description:
      'Family-run noodle shop offering comforting boat noodles, braised pork rice, and herbal iced drinks at student-friendly prices.',
    amenities: ['A/C', 'Dine-in', 'Takeaway', 'QR Payment'],
    coverUrl: '/images/reported-post-photo.png',
    checklist: [
      'Owner identity verified',
      'Business details complete',
      'Map location pending pin confirmation',
      'Appropriate page category',
    ],
    documents: [
      {
        name: 'Food permit.pdf',
        meta: 'PDF · 215 KB · Uploaded 10 Nov',
        status: 'Received',
      },
      {
        name: 'Owner verification.pdf',
        meta: 'PDF · 164 KB · Uploaded 10 Nov',
        status: 'Received',
      },
    ],
  },
  {
    id: 'AP-2107',
    name: 'Little Oak Café',
    category: 'Cafe',
    tier: 'Platinum',
    tagline: 'Cafe · Matcha bar & study tables',
    ownerName: 'Nicha T.',
    ownerEmail: 'nicha@example.com',
    submittedAt: '10 Nov 2026',
    submittedTimestamp: 1794297600000,
    verificationSummary: 'Documents ready',
    status: 'Pending review',
    locationLine1: 'Bang Bo · Lakefront Walk',
    locationLine2: 'Samut Prakan, Thailand',
    lat: 13.6146,
    lng: 100.8421,
    hours: 'Daily · 08:30–20:00',
    phone: '02 000 0518',
    description:
      'Bright minimalist café focused on ceremonial matcha, pour-over coffee, and quiet study booths with power outlets.',
    amenities: ['Wi-Fi', 'Power outlets', 'A/C', 'Takeaway'],
    coverUrl: '/images/bean-bloom-cover.png',
    checklist: [
      'Owner identity verified',
      'Business details complete',
      'Map location checked',
      'Appropriate page category',
    ],
    documents: [
      {
        name: 'Business registration.pdf',
        meta: 'PDF · 298 KB · Uploaded 10 Nov',
        status: 'Received',
      },
      {
        name: 'Owner verification.pdf',
        meta: 'PDF · 204 KB · Uploaded 10 Nov',
        status: 'Received',
      },
      {
        name: 'Location proof.jpg',
        meta: 'JPG · 1.4 MB · Uploaded 10 Nov',
        status: 'Received',
      },
    ],
  },
];

export const INITIAL_CATEGORIES: ShopCategoryItem[] = [
  { id: 'cat-cafe', name: 'Cafe', description: 'Coffee shops, bakeries, and tea bars near campus' },
  { id: 'cat-restaurant', name: 'Restaurant', description: 'Local Thai eateries, lunch spots, and dining' },
  { id: 'cat-apartment', name: 'Apartment', description: 'Student condos, dorms, and residences' },
  { id: 'cat-study', name: 'Study Space', description: 'Co-working lounges and late-night study hubs' },
  { id: 'cat-convenience', name: 'Convenience', description: 'Mini-marts, pharmacies, and daily essentials' },
  { id: 'cat-service', name: 'Service', description: 'Laundry, print shops, and campus services' },
];

export const INITIAL_PLACES: AdminPlace[] = [
  {
    id: 'PL-1001',
    name: 'The Courtyard Café',
    category: 'Cafe',
    tier: 'Platinum',
    status: 'Active',
    rating: 4.8,
    reviewsCount: 124,
    distanceLabel: '650 m',
    priceRange: '฿80–180',
    locationLabel: 'Bang Bo · Near Campus Lake',
    lat: 13.6139,
    lng: 100.8357,
    ownerName: 'Narin P.',
    hours: 'Daily · 07:30–20:00',
    phone: '02 000 0198',
    description:
      'Sunlit courtyard café serving specialty espresso, freshly baked croissants, and quiet indoor seating for study groups.',
    amenities: ['Wi-Fi', 'A/C', 'Power outlets', 'Parking'],
    coverUrl: '/images/bean-bloom-cover.png',
  },
  {
    id: 'PL-1002',
    name: 'Soi Kitchen',
    category: 'Restaurant',
    tier: 'Gold',
    status: 'Active',
    rating: 4.7,
    reviewsCount: 86,
    distanceLabel: '400 m',
    priceRange: '฿60–120',
    locationLabel: 'Soi ABAC · North Alley',
    lat: 13.6112,
    lng: 100.8396,
    ownerName: 'Suda K.',
    hours: 'Daily · 11:00–21:00',
    phone: '02 000 0244',
    description:
      'Neighborhood Thai kitchen popular for basil chicken, crispy pork, and quick weekday lunches between classes.',
    amenities: ['A/C', 'Dine-in', 'Takeaway', 'QR Payment'],
    coverUrl: '/images/reported-post-photo.png',
  },
  {
    id: 'PL-1003',
    name: 'The Park Living',
    category: 'Apartment',
    tier: 'Gold',
    status: 'Active',
    rating: 4.5,
    reviewsCount: 52,
    distanceLabel: '850 m',
    priceRange: '฿6,500–9,000/mo',
    locationLabel: 'Bang Sao Thong · East Residence',
    lat: 13.6154,
    lng: 100.8405,
    ownerName: 'Pravit M.',
    hours: 'Office · 09:00–18:00',
    phone: '02 000 0311',
    description:
      'Modern student apartment complex featuring keycard access, fitness room, and dedicated campus van shuttle.',
    amenities: ['Keycard access', 'Shuttle', 'Gym', 'Parking'],
    coverUrl: '/images/bean-bloom-cover.png',
  },
  {
    id: 'PL-1004',
    name: 'Soi ABAC Café',
    category: 'Study Space',
    tier: 'Silver',
    status: 'Active',
    rating: 4.6,
    reviewsCount: 68,
    distanceLabel: '300 m',
    priceRange: '฿65–140',
    locationLabel: 'Soi ABAC · Study Corner',
    lat: 13.6104,
    lng: 100.8363,
    ownerName: 'Pim L.',
    hours: 'Daily · 08:00–22:00',
    phone: '02 000 0275',
    description:
      'Two-story study café with long shared tables, high-speed fiber Wi-Fi, and affordable iced drinks.',
    amenities: ['Wi-Fi', 'Power outlets', 'A/C', 'Quiet zone'],
    coverUrl: '/images/bean-bloom-cover.png',
  },
  {
    id: 'PL-1005',
    name: 'Bang Bo Grill House',
    category: 'Restaurant',
    tier: 'Bronze',
    status: 'Inactive',
    rating: 4.2,
    reviewsCount: 19,
    distanceLabel: '920 m',
    priceRange: '฿90–220',
    locationLabel: 'Bang Bo · Evening Market',
    lat: 13.6094,
    lng: 100.8414,
    ownerName: 'Tawan R.',
    hours: 'Tue–Sun · 16:00–23:00',
    phone: '02 000 0489',
    description:
      'Casual evening grill serving skewers, rice bowls, and group platters near the Bang Bo night market.',
    amenities: ['Outdoor seating', 'Takeaway', 'QR Payment'],
    coverUrl: '/images/reported-post-photo.png',
    deactivationReason: 'Temporarily closed for kitchen renovation.',
  },
];

export const INITIAL_USERS: AdminUser[] = [
  {
    id: 'US-3101',
    name: 'Ploy Kittiya',
    email: 'ploy@example.com',
    role: 'User',
    status: 'Active',
    joinedAt: '12 Oct 2026',
    emailVerified: true,
    lastActive: 'today at 09:36',
    avatarUrl: '/images/ploy-avatar.png',
    publicExperiences: 12,
    savedPlaces: 28,
    previousViolations: 0,
    recentActivity: [
      { title: 'Shared an experience', subtitle: 'The Courtyard Café · 08 Nov 2026' },
      { title: 'Saved a place', subtitle: 'The Park Living · 07 Nov 2026' },
      { title: 'Updated preferences', subtitle: 'Food & apartment needs · 04 Nov 2026' },
    ],
  },
  {
    id: 'US-3102',
    name: 'Narin P.',
    email: 'narin@example.com',
    role: 'Shop owner',
    status: 'Active',
    joinedAt: '02 Sep 2026',
    emailVerified: true,
    lastActive: 'today at 09:12',
    publicExperiences: 8,
    savedPlaces: 14,
    previousViolations: 0,
    recentActivity: [
      { title: 'Reported a post', subtitle: 'Soi Kitchen · 10 Nov 2026' },
      { title: 'Updated shop hours', subtitle: 'The Courtyard Café · 06 Nov 2026' },
    ],
  },
  {
    id: 'US-3103',
    name: 'Mali S.',
    email: 'mali@example.com',
    role: 'User',
    status: 'Restricted',
    joinedAt: '19 Aug 2026',
    emailVerified: true,
    lastActive: '09 Nov 2026',
    publicExperiences: 5,
    savedPlaces: 9,
    previousViolations: 2,
    recentActivity: [
      { title: 'Account restricted', subtitle: 'Policy review · 09 Nov 2026' },
      { title: 'Reported a post', subtitle: 'Bean & Bloom · 08 Nov 2026' },
    ],
  },
  {
    id: 'US-3104',
    name: 'Kanya W.',
    email: 'kanya@example.com',
    role: 'Shop owner',
    status: 'Active',
    joinedAt: '28 Oct 2026',
    emailVerified: true,
    lastActive: 'yesterday at 18:10',
    publicExperiences: 3,
    savedPlaces: 11,
    previousViolations: 0,
    recentActivity: [
      { title: 'Submitted shop application', subtitle: 'Bean & Bloom · 09 Nov 2026' },
    ],
  },
  {
    id: 'US-3105',
    name: 'Ben T.',
    email: 'ben@example.com',
    role: 'User',
    status: 'Active',
    joinedAt: '15 Oct 2026',
    emailVerified: true,
    lastActive: 'today at 08:40',
    publicExperiences: 16,
    savedPlaces: 22,
    previousViolations: 1,
    recentActivity: [
      { title: 'Shared an experience', subtitle: 'Soi Kitchen · 09 Nov 2026' },
    ],
  },
  {
    id: 'US-3106',
    name: 'Rin S.',
    email: 'rin@example.com',
    role: 'User',
    status: 'Active',
    joinedAt: '21 Oct 2026',
    emailVerified: true,
    lastActive: 'yesterday at 20:05',
    publicExperiences: 9,
    savedPlaces: 19,
    previousViolations: 0,
    recentActivity: [
      { title: 'Saved a place', subtitle: 'Little Oak Café · 08 Nov 2026' },
    ],
  },
  {
    id: 'US-3107',
    name: 'Arun V.',
    email: 'arun@example.com',
    role: 'User',
    status: 'Active',
    joinedAt: '05 Nov 2026',
    emailVerified: true,
    lastActive: 'today at 07:50',
    publicExperiences: 4,
    savedPlaces: 7,
    previousViolations: 0,
    recentActivity: [
      { title: 'Shared an experience', subtitle: 'Courtyard · 09 Nov 2026' },
    ],
  },
  {
    id: 'US-3108',
    name: 'Nicha T.',
    email: 'nicha@example.com',
    role: 'Shop owner',
    status: 'Active',
    joinedAt: '30 Oct 2026',
    emailVerified: true,
    lastActive: 'today at 10:02',
    publicExperiences: 6,
    savedPlaces: 16,
    previousViolations: 0,
    recentActivity: [
      { title: 'Submitted shop application', subtitle: 'Little Oak Café · 10 Nov 2026' },
    ],
  },
];

export const INITIAL_SETTINGS: WorkspaceSettings = {
  workspaceName: 'U-ABAC',
  defaultCampus: 'ABAC Suvarnabhumi',
  timeZone: 'Asia/Bangkok · UTC+7',
  defaultLanguage: 'English',
  reviewShopsBeforePublishing: true,
  notifyUsersOfModerationDecisions: true,
  hideReportedContentAutomatically: false,
  requireTwoFactorForAdmins: true,
  sendNewSessionSecurityAlerts: true,
  notifyNewReportedPosts: true,
  notifyNewShopApplications: true,
  weeklyCommunityDigest: false,
};

export const INITIAL_ACTIVITY_LOG: ActivityLogEntry[] = [
  {
    id: 'ACT-001',
    title: 'Approved a shop page',
    subtitle: 'The Courtyard Café · AP-2098',
    admin: 'Admin',
    timestampLabel: '09 Nov · 09:15',
    timestamp: 1794190500000,
    type: 'shop',
  },
  {
    id: 'ACT-002',
    title: 'Reviewed a reported post',
    subtitle: 'No violation found · RP-1042',
    admin: 'Admin',
    timestampLabel: '09 Nov · 10:24',
    timestamp: 1794194640000,
    type: 'moderation',
  },
  {
    id: 'ACT-003',
    title: 'Restricted an account',
    subtitle: 'Mali S. · US-3097 · Policy review',
    admin: 'Admin',
    timestampLabel: '09 Nov · 11:40',
    timestamp: 1794199200000,
    type: 'user',
  },
  {
    id: 'ACT-004',
    title: 'Updated workspace settings',
    subtitle: 'Notification preferences changed',
    admin: 'Admin',
    timestampLabel: '09 Nov · 14:52',
    timestamp: 1794210720000,
    type: 'settings',
  },
];


export type ScrapeSource = 'google_maps' | 'facebook' | 'instagram' | 'tiktok';
export type ScrapedShopStatus = 'Pending review' | 'Approved' | 'Merged' | 'Rejected';
export type CronScheduleMode =
  | 'hourly'
  | 'every_6h'
  | 'every_12h'
  | 'daily'
  | 'weekly'
  | 'custom';

export interface DuplicateMatch {
  targetShopId: string;
  targetShopName: string;
  confidence: number;
  reasons: string[];
}

export interface ScrapedShopCandidate {
  id: string;
  source: ScrapeSource;
  sourceUrl: string;
  sourceHandle?: string;
  scrapedAt: string;
  scrapedTimestamp: number;
  confidenceScore: number;
  status: ScrapedShopStatus;
  name: string;
  category: ShopCategory;
  suggestedTier: RankTier;
  ownerName: string;
  locationLabel: string;
  lat: number;
  lng: number;
  hours: string;
  phone: string;
  priceRange: string;
  distanceLabel: string;
  description: string;
  amenities: string[];
  coverUrl: string;
  rawSnippet: string;
  duplicateMatch?: DuplicateMatch;
}

export interface ScraperJobConfig {
  source: ScrapeSource;
  label: string;
  enabled: boolean;
  scheduleMode: CronScheduleMode;
  cronExpression: string;
  runTime: string; // HH:mm for daily/weekly
  dayOfWeek: string; // '1' (Mon) .. '0' (Sun) for weekly
  radiusKm?: number;
  keywords?: string;
  lastRunAt: string;
  nextRunAt: string;
  lastFoundCount: number;
  lastDuplicateCount: number;
}

export const INITIAL_SCRAPER_JOBS: ScraperJobConfig[] = [
  {
    source: 'google_maps',
    label: 'Google Maps',
    enabled: true,
    scheduleMode: 'daily',
    cronExpression: '0 2 * * *',
    runTime: '02:00',
    dayOfWeek: '1',
    radiusKm: 3,
    lastRunAt: 'Today · 02:00 ICT',
    nextRunAt: 'Tomorrow · 02:00 ICT',
    lastFoundCount: 14,
    lastDuplicateCount: 9,
  },
  {
    source: 'facebook',
    label: 'Facebook',
    enabled: true,
    scheduleMode: 'every_6h',
    cronExpression: '0 */6 * * *',
    runTime: '06:00',
    dayOfWeek: '1',
    keywords: '#ABAC, #BangBo, #SoiABAC, ABAC Suvarnabhumi',
    lastRunAt: 'Today · 12:00 ICT',
    nextRunAt: 'Today · 18:00 ICT',
    lastFoundCount: 6,
    lastDuplicateCount: 2,
  },
  {
    source: 'instagram',
    label: 'Instagram',
    enabled: true,
    scheduleMode: 'every_6h',
    cronExpression: '15 */6 * * *',
    runTime: '06:15',
    dayOfWeek: '1',
    keywords: '#abaccafe, #abacfood, #bangbo, #abacsuvarnabhumi',
    lastRunAt: 'Today · 12:15 ICT',
    nextRunAt: 'Today · 18:15 ICT',
    lastFoundCount: 9,
    lastDuplicateCount: 4,
  },
  {
    source: 'tiktok',
    label: 'TikTok',
    enabled: true,
    scheduleMode: 'every_12h',
    cronExpression: '30 */12 * * *',
    runTime: '08:30',
    dayOfWeek: '1',
    keywords: '#รีวิวเอแบค, #ของกินเอแบค, #abac, #bangbo',
    lastRunAt: 'Today · 08:30 ICT',
    nextRunAt: 'Today · 20:30 ICT',
    lastFoundCount: 7,
    lastDuplicateCount: 3,
  },
];

export const INITIAL_SCRAPED_SHOPS: ScrapedShopCandidate[] = [
  {
    id: 'SC-401',
    source: 'instagram',
    sourceUrl: 'https://instagram.com/courtyardcafe.abac',
    sourceHandle: '@courtyardcafe.abac',
    scrapedAt: '10 Dec · 12:16',
    scrapedTimestamp: 1796879760000,
    confidenceScore: 94,
    status: 'Pending review',
    name: 'The Courtyard Cafe ABAC ☕️✨',
    category: 'Cafe',
    suggestedTier: 'Platinum',
    ownerName: 'Narin P.',
    locationLabel: 'Bang Bo · Campus Lakefront Road',
    lat: 13.6141,
    lng: 100.8359,
    hours: 'Daily · 07:00–21:00 (Extended exam hours)',
    phone: '02 000 0198',
    priceRange: '฿85–190',
    distanceLabel: '640 m',
    description:
      'Specialty espresso, seasonal matcha lattes, and freshly baked croissants. Now open until 21:00 during finals week!',
    amenities: ['Wi-Fi', 'A/C', 'Power outlets', 'Parking', 'Oat milk'],
    coverUrl: '/images/bean-bloom-cover.png',
    rawSnippet:
      'Bio: "The Courtyard Cafe ABAC ☕️✨ Open daily 7AM-9PM for finals! Near Assumption Univ Lakefront. Tel: 02-000-0198 #abaccafe"',
    duplicateMatch: {
      targetShopId: 'PL-1001',
      targetShopName: 'The Courtyard Café',
      confidence: 95,
      reasons: ['Name 94% similar', '28 m apart', 'Matching phone number'],
    },
  },
  {
    id: 'SC-402',
    source: 'google_maps',
    sourceUrl: 'https://maps.google.com/?q=13.6129,100.8341',
    sourceHandle: 'Google Places · ChIJ_ABAC_9921',
    scrapedAt: '10 Dec · 02:04',
    scrapedTimestamp: 1796843040000,
    confidenceScore: 96,
    status: 'Pending review',
    name: 'Khao Soi House Bang Bo',
    category: 'Restaurant',
    suggestedTier: 'Gold',
    ownerName: 'Unclaimed (Google Maps)',
    locationLabel: 'Soi ABAC · Gate 2 Strip',
    lat: 13.6129,
    lng: 100.8341,
    hours: 'Tue–Sun · 10:00–20:00',
    phone: '02 000 0612',
    priceRange: '฿70–140',
    distanceLabel: '420 m',
    description:
      'Northern Thai khao soi, nam ngiao noodles, and herbal iced tea located 5 minutes from ABAC Gate 2.',
    amenities: ['A/C', 'Dine-in', 'Takeaway', 'QR Payment'],
    coverUrl: '/images/reported-post-photo.png',
    rawSnippet:
      'Google Places listing: 4.8★ (64 reviews) · Thai restaurant · Bang Sao Thong, Samut Prakan · Open Tue-Sun 10:00-20:00',
  },
  {
    id: 'SC-403',
    source: 'tiktok',
    sourceUrl: 'https://tiktok.com/@abacfoodie/video/7441029384',
    sourceHandle: '@abacfoodie',
    scrapedAt: '10 Dec · 08:34',
    scrapedTimestamp: 1796866440000,
    confidenceScore: 86,
    status: 'Pending review',
    name: 'Soi Kitchen Bang Bo (กะเพราเด็ดเอแบค)',
    category: 'Restaurant',
    suggestedTier: 'Gold',
    ownerName: 'Suda K.',
    locationLabel: 'Soi ABAC · North Alley',
    lat: 13.6113,
    lng: 100.8398,
    hours: 'Daily · 10:30–21:30',
    phone: '02 000 0244',
    priceRange: '฿65–130',
    distanceLabel: '400 m',
    description:
      'Viral crispy pork & basil chicken rice bowls right off Soi ABAC. Free Thai tea refill on weekdays!',
    amenities: ['A/C', 'Dine-in', 'Takeaway', 'QR Payment', 'Student promo'],
    coverUrl: '/images/reported-post-photo.png',
    rawSnippet:
      'TikTok caption: "Hidden gem near ABAC!! Soi Kitchen Bang Bo opens 10:30AM-9:30PM now 🔥 #ของกินเอแบค #รีวิวเอแบค"',
    duplicateMatch: {
      targetShopId: 'PL-1002',
      targetShopName: 'Soi Kitchen',
      confidence: 89,
      reasons: ['Name 84% similar', '24 m apart', 'Matching phone number'],
    },
  },
  {
    id: 'SC-404',
    source: 'facebook',
    sourceUrl: 'https://facebook.com/parklivingabac',
    sourceHandle: 'fb.com/parklivingabac',
    scrapedAt: '10 Dec · 12:03',
    scrapedTimestamp: 1796878980000,
    confidenceScore: 91,
    status: 'Pending review',
    name: 'Park Living Condo ABAC',
    category: 'Apartment',
    suggestedTier: 'Gold',
    ownerName: 'Pravit M.',
    locationLabel: 'Bang Sao Thong · East Residence',
    lat: 13.6155,
    lng: 100.8407,
    hours: 'Office · 08:30–19:00',
    phone: '02 000 0311',
    priceRange: '฿6,800–9,500/mo',
    distanceLabel: '850 m',
    description:
      'Furnished student condos with shuttle van every 20 mins to ABAC Suvarnabhumi, high-speed fiber, and 24/7 security.',
    amenities: ['Keycard access', 'Shuttle', 'Gym', 'Parking', 'Laundry'],
    coverUrl: '/images/bean-bloom-cover.png',
    rawSnippet:
      'Facebook Page About: "Park Living Condo ABAC — New semester rooms open! 6,800-9,500 THB/mo. Office 8:30-19:00. Call 02-000-0311"',
    duplicateMatch: {
      targetShopId: 'PL-1003',
      targetShopName: 'The Park Living',
      confidence: 92,
      reasons: ['Name 88% similar', '25 m apart', 'Matching phone number'],
    },
  },
  {
    id: 'SC-405',
    source: 'instagram',
    sourceUrl: 'https://instagram.com/matchaclub.bangbo',
    sourceHandle: '@matchaclub.bangbo',
    scrapedAt: '10 Dec · 12:18',
    scrapedTimestamp: 1796879880000,
    confidenceScore: 88,
    status: 'Pending review',
    name: 'Uji Matcha Club Bang Bo',
    category: 'Cafe',
    suggestedTier: 'Silver',
    ownerName: 'Mint P.',
    locationLabel: 'Bang Bo · Lakefront Walk',
    lat: 13.6143,
    lng: 100.8412,
    hours: 'Wed–Mon · 09:00–18:30',
    phone: '02 000 0745',
    priceRange: '฿95–180',
    distanceLabel: '720 m',
    description:
      'Ceremonial Uji matcha bar, hojicha lattes, and Japanese cheesecake with calm minimalist study seating.',
    amenities: ['Wi-Fi', 'A/C', 'Takeaway', 'Oat milk'],
    coverUrl: '/images/bean-bloom-cover.png',
    rawSnippet:
      'IG Bio: "Uji Matcha Club 🍵 Ceremonial matcha near ABAC Suvarnabhumi · Wed-Mon 9:00-18:30 · DM for pre-order #abaccafe"',
  },
  {
    id: 'SC-406',
    source: 'google_maps',
    sourceUrl: 'https://maps.google.com/?q=13.6108,100.8348',
    sourceHandle: 'Google Places · ChIJ_ABAC_4410',
    scrapedAt: '10 Dec · 02:09',
    scrapedTimestamp: 1796843340000,
    confidenceScore: 93,
    status: 'Pending review',
    name: 'QuickWash 24H Laundromat ABAC',
    category: 'Service',
    suggestedTier: 'Bronze',
    ownerName: 'Unclaimed (Google Maps)',
    locationLabel: 'Soi ABAC · West Dorm Row',
    lat: 13.6108,
    lng: 100.8348,
    hours: 'Open 24 hours',
    phone: '02 000 0891',
    priceRange: '฿40–80',
    distanceLabel: '380 m',
    description:
      'Self-service coin & QR-pay washer/dryer lounge with free Wi-Fi and folding tables near student dorms.',
    amenities: ['Open 24h', 'QR Payment', 'Wi-Fi', 'Parking'],
    coverUrl: '/images/bean-bloom-cover.png',
    rawSnippet:
      'Google Places listing: 4.5★ (31 reviews) · Laundromat · Open 24 hours · Soi ABAC West Dorm Row',
  },
  {
    id: 'SC-407',
    source: 'tiktok',
    sourceUrl: 'https://tiktok.com/@nightowlabac/video/7441882910',
    sourceHandle: '@nightowlabac',
    scrapedAt: '10 Dec · 08:39',
    scrapedTimestamp: 1796866740000,
    confidenceScore: 81,
    status: 'Pending review',
    name: '24/7 Study Loft Bang Bo',
    category: 'Study Space',
    suggestedTier: 'Silver',
    ownerName: 'Korn V.',
    locationLabel: 'Bang Bo · Plaza Level 2',
    lat: 13.6119,
    lng: 100.8335,
    hours: 'Open 24 hours',
    phone: '02 000 0912',
    priceRange: '฿60/hr · ฿180/day',
    distanceLabel: '490 m',
    description:
      'Quiet 24-hour study loft with private meeting pods, high-speed Wi-Fi, free drip coffee, and whiteboard rooms.',
    amenities: ['Open 24h', 'Wi-Fi', 'Power outlets', 'Meeting rooms', 'A/C'],
    coverUrl: '/images/bean-bloom-cover.png',
    rawSnippet:
      'TikTok caption: "Finals week lifesaver!! 24/7 Study Loft near ABAC only 180 baht all day with free coffee 💻 #abac #studywithme"',
  },
  {
    id: 'SC-408',
    source: 'facebook',
    sourceUrl: 'https://facebook.com/abacnightshabu',
    sourceHandle: 'fb.com/abacnightshabu',
    scrapedAt: '10 Dec · 12:07',
    scrapedTimestamp: 1796879220000,
    confidenceScore: 79,
    status: 'Pending review',
    name: 'Soi ABAC Late-Night Shabu',
    category: 'Restaurant',
    suggestedTier: 'Bronze',
    ownerName: 'Prae S.',
    locationLabel: 'Bang Bo · Main Gate Plaza',
    lat: 13.6089,
    lng: 100.8371,
    hours: 'Daily · 16:00–00:00',
    phone: '02 000 0773',
    priceRange: '฿219–299',
    distanceLabel: '560 m',
    description:
      'All-you-can-eat shabu and mala hotpot popular with student groups after evening classes.',
    amenities: ['A/C', 'Group tables', 'Parking', 'QR Payment'],
    coverUrl: '/images/reported-post-photo.png',
    rawSnippet:
      'Facebook Page: "Soi ABAC Late-Night Shabu 🍲 Buffet 219 THB net! Open 4PM-Midnight daily near Main Gate #ABAC #BangBo"',
  },
];
