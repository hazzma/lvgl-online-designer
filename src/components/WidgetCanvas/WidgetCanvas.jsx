import React, { useRef, useEffect, useState, Component } from 'react';
import { Stage, Layer, Rect, Text, Group, Transformer, Line, Image as KonvaImage } from 'react-konva';
import { useWidgetStore } from '../../store/useWidgetStore.js';
import { useProjectStore } from '../../store/useProjectStore.js';
import { useDeviceStore } from '../../store/useDeviceStore.js';
import { getDefaultProps, getDefaultSize, getDefaultStates } from '../../utils/widgetDefaults.js';
import { WIDGET_PACKAGES } from '../../data/widgetPackages.js';
import AlignmentToolbar from '../AlignmentToolbar.jsx';
import CanvasToolbar from '../CanvasToolbar.jsx';
import TextWidget from '../WidgetRenderer/TextWidget';
import RectWidget from '../WidgetRenderer/RectWidget';
import ButtonWidget from '../WidgetRenderer/ButtonWidget';
import ClockWidget from '../WidgetRenderer/ClockWidget';
import ClockHourWidget from '../WidgetRenderer/ClockHourWidget';
import ClockMinuteWidget from '../WidgetRenderer/ClockMinuteWidget';
import ClockSeparatorWidget from '../WidgetRenderer/ClockSeparatorWidget';
import DateWidget from '../WidgetRenderer/DateWidget';
import NotificationBarWidget from '../WidgetRenderer/NotificationBarWidget';
import TextAreaWidget from '../WidgetRenderer/TextAreaWidget';
import KeyboardWidget from '../WidgetRenderer/KeyboardWidget';
import ImageWidget from '../WidgetRenderer/ImageWidget';
import SliderWidget from '../WidgetRenderer/SliderWidget';
import SwitchWidget from '../WidgetRenderer/SwitchWidget';
import ArcWidget from '../WidgetRenderer/ArcWidget';
import ActivityRingsWidget from '../WidgetRenderer/ActivityRingsWidget';
import BarWidget from '../WidgetRenderer/BarWidget';
import NavBarWidget from '../WidgetRenderer/NavBarWidget';
import CheckboxWidget from '../WidgetRenderer/CheckboxWidget';
import DropdownWidget from '../WidgetRenderer/DropdownWidget';
import SpinnerWidget from '../WidgetRenderer/SpinnerWidget';
import StatusClockWidget from '../WidgetRenderer/StatusClockWidget';
import StatusWifiWidget from '../WidgetRenderer/StatusWifiWidget';
import StatusBatteryWidget from '../WidgetRenderer/StatusBatteryWidget';

function generateCroppedDataUrl(img, cropX, cropY, scale, rotation, resW, resH, isRound) {
  if (!img) return null;
  const canvas = document.createElement('canvas');
  canvas.width = resW;
  canvas.height = resH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, resW, resH);

  if (isRound) {
    ctx.beginPath();
    ctx.arc(resW / 2, resH / 2, resW / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  }

  ctx.save();
  const centerX = resW / 2 + cropX;
  const centerY = resH / 2 + cropY;
  ctx.translate(centerX, centerY);
  if (rotation) {
    ctx.rotate((rotation * Math.PI) / 180);
  }

  const scaledW = img.width * scale;
  const scaledH = img.height * scale;
  ctx.drawImage(img, -scaledW / 2, -scaledH / 2, scaledW, scaledH);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

function PropLabel({ children }) {
  return <label className="block text-[10px] text-slate-200 mb-1 uppercase font-bold tracking-wider">{children}</label>;
}

// ── Error Boundary to prevent "White Screen of Death" ─────────────────────────
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('WidgetCanvas ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 text-slate-300 p-8 text-center z-50">
          <div className="bg-red-500/10 text-red-400 p-6 rounded-lg border border-red-500/30 max-w-lg">
            <h2 className="text-lg font-bold mb-2">Canvas Render Error</h2>
            <p className="text-sm mb-4">An unexpected error occurred while rendering the canvas.</p>
            <pre className="text-xs text-left bg-black/40 p-3 rounded overflow-auto max-h-48 text-red-300 whitespace-pre-wrap">
              {this.state.error?.toString()}
            </pre>
            <button 
              onClick={() => this.setState({ hasError: false, error: null })}
              className="mt-4 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm transition"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function WidgetCanvas() {
  const stageRef = useRef(null);
  const trRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const touchStateRef = useRef({ initialDist: 0, initialZoom: 1 });
  const rAFRef = useRef(null);

  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectionBox, setSelectionBox] = useState(null);
  const isSelectingRef = useRef(false);
  const selectionStartRef = useRef({ x: 0, y: 0 });

  // ── Figma-style Interactive Drag-to-Draw Tool ─────────────────────────────
  const [drawBox, setDrawBox] = useState(null); // { x, y, width, height }
  const isDrawingRef = useRef(false);
  const drawStartRef = useRef({ x: 0, y: 0 });

  // ── Hand / Pan Viewport Tool ──────────────────────────────────────────────
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ clientX: 0, clientY: 0, scrollLeft: 0, scrollTop: 0 });
  const scrollContainerRef = useRef(null);

  // ── Scrollable Screen Mode ─────────────────────────────────────────────────
  // scrollOffset: logical pixel offset within the content area
  const [scrollOffset, setScrollOffset] = useState({ x: 0, y: 0 });
  // Ref for single-touch swipe scroll on canvas frame
  const swipeTouchRef = useRef({ active: false, startY: 0, startX: 0, lastY: 0, lastX: 0 });

  const {
    widgets, selectedWidgetId, selectedWidgetIds, selectWidget,
    toggleMultiSelect, clearMultiSelect, setSelectedWidgetIds,
    addWidget, addPackageWidgets, updateWidgetPosition, updateWidgetProps,
    bringToFront, bringForward, sendBackward, sendToBack,
    duplicateWidget, removeWidget, toggleWidgetLock, toggleWidgetVisibility,
    setActiveWidgetState, cycleWidgetState,
  } = useWidgetStore();
  const {
    activeScreenId, pushHistory, activePageId, screens, addPageToDirection,
    setActivePageId, updatePageTransition, gridEnabled, toggleGrid,
    magnetEnabled, toggleMagnet, editorTab, updateWallpaperCrop, deletePage,
    updateScreenScroll, activeTool, setActiveTool, wallpaperMode, setWallpaperMode
  } = useProjectStore();
  const { selectedDevice } = useDeviceStore();

  const currentScreen = screens.find((s) => s.id === activeScreenId);
  const currentPages = currentScreen?.pages || [];
  const activePageObj = currentPages.find((p) => p.id === activePageId) || currentPages[0];
  const isMainWatchfacePage = Boolean(
    activePageObj?.isWatchface ||
    (activePageObj?.gridX === 0 && activePageObj?.gridY === 0) ||
    activePageObj?.id === currentPages[0]?.id ||
    !activePageObj
  );
  const effectiveWallpaperMode = wallpaperMode || currentScreen?.wallpaperMode || 'hybrid';
  const shouldRenderWallpaper = (
    effectiveWallpaperMode === 'full' ||
    (effectiveWallpaperMode === 'hybrid' && isMainWatchfacePage)
  );

  const isWallpaperMode = (editorTab === 'wallpapers');
  const activeWp = currentScreen?.wallpapers?.find((w) => w.isDefault) || currentScreen?.wallpapers?.[0];
  const [activeWpRawImg, setActiveWpRawImg] = useState(null);
  const wpTransformerRef = useRef(null);
  const wpImageRef = useRef(null);

  const [pageContextMenu, setPageContextMenu] = useState(null); // { x, y, page }
  const [widgetContextMenu, setWidgetContextMenu] = useState(null); // { x, y, widgetId, widget }
  const [deleteConfirmPage, setDeleteConfirmPage] = useState(null); // page object

  const handleWidgetContextMenu = (e, widget) => {
    if (!widget) return;
    if (e.evt) {
      e.evt.preventDefault();
      e.evt.stopPropagation();
    }
    e.cancelBubble = true;

    // Select the widget
    selectWidget(widget.id);

    const clientX = e.evt ? e.evt.clientX : (window.innerWidth / 2);
    const clientY = e.evt ? e.evt.clientY : (window.innerHeight / 2);

    const menuW = 230;
    const menuH = 340;
    const clampedX = Math.max(10, Math.min(clientX, window.innerWidth - menuW - 16));
    const clampedY = Math.max(10, Math.min(clientY, window.innerHeight - menuH - 16));

    setPageContextMenu(null);
    setWidgetContextMenu({
      x: clampedX,
      y: clampedY,
      widgetId: widget.id,
      widget,
    });
  };

  const handlePageContextMenu = (e, page) => {
    if (!page) return;
    e.preventDefault();
    e.stopPropagation();
    setWidgetContextMenu(null);
    setPageContextMenu({
      x: e.clientX,
      y: e.clientY,
      page,
    });
  };

  useEffect(() => {
    const handleGlobalClick = () => {
      setPageContextMenu(null);
      setWidgetContextMenu(null);
    };
    window.addEventListener('click', handleGlobalClick);
    window.addEventListener('contextmenu', (e) => {
      // Close custom menu if right-clicking outside canvas/widgets
      if (!e.target.closest('#widget-canvas-container')) {
        setWidgetContextMenu(null);
        setPageContextMenu(null);
      }
    });

    // ── Tool Keyboard Shortcuts (V, H, R, T, B, A, Escape) ─────────────────
    const handleKeyDown = (e) => {
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'v' || e.key === 'V') {
        setActiveTool('select');
      } else if (e.key === 'h' || e.key === 'H') {
        setActiveTool('hand');
      } else if (e.key === 't' || e.key === 'T') {
        setActiveTool('text');
      } else if (e.key === 'b' || e.key === 'B') {
        setActiveTool('button');
      } else if (e.key === 'a' || e.key === 'A' || e.key === 'o' || e.key === 'O') {
        setActiveTool('arc');
      } else if ((e.key === 'r' || e.key === 'R') && !selectedWidgetId) {
        setActiveTool('rect');
      } else if (e.key === 'Escape') {
        setActiveTool('select');
        setDrawBox(null);
        isDrawingRef.current = false;
        isPanningRef.current = false;
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('click', handleGlobalClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedWidgetId, setActiveTool]);

  const [activeTransitionDirection, setActiveTransitionDirection] = useState(null); // null | 'left' | 'right' | 'top' | 'bottom'
  const [selectedAnimation, setSelectedAnimation] = useState('scroll_left');
  const [bgKonvaImage, setBgKonvaImage] = useState(null);
  const [guideLines, setGuideLines] = useState([]);
  const guideLinesRef = useRef([]);

  const resW = selectedDevice?.width || 410;
  const resH = selectedDevice?.height || 502;
  const rawShape = selectedDevice?.shape || (selectedDevice?.display_controller === 'GC9A01' ? 'circle' : 'rounded_rect');
  const isRound = rawShape === 'circle' || rawShape === 'round';
  const cornerRadius = isRound
    ? Math.min(resW, resH) / 2
    : (rawShape === 'rect' || rawShape === 'square'
        ? 0
        : (selectedDevice?.cornerRadius !== undefined && selectedDevice?.cornerRadius !== null
            ? selectedDevice.cornerRadius
            : ((resW === 410 && resH === 502) ? 80 : 28)));

  const paddingMargin = isWallpaperMode ? 220 : 0;
  const stageW = resW + paddingMargin * 2;
  const stageH = resH + paddingMargin * 2;
  const bezelX = paddingMargin;
  const bezelY = paddingMargin;

  useEffect(() => {
    if (!currentScreen?.bgImage) {
      setBgKonvaImage(null);
      return;
    }
    const img = new window.Image();
    img.src = currentScreen.bgImage;
    img.onload = () => setBgKonvaImage(img);
    img.onerror = () => setBgKonvaImage(null);
  }, [currentScreen?.bgImage]);

  useEffect(() => {
    if (!activeWp?.originalSrc) {
      setActiveWpRawImg(null);
      return;
    }
    const img = new window.Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => setActiveWpRawImg(img);
    img.onerror = () => setActiveWpRawImg(null);
    img.src = activeWp.originalSrc;
  }, [activeWp?.originalSrc]);

  useEffect(() => {
    if (isWallpaperMode && wpTransformerRef.current && wpImageRef.current) {
      wpTransformerRef.current.nodes([wpImageRef.current]);
      wpTransformerRef.current.getLayer()?.batchDraw();
    }
  }, [isWallpaperMode, activeWpRawImg, activeWp?.id]);

  const handleWpDragEnd = (e) => {
    if (!activeWpRawImg || !activeWp) return;
    const node = e.target;
    const imgW = activeWpRawImg.width;
    const imgH = activeWpRawImg.height;
    const scale = activeWp.scale || 1.0;
    const rotation = activeWp.rotation || 0;

    const newCropX = Math.round(node.x() - (bezelX + (resW - imgW * scale) / 2));
    const newCropY = Math.round(node.y() - (bezelY + (resH - imgH * scale) / 2));

    const croppedDataUrl = generateCroppedDataUrl(activeWpRawImg, newCropX, newCropY, scale, rotation, resW, resH, isRound);
    updateWallpaperCrop(activeScreenId, activeWp.id, croppedDataUrl, newCropX, newCropY, scale, rotation);
  };

  const handleWpTransformEnd = () => {
    if (!wpImageRef.current || !activeWpRawImg || !activeWp) return;
    const node = wpImageRef.current;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);

    const oldScale = activeWp.scale || 1.0;
    const newScale = Math.max(0.1, parseFloat((oldScale * Math.max(scaleX, scaleY)).toFixed(3)));
    const newRotation = Math.round(node.rotation());

    const imgW = activeWpRawImg.width;
    const imgH = activeWpRawImg.height;

    const newCropX = Math.round(node.x() - (bezelX + (resW - imgW * newScale) / 2));
    const newCropY = Math.round(node.y() - (bezelY + (resH - imgH * newScale) / 2));

    const croppedDataUrl = generateCroppedDataUrl(activeWpRawImg, newCropX, newCropY, newScale, newRotation, resW, resH, isRound);
    updateWallpaperCrop(activeScreenId, activeWp.id, croppedDataUrl, newCropX, newCropY, newScale, newRotation);
  };

  // Calculate layout dimensions for outer scroll wrapper
  const baseWidth = (selectedDevice.width || 240) + 320;
  const baseHeight = Math.max(selectedDevice.height || 240, 320) + 220;
  const scaledWidth = Math.round(baseWidth * zoomLevel);
  const scaledHeight = Math.round(baseHeight * zoomLevel);

  // ── Scroll Mode derived vars (computed before wheel handler so closure captures them) ─
  // These are derived from currentScreen which is defined above useEffect, so we capture via ref
  const scrollModeRef = useRef('none');
  const contentHeightRef = useRef(0);
  const contentWidthRef = useRef(0);
  // Keep refs in sync with render — will be updated on each render below

  // Touchpad Pinch (wheel with ctrlKey) & Mouse CTRL + Scroll listener (rAF throttled for 60/120fps)
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        // Zoom
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.06 : -0.06;
        if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
        rAFRef.current = requestAnimationFrame(() => {
          setZoomLevel((prevZoom) => {
            const next = Math.min(3.0, Math.max(0.3, prevZoom + delta));
            return Math.round(next * 50) / 50;
          });
        });
      } else if (scrollModeRef.current === 'vertical') {
        // Scroll content vertically (no modifier key)
        e.preventDefault();
        const delta = e.deltaY;
        if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
        rAFRef.current = requestAnimationFrame(() => {
          setScrollOffset((prev) => {
            const maxY = Math.max(0, contentHeightRef.current - (selectedDevice?.height || 502));
            return { x: 0, y: Math.max(0, Math.min(maxY, prev.y + delta)) };
          });
        });
      } else if (scrollModeRef.current === 'horizontal') {
        // Scroll content horizontally
        e.preventDefault();
        const delta = e.deltaX || e.deltaY;
        if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
        rAFRef.current = requestAnimationFrame(() => {
          setScrollOffset((prev) => {
            const maxX = Math.max(0, contentWidthRef.current - (selectedDevice?.width || 410));
            return { x: Math.max(0, Math.min(maxX, prev.x + delta)), y: 0 };
          });
        });
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
      if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
    };
  }, [selectedDevice]);

  // Touchscreen Multi-touch Pinch Zoom listener (rAF throttled)
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const getTouchDist = (touches) => {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.hypot(dx, dy);
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 2) {
        const dist = getTouchDist(e.touches);
        touchStateRef.current = { initialDist: dist, initialZoom: zoomLevel };
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length === 2 && touchStateRef.current.initialDist > 0) {
        e.preventDefault();
        const newDist = getTouchDist(e.touches);
        const scaleRatio = newDist / touchStateRef.current.initialDist;

        if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
        rAFRef.current = requestAnimationFrame(() => {
          const newZoom = touchStateRef.current.initialZoom * scaleRatio;
          const clampedZoom = Math.min(3.0, Math.max(0.3, newZoom));
          setZoomLevel(Math.round(clampedZoom * 50) / 50);
        });
      }
    };

    const handleTouchEnd = (e) => {
      if (e.touches.length < 2) {
        touchStateRef.current.initialDist = 0;
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });
    container.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
      if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
    };
  }, [zoomLevel]);

  const activeWidgets = widgets[activeScreenId] || [];
  const selectedWidgetWithStates = activeWidgets.find(
    (w) => w.id === selectedWidgetId && w.states && w.states.length > 1
  );
  const currentPage = currentPages.find((p) => p.id === activePageId) || currentPages[0] || { id: 'page-1', name: 'Main Page', gridX: 0, gridY: 0 };

  const gridX = currentPage.gridX || 0;
  const gridY = currentPage.gridY || 0;

  const leftPage = currentPages.find((p) => (p.gridX || 0) === gridX - 1 && (p.gridY || 0) === gridY);
  const rightPage = currentPages.find((p) => (p.gridX || 0) === gridX + 1 && (p.gridY || 0) === gridY);
  const topPage = currentPages.find((p) => (p.gridX || 0) === gridX && (p.gridY || 0) === gridY - 1);
  const bottomPage = currentPages.find((p) => (p.gridX || 0) === gridX && (p.gridY || 0) === gridY + 1);

  // ── Scroll Mode derived values ─────────────────────────────────────────────
  const scrollMode = currentScreen?.scroll?.direction || 'none';
  const contentHeight = (scrollMode === 'vertical')
    ? (currentScreen?.contentHeight || currentScreen?.scroll?.contentHeight || resH)
    : resH;
  const contentWidth = (scrollMode === 'horizontal')
    ? (currentScreen?.contentWidth || currentScreen?.scroll?.contentWidth || resW)
    : resW;

  // Sync to refs so wheel handler closure can read latest values
  scrollModeRef.current = scrollMode;
  contentHeightRef.current = contentHeight;
  contentWidthRef.current = contentWidth;

  // Clamp scroll offset when screen changes or content dims change
  const clampedScrollY = scrollMode === 'vertical'
    ? Math.max(0, Math.min(scrollOffset.y, Math.max(0, contentHeight - resH)))
    : 0;
  const clampedScrollX = scrollMode === 'horizontal'
    ? Math.max(0, Math.min(scrollOffset.x, Math.max(0, contentWidth - resW)))
    : 0;

  const selectionBoxRef = useRef(null);

  // Status Bar visibility & Member filter helper
  const isStatusBarComp = (type, w = null) =>
    type === 'notification_bar' || type === 'status_clock' || type === 'status_wifi' || type === 'status_battery' || (w && (w.isStatusBar || w.pageId === 'persistent'));

  const isWidgetVisibleOnActivePage = (w) => {
    if (!w || !w.visible) return false;

    const isStatus = isStatusBarComp(w.type, w);
    if (isStatus) {
      // 1. Screen-level master toggle
      if (currentScreen?.statusBarConfig?.enabled === false) return false;

      // 2. Page-level toggle (if false, hide all status bar components on this tile/page)
      if (currentPage?.showStatusBar === false) return false;

      // 3. Individual member element toggles
      const config = currentScreen?.statusBarConfig;
      if (config) {
        if (w.type === 'status_clock' && config.showClock === false) return false;
        if (w.type === 'status_wifi' && config.showWifi === false) return false;
        if (w.type === 'status_battery' && config.showBattery === false) return false;
        if (w.type === 'notification_bar' && config.showBg === false) return false;
      }
    }

    return w.pageId === activePageId || w.type === 'notification_bar' || w.persistent || isStatus || !w.pageId;
  };

  // Global window mouseup/touchend listener to ensure marquee selection releases cleanly even outside canvas
  useEffect(() => {
    const handleGlobalMouseUp = (e) => {
      if (isSelectingRef.current) {
        isSelectingRef.current = false;
        const box = selectionBoxRef.current;
        if (box) {
          const minX = Math.min(box.x1, box.x2);
          const maxX = Math.max(box.x1, box.x2);
          const minY = Math.min(box.y1, box.y2);
          const maxY = Math.max(box.y1, box.y2);

          if (maxX - minX > 5 || maxY - minY > 5) {
            const pageWidgets = (widgets[activeScreenId] || []).filter(isWidgetVisibleOnActivePage);

            const enclosedIds = pageWidgets
              .filter((w) => {
                // Exact visual coordinates of widget on Konva Stage
                const wStageX = w.x + bezelX - clampedScrollX;
                const wStageY = w.y + bezelY - clampedScrollY;
                const wStageRight = wStageX + w.width;
                const wStageBottom = wStageY + w.height;
                return !(wStageX > maxX || wStageRight < minX || wStageY > maxY || wStageBottom < minY);
              })
              .map((w) => w.id);

            if (enclosedIds.length > 0) {
              if (e && (e.shiftKey || e.ctrlKey || e.metaKey)) {
                const combined = [...new Set([...(selectedWidgetIds || []), ...enclosedIds])];
                setSelectedWidgetIds(combined);
              } else {
                setSelectedWidgetIds(enclosedIds);
              }
            }
          }
        }
        selectionBoxRef.current = null;
        setSelectionBox(null);
      }
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, [activeScreenId, activePageId, widgets, setSelectedWidgetIds, selectedWidgetIds, currentScreen, currentPage, bezelX, bezelY, clampedScrollX, clampedScrollY]);

  // Update Transformer nodes when selection changes safely
  useEffect(() => {
    try {
      if (trRef.current && stageRef.current) {
        const stage = stageRef.current;
        const ids = Array.isArray(selectedWidgetIds) ? selectedWidgetIds : [];
        const allIds = [...new Set([...ids, selectedWidgetId].filter(Boolean))];

        // Filter allIds to only include widgets on the active page
        const pageWidgetIds = new Set(
          (widgets[activeScreenId] || [])
            .filter(isWidgetVisibleOnActivePage)
            .map((w) => w.id)
        );

        const validNodes = allIds
          .filter((id) => pageWidgetIds.has(id))
          .map((id) => stage.findOne('#' + id))
          .filter((node) => node && typeof node.getAbsoluteTransform === 'function');

        trRef.current.nodes(validNodes);
        if (trRef.current.getLayer()) {
          trRef.current.getLayer().batchDraw();
        }
      }
    } catch (err) {
      console.warn('Transformer nodes update error caught:', err);
    }
  }, [selectedWidgetId, selectedWidgetIds, activeWidgets, activeScreenId, activePageId]);

  // ── Marquee Block Drag-Selection & Interactive Tool Handling ─────────────
  const handleStageMouseDown = (e) => {
    const target = e.target;
    if (!target) return;

    const stage = stageRef.current;
    if (!stage) return;

    const stageBox = stage.container().getBoundingClientRect();
    const evt = e.evt;
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;

    const pointerX = (clientX - stageBox.left) / zoomLevel;
    const pointerY = (clientY - stageBox.top) / zoomLevel;

    // 1. Hand / Pan Tool takes priority
    if (activeTool === 'hand') {
      isPanningRef.current = true;
      const outer = scrollContainerRef.current;
      panStartRef.current = {
        clientX,
        clientY,
        scrollLeft: outer ? outer.scrollLeft : 0,
        scrollTop: outer ? outer.scrollTop : 0,
      };
      return;
    }

    // 2. Interactive Drawing Tools: Rect, Text, Button, Arc
    if (['rect', 'text', 'button', 'arc'].includes(activeTool)) {
      isDrawingRef.current = true;
      const startX = Math.round(pointerX - bezelX + clampedScrollX);
      const startY = Math.round(pointerY - bezelY + clampedScrollY);
      drawStartRef.current = { x: startX, y: startY, pointerX, pointerY };
      setDrawBox({ x: startX, y: startY, width: 0, height: 0 });
      return;
    }

    // 3. NEVER deselect if clicking on Transformer or its anchors/handles/lines
    const isTransformerNode = Boolean(
      target === trRef.current ||
      target === wpTransformerRef.current ||
      (target.findAncestor && (
        target.findAncestor('Transformer') ||
        target.findAncestor((node) => node === trRef.current || node === wpTransformerRef.current || node.className === 'Transformer')
      )) ||
      target.getParent()?.className === 'Transformer' ||
      (typeof target.name === 'function' && (
        target.name()?.includes('anchor') ||
        target.name()?.includes('rotater') ||
        target.name()?.includes('border')
      )) ||
      (typeof target.attrs?.name === 'string' && (
        target.attrs.name.includes('anchor') ||
        target.attrs.name.includes('rotater') ||
        target.attrs.name.includes('border')
      ))
    );

    if (isTransformerNode) {
      return;
    }

    // 4. Check if clicked target belongs to a widget group
    const isWidgetNode = Boolean(
      target.findAncestor && 
      target.findAncestor((node) => node.attrs && (node.attrs.name === 'widget-group' || (node.attrs.id && (node.attrs.id.startsWith('widget-') || node.attrs.id.startsWith('icon-') || node.attrs.id.startsWith('wf-') || node.attrs.id.startsWith('sp-') || node.attrs.id.startsWith('cc-') || node.attrs.id.startsWith('hl-') || node.attrs.id.startsWith('wg-') || node.attrs.id.startsWith('nt-') || node.attrs.id.startsWith('ap-') || node.attrs.id.startsWith('cam-') || node.attrs.id.startsWith('map-') || node.attrs.id.startsWith('calc-') || node.attrs.id.startsWith('msg-') || node.attrs.id.startsWith('clk-') || node.attrs.id.startsWith('set-')))))
    );

    // If clicking on a widget without Shift/Ctrl, let widget click/drag take priority
    if (isWidgetNode && !evt.shiftKey && !evt.ctrlKey && !evt.metaKey) {
      return;
    }

    // 5. User clicked on empty background -> start marquee selection or deselect
    isSelectingRef.current = true;
    selectionStartRef.current = { x: pointerX, y: pointerY };

    const initialBox = { x1: pointerX, y1: pointerY, x2: pointerX, y2: pointerY };
    selectionBoxRef.current = initialBox;
    setSelectionBox(initialBox);

    // Clear previous selection unless Shift/Ctrl is held down
    if (!evt.shiftKey && !evt.ctrlKey && !evt.metaKey) {
      selectWidget(null);
      clearMultiSelect();
    }
  };

  const handleStageMouseMove = (e) => {
    const stage = stageRef.current;
    if (!stage) return;

    const stageBox = stage.container().getBoundingClientRect();
    const evt = e.evt;
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;

    // Hand Tool Panning
    if (isPanningRef.current && scrollContainerRef.current) {
      const dx = clientX - panStartRef.current.clientX;
      const dy = clientY - panStartRef.current.clientY;
      scrollContainerRef.current.scrollLeft = panStartRef.current.scrollLeft - dx;
      scrollContainerRef.current.scrollTop = panStartRef.current.scrollTop - dy;
      return;
    }

    const pointerX = (clientX - stageBox.left) / zoomLevel;
    const pointerY = (clientY - stageBox.top) / zoomLevel;

    // Interactive Drawing Tool
    if (isDrawingRef.current) {
      const curX = Math.round(pointerX - bezelX + clampedScrollX);
      const curY = Math.round(pointerY - bezelY + clampedScrollY);

      const minX = Math.min(drawStartRef.current.x, curX);
      const minY = Math.min(drawStartRef.current.y, curY);
      const w = Math.abs(curX - drawStartRef.current.x);
      const h = Math.abs(curY - drawStartRef.current.y);

      setDrawBox({ x: minX, y: minY, width: w, height: h });
      return;
    }

    // Marquee Selection Box
    if (!isSelectingRef.current) return;

    const x1 = selectionStartRef.current.x;
    const y1 = selectionStartRef.current.y;

    const newBox = { x1, y1, x2: pointerX, y2: pointerY };
    selectionBoxRef.current = newBox;
    setSelectionBox(newBox);
  };

  const handleStageMouseUp = (e) => {
    // End Hand Panning
    if (isPanningRef.current) {
      isPanningRef.current = false;
      return;
    }

    // End Interactive Drawing
    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      const box = drawBox;
      setDrawBox(null);

      const isDrag = box && (box.width > 8 || box.height > 8);
      const defSize = getDefaultSize(activeTool, resW);

      let finalW = isDrag ? Math.max(24, box.width) : defSize.width;
      let finalH = isDrag ? Math.max(20, box.height) : defSize.height;
      let finalX = isDrag ? box.x : Math.max(0, Math.round(drawStartRef.current.x - finalW / 2));
      let finalY = isDrag ? box.y : Math.max(0, Math.round(drawStartRef.current.y - finalH / 2));

      // Clamp inside screen bounds
      finalX = Math.max(0, Math.min(resW - finalW, finalX));
      finalY = Math.max(0, Math.min(resH - finalH, finalY));

      const widgetType = activeTool;
      const activeWidgets = widgets[activeScreenId] || [];
      const initialProps = getDefaultProps(widgetType);
      const defaultStates = getDefaultStates(widgetType, initialProps);

      const newWidget = {
        id: `widget-${Date.now()}`,
        name: `${widgetType}_${activeWidgets.length + 1}`,
        type: widgetType,
        pageId: activePageId,
        x: finalX,
        y: finalY,
        width: finalW,
        height: finalH,
        zIndex: activeWidgets.length + 1,
        visible: true,
        locked: false,
        props: initialProps,
        states: defaultStates,
      };

      addWidget(activeScreenId, newWidget);
      selectWidget(newWidget.id);
      setActiveTool('select');
      pushHistory();
      return;
    }

    // End Marquee Selection
    if (isSelectingRef.current) {
      isSelectingRef.current = false;
      const box = selectionBoxRef.current;
      if (box) {
        const minX = Math.min(box.x1, box.x2);
        const maxX = Math.max(box.x1, box.x2);
        const minY = Math.min(box.y1, box.y2);
        const maxY = Math.max(box.y1, box.y2);

        // Multi-select all widgets enclosed by or intersecting the box
        if (maxX - minX > 5 || maxY - minY > 5) {
          const pageWidgets = activeWidgets.filter(isWidgetVisibleOnActivePage);

          const enclosedIds = pageWidgets
            .filter((w) => {
              const wStageX = w.x + bezelX - clampedScrollX;
              const wStageY = w.y + bezelY - clampedScrollY;
              const wStageRight = wStageX + w.width;
              const wStageBottom = wStageY + w.height;
              return !(wStageX > maxX || wStageRight < minX || wStageY > maxY || wStageBottom < minY);
            })
            .map((w) => w.id);

          if (enclosedIds.length > 0) {
            const evt = e?.evt;
            if (evt && (evt.shiftKey || evt.ctrlKey || evt.metaKey)) {
              const combined = [...new Set([...(selectedWidgetIds || []), ...enclosedIds])];
              setSelectedWidgetIds(combined);
            } else {
              setSelectedWidgetIds(enclosedIds);
            }
          }
        }
      }
      selectionBoxRef.current = null;
      setSelectionBox(null);
    }
  };

  const handleWidgetClick = (e, widgetId) => {
    e.cancelBubble = true;
    if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
      toggleMultiSelect(widgetId);
    } else {
      // If clicking on already-selected widget that has states, cycle its state live!
      if (selectedWidgetId === widgetId) {
        const targetW = activeWidgets.find((w) => w.id === widgetId);
        if (targetW && targetW.states && targetW.states.length > 1) {
          cycleWidgetState(activeScreenId, widgetId);
          return;
        }
      }
      selectWidget(widgetId);
    }
  };

  // ✅ BUG-2 FIX: Use getBoundingClientRect to compute accurate drop position
  // relative to the Konva Stage canvas element, not the raw viewport.
  const handleDrop = (e) => {
    e.preventDefault();
    if (!activeScreenId) return;

    const stage = stageRef.current;
    if (!stage) return;
    const stageBox = stage.container().getBoundingClientRect();

    const pointerPosition = {
      x: (e.clientX - stageBox.left) / zoomLevel - bezelX + clampedScrollX,
      y: (e.clientY - stageBox.top) / zoomLevel - bezelY + clampedScrollY,
    };

    // 1. Check if dragging a Modular Package Widget (Widget Bundle)
    const packageId = e.dataTransfer.getData('application/watchforge-package');
    if (packageId) {
      const pkg = WIDGET_PACKAGES.find((p) => p.id === packageId);
      if (pkg) {
        // Auto-enable vertical scroll if package is taller than canvas
        if (pkg.height > selectedDevice.height && (!currentScreen?.scroll?.direction || currentScreen.scroll.direction === 'none')) {
          useProjectStore.getState().updateScreenScroll(activeScreenId, {
            direction: 'vertical',
            contentHeight: Math.max(pkg.height + 40, selectedDevice.height)
          });
        }

        addPackageWidgets(
          activeScreenId,
          activePageId || 'page-1',
          pkg,
          selectedDevice.width,
          selectedDevice.height,
          pointerPosition
        );
        pushHistory();
        return;
      }
    }

    // 2. Check if dragging a single widget template
    const widgetType = e.dataTransfer.getData('application/reactflow');
    if (!widgetType) return;

    // Default sizing based on widget type
    const { width, height } = getDefaultSize(widgetType, selectedDevice.width);

    // Determine drop position (centered on pointer, status bar snaps to top)
    const maxBoundY = Math.max(selectedDevice.height, currentScreen?.contentHeight || selectedDevice.height) - height;
    let x = Math.max(0, Math.min(selectedDevice.width - width, pointerPosition.x - width / 2));
    let y = Math.max(0, Math.min(maxBoundY, pointerPosition.y - height / 2));
    if (widgetType === 'notification_bar') {
      x = 0;
      y = 0;
    }

    // Check if dragging a specific icon from IconGalleryPanel
    const iconDataRaw = e.dataTransfer.getData('application/reactflow-icon');
    let iconProps = null;
    let finalWidth = width;
    let finalHeight = height;

    if (iconDataRaw) {
      try {
        const parsedIcon = JSON.parse(iconDataRaw);
        if (parsedIcon && parsedIcon.dataUri) {
          finalWidth = 36;
          finalHeight = 36;
          iconProps = {
            src: parsedIcon.dataUri,
            opacity: 1,
            fit: 'contain',
            assetName: `icon_${parsedIcon.id}`,
          };
          x = Math.max(0, Math.min(selectedDevice.width - finalWidth, pointerPosition.x - finalWidth / 2));
          y = Math.max(0, Math.min(selectedDevice.height - finalHeight, pointerPosition.y - finalHeight / 2));
        }
      } catch (err) {
        console.warn('Failed to parse dropped icon data:', err);
      }
    }

    const initialProps = iconProps || getDefaultProps(widgetType);
    const defaultStates = iconProps ? null : getDefaultStates(widgetType, initialProps);

    const newWidget = {
      id: `widget-${Date.now()}`,
      name: iconProps ? `icon_${JSON.parse(iconDataRaw).id}` : `${widgetType}_${activeWidgets.length + 1}`,
      type: widgetType,
      screenId: activeScreenId,
      pageId: activePageId || 'page-1',
      x: Math.round(x),
      y: Math.round(y),
      width: finalWidth,
      height: finalHeight,
      zIndex: activeWidgets.length,
      locked: false,
      visible: true,
      persistent: false,
      props: initialProps,
      states: defaultStates || undefined,
      activeStateIndex: defaultStates ? 0 : undefined,
      onTap: defaultStates ? {
        action: 'toggle_state',
        targetScreenId: null,
        targetPageIndex: null,
        overlayScreenId: null,
        customEventName: null,
        animation: 'fade',
        duration: 150,
      } : {
        action: 'none',
        targetScreenId: null,
        targetPageIndex: null,
        overlayScreenId: null,
        customEventName: null,
        animation: 'slide_left',
        duration: 300,
      },
    };

    addWidget(newWidget);
    pushHistory();
    selectWidget(newWidget.id);
  };

  // Drag operations on widget nodes
  const handleDragStart = (e, widgetId) => {
    const isMultiSelected = selectedWidgetIds.includes(widgetId) || (selectedWidgetId === widgetId && selectedWidgetIds.length > 0);
    const idsToDrag = isMultiSelected ? [...new Set([...selectedWidgetIds, selectedWidgetId].filter(Boolean))] : [widgetId];
    
    idsToDrag.forEach((id) => {
      const node = stageRef.current?.findOne('#' + id);
      if (node) {
        node.setAttr('startX', node.x());
        node.setAttr('startY', node.y());
      }
    });
  };

  // ── Smart Alignment Guides (Canva-style) ─────────────────────────────────
  // Always calculates alignment. Shows guide lines always. Snaps only if magnetEnabled.
  // overrideW/overrideH: use during resize when store hasn't been updated yet.
  const calcAlignmentGuides = (draggedId, posX, posY, overrideW, overrideH) => {
    const widgetData = activeWidgets.find((w) => w.id === draggedId);
    if (!widgetData) return { guides: [], snapX: posX, snapY: posY };

    const ww = overrideW !== undefined ? overrideW : widgetData.width;
    const wh = overrideH !== undefined ? overrideH : widgetData.height;
    const snapTol = 5;

    // Dragged widget edges
    const dragLeft    = posX;
    const dragCenterX = posX + ww / 2;
    const dragRight   = posX + ww;
    const dragTop     = posY;
    const dragCenterY = posY + wh / 2;
    const dragBottom  = posY + wh;

    // Collect target snap lines from canvas edges/center + other widgets
    const vTargets = [
      { pos: 0, label: 'canvas-left' },
      { pos: selectedDevice.width / 2, label: 'canvas-center' },
      { pos: selectedDevice.width, label: 'canvas-right' },
    ];
    const hTargets = [
      { pos: 0, label: 'canvas-top' },
      { pos: selectedDevice.height / 2, label: 'canvas-center' },
      { pos: selectedDevice.height, label: 'canvas-bottom' },
    ];

    const pageWidgets = activeWidgets.filter((w) =>
      w.id !== draggedId && isWidgetVisibleOnActivePage(w)
    );

    pageWidgets.forEach((other) => {
      vTargets.push(
        { pos: other.x, label: `${other.id}-left` },
        { pos: other.x + other.width / 2, label: `${other.id}-cx` },
        { pos: other.x + other.width, label: `${other.id}-right` },
      );
      hTargets.push(
        { pos: other.y, label: `${other.id}-top` },
        { pos: other.y + other.height / 2, label: `${other.id}-cy` },
        { pos: other.y + other.height, label: `${other.id}-bottom` },
      );
    });

    // ── Find closest X snap ─────────────────────────────────────────────────
    const dragXEdges = [
      { offset: 0,      val: dragLeft },
      { offset: ww / 2, val: dragCenterX },
      { offset: ww,     val: dragRight },
    ];

    let bestSnapX = null;
    let bestDiffX = snapTol + 1;
    const matchedVGuides = [];

    for (const edge of dragXEdges) {
      for (const target of vTargets) {
        const diff = Math.abs(edge.val - target.pos);
        if (diff < snapTol && diff < bestDiffX) {
          bestDiffX = diff;
          bestSnapX = target.pos - edge.offset;
          matchedVGuides.length = 0;
          matchedVGuides.push(target.pos);
        } else if (diff < snapTol && Math.abs(diff - bestDiffX) < 0.5) {
          matchedVGuides.push(target.pos);
        }
      }
    }

    // ── Find closest Y snap ─────────────────────────────────────────────────
    const dragYEdges = [
      { offset: 0,      val: dragTop },
      { offset: wh / 2, val: dragCenterY },
      { offset: wh,     val: dragBottom },
    ];

    let bestSnapY = null;
    let bestDiffY = snapTol + 1;
    const matchedHGuides = [];

    for (const edge of dragYEdges) {
      for (const target of hTargets) {
        const diff = Math.abs(edge.val - target.pos);
        if (diff < snapTol && diff < bestDiffY) {
          bestDiffY = diff;
          bestSnapY = target.pos - edge.offset;
          matchedHGuides.length = 0;
          matchedHGuides.push(target.pos);
        } else if (diff < snapTol && Math.abs(diff - bestDiffY) < 0.5) {
          matchedHGuides.push(target.pos);
        }
      }
    }

    const guides = [];
    matchedVGuides.forEach((pos) => guides.push({ type: 'vertical', pos }));
    matchedHGuides.forEach((pos) => guides.push({ type: 'horizontal', pos }));

    // ── Size-Matching Guides ────────────────────────────────────────────────
    // Show a guide when the dragged widget's width or height matches another's.
    const sizeTol = 3;
    pageWidgets.forEach((other) => {
      // Width match
      if (Math.abs(ww - other.width) < sizeTol) {
        // Draw vertical dash at right edge of dragged and right edge of other
        guides.push({ type: 'size-w', dragX: posX, dragW: ww, otherX: other.x, otherW: other.width, y: Math.min(posY, other.y) - 6 });
      }
      // Height match
      if (Math.abs(wh - other.height) < sizeTol) {
        guides.push({ type: 'size-h', dragY: posY, dragH: wh, otherY: other.y, otherH: other.height, x: Math.min(posX, other.x) - 6 });
      }
    });

    // ── Equal Spacing (Distribute) Guides ────────────────────────────────────
    const gapTol = 5;

    // Horizontal equal-spacing check
    for (let i = 0; i < pageWidgets.length; i++) {
      const a = pageWidgets[i];
      for (let j = 0; j < pageWidgets.length; j++) {
        if (i === j) continue;
        const b = pageWidgets[j];
        const gapAfterA = dragLeft - (a.x + a.width);
        const gapAB = b.x - (a.x + a.width);
        if (Math.abs(gapAfterA - gapAB) < gapTol && gapAfterA > 0 && gapAB > 0) {
          guides.push({ type: 'gap-h', x1: a.x + a.width, x2: dragLeft, y: a.y + a.height / 2 });
          guides.push({ type: 'gap-h', x1: a.x + a.width, x2: b.x, y: b.y + b.height / 2 });
        }
        const gapBeforeA = a.x - dragRight;
        const gapBA = a.x - (b.x + b.width);
        if (Math.abs(gapBeforeA - gapBA) < gapTol && gapBeforeA > 0 && gapBA > 0) {
          guides.push({ type: 'gap-h', x1: dragRight, x2: a.x, y: a.y + a.height / 2 });
          guides.push({ type: 'gap-h', x1: b.x + b.width, x2: a.x, y: b.y + b.height / 2 });
        }
      }
    }

    // Vertical equal-spacing check
    for (let i = 0; i < pageWidgets.length; i++) {
      const a = pageWidgets[i];
      for (let j = 0; j < pageWidgets.length; j++) {
        if (i === j) continue;
        const b = pageWidgets[j];
        const gapAfterA = dragTop - (a.y + a.height);
        const gapAB = b.y - (a.y + a.height);
        if (Math.abs(gapAfterA - gapAB) < gapTol && gapAfterA > 0 && gapAB > 0) {
          guides.push({ type: 'gap-v', y1: a.y + a.height, y2: dragTop, x: a.x + a.width / 2 });
          guides.push({ type: 'gap-v', y1: a.y + a.height, y2: b.y, x: b.x + b.width / 2 });
        }
        const gapBeforeA = a.y - dragBottom;
        const gapBA = a.y - (b.y + b.height);
        if (Math.abs(gapBeforeA - gapBA) < gapTol && gapBeforeA > 0 && gapBA > 0) {
          guides.push({ type: 'gap-v', y1: dragBottom, y2: a.y, x: a.x + a.width / 2 });
          guides.push({ type: 'gap-v', y1: b.y + b.height, y2: a.y, x: b.x + b.width / 2 });
        }
      }
    }

    return {
      guides,
      snapX: bestSnapX !== null ? bestSnapX : posX,
      snapY: bestSnapY !== null ? bestSnapY : posY,
    };
  };

  const handleDragMove = (e, widgetId) => {
    const node = e.target;
    const isMultiSelected = selectedWidgetIds.includes(widgetId) || (selectedWidgetId === widgetId && selectedWidgetIds.length > 0);
    
    if (isMultiSelected) {
      const idsToDrag = [...new Set([...selectedWidgetIds, selectedWidgetId].filter(Boolean))];
      if (idsToDrag.length > 1) {
        const dx = node.x() - (node.attrs.startX || 0);
        const dy = node.y() - (node.attrs.startY || 0);

        idsToDrag.forEach((id) => {
          if (id !== widgetId) {
            const otherNode = stageRef.current?.findOne('#' + id);
            if (otherNode && otherNode.attrs.startX !== undefined) {
              otherNode.x(otherNode.attrs.startX + dx);
              otherNode.y(otherNode.attrs.startY + dy);
            }
          }
        });
      }
    }

    const currentWidgets = useWidgetStore.getState().widgets[activeScreenId] || [];
    const wData = currentWidgets.find((w) => w.id === widgetId);
    const ww = wData?.width || 50;
    const wh = wData?.height || 50;

    const posX = Math.round(node.x() - ww / 2 - bezelX);
    const posY = Math.round(node.y() - wh / 2 - bezelY);

    // ── Always calculate alignment guides ──
    const { guides, snapX, snapY } = calcAlignmentGuides(widgetId, posX, posY);

    // Apply snap if magnet is enabled
    if (magnetEnabled && (snapX !== posX || snapY !== posY)) {
      node.x(snapX + ww / 2 + bezelX);
      node.y(snapY + wh / 2 + bezelY);

      // Also move multi-selected siblings
      if (isMultiSelected) {
        const idsToDrag = [...new Set([...selectedWidgetIds, selectedWidgetId].filter(Boolean))];
        if (idsToDrag.length > 1) {
          const dx = (snapX + ww / 2 + bezelX) - (node.attrs.startX || 0);
          const dy = (snapY + wh / 2 + bezelY) - (node.attrs.startY || 0);
          idsToDrag.forEach((id) => {
            if (id !== widgetId) {
              const otherNode = stageRef.current?.findOne('#' + id);
              if (otherNode && otherNode.attrs.startX !== undefined) {
                otherNode.x(otherNode.attrs.startX + dx);
                otherNode.y(otherNode.attrs.startY + dy);
              }
            }
          });
        }
      }
    }

    // Always update visual guides
    const currentStr = JSON.stringify(guideLinesRef.current);
    const newStr = JSON.stringify(guides);
    if (currentStr !== newStr) {
      guideLinesRef.current = guides;
      setGuideLines(guides);
    }
  };

  const handleDragEnd = (e, widgetId) => {
    const isMultiSelected = selectedWidgetIds.includes(widgetId) || (selectedWidgetId === widgetId && selectedWidgetIds.length > 0);
    const idsToDrag = isMultiSelected ? [...new Set([...selectedWidgetIds, selectedWidgetId].filter(Boolean))] : [widgetId];
    
    if (idsToDrag.length > 1) {
      const node = e.target;
      const dx = Math.round(node.x()) - (node.attrs.startX || 0);
      const dy = Math.round(node.y()) - (node.attrs.startY || 0);

      idsToDrag.forEach((id) => {
        const w = activeWidgets.find(aw => aw.id === id);
        if (w) {
          updateWidgetPosition(activeScreenId, id, Math.round(w.x + dx), Math.round(w.y + dy));
        }
      });
    } else {
      const currentWidgets = useWidgetStore.getState().widgets[activeScreenId] || [];
      const w = currentWidgets.find(aw => aw.id === widgetId);
      const ww = w?.width || 50;
      const wh = w?.height || 50;
      const x = Math.round(e.target.x() - ww / 2 - bezelX + clampedScrollX);
      const y = Math.round(e.target.y() - wh / 2 - bezelY + clampedScrollY);
      updateWidgetPosition(activeScreenId, widgetId, x, y);
    }
    
    // Clear guides on drop
    if (guideLinesRef.current.length > 0) {
      guideLinesRef.current = [];
      setGuideLines([]);
    }

    pushHistory();
  };

  const dragBoundFunc = (pos) => {
    let { x, y } = pos;
    if (gridEnabled) {
      x = Math.round(x / 10) * 10;
      y = Math.round(y / 10) * 10;
    }
    return { x, y };
  };

  // ── Live Transform (resize & rotate) guides ─────────────────────────────
  const handleTransform = (e, widgetId) => {
    const node = e.target;
    if (!node) return;

    const actualWidgetId = widgetId || node.id();
    const currentWidgets = useWidgetStore.getState().widgets[activeScreenId] || [];
    const widgetData = currentWidgets.find((w) => w.id === actualWidgetId);
    if (!widgetData) return;

    // Compute live dimensions during resize
    const origW = Number(widgetData.width) || Number(node.width()) || 50;
    const origH = Number(widgetData.height) || Number(node.height()) || 50;
    const liveW = Math.max(10, Math.round(origW * Math.abs(node.scaleX())));
    const liveH = Math.max(10, Math.round(origH * Math.abs(node.scaleY())));
    const liveX = Math.round(node.x() - liveW / 2 - bezelX + clampedScrollX);
    const liveY = Math.round(node.y() - liveH / 2 - bezelY + clampedScrollY);

    // Calculate guides with overridden dimensions
    const { guides } = calcAlignmentGuides(actualWidgetId, liveX, liveY, liveW, liveH);

    const currentStr = JSON.stringify(guideLinesRef.current);
    const newStr = JSON.stringify(guides);
    if (currentStr !== newStr) {
      guideLinesRef.current = guides;
      setGuideLines(guides);
    }
  };

  // ✅ COMPLETE RESIZE & ROTATE / TRANSFORM FIX:
  // Reads fresh widget dimensions from store state, computes absolute scaling,
  // captures rotation angle, resets Konva node scale to 1, and updates store cleanly.
  const handleTransformEnd = (e, widgetId) => {
    const node = e.target;
    if (!node) return;

    const actualWidgetId = widgetId || node.id();
    const currentWidgets = useWidgetStore.getState().widgets[activeScreenId] || [];
    const widgetData = currentWidgets.find((w) => w.id === actualWidgetId);
    if (!widgetData) return;

    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    const nodeRotation = Math.round(node.rotation() || 0);
    const normalizedRotation = ((nodeRotation % 360) + 360) % 360;

    const origW = Number(widgetData.width) || Number(node.width()) || 50;
    const origH = Number(widgetData.height) || Number(node.height()) || 50;

    const width = Math.max(10, Math.round(origW * Math.abs(scaleX)));
    const height = Math.max(10, Math.round(origH * Math.abs(scaleY)));
    const x = Math.round(node.x() - width / 2 - bezelX + clampedScrollX);
    const y = Math.round(node.y() - height / 2 - bezelY + clampedScrollY);

    // Reset scale back to 1 on the visual node so it renders at the new size
    node.scaleX(1);
    node.scaleY(1);

    // Commit position/dimension/rotation changes to Zustand
    updateWidgetPosition(activeScreenId, actualWidgetId, x, y, width, height, normalizedRotation);

    // Dynamically scale font size props based on scaleY height transform
    if (
      widgetData.type === 'text' ||
      widgetData.type === 'clock_hour' ||
      widgetData.type === 'clock_minute' ||
      widgetData.type === 'clock_separator' ||
      widgetData.type === 'date'
    ) {
      const currentFontSize = widgetData.props?.fontSize || (widgetData.type === 'clock_separator' ? 36 : (widgetData.type === 'text' ? 16 : 36));
      const newFontSize = Math.max(6, Math.round(currentFontSize * Math.abs(scaleY)));
      updateWidgetProps(activeScreenId, actualWidgetId, { fontSize: newFontSize });
    } else if (widgetData.type === 'clock') {
      const isDigital = (widgetData.props?.clockMode || 'digital') === 'digital';
      if (isDigital) {
        const hourFontSize = widgetData.props?.hourFontSize || 36;
        const minuteFontSize = widgetData.props?.minuteFontSize || 36;
        const secFontSize = widgetData.props?.secFontSize || 20;

        updateWidgetProps(activeScreenId, actualWidgetId, {
          hourFontSize: Math.max(6, Math.round(hourFontSize * Math.abs(scaleY))),
          minuteFontSize: Math.max(6, Math.round(minuteFontSize * Math.abs(scaleY))),
          secFontSize: Math.max(6, Math.round(secFontSize * Math.abs(scaleY))),
        });
      } else {
        const dialNumberFontSize = widgetData.props?.dialNumberFontSize || 11;
        updateWidgetProps(activeScreenId, actualWidgetId, {
          dialNumberFontSize: Math.max(6, Math.round(dialNumberFontSize * Math.abs(scaleY))),
        });
      }
    }

    // Clear guides on transform end
    if (guideLinesRef.current.length > 0) {
      guideLinesRef.current = [];
      setGuideLines([]);
    }

    pushHistory();
  };

  const handleTransformerTransform = () => {
    if (!trRef.current) return;
    const nodes = trRef.current.nodes();
    nodes.forEach((node) => {
      handleTransform({ target: node }, node.id());
    });
  };

  const handleTransformerTransformEnd = () => {
    if (!trRef.current) return;
    const nodes = trRef.current.nodes();
    nodes.forEach((node) => {
      handleTransformEnd({ target: node }, node.id());
    });
  };

  const handleOpenTransitionSettings = (direction) => {
    setActiveTransitionDirection(direction);
    const currentAnim = currentPage?.transitions?.[direction] || 'scroll_left';
    setSelectedAnimation(currentAnim);
  };

  const handleSaveTransition = () => {
    if (activeTransitionDirection) {
      updatePageTransition(activeScreenId, currentPage.id, activeTransitionDirection, selectedAnimation);
      
      let neighborPage = null;
      let reverseDir = 'left';
      if (activeTransitionDirection === 'left') {
        neighborPage = leftPage;
        reverseDir = 'right';
      } else if (activeTransitionDirection === 'right') {
        neighborPage = rightPage;
        reverseDir = 'left';
      } else if (activeTransitionDirection === 'top') {
        neighborPage = topPage;
        reverseDir = 'bottom';
      } else if (activeTransitionDirection === 'bottom') {
        neighborPage = bottomPage;
        reverseDir = 'top';
      }
      
      let reverseAnim = 'scroll_right';
      if (selectedAnimation === 'scroll_left') reverseAnim = 'scroll_right';
      else if (selectedAnimation === 'scroll_right') reverseAnim = 'scroll_left';
      else if (selectedAnimation === 'scroll_up') reverseAnim = 'scroll_down';
      else if (selectedAnimation === 'scroll_down') reverseAnim = 'scroll_up';
      else if (selectedAnimation === 'fade') reverseAnim = 'fade';
      else if (selectedAnimation === 'none') reverseAnim = 'none';

      if (neighborPage) {
        updatePageTransition(activeScreenId, neighborPage.id, reverseDir, reverseAnim);
      }
      
      setActiveTransitionDirection(null);
    }
  };

  const renderShape = (w, isSelected = false) => {
    switch (w.type) {
      case 'text':
        return <TextWidget properties={w.props} width={w.width} height={w.height} />;
      case 'button':
        return <ButtonWidget properties={w.props} width={w.width} height={w.height} />;
      case 'rect':
        return <RectWidget properties={w.props} width={w.width} height={w.height} />;
      case 'clock':
        return <ClockWidget properties={w.props} width={w.width} height={w.height} />;
      case 'clock_hour':
        return <ClockHourWidget properties={w.props} width={w.width} height={w.height} />;
      case 'clock_minute':
        return <ClockMinuteWidget properties={w.props} width={w.width} height={w.height} />;
      case 'clock_separator':
        return <ClockSeparatorWidget properties={w.props} width={w.width} height={w.height} />;
      case 'date':
        return <DateWidget properties={w.props} width={w.width} height={w.height} />;
      case 'notification_bar':
        return <NotificationBarWidget properties={w.props} width={w.width} height={w.height} />;
      case 'textarea':
        return <TextAreaWidget properties={w.props} width={w.width} height={w.height} isSelected={isSelected} widgetId={w.id} />;
      case 'keyboard':
        return <KeyboardWidget properties={w.props} width={w.width} height={w.height} />;
      case 'image':
        return <ImageWidget properties={w.props} width={w.width} height={w.height} />;
      case 'slider':
        return <SliderWidget properties={w.props} width={w.width} height={w.height} />;
      case 'switch':
        return <SwitchWidget properties={w.props} width={w.width} height={w.height} />;
      case 'arc':
        return <ArcWidget properties={w.props} width={w.width} height={w.height} />;
      case 'activity_rings':
        return <ActivityRingsWidget properties={w.props} width={w.width} height={w.height} />;
      case 'bar':
        return <BarWidget properties={w.props} width={w.width} height={w.height} />;
      case 'checkbox':
        return <CheckboxWidget properties={w.props} width={w.width} height={w.height} />;
      case 'dropdown':
        return <DropdownWidget properties={w.props} width={w.width} height={w.height} />;
      case 'status_clock':
        return <StatusClockWidget properties={w.props} width={w.width} height={w.height} />;
      case 'status_wifi':
        return <StatusWifiWidget properties={w.props} width={w.width} height={w.height} />;
      case 'status_battery':
        return <StatusBatteryWidget properties={w.props} width={w.width} height={w.height} />;
      case 'navbar':
        return <NavBarWidget properties={w.props} width={w.width} height={w.height} />;
      default:
        return (
          <Group>
            <Rect
              width={w.width}
              height={w.height}
              fill="#1f2937"
              stroke={isSelected ? '#3b82f6' : '#475569'}
              strokeWidth={1}
              cornerRadius={4}
            />
            <Text
              text={`${String(w?.type || 'WIDGET').toUpperCase()}`}
              fontSize={11}
              fill="#94a3b8"
              width={w.width}
              height={w.height}
              align="center"
              verticalAlign="middle"
              fontStyle="bold"
            />
          </Group>
        );
    }
  };

  const slotW = 100;
  const slotH = Math.round(100 * (resH / resW));
  const slotBorderRadius = isRound ? '50%' : `${Math.round(cornerRadius * (slotW / resW))}px`;

  const MiniCanvas = ({ page }) => {
    if (!page) return <span className="text-[9px] text-slate-700 font-bold font-mono">Empty Slot</span>;
    
    // Scale factor to fit inside slot container
    const scale = (slotW / resW) * 0.96;
    const miniWidth = Math.round(resW * scale);
    const miniHeight = Math.round(resH * scale);
    
    const pageWidgets = widgets[activeScreenId]?.filter(
      (w) => w.pageId === page.id || w.type === 'notification_bar' || w.persistent || (!w.pageId && w.type !== 'notification_bar')
    ) || [];

    return (
      <div 
        className="bg-black relative overflow-hidden flex-shrink-0 flex items-center justify-center pointer-events-none shadow-inner"
        style={{
          width: miniWidth,
          height: miniHeight,
          borderRadius: isRound ? '50%' : `${Math.round(cornerRadius * scale)}px`
        }}
      >
        <div 
          className="absolute inset-0 origin-top-left pointer-events-none"
          style={{ transform: `scale(${scale})` }}
        >
          {pageWidgets.map((w) => {
            const rot = w.rotation !== undefined ? w.rotation : (w.props?.rotation || 0);
            return (
              <div 
                key={w.id} 
                className="absolute"
                style={{
                  left: w.x,
                  top: w.y,
                  width: w.width,
                  height: w.height,
                  transform: rot ? `rotate(${rot}deg)` : undefined,
                  transformOrigin: 'center center'
                }}
              >
                {renderShape(w, false)}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <ErrorBoundary>
      {/* Outer scroll container */}
      <div 
        ref={scrollContainerRef}
        className={`absolute inset-0 overflow-auto bg-slate-900 custom-scrollbar outline-none flex flex-col ${
          activeTool === 'hand' ? (isPanningRef.current ? 'cursor-grabbing' : 'cursor-grab') :
          ['rect', 'text', 'button', 'arc'].includes(activeTool) ? 'cursor-crosshair' : ''
        }`}
        tabIndex={0}
      >
        {/* ── Top Floating Design Toolbar (Figma-Style) ── */}
        <div className="fixed top-14 left-0 right-0 z-40 flex justify-center pointer-events-none">
          <CanvasToolbar
            zoomLevel={zoomLevel}
            onZoomIn={() => setZoomLevel((z) => Math.min(3.0, Math.round((z + 0.1) * 100) / 100))}
            onZoomOut={() => setZoomLevel((z) => Math.max(0.3, Math.round((z - 0.1) * 100) / 100))}
            onZoomReset={() => setZoomLevel(1)}
          />
        </div>

        {/* Sizer div that grows with zoom so scrollbars appear */}
        <div
          className="relative transition-transform origin-top-left flex-shrink-0 flex"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
            minWidth: '100%',
            minHeight: '100%',
          }}
        >
          {/* Inner content centered using margin auto */}
          <div
            ref={canvasContainerRef}
            className="flex items-center justify-center gap-10 relative select-none p-8 m-auto will-change-transform origin-center"
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'center center',
            }}
          >
      {/* ──── LEFT NEIGHBOR SLOT ──── */}
      <div className="flex items-center gap-3">
        {/* Left page outline */}
        <div
          onClick={() => leftPage && setActivePageId(leftPage.id)}
          onContextMenu={(e) => leftPage && handlePageContextMenu(e, leftPage)}
          style={{ width: slotW, height: slotH, borderRadius: slotBorderRadius }}
          className={`border flex flex-col items-center justify-center transition-all relative overflow-hidden group ${
            leftPage
              ? 'border-slate-800 bg-slate-900/10 hover:bg-slate-900/30 hover:border-blue-500/40 cursor-pointer shadow-lg'
              : 'border-dashed border-slate-900 bg-transparent opacity-10'
          }`}
          title={leftPage ? `Slide to Left page (Right-click or click trash icon to Delete)` : ''}
        >
          <MiniCanvas page={leftPage} axis="x" />
          {leftPage && (
            <>
              <span className="absolute bottom-1.5 text-[8px] font-mono font-bold text-slate-500 bg-slate-950/70 px-1 rounded">({gridX - 1}, {gridY})</span>
              {currentPages.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteConfirmPage(leftPage);
                  }}
                  title={`Delete Page (${gridX - 1}, ${gridY})`}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-950/80 hover:bg-rose-600 border border-slate-800 hover:border-rose-500 text-slate-400 hover:text-white text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md z-10 cursor-pointer"
                >
                  🗑️
                </button>
              )}
            </>
          )}
        </div>

        {/* Gap Controls (plus / settings) */}
        <div className="flex flex-col gap-2 items-center">
          {!leftPage ? (
            <button
              onClick={() => addPageToDirection(activeScreenId, currentPage.id, 'left')}
              className="w-7 h-7 rounded-full bg-slate-900 hover:bg-blue-600 border border-slate-800 hover:border-blue-500 text-slate-300 hover:text-white flex items-center justify-center transition-all text-xs font-bold shadow-md cursor-pointer"
              title="Add Page to Left"
            >
              ➕
            </button>
          ) : (
            <button
              onClick={() => handleOpenTransitionSettings('left')}
              className="w-7 h-7 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-400 hover:text-slate-200 flex items-center justify-center transition-all shadow-md cursor-pointer"
              title="Swipe Animation settings"
            >
              ⚙️
            </button>
          )}
        </div>
      </div>

      {/* ──── CENTER VIEWPORT (TOP + CANVAS + BOTTOM) ──── */}
      <div className="flex flex-col items-center gap-6">
        {/* Top page slot */}
        <div className="flex flex-col items-center gap-2">
          <div
            onClick={() => topPage && setActivePageId(topPage.id)}
            onContextMenu={(e) => topPage && handlePageContextMenu(e, topPage)}
            style={{ width: slotW, height: slotH, borderRadius: slotBorderRadius }}
            className={`border flex flex-col items-center justify-center transition-all relative overflow-hidden group ${
              topPage
                ? 'border-slate-800 bg-slate-900/20 hover:bg-slate-900/40 hover:border-blue-500/40 cursor-pointer shadow-lg'
                : 'border-dashed border-slate-900 bg-transparent opacity-15'
            }`}
            title={topPage ? `Slide to Top page (Right-click or click trash icon to Delete)` : ''}
          >
            <MiniCanvas page={topPage} />
            <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-b from-slate-950/80 to-transparent pointer-events-none" />
            {topPage && (
              <>
                <span className="absolute right-1.5 bottom-1 text-[8px] font-mono font-bold text-slate-500 bg-slate-950/80 px-1 rounded">
                  ({gridX}, {gridY - 1})
                </span>
                {currentPages.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteConfirmPage(topPage);
                    }}
                    title={`Delete Page (${gridX}, ${gridY - 1})`}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-950/80 hover:bg-rose-600 border border-slate-800 hover:border-rose-500 text-slate-400 hover:text-white text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md z-10 cursor-pointer"
                  >
                    🗑️
                  </button>
                )}
              </>
            )}
          </div>

          {!topPage ? (
            <button
              onClick={() => addPageToDirection(activeScreenId, currentPage.id, 'top')}
              className="w-6 h-6 rounded-full bg-slate-900 hover:bg-blue-600 border border-slate-800 hover:border-blue-500 text-[10px] text-slate-300 hover:text-white flex items-center justify-center transition-all font-bold shadow-md cursor-pointer"
              title="Add Page to Top"
            >
              ➕
            </button>
          ) : (
            <button
              onClick={() => handleOpenTransitionSettings('top')}
              className="w-6 h-6 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400 hover:text-slate-200 flex items-center justify-center transition-all shadow-md cursor-pointer"
              title="Swipe Animation settings"
            >
              ⚙️
            </button>
          )}
        </div>

        {/* ACTIVE STAGE CANVAS FRAME */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className={`relative bg-black border border-slate-850 shadow-2xl ${
            isWallpaperMode ? 'overflow-visible rounded-2xl' : 'overflow-hidden'
          }`}
          style={{
            width: stageW,
            height: stageH,
            borderRadius: !isWallpaperMode ? (isRound ? '50%' : `${cornerRadius}px`) : undefined
          }}
        >
          {/* Photo Editor Cutout Overlay Mask (Only in Wallpaper Framing Mode) */}
          {isWallpaperMode && (
            <svg
              className="absolute inset-0 pointer-events-none z-30"
              width={stageW}
              height={stageH}
            >
              <path
                d={
                  isRound
                    ? `M 0,0 H ${stageW} V ${stageH} H 0 Z M ${bezelX + resW / 2},${bezelY + resH / 2} m -${resW / 2},0 a ${resW / 2},${resH / 2} 0 1,0 ${resW},0 a ${resW / 2},${resH / 2} 0 1,0 -${resW},0`
                    : `M 0,0 H ${stageW} V ${stageH} H 0 Z M ${bezelX + cornerRadius},${bezelY} h ${resW - 2 * cornerRadius} a ${cornerRadius},${cornerRadius} 0 0 1 ${cornerRadius},${cornerRadius} v ${resH - 2 * cornerRadius} a ${cornerRadius},${cornerRadius} 0 0 1 -${cornerRadius},${cornerRadius} h -${resW - 2 * cornerRadius} a ${cornerRadius},${cornerRadius} 0 0 1 -${cornerRadius},-${cornerRadius} v -${resH - 2 * cornerRadius} a ${cornerRadius},${cornerRadius} 0 0 1 ${cornerRadius},-${cornerRadius} Z`
                }
                fill="rgba(15, 23, 42, 0.75)"
                fillRule="evenodd"
              />
              {isRound ? (
                <circle
                  cx={bezelX + resW / 2}
                  cy={bezelY + resH / 2}
                  r={resW / 2}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
              ) : (
                <rect
                  x={bezelX}
                  y={bezelY}
                  width={resW}
                  height={resH}
                  rx={cornerRadius}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
              )}
            </svg>
          )}

          <Stage
            ref={stageRef}
            width={stageW}
            height={stageH}
            onMouseDown={handleStageMouseDown}
            onMouseMove={handleStageMouseMove}
            onMouseUp={handleStageMouseUp}
            onTouchStart={handleStageMouseDown}
            onTouchMove={handleStageMouseMove}
            onTouchEnd={handleStageMouseUp}
          >
            {/* ── BACKGROUND LAYER ── */}
            <Layer>
              <Rect
                id="bg-rect"
                x={bezelX}
                y={bezelY}
                width={resW}
                height={resH}
                fill={currentScreen?.bgColor || '#000000'}
                cornerRadius={isRound ? resW / 2 : cornerRadius}
              />
              {!isWallpaperMode && shouldRenderWallpaper && bgKonvaImage && (
                <KonvaImage
                  image={bgKonvaImage}
                  x={0}
                  y={0}
                  width={resW}
                  height={resH}
                />
              )}

              {/* Wallpaper Framing Interactive Image */}
              {isWallpaperMode && activeWpRawImg && (
                <KonvaImage
                  ref={wpImageRef}
                  image={activeWpRawImg}
                  x={bezelX + (resW - activeWpRawImg.width * (activeWp?.scale || 1.0)) / 2 + (activeWp?.cropX || 0)}
                  y={bezelY + (resH - activeWpRawImg.height * (activeWp?.scale || 1.0)) / 2 + (activeWp?.cropY || 0)}
                  width={activeWpRawImg.width * (activeWp?.scale || 1.0)}
                  height={activeWpRawImg.height * (activeWp?.scale || 1.0)}
                  rotation={activeWp?.rotation || 0}
                  draggable={true}
                  onDragEnd={handleWpDragEnd}
                  onTransformEnd={handleWpTransformEnd}
                />
              )}
              {isWallpaperMode && activeWpRawImg && (
                <Transformer
                  ref={wpTransformerRef}
                  anchorSize={10}
                  anchorCornerRadius={5}
                  anchorStroke="#06b6d4"
                  anchorFill="#0f172a"
                  anchorStrokeWidth={2}
                  borderStroke="#06b6d4"
                  borderStrokeWidth={2}
                  borderDash={[6, 4]}
                  keepRatio={true}
                  rotateEnabled={true}
                />
              )}
            </Layer>

            {/* ── VISUAL GRID LAYER ── */}
            {gridEnabled && (
              <Layer listening={false}>
                {Array.from({ length: Math.ceil(resW / 10) }).map((_, i) => (
                  <Line key={`v${i}`} points={[bezelX + i * 10, bezelY, bezelX + i * 10, bezelY + resH]} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
                ))}
                {Array.from({ length: Math.ceil(resH / 10) }).map((_, i) => (
                  <Line key={`h${i}`} points={[bezelX, bezelY + i * 10, bezelX + resW, bezelY + i * 10]} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
                ))}
              </Layer>
            )}

            {/* ── WIDGETS LAYER ── */}
            <Layer>
              {(() => {
                const visibleWidgets = activeWidgets.filter(isWidgetVisibleOnActivePage);
                const isStatus = (w) => isStatusBarComp(w.type, w);
                const isFixedOverlay = (w) => isStatus(w) || w.type === 'navbar';

                const bodyWidgets = visibleWidgets.filter((w) => !isFixedOverlay(w));
                const explicitOverlayWidgets = visibleWidgets.filter(isFixedOverlay);
                const explicitStatusWidgets = visibleWidgets.filter(isStatus);

                const hasExplicitStatus = explicitStatusWidgets.length > 0;
                const shouldShowInheritedOrSynthetic = !hasExplicitStatus && (currentScreen?.statusBarConfig?.enabled !== false) && (currentPage?.showStatusBar !== false);

                // Auto-inherit custom status bar widgets from Root/Home screen
                const rootScreen = screens.find((s) => s.isRoot) || screens[0];
                const rootScreenWidgets = (rootScreen && rootScreen.id !== activeScreenId && widgets[rootScreen.id]) || [];
                const inheritedRootStatusWidgets = rootScreenWidgets.filter(isStatus);

                return (
                  <>
                    {/* 1. Regular Body Widgets (scrolls with content, strictly clipped below status bar when vertical scroll is active) */}
                    <Group
                      clipX={bezelX}
                      clipY={scrollMode === 'vertical' && currentScreen?.statusBarConfig?.enabled !== false ? bezelY + 28 : bezelY}
                      clipWidth={resW}
                      clipHeight={scrollMode === 'vertical' && currentScreen?.statusBarConfig?.enabled !== false ? resH - 28 : resH}
                    >
                      {bodyWidgets.map((w) => {
                        const isSelected = w.id === selectedWidgetId || (selectedWidgetIds && selectedWidgetIds.includes(w.id));

                        return (
                          <Group
                            key={w.id}
                            id={w.id}
                            name="widget-group"
                            x={w.x + bezelX + w.width / 2 - clampedScrollX}
                            y={w.y + bezelY + w.height / 2 - clampedScrollY}
                            offsetX={w.width / 2}
                            offsetY={w.height / 2}
                            width={w.width}
                            height={w.height}
                            rotation={w.rotation !== undefined ? w.rotation : (w.props?.rotation || 0)}
                            draggable={!w.locked}
                            onClick={(e) => handleWidgetClick(e, w.id)}
                            onTap={(e) => handleWidgetClick(e, w.id)}
                            onContextMenu={(e) => handleWidgetContextMenu(e, w)}
                            onDragStart={(e) => handleDragStart(e, w.id)}
                            onDragMove={(e) => handleDragMove(e, w.id)}
                            onDragEnd={(e) => handleDragEnd(e, w.id)}
                            onTransform={(e) => handleTransform(e, w.id)}
                            onTransformEnd={(e) => handleTransformEnd(e, w.id)}
                            dragBoundFunc={(pos, e) => dragBoundFunc(pos, e)}
                          >
                            {renderShape(w, isSelected)}
                          </Group>
                        );
                      })}
                    </Group>

                    {/* Status Bar Shield / Mask: Completely blocks scrolling widgets from bleeding into status bar */}
                    {currentScreen?.statusBarConfig?.enabled !== false && currentPage?.showStatusBar !== false && (
                      <Rect
                        x={bezelX}
                        y={bezelY}
                        width={resW}
                        height={28}
                        fill={currentScreen?.bgColor || '#000000'}
                        listening={false}
                      />
                    )}

                    {/* 2. Fixed System Overlay Widgets (Status Bar & Smart Nav Bar: ALWAYS pinned to top/bottom, NEVER scrolled away) */}
                    {explicitOverlayWidgets.map((w) => {
                      const isSelected = w.id === selectedWidgetId || (selectedWidgetIds && selectedWidgetIds.includes(w.id));

                      return (
                        <Group
                          key={w.id}
                          id={w.id}
                          name="widget-group-fixed-overlay"
                          x={w.x + bezelX + w.width / 2}
                          y={w.y + bezelY + w.height / 2}
                          offsetX={w.width / 2}
                          offsetY={w.height / 2}
                          width={w.width}
                          height={w.height}
                          rotation={w.rotation !== undefined ? w.rotation : (w.props?.rotation || 0)}
                          draggable={!w.locked}
                          onClick={(e) => handleWidgetClick(e, w.id)}
                          onTap={(e) => handleWidgetClick(e, w.id)}
                          onContextMenu={(e) => handleWidgetContextMenu(e, w)}
                          onDragStart={(e) => handleDragStart(e, w.id)}
                          onDragMove={(e) => handleDragMove(e, w.id)}
                          onDragEnd={(e) => handleDragEnd(e, w.id)}
                          onTransform={(e) => handleTransform(e, w.id)}
                          onTransformEnd={(e) => handleTransformEnd(e, w.id)}
                          dragBoundFunc={(pos, e) => dragBoundFunc(pos, e)}
                        >
                          {renderShape(w, isSelected)}
                        </Group>
                      );
                    })}

                    {/* 3. Inherited Status Bar from Home Screen (Plek-ketiplek design) */}
                    {shouldShowInheritedOrSynthetic && inheritedRootStatusWidgets.length > 0 && (
                      inheritedRootStatusWidgets.map((w) => (
                        <Group
                          key={`inherited_${w.id}`}
                          id={`inherited_${w.id}`}
                          name="widget-group-top-status-inherited"
                          x={w.x + bezelX + w.width / 2}
                          y={w.y + bezelY + w.height / 2}
                          offsetX={w.width / 2}
                          offsetY={w.height / 2}
                          width={w.width}
                          height={w.height}
                          rotation={w.rotation !== undefined ? w.rotation : (w.props?.rotation || 0)}
                          listening={false}
                          opacity={0.96}
                        >
                          {renderShape(w, false)}
                        </Group>
                      ))
                    )}

                    {/* 4. Synthetic Top-Layer Status Bar (When active on screen but no widgets defined anywhere) */}
                    {shouldShowInheritedOrSynthetic && inheritedRootStatusWidgets.length === 0 && (
                      <Group
                        key="synthetic-top-status-bar"
                        name="synthetic-top-status-bar"
                        x={bezelX + resW / 2}
                        y={bezelY + 12}
                        offsetX={resW / 2}
                        offsetY={12}
                        width={resW}
                        height={24}
                        listening={false}
                      >
                        <NotificationBarWidget
                          properties={{
                            bgColor: currentScreen?.statusBarConfig?.showBg !== false ? '#0f172a' : 'transparent',
                            batteryLevel: 85,
                            showWifi: currentScreen?.statusBarConfig?.showWifi !== false,
                            color: '#ffffff',
                            barStyle: 'classic'
                          }}
                          width={resW}
                          height={24}
                        />
                      </Group>
                    )}
                  </>
                );
              })()}
              {(selectedWidgetId || (selectedWidgetIds && selectedWidgetIds.length > 0)) && (
                <Transformer
                  ref={trRef}
                  onTransform={handleTransformerTransform}
                  onTransformEnd={handleTransformerTransformEnd}
                  boundBoxFunc={(oldBox, newBox) => {
                    if (Math.abs(newBox.width) < 10 || Math.abs(newBox.height) < 10) return oldBox;
                    return newBox;
                  }}
                  padding={5}
                  anchorSize={8}
                  anchorCornerRadius={4}
                  anchorStroke="#3b82f6"
                  anchorFill="#1e293b"
                  anchorStrokeWidth={2}
                  borderStroke="#3b82f6"
                  borderStrokeWidth={2}
                  borderDash={[4, 4]}
                  keepRatio={false}
                  rotateEnabled={true}
                  rotateAnchorOffset={24}
                  rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
                  enabledAnchors={['top-left', 'top-center', 'top-right', 'middle-right', 'middle-left', 'bottom-left', 'bottom-center', 'bottom-right']}
                />
              )}
            </Layer>

            {/* ── ALIGNMENT GUIDES LAYER (always visible during drag) ── */}
            {guideLines.length > 0 && (
              <Layer listening={false}>
                {guideLines.map((g, i) => {
                  if (g.type === 'vertical') {
                    return (
                      <Line
                        key={i}
                        points={[g.pos, 0, g.pos, selectedDevice.height]}
                        stroke="#ec4899"
                        strokeWidth={1.5}
                        dash={[4, 4]}
                      />
                    );
                  }
                  if (g.type === 'horizontal') {
                    return (
                      <Line
                        key={i}
                        points={[0, g.pos, selectedDevice.width, g.pos]}
                        stroke="#ec4899"
                        strokeWidth={1.5}
                        dash={[4, 4]}
                      />
                    );
                  }
                  if (g.type === 'gap-h') {
                    // Horizontal equal-spacing guide — orange line between two X positions
                    const midY = g.y || selectedDevice.height / 2;
                    return (
                      <React.Fragment key={i}>
                        <Line
                          points={[g.x1, midY, g.x2, midY]}
                          stroke="#f97316"
                          strokeWidth={1.5}
                        />
                        {/* Left tick */}
                        <Line points={[g.x1, midY - 4, g.x1, midY + 4]} stroke="#f97316" strokeWidth={1.5} />
                        {/* Right tick */}
                        <Line points={[g.x2, midY - 4, g.x2, midY + 4]} stroke="#f97316" strokeWidth={1.5} />
                      </React.Fragment>
                    );
                  }
                  if (g.type === 'gap-v') {
                    // Vertical equal-spacing guide — orange line between two Y positions
                    const midX = g.x || selectedDevice.width / 2;
                    return (
                      <React.Fragment key={i}>
                        <Line
                          points={[midX, g.y1, midX, g.y2]}
                          stroke="#f97316"
                          strokeWidth={1.5}
                        />
                        {/* Top tick */}
                        <Line points={[midX - 4, g.y1, midX + 4, g.y1]} stroke="#f97316" strokeWidth={1.5} />
                        {/* Bottom tick */}
                        <Line points={[midX - 4, g.y2, midX + 4, g.y2]} stroke="#f97316" strokeWidth={1.5} />
                      </React.Fragment>
                    );
                  }
                  if (g.type === 'size-w') {
                    // Width-match guide — cyan brackets showing equal widths
                    const cy = g.y;
                    return (
                      <React.Fragment key={i}>
                        {/* Dragged widget width bracket */}
                        <Line points={[g.dragX, cy, g.dragX + g.dragW, cy]} stroke="#22d3ee" strokeWidth={1.5} />
                        <Line points={[g.dragX, cy - 4, g.dragX, cy + 4]} stroke="#22d3ee" strokeWidth={1.5} />
                        <Line points={[g.dragX + g.dragW, cy - 4, g.dragX + g.dragW, cy + 4]} stroke="#22d3ee" strokeWidth={1.5} />
                        {/* Other widget width bracket */}
                        <Line points={[g.otherX, cy, g.otherX + g.otherW, cy]} stroke="#22d3ee" strokeWidth={1.5} />
                        <Line points={[g.otherX, cy - 4, g.otherX, cy + 4]} stroke="#22d3ee" strokeWidth={1.5} />
                        <Line points={[g.otherX + g.otherW, cy - 4, g.otherX + g.otherW, cy + 4]} stroke="#22d3ee" strokeWidth={1.5} />
                      </React.Fragment>
                    );
                  }
                  if (g.type === 'size-h') {
                    // Height-match guide — cyan brackets showing equal heights
                    const cx = g.x;
                    return (
                      <React.Fragment key={i}>
                        {/* Dragged widget height bracket */}
                        <Line points={[cx, g.dragY, cx, g.dragY + g.dragH]} stroke="#22d3ee" strokeWidth={1.5} />
                        <Line points={[cx - 4, g.dragY, cx + 4, g.dragY]} stroke="#22d3ee" strokeWidth={1.5} />
                        <Line points={[cx - 4, g.dragY + g.dragH, cx + 4, g.dragY + g.dragH]} stroke="#22d3ee" strokeWidth={1.5} />
                        {/* Other widget height bracket */}
                        <Line points={[cx, g.otherY, cx, g.otherY + g.otherH]} stroke="#22d3ee" strokeWidth={1.5} />
                        <Line points={[cx - 4, g.otherY, cx + 4, g.otherY]} stroke="#22d3ee" strokeWidth={1.5} />
                        <Line points={[cx - 4, g.otherY + g.otherH, cx + 4, g.otherY + g.otherH]} stroke="#22d3ee" strokeWidth={1.5} />
                      </React.Fragment>
                    );
                  }
                  return null;
                })}
              </Layer>
            )}

            {/* ── MARQUEE DRAG SELECTION BOX LAYER ── */}
            {selectionBox && Math.abs(selectionBox.x2 - selectionBox.x1) > 2 && Math.abs(selectionBox.y2 - selectionBox.y1) > 2 && (
              <Layer listening={false}>
                <Rect
                  x={Math.min(selectionBox.x1, selectionBox.x2)}
                  y={Math.min(selectionBox.y1, selectionBox.y2)}
                  width={Math.abs(selectionBox.x2 - selectionBox.x1)}
                  height={Math.abs(selectionBox.y2 - selectionBox.y1)}
                  fill="rgba(59, 130, 246, 0.18)"
                  stroke="#3b82f6"
                  strokeWidth={1.5}
                  dash={[4, 4]}
                  cornerRadius={3}
                />
              </Layer>
            )}

            {/* ── INTERACTIVE DRAWING PREVIEW BOX LAYER ── */}
            {drawBox && (drawBox.width > 2 || drawBox.height > 2) && (
              <Layer listening={false}>
                <Rect
                  x={drawBox.x + bezelX - clampedScrollX}
                  y={drawBox.y + bezelY - clampedScrollY}
                  width={drawBox.width}
                  height={drawBox.height}
                  fill="rgba(6, 182, 212, 0.18)"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  dash={[6, 4]}
                  cornerRadius={activeTool === 'button' ? 12 : (activeTool === 'arc' ? Math.min(drawBox.width, drawBox.height) / 2 : (activeTool === 'rect' ? 8 : 2))}
                />
              </Layer>
            )}
          </Stage>

          {/* ── Scroll indicator overlay (only in scroll mode) ── */}
          {scrollMode === 'vertical' && contentHeight > resH && (
            <div
              className="absolute right-1.5 pointer-events-none z-40"
              style={{ top: bezelY + 4, height: resH - 8, width: 3 }}
            >
              {/* Track */}
              <div className="w-full h-full rounded-full bg-white/10" />
              {/* Thumb */}
              <div
                className="absolute w-full rounded-full bg-cyan-400/60 transition-all"
                style={{
                  height: `${Math.max(20, (resH / contentHeight) * (resH - 8))}px`,
                  top: `${(clampedScrollY / (contentHeight - resH)) * (resH - 8 - Math.max(20, (resH / contentHeight) * (resH - 8)))}px`
                }}
              />
            </div>
          )}
          {scrollMode === 'horizontal' && contentWidth > resW && (
            <div
              className="absolute bottom-1.5 pointer-events-none z-40"
              style={{ left: bezelX + 4, width: resW - 8, height: 3 }}
            >
              <div className="w-full h-full rounded-full bg-white/10" />
              <div
                className="absolute h-full rounded-full bg-cyan-400/60 transition-all"
                style={{
                  width: `${Math.max(20, (resW / contentWidth) * (resW - 8))}px`,
                  left: `${(clampedScrollX / (contentWidth - resW)) * (resW - 8 - Math.max(20, (resW / contentWidth) * (resW - 8)))}px`
                }}
              />
            </div>
          )}
        </div>

        {/* Bottom page slot */}
        <div className="flex flex-col items-center gap-2">
          {!bottomPage ? (
            <button
              onClick={() => addPageToDirection(activeScreenId, currentPage.id, 'bottom')}
              className="w-6 h-6 rounded-full bg-slate-900 hover:bg-blue-600 border border-slate-800 hover:border-blue-500 text-[10px] text-slate-300 hover:text-white flex items-center justify-center transition-all font-bold shadow-md cursor-pointer"
              title="Add Page to Bottom"
            >
              ➕
            </button>
          ) : (
            <button
              onClick={() => handleOpenTransitionSettings('bottom')}
              className="w-6 h-6 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400 hover:text-slate-200 flex items-center justify-center transition-all shadow-md cursor-pointer"
              title="Swipe Animation settings"
            >
              ⚙️
            </button>
          )}

          <div
            onClick={() => bottomPage && setActivePageId(bottomPage.id)}
            onContextMenu={(e) => bottomPage && handlePageContextMenu(e, bottomPage)}
            style={{ width: slotW, height: slotH, borderRadius: slotBorderRadius }}
            className={`border flex flex-col items-center justify-center transition-all relative overflow-hidden group ${
              bottomPage
                ? 'border-slate-800 bg-slate-900/20 hover:bg-slate-900/40 hover:border-blue-500/40 cursor-pointer shadow-lg'
                : 'border-dashed border-slate-900 bg-transparent opacity-15'
            }`}
            title={bottomPage ? `Slide to Bottom page (Right-click or click trash icon to Delete)` : ''}
          >
            <MiniCanvas page={bottomPage} />
            <div className="absolute bottom-0 inset-x-0 h-3 bg-gradient-to-t from-slate-950/80 to-transparent pointer-events-none" />
            {bottomPage && (
              <>
                <span className="absolute right-1.5 top-1 text-[8px] font-mono font-bold text-slate-500 bg-slate-950/80 px-1 rounded">
                  ({gridX}, {gridY + 1})
                </span>
                {currentPages.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteConfirmPage(bottomPage);
                    }}
                    title={`Delete Page (${gridX}, {gridY + 1})`}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-950/80 hover:bg-rose-600 border border-slate-800 hover:border-rose-500 text-slate-400 hover:text-white text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md z-10 cursor-pointer"
                  >
                    🗑️
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ──── RIGHT NEIGHBOR SLOT ──── */}
      <div className="flex items-center gap-3">
        {/* Gap Controls (plus / settings) */}
        <div className="flex flex-col gap-2 items-center">
          {!rightPage ? (
            <button
              onClick={() => addPageToDirection(activeScreenId, currentPage.id, 'right')}
              className="w-7 h-7 rounded-full bg-slate-900 hover:bg-blue-600 border border-slate-800 hover:border-blue-500 text-slate-300 hover:text-white flex items-center justify-center transition-all text-xs font-bold shadow-md cursor-pointer"
              title="Add Page to Right"
            >
              ➕
            </button>
          ) : (
            <button
              onClick={() => handleOpenTransitionSettings('right')}
              className="w-7 h-7 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-400 hover:text-slate-200 flex items-center justify-center transition-all shadow-md cursor-pointer"
              title="Swipe Animation settings"
            >
              ⚙️
            </button>
          )}
        </div>

        {/* Right page outline */}
        <div
          onClick={() => rightPage && setActivePageId(rightPage.id)}
          onContextMenu={(e) => rightPage && handlePageContextMenu(e, rightPage)}
          style={{ width: slotW, height: slotH, borderRadius: slotBorderRadius }}
          className={`border flex flex-col items-center justify-center transition-all relative overflow-hidden group ${
            rightPage
              ? 'border-slate-800 bg-slate-900/10 hover:bg-slate-900/30 hover:border-blue-500/40 cursor-pointer shadow-lg'
              : 'border-dashed border-slate-900 bg-transparent opacity-10'
          }`}
          title={rightPage ? `Slide to Right page (Right-click or click trash icon to Delete)` : ''}
        >
          <MiniCanvas page={rightPage} axis="x" />
          {rightPage && (
            <>
              <span className="absolute bottom-1.5 text-[8px] font-mono font-bold text-slate-500 bg-slate-950/70 px-1 rounded">({gridX + 1}, {gridY})</span>
              {currentPages.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteConfirmPage(rightPage);
                  }}
                  title={`Delete Page (${gridX + 1}, {gridY})`}
                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-950/80 hover:bg-rose-600 border border-slate-800 hover:border-rose-500 text-slate-400 hover:text-white text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md z-10 cursor-pointer"
                >
                  🗑️
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Alignment Toolbar (floats above canvas when 2+ widgets selected) ── */}
      <div className="absolute -top-14 left-0 right-0 flex justify-center pointer-events-none">
        <AlignmentToolbar />
      </div>

      {/* ── Floating Figma-Style Widget States / Variants Pill ── */}
      {selectedWidgetWithStates && (
        <div className="absolute -top-12 left-0 right-0 flex justify-center pointer-events-none z-30">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/95 backdrop-blur-md border border-blue-500/50 shadow-xl shadow-blue-500/15 text-xs animate-fade-slide-up select-none pointer-events-auto">
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1 mr-1">
              <span>❖</span>
              <span className="max-w-[120px] truncate">{selectedWidgetWithStates.name}</span>:
            </span>
            <div className="flex items-center gap-1">
              {selectedWidgetWithStates.states.map((st, idx) => {
                const isCur = (selectedWidgetWithStates.activeStateIndex || 0) === idx;
                return (
                  <button
                    key={st.id || idx}
                    type="button"
                    onClick={() => setActiveWidgetState(activeScreenId, selectedWidgetWithStates.id, idx)}
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                      isCur
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/40 font-bold'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    <span>{st.name || `State ${idx + 1}`}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => cycleWidgetState(activeScreenId, selectedWidgetWithStates.id)}
              className="ml-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-[11px] font-bold transition flex items-center gap-1 shadow-sm cursor-pointer"
              title="Click to cycle states on canvas"
            >
              <span>▶</span> Cycle
            </button>
          </div>
        </div>
      )}

      {/* Floating coordinates tag & Snapping Toggles */}
      <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end pointer-events-none">
        <div className="flex gap-2 pointer-events-auto">
          <button
            onClick={toggleGrid}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all shadow-md flex items-center gap-1.5 border ${
              gridEnabled 
                ? 'bg-blue-600 border-blue-500 text-white shadow-blue-900/30' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <span>▦</span> Grid
          </button>
          <button
            onClick={toggleMagnet}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all shadow-md flex items-center gap-1.5 border ${
              magnetEnabled 
                ? 'bg-purple-600 border-purple-500 text-white shadow-purple-900/30' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <span>🧲</span> Magnet
          </button>

          {/* Zoom controls */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 shadow-md ml-1">
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.3, Math.round((z - 0.1) * 100) / 100))}
              className="px-2.5 py-1.5 hover:bg-slate-800 hover:text-white transition rounded-l-lg"
              title="Zoom Out (Touchpad Pinch / Ctrl+Scroll)"
            >
              -
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="px-2 py-1.5 hover:bg-slate-800 hover:text-white transition border-x border-slate-800 font-mono text-[10px]"
              title="Reset Zoom to 100%"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              onClick={() => setZoomLevel((z) => Math.min(3.0, Math.round((z + 0.1) * 100) / 100))}
              className="px-2.5 py-1.5 hover:bg-slate-800 hover:text-white transition rounded-r-lg"
              title="Zoom In (Touchpad Pinch / Ctrl+Scroll)"
            >
              +
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg font-mono text-[10px] text-slate-400 select-none shadow-md flex items-center gap-2">
            <span>Page: <strong className="text-slate-200">{currentPage.name || `(${gridX}, ${gridY})`}</strong> ({gridX}, {gridY})</span>
          </div>
          {currentPages.length > 1 && (
            <button
              onClick={() => setDeleteConfirmPage(currentPage)}
              className="px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-500/50 text-rose-400 hover:text-rose-300 rounded-lg text-[10px] font-semibold transition flex items-center gap-1.5 shadow-md cursor-pointer"
              title="Delete Current Page and all its widgets"
            >
              <span>🗑️</span>
              <span>Delete Page</span>
            </button>
          )}
        </div>
      </div>

      {/* ──── SWIPE TRANSITION SETTINGS MODAL ──── */}
      {activeTransitionDirection && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl max-w-sm w-full space-y-4 shadow-2xl relative">
            <button
              onClick={() => setActiveTransitionDirection(null)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition"
            >
              ✕
            </button>
            <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider">Swipe Transition Settings</h3>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Configure the gesture swipe animation between this page and the <strong>{String(activeTransitionDirection || '').toUpperCase()}</strong> page.
            </p>

            <div className="space-y-3">
              <div>
                <PropLabel>Transition Effect</PropLabel>
                <select
                  value={selectedAnimation}
                  onChange={(e) => setSelectedAnimation(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="scroll_left">Scroll Left</option>
                  <option value="scroll_right">Scroll Right</option>
                  <option value="scroll_up">Scroll Up</option>
                  <option value="scroll_down">Scroll Down</option>
                  <option value="fade">Fade Overlay</option>
                  <option value="none">Instant Switch (None)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-3 border-t border-slate-850">
              <button
                onClick={() => setActiveTransitionDirection(null)}
                className="px-3.5 py-1.5 bg-slate-950 border border-slate-850 hover:bg-slate-850 transition rounded text-xs text-slate-400 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveTransition}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded transition shadow-md shadow-blue-500/10"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ──── PAGE RIGHT-CLICK CONTEXT MENU ──── */}
      {pageContextMenu && (
        <div
          className="fixed bg-slate-900/95 border border-slate-800 backdrop-blur-md rounded-xl p-1.5 shadow-2xl z-50 min-w-[160px] animate-fade-slide-up"
          style={{ left: pageContextMenu.x, top: pageContextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 border-b border-slate-800/80 mb-1">
            📄 {pageContextMenu.page.name || pageContextMenu.page.id}
          </div>
          <button
            onClick={() => {
              setActivePageId(pageContextMenu.page.id);
              setPageContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2 transition"
          >
            <span>👁️</span> Switch to Page
          </button>
          <button
            onClick={() => {
              const p = pageContextMenu.page;
              setPageContextMenu(null);
              if (currentScreen?.pages?.length <= 1) {
                alert('Cannot delete the only remaining page on this screen. At least 1 page is required.');
                return;
              }
              setDeleteConfirmPage(p);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 flex items-center gap-2 transition"
          >
            <span>🗑️</span> Delete Page...
          </button>
        </div>
      )}

      {/* ──── CANVA-STYLE WIDGET RIGHT-CLICK CONTEXT MENU ──── */}
      {widgetContextMenu && (
        <div
          className="fixed bg-slate-900/95 border border-slate-750/90 backdrop-blur-2xl rounded-2xl p-1.5 shadow-2xl z-50 min-w-[230px] select-none text-slate-200 animate-fade-slide-up ring-1 ring-white/10"
          style={{ left: widgetContextMenu.x, top: widgetContextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Info */}
          <div className="px-3 py-2 border-b border-slate-800/80 flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-blue-400 text-xs font-bold">✦</span>
              <span className="text-[11px] font-bold text-slate-200 truncate">
                {widgetContextMenu.widget.name || widgetContextMenu.widget.type}
              </span>
            </div>
            <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-blue-950/90 border border-blue-800/50 text-blue-300 font-mono font-bold shrink-0">
              {widgetContextMenu.widget.type}
            </span>
          </div>

          {/* Layer Hierarchy Sub-section */}
          <div className="px-2.5 pt-1.5 pb-0.5 text-[9px] font-bold text-slate-500 uppercase tracking-wider">
            Layer Hierarchy
          </div>

          <button
            onClick={() => {
              bringToFront(activeScreenId, widgetContextMenu.widgetId);
              pushHistory();
              setWidgetContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-blue-600/20 hover:text-blue-300 flex items-center justify-between transition group"
          >
            <span className="flex items-center gap-2">
              <span className="text-slate-400 group-hover:text-blue-400 font-bold w-4 text-center">⤊</span>
              <span>Bring to Front</span>
            </span>
            <span className="text-[9px] font-mono text-slate-500 group-hover:text-slate-400">Ctrl+Shift+]</span>
          </button>

          <button
            onClick={() => {
              bringForward(activeScreenId, widgetContextMenu.widgetId);
              pushHistory();
              setWidgetContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-blue-600/20 hover:text-blue-300 flex items-center justify-between transition group"
          >
            <span className="flex items-center gap-2">
              <span className="text-slate-400 group-hover:text-blue-400 font-bold w-4 text-center">↑</span>
              <span>Bring Forward</span>
            </span>
            <span className="text-[9px] font-mono text-slate-500 group-hover:text-slate-400">Ctrl+]</span>
          </button>

          <button
            onClick={() => {
              sendBackward(activeScreenId, widgetContextMenu.widgetId);
              pushHistory();
              setWidgetContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-blue-600/20 hover:text-blue-300 flex items-center justify-between transition group"
          >
            <span className="flex items-center gap-2">
              <span className="text-slate-400 group-hover:text-blue-400 font-bold w-4 text-center">↓</span>
              <span>Send Backward</span>
            </span>
            <span className="text-[9px] font-mono text-slate-500 group-hover:text-slate-400">Ctrl+[</span>
          </button>

          <button
            onClick={() => {
              sendToBack(activeScreenId, widgetContextMenu.widgetId);
              pushHistory();
              setWidgetContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-blue-600/20 hover:text-blue-300 flex items-center justify-between transition group"
          >
            <span className="flex items-center gap-2">
              <span className="text-slate-400 group-hover:text-blue-400 font-bold w-4 text-center">⤋</span>
              <span>Send to Back</span>
            </span>
            <span className="text-[9px] font-mono text-slate-500 group-hover:text-slate-400">Ctrl+Shift+[</span>
          </button>

          {/* Divider */}
          <div className="h-px bg-slate-800/80 my-1" />

          {/* Quick Actions */}
          <button
            onClick={() => {
              duplicateWidget(activeScreenId, widgetContextMenu.widgetId);
              pushHistory();
              setWidgetContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center justify-between transition group"
          >
            <span className="flex items-center gap-2">
              <span className="w-4 text-center">📋</span>
              <span>Duplicate</span>
            </span>
            <span className="text-[9px] font-mono text-slate-500 group-hover:text-slate-400">Ctrl+D</span>
          </button>

          <button
            onClick={() => {
              toggleWidgetLock(activeScreenId, widgetContextMenu.widgetId);
              pushHistory();
              setWidgetContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2 transition"
          >
            <span className="w-4 text-center">{widgetContextMenu.widget.locked ? '🔓' : '🔒'}</span>
            <span>{widgetContextMenu.widget.locked ? 'Unlock Widget' : 'Lock Widget'}</span>
          </button>

          <button
            onClick={() => {
              toggleWidgetVisibility(activeScreenId, widgetContextMenu.widgetId);
              pushHistory();
              setWidgetContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2 transition"
          >
            <span className="w-4 text-center">{widgetContextMenu.widget.visible ? '🚫' : '👁️'}</span>
            <span>{widgetContextMenu.widget.visible ? 'Hide Widget' : 'Show Widget'}</span>
          </button>

          {/* Divider */}
          <div className="h-px bg-slate-800/80 my-1" />

          {/* Delete Action */}
          <button
            onClick={() => {
              removeWidget(activeScreenId, widgetContextMenu.widgetId);
              selectWidget(null);
              pushHistory();
              setWidgetContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-400 hover:bg-rose-500/15 hover:text-rose-300 flex items-center justify-between transition"
          >
            <span className="flex items-center gap-2">
              <span className="w-4 text-center">🗑️</span>
              <span>Delete Widget</span>
            </span>
            <span className="text-[9px] font-mono text-rose-500/70">Del</span>
          </button>
        </div>
      )}

      {/* ──── CUSTOM PAGE CONTEXT MENU (Right Click) ──── */}
      {pageContextMenu && (
        <div
          style={{
            left: Math.min(pageContextMenu.x, window.innerWidth - 200),
            top: Math.min(pageContextMenu.y, window.innerHeight - 150),
          }}
          className="fixed z-50 bg-slate-900/95 backdrop-blur-md border border-slate-750 shadow-2xl rounded-xl p-1.5 min-w-[190px] animate-fade-slide-up select-none pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-2.5 py-1.5 text-[11px] font-bold text-slate-300 border-b border-slate-800 flex items-center justify-between">
            <span className="truncate max-w-[120px]">{pageContextMenu.page.name || 'Page'}</span>
            <span className="font-mono text-[9px] text-slate-500">({pageContextMenu.page.gridX || 0}, {pageContextMenu.page.gridY || 0})</span>
          </div>

          <button
            onClick={() => {
              setActivePageId(pageContextMenu.page.id);
              setPageContextMenu(null);
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2 transition mt-1 cursor-pointer"
          >
            <span>👁️</span>
            <span>Switch to This Page</span>
          </button>

          {currentPages.length > 1 && (
            <button
              onClick={() => {
                setDeleteConfirmPage(pageContextMenu.page);
                setPageContextMenu(null);
              }}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-400 hover:bg-rose-500/15 hover:text-rose-300 flex items-center gap-2 transition cursor-pointer"
            >
              <span>🗑️</span>
              <span>Delete Page</span>
            </button>
          )}
        </div>
      )}

      {/* ──── DELETE PAGE CONFIRMATION WARNING MODAL ──── */}
      {deleteConfirmPage && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fade-slide-up">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-sm w-full space-y-4 shadow-2xl relative text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto text-xl font-bold">
              ⚠️
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">Delete Page Warning</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Are you sure you want to delete <span className="text-white font-semibold">"{deleteConfirmPage.name || deleteConfirmPage.id}"</span>?
              </p>
              <p className="text-[11px] text-rose-400/90 mt-2 font-medium bg-rose-950/40 p-2.5 rounded-xl border border-rose-900/40 leading-relaxed">
                All widgets inside this page will be permanently removed.
              </p>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => setDeleteConfirmPage(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deletePage(activeScreenId, deleteConfirmPage.id);
                  setDeleteConfirmPage(null);
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-rose-600/30"
              >
                Delete Page
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  </ErrorBoundary>
  );
}
