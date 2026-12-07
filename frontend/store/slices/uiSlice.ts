
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  sidebarOpen: boolean;
  mobileSidebarOpen: boolean;
  notificationPanelOpen: boolean;
  isLoading: boolean;
}

const initialState: UIState = {
  sidebarOpen: true,
  mobileSidebarOpen: false,
  notificationPanelOpen: false,
  isLoading: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },

    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },

    toggleMobileSidebar: (state) => {
      state.mobileSidebarOpen = !state.mobileSidebarOpen;
    },

    setMobileSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileSidebarOpen = action.payload;
    },

    toggleNotificationPanel: (state) => {
      state.notificationPanelOpen = !state.notificationPanelOpen;
    },

    setNotificationPanelOpen: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.notificationPanelOpen = action.payload;
    },

    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    resetUI: () => initialState,
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleMobileSidebar,
  setMobileSidebarOpen,
  toggleNotificationPanel,
  setNotificationPanelOpen,
  setGlobalLoading,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
