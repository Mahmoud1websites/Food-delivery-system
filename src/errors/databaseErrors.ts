import { AppError } from './AppError';
import { ErrorCodes } from './errorCodes';

/** Shape of errors thrown by `pg` (node-postgres). */
export interface PostgresError {
  code: string;
  message: string;
  detail?: string;
  constraint?: string;
  column?: string;
  table?: string;
}

/**
 * Friendly messages for every foreign key in our ERD.
 * Used when an INSERT/UPDATE points to a row that does not exist.
 */
const FOREIGN_KEY_MESSAGES: Record<string, { field: string; message: string }> = {
  fk_orders_customer_id_users: { field: 'customer_id', message: 'Customer does not exist' },
  fk_orders_restaurant_id_restaurants: { field: 'restaurant_id', message: 'Restaurant does not exist' },
  fk_orders_address_id_addresses: { field: 'address_id', message: 'Address does not exist' },
  fk_order_items_order_id_orders: { field: 'order_id', message: 'Order does not exist' },
  fk_order_items_menu_item_id_menu_items: { field: 'menu_item_id', message: 'Menu item does not exist' },
  fk_payments_order_id_orders: { field: 'order_id', message: 'Order does not exist' },
  fk_deliveries_order_id_orders: { field: 'order_id', message: 'Order does not exist' },
  fk_deliveries_driver_id_users: { field: 'driver_id', message: 'Driver does not exist' },
  fk_driver_locations_driver_id_users: { field: 'driver_id', message: 'Driver does not exist' },
  fk_addresses_user_id_users: { field: 'user_id', message: 'User does not exist' },
  fk_menu_items_restaurant_id_restaurants: { field: 'restaurant_id', message: 'Restaurant does not exist' },
  fk_menu_items_category_id_categories: { field: 'category_id', message: 'Category does not exist' },
  fk_categories_restaurant_id_restaurants: { field: 'restaurant_id', message: 'Restaurant does not exist' },
};

/**
 * Friendly messages for UNIQUE constraints.
 * Add the names your team uses in the migration (Postgres default is <table>_<column>_key).
 */
const UNIQUE_MESSAGES: Record<string, string> = {
  users_email_key: 'Email is already registered',
  users_phone_key: 'Phone number is already registered',
};

const KEY_DETAIL = /Key \(([^)]+)\)=/;
const REFERENCED_FROM = /still referenced from table "([^"]+)"/;
const SQLSTATE = /^[0-9A-Z]{5}$/;

const humanize = (name: string): string => name.replace(/_/g, ' ');

export function isPostgresError(err: unknown): err is PostgresError {
  if (typeof err !== 'object' || err === null) return false;
  const code = (err as { code?: unknown }).code;
  // SQLSTATE codes are 5 chars and contain a digit (excludes Node codes like "EPIPE")
  return typeof code === 'string' && SQLSTATE.test(code) && /\d/.test(code);
}

const CONNECTION_ERROR_CODES = new Set(['ECONNREFUSED', 'ECONNRESET', 'ENOTFOUND', 'ETIMEDOUT', 'EHOSTUNREACH']);

/** Database unreachable (server down, wrong host, pool timeout, ...). */
export function isConnectionError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const { code, message } = err as { code?: unknown; message?: unknown };
  if (typeof code === 'string' && CONNECTION_ERROR_CODES.has(code)) return true;
  return typeof message === 'string' && message.includes('timeout exceeded when trying to connect');
}

/** Converts a raw PostgreSQL error into an AppError with the right status code. */
export function mapDatabaseError(err: PostgresError): AppError {
  switch (err.code) {
    // unique_violation -> e.g. email already used
    case '23505': {
      const field = err.detail?.match(KEY_DETAIL)?.[1];
      const message =
        (err.constraint && UNIQUE_MESSAGES[err.constraint]) ||
        (field ? `A record with this ${humanize(field)} already exists` : 'Duplicate value');
      return new AppError(message, 409, ErrorCodes.DUPLICATE_ENTRY, field ? [{ field, message }] : undefined);
    }

    // foreign_key_violation
    case '23503': {
      // DELETE/UPDATE of a row that other rows still point to (e.g. deleting a restaurant that has orders)
      const referencedFrom = err.detail?.match(REFERENCED_FROM)?.[1];
      if (referencedFrom) {
        return new AppError(
          `This record cannot be deleted or changed because it is still used by ${humanize(referencedFrom)}`,
          409,
          ErrorCodes.RESOURCE_IN_USE,
        );
      }
      // INSERT/UPDATE pointing to a row that doesn't exist (e.g. order with unknown restaurant_id)
      const known = err.constraint ? FOREIGN_KEY_MESSAGES[err.constraint] : undefined;
      const field = known?.field ?? err.detail?.match(KEY_DETAIL)?.[1];
      const message = known?.message ?? 'Referenced record does not exist';
      return new AppError(message, 400, ErrorCodes.INVALID_REFERENCE, field ? [{ field, message }] : undefined);
    }

    // not_null_violation
    case '23502': {
      const field = err.column;
      const message = field ? `${humanize(field)} is required` : 'A required field is missing';
      return new AppError(message, 400, ErrorCodes.VALIDATION_ERROR, field ? [{ field, message }] : undefined);
    }

    // check_violation (e.g. quantity > 0, price >= 0)
    case '23514':
      return new AppError(
        err.constraint ? `Value violates the rule "${err.constraint}"` : 'Value violates a database rule',
        400,
        ErrorCodes.VALIDATION_ERROR,
      );

    case '22P02': // invalid_text_representation, e.g. "abc" for a BIGINT
      return new AppError('Invalid input value format', 400, ErrorCodes.BAD_REQUEST);
    case '22001': // string_data_right_truncation, e.g. name longer than VARCHAR(120)
      return new AppError('A value is too long for its field', 400, ErrorCodes.VALIDATION_ERROR);
    case '22003': // numeric_value_out_of_range, e.g. price too big for NUMERIC(10,2)
      return new AppError('A numeric value is out of range', 400, ErrorCodes.VALIDATION_ERROR);
    case '22007': // invalid_datetime_format
    case '22008': // datetime_field_overflow
      return new AppError('Invalid date/time value', 400, ErrorCodes.VALIDATION_ERROR);

    case '40001': // serialization_failure
    case '40P01': // deadlock_detected
      return new AppError(
        'The request conflicted with another operation, please retry',
        409,
        ErrorCodes.TRANSACTION_CONFLICT,
      );

    case '57014': // query_canceled (statement timeout)
    case '53300': // too_many_connections
    case '57P01': // admin_shutdown
    case '57P03': // cannot_connect_now
      return new AppError('Database is temporarily unavailable', 503, ErrorCodes.SERVICE_UNAVAILABLE);

    default:
      if (err.code.startsWith('08')) {
        // connection_exception class
        return new AppError('Database connection error', 503, ErrorCodes.SERVICE_UNAVAILABLE);
      }
      // 42P01 undefined_table, 42703 undefined_column, 42601 syntax_error ... = bugs in our SQL
      return new AppError('A database error occurred', 500, ErrorCodes.DATABASE_ERROR, undefined, false);
  }
}
