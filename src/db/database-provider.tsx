import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import moneyMigrations from '../../drizzle/money/migrations';
import progressMigrations from '../../drizzle/progress/migrations';
import { moneyDb, progressDb } from './database';

/**
 * Applies pending migrations to both databases before rendering children.
 * Drizzle records applied migrations in each database, so this is a no-op after the first launch
 * and picks up new migration files after an app update.
 */
export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const money = useMigrations(moneyDb, moneyMigrations);
  const progress = useMigrations(progressDb, progressMigrations);

  const error = money.error ?? progress.error;
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Database setup failed</Text>
        <Text style={styles.message}>{error.message}</Text>
      </View>
    );
  }

  if (!money.success || !progress.success) {
    return null;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
  },
});
