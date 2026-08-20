import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../lib/auth";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export interface AuthenticatedRequest extends Request {
  userId?: number;
  userRole?: string;
  userEmail?: string;
  userName?: string;
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized: Please log in" });
    return;
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }

  // Verify user still exists and is not disabled in database
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId));
  if (!user) {
    res.status(401).json({ error: "User account no longer exists" });
    return;
  }

  if (user.status === "disabled") {
    res.status(403).json({ error: "Account has been suspended by administration. Please contact support." });
    return;
  }

  const authReq = req as AuthenticatedRequest;
  authReq.userId = user.id;
  authReq.userRole = user.role;
  authReq.userEmail = user.email;
  authReq.userName = user.name;
  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, () => {
    const authReq = req as AuthenticatedRequest;
    if (authReq.userRole !== "admin") {
      res.status(403).json({ error: "Forbidden: Administrator access required" });
      return;
    }
    next();
  });
}

export async function requireSeller(req: Request, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, () => {
    const authReq = req as AuthenticatedRequest;
    if (authReq.userRole !== "seller" && authReq.userRole !== "admin") {
      res.status(403).json({ error: "Forbidden: Seller access required" });
      return;
    }
    next();
  });
}

export async function requireAdminOrSeller(req: Request, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, () => {
    const authReq = req as AuthenticatedRequest;
    if (authReq.userRole !== "admin" && authReq.userRole !== "seller") {
      res.status(403).json({ error: "Forbidden: Authorized access required" });
      return;
    }
    next();
  });
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const payload = verifyToken(token);
    if (payload) {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId));
      if (user && user.status !== "disabled") {
        const authReq = req as AuthenticatedRequest;
        authReq.userId = user.id;
        authReq.userRole = user.role;
        authReq.userEmail = user.email;
        authReq.userName = user.name;
      }
    }
  }
  next();
}
