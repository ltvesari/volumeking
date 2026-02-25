import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../lib/supabase';

export const useStore = create((set, get) => ({
  clients: [],
  workouts: [],
  isLoading: true,

  fetchData: async () => {
    set({ isLoading: true });
    try {
      const { data: clientsData, error: clientsError } = await supabase.from('clients').select('*');
      if (clientsError) throw clientsError;

      const { data: workoutsData, error: workoutsError } = await supabase.from('workouts').select('*');
      if (workoutsError) throw workoutsError;

      const mappedWorkouts = (workoutsData || []).map(w => ({
        ...w,
        clientId: w.client_id
      }));

      set({ clients: clientsData || [], workouts: mappedWorkouts, isLoading: false });
    } catch (error) {
      console.error('Error fetching data:', error);
      set({ isLoading: false });
    }
  },

  addClient: async (clientData) => {
    const newClient = { ...clientData, id: uuidv4(), created_at: new Date().toISOString() };
    set((state) => ({ clients: [...state.clients, newClient] }));

    const { error } = await supabase.from('clients').insert([newClient]);
    if (error) {
      console.error('Error adding client:', error);
      set((state) => ({ clients: state.clients.filter(c => c.id !== newClient.id) }));
    }
  },

  updateClient: async (id, updatedData) => {
    set((state) => ({ clients: state.clients.map(c => c.id === id ? { ...c, ...updatedData } : c) }));
    const { error } = await supabase.from('clients').update(updatedData).eq('id', id);
    if (error) console.error('Error updating client:', error);
  },

  deleteClient: async (id) => {
    set((state) => ({
      clients: state.clients.filter(c => c.id !== id),
      workouts: state.workouts.filter(w => w.clientId !== id)
    }));
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) console.error('Error deleting client:', error);
  },

  calculateWorkoutVolume: (workout) => {
    if (!workout || !workout.rows) return 0;
    return workout.rows.reduce((total, row) => total + (row.reps * row.weight), 0);
  },

  activeSession: null,

  startSession: (clientId) => set({
    activeSession: {
      id: uuidv4(),
      clientId,
      date: new Date().toISOString().split('T')[0],
      rows: []
    }
  }),

  addRowToSession: (exerciseName, weight, reps) => set((state) => {
    if (!state.activeSession) return state;
    return {
      activeSession: { ...state.activeSession, rows: [...state.activeSession.rows, { id: uuidv4(), exerciseName, weight: Number(weight), reps: Number(reps) }] }
    };
  }),

  deleteRowFromSession: (rowId) => set((state) => {
    if (!state.activeSession) return state;
    return {
      activeSession: { ...state.activeSession, rows: state.activeSession.rows.filter(r => r.id !== rowId) }
    };
  }),

  finishSession: async () => {
    const { activeSession, workouts } = get();
    if (!activeSession) return;

    const dbWorkout = {
      id: activeSession.id,
      client_id: activeSession.clientId,
      date: activeSession.date,
      rows: activeSession.rows,
      intensity_multiplier: 1.0
    };

    const stateWorkout = { ...activeSession };

    set({ workouts: [...workouts, stateWorkout], activeSession: null });

    const { error } = await supabase.from('workouts').insert([dbWorkout]);
    if (error) console.error('Error saving workout:', error);
  },

  cancelSession: () => set({ activeSession: null })
}));
