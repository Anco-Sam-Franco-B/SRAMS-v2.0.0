import { create } from "zustand";

const useStudentPinStore = create((set) => ({
  student: null,
  isPinAuthenticated: false,

  setStudent: (student) =>
    set({ student, isPinAuthenticated: !!student }),
  clearStudent: () =>
    set({ student: null, isPinAuthenticated: false }),
}));

export default useStudentPinStore;
