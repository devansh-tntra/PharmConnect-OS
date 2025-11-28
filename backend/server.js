
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const port = process.env.PORT || 3001;

// Initialize Gemini
const ai = process.env.API_KEY 
  ? new GoogleGenAI({ apiKey: process.env.API_KEY }) 
  : null;

app.use(cors());
app.use(express.json());

// --- In-Memory Database (Initialized with Mock Data) ---

let suppliers = [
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

let inventory = [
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

let deliveries = [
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

let purchaseOrders = [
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

// --- Routes ---

// Get all inventory
app.get('/api/inventory', (req, res) => {
  res.json(inventory);
});

// Get all suppliers
app.get('/api/suppliers', (req, res) => {
  res.json(suppliers);
});

// Get all deliveries
app.get('/api/deliveries', (req, res) => {
  res.json(deliveries);
});

// Get all orders
app.get('/api/orders', (req, res) => {
  res.json(purchaseOrders);
});

// Create a new order (Pharmacist Approval)
app.post('/api/orders', (req, res) => {
  const newOrder = req.body;
  // Validation logic would go here
  purchaseOrders.push(newOrder);
  res.status(201).json(newOrder);
});

// --- Smart Logic Endpoints ---

// Generate Suggested Orders
// Logic: Checks stock levels against usage & lead time to recommend POs
app.get('/api/orders/suggestions', (req, res) => {
  const suggestions = {};

  inventory.forEach(item => {
    const supplier = suppliers.find(s => s.id === item.supplierId);
    if (!supplier) return;

    // Reorder Point = Safety Stock + (Daily Usage * Lead Time)
    const reorderPoint = item.safetyStock + (item.averageDailyUsage * supplier.leadTimeDays);

    if (item.stockLevel < reorderPoint) {
      // Target Stock = 14 days of coverage
      const targetStock = item.averageDailyUsage * 14; 
      const amountNeeded = targetStock - item.stockLevel;
      const quantityToOrder = Math.ceil(amountNeeded / item.packSize);

      if (quantityToOrder > 0) {
        if (!suggestions[supplier.id]) {
          suggestions[supplier.id] = {
            id: `po_gen_${Date.now()}_${supplier.id}`,
            supplierId: supplier.id,
            items: [],
            totalCost: 0,
            status: 'Draft',
            createdAt: new Date().toISOString(),
            generatedBy: 'System'
          };
        }

        const cost = quantityToOrder * item.unitCost; // Assuming unitCost is per pack
        suggestions[supplier.id].items.push({
          ndc: item.ndc,
          quantity: quantityToOrder,
          cost: cost
        });
        suggestions[supplier.id].totalCost += cost;
      }
    }
  });

  res.json(suggestions);
});

// --- Gemini AI Endpoints ---

// Analyze Inventory Risks
app.post('/api/analyze-inventory', async (req, res) => {
    if (!ai) return res.status(503).json({ error: "AI Service Unavailable" });
    
    // We can use the server's current inventory state, or accept it from body
    // Using server state for "true" backend experience
    const criticalItems = inventory.filter(i => i.stockLevel <= i.safetyStock * 1.2);

    const prompt = `
        You are an expert Pharmacy Operations Manager AI. 
        Analyze the following inventory snapshot of critical items.
        
        Data:
        ${JSON.stringify(criticalItems.map(i => ({
            name: i.name,
            stock: i.stockLevel,
            safety: i.safetyStock,
            usage: i.averageDailyUsage,
            type: i.type,
            expiry: i.expiryDate
        })))}

        Provide a concise, bulleted executive summary (max 3 points) on:
        1. Immediate stockout risks.
        2. Suggested actions.
        3. Expiry warnings (Assumed Date: ${new Date().toISOString().split('T')[0]}).
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        res.json({ analysis: response.text });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to generate analysis" });
    }
});

// Chat with Inventory
app.post('/api/chat', async (req, res) => {
    if (!ai) return res.status(503).json({ error: "AI Service Unavailable" });
    const { message } = req.body;

    const prompt = `
        You are PharmConnect AI, a helpful pharmacy dashboard assistant.
        Current Inventory Context (JSON):
        ${JSON.stringify(inventory.map(i => ({
            name: i.name,
            stock: i.stockLevel,
            supplierId: i.supplierId
        })))}

        User Query: "${message}"

        Answer based strictly on the data. Be brief.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        res.json({ reply: response.text });
    } catch (error) {
        res.status(500).json({ error: "Failed to chat" });
    }
});

app.listen(port, () => {
  console.log(`PharmConnect Backend running on port ${port}`);
});
