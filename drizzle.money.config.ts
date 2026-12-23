import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema/money',
  out: './drizzle/money',
  dialect: 'sqlite',
  driver: 'expo',
});
