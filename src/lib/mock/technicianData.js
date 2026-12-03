/**
 * TEMPORARY MOCK DATA — technician dashboard UI development only.
 *
 * The FixMate client does not ship service or booking API routes yet. These
 * records are seeded into the dashboard provider and persisted to localStorage
 * so the interface can be explored without a backend. Replace this module and
 * the provider actions with real API calls once those endpoints exist.
 */

export const SERVICE_CATEGORIES = [
  "Mobile Repair",
  "Computer & Laptop",
  "AC & Cooling",
  "Electrical",
  "Appliance Repair",
  "Home Cleaning",
  "Plumbing",
  "Security & Smart Home",
  "Furniture Assembly",
  "Painting",
];

export const SERVICE_LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
];

const IMAGE = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

export const INITIAL_SERVICES = [
  {
    id: "svc-01",
    title: "Smartphone Screen Replacement",
    category: "Mobile Repair",
    description:
      "Same-day screen replacement for iPhone and Android devices. I use OEM-grade displays, test touch response and colour accuracy, and include a 30-day workmanship warranty. Walk-ins are welcome and home visits are available across central Dhaka.",
    price: 79,
    image: IMAGE("photo-1580910051074-3eb694886505"),
    location: "Dhanmondi, Dhaka",
    experience: "6 years",
    status: "approved",
    submittedAt: "2026-10-12T09:20:00.000Z",
    reviewedAt: "2026-10-13T11:05:00.000Z",
    rejectionReason: "",
    views: 342,
    bookingCount: 18,
  },
  {
    id: "svc-02",
    title: "Laptop Motherboard Diagnostics",
    category: "Computer & Laptop",
    description:
      "Deep diagnostics for laptops that will not power on, overheat, or randomly shut down. Includes board-level inspection, thermal paste replacement, and a written repair estimate before any work begins.",
    price: 120,
    image: IMAGE("photo-1517336714731-489689fd1ca8"),
    location: "Banani, Dhaka",
    experience: "8 years",
    status: "approved",
    submittedAt: "2026-10-28T15:40:00.000Z",
    reviewedAt: "2026-10-29T10:15:00.000Z",
    rejectionReason: "",
    views: 210,
    bookingCount: 11,
  },
  {
    id: "svc-03",
    title: "Split AC Installation & Service",
    category: "AC & Cooling",
    description:
      "Professional installation, gas refilling, coil cleaning, and seasonal maintenance for split air conditioners. I carry a full toolkit, protect your floors, and dispose of packaging responsibly.",
    price: 95,
    image: IMAGE("photo-1581094794329-c8112a89af12"),
    location: "Agrabad, Chattogram",
    experience: "5 years",
    status: "approved",
    submittedAt: "2026-09-20T08:10:00.000Z",
    reviewedAt: "2026-09-21T13:30:00.000Z",
    rejectionReason: "",
    views: 401,
    bookingCount: 24,
  },
  {
    id: "svc-04",
    title: "Emergency Electrical Repair",
    category: "Electrical",
    description:
      "Fast help for tripped breakers, faulty outlets, flickering lights, and short circuits. Emergency call-outs are available until 10 PM, and every repair is tested before I leave your home.",
    price: 65,
    image: IMAGE("photo-1621905251189-08b45d6a269e"),
    location: "Zindabazar, Sylhet",
    experience: "7 years",
    status: "approved",
    submittedAt: "2026-11-02T11:00:00.000Z",
    reviewedAt: "2026-11-02T17:45:00.000Z",
    rejectionReason: "",
    views: 188,
    bookingCount: 9,
  },
  {
    id: "svc-05",
    title: "Washing Machine Repair",
    category: "Appliance Repair",
    description:
      "Repair for front-load and top-load washing machines, including drainage faults, drum noise, control-board issues, and leaking seals. Parts are sourced from authorised suppliers where possible.",
    price: 70,
    image: IMAGE("photo-1626806787461-102c1bfaaea1"),
    location: "Mirpur, Dhaka",
    experience: "4 years",
    status: "pending",
    submittedAt: "2026-11-28T16:25:00.000Z",
    reviewedAt: "",
    rejectionReason: "",
    views: 0,
    bookingCount: 0,
  },
  {
    id: "svc-06",
    title: "Kitchen Deep Cleaning",
    category: "Home Cleaning",
    description:
      "A full kitchen refresh covering degreasing of cabinets and hoods, appliance exteriors, tile scrubbing, and sanitising of high-touch surfaces. Eco-friendly products are used by default.",
    price: 110,
    image: IMAGE("photo-1581578731548-c64695cc6952"),
    location: "Gulshan, Dhaka",
    experience: "3 years",
    status: "pending",
    submittedAt: "2026-12-01T10:05:00.000Z",
    reviewedAt: "",
    rejectionReason: "",
    views: 0,
    bookingCount: 0,
  },
  {
    id: "svc-07",
    title: "Water Heater Installation",
    category: "Plumbing",
    description:
      "Supply and installation of electric and gas water heaters, including pipe fitting, leak testing, and a safety walkthrough. Existing units can also be serviced or relocated.",
    price: 85,
    image: IMAGE("photo-1584622650111-993a426fbf0a"),
    location: "Boalia, Rajshahi",
    experience: "5 years",
    status: "rejected",
    submittedAt: "2026-11-15T12:30:00.000Z",
    reviewedAt: "2026-11-17T09:40:00.000Z",
    rejectionReason:
      "The service photo is unclear and does not show the completed installation. Please upload a brighter photo of the finished job and add your gas-safety certification details before resubmitting.",
    views: 0,
    bookingCount: 0,
  },
  {
    id: "svc-08",
    title: "CCTV Camera Setup",
    category: "Security & Smart Home",
    description:
      "Design and installation of home CCTV systems with 2–8 cameras, mobile viewing setup, cable management, and a handover session so you can review footage confidently.",
    price: 150,
    image: IMAGE("photo-1558002038-1055907df827"),
    location: "Uttara, Dhaka",
    experience: "6 years",
    status: "approved",
    submittedAt: "2026-10-05T14:15:00.000Z",
    reviewedAt: "2026-10-07T10:20:00.000Z",
    rejectionReason: "",
    views: 154,
    bookingCount: 6,
  },
  {
    id: "svc-09",
    title: "Furniture Assembly & Wall Mounting",
    category: "Furniture Assembly",
    description:
      "Flat-pack furniture assembly, TV wall mounting, shelf installation, and secure anchor fitting. I bring the drill, fixings, and a spirit level, and clean up all packaging afterwards.",
    price: 55,
    image: IMAGE("photo-1616486338812-3dadae4b4ace"),
    location: "Bashundhara, Dhaka",
    experience: "4 years",
    status: "approved",
    submittedAt: "2026-10-18T09:00:00.000Z",
    reviewedAt: "2026-10-19T15:10:00.000Z",
    rejectionReason: "",
    views: 97,
    bookingCount: 4,
  },
];

const customer = (name, email, phone, address) => ({
  name,
  email,
  phone,
  address,
});

/**
 * Booking statuses are intentionally mixed so every dashboard screen has
 * realistic data: pending requests, active jobs, completed history, and one
 * rejected request.
 */
export const INITIAL_BOOKINGS = [
  // ── Completed bookings (earnings history) ────────────────────────────────
  {
    id: "bk-01",
    customer: customer(
      "Farhan Ahmed",
      "farhan.ahmed@example.com",
      "+880 1711-100201",
      "House 14, Road 7, Dhanmondi, Dhaka"
    ),
    serviceId: "svc-09",
    serviceTitle: "Furniture Assembly & Wall Mounting",
    date: "2026-12-03",
    time: "10:00",
    amount: 55,
    status: "completed",
    createdAt: "2026-11-30T09:12:00.000Z",
    completedAt: "2026-12-03T11:20:00.000Z",
    notes: "Two bookshelves and a TV bracket in the living room.",
  },
  {
    id: "bk-02",
    customer: customer(
      "Nabila Rahman",
      "nabila.rahman@example.com",
      "+880 1712-100202",
      "Apartment 4B, Gulshan 1, Dhaka"
    ),
    serviceId: "svc-02",
    serviceTitle: "Laptop Motherboard Diagnostics",
    date: "2026-12-02",
    time: "15:00",
    amount: 120,
    status: "completed",
    createdAt: "2026-11-28T13:40:00.000Z",
    completedAt: "2026-12-02T17:05:00.000Z",
    notes: "Laptop shuts down after a few minutes of use.",
  },
  {
    id: "bk-03",
    customer: customer(
      "Shafiq Chowdhury",
      "shafiq.chowdhury@example.com",
      "+880 1713-100203",
      "House 9, Road 12, Banani, Dhaka"
    ),
    serviceId: "svc-03",
    serviceTitle: "Split AC Installation & Service",
    date: "2026-12-01",
    time: "11:30",
    amount: 95,
    status: "completed",
    createdAt: "2026-11-26T08:20:00.000Z",
    completedAt: "2026-12-01T13:40:00.000Z",
    notes: "Seasonal service for two split units.",
  },
  {
    id: "bk-04",
    customer: customer(
      "Maria Sultana",
      "maria.sultana@example.com",
      "+880 1714-100204",
      "House 22, Road 5, Uttara, Dhaka"
    ),
    serviceId: "svc-01",
    serviceTitle: "Smartphone Screen Replacement",
    date: "2026-11-27",
    time: "14:00",
    amount: 79,
    status: "completed",
    createdAt: "2026-11-24T19:10:00.000Z",
    completedAt: "2026-11-27T15:15:00.000Z",
    notes: "iPhone 13 screen replacement.",
  },
  {
    id: "bk-05",
    customer: customer(
      "Imran Hossain",
      "imran.hossain@example.com",
      "+880 1715-100205",
      "House 31, Road 11, Banani, Dhaka"
    ),
    serviceId: "svc-08",
    serviceTitle: "CCTV Camera Setup",
    date: "2026-11-22",
    time: "09:30",
    amount: 150,
    status: "completed",
    createdAt: "2026-11-18T10:00:00.000Z",
    completedAt: "2026-11-22T14:30:00.000Z",
    notes: "Four-camera setup with mobile viewing.",
  },
  {
    id: "bk-06",
    customer: customer(
      "Ruma Akter",
      "ruma.akter@example.com",
      "+880 1716-100206",
      "House 8, Road 3, Mohammadpur, Dhaka"
    ),
    serviceId: "svc-04",
    serviceTitle: "Emergency Electrical Repair",
    date: "2026-11-18",
    time: "18:00",
    amount: 65,
    status: "completed",
    createdAt: "2026-11-18T16:45:00.000Z",
    completedAt: "2026-11-18T19:20:00.000Z",
    notes: "Kitchen outlet sparked when the toaster was plugged in.",
  },
  {
    id: "bk-07",
    customer: customer(
      "Arif Mahmud",
      "arif.mahmud@example.com",
      "+880 1717-100207",
      "Apartment 7A, Gulshan 2, Dhaka"
    ),
    serviceId: "svc-02",
    serviceTitle: "Laptop Motherboard Diagnostics",
    date: "2026-11-09",
    time: "12:00",
    amount: 120,
    status: "completed",
    createdAt: "2026-11-05T09:30:00.000Z",
    completedAt: "2026-11-09T15:10:00.000Z",
    notes: "Liquid damage inspection.",
  },
  {
    id: "bk-08",
    customer: customer(
      "Tanjila Karim",
      "tanjila.karim@example.com",
      "+880 1718-100208",
      "House 5, Road 9, Dhanmondi, Dhaka"
    ),
    serviceId: "svc-03",
    serviceTitle: "Split AC Installation & Service",
    date: "2026-10-30",
    time: "10:30",
    amount: 95,
    status: "completed",
    createdAt: "2026-10-26T11:15:00.000Z",
    completedAt: "2026-10-30T12:50:00.000Z",
    notes: "New 1.5-ton split unit installed in the bedroom.",
  },
  {
    id: "bk-09",
    customer: customer(
      "Sajid Noor",
      "sajid.noor@example.com",
      "+880 1719-100209",
      "House 17, Road 1, Mohammadpur, Dhaka"
    ),
    serviceId: "svc-01",
    serviceTitle: "Smartphone Screen Replacement",
    date: "2026-10-21",
    time: "16:30",
    amount: 79,
    status: "completed",
    createdAt: "2026-10-19T14:00:00.000Z",
    completedAt: "2026-10-21T17:40:00.000Z",
    notes: "Samsung Galaxy S22 display replacement.",
  },
  {
    id: "bk-10",
    customer: customer(
      "Lubna Haque",
      "lubna.haque@example.com",
      "+880 1720-100210",
      "House 12, Road 8, Uttara, Dhaka"
    ),
    serviceId: "svc-09",
    serviceTitle: "Furniture Assembly & Wall Mounting",
    date: "2026-10-14",
    time: "13:00",
    amount: 55,
    status: "completed",
    createdAt: "2026-10-11T09:45:00.000Z",
    completedAt: "2026-10-14T15:00:00.000Z",
    notes: "Dining table and four chairs assembly.",
  },
  {
    id: "bk-11",
    customer: customer(
      "Rakib Hasan",
      "rakib.hasan@example.com",
      "+880 1721-100211",
      "Apartment 2C, Bashundhara, Dhaka"
    ),
    serviceId: "svc-02",
    serviceTitle: "Laptop Motherboard Diagnostics",
    date: "2026-10-03",
    time: "11:00",
    amount: 120,
    status: "completed",
    createdAt: "2026-09-29T08:30:00.000Z",
    completedAt: "2026-10-03T13:20:00.000Z",
    notes: "No power after a power surge.",
  },
  {
    id: "bk-12",
    customer: customer(
      "Sharmin Jahan",
      "sharmin.jahan@example.com",
      "+880 1722-100212",
      "House 19, Road 14, Banani, Dhaka"
    ),
    serviceId: "svc-03",
    serviceTitle: "Split AC Installation & Service",
    date: "2026-09-26",
    time: "09:00",
    amount: 95,
    status: "completed",
    createdAt: "2026-09-22T10:20:00.000Z",
    completedAt: "2026-09-26T11:10:00.000Z",
    notes: "Gas refill and coil cleaning.",
  },
  {
    id: "bk-13",
    customer: customer(
      "Nazmul Islam",
      "nazmul.islam@example.com",
      "+880 1723-100213",
      "House 7, Road 6, Gulshan 1, Dhaka"
    ),
    serviceId: "svc-08",
    serviceTitle: "CCTV Camera Setup",
    date: "2026-09-19",
    time: "14:00",
    amount: 150,
    status: "completed",
    createdAt: "2026-09-14T16:30:00.000Z",
    completedAt: "2026-09-19T17:50:00.000Z",
    notes: "Six cameras across the ground floor and entrance.",
  },
  {
    id: "bk-14",
    customer: customer(
      "Ayesha Siddika",
      "ayesha.siddika@example.com",
      "+880 1724-100214",
      "House 3, Road 2, Mohammadpur, Dhaka"
    ),
    serviceId: "svc-04",
    serviceTitle: "Emergency Electrical Repair",
    date: "2026-09-11",
    time: "17:00",
    amount: 65,
    status: "completed",
    createdAt: "2026-09-11T15:20:00.000Z",
    completedAt: "2026-09-11T18:05:00.000Z",
    notes: "Breaker replacement in the utility room.",
  },

  // ── Incoming booking requests ────────────────────────────────────────────
  {
    id: "bk-15",
    customer: customer(
      "Nusrat Jahan",
      "nusrat.jahan@example.com",
      "+880 1811-200301",
      "House 21, Road 4, Gulshan 2, Dhaka"
    ),
    serviceId: "svc-03",
    serviceTitle: "Split AC Installation & Service",
    date: "2026-12-05",
    time: "10:00",
    amount: 95,
    status: "pending",
    createdAt: "2026-12-02T18:20:00.000Z",
    notes: "The AC is cooling poorly and makes a rattling sound.",
  },
  {
    id: "bk-16",
    customer: customer(
      "Tanvir Ahmed",
      "tanvir.ahmed@example.com",
      "+880 1812-200302",
      "Apartment 5A, Road 12, Dhanmondi, Dhaka"
    ),
    serviceId: "svc-01",
    serviceTitle: "Smartphone Screen Replacement",
    date: "2026-12-06",
    time: "15:30",
    amount: 79,
    status: "pending",
    createdAt: "2026-12-02T09:10:00.000Z",
    notes: "Cracked screen and the front camera stopped working.",
  },
  {
    id: "bk-17",
    customer: customer(
      "Farhana Akter",
      "farhana.akter@example.com",
      "+880 1813-200303",
      "House 44, Sector 10, Uttara, Dhaka"
    ),
    serviceId: "svc-08",
    serviceTitle: "CCTV Camera Setup",
    date: "2026-12-07",
    time: "11:00",
    amount: 150,
    status: "pending",
    createdAt: "2026-12-01T20:45:00.000Z",
    notes: "Three cameras for a small boutique, with mobile access.",
  },
  {
    id: "bk-18",
    customer: customer(
      "Mehedi Hasan",
      "mehedi.hasan@example.com",
      "+880 1814-200304",
      "House 10, Road 3, Mirpur, Dhaka"
    ),
    serviceId: "svc-04",
    serviceTitle: "Emergency Electrical Repair",
    date: "2026-12-08",
    time: "09:00",
    amount: 65,
    status: "pending",
    createdAt: "2026-11-30T14:10:00.000Z",
    notes: "Two bedrooms have no power after a storm.",
  },

  // ── Active bookings ──────────────────────────────────────────────────────
  {
    id: "bk-19",
    customer: customer(
      "Sadia Islam",
      "sadia.islam@example.com",
      "+880 1911-300401",
      "Apartment 9C, Road 11, Banani, Dhaka"
    ),
    serviceId: "svc-02",
    serviceTitle: "Laptop Motherboard Diagnostics",
    date: "2026-12-04",
    time: "13:00",
    amount: 120,
    status: "accepted",
    createdAt: "2026-11-29T10:30:00.000Z",
    acceptedAt: "2026-12-01T08:15:00.000Z",
    notes: "Dell XPS 13 — fan runs loudly and the laptop overheats.",
  },
  {
    id: "bk-20",
    customer: customer(
      "Rahim Uddin",
      "rahim.uddin@example.com",
      "+880 1912-300402",
      "House 28, Block C, Bashundhara, Dhaka"
    ),
    serviceId: "svc-03",
    serviceTitle: "Split AC Installation & Service",
    date: "2026-12-05",
    time: "16:00",
    amount: 95,
    status: "accepted",
    createdAt: "2026-11-27T12:00:00.000Z",
    acceptedAt: "2026-11-28T09:40:00.000Z",
    notes: "Installation of a new 2-ton unit in the living room.",
  },
  {
    id: "bk-21",
    customer: customer(
      "Kamal Hossain",
      "kamal.hossain@example.com",
      "+880 1913-300403",
      "House 6, Road 1, Mohammadpur, Dhaka"
    ),
    serviceId: "svc-01",
    serviceTitle: "Smartphone Screen Replacement",
    date: "2026-12-03",
    time: "12:00",
    amount: 79,
    status: "in_progress",
    createdAt: "2026-11-26T17:20:00.000Z",
    acceptedAt: "2026-11-27T08:00:00.000Z",
    notes: "Google Pixel 8 screen and battery replacement.",
  },

  // ── Rejected request ─────────────────────────────────────────────────────
  {
    id: "bk-22",
    customer: customer(
      "Jannatul Ferdous",
      "jannatul.ferdous@example.com",
      "+880 1914-300404",
      "House 18, Road 7, Uttara, Dhaka"
    ),
    serviceId: "svc-04",
    serviceTitle: "Emergency Electrical Repair",
    date: "2026-12-02",
    time: "08:00",
    amount: 65,
    status: "rejected",
    createdAt: "2026-11-25T19:30:00.000Z",
    rejectedAt: "2026-11-26T07:10:00.000Z",
    notes: "Requested an early-morning slot outside the listed hours.",
  },
];

export const INITIAL_ACTIVITIES = [
  {
    id: "act-01",
    kind: "booking_request",
    title: "New booking request from Nusrat Jahan",
    description: "Split AC Installation & Service · 5 Dec, 10:00 AM",
    at: "2026-12-02T18:20:00.000Z",
  },
  {
    id: "act-02",
    kind: "service_approved",
    title: "Emergency Electrical Repair was approved",
    description: "The service is now visible to customers.",
    at: "2026-12-02T11:05:00.000Z",
  },
  {
    id: "act-03",
    kind: "booking_completed",
    title: "Booking completed for Farhan Ahmed",
    description: "Furniture Assembly & Wall Mounting · $55 earned",
    at: "2026-12-03T11:20:00.000Z",
  },
  {
    id: "act-04",
    kind: "service_submitted",
    title: "Kitchen Deep Cleaning submitted for review",
    description: "Admin approval usually takes 1–2 business days.",
    at: "2026-12-01T10:05:00.000Z",
  },
  {
    id: "act-05",
    kind: "booking_accepted",
    title: "Booking accepted for Sadia Islam",
    description: "Laptop Motherboard Diagnostics · 4 Dec, 1:00 PM",
    at: "2026-12-01T08:15:00.000Z",
  },
  {
    id: "act-06",
    kind: "service_rejected",
    title: "Water Heater Installation needs changes",
    description: "Admin requested a clearer service photo.",
    at: "2026-11-17T09:40:00.000Z",
  },
  {
    id: "act-07",
    kind: "service_submitted",
    title: "Washing Machine Repair submitted for review",
    description: "Your service is waiting for admin approval.",
    at: "2026-11-28T16:25:00.000Z",
  },
  {
    id: "act-08",
    kind: "booking_completed",
    title: "Booking completed for Maria Sultana",
    description: "Smartphone Screen Replacement · $79 earned",
    at: "2026-11-27T15:15:00.000Z",
  },
];
