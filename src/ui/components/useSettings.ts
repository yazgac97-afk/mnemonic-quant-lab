import { useAppState } from '../../core/store';
export const useSettings = () => useAppState((s) => s.settings);
