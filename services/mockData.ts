import { Supplier, InventoryItem, Delivery, PurchaseOrder } from '../types';

export const MOCK_SUPPLIERS: Supplier[] = [
  {
    id: 'sup_01',
    name: 'McKesson',
    contactEmail: 'orders@mckesson.demo',
    minOrderAmount: 1500,
    cutoffTime: '17:00',
    shippingType: 'Next Day',
    leadTimeDays: 1,
  },
  {
    id: 'sup_02',
    name: 'Cardinal Health',
    contactEmail: 'orders@cardinal.demo',
    minOrderAmount: 1000,
    cutoffTime: '16:30',
    shippingType: 'Ground',
    leadTimeDays: 2,
  },
  {
    id: 'sup_03',
    name: 'AmerisourceBergen',
    contactEmail: 'orders@amerisource.demo',
    minOrderAmount: 2000,
    cutoffTime: '14:00',
    shippingType: 'Air',
    leadTimeDays: 1,
  },
];

export const MOCK_INVENTORY: InventoryItem[] = [
  {
    ndc: '00001-1234-55',
    name: 'Amoxicillin 500mg',
    type: 'Generic',
    supplierId: 'sup_01',
    stockLevel: 150,
    safetyStock: 200,
    expiryDate: '2025-12-01',
    averageDailyUsage: 45,
    lastOrderDate: '2024-05-10',
    unitCost: 12.50,
    packSize: 100,
  },
  {
    ndc: '00002-5678-99',
    name: 'Lipitor 20mg',
    type: 'Brand',
    supplierId: 'sup_01',
    stockLevel: 30,
    safetyStock: 50,
    expiryDate: '2025-08-15',
    averageDailyUsage: 10,
    lastOrderDate: '2024-05-01',
    unitCost: 145.00,
    packSize: 90,
  },
  {
    ndc: '00003-9999-11',
    name: 'Ibuprofen 800mg',
    type: 'Generic',
    supplierId: 'sup_02',
    stockLevel: 800,
    safetyStock: 500,
    expiryDate: '2026-01-20',
    averageDailyUsage: 120,
    lastOrderDate: '2024-05-15',
    unitCost: 8.20,
    packSize: 500,
  },
  {
    ndc: '00004-3333-22',
    name: 'Lisinopril 10mg',
    type: 'Generic',
    supplierId: 'sup_02',
    stockLevel: 45,
    safetyStock: 100,
    expiryDate: '2025-11-30',
    averageDailyUsage: 25,
    lastOrderDate: '2024-04-20',
    unitCost: 4.50,
    packSize: 100,
  },
  {
    ndc: '00005-7777-88',
    name: 'Adderall XR 20mg',
    type: 'Brand',
    supplierId: 'sup_03',
    stockLevel: 10,
    safetyStock: 40,
    expiryDate: '2025-03-10',
    averageDailyUsage: 8,
    lastOrderDate: '2024-05-12',
    unitCost: 210.00,
    packSize: 100,
  },
];

export const MOCK_DELIVERIES: Delivery[] = [
  {
    id: 'del_101',
    patientName: 'Sarah Connor',
    address: '123 SkyNet Blvd',
    status: 'Out for Delivery',
    driverName: 'Mike R.',
    estimatedArrival: '14:30',
    timestamp: '2024-05-20T09:00:00Z',
  },
  {
    id: 'del_102',
    patientName: 'John Wick',
    address: '99 Continental Ave',
    status: 'Delivered',
    driverName: 'Mike R.',
    estimatedArrival: '11:15',
    timestamp: '2024-05-20T11:15:00Z',
  },
  {
    id: 'del_103',
    patientName: 'Ellen Ripley',
    address: '42 Nostromo Way',
    status: 'Preparing',
    estimatedArrival: '16:00',
    timestamp: '2024-05-20T13:00:00Z',
  },
];

export const MOCK_ORDERS: PurchaseOrder[] = [
    {
        id: 'po_001',
        supplierId: 'sup_01',
        items: [
            { ndc: '00001-1234-55', quantity: 5, cost: 62.50 }
        ],
        totalCost: 62.50,
        status: 'Sent',
        createdAt: '2024-05-18T10:00:00Z',
        generatedBy: 'System'
    }
];