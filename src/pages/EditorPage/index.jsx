import React, { useEffect } from 'react';
import TopBar from '../../components/TopBar';
import LeftSidebar from '../../components/LeftSidebar';
import RightPanel from '../../components/RightPanel';
import BottomBar from '../../components/BottomBar';
import WidgetCanvas from '../../components/WidgetCanvas/WidgetCanvas';
import LivePreviewModal from '../../components/LivePreviewModal.jsx';
import { useProjectStore } from '../../store/useProjectStore.js';
import { useWidgetStore } from '../../store/useWidgetStore.js';
import { useDeviceStore } from '../../store/useDeviceStore.js';

export default function EditorPage() {
  const {
    screens, initProject, activeScreenId, pushHistory, undo, redo,
    isLivePreviewOpen, setIsLivePreviewOpen,
  } = useProjectStore();
  const { selectedWidgetId, removeWidget, selectWidget } = useWidgetStore();

  // Initialize or restore active project when opening the Editor
  useEffect(() => {
    if (screens.length === 0) {
      try {
        const projList = JSON.parse(localStorage.getItem('watchforge_projects') || '[]');
        const activeProjId = localStorage.getItem('watchforge_active_project_id');
        const activeProj = projList.find((p) => p.id === activeProjId) || projList[projList.length - 1];

        if (activeProj) {
          useProjectStore.getState().loadProjectData(activeProj);
          if (activeProj.device) {
            useDeviceStore.getState().selectDevice(activeProj.device);
          }
          return;
        }
      } catch (e) {}

      initProject('WatchForgeProject', {
        id: 'screen-1',
        name: 'Home Screen',
        isRoot: true,
        type: 'normal',
        bgColor: '#000000',
        scroll: {
          direction: 'none',
          snapToPage: false,
          pageIndicator: 'none',
        },
        pages: [
          {
            id: 'page-1',
            name: 'Main Page',
            widgetIds: [],
          },
        ],
      });
    }
  }, [screens, initProject]);

  // Keyboard shortcuts: Delete/Backspace to remove selected widget, Escape to deselect, Ctrl+Z (Undo), Ctrl+Y (Redo)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept when user is typing in an input/textarea field
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      if (isCmdOrCtrl) {
        if (e.key === 'z' || e.key === 'Z') {
          e.preventDefault();
          if (e.shiftKey) {
            redo();
          } else {
            undo();
          }
          return;
        }
        if (e.key === 'y' || e.key === 'Y') {
          e.preventDefault();
          redo();
          return;
        }
        if (e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          const curSelected = useWidgetStore.getState().selectedWidgetId;
          if (curSelected) {
            useWidgetStore.getState().duplicateWidget(activeScreenId, curSelected);
            pushHistory();
          }
          return;
        }
        if (e.key === ']') {
          e.preventDefault();
          const curSelected = useWidgetStore.getState().selectedWidgetId;
          if (curSelected) {
            if (e.shiftKey) {
              useWidgetStore.getState().bringToFront(activeScreenId, curSelected);
            } else {
              useWidgetStore.getState().bringForward(activeScreenId, curSelected);
            }
            pushHistory();
          }
          return;
        }
        if (e.key === '[') {
          e.preventDefault();
          const curSelected = useWidgetStore.getState().selectedWidgetId;
          if (curSelected) {
            if (e.shiftKey) {
              useWidgetStore.getState().sendToBack(activeScreenId, curSelected);
            } else {
              useWidgetStore.getState().sendBackward(activeScreenId, curSelected);
            }
            pushHistory();
          }
          return;
        }
        if (e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          const activeWidgets = useWidgetStore.getState().widgets[activeScreenId] || [];
          const activePageId = useProjectStore.getState().activePageId;
          const pageWidgets = activeWidgets.filter(
            (w) => w.visible && (w.pageId === activePageId || w.type === 'notification_bar' || w.persistent || !w.pageId)
          );
          useWidgetStore.getState().setSelectedWidgetIds(pageWidgets.map((w) => w.id));
          return;
        }
      }

      const { selectedWidgetIds, clearMultiSelect } = useWidgetStore.getState();
      const allIdsToDelete = [...new Set([...(selectedWidgetIds || []), selectedWidgetId].filter(Boolean))];

      if ((e.key === 'Delete' || e.key === 'Backspace') && allIdsToDelete.length > 0) {
        allIdsToDelete.forEach((id) => removeWidget(activeScreenId, id));
        selectWidget(null);
        clearMultiSelect();
        pushHistory();
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        const delta = e.shiftKey ? -90 : 90;
        useWidgetStore.getState().rotateSelectedWidgets(activeScreenId, delta);
        pushHistory();
        return;
      }

      if (e.key === 'Escape') {
        selectWidget(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedWidgetId, activeScreenId, removeWidget, selectWidget, pushHistory, undo, redo]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-black text-white">
      {/* 1. Header Navigation */}
      <TopBar />

      {/* 2. Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left widget palette */}
        <LeftSidebar />

        {/* Center active design canvas */}
        <main className="flex-1 flex bg-[#070709] relative overflow-auto p-4">
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e1e24_1px,transparent_1.2px)] bg-[size:24px_24px] pointer-events-none" />
          
          <div className="m-auto z-10 p-6 flex items-center justify-center min-w-max min-h-max">
            {screens.length > 0 && <WidgetCanvas />}
          </div>
        </main>

        {/* Right widget property panel */}
        <RightPanel />
      </div>

      {/* 3. Footer screen toolbar */}
      <BottomBar />

      {/* 4. Realistic Smartwatch Hardware Live Preview */}
      {isLivePreviewOpen && <LivePreviewModal onClose={() => setIsLivePreviewOpen(false)} />}
    </div>
  );
}


