import { db } from "./db";
import { 
  scans, reports, rewrites, 
  type Scan, type InsertScan, type Report, type Rewrite 
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Scans
  createScan(scan: InsertScan & { userId?: string }): Promise<Scan>;
  getScans(userId?: string): Promise<Scan[]>;
  getScan(id: number): Promise<Scan | undefined>;
  updateScan(id: number, data: Partial<Scan>): Promise<Scan>;

  // Reports
  createReport(report: { scanId: number; type: string; result: any }): Promise<Report>;
  getReports(scanId: number): Promise<Report[]>;

  // Rewrites
  createRewrite(rewrite: { scanId: number; originalContent: string; status: string }): Promise<Rewrite>;
  updateRewrite(id: number, data: Partial<Rewrite>): Promise<Rewrite>;
  getRewrites(scanId: number): Promise<Rewrite[]>;
}

export class DatabaseStorage implements IStorage {
  async createScan(scan: InsertScan & { userId?: string }): Promise<Scan> {
    const [newScan] = await db.insert(scans).values(scan).returning();
    return newScan;
  }

  async getScans(userId?: string): Promise<Scan[]> {
    if (!userId) return [];
    return db.select().from(scans).where(eq(scans.userId, userId)).orderBy(desc(scans.createdAt));
  }

  async getScan(id: number): Promise<Scan | undefined> {
    const [scan] = await db.select().from(scans).where(eq(scans.id, id));
    return scan;
  }

  async updateScan(id: number, data: Partial<Scan>): Promise<Scan> {
    const [updated] = await db.update(scans).set(data).where(eq(scans.id, id)).returning();
    return updated;
  }

  async createReport(report: { scanId: number; type: string; result: any }): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async getReports(scanId: number): Promise<Report[]> {
    return db.select().from(reports).where(eq(reports.scanId, scanId));
  }

  async createRewrite(rewrite: { scanId: number; originalContent: string; status: string }): Promise<Rewrite> {
    const [newRewrite] = await db.insert(rewrites).values(rewrite).returning();
    return newRewrite;
  }

  async updateRewrite(id: number, data: Partial<Rewrite>): Promise<Rewrite> {
    const [updated] = await db.update(rewrites).set(data).where(eq(rewrites.id, id)).returning();
    return updated;
  }

  async getRewrites(scanId: number): Promise<Rewrite[]> {
    return db.select().from(rewrites).where(eq(rewrites.scanId, scanId)).orderBy(desc(rewrites.createdAt));
  }
}

export const storage = new DatabaseStorage();
