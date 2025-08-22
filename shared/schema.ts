import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  pgEnum,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default('USER'),
  organizationId: varchar("organization_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organizations
export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  subdomain: varchar("subdomain").unique(),
  subscriptionPlan: varchar("subscription_plan").default('BASIC'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contract status enum
export const contractStatusEnum = pgEnum('contract_status', [
  'DRAFT',
  'IN_REVIEW', 
  'PENDING_APPROVAL',
  'APPROVED',
  'SIGNED',
  'ACTIVE',
  'EXPIRED',
  'CANCELLED'
]);

// Contract priority enum
export const contractPriorityEnum = pgEnum('contract_priority', [
  'LOW',
  'MEDIUM',
  'HIGH',
  'URGENT'
]);

// Contracts
export const contracts = pgTable("contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  content: text("content"),
  status: contractStatusEnum("status").default('DRAFT'),
  priority: contractPriorityEnum("priority").default('MEDIUM'),
  contractValue: decimal("contract_value", { precision: 12, scale: 2 }),
  currency: varchar("currency").default('USD'),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  signedDate: timestamp("signed_date"),
  counterparty: varchar("counterparty"),
  counterpartyEmail: varchar("counterparty_email"),
  templateId: varchar("template_id"),
  organizationId: varchar("organization_id").notNull(),
  createdById: varchar("created_by_id").notNull(),
  assignedToId: varchar("assigned_to_id"),
  version: integer("version").default(1),
  tags: jsonb("tags"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Templates
export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  content: text("content").notNull(),
  category: varchar("category"),
  tags: jsonb("tags"),
  isActive: boolean("is_active").default(true),
  organizationId: varchar("organization_id").notNull(),
  createdById: varchar("created_by_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Workflow status enum
export const workflowStatusEnum = pgEnum('workflow_status', [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'COMPLETED'
]);

// Workflows
export const workflows = pgTable("workflows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contractId: varchar("contract_id").notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  status: workflowStatusEnum("status").default('PENDING'),
  assignedToId: varchar("assigned_to_id"),
  dueDate: timestamp("due_date"),
  completedDate: timestamp("completed_date"),
  notes: text("notes"),
  organizationId: varchar("organization_id").notNull(),
  createdById: varchar("created_by_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document attachments
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contractId: varchar("contract_id").notNull(),
  filename: varchar("filename").notNull(),
  originalName: varchar("original_name").notNull(),
  mimeType: varchar("mime_type").notNull(),
  fileSize: integer("file_size").notNull(),
  uploadPath: varchar("upload_path").notNull(),
  organizationId: varchar("organization_id").notNull(),
  uploadedById: varchar("uploaded_by_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  contracts: many(contracts, { relationName: "CreatedByUser" }),
  assignedContracts: many(contracts, { relationName: "AssignedToUser" }),
  templates: many(templates),
  workflows: many(workflows, { relationName: "CreatedByUser" }),
  assignedWorkflows: many(workflows, { relationName: "AssignedToUser" }),
  documents: many(documents),
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  users: many(users),
  contracts: many(contracts),
  templates: many(templates),
  workflows: many(workflows),
  documents: many(documents),
}));

export const contractsRelations = relations(contracts, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [contracts.organizationId],
    references: [organizations.id],
  }),
  createdBy: one(users, {
    fields: [contracts.createdById],
    references: [users.id],
    relationName: "CreatedByUser",
  }),
  assignedTo: one(users, {
    fields: [contracts.assignedToId],
    references: [users.id],
    relationName: "AssignedToUser",
  }),
  template: one(templates, {
    fields: [contracts.templateId],
    references: [templates.id],
  }),
  workflows: many(workflows),
  documents: many(documents),
}));

export const templatesRelations = relations(templates, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [templates.organizationId],
    references: [organizations.id],
  }),
  createdBy: one(users, {
    fields: [templates.createdById],
    references: [users.id],
  }),
  contracts: many(contracts),
}));

export const workflowsRelations = relations(workflows, ({ one }) => ({
  contract: one(contracts, {
    fields: [workflows.contractId],
    references: [contracts.id],
  }),
  organization: one(organizations, {
    fields: [workflows.organizationId],
    references: [organizations.id],
  }),
  createdBy: one(users, {
    fields: [workflows.createdById],
    references: [users.id],
    relationName: "CreatedByUser",
  }),
  assignedTo: one(users, {
    fields: [workflows.assignedToId],
    references: [users.id],
    relationName: "AssignedToUser",
  }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  contract: one(contracts, {
    fields: [documents.contractId],
    references: [contracts.id],
  }),
  organization: one(organizations, {
    fields: [documents.organizationId],
    references: [organizations.id],
  }),
  uploadedBy: one(users, {
    fields: [documents.uploadedById],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContractSchema = createInsertSchema(contracts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWorkflowSchema = createInsertSchema(workflows).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

// Create a specific upsert schema that includes ID for conflict resolution
export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Organization = typeof organizations.$inferSelect;
export type Contract = typeof contracts.$inferSelect;
export type InsertContract = z.infer<typeof insertContractSchema>;
export type Template = typeof templates.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Workflow = typeof workflows.$inferSelect;
export type InsertWorkflow = z.infer<typeof insertWorkflowSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

// API Response Types
export interface Stats {
  activeContracts: number;
  pendingApprovals: number;
  signedThisMonth: number;
  avgCycleTime: number;
}

export interface ContractsResponse {
  contracts: Contract[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
