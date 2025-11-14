
import Dexie, { type Table } from 'dexie';
import type { Village, Farmer, Cow } from '../types';

// Access Dexie from the global scope (since it's loaded via CDN)
const DexieConstructor = (window as any).Dexie;

class CattleManagerDB extends DexieConstructor {
    villages!: Table<Village, number>;
    farmers!: Table<Farmer, number>;
    cows!: Table<Cow, number>;

    constructor() {
        super('CattleManagerDB');
        this.version(2).stores({
            villages: '++id, name',
            farmers: '++id, name, villageId, idCard',
            cows: '++id, badgeNumber, farmerId'
        });
    }
}

const db = new CattleManagerDB();

const seedDatabase = async () => {
    const villageCount = await db.villages.count();
    if (villageCount > 0) {
        console.log("Database already seeded.");
        return;
    }

    console.log("Seeding IndexedDB...");
    await db.transaction('rw', db.villages, db.farmers, db.cows, async () => {
        const v1_id = await db.villages.add({ name: "قرية الأمل" });
        const v2_id = await db.villages.add({ name: "قرية النور" });

        const f1_id = await db.farmers.add({ name: "أحمد علي", villageId: v1_id, idCard: "V12345" });
        const f2_id = await db.farmers.add({ name: "فاطمة محمود", villageId: v1_id, idCard: "V54321" });
        const f3_id = await db.farmers.add({ name: "يوسف إبراهيم", villageId: v2_id, idCard: "X98765" });

        await db.cows.bulkAdd([
            { badgeNumber: "BDG-A-101", farmerId: f1_id },
            { badgeNumber: "BDG-A-102", farmerId: f1_id },
            { badgeNumber: "BDG-B-201", farmerId: f2_id },
            { badgeNumber: "BDG-C-301", farmerId: f3_id }
        ]);
    });
    console.log("Seeding complete.");
};

export const initializeDB = async () => {
    try {
        await db.open();
        console.log("Database opened");
        await seedDatabase();
    } catch (err) {
        console.error("Failed to initialize database:", err);
        throw err;
    }
};

export const getAllData = async () => {
    const villages = await db.villages.toArray();
    const farmers = await db.farmers.toArray();
    const cows = await db.cows.toArray();
    return { villages, farmers, cows };
};

// Village CRUD
export const addVillage = (name: string) => db.villages.add({ name });
export const updateVillage = (id: number, name: string) => db.villages.update(id, { name });
export const deleteVillage = (id: number) => db.villages.delete(id);

// Farmer CRUD
export const addFarmer = (farmer: Omit<Farmer, 'id'>) => db.farmers.add(farmer);
export const updateFarmer = (id: number, updates: Partial<Farmer>) => db.farmers.update(id, updates);
export const deleteFarmer = (id: number) => db.farmers.delete(id);

// Cow CRUD
export const addCow = (cow: Omit<Cow, 'id'>) => db.cows.add(cow);
export const updateCow = (id: number, badgeNumber: string) => db.cows.update(id, { badgeNumber });
export const deleteCow = (id: number) => db.cows.delete(id);
