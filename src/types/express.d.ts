import { Role } from "./roles";

declare global {
  namespace Express {
    interface Request {
      user?: { id: number | string; role: Role };
    }
  }
}
export {};
