
import { InventoryItem, Supplier, PurchaseOrder, Delivery } from '../types';
import { MOCK_INVENTORY, MOCK_SUPPLIERS, MOCK_ORDERS, MOCK_DELIVERIES } from './mockData';
import { analyzeInventoryRisks, chatWithInventory } from './geminiService';

/**
 * Service Layer Configuration
 * Toggle USE_MOCK to false to connect to the Node.js backend (backend/server.js).
 */
const CONFIG = {
    USE_MOCK: true,
    API_URL: 'http://localhost:3001/api'
};

// --- Mock Logic Impl (Mirroring Backend) ---
// This logic ensures the app works without the backend running, 
// while the Backend Logic resides in backend/server.js

const generateMockSuggestions = (inventory: InventoryItem[], suppliers: Supplier[]): Record<string, PurchaseOrder> => {
    const suggestions: Record<string, PurchaseOrder> = {};
    
    inventory.forEach(item => {
        const supplier = suppliers.find(s => s.id === item.supplierId);
        if (!supplier) return;

        const reorderPoint = item.safetyStock + (item.averageDailyUsage * supplier.leadTimeDays);
        
        if (item.stockLevel < reorderPoint) {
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
                const cost = quantityToOrder * item.unitCost;
                suggestions[supplier.id].items.push({
                    ndc: item.ndc,
                    quantity: quantityToOrder,
                    cost: cost
                });
                suggestions[supplier.id].totalCost += cost;
            }
        }
    });
    return suggestions;
};

// --- API Service Implementation ---

export const api = {
    async getInventory(): Promise<InventoryItem[]> {
        if (CONFIG.USE_MOCK) return Promise.resolve(MOCK_INVENTORY);
        const res = await fetch(`${CONFIG.API_URL}/inventory`);
        return res.json();
    },

    async getSuppliers(): Promise<Supplier[]> {
        if (CONFIG.USE_MOCK) return Promise.resolve(MOCK_SUPPLIERS);
        const res = await fetch(`${CONFIG.API_URL}/suppliers`);
        return res.json();
    },

    async getDeliveries(): Promise<Delivery[]> {
        if (CONFIG.USE_MOCK) return Promise.resolve(MOCK_DELIVERIES);
        const res = await fetch(`${CONFIG.API_URL}/deliveries`);
        return res.json();
    },

    async getOrders(): Promise<PurchaseOrder[]> {
        if (CONFIG.USE_MOCK) return Promise.resolve(MOCK_ORDERS);
        const res = await fetch(`${CONFIG.API_URL}/orders`);
        return res.json();
    },

    async submitOrder(order: PurchaseOrder): Promise<PurchaseOrder> {
        if (CONFIG.USE_MOCK) {
            // In mock mode, we just return it as if successful
            return Promise.resolve({ ...order, status: 'Sent' });
        }
        const res = await fetch(`${CONFIG.API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });
        return res.json();
    },

    async getOrderSuggestions(inventory: InventoryItem[], suppliers: Supplier[]): Promise<Record<string, PurchaseOrder>> {
        if (CONFIG.USE_MOCK) {
            return Promise.resolve(generateMockSuggestions(inventory, suppliers));
        }
        const res = await fetch(`${CONFIG.API_URL}/orders/suggestions`);
        return res.json();
    },

    async analyzeRisks(inventory: InventoryItem[]): Promise<string> {
        if (CONFIG.USE_MOCK) {
            return analyzeInventoryRisks(inventory);
        }
        try {
            const res = await fetch(`${CONFIG.API_URL}/analyze-inventory`, { method: 'POST' });
            const data = await res.json();
            return data.analysis;
        } catch (e) {
            return "Backend analysis failed.";
        }
    },

    async chat(message: string, inventory: InventoryItem[]): Promise<string> {
        if (CONFIG.USE_MOCK) {
            return chatWithInventory(message, inventory);
        }
        try {
            const res = await fetch(`${CONFIG.API_URL}/chat`, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            const data = await res.json();
            return data.reply;
        } catch (e) {
            return "Backend chat failed.";
        }
    }
};
