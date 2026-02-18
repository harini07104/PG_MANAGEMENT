// SMART PG FINDER - Mock Data for Demo Mode

export const MOCK_USERS = [
    { uid: 'user_student', name: 'Demo Student', email: 'student@test.com', role: 'student' },
    { uid: 'user_owner', name: 'Demo Owner', email: 'owner@test.com', role: 'owner' },
    { uid: 'user_admin', name: 'Demo Admin', email: 'admin@test.com', role: 'admin' }
];

export const MOCK_PGS = [
    {
        id: 'pg_1',
        name: 'Sunshine Ladies Hostel',
        area: 'Velachery',
        address: '42, Gandhi Road, Velachery, Chennai',
        rent: 8500,
        genderAllowed: 'female',
        floodZone: 'moderate',
        verified: true,
        availability: true,
        ownerId: 'user_owner',
        ownerName: 'Demo Owner',
        averageRating: 4.2,
        reviewCount: 12,
        facilities: { cctv: true, securityGuard: true, powerBackup: false, waterSupply: true, wifi: true, ac: true, food: true, laundry: false },
        distances: { hospital: 1.2, grocery: 0.5, busStop: 0.2, metro: 2.5, police: 1.5, petrol: 0.8 },
        createdAt: new Date().toISOString()
    },
    {
        id: 'pg_2',
        name: 'Venkateswara Gents PG',
        area: 'Tambaram',
        address: '12, Station Road, West Tambaram',
        rent: 6500,
        genderAllowed: 'male',
        floodZone: 'safe',
        verified: true,
        availability: true,
        ownerId: 'user_owner_2',
        ownerName: 'Ramesh Kumar',
        averageRating: 3.8,
        reviewCount: 8,
        facilities: { cctv: false, securityGuard: false, powerBackup: true, waterSupply: true, wifi: true, ac: false, food: true, laundry: true },
        distances: { hospital: 2.0, grocery: 0.2, busStop: 0.1, metro: 0.5, police: 1.0, petrol: 1.2 },
        createdAt: new Date().toISOString()
    },
    {
        id: 'pg_3',
        name: 'Elite Co-living',
        area: 'OMR',
        address: '88, Rajiv Gandhi Salai, OMR',
        rent: 12000,
        genderAllowed: 'unisex',
        floodZone: 'safe',
        verified: true,
        availability: false,
        ownerId: 'user_owner',
        ownerName: 'Demo Owner',
        averageRating: 4.8,
        reviewCount: 25,
        facilities: { cctv: true, securityGuard: true, powerBackup: true, waterSupply: true, wifi: true, ac: true, food: true, laundry: true },
        distances: { hospital: 0.5, grocery: 0.5, busStop: 0.3, metro: 5.0, police: 3.0, petrol: 0.5 },
        createdAt: new Date().toISOString()
    },
    {
        id: 'pg_4',
        name: 'Budget Stay',
        area: 'Guindy',
        address: '5, Race Course Road, Guindy',
        rent: 5500,
        genderAllowed: 'male',
        floodZone: 'high',
        verified: false,
        availability: true,
        ownerId: 'user_owner_3',
        ownerName: 'Suresh',
        averageRating: 3.0,
        reviewCount: 3,
        facilities: { cctv: false, securityGuard: false, powerBackup: false, waterSupply: true, wifi: false, ac: false, food: true, laundry: false },
        distances: { hospital: 1.0, grocery: 0.3, busStop: 0.4, metro: 0.2, police: 0.5, petrol: 0.5 },
        createdAt: new Date().toISOString()
    },
    {
        id: 'pg_5',
        name: 'Serene Homes',
        area: 'Adyar',
        address: '15, Besant Avenue, Adyar',
        rent: 10500,
        genderAllowed: 'female',
        floodZone: 'safe',
        verified: true,
        availability: true,
        ownerId: 'user_owner',
        ownerName: 'Demo Owner',
        averageRating: 4.5,
        reviewCount: 15,
        facilities: { cctv: true, securityGuard: true, powerBackup: true, waterSupply: true, wifi: true, ac: true, food: false, laundry: true },
        distances: { hospital: 0.8, grocery: 0.4, busStop: 0.5, metro: 1.5, police: 1.2, petrol: 1.0 },
        createdAt: new Date().toISOString()
    }
];

export const MOCK_BOOKINGS = [
    { id: 'bk_1', pgId: 'pg_1', pgName: 'Sunshine Ladies Hostel', studentId: 'user_student', studentName: 'Demo Student', ownerId: 'user_owner', status: 'pending', createdAt: new Date().toISOString() },
    { id: 'bk_2', pgId: 'pg_3', pgName: 'Elite Co-living', studentId: 'user_student', studentName: 'Demo Student', ownerId: 'user_owner', status: 'accepted', createdAt: new Date().toISOString() }
];

export const MOCK_ALERTS = [
    { id: 'al_1', area: 'Velachery', type: 'flood', message: 'Heavy rains expected. Low lying areas may face water logging.', active: true },
    { id: 'al_2', area: 'T. Nagar', type: 'water', message: 'Water supply maintenance scheduled for tomorrow.', active: true }
];
