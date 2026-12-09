import type { Equipment, Loan } from '../src/demo';

export const sampleEquipment: Equipment[] = [
  {
    id: 'camera',
    name: 'Mirrorless camera',
    lender: 'Photography Lab',
    department: 'Photography Lab',
    category: 'camera',
    pickupLocation: 'Photography Lab desk',
    available: true,
  },
  {
    id: 'recorder',
    name: 'Audio recorder',
    lender: 'Media Lab',
    department: 'Media Lab',
    category: 'audio',
    pickupLocation: 'Media Lab front desk',
    available: true,
  },
  {
    id: 'tripod',
    name: 'Camera tripod',
    lender: 'Photography Lab',
    department: 'Photography Lab',
    category: 'accessories',
    pickupLocation: 'Photography Lab desk',
    available: false,
  },
];

export const sampleLoans: Loan[] = [
  {
    id: 'sample-recorder',
    equipmentId: 'recorder',
    status: 'approved',
    pickupLocation: 'Media Lab front desk',
    decisionNote: 'Pick up during open lab hours.',
    expectedReturn: 'Same day',
  },
  {
    id: 'sample-camera',
    equipmentId: 'camera',
    status: 'returned',
    pickupLocation: 'Photography Lab desk',
    returnNote: 'Left with the desk attendant.',
  },
  {
    id: 'sample-tripod',
    equipmentId: 'tripod',
    status: 'declined',
    decisionNote: 'This tripod is being repaired.',
  },
];
