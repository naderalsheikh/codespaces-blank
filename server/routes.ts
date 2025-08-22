import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { requireOrganization } from "./middlewares/requireOrganization";
import { asyncHandler } from "./middlewares/asyncHandler";
import { setupAuth, isAuthenticated } from "./replitAuth";
import multer from "multer";
import path from "path";
import fs from "fs";
import { insertContractSchema, insertTemplateSchema, insertWorkflowSchema } from "@shared/schema";

// Configure multer for file uploads. The upload directory is created on demand.
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Read upload limits and allowed file types from environment variables.
const maxFileSize = (() => {
  const envLimit = process.env.MAX_FILE_SIZE;
  if (envLimit) {
    const parsed = parseInt(envLimit, 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      return parsed;
    }
  }
  // default to 10MB when unspecified
  return 10 * 1024 * 1024;
})();
const allowedUploadTypes = (() => {
  const envTypes = process.env.ALLOWED_FILE_TYPES;
  const list = envTypes ? envTypes.split(",") : [".pdf", ".doc", ".docx", ".txt"];
  return list.map((t) => t.trim().toLowerCase()).filter(Boolean);
})();

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
    },
  }),
  limits: {
    fileSize: maxFileSize,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedUploadTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(
        `Invalid file type. Allowed types: ${allowedUploadTypes.join(", ")}.`,
      ));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user) {
        // Include organization info
        let organization = null;
        if (user.organizationId) {
          organization = await storage.getOrganization(user.organizationId);
        }
        
        res.json({ ...user, organization });
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Contract routes
  app.get(
    "/api/contracts",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const { search, status, assignedToId, page = "1", limit = "20" } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        const organizationId = req.orgId;

        const result = await storage.getContracts(organizationId, {
          search: search as string,
          status: status as string,
          assignedToId: assignedToId as string,
          limit: parseInt(limit),
          offset,
        });

        res.json({
          contracts: result.contracts,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: result.total,
            totalPages: Math.ceil(result.total / parseInt(limit)),
          },
        });
      } catch (error) {
        console.error("Error fetching contracts:", error);
        res.status(500).json({ message: "Failed to fetch contracts" });
      }
    },
  );

  app.get(
    "/api/contracts/:id",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const contract = await storage.getContract(req.params.id);
        if (!contract) {
          return res.status(404).json({ message: "Contract not found" });
        }
        // Ensure the contract belongs to the current organisation
        if (contract.organizationId !== req.orgId) {
          return res.status(403).json({ message: "Access denied" });
        }
        res.json(contract);
      } catch (error) {
        console.error("Error fetching contract:", error);
        res.status(500).json({ message: "Failed to fetch contract" });
      }
    },
  );

  app.post(
    "/api/contracts",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const userId = req.user.claims.sub;
        // organisationId set by middleware
        const contractData = insertContractSchema.parse({
          ...req.body,
          organizationId: req.orgId,
          createdById: userId,
        });
        const contract = await storage.createContract(contractData);
        res.status(201).json(contract);
      } catch (error) {
        console.error("Error creating contract:", error);
        res.status(500).json({ message: "Failed to create contract" });
      }
    },
  );

  app.patch(
    "/api/contracts/:id",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const contract = await storage.getContract(req.params.id);
        if (!contract || contract.organizationId !== req.orgId) {
          return res.status(403).json({ message: "Access denied" });
        }
        const updatedContract = await storage.updateContract(req.params.id, req.body);
        res.json(updatedContract);
      } catch (error) {
        console.error("Error updating contract:", error);
        res.status(500).json({ message: "Failed to update contract" });
      }
    },
  );

  app.delete(
    "/api/contracts/:id",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const contract = await storage.getContract(req.params.id);
        if (!contract || contract.organizationId !== req.orgId) {
          return res.status(403).json({ message: "Access denied" });
        }
        await storage.deleteContract(req.params.id);
        res.status(204).send();
      } catch (error) {
        console.error("Error deleting contract:", error);
        res.status(500).json({ message: "Failed to delete contract" });
      }
    },
  );

  // Dashboard stats
  app.get(
    "/api/dashboard/stats",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const stats = await storage.getContractStats(req.orgId);
        res.json(stats);
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        res.status(500).json({ message: "Failed to fetch dashboard stats" });
      }
    },
  );

  // Template routes
  app.get(
    "/api/templates",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const templates = await storage.getTemplates(req.orgId);
        res.json(templates);
      } catch (error) {
        console.error("Error fetching templates:", error);
        res.status(500).json({ message: "Failed to fetch templates" });
      }
    },
  );

  app.post(
    "/api/templates",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const userId = req.user.claims.sub;
        const templateData = insertTemplateSchema.parse({
          ...req.body,
          organizationId: req.orgId,
          createdById: userId,
        });
        const template = await storage.createTemplate(templateData);
        res.status(201).json(template);
      } catch (error) {
        console.error("Error creating template:", error);
        res.status(500).json({ message: "Failed to create template" });
      }
    },
  );

  // Workflow routes
  app.get(
    "/api/workflows",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const { contractId } = req.query;
        const workflows = await storage.getWorkflows(req.orgId, contractId as string);
        res.json(workflows);
      } catch (error) {
        console.error("Error fetching workflows:", error);
        res.status(500).json({ message: "Failed to fetch workflows" });
      }
    },
  );

  app.post(
    "/api/workflows",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const userId = req.user.claims.sub;
        const workflowData = insertWorkflowSchema.parse({
          ...req.body,
          organizationId: req.orgId,
          createdById: userId,
        });
        const workflow = await storage.createWorkflow(workflowData);
        res.status(201).json(workflow);
      } catch (error) {
        console.error("Error creating workflow:", error);
        res.status(500).json({ message: "Failed to create workflow" });
      }
    },
  );

  // Document upload routes
  app.post(
    "/api/contracts/:contractId/documents",
    isAuthenticated,
    requireOrganization,
    upload.single("document"),
    async (req: any, res) => {
      try {
        const contract = await storage.getContract(req.params.contractId);
        if (!contract || contract.organizationId !== req.orgId) {
          return res.status(403).json({ message: "Access denied" });
        }
        if (!req.file) {
          return res.status(400).json({ message: "No file uploaded" });
        }
        const document = await storage.createDocument({
          contractId: req.params.contractId,
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          fileSize: req.file.size,
          uploadPath: req.file.path,
          organizationId: req.orgId,
          uploadedById: req.user.claims.sub,
        });
        res.status(201).json(document);
      } catch (error) {
        console.error("Error uploading document:", error);
        res.status(500).json({ message: "Failed to upload document" });
      }
    },
  );

  app.get(
    "/api/contracts/:contractId/documents",
    isAuthenticated,
    requireOrganization,
    async (req: any, res) => {
      try {
        const contract = await storage.getContract(req.params.contractId);
        if (!contract || contract.organizationId !== req.orgId) {
          return res.status(403).json({ message: "Access denied" });
        }
        const documents = await storage.getDocuments(req.params.contractId);
        res.json(documents);
      } catch (error) {
        console.error("Error fetching documents:", error);
        res.status(500).json({ message: "Failed to fetch documents" });
      }
    },
  );

  // Organization setup (for new users)
  app.post("/api/organizations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.organizationId) {
        return res.status(400).json({ message: "User already has an organization" });
      }

      const { name } = req.body;
      if (!name) {
        return res.status(400).json({ message: "Organization name is required" });
      }

      const organization = await storage.createOrganization({
        name,
        subdomain: name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        subscriptionPlan: 'BASIC',
      });

      // Update user with organization ID and admin role
      await storage.upsertUser({
        id: userId,
        email: user?.email || null,
        firstName: user?.firstName || null,
        lastName: user?.lastName || null,
        profileImageUrl: user?.profileImageUrl || null,
        organizationId: organization.id,
        role: 'ADMIN',
        isActive: true,
      });

      res.status(201).json(organization);
    } catch (error) {
      console.error("Error creating organization:", error);
      res.status(500).json({ message: "Failed to create organization" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
