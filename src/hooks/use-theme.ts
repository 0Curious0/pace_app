import { AppTheme } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

/** Return the active `AppTheme` (`moneyLight`, `moneyDark`, `progressLight`, or `progressDark`). */
export function useTheme(): AppTheme {
  return useAppContext().theme;
}
