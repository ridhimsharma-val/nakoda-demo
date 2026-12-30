import type { BullionProvider as BullionProviderType, useBullion as useBullionType } from '../context/BullionContext.tsx';

type BullionStore = ReturnType<typeof useBullionType>;

export interface LiveGoldRateHook extends BullionStore {
  secondsAgo: number;
  updatedLabel: string;
}

export function useLiveGoldRate(): LiveGoldRateHook;
export declare const BullionProvider: typeof BullionProviderType;
export declare const useBullion: typeof useBullionType;
export default useLiveGoldRate;
