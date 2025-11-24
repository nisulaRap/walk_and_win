const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const GreenPoint = require('../models/GreenPoint');
const PopularCity = require('../models/PopularCity');

const greenPointsData = [
  // Sri Lanka - Parks, Green Areas, Shaded Streets and Sports Grounds
  { pointId: 1, coordinate: { latitude: 6.91360, longitude: 79.86192 }, title: "Viharamahadevi Park", description: "Large urban park with shaded paths", type: "park", color: "#22c55e", city: "Colombo" },
  { pointId: 2, coordinate: { latitude: 6.92379, longitude: 79.84492 }, title: "Galle Face Green", description: "Oceanfront promenade with green spaces", type: "green_area", color: "#10b981", city: "Colombo" },
  { pointId: 3, coordinate: { latitude: 6.90635, longitude: 79.91029 }, title: "Diyatha Uyana", description: "Waterside park with walking paths", type: "park", color: "#22c55e", city: "Colombo" },
  { pointId: 4, coordinate: { latitude: 6.78071, longitude: 81.01550 }, title: "Lipton's Seat", description: "Scenic uphill walkway through lush tea estates", type: "shaded_street", color: "#14b8a6", city: "Haputale" },
  { pointId: 5, coordinate: { latitude: 6.90427, longitude: 79.86762 }, title: "Independence Square", description: "Memorial park with walking areas", type: "park", color: "#22c55e", city: "Colombo" },
  { pointId: 6, coordinate: { latitude: 6.90277, longitude: 79.86881 }, title: "Arcade Independence Square", description: "Green courtyard area", type: "green_area", color: "#10b981", city: "Colombo" },
  { pointId: 7, coordinate: { latitude: 6.84118, longitude: 79.89354 }, title: "Weras Ganga Park", description: "Lovely park with a walking and a cycling track that runs for about 3km in distance.", type: "park", color: "#22c55e", city: "Colombo" },
  { pointId: 8, coordinate: { latitude: 6.15469, longitude: 81.06613 }, title: "Mirijjawila Botanical Garden", description: "Green courtyard area", type: "green_area", color: "#10b981", city: "Hambantota" },
  { pointId: 9, coordinate: { latitude: 7.10220, longitude: 79.98680 }, title: "Henarathgoda Botanic Gardens", description: "advised to walk round the gardens", type: "green_area", color: "#10b981", city: "Gampaha" },
  { pointId: 10, coordinate: { latitude: 6.96640, longitude: 80.77789 }, title: "Galway's Land National Park", description: "One point, otherwise it was all flat land walking", type: "park", color: "#22c55e", city: "Nuwara Eliya" },
  { pointId: 11, coordinate: { latitude: 6.96907, longitude: 80.76819 }, title: "Victoria Park", description: "Mountain park with gardens", type: "park", color: "#22c55e", city: "Nuwara Eliya" },
  { pointId: 12, coordinate: { latitude: 6.95672, longitude: 80.77833 }, title: "Gregory Lake", description: "Scenic lake with walking paths", type: "green_area", color: "#10b981", city: "Nuwara Eliya" },
  { pointId: 13, coordinate: { latitude: 7.23779, longitude: 79.84014 }, title: "Negombo Beach Park", description: "Coastal park area", type: "green_area", color: "#10b981", city: "Negombo" },
  { pointId: 14, coordinate: { latitude: 6.84183, longitude: 79.86240 }, title: "Mount Lavinia Beach", description: "Beach with shaded areas", type: "green_area", color: "#10b981", city: "Mount Lavinia" },
  { pointId: 15, coordinate: { latitude: 6.03050, longitude: 80.21502 }, title: "Galle Dutch Fort", description: "Historic shaded walkways surrounded by colonial buildings and ocean views", type: "shaded_street", color: "#14b8a6", city: "Galle" },
  { pointId: 16, coordinate: { latitude: 6.01813, longitude: 80.24161 }, title: "Rumassala Hill", description: "Hilltop park with ocean views", type: "park", color: "#22c55e", city: "Galle" },
  { pointId: 17, coordinate: { latitude: 7.26824, longitude: 80.59661 }, title: "Royal Botanical Gardens", description: "Beautiful botanical gardens", type: "park", color: "#22c55e", city: "Kandy" },
  { pointId: 18, coordinate: { latitude: 7.35033, longitude: 80.80695 }, title: "Knuckles Mountain Range", description: "Scenic hiking trails through misty forests, waterfalls, and shaded mountain paths", type: "shaded_street", color: "#14b8a6", city: "Matale" },
  { pointId: 19, coordinate: { latitude: 7.29893, longitude: 80.64239 }, title: "Udawattakele Forest", description: "Forest reserve with trails", type: "park", color: "#22c55e", city: "Kandy" },
  { pointId: 20, coordinate: { latitude: 7.47655, longitude: 80.83884 }, title: "Lakegala", description: "Peaceful shaded trails around the base of Lakegala, surrounded by lush forests and mountain views", type: "shaded_street", color: "#14b8a6", city: "Meemure" },
  { pointId: 21, coordinate: { latitude: 6.72013, longitude: 79.90624 }, title: "Panadura Municipal Council Ground", description: "Large sports ground with open spaces", type: "sports_ground", color: "#f59e0b", city: "Panadura" },
  { pointId: 22, coordinate: { latitude: 7.29029, longitude: 80.63737 }, title: "Royal Palace Park", description: "Peaceful hilltop park with shaded walkways, city views, and lush greenery overlooking Kandy Lake", type: "green_area", color: "#10b981", city: "Kandy" },
  { pointId: 23, coordinate: { latitude: 7.56782, longitude: 81.68320 }, title: "Batticaloa Lagoon", description: "Peaceful walkway along the lagoon and bridge with cool breezes and scenic water views", type: "shaded_street", color: "#14b8a6", city: "Batticaloa" },
  { pointId: 24, coordinate: { latitude: 8.56611, longitude: 81.23740 }, title: "Trincomalee Play Ground", description: "Community sports field", type: "sports_ground", color: "#f59e0b", city: "Trincomalee" },
  
  // India - Major Cities
  { pointId: 30, coordinate: { latitude: 28.59374, longitude: 77.22168 }, title: "Lodhi Gardens", description: "Historic park in Delhi", type: "park", color: "#22c55e", city: "Delhi" },
  { pointId: 31, coordinate: { latitude: 18.94334, longitude: 72.82298 }, title: "Marine Drive", description: "Seaside promenade in Mumbai", type: "green_area", color: "#10b981", city: "Mumbai" },
  { pointId: 32, coordinate: { latitude: 12.98035, longitude: 77.59707 }, title: "Cubbon Park", description: "Landmark park in Bangalore", type: "park", color: "#22c55e", city: "Bangalore" },
  { pointId: 33, coordinate: { latitude: 22.56009, longitude: 88.35246 }, title: "Maidan", description: "Urban park in Kolkata", type: "park", color: "#22c55e", city: "Kolkata" },
  
  // USA - Major Cities
  { pointId: 40, coordinate: { latitude: 40.78258, longitude: -73.96559 }, title: "Central Park", description: "Famous urban park in Manhattan", type: "park", color: "#22c55e", city: "New York" },
  { pointId: 41, coordinate: { latitude: 34.13655, longitude: -118.29420 }, title: "Griffith Park", description: "Large municipal park in Los Angeles", type: "park", color: "#22c55e", city: "Los Angeles" },
  { pointId: 42, coordinate: { latitude: 41.88256, longitude: -87.62255 }, title: "Millennium Park", description: "Public park in Chicago", type: "park", color: "#22c55e", city: "Chicago" },
  { pointId: 43, coordinate: { latitude: 37.76928, longitude: -122.48310 }, title: "Golden Gate Park", description: "Urban park in San Francisco", type: "park", color: "#22c55e", city: "San Francisco" },
  
  // UK - Major Cities
  { pointId: 50, coordinate: { latitude: 51.50737, longitude: -0.16412 }, title: "Hyde Park", description: "Royal park in central London", type: "park", color: "#22c55e", city: "London" },
  { pointId: 51, coordinate: { latitude: 53.52494, longitude: -2.26388 }, title: "Heaton Park", description: "Public park in Manchester", type: "park", color: "#22c55e", city: "Manchester" },
  { pointId: 52, coordinate: { latitude: 55.94052, longitude: -3.17281 }, title: "Holyrood Park", description: "Royal park in Edinburgh", type: "park", color: "#22c55e", city: "Edinburgh" },
  
  // Australia - Major Cities
  { pointId: 60, coordinate: { latitude: -33.86417, longitude: 151.21656 }, title: "Royal Botanic Garden", description: "Heritage-listed botanic garden", type: "park", color: "#22c55e", city: "Sydney" },
  { pointId: 61, coordinate: { latitude: -37.83024, longitude: 144.98014 }, title: "Royal Botanic Gardens", description: "Garden in Melbourne", type: "park", color: "#22c55e", city: "Melbourne" },
  
  // Canada - Major Cities
  { pointId: 70, coordinate: { latitude: 43.64656, longitude: -79.46369 }, title: "High Park", description: "Municipal park in Toronto", type: "park", color: "#22c55e", city: "Toronto" },
  { pointId: 71, coordinate: { latitude: 45.50712, longitude: -73.58745 }, title: "Mount Royal Park", description: "Large urban park in Montreal", type: "park", color: "#22c55e", city: "Montreal" },
  
  // Japan - Major Cities
  { pointId: 80, coordinate: { latitude: 35.71479, longitude: 139.77343 }, title: "Ueno Park", description: "Public park in Tokyo", type: "park", color: "#22c55e", city: "Tokyo" },
  { pointId: 81, coordinate: { latitude: 35.00358, longitude: 135.78053 }, title: "Maruyama Park", description: "Public park in Kyoto", type: "park", color: "#22c55e", city: "Kyoto" },
  
  // Germany - Major Cities
  { pointId: 90, coordinate: { latitude: 52.51459, longitude: 13.35000 }, title: "Tiergarten", description: "Urban park in Berlin", type: "park", color: "#22c55e", city: "Berlin" },
  { pointId: 91, coordinate: { latitude: 48.16426, longitude: 11.60554 }, title: "English Garden", description: "Large public park in Munich", type: "park", color: "#22c55e", city: "Munich" },
  
  // France - Major Cities
  { pointId: 100, coordinate: { latitude: 48.84661, longitude: 2.33633 }, title: "Luxembourg Gardens", description: "Public park in Paris", type: "park", color: "#22c55e", city: "Paris" },
  { pointId: 101, coordinate: { latitude: 45.78464, longitude: 4.85161 }, title: "Parc de la Tete d'Or", description: "Urban park in Lyon", type: "park", color: "#22c55e", city: "Lyon" },
  
  // Singapore
  { pointId: 110, coordinate: { latitude: 1.28158, longitude: 103.86361 }, title: "Gardens by the Bay", description: "Nature park in Singapore", type: "park", color: "#22c55e", city: "Singapore" },
  { pointId: 111, coordinate: { latitude: 1.31384, longitude: 103.81591 }, title: "Singapore Botanic Gardens", description: "Tropical garden in Singapore", type: "park", color: "#22c55e", city: "Singapore" },

  // Additional Major Cities Worldwide
  { pointId: 120, coordinate: { latitude: 40.41530, longitude: -3.68347 }, title: "Retiro Park", description: "Large park in Madrid", type: "park", color: "#22c55e", city: "Madrid" },
  { pointId: 121, coordinate: { latitude: 41.91392, longitude: 12.48538 }, title: "Villa Borghese", description: "Landscape garden in Rome", type: "park", color: "#22c55e", city: "Rome" },
  { pointId: 122, coordinate: { latitude: 52.35804, longitude: 4.86865 }, title: "Vondelpark", description: "Public urban park in Amsterdam", type: "park", color: "#22c55e", city: "Amsterdam" },
  { pointId: 123, coordinate: { latitude: 59.32651, longitude: 18.11403 }, title: "Djurgarden", description: "Island park in Stockholm", type: "park", color: "#22c55e", city: "Stockholm" },
  { pointId: 124, coordinate: { latitude: 55.67372, longitude: 12.56814 }, title: "Tivoli Gardens", description: "Amusement park in Copenhagen", type: "park", color: "#22c55e", city: "Copenhagen" },
  { pointId: 125, coordinate: { latitude: 50.09659, longitude: 14.41967 }, title: "Letna Park", description: "Public park in Prague", type: "park", color: "#22c55e", city: "Prague" },
];

const citiesData = [
  // Sri Lanka Cities
  { name: "Colombo", coordinate: { latitude: 6.9271, longitude: 79.8612 }, country: "Sri Lanka", region: "Western" },
  { name: "Kandy", coordinate: { latitude: 7.2906, longitude: 80.6337 }, country: "Sri Lanka", region: "Central" },
  { name: "Galle", coordinate: { latitude: 6.0367, longitude: 80.2170 }, country: "Sri Lanka", region: "Southern" },
  { name: "Negombo", coordinate: { latitude: 7.2088, longitude: 79.8358 }, country: "Sri Lanka", region: "Western" },
  { name: "Jaffna", coordinate: { latitude: 9.6615, longitude: 80.0255 }, country: "Sri Lanka", region: "Northern" },
  { name: "Trincomalee", coordinate: { latitude: 8.5874, longitude: 81.2152 }, country: "Sri Lanka", region: "Eastern" },
  { name: "Batticaloa", coordinate: { latitude: 7.3356, longitude: 81.6833 }, country: "Sri Lanka", region: "Eastern" },
  { name: "Panadura", coordinate: { latitude: 6.7133, longitude: 79.9026 }, country: "Sri Lanka", region: "Western" },
  { name: "Mount Lavinia", coordinate: { latitude: 6.8373, longitude: 79.8630 }, country: "Sri Lanka", region: "Western" },
  { name: "Dehiwala", coordinate: { latitude: 6.8562, longitude: 79.8742 }, country: "Sri Lanka", region: "Western" },
  { name: "Nuwara Eliya", coordinate: { latitude: 6.9497, longitude: 80.7891 }, country: "Sri Lanka", region: "Central" },
  { name: "Haputale", coordinate: { latitude: 6.7659, longitude: 80.9513 }, country: "Sri Lanka", region: "Uva" },
  { name: "Hambantota", coordinate: { latitude: 6.1243, longitude: 81.1185 }, country: "Sri Lanka", region: "Southern" },
  { name: "Gampaha", coordinate: { latitude: 7.0917, longitude: 79.9997 }, country: "Sri Lanka", region: "Western" },
  { name: "Matale", coordinate: { latitude: 7.4675, longitude: 80.6234 }, country: "Sri Lanka", region: "Central" },
  { name: "Meemure", coordinate: { latitude: 7.4667, longitude: 80.8333 }, country: "Sri Lanka", region: "Central" },
  
  // India Cities
  { name: "Delhi", coordinate: { latitude: 28.6129, longitude: 77.2295 }, country: "India", region: "North" },
  { name: "Mumbai", coordinate: { latitude: 18.9217, longitude: 72.8332 }, country: "India", region: "West" },
  { name: "Bangalore", coordinate: { latitude: 12.3052, longitude: 76.6552 }, country: "India", region: "South" },
  { name: "Kolkata", coordinate: { latitude: 22.5726, longitude: 88.3639 }, country: "India", region: "East" },
  
  // USA Cities
  { name: "New York", coordinate: { latitude: 40.7829, longitude: -73.9654 }, country: "USA", region: "Northeast" },
  { name: "Los Angeles", coordinate: { latitude: 34.1015, longitude: -118.3269 }, country: "USA", region: "West" },
  { name: "Chicago", coordinate: { latitude: 41.8781, longitude: -87.6298 }, country: "USA", region: "Midwest" },
  { name: "San Francisco", coordinate: { latitude: 37.7699, longitude: -122.4864 }, country: "USA", region: "West" },
  
  // UK Cities
  { name: "London", coordinate: { latitude: 51.5073, longitude: -0.1657 }, country: "UK", region: "England" },
  { name: "Manchester", coordinate: { latitude: 53.4808, longitude: -2.2426 }, country: "UK", region: "England" },
  { name: "Edinburgh", coordinate: { latitude: 55.9533, longitude: -3.1883 }, country: "UK", region: "Scotland" },
  
  // Australia Cities
  { name: "Sydney", coordinate: { latitude: -33.8688, longitude: 151.2093 }, country: "Australia", region: "New South Wales" },
  { name: "Melbourne", coordinate: { latitude: -37.8136, longitude: 144.9631 }, country: "Australia", region: "Victoria" },
  
  // Canada Cities
  { name: "Toronto", coordinate: { latitude: 43.6532, longitude: -79.3832 }, country: "Canada", region: "Ontario" },
  { name: "Montreal", coordinate: { latitude: 45.5017, longitude: -73.5673 }, country: "Canada", region: "Quebec" },
  
  // Japan Cities
  { name: "Tokyo", coordinate: { latitude: 35.6895, longitude: 139.6917 }, country: "Japan", region: "Kanto" },
  { name: "Kyoto", coordinate: { latitude: 35.0116, longitude: 135.7681 }, country: "Japan", region: "Kansai" },
  
  // Germany Cities
  { name: "Berlin", coordinate: { latitude: 52.5200, longitude: 13.4050 }, country: "Germany", region: "Brandenburg" },
  { name: "Munich", coordinate: { latitude: 48.1351, longitude: 11.5820 }, country: "Germany", region: "Bavaria" },
  
  // France Cities
  { name: "Paris", coordinate: { latitude: 48.8566, longitude: 2.3522 }, country: "France", region: "Ile-de-France" },
  { name: "Lyon", coordinate: { latitude: 45.7640, longitude: 4.8357 }, country: "France", region: "Auvergne-Rhone-Alpes" },
  
  // Singapore
  { name: "Singapore", coordinate: { latitude: 1.3521, longitude: 103.8198 }, country: "Singapore", region: "Central" },
  
  // Other European Cities
  { name: "Madrid", coordinate: { latitude: 40.4168, longitude: -3.7038 }, country: "Spain", region: "Madrid" },
  { name: "Rome", coordinate: { latitude: 41.9028, longitude: 12.4964 }, country: "Italy", region: "Lazio" },
  { name: "Amsterdam", coordinate: { latitude: 52.3702, longitude: 4.8952 }, country: "Netherlands", region: "North Holland" },
  { name: "Stockholm", coordinate: { latitude: 59.3293, longitude: 18.0686 }, country: "Sweden", region: "Stockholm" },
  { name: "Copenhagen", coordinate: { latitude: 55.6761, longitude: 12.5683 }, country: "Denmark", region: "Capital Region" },
  { name: "Prague", coordinate: { latitude: 50.0755, longitude: 14.4378 }, country: "Czech Republic", region: "Prague" },
];

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    console.log('\nClearing existing data...');
    await GreenPoint.deleteMany({});
    await PopularCity.deleteMany({});
    console.log('✓ Cleared existing data');

    console.log('\nInserting green points...');
    await GreenPoint.insertMany(greenPointsData);
    console.log(`✓ Inserted ${greenPointsData.length} green points`);
    
    console.log('\nInserting cities...');
    await PopularCity.insertMany(citiesData);
    console.log(`✓ Inserted ${citiesData.length} cities`);

    console.log('\n✓ Database seeded successfully!');
    console.log('\nSummary:');
    console.log(`- Green Points: ${greenPointsData.length}`);
    console.log(`- Cities: ${citiesData.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('✗ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();