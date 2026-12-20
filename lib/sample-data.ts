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
    description: 'Body, 18–45 mm kit lens, two batteries and a 64 GB card. The charger stays at the desk.',
  },
  {
    id: 'recorder',
    name: 'Audio recorder',
    lender: 'Media Lab',
    department: 'Media Lab',
    category: 'audio',
    pickupLocation: 'Media Lab front desk',
    available: true,
    description: 'Handheld stereo recorder with a foam windscreen, wrist strap and spare AA batteries.',
  },
  {
    id: 'tripod',
    name: 'Camera tripod',
    lender: 'Photography Lab',
    department: 'Photography Lab',
    category: 'accessories',
    pickupLocation: 'Photography Lab desk',
    available: false,
    description: 'Aluminium tripod with a quick-release plate. Out for repair until the leg lock is replaced.',
  },
];

// Extra fictional listings for the class demo, so the catalog shows every category and more than one lender.
export const classDemoEquipment: Equipment[] = [
  ...sampleEquipment,
  {
    id: 'light-panel',
    name: 'LED light panel',
    lender: 'Media Lab',
    department: 'Media Lab',
    category: 'lighting',
    pickupLocation: 'Media Lab light cart',
    available: true,
    description: 'Dimmable bi-colour panel with a stand, diffuser and battery plate.',
  },
  {
    id: 'laptop',
    name: 'Loaner laptop',
    lender: 'Data Science Club',
    department: 'Data Science Club',
    category: 'computing',
    pickupLocation: 'Club room, ask an officer',
    available: true,
    description: 'Club laptop with Python and Jupyter installed, and its charger. Sign out of your accounts before returning it.',
  },
  {
    id: 'projector',
    name: 'Portable projector',
    lender: 'Gaming Club',
    department: 'Gaming Club',
    category: 'other',
    pickupLocation: 'Student Activities office',
    available: true,
    description: 'Projector in a hard case, with an HDMI cable and a small remote.',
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
