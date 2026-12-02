import { Router, Request, Response } from "express";
import { z, ZodObject, ZodRawShape } from "zod";
import { pool } from "../../config/db";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { authenticate, authorize } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import { paginatedResponse } from "../../utils/pagination";
import { Role } from "../../types/roles";

export interface CrudConfig<S extends ZodObject<ZodRawShape>> {
  table: string;                 // DB table name
  schema: S;                     // zod schema of writable columns (create body)
  idColumn?: string;             // default "id"
  idType?: "int" | "uuid";       // default "int"
  select?: string[];             // columns returned (default *). Use this to hide sensitive columns
  searchColumns?: string[];      // columns used by ?search=
  sortable?: string[];           // extra columns allowed in ?sortBy=
  readRoles?: Role[];            // who can GET (default: any authenticated user)
  writeRoles?: Role[];           // who can POST/PUT/DELETE (default: admin)
}

// NOTE: table/column names come from this developer-written config only (never from the client),
// all VALUES are passed as $n parameters -> no SQL injection.
export function createCrudRouter<S extends ZodObject<ZodRawShape>>(cfg: CrudConfig<S>) {
  const { table, schema, idColumn = "id", idType = "int" } = cfg;
  const writeRoles = cfg.writeRoles ?? ["admin"];
  const selectList = cfg.select?.map((c) => `"${c}"`).join(", ") ?? "*";

  const idSchema = idType === "uuid" ? z.string().uuid() : z.coerce.number().int().positive();
  const paramsSchema = z.object({ id: idSchema });
  const sortFields = [idColumn, ...(cfg.sortable ?? [])] as [string, ...string[]];
  const listQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().max(100).optional(),
    sortBy: z.enum(sortFields).default(idColumn),
    order: z.enum(["asc", "desc"]).default("asc"),
  });
  const updateSchema = schema
    .partial()
    .refine((v) => Object.keys(v).length > 0, { message: "At least one field is required" });

  const router = Router();
  const readGuards = cfg.readRoles ? [authenticate, authorize(...cfg.readRoles)] : [authenticate];
  const writeGuards = [authenticate, authorize(...writeRoles)];

  router.get(
    "/",
    ...readGuards,
    validate({ query: listQuery }),
    asyncHandler(async (req: Request, res: Response) => {
      const { page, limit, search, sortBy, order } = req.query as unknown as z.infer<typeof listQuery>;
      const params: unknown[] = [];
      let where = "";
      if (search && cfg.searchColumns?.length) {
        params.push(`%${search}%`);
        where = "WHERE " + cfg.searchColumns.map((c) => `"${c}"::text ILIKE $1`).join(" OR ");
      }
      const count = await pool.query(`SELECT COUNT(*) FROM "${table}" ${where}`, params);
      const { rows } = await pool.query(
        `SELECT ${selectList} FROM "${table}" ${where}
         ORDER BY "${sortBy}" ${order === "desc" ? "DESC" : "ASC"}
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, (page - 1) * limit]
      );
      res.json(paginatedResponse(rows, Number(count.rows[0].count), page, limit));
    })
  );

  router.get(
    "/:id",
    ...readGuards,
    validate({ params: paramsSchema }),
    asyncHandler(async (req: Request, res: Response) => {
      const { rows } = await pool.query(`SELECT ${selectList} FROM "${table}" WHERE "${idColumn}" = $1`, [req.params.id]);
      if (!rows[0]) throw new AppError(404, `${table} record not found`);
      res.json({ success: true, data: rows[0] });
    })
  );

  router.post(
    "/",
    ...writeGuards,
    validate({ body: schema }),
    asyncHandler(async (req: Request, res: Response) => {
      const keys = Object.keys(req.body);
      const cols = keys.map((k) => `"${k}"`).join(", ");
      const placeholders = keys.map((_, i) => `$${i + 1}`).join(", ");
      const { rows } = await pool.query(
        `INSERT INTO "${table}" (${cols}) VALUES (${placeholders}) RETURNING ${selectList}`,
        keys.map((k) => req.body[k])
      );
      res.status(201).json({ success: true, data: rows[0] });
    })
  );

  router.put(
    "/:id",
    ...writeGuards,
    validate({ params: paramsSchema, body: updateSchema }),
    asyncHandler(async (req: Request, res: Response) => {
      const keys = Object.keys(req.body);
      const sets = keys.map((k, i) => `"${k}" = $${i + 1}`).join(", ");
      const { rows } = await pool.query(
        `UPDATE "${table}" SET ${sets} WHERE "${idColumn}" = $${keys.length + 1} RETURNING ${selectList}`,
        [...keys.map((k) => req.body[k]), req.params.id]
      );
      if (!rows[0]) throw new AppError(404, `${table} record not found`);
      res.json({ success: true, data: rows[0] });
    })
  );

  router.delete(
    "/:id",
    ...writeGuards,
    validate({ params: paramsSchema }),
    asyncHandler(async (req: Request, res: Response) => {
      const result = await pool.query(`DELETE FROM "${table}" WHERE "${idColumn}" = $1`, [req.params.id]);
      if (!result.rowCount) throw new AppError(404, `${table} record not found`);
      res.json({ success: true, message: "Deleted successfully" });
    })
  );

  return router;
}
