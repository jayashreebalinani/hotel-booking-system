require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Hotel = require('../src/models/Hotel');
const Booking = require('../src/models/Booking');
const { BOOKING_STATUS } = require('../src/models/Booking');
const State = require('../src/models/State');
const City = require('../src/models/City');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel_booking';

// ─── Seed Data ────────────────────────────────────────────────────────────────

const states = [
  { name: 'Maharashtra', code: 'MH' },
  { name: 'Delhi', code: 'DL' },
  { name: 'Karnataka', code: 'KA' },
  { name: 'Tamil Nadu', code: 'TN' },
  { name: 'Rajasthan', code: 'RJ' },
  { name: 'Goa', code: 'GA' },
  { name: 'Gujarat', code: 'GJ' },
  { name: 'Kerala', code: 'KL' },
];

const cities = [
  { name: 'Mumbai', state: 'Maharashtra' },
  { name: 'Pune', state: 'Maharashtra' },
  { name: 'Nagpur', state: 'Maharashtra' },
  { name: 'New Delhi', state: 'Delhi' },
  { name: 'Bengaluru', state: 'Karnataka' },
  { name: 'Mysuru', state: 'Karnataka' },
  { name: 'Chennai', state: 'Tamil Nadu' },
  { name: 'Coimbatore', state: 'Tamil Nadu' },
  { name: 'Jaipur', state: 'Rajasthan' },
  { name: 'Udaipur', state: 'Rajasthan' },
  { name: 'Panaji', state: 'Goa' },
  { name: 'Margao', state: 'Goa' },
  { name: 'Ahmedabad', state: 'Gujarat' },
  { name: 'Surat', state: 'Gujarat' },
  { name: 'Kochi', state: 'Kerala' },
  { name: 'Thiruvananthapuram', state: 'Kerala' },
];

const users = [
  { name: 'Arjun Sharma', email: 'arjun.sharma@example.com', phone: '+91-9876543210', address: '12 MG Road, Mumbai' },
  { name: 'Priya Patel', email: 'priya.patel@example.com', phone: '+91-9876543211', address: '45 Linking Road, Pune' },
  { name: 'Rahul Kumar', email: 'rahul.kumar@example.com', phone: '+91-9876543212', address: '78 Park Street, Delhi' },
  { name: 'Sneha Reddy', email: 'sneha.reddy@example.com', phone: '+91-9876543213', address: '23 Brigade Road, Bengaluru' },
  { name: 'Vikram Singh', email: 'vikram.singh@example.com', phone: '+91-9876543214', address: '56 Anna Salai, Chennai' },
  { name: 'Anjali Mehta', email: 'anjali.mehta@example.com', phone: '+91-9876543215', address: '90 MI Road, Jaipur' },
  { name: 'Kiran Nair', email: 'kiran.nair@example.com', phone: '+91-9876543216', address: '34 Marine Drive, Kochi' },
  { name: 'Deepak Joshi', email: 'deepak.joshi@example.com', phone: '+91-9876543217', address: '67 Calangute, Goa' },
  { name: 'Meera Iyer', email: 'meera.iyer@example.com', phone: '+91-9876543218', address: '11 Mysore Road, Bengaluru' },
  { name: 'Suresh Gupta', email: 'suresh.gupta@example.com', phone: '+91-9876543219', address: '29 CG Road, Ahmedabad' },
];

const hotels = [
  {
    name: 'The Taj Mahal Palace',
    location: 'Apollo Bunder, Colaba',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    rating: 5,
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Parking'],
    pricePerNight: 25000,
    description: 'Iconic luxury hotel overlooking the Gateway of India.',
    isActive: true,
  },
  {
    name: 'JW Marriott Mumbai',
    location: 'Juhu Tara Road, Juhu',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    rating: 5,
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant'],
    pricePerNight: 18000,
    isActive: true,
  },
  {
    name: 'The Oberoi Bengaluru',
    location: 'MG Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    rating: 5,
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Parking'],
    pricePerNight: 15000,
    isActive: true,
  },
  {
    name: 'ITC Grand Chola',
    location: 'Mount Road, Guindy',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    rating: 5,
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
    pricePerNight: 14000,
    isActive: true,
  },
  {
    name: 'Rambagh Palace',
    location: 'Bhawani Singh Road',
    city: 'Jaipur',
    state: 'Rajasthan',
    country: 'India',
    rating: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Heritage Tour'],
    pricePerNight: 20000,
    isActive: true,
  },
  {
    name: 'Cidade de Goa',
    location: 'Vainguinim Beach',
    city: 'Panaji',
    state: 'Goa',
    country: 'India',
    rating: 4,
    amenities: ['WiFi', 'Pool', 'Beach Access', 'Restaurant', 'Bar'],
    pricePerNight: 8000,
    isActive: true,
  },
  {
    name: 'Hyatt Regency Pune',
    location: 'Nagar Road, Viman Nagar',
    city: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    rating: 4,
    amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant', 'Parking'],
    pricePerNight: 7500,
    isActive: true,
  },
  {
    name: 'The Leela Palace Udaipur',
    location: 'Lake Pichola',
    city: 'Udaipur',
    state: 'Rajasthan',
    country: 'India',
    rating: 5,
    amenities: ['Pool', 'Spa', 'Boat Ride', 'Restaurant', 'Bar'],
    pricePerNight: 22000,
    isActive: true,
  },
  {
    name: 'Vivanta Kochi',
    location: 'Marine Drive',
    city: 'Kochi',
    state: 'Kerala',
    country: 'India',
    rating: 4,
    amenities: ['WiFi', 'Pool', 'Ayurvedic Spa', 'Restaurant'],
    pricePerNight: 6000,
    isActive: true,
  },
  {
    name: 'Holiday Inn Ahmedabad',
    location: 'Ashram Road',
    city: 'Ahmedabad',
    state: 'Gujarat',
    country: 'India',
    rating: 3,
    amenities: ['WiFi', 'Restaurant', 'Parking'],
    pricePerNight: 4000,
    isActive: false, // inactive to test the isActive filter
  },
  {
    name: 'Novotel New Delhi',
    location: 'Aerocity, IGI Airport',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    rating: 4,
    amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant', 'Airport Shuttle'],
    pricePerNight: 9000,
    isActive: true,
  },
  {
    name: 'Fortune Park Mysuru',
    location: 'Nazarbad Main Road',
    city: 'Mysuru',
    state: 'Karnataka',
    country: 'India',
    rating: 3,
    amenities: ['WiFi', 'Restaurant', 'Parking'],
    pricePerNight: 3500,
    isActive: true,
  },
];

// ─── Seeder ───────────────────────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Drop existing data for a clean seed
  await Promise.all([
    User.deleteMany({}),
    Hotel.deleteMany({}),
    Booking.deleteMany({}),
    State.deleteMany({}),
    City.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Insert reference data first
  await State.insertMany(states);
  await City.insertMany(cities);
  console.log('States and cities seeded');

  const createdUsers = await User.insertMany(users);
  const createdHotels = await Hotel.insertMany(hotels);
  console.log(`${createdUsers.length} users, ${createdHotels.length} hotels seeded`);

  // Create sample bookings spread across different statuses and dates
  const futureDate = (daysFromNow) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    d.setHours(0, 0, 0, 0);
    return d;
  };
  const pastDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const bookings = [
    { userId: createdUsers[0]._id, hotelId: createdHotels[0]._id, checkInDate: futureDate(5), numberOfGuests: 2, status: BOOKING_STATUS.CONFIRMED, specialRequests: 'Sea view room please' },
    { userId: createdUsers[1]._id, hotelId: createdHotels[1]._id, checkInDate: futureDate(10), numberOfGuests: 1, status: BOOKING_STATUS.CONFIRMED },
    { userId: createdUsers[2]._id, hotelId: createdHotels[2]._id, checkInDate: futureDate(3), numberOfGuests: 3, status: BOOKING_STATUS.CONFIRMED, specialRequests: 'Extra bed needed' },
    { userId: createdUsers[3]._id, hotelId: createdHotels[3]._id, checkInDate: futureDate(7), numberOfGuests: 2, status: BOOKING_STATUS.CONFIRMED },
    { userId: createdUsers[4]._id, hotelId: createdHotels[4]._id, checkInDate: futureDate(15), numberOfGuests: 4, status: BOOKING_STATUS.CONFIRMED, specialRequests: 'Anniversary trip' },
    { userId: createdUsers[0]._id, hotelId: createdHotels[5]._id, checkInDate: pastDate(20), numberOfGuests: 2, status: BOOKING_STATUS.COMPLETED },
    { userId: createdUsers[1]._id, hotelId: createdHotels[6]._id, checkInDate: pastDate(30), numberOfGuests: 1, status: BOOKING_STATUS.CANCELLED },
    { userId: createdUsers[5]._id, hotelId: createdHotels[7]._id, checkInDate: futureDate(20), numberOfGuests: 2, status: BOOKING_STATUS.CONFIRMED, specialRequests: 'Lake view room' },
    { userId: createdUsers[6]._id, hotelId: createdHotels[8]._id, checkInDate: futureDate(8), numberOfGuests: 2, status: BOOKING_STATUS.CONFIRMED },
    { userId: createdUsers[7]._id, hotelId: createdHotels[10]._id, checkInDate: futureDate(12), numberOfGuests: 1, status: BOOKING_STATUS.CONFIRMED },
    { userId: createdUsers[8]._id, hotelId: createdHotels[11]._id, checkInDate: pastDate(10), numberOfGuests: 2, status: BOOKING_STATUS.COMPLETED },
    { userId: createdUsers[9]._id, hotelId: createdHotels[0]._id, checkInDate: futureDate(25), numberOfGuests: 3, status: BOOKING_STATUS.CONFIRMED },
  ];

  await Booking.insertMany(bookings);
  console.log(`${bookings.length} bookings seeded`);

  console.log('\nSeed completed successfully!');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
