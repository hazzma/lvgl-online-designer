import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { useWidgetStore } from './useWidgetStore.js';
import { useFlowStore } from './useFlowStore.js';

export const useProjectStore = create(
  immer((set, get) => ({
    // State
    activeProjectId: '',
    projectName: 'WatchForgeProject',
    screens: [],
    activeScreenId: '',
    activePageId: 'page-1',

    gridEnabled: false,
    magnetEnabled: false,
    editorTab: 'palette', // 'palette' | 'layers' | 'wallpapers'
    activeTool: 'select', // 'select' | 'hand' | 'rect' | 'text' | 'button' | 'arc'
    wallpaperMode: 'hybrid', // 'hybrid' (Main only) | 'full' (All pages) | 'none' (True Black AMOLED)
    bakeMode: 'auto', // 'auto' | 'hybrid'
    flashBudgetLimitKB: 8000, // 8MB default
    controlCenterConfig: {
      enabled: true,
      triggerDirection: 'swipe_down', // 'swipe_down' (Android/WearOS) | 'swipe_up' (watchOS)
    },
    isLivePreviewOpen: false,

    setIsLivePreviewOpen: (open) => set((state) => { state.isLivePreviewOpen = !!open; }),
    setEditorTab: (tab) => set((state) => { state.editorTab = tab; }),
    setActiveTool: (tool) => set((state) => { state.activeTool = tool; }),
    setWallpaperMode: (mode) => {
      set((state) => {
        state.wallpaperMode = mode;
        const screen = state.screens.find((s) => s.id === state.activeScreenId);
        if (screen) {
          screen.wallpaperMode = mode;
        }
      });
      get().pushHistory();
    },
    updateScreenWallpaperMode: (screenId, mode) => {
      set((state) => {
        state.wallpaperMode = mode;
        const screen = state.screens.find((s) => s.id === screenId);
        if (screen) {
          screen.wallpaperMode = mode;
        }
      });
      get().pushHistory();
    },
    toggleGrid: () => set((state) => { state.gridEnabled = !state.gridEnabled; }),
    toggleMagnet: () => set((state) => { state.magnetEnabled = !state.magnetEnabled; }),
    setBakeMode: (mode) => set((state) => { state.bakeMode = mode; }),
    setFlashBudgetLimitKB: (limit) => set((state) => { state.flashBudgetLimitKB = Number(limit) || 8000; }),

    setProjectName: (name) => {
      const sanitized = (name || '').trim() || 'WatchForgeProject';
      set((state) => {
        state.projectName = sanitized;
      });
      get().pushHistory();
    },

    exportProjectJson: () => {
      const state = get();
      const widgetStore = useWidgetStore.getState();
      const flowStore = useFlowStore.getState();
      let activeDevice = null;
      try {
        activeDevice = JSON.parse(localStorage.getItem('watchforge_active_device') || 'null');
      } catch (e) {}

      const projectData = {
        watchforgeVersion: '1.2.0',
        exportedAt: new Date().toISOString(),
        id: state.activeProjectId || `proj-${Date.now()}`,
        name: state.projectName || 'WatchForgeProject',
        screens: state.screens,
        activeScreenId: state.activeScreenId,
        activePageId: state.activePageId,
        bakeMode: state.bakeMode || 'auto',
        flashBudgetLimitKB: state.flashBudgetLimitKB || 8000,
        wallpaperMode: state.wallpaperMode || 'hybrid',
        controlCenterConfig: state.controlCenterConfig || { enabled: true, triggerDirection: 'swipe_down' },
        widgets: widgetStore.widgets,
        edges: flowStore.edges,
        device: activeDevice
      };

      const jsonStr = JSON.stringify(projectData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const filename = `${(state.projectName || 'watchforge_project').toLowerCase().replace(/[^a-z0-9_-]/g, '_')}.watchforge.json`;
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },

    importProjectJson: (jsonData) => {
      try {
        let proj = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
        if (!proj || (!proj.screens && !proj.widgets)) {
          throw new Error('Invalid WatchForge project JSON structure.');
        }

        const projId = proj.id || `proj-${Date.now()}`;
        const projName = proj.name || 'Imported Project';
        const screens = proj.screens || [{ id: 'screen-1', name: 'Main Screen', isRoot: true, type: 'normal', bgColor: '#000000', pages: [{ id: 'page-1', name: 'Main Page', gridX: 0, gridY: 0 }] }];
        const activeScreenId = proj.activeScreenId || screens[0]?.id || 'screen-1';
        const activePageId = proj.activePageId || screens[0]?.pages?.[0]?.id || 'page-1';
        const widgets = proj.widgets || {};
        const edges = proj.edges || [];

        set((state) => {
          state.activeProjectId = projId;
          state.projectName = projName;
          state.screens = screens;
          state.activeScreenId = activeScreenId;
          state.activePageId = activePageId;
          state.bakeMode = proj.bakeMode || 'auto';
          state.flashBudgetLimitKB = proj.flashBudgetLimitKB || 8000;
          state.controlCenterConfig = proj.controlCenterConfig || { enabled: true, triggerDirection: 'swipe_down' };

          useWidgetStore.getState().setWidgets(widgets);
          useFlowStore.getState().setEdges(edges);

          const snapshot = {
            widgets: JSON.parse(JSON.stringify(widgets)),
            screens: JSON.parse(JSON.stringify(screens)),
            activeScreenId,
            activePageId,
          };
          state.history = [snapshot];
          state.historyIndex = 0;
        });

        if (proj.device) {
          try {
            localStorage.setItem('watchforge_active_device', JSON.stringify(proj.device));
          } catch (e) {}
        }

        get().pushHistory();
        return { success: true, projectName: projName };
      } catch (err) {
        console.error('Failed to import project JSON:', err);
        return { success: false, error: err.message };
      }
    },

    // History stack for Undo/Redo
    history: [],
    historyIndex: -1,

    // Initialize project
    initProject: (name, initialScreen) => {
      const projId = `proj-${Date.now()}`;
      set((state) => {
        state.activeProjectId = projId;
        state.projectName = name;
        state.screens = [initialScreen];
        state.activeScreenId = initialScreen.id;
        state.activePageId = 'page-1';
        
        // Clear widgets and flow edges as well
        useWidgetStore.getState().clearAllWidgets();
        useFlowStore.getState().setEdges([]);
        
        // Push initial state to history directly on the draft
        const snapshot = {
          widgets: {},
          screens: [initialScreen],
          activeScreenId: initialScreen.id,
          activePageId: 'page-1',
        };
        state.history = [snapshot];
        state.historyIndex = 0;
      });

      try {
        localStorage.setItem('watchforge_active_project_id', projId);
        get().pushHistory();
      } catch (e) {}
    },

    // Load full project data
    loadProjectData: (proj) => {
      set((state) => {
        state.activeProjectId = proj.id;
        state.projectName = proj.name;
        state.screens = proj.screens;
        state.activeScreenId = proj.activeScreenId;
        state.activePageId = proj.activePageId || (proj.screens?.[0]?.pages?.[0]?.id || 'page-1');
        state.wallpaperMode = proj.wallpaperMode || (proj.screens?.[0]?.wallpaperMode || 'hybrid');

        // Restore other store attributes
        useWidgetStore.getState().setWidgets(proj.widgets || {});
        if (proj.edges) {
          useFlowStore.getState().setEdges(proj.edges || []);
        }
        
        const snapshot = {
          widgets: JSON.parse(JSON.stringify(proj.widgets || {})),
          screens: JSON.parse(JSON.stringify(proj.screens)),
          activeScreenId: proj.activeScreenId,
          activePageId: state.activePageId,
        };
        state.history = [snapshot];
        state.historyIndex = 0;
      });

      try {
        localStorage.setItem('watchforge_active_project_id', proj.id);
      } catch (e) {}
    },

    // Active Screen navigation
    setActiveScreen: (screenId) => {
      useWidgetStore.getState().selectWidget(null);
      useWidgetStore.getState().clearMultiSelect();
      set((state) => {
        state.activeScreenId = screenId;
        const screen = state.screens.find((s) => s.id === screenId);
        if (screen && screen.pages && screen.pages.length > 0) {
          state.activePageId = screen.pages[0].id;
        } else {
          state.activePageId = 'page-1';
        }
      });
    },

    setActivePageId: (pageId) => {
      useWidgetStore.getState().selectWidget(null);
      useWidgetStore.getState().clearMultiSelect();
      set((state) => {
        state.activePageId = pageId;
      });
    },

    addPageToDirection: (screenId, sourcePageId, direction) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen) return;
        if (!screen.pages) {
          screen.pages = [{ id: 'page-1', name: 'Main Page', gridX: 0, gridY: 0, widgetIds: [] }];
        }
        
        const sourcePage = screen.pages.find((p) => p.id === sourcePageId) || screen.pages[0];
        const gridX = sourcePage.gridX || 0;
        const gridY = sourcePage.gridY || 0;
        
        let targetX = gridX;
        let targetY = gridY;
        
        if (direction === 'left') targetX = gridX - 1;
        else if (direction === 'right') targetX = gridX + 1;
        else if (direction === 'top') targetY = gridY - 1;
        else if (direction === 'bottom') targetY = gridY + 1;
        
        const exists = screen.pages.some((p) => (p.gridX || 0) === targetX && (p.gridY || 0) === targetY);
        if (exists) return;
        
        const newPageId = `page-${Date.now()}`;
        screen.pages.push({
          id: newPageId,
          name: `Page (${targetX}, ${targetY})`,
          gridX: targetX,
          gridY: targetY,
          transitions: {
            left: 'scroll_left',
            right: 'scroll_right',
            top: 'scroll_up',
            bottom: 'scroll_down'
          },
          widgetIds: []
        });
        
        state.activePageId = newPageId;
      });
      get().pushHistory();
    },

    deletePage: (screenId, pageId) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen || !screen.pages || screen.pages.length <= 1) return;
        
        screen.pages = screen.pages.filter((p) => p.id !== pageId);
        if (state.activePageId === pageId) {
          state.activePageId = screen.pages[0].id;
        }
      });
      const widgetStore = useWidgetStore.getState();
      const list = widgetStore.widgets[screenId];
      if (list) {
        const deletedWidgetIds = new Set(list.filter((w) => w.pageId === pageId).map((w) => w.id));
        widgetStore.setWidgets({
          ...widgetStore.widgets,
          [screenId]: list.filter((w) => w.pageId !== pageId)
        });
        if (widgetStore.selectedWidgetId && deletedWidgetIds.has(widgetStore.selectedWidgetId)) {
          widgetStore.selectWidget(null);
        }
        if (widgetStore.selectedWidgetIds && widgetStore.selectedWidgetIds.length > 0) {
          widgetStore.selectedWidgetIds = widgetStore.selectedWidgetIds.filter((id) => !deletedWidgetIds.has(id));
        }
      }
      get().pushHistory();
    },

    updatePageTransition: (screenId, pageId, direction, animation) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen) return;
        const page = screen.pages.find((p) => p.id === pageId);
        if (page) {
          if (!page.transitions) page.transitions = {};
          page.transitions[direction] = animation;
        }
      });
      get().pushHistory();
    },

    // Add a new screen
    addScreen: (screen) => {
      set((state) => {
        state.screens.push(screen);
        state.activeScreenId = screen.id;
      });

      // Synchronize widget state outside the Immer draft
      const widgets = { ...useWidgetStore.getState().widgets };
      widgets[screen.id] = [];
      useWidgetStore.getState().setWidgets(widgets);

      // Save to history
      get().pushHistory();
    },

    // Reorder screens (drag-and-drop tab swapping / reordering)
    reorderScreens: (sourceIndex, destinationIndex) => {
      if (sourceIndex === destinationIndex || sourceIndex < 0 || destinationIndex < 0) return;
      set((state) => {
        if (sourceIndex >= state.screens.length || destinationIndex >= state.screens.length) return;
        const [movedScreen] = state.screens.splice(sourceIndex, 1);
        state.screens.splice(destinationIndex, 0, movedScreen);
      });
      get().pushHistory();
    },

    // Update screen properties
    updateScreen: (screenId, updatedFields) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (screen) {
          Object.assign(screen, updatedFields);
        }
      });
      // Save to history
      get().pushHistory();
    },

    // Set screen system role: 'standard' | 'notification_center' | 'control_center'
    setScreenRole: (screenId, role) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen) return;
        // If assigning a drawer role, clear it from any other screen to maintain uniqueness
        if (role === 'notification_center' || role === 'control_center') {
          state.screens.forEach((s) => {
            if (s.id !== screenId && s.role === role) {
              s.role = 'standard';
            }
          });
        }
        screen.role = role;
      });
      get().pushHistory();
    },

    // Set page system role: 'standard' | 'control_center' | 'notification_center'
    setPageRole: (screenId, pageId, role) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen || !screen.pages) return;
        const page = screen.pages.find((p) => p.id === pageId);
        if (!page) return;

        // Clear existing assignment if assigning a unique drawer role
        if (role === 'control_center' || role === 'notification_center') {
          state.screens.forEach((s) => {
            if (s.role === role) s.role = 'standard';
            if (Array.isArray(s.pages)) {
              s.pages.forEach((p) => {
                if ((s.id !== screenId || p.id !== pageId) && p.role === role) {
                  p.role = 'standard';
                }
              });
            }
          });
        }
        page.role = role;
      });
      get().pushHistory();
    },

    // Global Control Center configuration (triggerDirection, enabled)
    setControlCenterConfig: (configUpdates) => {
      set((state) => {
        if (!state.controlCenterConfig) {
          state.controlCenterConfig = { enabled: true, triggerDirection: 'swipe_down' };
        }
        Object.assign(state.controlCenterConfig, configUpdates);
      });
      get().pushHistory();
    },

    // Update screen scroll configuration (direction, contentHeight, contentWidth)
    updateScreenScroll: (screenId, scrollConfig) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen) return;
        if (!screen.scroll) {
          screen.scroll = { direction: 'none', snapToPage: false, pageIndicator: 'none' };
        }
        Object.assign(screen.scroll, scrollConfig);
        // Mirror contentHeight / contentWidth at screen root level for easy access
        if (scrollConfig.contentHeight !== undefined) screen.contentHeight = scrollConfig.contentHeight;
        if (scrollConfig.contentWidth !== undefined) screen.contentWidth = scrollConfig.contentWidth;
      });
      get().pushHistory();
    },

    // Update individual page properties
    updatePage: (screenId, pageId, updatedFields) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen || !screen.pages) return;
        const page = screen.pages.find((p) => p.id === pageId);
        if (page) {
          Object.assign(page, updatedFields);
        }
      });
      get().pushHistory();
    },

    // Update screen-level status bar configuration
    updateScreenStatusBarConfig: (screenId, configUpdates) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen) return;
        if (!screen.statusBarConfig) {
          screen.statusBarConfig = {
            enabled: true,
            showClock: true,
            showWifi: true,
            showBattery: true,
            showBg: true,
          };
        }
        Object.assign(screen.statusBarConfig, configUpdates);
      });
      get().pushHistory();
    },

    // Toggle status bar visibility for a specific page
    togglePageStatusBar: (screenId, pageId) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (!screen || !screen.pages) return;
        const page = screen.pages.find((p) => p.id === pageId);
        if (page) {
          page.showStatusBar = page.showStatusBar === false ? true : false;
        }
      });
      get().pushHistory();
    },

    // Wallpaper Management Functions
    addWallpaperToScreen: (screenId, wallpaperObj) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (screen) {
          if (!screen.wallpapers) screen.wallpapers = [];
          
          const isFirst = screen.wallpapers.length === 0;
          const newWallpaper = {
            id: `wp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            name: wallpaperObj.name || `wallpaper_${screen.wallpapers.length + 1}`,
            originalSrc: wallpaperObj.src,
            croppedSrc: wallpaperObj.croppedSrc || wallpaperObj.src,
            cropX: 0,
            cropY: 0,
            scale: 1.0,
            rotation: 0,
            isDefault: isFirst || !!wallpaperObj.isDefault,
          };
          
          screen.wallpapers.push(newWallpaper);
          
          if (newWallpaper.isDefault) {
            screen.bgImage = newWallpaper.croppedSrc || newWallpaper.originalSrc;
            screen.bgAssetName = newWallpaper.name;
          }
        }
      });
      get().pushHistory();
    },

    setDefaultWallpaper: (screenId, wallpaperId) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (screen && screen.wallpapers) {
          screen.wallpapers.forEach((wp) => {
            wp.isDefault = (wp.id === wallpaperId);
            if (wp.isDefault) {
              screen.bgImage = wp.croppedSrc || wp.originalSrc;
              screen.bgAssetName = wp.name;
            }
          });
        }
      });
      get().pushHistory();
    },

    updateWallpaperCrop: (screenId, wallpaperId, croppedSrc, cropX, cropY, scale, rotation = 0) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (screen && screen.wallpapers) {
          const wp = screen.wallpapers.find((w) => w.id === wallpaperId);
          if (wp) {
            if (croppedSrc) wp.croppedSrc = croppedSrc;
            if (cropX !== undefined) wp.cropX = cropX;
            if (cropY !== undefined) wp.cropY = cropY;
            if (scale !== undefined) wp.scale = scale;
            if (rotation !== undefined) wp.rotation = rotation;
            
            if (wp.isDefault && croppedSrc) {
              screen.bgImage = croppedSrc;
            }
          }
        }
      });
      get().pushHistory();
    },

    removeWallpaperFromScreen: (screenId, wallpaperId) => {
      set((state) => {
        const screen = state.screens.find((s) => s.id === screenId);
        if (screen && screen.wallpapers) {
          screen.wallpapers = screen.wallpapers.filter((w) => w.id !== wallpaperId);
          
          const defaultWp = screen.wallpapers.find((w) => w.isDefault) || screen.wallpapers[0];
          if (defaultWp) {
            defaultWp.isDefault = true;
            screen.bgImage = defaultWp.croppedSrc || defaultWp.originalSrc;
            screen.bgAssetName = defaultWp.name;
          } else {
            screen.bgImage = null;
            screen.bgAssetName = null;
          }
        }
      });
      get().pushHistory();
    },

    // Delete a screen
    deleteScreen: (screenId) => {
      set((state) => {
        state.screens = state.screens.filter((s) => s.id !== screenId);
        if (state.activeScreenId === screenId && state.screens.length > 0) {
          state.activeScreenId = state.screens[0].id;
        }
      });

      // Clean up widget associations outside the Immer draft
      const widgets = { ...useWidgetStore.getState().widgets };
      delete widgets[screenId];
      useWidgetStore.getState().setWidgets(widgets);

      // Save to history
      get().pushHistory();
    },

    // Capture state snapshot and push to history (and auto-save to localStorage)
    pushHistory: () => {
      const widgetStore = useWidgetStore.getState();
      const { screens, activeScreenId, history, historyIndex, activeProjectId, projectName } = get();

      // Create isolated deep clones of widgets and screens from committed state
      const snapshot = {
        widgets: JSON.parse(JSON.stringify(widgetStore.widgets)),
        screens: JSON.parse(JSON.stringify(screens)),
        activeScreenId: activeScreenId,
      };

      set((state) => {
        // Slice history in case we did undo and then performed a new action
        const cleanHistory = history.slice(0, historyIndex + 1);
        cleanHistory.push(snapshot);

        // Cap size to max 30 history steps to conserve memory (Problem 5 solution)
        if (cleanHistory.length > 30) {
          cleanHistory.shift();
        }

        state.history = cleanHistory;
        state.historyIndex = cleanHistory.length - 1;
      });

      // Auto-save project data to localStorage list if ID exists
      if (activeProjectId) {
        try {
          localStorage.setItem('watchforge_active_project_id', activeProjectId);
          const projList = JSON.parse(localStorage.getItem('watchforge_projects') || '[]');
          const existingIdx = projList.findIndex((p) => p.id === activeProjectId);
          
          let activeDevice = null;
          try {
            activeDevice = JSON.parse(localStorage.getItem('watchforge_active_device') || 'null');
          } catch (e) {}

          // Optimize screens for localStorage persistence to avoid 5MB quota limit
          const persisableScreens = snapshot.screens.map((s) => ({
            ...s,
            bgImage: s.bgImage,
            wallpapers: (s.wallpapers || []).map((wp) => ({
              ...wp,
              // Use croppedSrc for persistence to save MBs of quota
              originalSrc: wp.croppedSrc || wp.originalSrc,
              croppedSrc: wp.croppedSrc || wp.originalSrc,
            })),
          }));

          const projectData = {
            id: activeProjectId,
            name: projectName,
            screens: persisableScreens,
            activeScreenId: snapshot.activeScreenId,
            widgets: snapshot.widgets,
            edges: useFlowStore.getState().edges || [],
            device: activeDevice
          };
          
          if (existingIdx !== -1) {
            projList[existingIdx] = { ...projList[existingIdx], ...projectData, lastUpdated: new Date().toISOString() };
          } else {
            projList.push({ ...projectData, lastUpdated: new Date().toISOString() });
          }
          localStorage.setItem('watchforge_projects', JSON.stringify(projList));
        } catch (err) {
          console.warn('LocalStorage auto-save notice:', err);
        }
      }
    },

    // Time-travel: Undo
    undo: () => {
      const { history, historyIndex } = get();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        const snapshot = history[newIndex];
        
        set((state) => {
          state.historyIndex = newIndex;
          state.screens = snapshot.screens;
          state.activeScreenId = snapshot.activeScreenId;
        });

        // Commit widget changes to the other store
        useWidgetStore.getState().setWidgets(snapshot.widgets);
        useWidgetStore.getState().selectWidget(null);
        useWidgetStore.getState().clearMultiSelect();
      }
    },

    // Time-travel: Redo
    redo: () => {
      const { history, historyIndex } = get();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        const snapshot = history[newIndex];

        set((state) => {
          state.historyIndex = newIndex;
          state.screens = snapshot.screens;
          state.activeScreenId = snapshot.activeScreenId;
        });

        // Commit widget changes to the other store
        useWidgetStore.getState().setWidgets(snapshot.widgets);
        useWidgetStore.getState().selectWidget(null);
        useWidgetStore.getState().clearMultiSelect();
      }
    },
  }))
);
