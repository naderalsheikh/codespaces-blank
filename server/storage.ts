import {
  users,
  organizations,
  contracts,
  templates,
  workflows,
  documents,
  type User,
  type UpsertUser,
  type Organization,
  type Contract,
  type InsertContract,
  type Template,
  type InsertTemplate,
  type Workflow,
  type InsertWorkflow,
  type Document,
  type InsertDocument,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, or, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Organization operations
  getOrganization(id: string): Promise<Organization | undefined>;
  createOrganization(org: Omit<Organization, 'id' | 'createdAt' | 'updatedAt'>): Promise<Organization>;
  
  // Contract operations
  getContracts(organizationId: string, filters?: {
    search?: string;
    status?: string;
    assignedToId?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ contracts: Contract[]; total: number }>;
  getContract(id: string): Promise<Contract | undefined>;
  createContract(contract: InsertContract): Promise<Contract>;
  updateContract(id: string, contract: Partial<InsertContract>): Promise<Contract>;
  deleteContract(id: string): Promise<void>;
  getContractStats(organizationId: string): Promise<{
    activeContracts: number;
    pendingApprovals: number;
    signedThisMonth: number;
    avgCycleTime: number;
  }>;
  
  // Template operations
  getTemplates(organizationId: string): Promise<Template[]>;
  getTemplate(id: string): Promise<Template | undefined>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  updateTemplate(id: string, template: Partial<InsertTemplate>): Promise<Template>;
  deleteTemplate(id: string): Promise<void>;
  
  // Workflow operations
  getWorkflows(organizationId: string, contractId?: string): Promise<Workflow[]>;
  createWorkflow(workflow: InsertWorkflow): Promise<Workflow>;
  updateWorkflow(id: string, workflow: Partial<InsertWorkflow>): Promise<Workflow>;
  
  // Document operations
  getDocuments(contractId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Organization operations
  async getOrganization(id: string): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.id, id));
    return org;
  }

  async createOrganization(orgData: Omit<Organization, 'id' | 'createdAt' | 'updatedAt'>): Promise<Organization> {
    const [org] = await db.insert(organizations).values(orgData).returning();
    return org;
  }

  // Contract operations
  async getContracts(organizationId: string, filters: {
    search?: string;
    status?: string;
    assignedToId?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ contracts: Contract[]; total: number }> {
    const { search, status, assignedToId, limit = 20, offset = 0 } = filters;
    
    let query = db.select().from(contracts).where(eq(contracts.organizationId, organizationId));
    
    const conditions = [eq(contracts.organizationId, organizationId)];
    
    if (search) {
      conditions.push(
        or(
          ilike(contracts.title, `%${search}%`),
          ilike(contracts.counterparty, `%${search}%`)
        )!
      );
    }
    
    if (status) {
      conditions.push(eq(contracts.status, status as any));
    }
    
    if (assignedToId) {
      conditions.push(eq(contracts.assignedToId, assignedToId));
    }

    const [contractsList, totalResult] = await Promise.all([
      db.select().from(contracts)
        .where(and(...conditions))
        .orderBy(desc(contracts.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(contracts)
        .where(and(...conditions))
    ]);

    return {
      contracts: contractsList,
      total: totalResult[0]?.count || 0
    };
  }

  async getContract(id: string): Promise<Contract | undefined> {
    const [contract] = await db.select().from(contracts).where(eq(contracts.id, id));
    return contract;
  }

  async createContract(contractData: InsertContract): Promise<Contract> {
    const [contract] = await db.insert(contracts).values(contractData).returning();
    return contract;
  }

  async updateContract(id: string, contractData: Partial<InsertContract>): Promise<Contract> {
    const [contract] = await db
      .update(contracts)
      .set({ ...contractData, updatedAt: new Date() })
      .where(eq(contracts.id, id))
      .returning();
    return contract;
  }

  async deleteContract(id: string): Promise<void> {
    await db.delete(contracts).where(eq(contracts.id, id));
  }

  async getContractStats(organizationId: string): Promise<{
    activeContracts: number;
    pendingApprovals: number;
    signedThisMonth: number;
    avgCycleTime: number;
  }> {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const [activeResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(contracts)
      .where(and(
        eq(contracts.organizationId, organizationId),
        eq(contracts.status, 'ACTIVE')
      ));

    const [pendingResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(contracts)
      .where(and(
        eq(contracts.organizationId, organizationId),
        eq(contracts.status, 'PENDING_APPROVAL')
      ));

    const [signedResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(contracts)
      .where(and(
        eq(contracts.organizationId, organizationId),
        eq(contracts.status, 'SIGNED'),
        sql`${contracts.signedDate} >= ${firstDayOfMonth}`
      ));

    // Mock average cycle time for now - in real implementation, calculate based on workflow completion times
    const avgCycleTime = 5.2;

    return {
      activeContracts: activeResult?.count || 0,
      pendingApprovals: pendingResult?.count || 0,
      signedThisMonth: signedResult?.count || 0,
      avgCycleTime,
    };
  }

  // Template operations
  async getTemplates(organizationId: string): Promise<Template[]> {
    return await db.select().from(templates)
      .where(and(
        eq(templates.organizationId, organizationId),
        eq(templates.isActive, true)
      ))
      .orderBy(desc(templates.createdAt));
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    const [template] = await db.select().from(templates).where(eq(templates.id, id));
    return template;
  }

  async createTemplate(templateData: InsertTemplate): Promise<Template> {
    const [template] = await db.insert(templates).values(templateData).returning();
    return template;
  }

  async updateTemplate(id: string, templateData: Partial<InsertTemplate>): Promise<Template> {
    const [template] = await db
      .update(templates)
      .set({ ...templateData, updatedAt: new Date() })
      .where(eq(templates.id, id))
      .returning();
    return template;
  }

  async deleteTemplate(id: string): Promise<void> {
    await db.update(templates)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(templates.id, id));
  }

  // Workflow operations
  async getWorkflows(organizationId: string, contractId?: string): Promise<Workflow[]> {
    const conditions = [eq(workflows.organizationId, organizationId)];
    
    if (contractId) {
      conditions.push(eq(workflows.contractId, contractId));
    }

    return await db.select().from(workflows)
      .where(and(...conditions))
      .orderBy(desc(workflows.createdAt));
  }

  async createWorkflow(workflowData: InsertWorkflow): Promise<Workflow> {
    const [workflow] = await db.insert(workflows).values(workflowData).returning();
    return workflow;
  }

  async updateWorkflow(id: string, workflowData: Partial<InsertWorkflow>): Promise<Workflow> {
    const [workflow] = await db
      .update(workflows)
      .set({ ...workflowData, updatedAt: new Date() })
      .where(eq(workflows.id, id))
      .returning();
    return workflow;
  }

  // Document operations
  async getDocuments(contractId: string): Promise<Document[]> {
    return await db.select().from(documents)
      .where(eq(documents.contractId, contractId))
      .orderBy(desc(documents.createdAt));
  }

  async createDocument(documentData: InsertDocument): Promise<Document> {
    const [document] = await db.insert(documents).values(documentData).returning();
    return document;
  }

  async deleteDocument(id: string): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }
}

export const storage = new DatabaseStorage();
