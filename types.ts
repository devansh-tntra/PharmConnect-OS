export type DrugType = 'Brand' | 'Generic' | 'OTC';

export interface Supplier {
  id: string;
  name: string;
  contactEmail: string;
  minOrderAmount: number;
  cutoffTime: string; // HH:mm format
  shippingType: 'Next Day' | 'Ground' | 'Air';
  leadTimeDays: number;
}

export interface InventoryItem {
  ndc: string; // National Drug Code
  name: string;
  type: DrugType;
  supplierId: string;
  stockLevel: number;
  safetyStock: number;
  expiryDate: string;
  averageDailyUsage: number; // Calculated from historicals
  lastOrderDate: string;
  unitCost: number;
  packSize: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  items: {
    ndc: string;
    quantity: number; // Number of packs
    cost: number;
  }[];
  totalCost: number;
  status: 'Draft' | 'Pending Approval' | 'Sent' | 'Received';
  createdAt: string;
  generatedBy: 'System' | 'Pharmacist';
}

export interface Delivery {
  id: string;
  patientName: string;
  address: string;
  status: 'Preparing' | 'Out for Delivery' | 'Delivered' | 'Failed';
  driverName?: string;
  estimatedArrival: string;
  timestamp: string;
}

export interface DashboardStats {
  lowStockCount: number;
  pendingOrdersValue: number;
  activeDeliveries: number;
  criticalExpiries: number;
}