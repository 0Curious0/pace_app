import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema/progress',
  out: './drizzle/progress',
  dialect: 'sqlite',
  driver: 'expo',
});
