import React, { useState, useCallback } from 'react';
import { useWidgetStore } from '../store/useWidgetStore.js';
import { useProjectStore } from '../store/useProjectStore.js';
import { useDeviceStore } from '../store/useDeviceStore.js';
import WallpaperCropperModal from './WallpaperCropperModal.jsx';
import IconGalleryPanel from './IconLibrary/IconGalleryPanel.jsx';
import PackageWidgetsPanel from './PackageWidgetsPanel.jsx';
import { getDefaultProps, getDefaultSize, getDefaultStates } from '../utils/widgetDefaults.js';

const WIDGET_TEMPLATES = [
  { type: 'text', label: 'Label / Text', icon: 'T', description: 'Simple text label' },
  { type: 'rect', label: 'Container', icon: '▢', description: 'Div container / shape' },
  { type: 'button', label: 'Button', icon: '⧇', description: 'Interactive button' },
  { type: 'image', label: 'Image', icon: '🖼', description: 'Static graphic asset' },
  { type: 'textarea', label: 'TextArea', icon: '✍', description: 'Multi-line text input' },
  { type: 'clock', label: 'Clock', icon: '🕒', description: 'Time display widget' },
  { type: 'date', label: 'Date', icon: '📅', description: 'Day/date stamp' },
  { type: 'slider', label: 'Slider', icon: '⎯', description: 'Adjustable range input' },
  { type: 'switch', label: 'Switch', icon: '◑', description: 'On/off toggle' },
  { type: 'arc', label: 'Arc / Gauge', icon: '◔', description: 'Circular progress' },
  { type: 'activity_rings', label: 'Activity Rings', icon: '◎', description: 'Concentric fitness rings' },
  { type: 'bar', label: 'Progress Bar', icon: '▬', description: 'Horizontal bar' },
  { type: 'checkbox', label: 'Checkbox', icon: '☑', description: 'Check toggle' },
  { type: 'dropdown', label: 'Dropdown', icon: '▾', description: 'Selection menu' },
  { type: 'spinner', label: 'Spinner', icon: '◌', description: 'Loading indicator' },
  { type: 'keyboard', label: 'Keyboard', icon: '⌨', description: 'Alphanumeric keyboard' },
  { type: 'notification_bar', label: 'Status Bar', icon: '🔋', description: 'Top battery/wifi bar' },
  { type: 'navbar', label: 'Smart Nav Bar', icon: '━', description: 'Bottom pill bar (Swipe Up=Home, Side=Back)' },
];

const WIDGET_TYPE_ICONS = {
  text: 'T', rect: '▢', button: '⧇', image: '🖼', textarea: '✍',
  clock: '🕒', date: '📅', keyboard: '⌨', notification_bar: '🔋', navbar: '━',
  clock_hour: 'H', clock_minute: 'M', clock_separator: ':',
  slider: '⎯', switch: '◑', arc: '◔', activity_rings: '◎', bar: '▬',
  checkbox: '☑', dropdown: '▾', spinner: '◌',
  status_clock: '🕒', status_wifi: '📶', status_battery: '🔋',
};

// Clock sub-elements definition for the expanded layer view
const CLOCK_SUB_ELEMENTS = [
  { key: 'hour',      label: 'Hour (HH)',      colorProp: 'hourColor',      defaultColor: '#ffffff' },
  { key: 'separator', label: 'Separator',       colorProp: 'separatorColor', defaultColor: '#94a3b8' },
  { key: 'minute',    label: 'Minute (MM)',     colorProp: 'minuteColor',    defaultColor: '#3b82f6' },
  { key: 'second',    label: 'Second (SS)',     colorProp: 'secColor',       defaultColor: '#ef4444' },
];

// ── Palette Panel ─────────────────────────────────────────────────────────────
function PalettePanel() {
  const { addWidget, selectWidget, widgets } = useWidgetStore();
  const { activeScreenId, activePageId, pushHistory } = useProjectStore();
  const { selectedDevice } = useDeviceStore();

  const handleDragStart = (e, widgetType) => {
    e.dataTransfer.setData('application/reactflow', widgetType);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleAddWidget = (widgetType) => {
    if (!activeScreenId) return;
    const activeWidgets = widgets[activeScreenId] || [];
    const { width, height } = getDefaultSize(widgetType, selectedDevice?.width || 240);

    let x = Math.max(0, Math.round((selectedDevice?.width - width) / 2));
    let y = Math.max(0, Math.round((selectedDevice?.height - height) / 2));
    if (widgetType === 'notification_bar') {
      x = 0;
      y = 0;
    } else if (widgetType === 'navbar') {
      x = Math.max(0, Math.round((selectedDevice?.width - width) / 2));
      y = Math.max(0, (selectedDevice?.height || 410) - height - 8);
    }

    const initialProps = getDefaultProps(widgetType);
    const defaultStates = getDefaultStates(widgetType, initialProps);

    const newWidget = {
      id: `widget-${Date.now()}`,
      name: `${widgetType}_${activeWidgets.length + 1}`,
      type: widgetType,
      screenId: activeScreenId,
      pageId: activePageId || 'page-1',
      x,
      y,
      width,
      height,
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

  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-2">
      {WIDGET_TEMPLATES.map((tpl) => (
        <div
          key={tpl.type}
          draggable
          onDragStart={(e) => handleDragStart(e, tpl.type)}
          onClick={() => handleAddWidget(tpl.type)}
          className="flex items-center gap-3 p-2.5 bg-[#0A0A0C] hover:bg-[#101014] border border-[#1F1F24] hover:border-[#33333A] rounded-xl cursor-pointer transition-all hover:-translate-y-px group select-none shadow-sm"
        >
          <div className="w-8 h-8 rounded-lg bg-[#101014] border border-[#26262B] group-hover:border-[#3E3E48] text-white flex items-center justify-center font-mono font-bold text-xs transition-colors shrink-0">
            {tpl.icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-white group-hover:text-white transition-colors truncate">{tpl.label}</div>
            <div className="text-[11px] text-[#E5E5EA] font-medium truncate">{tpl.description}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Clock Sub-Layer Rows ──────────────────────────────────────────────────────
function ClockSubLayers({ widget, onSelectElement }) {
  const props = widget.props || {};
  const isDigital = (props.clockMode || 'digital') === 'digital';
  const elements = isDigital
    ? CLOCK_SUB_ELEMENTS.filter((el) => el.key !== 'second' || props.showSeconds)
    : [{ key: 'hour_hand', label: 'Hour Hand', colorProp: 'handHourColor', defaultColor: '#ffffff' },
       { key: 'min_hand',  label: 'Minute Hand', colorProp: 'handMinuteColor', defaultColor: '#3b82f6' },
       { key: 'sec_hand',  label: 'Second Hand', colorProp: 'handSecondColor', defaultColor: '#ef4444' }];

  return (
    <div className="ml-6 mt-1 space-y-0.5 border-l border-slate-800 pl-2">
      {elements.map((el) => {
        const color = props[el.colorProp] || el.defaultColor;
        const isHidden = el.key === 'separator' && props.separatorVisible === false;
        const isSecondHidden = (el.key === 'second' || el.key === 'sec_hand') &&
          (props.showSeconds === false || props.showAnalogSeconds === false);
        const dimmed = isHidden || isSecondHidden;

        return (
          <div
            key={el.key}
            onClick={() => onSelectElement(el.key)}
            className={`flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-all hover:bg-slate-800/60 ${dimmed ? 'opacity-40' : ''}`}
          >
            <div className="w-3 h-3 rounded-full border border-slate-700 shrink-0" style={{ backgroundColor: color }} />
            <span className="text-[10px] text-slate-400 truncate flex-1">{el.label}</span>
            {dimmed && <span className="text-[9px] text-slate-500">hidden</span>}
          </div>
        );
      })}
    </div>
  );
}

// ── Group Row ─────────────────────────────────────────────────────────────────
function GroupRow({ group, screenWidgets, onSelectWidget, selectedWidgetId, selectedWidgetIds, pushHistory, screenId }) {
  const { toggleGroupCollapse, toggleGroupLock, deleteGroup, dissolveGroup } = useWidgetStore();
  const members = screenWidgets.filter((w) => group.memberIds.includes(w.id));
  const allLocked = members.length > 0 && members.every((w) => w.locked);

  return (
    <div className="border border-slate-700/60 rounded overflow-hidden">
      {/* Group header */}
      <div className={`flex items-center gap-1.5 px-2 py-2 bg-slate-800/60 ${group.collapsed ? '' : 'border-b border-slate-700/40'}`}>
        <button
          onClick={() => toggleGroupCollapse(group.id)}
          className="w-4 h-4 flex items-center justify-center text-slate-400 hover:text-slate-200 transition text-[11px]"
        >
          {group.collapsed ? '▶' : '▼'}
        </button>
        <span className="text-[10px] font-bold text-slate-300 flex-1 truncate">📁 {group.name}</span>

        {/* Group actions */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => { toggleGroupLock(screenId, group.id); pushHistory(); }}
            className={`w-5 h-5 flex items-center justify-center rounded text-[10px] transition ${allLocked ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'}`}
            title={allLocked ? 'Unlock all' : 'Lock all'}
          >
            {allLocked ? '🔒' : '🔓'}
          </button>
          <button
            onClick={() => { dissolveGroup(screenId, group.id); pushHistory(); }}
            className="w-5 h-5 flex items-center justify-center rounded text-[10px] text-blue-500 hover:text-blue-400 transition"
            title="Joint — dissolve group, keep widgets"
          >
            ⊕
          </button>
          <button
            onClick={() => { deleteGroup(screenId, group.id); pushHistory(); }}
            className="w-5 h-5 flex items-center justify-center rounded text-[10px] text-red-500/60 hover:text-red-400 transition"
            title="Delete group + all members"
          >
            🗑
          </button>
        </div>
      </div>

      {/* Member rows */}
      {!group.collapsed && (
        <div className="space-y-0">
          {members.map((w) => (
            <LayerRow
              key={w.id}
              widget={w}
              isSelected={selectedWidgetId === w.id || selectedWidgetIds.includes(w.id)}
              onSelect={(e) => onSelectWidget(e, w.id)}
              screenId={screenId}
              pushHistory={pushHistory}
              indented
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Individual Layer Row ──────────────────────────────────────────────────────
function LayerRow({ widget, isSelected, onSelect, screenId, pushHistory, indented = false }) {
  const {
    toggleWidgetVisibility, toggleWidgetLock, reorderWidgets, widgets,
    splitClockWidget, joinClockWidgets, splitStatusBarWidget, joinStatusBarWidgets,
    bringToFront, bringForward, sendBackward, sendToBack, duplicateWidget, removeWidget
  } = useWidgetStore();
  const [clockExpanded, setClockExpanded] = useState(false);

  const isClockWidget = widget.type === 'clock';
  const isClockSubWidget = ['clock_hour', 'clock_minute', 'clock_separator'].includes(widget.type);
  const isSbarWidget = widget.type === 'notification_bar';
  const isSbarSubWidget = ['status_clock', 'status_wifi', 'status_battery'].includes(widget.type);

  const list = widgets[screenId] || [];
  const idx = list.findIndex((w) => w.id === widget.id);

  const handleMove = (action) => {
    if (action === 'top') {
      bringToFront(screenId, widget.id);
    } else if (action === 'up') {
      bringForward(screenId, widget.id);
    } else if (action === 'down') {
      sendBackward(screenId, widget.id);
    } else if (action === 'bottom') {
      sendToBack(screenId, widget.id);
    }
    pushHistory();
  };

  const handleClockSplitToggle = (e) => {
    e.stopPropagation();
    splitClockWidget(screenId, widget.id);
    pushHistory();
  };

  const handleClockJoin = (e) => {
    e.stopPropagation();
    const sourceId = widget._splitSourceId;
    const siblings = list
      .filter((w) => ['clock_hour', 'clock_minute', 'clock_separator'].includes(w.type) && w._splitSourceId === sourceId)
      .map((w) => w.id);
    if (siblings.length > 0) {
      joinClockWidgets(screenId, siblings);
      pushHistory();
    }
  };

  const handleSbarSplitToggle = (e) => {
    e.stopPropagation();
    splitStatusBarWidget(screenId, widget.id);
    pushHistory();
  };

  const handleSbarJoin = (e) => {
    e.stopPropagation();
    const sourceId = widget._splitSourceId;
    const siblings = list
      .filter((w) => ['status_clock', 'status_wifi', 'status_battery'].includes(w.type) && w._splitSourceId === sourceId)
      .map((w) => w.id);
    if (siblings.length > 0) {
      joinStatusBarWidgets(screenId, siblings);
      pushHistory();
    }
  };

  const handleSbarJoinFromParent = (e) => {
    e.stopPropagation();
    const siblings = list
      .filter((w) => ['status_clock', 'status_wifi', 'status_battery'].includes(w.type) && w._splitSourceId === widget.id)
      .map((w) => w.id);
    if (siblings.length > 0) {
      joinStatusBarWidgets(screenId, siblings);
      pushHistory();
    }
  };

  // Get display name for the widget type
  const getDisplayName = () => {
    switch (widget.type) {
      case 'clock_hour': return 'Hour (HH)';
      case 'clock_minute': return 'Minute (MM)';
      case 'clock_separator': return 'Separator';
      case 'notification_bar': return 'Status Bar';
      case 'status_clock': return 'Status Clock';
      case 'status_wifi': return 'Status WiFi';
      case 'status_battery': return 'Status Battery';
      default: {
        const typeStr = String(widget?.type || 'widget');
        return typeStr.charAt(0).toUpperCase() + typeStr.slice(1).replace('_', ' ');
      }
    }
  };

  return (
    <div className={indented ? 'border-l border-slate-800/60 ml-3' : ''}>
      <div
        onClick={onSelect}
        className={`group flex items-center gap-1.5 px-2 py-2 rounded cursor-pointer transition-all select-none ${
          isSelected
            ? 'bg-blue-600/20 border border-blue-500/40'
            : 'bg-slate-800/30 border border-transparent hover:bg-slate-800/60 hover:border-slate-700/50'
        } ${indented ? 'rounded-none' : ''}`}
      >
        {/* Clock expand toggle */}
        {isClockWidget && (
          <button
            onClick={(e) => { e.stopPropagation(); setClockExpanded(!clockExpanded); }}
            className="w-4 h-4 flex items-center justify-center text-slate-400 hover:text-slate-200 transition text-[10px] shrink-0"
            title="Expand clock elements"
          >
            {clockExpanded ? '▼' : '▶'}
          </button>
        )}
        {!isClockWidget && <div className="w-4 h-4 shrink-0" />}

        {/* Type icon */}
        <div className={`w-5 h-5 rounded text-[10px] flex items-center justify-center shrink-0 ${isSelected ? 'bg-blue-600/30 text-blue-300' : 'bg-slate-900 text-slate-400'}`}>
          {WIDGET_TYPE_ICONS[widget.type] || '?'}
        </div>

        {/* Name */}
        <div className="flex-1 min-w-0">
          <div className={`text-[11px] font-medium truncate ${isSelected ? 'text-blue-200' : 'text-slate-300'}`}>
            {getDisplayName()}
          </div>
        </div>

        {/* Split clock button */}
        {isClockWidget && (
          <button
            onClick={handleClockSplitToggle}
            className="shrink-0 px-1.5 py-0.5 text-[9px] rounded border transition font-bold bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-blue-500"
            title="Split into independent hour/minute/separator widgets"
          >
            Split
          </button>
        )}

        {/* Split status bar button */}
        {isSbarWidget && (
          <button
            onClick={widget.props?.isSplit ? handleSbarJoinFromParent : handleSbarSplitToggle}
            className={`shrink-0 px-1.5 py-0.5 text-[9px] rounded border transition font-bold ${
              widget.props?.isSplit
                ? 'bg-blue-600/20 border-blue-500/40 text-blue-400 hover:bg-blue-600/30'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-blue-500'
            }`}
            title={widget.props?.isSplit ? "Joint — merge back to single status bar" : "Split into independent elements"}
          >
            {widget.props?.isSplit ? 'Joint' : 'Split'}
          </button>
        )}

        {/* Join button for split clock sub-widgets */}
        {isClockSubWidget && (
          <button
            onClick={handleClockJoin}
            className="shrink-0 px-1.5 py-0.5 text-[9px] rounded border transition font-bold bg-blue-600/20 border-blue-500/40 text-blue-400 hover:bg-blue-600/30"
            title="Joint — merge back to single clock widget"
          >
            Joint
          </button>
        )}

        {/* Join button for split status sub-widgets */}
        {isSbarSubWidget && (
          <button
            onClick={handleSbarJoin}
            className="shrink-0 px-1.5 py-0.5 text-[9px] rounded border transition font-bold bg-blue-600/20 border-blue-500/40 text-blue-400 hover:bg-blue-600/30"
            title="Joint — merge back to single status bar"
          >
            Joint
          </button>
        )}

        {/* Controls: show on hover */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity ml-0.5">
          <button
            onClick={(e) => { e.stopPropagation(); toggleWidgetVisibility(screenId, widget.id); pushHistory(); }}
            className={`w-5 h-5 flex items-center justify-center rounded text-[10px] transition ${widget.visible ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-400'}`}
            title={widget.visible ? 'Hide' : 'Show'}
          >
            {widget.visible ? '👁' : '🚫'}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); toggleWidgetLock(screenId, widget.id); pushHistory(); }}
            className={`w-5 h-5 flex items-center justify-center rounded text-[10px] transition ${widget.locked ? 'text-amber-400' : 'text-slate-500 hover:text-slate-400'}`}
            title={widget.locked ? 'Unlock' : 'Lock'}
          >
            {widget.locked ? '🔒' : '🔓'}
          </button>
          {!indented && (
            <div className="flex items-center gap-0.5 border-l border-slate-750/60 pl-1 ml-0.5">
              <button onClick={(e) => { e.stopPropagation(); handleMove('top'); }} className="w-5 h-5 flex items-center justify-center rounded text-[10px] text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition font-bold" title="Bring to Front (Paling Atas)">⤊</button>
              <button onClick={(e) => { e.stopPropagation(); handleMove('up'); }} className="w-5 h-5 flex items-center justify-center rounded text-[10px] text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition font-bold" title="Bring Forward (Maju 1)">↑</button>
              <button onClick={(e) => { e.stopPropagation(); handleMove('down'); }} className="w-5 h-5 flex items-center justify-center rounded text-[10px] text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition font-bold" title="Send Backward (Mundur 1)">↓</button>
              <button onClick={(e) => { e.stopPropagation(); handleMove('bottom'); }} className="w-5 h-5 flex items-center justify-center rounded text-[10px] text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition font-bold" title="Send to Back (Paling Bawah)">⤋</button>
            </div>
          )}
        </div>
      </div>

      {/* Clock sub-elements */}
      {isClockWidget && clockExpanded && (
        <ClockSubLayers
          widget={widget}
          onSelectElement={(elKey) => {
            // Clicking a clock sub-element just selects the parent clock widget
            // (the RightPanel already has accordions per element)
            onSelect();
          }}
        />
      )}
    </div>
  );
}

// ── Dedicated Status Bar System Group Row ─────────────────────────────────────
function StatusBarGroupRow({
  statusBarWidgets = [],
  screenId,
  currentScreen,
  selectedWidgetId,
  selectedWidgetIds,
  onSelectWidget,
  pushHistory,
}) {
  const [expanded, setExpanded] = useState(true);
  const { addWidget, updateWidgetVisibility, selectWidget, clearMultiSelect } = useWidgetStore();
  const { updateScreenStatusBarConfig } = useProjectStore();

  const isEnabled = currentScreen?.statusBarConfig?.enabled !== false;
  const isSelectedGroup = statusBarWidgets.some((w) => w.id === selectedWidgetId || selectedWidgetIds?.includes(w.id));

  // Determine which sub-members exist
  const clockWidget = statusBarWidgets.find((w) => w.type === 'status_clock' || w.name?.includes('clock'));
  const wifiWidget = statusBarWidgets.find((w) => w.type === 'status_wifi' || w.name?.includes('wifi'));
  const batteryWidget = statusBarWidgets.find((w) => w.type === 'status_battery' || w.name?.includes('battery'));
  const barBgWidget = statusBarWidgets.find((w) => w.type === 'notification_bar' || w.name?.includes('status_bar_bg') || w.name === 'status_bar');

  const handleGroupHeaderClick = (e) => {
    e.stopPropagation();
    if (barBgWidget) {
      clearMultiSelect();
      selectWidget(barBgWidget.id);
    } else if (statusBarWidgets.length > 0) {
      clearMultiSelect();
      selectWidget(statusBarWidgets[0].id);
    } else {
      clearMultiSelect();
      selectWidget(null);
    }
  };

  const handleToggleGlobalVisibility = (e) => {
    e.stopPropagation();
    const newActive = !isEnabled;
    updateScreenStatusBarConfig(screenId, { enabled: newActive });
    statusBarWidgets.forEach((w) => {
      updateWidgetVisibility(screenId, w.id, newActive);
    });
    pushHistory();
  };

  const handleAddMember = (type) => {
    if (type === 'clock') {
      const newWidget = {
        id: `status-clock-${Date.now().toString(36)}`,
        name: 'status_clock',
        type: 'status_clock',
        pageId: 'persistent',
        x: 24,
        y: 6,
        width: 64,
        height: 18,
        zIndex: 999,
        visible: true,
        props: { text: '10:09', fontSize: 12, color: '#ffffff', positionMode: 'left' },
      };
      addWidget(screenId, newWidget);
      selectWidget(newWidget.id);
    } else if (type === 'wifi') {
      const newWidget = {
        id: `status-wifi-${Date.now().toString(36)}`,
        name: 'status_wifi',
        type: 'status_wifi',
        pageId: 'persistent',
        x: 320,
        y: 6,
        width: 24,
        height: 18,
        zIndex: 999,
        visible: true,
        props: { color: '#ffffff', wifiStyle: 'classic', positionMode: 'right' },
      };
      addWidget(screenId, newWidget);
      selectWidget(newWidget.id);
    } else if (type === 'battery') {
      const newWidget = {
        id: `status-battery-${Date.now().toString(36)}`,
        name: 'status_battery',
        type: 'status_battery',
        pageId: 'persistent',
        x: 350,
        y: 6,
        width: 38,
        height: 18,
        zIndex: 999,
        visible: true,
        props: { batteryLevel: 88, color: '#ffffff', positionMode: 'right' },
      };
      addWidget(screenId, newWidget);
      selectWidget(newWidget.id);
    } else if (type === 'bar') {
      const newWidget = {
        id: `status-bar-${Date.now().toString(36)}`,
        name: 'status_bar',
        type: 'notification_bar',
        pageId: 'persistent',
        x: 0,
        y: 0,
        width: 410,
        height: 28,
        zIndex: 998,
        visible: true,
        props: { barStyle: 'transparent', transparentBg: true, bgColor: '#0f172a', color: '#ffffff' },
      };
      addWidget(screenId, newWidget);
      selectWidget(newWidget.id);
    }
    pushHistory();
  };

  return (
    <div className={`rounded-xl border transition-all mb-2.5 overflow-hidden ${
      isSelectedGroup ? 'border-cyan-500/60 bg-cyan-950/30' : 'border-cyan-500/25 bg-slate-950/70'
    }`}>
      {/* Group Header */}
      <div
        onClick={handleGroupHeaderClick}
        className="flex items-center justify-between p-2 cursor-pointer hover:bg-cyan-500/10 transition select-none group"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
            className="w-4 h-4 flex items-center justify-center text-cyan-400 hover:text-cyan-200 text-[10px] shrink-0"
          >
            {expanded ? '▼' : '▶'}
          </button>
          <div className="w-5 h-5 rounded bg-cyan-600/20 text-cyan-300 text-xs flex items-center justify-center shrink-0">
            📶
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-200 transition">
              Status Bar
            </span>
            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-semibold uppercase tracking-wider">
              Overlay
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleToggleGlobalVisibility}
            className={`w-5 h-5 flex items-center justify-center rounded text-[10px] transition ${
              isEnabled ? 'text-cyan-400 hover:text-white' : 'text-slate-600 hover:text-slate-400'
            }`}
            title={isEnabled ? 'Hide all status bar elements' : 'Show status bar elements'}
          >
            {isEnabled ? '👁' : '🚫'}
          </button>
        </div>
      </div>

      {/* Expanded Members View */}
      {expanded && (
        <div className="px-2 pb-2 pt-1 border-t border-cyan-500/15 space-y-1 bg-slate-950/40">
          {statusBarWidgets.length > 0 ? (
            statusBarWidgets.map((w) => {
              const isSelected = selectedWidgetId === w.id || selectedWidgetIds?.includes(w.id);
              return (
                <LayerRow
                  key={w.id}
                  widget={w}
                  isSelected={isSelected}
                  onSelect={(e) => onSelectWidget(e ?? { ctrlKey: false }, w.id)}
                  screenId={screenId}
                  pushHistory={pushHistory}
                  indented
                />
              );
            })
          ) : (
            <p className="text-[10px] text-slate-400 px-2 py-1 italic">
              Belum ada widget di dalam status bar.
            </p>
          )}

          {/* Quick Add / Manage Bar Members Buttons */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-1.5 px-1">
              <span className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">
                Member Status Bar:
              </span>
              <button
                type="button"
                onClick={handleGroupHeaderClick}
                className="text-[9px] text-cyan-400 hover:text-cyan-300 font-bold"
              >
                ⚙ Master Settings
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => (!clockWidget ? handleAddMember('clock') : onSelectWidget({ ctrlKey: false }, clockWidget.id))}
                className={`px-1.5 py-1 rounded text-[10px] font-medium border text-center transition flex items-center justify-center gap-1 ${
                  clockWidget
                    ? 'bg-blue-950/40 border-blue-500/30 text-blue-300 hover:bg-blue-900/40'
                    : 'bg-slate-900 border-dashed border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'
                }`}
                title={clockWidget ? 'Pilih Status Clock' : 'Tambahkan Status Clock'}
              >
                <span>🕒</span>
                <span>{clockWidget ? 'Clock' : '+ Clock'}</span>
              </button>

              <button
                type="button"
                onClick={() => (!wifiWidget ? handleAddMember('wifi') : onSelectWidget({ ctrlKey: false }, wifiWidget.id))}
                className={`px-1.5 py-1 rounded text-[10px] font-medium border text-center transition flex items-center justify-center gap-1 ${
                  wifiWidget
                    ? 'bg-blue-950/40 border-blue-500/30 text-blue-300 hover:bg-blue-900/40'
                    : 'bg-slate-900 border-dashed border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'
                }`}
                title={wifiWidget ? 'Pilih Status WiFi' : 'Tambahkan Status WiFi'}
              >
                <span>📶</span>
                <span>{wifiWidget ? 'WiFi' : '+ WiFi'}</span>
              </button>

              <button
                type="button"
                onClick={() => (!batteryWidget ? handleAddMember('battery') : onSelectWidget({ ctrlKey: false }, batteryWidget.id))}
                className={`px-1.5 py-1 rounded text-[10px] font-medium border text-center transition flex items-center justify-center gap-1 ${
                  batteryWidget
                    ? 'bg-blue-950/40 border-blue-500/30 text-blue-300 hover:bg-blue-900/40'
                    : 'bg-slate-900 border-dashed border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'
                }`}
                title={batteryWidget ? 'Pilih Status Battery' : 'Tambahkan Status Battery'}
              >
                <span>🔋</span>
                <span>{batteryWidget ? 'Battery' : '+ Battery'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Layers Panel ──────────────────────────────────────────────────────────────
function LayersPanel() {
  const {
    widgets, selectedWidgetId, selectedWidgetIds,
    selectWidget, toggleMultiSelect, clearMultiSelect,
    createGroup, groups,
  } = useWidgetStore();
  const { activeScreenId, activePageId, screens, setActivePageId, pushHistory, togglePageStatusBar, deletePage } = useProjectStore();

  const currentScreen = screens.find((s) => s.id === activeScreenId);
  const currentPages = currentScreen?.pages || [];
  const isMultiPage = currentPages.length > 1;
  const activePage = currentPages.find((p) => p.id === activePageId) || currentPages[0] || { id: 'page-1', name: 'Main Page' };

  // Page filter mode: 'current' (default) or a specific pageId, or 'all'
  const [pageFilter, setPageFilter] = useState('current');
  const [deleteConfirmPage, setDeleteConfirmPage] = useState(null);

  const allWidgets = widgets[activeScreenId] || [];

  // Helper to identify if widget belongs to status bar
  const isStatusBarWidget = (w) => {
    if (!w) return false;
    return (
      w.type === 'notification_bar' ||
      w.type === 'status_clock' ||
      w.type === 'status_wifi' ||
      w.type === 'status_battery' ||
      w.name === 'status_bar_bg' ||
      w.name === 'status_bar' ||
      w.isStatusBar === true ||
      (w.name && w.name.startsWith('status_')) ||
      (w.id && String(w.id).startsWith('wf-status-'))
    );
  };

  // Determine which page's widgets to display
  const targetPageId = pageFilter === 'current' ? (activePageId || currentPages[0]?.id || 'page-1') : pageFilter;

  const filteredWidgets = allWidgets.filter((w) => {
    if (pageFilter === 'all') return true;
    return w.pageId === targetPageId || w.pageId === 'persistent' || w.persistent || w.type === 'notification_bar' || !w.pageId;
  });

  // Extract status bar widgets vs body widgets
  const statusBarWidgets = allWidgets.filter(isStatusBarWidget);

  // Show from top (last) to bottom (first) for intuitive layer order (excluding status bar, which sits in its own dedicated top group)
  const orderedBodyWidgets = [...filteredWidgets].filter((w) => !isStatusBarWidget(w)).reverse();

  // Widgets that belong to groups — we'll render them inside GroupRow
  const groupedWidgetIds = new Set(
    Object.values(groups).flatMap((g) => g.memberIds)
  );

  const handleRowClick = useCallback((e, widgetId) => {
    // If widget belongs to a different page, auto switch to that page
    const clickedWidget = allWidgets.find((w) => w.id === widgetId);
    if (clickedWidget && clickedWidget.pageId && clickedWidget.pageId !== 'persistent' && clickedWidget.pageId !== activePageId) {
      setActivePageId(clickedWidget.pageId);
    }

    if (e.ctrlKey || e.metaKey) {
      toggleMultiSelect(widgetId);
    } else {
      clearMultiSelect();
      selectWidget(widgetId);
    }
  }, [allWidgets, activePageId, setActivePageId, toggleMultiSelect, clearMultiSelect, selectWidget]);

  const handleCreateGroup = () => {
    const ids = selectedWidgetIds.length > 0
      ? selectedWidgetIds
      : selectedWidgetId ? [selectedWidgetId] : [];
    if (ids.length < 2) return;
    createGroup(activeScreenId, ids, `Group ${Object.keys(groups).length + 1}`);
    pushHistory();
  };

  // Build a render list: groups first as blocks, then ungrouped widgets
  const renderItems = [];
  const renderedGroupIds = new Set();

  orderedBodyWidgets.forEach((w) => {
    if (w.groupId && groups[w.groupId]) {
      if (!renderedGroupIds.has(w.groupId)) {
        renderedGroupIds.add(w.groupId);
        renderItems.push({ type: 'group', group: groups[w.groupId] });
      }
    } else if (!groupedWidgetIds.has(w.id)) {
      renderItems.push({ type: 'widget', widget: w });
    }
  });

  const multiCount = selectedWidgetIds.length;

  return (
    <div className="flex-1 overflow-y-auto flex flex-col">
      {/* Scope / Page Filter Header when multiple pages exist */}
      {isMultiPage && (
        <div className="px-3 py-2 bg-slate-950/70 border-b border-slate-800 flex flex-col gap-1.5 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <span>📄</span> Filter by Page
            </span>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800/40 font-bold">
              {filteredWidgets.length} of {allWidgets.length}
            </span>
          </div>

          <div className="flex gap-1.5 items-center">
            <select
              value={pageFilter === 'all' ? 'all' : (pageFilter === 'current' ? activePage.id : pageFilter)}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'all') {
                  setPageFilter('all');
                } else {
                  setPageFilter('current');
                  setActivePageId(val);
                }
              }}
              className="flex-1 px-2 py-1.5 bg-slate-900 border border-slate-750 hover:border-slate-650 rounded text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-medium cursor-pointer"
            >
              <optgroup label="Single Page View (Focused)">
                {currentPages.map((p) => {
                  const pCount = allWidgets.filter((w) => w.pageId === p.id || w.pageId === 'persistent' || w.persistent || w.type === 'notification_bar').length;
                  const isCurrent = p.id === activePageId;
                  const isBarHidden = p.showStatusBar === false;
                  return (
                    <option key={p.id} value={p.id}>
                      {isCurrent ? '▶ ' : ''}{p.name || `Page (${p.gridX || 0}, ${p.gridY || 0})`} ({pCount} layers) {isBarHidden ? '· [No Bar]' : ''}
                    </option>
                  );
                })}
              </optgroup>
              <optgroup label="All Screen Pages">
                <option value="all">🌐 Show All Pages ({allWidgets.length} layers)</option>
              </optgroup>
            </select>

            <button
              onClick={() => {
                togglePageStatusBar(activeScreenId, activePage.id);
                pushHistory();
              }}
              title={activePage.showStatusBar === false ? "Status Bar is HIDDEN on this page (Click to Show)" : "Status Bar is VISIBLE on this page (Click to Hide)"}
              className={`px-2 py-1.5 rounded border text-[10px] font-bold transition flex items-center gap-1 shrink-0 ${
                activePage.showStatusBar === false
                  ? 'bg-rose-950/60 border-rose-500/40 text-rose-300 hover:bg-rose-900/60'
                  : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60'
              }`}
            >
              <span>📶</span>
              <span>{activePage.showStatusBar === false ? 'Off' : 'On'}</span>
            </button>

            {isMultiPage && (
              <button
                onClick={() => setDeleteConfirmPage(activePage)}
                title={`Delete Page "${activePage.name || activePage.id}" and all its widgets`}
                className="px-2 py-1.5 rounded border border-rose-500/40 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 text-[10px] font-bold transition flex items-center gap-1 shrink-0"
              >
                <span>🗑️</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Delete Page Confirmation Modal */}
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
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deletePage(activeScreenId, deleteConfirmPage.id);
                  setDeleteConfirmPage(null);
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                Delete Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-select toolbar */}
      {multiCount > 0 && (
        <div className="shrink-0 mx-3 mt-2 p-2 bg-blue-600/10 border border-blue-500/30 rounded flex items-center gap-2">
          <span className="text-[10px] text-blue-400 font-semibold flex-1">{multiCount} selected</span>
          {multiCount >= 2 && (
            <button
              onClick={handleCreateGroup}
              className="px-2 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-[10px] font-bold text-blue-300 rounded border border-blue-500/30 transition"
              title="Create group from selected"
            >
              📁 Group
            </button>
          )}
          <button
            onClick={clearMultiSelect}
            className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-200 text-xs transition"
          >
            ✕
          </button>
        </div>
      )}

      {orderedBodyWidgets.length === 0 && statusBarWidgets.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <span className="text-3xl mb-3 opacity-30">📑</span>
          <p className="text-xs text-slate-400">No widgets on this page.</p>
          <p className="text-[10px] text-slate-500 mt-1">Select another page or drag from Widgets tab.</p>
        </div>
      ) : (
        /* Layer list */
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {/* 📶 DEDICATED SYSTEM STATUS BAR GROUP */}
          <StatusBarGroupRow
            statusBarWidgets={statusBarWidgets}
            screenId={activeScreenId}
            currentScreen={currentScreen}
            selectedWidgetId={selectedWidgetId}
            selectedWidgetIds={selectedWidgetIds}
            onSelectWidget={(e, wid) => handleRowClick(e, wid)}
            pushHistory={pushHistory}
          />

          {renderItems.map((item) => {
            if (item.type === 'group') {
              return (
                <GroupRow
                  key={item.group.id}
                  group={item.group}
                  screenWidgets={allWidgets}
                  selectedWidgetId={selectedWidgetId}
                  selectedWidgetIds={selectedWidgetIds}
                  onSelectWidget={(e, wid) => handleRowClick(e, wid)}
                  screenId={activeScreenId}
                  pushHistory={pushHistory}
                />
              );
            }

            const w = item.widget;
            const isSelected = selectedWidgetId === w.id || selectedWidgetIds.includes(w.id);

            return (
              <LayerRow
                key={w.id}
                widget={w}
                isSelected={isSelected}
                onSelect={(e) => handleRowClick(e ?? { ctrlKey: false }, w.id)}
                screenId={activeScreenId}
                pushHistory={pushHistory}
              />
            );
          })}

          {/* Legend */}
          <div className="pt-2 border-t border-slate-800">
            <p className="text-[9px] text-slate-500 leading-relaxed px-1">
              ↑ = foreground • <kbd className="bg-slate-800 px-1 rounded">Ctrl+Click</kbd> multi-select • <span className="text-blue-600">▶</span> expand clock elements
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Wallpapers Manager Panel ──────────────────────────────────────────
function WallpapersPanel() {
  const {
    activeScreenId, screens, addWallpaperToScreen, setDefaultWallpaper,
    removeWallpaperFromScreen, updateWallpaperCrop, wallpaperMode, setWallpaperMode
  } = useProjectStore();
  const { selectedDevice } = useDeviceStore();

  const [cropperWallpaper, setCropperWallpaper] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const currentScreen = screens.find((s) => s.id === activeScreenId);
  const wallpapers = currentScreen?.wallpapers || [];

  const handleFileUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const src = evt.target.result;
      const rawName = file.name.split('.')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_');
      addWallpaperToScreen(activeScreenId, {
        name: rawName || `wallpaper_${wallpapers.length + 1}`,
        src: src,
      });
    };
    reader.readAsDataURL(file);
  };

  const currentMode = wallpaperMode || currentScreen?.wallpaperMode || 'hybrid';

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {/* ── Wallpaper Strategy Card (AMOLED & 60 FPS Optimization) ── */}
      <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <span>⚡</span>
            <span>Display Strategy</span>
          </span>
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold font-mono">
            60 FPS Spec
          </span>
        </div>

        {/* 3 Strategy Options */}
        <div className="grid grid-cols-1 gap-1.5">
          {/* Option 1: Hybrid (Recommended) */}
          <button
            type="button"
            onClick={() => setWallpaperMode('hybrid')}
            className={`p-2 rounded-lg border text-left transition-all ${
              currentMode === 'hybrid'
                ? 'border-emerald-500/60 bg-emerald-950/20 shadow-sm shadow-emerald-500/10'
                : 'border-slate-850 bg-slate-900/40 hover:bg-slate-900/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <span>⚡</span> Hybrid (Main Only)
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                Recommended
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 leading-snug">
              Wallpaper di Watchface, True Black #000000 di sub-page (Metrics, Call, Settings). Mencegah beban render DMA pada ESP32-S3.
            </p>
          </button>

          {/* Option 2: Full Wallpaper */}
          <button
            type="button"
            onClick={() => setWallpaperMode('full')}
            className={`p-2 rounded-lg border text-left transition-all ${
              currentMode === 'full'
                ? 'border-cyan-500/60 bg-cyan-950/20 shadow-sm shadow-cyan-500/10'
                : 'border-slate-850 bg-slate-900/40 hover:bg-slate-900/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <span>🖼️</span> Full Wallpaper
              </span>
              <span className="text-[9px] text-cyan-400 font-mono">Global</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 leading-snug">
              Wallpaper terpasang di semua page dan layar secara global.
            </p>
          </button>

          {/* Option 3: True Black */}
          <button
            type="button"
            onClick={() => setWallpaperMode('none')}
            className={`p-2 rounded-lg border text-left transition-all ${
              currentMode === 'none'
                ? 'border-slate-600 bg-slate-800/40 shadow-sm'
                : 'border-slate-850 bg-slate-900/40 hover:bg-slate-900/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <span>⬛</span> True Black (No Wallpaper)
              </span>
              <span className="text-[9px] text-slate-400 font-mono">AMOLED</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 leading-snug">
              Pure AMOLED 100% black background, hemat daya maksimal baterai smartwatch.
            </p>
          </button>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const file = e.dataTransfer.files?.[0];
          handleFileUpload(file);
        }}
        className={`relative flex flex-col items-center justify-center gap-2 p-5 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
          isDragOver
            ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300 scale-[1.02]'
            : 'border-slate-800 hover:border-slate-700 bg-slate-950/60 text-slate-400 hover:text-slate-200'
        }`}
      >
        <input
          type="file"
          accept="image/png, image/jpeg, image/jpg"
          onChange={(e) => handleFileUpload(e.target.files?.[0])}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        />
        <span className="text-2xl">🖼️</span>
        <div className="text-center">
          <p className="text-xs font-bold text-slate-200">Drag & Drop Wallpaper</p>
          <p className="text-[10px] text-slate-400">or click to browse PNG/JPG</p>
        </div>
      </div>

      {/* Wallpapers List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project Wallpapers ({wallpapers.length})</h3>
        </div>

        {wallpapers.length === 0 ? (
          <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl text-center text-xs text-slate-500 leading-relaxed">
            No wallpapers added yet. Drop a PNG or JPG above to add to your project!
          </div>
        ) : (
          wallpapers.map((wp) => (
            <div
              key={wp.id}
              className={`p-3 bg-slate-950 border rounded-xl space-y-2.5 transition-all ${
                wp.isDefault ? 'border-cyan-500/60 shadow-lg shadow-cyan-500/10 bg-slate-900/60' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-800 bg-black flex items-center justify-center shrink-0">
                  <img src={wp.croppedSrc || wp.originalSrc} alt={wp.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-slate-200 truncate">{wp.name}</span>
                    {wp.isDefault && (
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <p className="text-[9px] font-mono text-slate-400 truncate mt-0.5">ui_img_{wp.name}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-850/80 text-xs">
                {!wp.isDefault ? (
                  <button
                    onClick={() => setDefaultWallpaper(activeScreenId, wp.id)}
                    className="text-[10px] font-semibold text-slate-400 hover:text-cyan-400 transition"
                  >
                    ★ Set Default
                  </button>
                ) : (
                  <span className="text-[10px] text-cyan-400 font-semibold">Active Background</span>
                )}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCropperWallpaper(wp)}
                    className="text-[10px] font-semibold text-cyan-400 hover:text-cyan-300 transition flex items-center gap-1"
                  >
                    ✂️ Frame
                  </button>
                  <button
                    onClick={() => removeWallpaperFromScreen(activeScreenId, wp.id)}
                    className="text-slate-500 hover:text-rose-400 transition text-[11px] ml-1"
                    title="Remove Wallpaper"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Cropper Modal */}
      {cropperWallpaper && (
        <WallpaperCropperModal
          wallpaper={cropperWallpaper}
          device={selectedDevice}
          onSave={(croppedSrc, cropX, cropY, scale) => {
            updateWallpaperCrop(activeScreenId, cropperWallpaper.id, croppedSrc, cropX, cropY, scale);
            setCropperWallpaper(null);
          }}
          onClose={() => setCropperWallpaper(null)}
        />
      )}
    </div>
  );
}

// ── Main LeftSidebar ──────────────────────────────────────────────────────────
export default function LeftSidebar() {
  const { widgets, selectedWidgetIds } = useWidgetStore();
  const { activeScreenId, activePageId, screens, editorTab, setEditorTab } = useProjectStore();
  const { selectedDevice } = useDeviceStore();

  const [sidebarWidth, setSidebarWidth] = useState(() => {
    try {
      const saved = localStorage.getItem('watchforge_sidebar_width');
      const parsed = parseInt(saved, 10);
      return !isNaN(parsed) && parsed >= 220 && parsed <= 500 ? parsed : 268;
    } catch {
      return 268;
    }
  });
  const [isResizing, setIsResizing] = useState(false);

  const handleResizeStart = useCallback((e) => {
    e.preventDefault();
    setIsResizing(true);
    const startX = e.clientX;
    const startW = sidebarWidth;

    const onMouseMove = (moveEvent) => {
      const newW = Math.min(500, Math.max(220, startW + (moveEvent.clientX - startX)));
      setSidebarWidth(newW);
      try {
        localStorage.setItem('watchforge_sidebar_width', String(newW));
      } catch {}
    };

    const onMouseUp = () => {
      setIsResizing(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [sidebarWidth]);

  const activeTab = editorTab || 'palette';
  const handleTabChange = (tab) => {
    setEditorTab(tab);
  };

  const currentScreen = screens.find((s) => s.id === activeScreenId);
  const currentPages = currentScreen?.pages || [];
  const isMultiPage = currentPages.length > 1;
  const targetPageId = activePageId || currentPages[0]?.id || 'page-1';
  const activePageObj = currentPages.find((p) => p.id === targetPageId);

  const allWidgets = widgets[activeScreenId] || [];
  const pageWidgets = isMultiPage
    ? allWidgets.filter((w) => w.pageId === targetPageId || w.pageId === 'persistent' || w.persistent || w.type === 'notification_bar' || !w.pageId)
    : allWidgets;

  const widgetCount = pageWidgets.length;
  const multiCount = selectedWidgetIds.length;
  const wallpaperCount = currentScreen?.wallpapers?.length || 0;
  const ACC = selectedDevice?.accent || '#00F2FE';

  return (
    <aside
      style={{ width: `${sidebarWidth}px` }}
      className={`relative bg-[#050507] border-r border-[#18181C] flex flex-col h-full text-white shrink-0 ${
        isResizing ? 'select-none' : ''
      }`}
    >
      {/* Draggable Resizer Edge on right side */}
      <div
        onMouseDown={handleResizeStart}
        className="absolute top-0 -right-1 bottom-0 w-2.5 cursor-col-resize z-50 hover:bg-[#00F2FE]/40 active:bg-[#00F2FE] transition-colors group flex items-center justify-center"
        title="Drag ke kiri / kanan untuk mengubah ukuran panel"
      >
        <div className="w-0.5 h-8 bg-[#2A2A32] rounded-full group-hover:bg-[#00F2FE] transition-colors" />
      </div>

      {/* Tab bar (VOLTA V1 Pill Tabs) */}
      <div className="flex items-center gap-1 p-2 border-b border-[#18181C] shrink-0 bg-[#0A0A0C] overflow-x-auto no-sb">
        <button
          onClick={() => handleTabChange('palette')}
          className={`flex-1 py-1.5 px-2 rounded-full text-[9.5px] font-bold tracking-wider transition-all font-mono ${
            activeTab === 'palette'
              ? 'text-black font-extrabold shadow-sm'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          style={activeTab === 'palette' ? { background: ACC } : undefined}
        >
          WIDGETS
        </button>
        <button
          onClick={() => handleTabChange('packages')}
          className={`flex-1 py-1.5 px-2 rounded-full text-[9.5px] font-bold tracking-wider transition-all font-mono relative ${
            activeTab === 'packages'
              ? 'text-black font-extrabold shadow-sm'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          style={activeTab === 'packages' ? { background: ACC } : undefined}
        >
          BUNDLES
        </button>
        <button
          onClick={() => handleTabChange('layers')}
          className={`flex-1 py-1.5 px-2 rounded-full text-[9.5px] font-bold tracking-wider transition-all font-mono relative ${
            activeTab === 'layers'
              ? 'text-black font-extrabold shadow-sm'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          style={activeTab === 'layers' ? { background: ACC } : undefined}
        >
          LAYERS
          {widgetCount > 0 && (
            <span
              className={`ml-1 px-1.5 py-0.2 rounded-full text-[8px] font-bold ${
                activeTab === 'layers' ? 'bg-black/20 text-black' : 'bg-[#1F1F24] text-[#E5E5EA]'
              }`}
            >
              {multiCount > 0 ? multiCount : widgetCount}
            </span>
          )}
        </button>
        <button
          onClick={() => handleTabChange('icons')}
          className={`flex-1 py-1.5 px-2 rounded-full text-[9.5px] font-bold tracking-wider transition-all font-mono relative ${
            activeTab === 'icons'
              ? 'text-black font-extrabold shadow-sm'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          style={activeTab === 'icons' ? { background: ACC } : undefined}
        >
          ICONS
        </button>
        <button
          onClick={() => handleTabChange('wallpapers')}
          className={`flex-1 py-1.5 px-2 rounded-full text-[9.5px] font-bold tracking-wider transition-all font-mono relative ${
            activeTab === 'wallpapers'
              ? 'text-black font-extrabold shadow-sm'
              : 'text-[#E5E5EA] hover:text-white hover:bg-[#121216]'
          }`}
          style={activeTab === 'wallpapers' ? { background: ACC } : undefined}
        >
          WALLS
          {wallpaperCount > 0 && (
            <span
              className={`ml-1 px-1.5 py-0.2 rounded-full text-[8px] font-bold ${
                activeTab === 'wallpapers' ? 'bg-black/20 text-black' : 'bg-[#1F1F24] text-[#E5E5EA]'
              }`}
            >
              {wallpaperCount}
            </span>
          )}
        </button>
      </div>

      {/* Hint */}
      <div className="px-3 py-1.5 border-b border-[#18181C] shrink-0 bg-[#08080A]">
        <p className="text-[10.5px] text-[#E5E5EA] font-medium truncate">
          {activeTab === 'palette'
            ? 'Klik atau seret widget tunggal ke kanvas.'
            : activeTab === 'packages'
            ? 'Modular UI bundles. Klik atau seret untuk menambah ke halaman aktif!'
            : activeTab === 'layers'
            ? `${widgetCount} layer pada ${isMultiPage ? (activePageObj?.name || 'Halaman Aktif') : (currentScreen?.name || 'Screen')}`
            : activeTab === 'icons'
            ? 'Koleksi SVG vector icons. Klik atau seret ke kanvas.'
            : `${wallpaperCount} wallpaper di galeri (Drag & scale di kanvas!)`}
        </p>
      </div>

      {activeTab === 'palette' && <PalettePanel />}
      {activeTab === 'packages' && <PackageWidgetsPanel />}
      {activeTab === 'layers' && <LayersPanel />}
      {activeTab === 'icons' && <IconGalleryPanel />}
      {activeTab === 'wallpapers' && <WallpapersPanel />}
    </aside>
  );
}
