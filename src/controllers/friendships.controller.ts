import type { NextFunction, Response } from "express";

import { FriendshipsService } from "../services/friendships.service";
import type { AuthedRequest } from "../types/middleware.type";
import { idParamSchema, sendRequestSchema } from "../validations/friendships.validation";

export class FriendshipsController {
  constructor(private service = new FriendshipsService()) {}

  sendRequest = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const meId = req.user!.id;
      const body = sendRequestSchema.parse(req.body);
      const created = await this.service.sendRequest(meId, body.userId);
      return res.status(201).json({
        id: created.id,
        status: created.status,
        createdAt: created.createdAt,
      });
    } catch (e) {
      next(e);
    }
  };

  incoming = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const meId = req.user!.id;
      const list = await this.service.listIncoming(meId);
      return res.json({ items: list });
    } catch (e) {
      next(e);
    }
  };

  outgoing = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const meId = req.user!.id;
      const list = await this.service.listOutgoing(meId);
      return res.json({ items: list });
    } catch (e) {
      next(e);
    }
  };

  accept = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const meId = req.user!.id;
      const { id } = idParamSchema.parse(req.params);
      const saved = await this.service.accept(meId, id);
      return res.json({
        id: saved.id,
        status: saved.status,
        updatedAt: saved.updatedAt,
      });
    } catch (e) {
      next(e);
    }
  };

  decline = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const meId = req.user!.id;
      const { id } = idParamSchema.parse(req.params);
      const saved = await this.service.decline(meId, id);
      return res.json({
        id: saved.id,
        status: saved.status,
        updatedAt: saved.updatedAt,
      });
    } catch (e) {
      next(e);
    }
  };

  friends = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const meId = req.user!.id;
      const list = await this.service.listFriends(meId);
      return res.json({ items: list });
    } catch (e) {
      next(e);
    }
  };
}
