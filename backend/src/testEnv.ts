import { config } from 'dotenv';

config();

process.env.DATABASE_URL = 'file:./test.db';
if (!process.env.JWT_ACCESS_SECRET) {
  process.env.JWT_ACCESS_SECRET = 'test_access_secret_must_be_at_least_24_chars';
}
if (!process.env.JWT_REFRESH_SECRET) {
  process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_must_be_at_least_24_chars';
}
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'test';
}
if (!process.env.STAFF_BOOTSTRAP_SECRET) {
  process.env.STAFF_BOOTSTRAP_SECRET = 'test_staff_bootstrap_secret_24_chars';
}
