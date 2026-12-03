import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { signToken } from "../../utils/jwt";

// users(id, full_name, email, phone, password_hash, role)
const PUBLIC_COLUMNS = "id, full_name, email, phone, role";

export const registerUser = async (full_name: string, email: string, phone: string, password: string) => {
  const exists = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
  if (exists.rowCount) throw new AppError(409, "Email is already registered");

  const hash = await bcrypt.hash(password, 12);
  // role is never taken from the client; new accounts are always 'customer'
  const { rows } = await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, 'customer') RETURNING ${PUBLIC_COLUMNS}`,
    [full_name, email, phone, hash]
  );
  return rows[0];
};

export const loginUser = async (email: string, password: string) => {
  const { rows } = await pool.query(`SELECT ${PUBLIC_COLUMNS}, password_hash FROM users WHERE email = $1`, [email]);
  const user = rows[0];
  // same message for unknown email / wrong password (no user enumeration)
  if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError(401, "Invalid email or password");
  }
  const { password_hash, ...safeUser } = user;
  return { user: safeUser, token: signToken({ id: user.id, role: user.role }) };
};

export const getUserById = async (id: number | string) => {
  const { rows } = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  if (!rows[0]) throw new AppError(404, "User not found");
  return rows[0];
};
