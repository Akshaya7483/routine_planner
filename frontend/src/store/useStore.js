import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { persist } from 'zustand/middleware'

export const useStore = create(
  persist(
    (set) => ({
      user: null,
      habits: [],
      login: (userData) => set((state) => ({ 
        user: { ...state.user, ...userData, yearlyFocus: state.user?.yearlyFocus || '' } 
      })),
      setYearlyFocus: (focus) => set((state) => ({ 
        user: state.user ? { ...state.user, yearlyFocus: focus } : null 
      })),
      addHabit: (habit) => set((state) => ({
        habits: [...state.habits, { ...habit, id: uuidv4(), completedDates: [] }]
      })),
      toggleHabit: (id, date) => set((state) => {
        const habits = state.habits.map((h) => {
          if (h.id === id) {
            const isCompleted = h.completedDates.includes(date)
            const newCompletedDates = isCompleted
              ? h.completedDates.filter((d) => d !== date)
              : [...h.completedDates, date]
            return { ...h, completedDates: newCompletedDates }
          }
          return h
        })
        return { habits }
      }),
      deleteHabit: (id) => set((state) => ({
        habits: state.habits.filter((h) => h.id !== id)
      })),
      updateHabit: (id, updates) => set((state) => ({
        habits: state.habits.map((h) => h.id === id ? { ...h, ...updates } : h)
      })),
      logout: () => set({ user: null, habits: [] }),
    }),
    {
      name: 'planner-storage',
    }
  )
)
