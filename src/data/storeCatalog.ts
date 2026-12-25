import accessControlImg from '../assets/images/gadget_access_control_1797715433710.jpg';
import bodyCameraImg from '../assets/images/gadget_body_camera_1797715433943.jpg';
import cctvKitImg from '../assets/images/gadget_cctv_kit_1797715433920.jpg';
import firstAidKitImg from '../assets/images/gadget_first_aid_kit_1797715436329.jpg';
import metalDetectorImg from '../assets/images/gadget_metal_detector_1797715433299.jpg';
import radioCommsImg from '../assets/images/gadget_radio_comms_1797715433397.jpg';

export type StoreCategory =
  | 'All Gear'
  | 'Surveillance & Access'
  | 'Comms & Patrol'
  | 'Screening & Tactical'
  | 'Emergency & Safety';

export interface StoreProduct {
  sku: string;
  name: string;
  category: Exclude<StoreCategory, 'All Gear'>;
  priceNaira: number;
  image: string;
  imageAlt: string;
  shortDescription: string;
  specs: string[];
  audience: string;
  availability: string;
}

export const STORE_CATEGORIES: StoreCategory[] = [
  'All Gear',
  'Surveillance & Access',
  'Comms & Patrol',
  'Screening & Tactical',
  'Emergency & Safety',
];

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    sku: 'UMB-CAM-01',
    name: 'Body-Worn HD Night-Vision Camera',
    category: 'Surveillance & Access',
    priceNaira: 85000,
    image: bodyCameraImg,
    imageAlt: 'Rugged black body-worn HD night-vision security camera on a light studio background',
    shortDescription:
      'Rugged wearable patrol recorder engineered for incident documentation, shift accountability, and low-light evidence capture.',
    specs: ['1080p HD + IR night vision', '10-hour battery life', 'IP66 weather-sealed chassis'],
    audience: 'Clients, Staff & General Public',
    availability: 'Ready for dispatch',
  },
  {
    sku: 'UMB-RAD-02',
    name: 'Encrypted Two-Way Tactical Radio Pair',
    category: 'Comms & Patrol',
    priceNaira: 120000,
    image: radioCommsImg,
    imageAlt: 'Pair of encrypted two-way tactical radios with acoustic earpiece and charging dock',
    shortDescription:
      'Matched long-range UHF transceiver pair with covert acoustic earpiece and rapid desk dock for reliable multi-post team coordination.',
    specs: ['16 encrypted voice channels', 'Dual drop-in charging dock', 'Acoustic earpiece included'],
    audience: 'Clients, Staff & General Public',
    availability: 'Ready for dispatch',
  },
  {
    sku: 'UMB-CCT-03',
    name: '4K IP Dome & Bullet CCTV Surveillance Kit',
    category: 'Surveillance & Access',
    priceNaira: 195000,
    image: cctvKitImg,
    imageAlt: 'Commercial 4K IP dome and bullet CCTV cameras with network video recorder kit',
    shortDescription:
      'Complete perimeter and interior monitoring bundle featuring weatherproof bullet and dome cameras paired with a network video recorder.',
    specs: ['4K ultra-HD optics', 'Remote mobile monitoring ready', 'PoE NVR with motion alerts'],
    audience: 'Clients, Staff & General Public',
    availability: 'Ready for dispatch',
  },
  {
    sku: 'UMB-DET-04',
    name: 'Handheld Metal Detector & Flashlight Set',
    category: 'Screening & Tactical',
    priceNaira: 55000,
    image: metalDetectorImg,
    imageAlt: 'Handheld security metal detector wand paired with anodized tactical LED flashlight',
    shortDescription:
      'High-sensitivity screening wand paired with a rechargeable aircraft-aluminium flashlight for event gates, lobbies, and worship venues.',
    specs: ['Audio & silent vibration alert', 'Adjustable sensitivity switch', 'USB-C tactical torch included'],
    audience: 'Clients, Staff & General Public',
    availability: 'Ready for dispatch',
  },
  {
    sku: 'UMB-FAK-05',
    name: 'Tactical Trauma & First-Aid Response Kit',
    category: 'Emergency & Safety',
    priceNaira: 38000,
    image: firstAidKitImg,
    imageAlt: 'Compact tactical trauma and first-aid medical response kit in durable carrying pouch',
    shortDescription:
      'Field-ready emergency pouch stocked for rapid bleeding control, burns, sprains, and responder stabilisation prior to ambulance arrival.',
    specs: ['Tourniquet & pressure dressings', 'Sterile burn & wound supplies', 'MOLLE quick-rip nylon pouch'],
    audience: 'Clients, Staff & General Public',
    availability: 'Ready for dispatch',
  },
  {
    sku: 'UMB-ACC-06',
    name: 'Biometric & RFID Access Control Terminal',
    category: 'Surveillance & Access',
    priceNaira: 95000,
    image: accessControlImg,
    imageAlt: 'Wall-mounted biometric fingerprint and RFID smart access control terminal',
    shortDescription:
      'Dual-factor door controller combining optical fingerprint verification with encrypted RFID card access and shift attendance logging.',
    specs: ['Fingerprint + RFID card reader', 'Up to 3,000 enrolled users', 'Electric lock relay & tamper alarm'],
    audience: 'Clients, Staff & General Public',
    availability: 'Ready for dispatch',
  },
];

export const STORE_BUYER_TYPES = [
  'Client / Organisation',
  'UMBRA Staff',
  'General Public',
] as const;

export type StoreBuyerType = (typeof STORE_BUYER_TYPES)[number];

export const STORE_DELIVERY_METHODS = [
  'Pickup at Abuja HQ (Area 10, Garki)',
  'Courier Delivery',
] as const;

export type StoreDeliveryMethod = (typeof STORE_DELIVERY_METHODS)[number];
