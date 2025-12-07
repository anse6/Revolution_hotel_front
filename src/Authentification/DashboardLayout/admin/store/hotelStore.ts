// stores/hotelStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface HotelState {
  hotelLogo: string | null;
  hotelName: string | null;
  setHotelLogo: (logo: string | null) => void;
  setHotelName: (name: string | null) => void;
  clearHotelData: () => void;
}

export const useHotelStore = create<HotelState>()(
  persist(
    (set) => ({
      hotelLogo: null,
      hotelName: null,
      setHotelLogo: (logo) => set({ hotelLogo: logo }),
      setHotelName: (name) => set({ hotelName: name }),
      clearHotelData: () => set({ hotelLogo: null, hotelName: null }),
    }),
    {
      name: 'hotel-storage', 
    }
  )
);