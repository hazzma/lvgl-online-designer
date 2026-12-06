import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export const useWidgetStore = create(
  immer((set, get) => ({
    // State: keyed by screenId -> array of Widgets
    widgets: {},
    selectedWidgetId: null,
    focusedWidgetId: null,

    // ── Multi-select (Ctrl+Click in Layers panel) ─────────────────────────────
    // Set of widget IDs that are currently Ctrl+selected
    selectedWidgetIds: [],

    // ── Widget Groups ──────────────────────────────────────────────────────────
    // { [groupId]: { id, name, memberIds: string[], collapsed: bool } }
    groups: {},

    // ── Single select ─────────────────────────────────────────────────────────
    selectWidget: (widgetId) =>
      set((state) => {
        state.selectedWidgetId = widgetId;
        state.selectedWidgetIds = []; // clear multi-select when single-selecting
      }),

    setFocusedWidget: (widgetId) =>
      set((state) => {
        state.focusedWidgetId = widgetId;
      }),

    // ── Multi-select ──────────────────────────────────────────────────────────
    // Toggle a widget in the multi-select set (Ctrl+Click / Shift+Click behaviour)
    toggleMultiSelect: (widgetId) =>
      set((state) => {
        // If there was a single selected widget that isn't in selectedWidgetIds yet, seed it first
        if (state.selectedWidgetId && !state.selectedWidgetIds.includes(state.selectedWidgetId)) {
          state.selectedWidgetIds.push(state.selectedWidgetId);
        }

        const idx = state.selectedWidgetIds.indexOf(widgetId);
        if (idx === -1) {
          state.selectedWidgetIds.push(widgetId);
          state.selectedWidgetId = widgetId;
        } else {
          state.selectedWidgetIds.splice(idx, 1);
          state.selectedWidgetId = state.selectedWidgetIds.length > 0
            ? state.selectedWidgetIds[state.selectedWidgetIds.length - 1]
            : null;
        }
      }),

    setSelectedWidgetIds: (ids) =>
      set((state) => {
        state.selectedWidgetIds = ids;
        if (ids.length > 0) {
          state.selectedWidgetId = ids[ids.length - 1];
        } else {
          state.selectedWidgetId = null;
        }
      }),

    clearMultiSelect: () =>
      set((state) => {
        state.selectedWidgetIds = [];
      }),

    // ── Groups ────────────────────────────────────────────────────────────────
    // Create a new group from a list of widget IDs
    createGroup: (screenId, memberIds, name) =>
      set((state) => {
        const groupId = `group-${Date.now()}`;
        state.groups[groupId] = { id: groupId, name: name || 'Group', memberIds, collapsed: false };
        // Tag each member widget with the groupId
        const list = state.widgets[screenId];
        if (list) {
          list.forEach((w) => {
            if (memberIds.includes(w.id)) {
              w.groupId = groupId;
            }
          });
        }
        // Clear multi-select after grouping
        state.selectedWidgetIds = [];
        state.selectedWidgetId = null;
      }),

    // Dissolve a group — remove group record + untag all member widgets
    dissolveGroup: (screenId, groupId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          list.forEach((w) => {
            if (w.groupId === groupId) {
              w.groupId = null;
            }
          });
        }
        delete state.groups[groupId];
      }),

    // Toggle group collapsed state in layers panel
    toggleGroupCollapse: (groupId) =>
      set((state) => {
        if (state.groups[groupId]) {
          state.groups[groupId].collapsed = !state.groups[groupId].collapsed;
        }
      }),

    // Lock / unlock all widgets in a group
    toggleGroupLock: (screenId, groupId) =>
      set((state) => {
        const group = state.groups[groupId];
        if (!group) return;
        const list = state.widgets[screenId];
        if (!list) return;
        const members = list.filter((w) => group.memberIds.includes(w.id));
        const allLocked = members.every((w) => w.locked);
        members.forEach((w) => { w.locked = !allLocked; });
      }),

    // Delete all widgets in a group + the group itself
    deleteGroup: (screenId, groupId) =>
      set((state) => {
        const group = state.groups[groupId];
        if (!group) return;
        if (state.widgets[screenId]) {
          state.widgets[screenId] = state.widgets[screenId].filter(
            (w) => !group.memberIds.includes(w.id)
          );
        }
        state.selectedWidgetIds = (state.selectedWidgetIds || []).filter((id) => !group.memberIds.includes(id));
        if (group.memberIds.includes(state.selectedWidgetId)) {
          state.selectedWidgetId = state.selectedWidgetIds[state.selectedWidgetIds.length - 1] || null;
        }
        delete state.groups[groupId];
      }),

    // ── Widget CRUD ───────────────────────────────────────────────────────────
    setWidgets: (newWidgets) =>
      set((state) => {
        state.widgets = newWidgets;
      }),

    addWidget: (widget) =>
      set((state) => {
        const { screenId } = widget;
        if (!state.widgets[screenId]) {
          state.widgets[screenId] = [];
        }
        state.widgets[screenId].push(widget);
      }),

    addPackageWidgets: (screenId, pageId, pkg, canvasWidth = 410, canvasHeight = 502, dropPos = null) => {
      let createdWidgetIds = [];
      let newGroupId = null;

      set((state) => {
        if (!state.widgets[screenId]) {
          state.widgets[screenId] = [];
        }
        const activeList = state.widgets[screenId];
        const baseZIndex = activeList.length;

        // Calculate offset to center the package on canvas or at dropPos
        const pkgW = pkg.width || 330;
        const pkgH = pkg.height || 200;

        let offsetX = Math.max(0, Math.round((canvasWidth - pkgW) / 2));
        let offsetY = Math.max(20, Math.round((canvasHeight - pkgH) / 2));

        if (dropPos && typeof dropPos.x === 'number' && typeof dropPos.y === 'number') {
          offsetX = Math.max(0, Math.round(dropPos.x - pkgW / 2));
          offsetY = Math.max(0, Math.round(dropPos.y - pkgH / 2));
        }

        const now = Date.now();
        newGroupId = `group-pkg-${now}`;
        const newMemberIds = [];

        pkg.widgets.forEach((pw, idx) => {
          const newId = `widget-${now}-${idx + 1}`;
          newMemberIds.push(newId);

          const newWidget = {
            id: newId,
            name: `${pw.name || pw.type}_${now % 10000}_${idx + 1}`,
            type: pw.type,
            screenId,
            pageId: pageId || 'page-1',
            groupId: newGroupId,
            x: Math.max(0, Math.round(offsetX + (pw.x || 0))),
            y: Math.max(0, Math.round(offsetY + (pw.y || 0))),
            width: pw.width,
            height: pw.height,
            zIndex: baseZIndex + (pw.zIndex !== undefined ? pw.zIndex : idx),
            locked: false,
            visible: true,
            persistent: false,
            props: JSON.parse(JSON.stringify(pw.props || {})),
            onTap: pw.onTap
              ? JSON.parse(JSON.stringify(pw.onTap))
              : {
                  action: 'none',
                  targetScreenId: null,
                  targetPageIndex: null,
                  overlayScreenId: null,
                  customEventName: null,
                  animation: 'slide_left',
                  duration: 300,
                },
          };

          activeList.push(newWidget);
        });

        // Register the new group
        state.groups[newGroupId] = {
          id: newGroupId,
          name: `${pkg.name} Group`,
          memberIds: newMemberIds,
          collapsed: false,
        };

        createdWidgetIds = newMemberIds;
        state.selectedWidgetIds = newMemberIds;
        state.selectedWidgetId = newMemberIds[0] || null;
      });

      return { createdWidgetIds, groupId: newGroupId };
    },

    removeWidget: (screenId, widgetId) =>
      set((state) => {
        if (state.widgets[screenId]) {
          // Also remove from any groups
          const widget = state.widgets[screenId].find((w) => w.id === widgetId);
          if (widget?.groupId && state.groups[widget.groupId]) {
            state.groups[widget.groupId].memberIds = state.groups[widget.groupId].memberIds.filter((id) => id !== widgetId);
            // Auto-dissolve group if only 0 or 1 member left
            if (state.groups[widget.groupId].memberIds.length <= 1) {
              const remaining = state.groups[widget.groupId].memberIds;
              delete state.groups[widget.groupId];
              if (remaining.length === 1) {
                const lone = state.widgets[screenId].find((w) => w.id === remaining[0]);
                if (lone) lone.groupId = null;
              }
            }
          }
          state.widgets[screenId] = state.widgets[screenId].filter((w) => w.id !== widgetId);
        }
        state.selectedWidgetIds = (state.selectedWidgetIds || []).filter((id) => id !== widgetId);
        if (state.selectedWidgetId === widgetId) {
          state.selectedWidgetId = state.selectedWidgetIds[state.selectedWidgetIds.length - 1] || null;
        }
      }),

    // ── Lock & Sync Custom Status Bar ─────────────────────────────────────────
    lockWidgetsAsStatusBar: (sourceScreenId, widgetIds, allScreenIds = []) =>
      set((state) => {
        const sourceList = state.widgets[sourceScreenId];
        if (!sourceList || !widgetIds || widgetIds.length === 0) return;

        // 1. Tag selected widgets on source screen as persistent status bar widgets
        const templateWidgets = [];
        sourceList.forEach((w) => {
          if (widgetIds.includes(w.id)) {
            w.isStatusBar = true;
            w.persistent = true;
            w.pageId = 'persistent';
            w.locked = true;
            w.zIndex = 99999;
            templateWidgets.push(JSON.parse(JSON.stringify(w)));
          }
        });

        // 2. Clone to all target screens
        allScreenIds.forEach((sId) => {
          if (sId === sourceScreenId) return;
          if (!state.widgets[sId]) {
            state.widgets[sId] = [];
          }
          // Remove old status bar widgets
          state.widgets[sId] = state.widgets[sId].filter(
            (w) => !w.isStatusBar && w.pageId !== 'persistent' && w.type !== 'notification_bar' && w.type !== 'status_clock' && w.type !== 'status_wifi' && w.type !== 'status_battery'
          );

          // Clone identical widgets
          templateWidgets.forEach((tw) => {
            state.widgets[sId].push({
              ...tw,
              id: `sb_${sId}_${tw.id}`,
              screenId: sId,
              pageId: 'persistent',
              persistent: true,
              isStatusBar: true,
              locked: true,
              zIndex: 99999,
            });
          });
        });
      }),

    syncStatusBarFromScreen: (targetScreenId, sourceScreenId) =>
      set((state) => {
        const sourceList = state.widgets[sourceScreenId];
        if (!sourceList) return;

        // Find status bar widgets from source screen
        const templateWidgets = sourceList.filter(
          (w) => w.isStatusBar || w.pageId === 'persistent' || w.type === 'notification_bar' || w.type === 'status_clock' || w.type === 'status_wifi' || w.type === 'status_battery'
        );

        if (templateWidgets.length === 0) return;

        if (!state.widgets[targetScreenId]) {
          state.widgets[targetScreenId] = [];
        }

        // Clean out previous status bar widgets on target
        state.widgets[targetScreenId] = state.widgets[targetScreenId].filter(
          (w) => !w.isStatusBar && w.pageId !== 'persistent' && w.type !== 'notification_bar' && w.type !== 'status_clock' && w.type !== 'status_wifi' && w.type !== 'status_battery'
        );

        // Copy exact template widgets
        templateWidgets.forEach((tw) => {
          state.widgets[targetScreenId].push({
            ...JSON.parse(JSON.stringify(tw)),
            id: `sb_${targetScreenId}_${tw.id}`,
            screenId: targetScreenId,
            pageId: 'persistent',
            persistent: true,
            isStatusBar: true,
            locked: true,
            zIndex: 99999,
          });
        });
      }),

    updateWidgetPosition: (screenId, widgetId, x, y, width, height, rotation) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          const widget = list.find((w) => w.id === widgetId);
          if (widget) {
            if (x !== undefined) widget.x = x;
            if (y !== undefined) widget.y = y;
            if (width !== undefined) widget.width = width;
            if (height !== undefined) widget.height = height;
            if (rotation !== undefined) {
              const normRot = ((Math.round(rotation) % 360) + 360) % 360;
              widget.rotation = normRot;
              if (!widget.props) widget.props = {};
              widget.props.rotation = normRot;
            }

            // Sync dimensions with active state if multi-state variant
            if (widget.states && widget.states.length > 0) {
              const activeIdx = widget.activeStateIndex ?? 0;
              if (widget.states[activeIdx]) {
                if (width !== undefined) widget.states[activeIdx].width = width;
                if (height !== undefined) widget.states[activeIdx].height = height;
              }
            }
          }
        }
      }),

    updateWidgetRotation: (screenId, widgetId, rotation) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          const widget = list.find((w) => w.id === widgetId);
          if (widget) {
            const normRot = ((Math.round(rotation) % 360) + 360) % 360;
            widget.rotation = normRot;
            if (!widget.props) widget.props = {};
            widget.props.rotation = normRot;

            if (widget.states && widget.states.length > 0) {
              const activeIdx = widget.activeStateIndex ?? 0;
              if (widget.states[activeIdx] && widget.states[activeIdx].props) {
                widget.states[activeIdx].props.rotation = normRot;
              }
            }
          }
        }
      }),

    rotateSelectedWidgets: (screenId, deltaAngle = 90) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;

        const targetIds = state.selectedWidgetIds && state.selectedWidgetIds.length > 0
          ? state.selectedWidgetIds
          : (state.selectedWidgetId ? [state.selectedWidgetId] : []);

        if (targetIds.length === 0) return;

        targetIds.forEach((id) => {
          const widget = list.find((w) => w.id === id);
          if (widget && !widget.locked) {
            const currentRot = widget.rotation !== undefined
              ? widget.rotation
              : (widget.props?.rotation || 0);
            const newRot = ((Math.round(currentRot + deltaAngle) % 360) + 360) % 360;
            widget.rotation = newRot;
            if (!widget.props) widget.props = {};
            widget.props.rotation = newRot;
          }
        });
      }),

    updateWidgetProps: (screenId, widgetId, props) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          const widget = list.find((w) => w.id === widgetId);
          if (widget) {
            widget.props = { ...widget.props, ...props };
            // Sync with active state if widget uses multi-state variants
            if (widget.states && widget.states.length > 0) {
              const activeIdx = widget.activeStateIndex ?? 0;
              if (widget.states[activeIdx]) {
                widget.states[activeIdx].props = {
                  ...(widget.states[activeIdx].props || {}),
                  ...props,
                };
              }
            }
            if (props.role !== undefined) {
              widget.role = props.role;
              widget.isApp = props.role === 'app';
            }
            if (props.isApp !== undefined) {
              widget.isApp = props.isApp;
              widget.role = props.isApp ? 'app' : 'widget';
            }
          }
        }
      }),

    // ── Figma-Style Multi-State Variants ───────────────────────────────────────
    addWidgetState: (screenId, widgetId, stateName = null, initialProps = null) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        const widget = list.find((w) => w.id === widgetId);
        if (!widget) return;

        if (!widget.states || widget.states.length === 0) {
          // Initialize first default state from current widget props and dimensions
          widget.states = [
            {
              id: 'state-0',
              name: 'State 1 (Default)',
              props: { ...widget.props },
              width: widget.width,
              height: widget.height,
            },
          ];
          widget.activeStateIndex = 0;
        } else {
          // Persist current active state props and dimensions before adding new state
          const curIdx = widget.activeStateIndex ?? 0;
          if (widget.states[curIdx]) {
            widget.states[curIdx].props = { ...widget.props };
            widget.states[curIdx].width = widget.width;
            widget.states[curIdx].height = widget.height;
          }
        }

        const newIndex = widget.states.length;
        const newProps = initialProps ? { ...widget.props, ...initialProps } : { ...widget.props };
        widget.states.push({
          id: `state-${Date.now().toString(36)}-${newIndex}`,
          name: stateName || `State ${newIndex + 1}`,
          props: newProps,
          width: widget.width,
          height: widget.height,
        });

        // Switch to the newly created state so user can immediately edit its properties
        widget.activeStateIndex = newIndex;
        widget.props = { ...newProps };

        // Default to cycle_state action if action is none
        if (!widget.onTap || widget.onTap.action === 'none') {
          widget.onTap = {
            ...(widget.onTap || {}),
            action: 'cycle_state',
            animation: 'fade',
            duration: 150,
          };
        }
      }),

    removeWidgetState: (screenId, widgetId, stateIndex) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        const widget = list.find((w) => w.id === widgetId);
        if (!widget || !widget.states || widget.states.length <= 1) return;

        widget.states.splice(stateIndex, 1);
        const newActiveIdx = Math.max(0, Math.min(widget.activeStateIndex || 0, widget.states.length - 1));
        widget.activeStateIndex = newActiveIdx;
        const targetState = widget.states[newActiveIdx];
        widget.props = { ...(targetState?.props || {}) };
        if (targetState?.width !== undefined) widget.width = targetState.width;
        if (targetState?.height !== undefined) widget.height = targetState.height;
      }),

    setActiveWidgetState: (screenId, widgetId, stateIndex) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        const widget = list.find((w) => w.id === widgetId);
        if (!widget) return;

        // Auto-initialize 2 states for switch if missing
        if (!widget.states || widget.states.length < 2) {
          if (widget.type === 'switch') {
            const p = widget.props || {};
            const activeColor = p.activeColor || '#3b82f6';
            const inactiveColor = p.inactiveColor || '#334155';
            const knobColor = p.knobColor || '#ffffff';
            widget.states = [
              {
                id: 'sw-off',
                name: 'OFF',
                props: { ...p, checked: false, activeColor, inactiveColor, knobColor },
                width: widget.width || 44,
                height: widget.height || 26,
              },
              {
                id: 'sw-on',
                name: 'ON',
                props: { ...p, checked: true, activeColor, inactiveColor, knobColor },
                width: widget.width || 44,
                height: widget.height || 26,
              },
            ];
            widget.activeStateIndex = 0;
          }
        }

        // Auto-fix switch states if both have same checked value or missing checked
        if (widget.type === 'switch' && widget.states && widget.states.length >= 2) {
          const s0 = widget.states[0];
          const s1 = widget.states[1];
          if (!s0.props) s0.props = {};
          if (!s1.props) s1.props = {};
          if (s0.props.checked === s1.props.checked || s0.props.checked === undefined || s1.props.checked === undefined) {
            s0.props.checked = false;
            s0.name = 'OFF';
            s1.props.checked = true;
            s1.name = 'ON';
          }
        }

        if (!widget.states || !widget.states[stateIndex]) return;

        // 1. Save current active state props and dimensions first
        const curIdx = widget.activeStateIndex ?? 0;
        if (widget.states[curIdx]) {
          widget.states[curIdx].props = { ...widget.props };
          widget.states[curIdx].width = widget.width;
          widget.states[curIdx].height = widget.height;
        }

        // 2. Set target state active
        widget.activeStateIndex = stateIndex;
        const targetState = widget.states[stateIndex];

        // 3. Clean replacement of props so properties from previous state don't leak!
        widget.props = { ...(targetState.props || {}) };
        if (targetState.width !== undefined) widget.width = targetState.width;
        if (targetState.height !== undefined) widget.height = targetState.height;
      }),

    cycleWidgetState: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        const widget = list.find((w) => w.id === widgetId);
        if (!widget) return;

        // Auto-initialize 2 states for switch if missing
        if (!widget.states || widget.states.length < 2) {
          if (widget.type === 'switch') {
            const p = widget.props || {};
            const curChecked = Boolean(p.checked);
            const activeColor = p.activeColor || '#3b82f6';
            const inactiveColor = p.inactiveColor || '#334155';
            const knobColor = p.knobColor || '#ffffff';
            widget.states = [
              {
                id: 'sw-off',
                name: 'OFF',
                props: { ...p, checked: false, activeColor, inactiveColor, knobColor },
                width: widget.width || 44,
                height: widget.height || 26,
              },
              {
                id: 'sw-on',
                name: 'ON',
                props: { ...p, checked: true, activeColor, inactiveColor, knobColor },
                width: widget.width || 44,
                height: widget.height || 26,
              },
            ];
            widget.activeStateIndex = curChecked ? 1 : 0;
          } else {
            return;
          }
        }

        // Auto-fix switch states if both have same checked value or missing checked
        if (widget.type === 'switch' && widget.states && widget.states.length >= 2) {
          const s0 = widget.states[0];
          const s1 = widget.states[1];
          if (!s0.props) s0.props = {};
          if (!s1.props) s1.props = {};
          if (s0.props.checked === s1.props.checked || s0.props.checked === undefined || s1.props.checked === undefined) {
            s0.props.checked = false;
            s0.name = 'OFF';
            s1.props.checked = true;
            s1.name = 'ON';
          }
        }

        // 1. Save current active state props and dimensions first
        const curIdx = widget.activeStateIndex ?? 0;
        if (widget.states[curIdx]) {
          widget.states[curIdx].props = { ...widget.props };
          widget.states[curIdx].width = widget.width;
          widget.states[curIdx].height = widget.height;
        }

        const nextIdx = (curIdx + 1) % widget.states.length;
        widget.activeStateIndex = nextIdx;
        const targetState = widget.states[nextIdx];
        widget.props = { ...(targetState?.props || {}) };
        if (targetState?.width !== undefined) widget.width = targetState.width;
        if (targetState?.height !== undefined) widget.height = targetState.height;
      }),

    updateWidgetStateName: (screenId, widgetId, stateIndex, newName) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        const widget = list.find((w) => w.id === widgetId);
        if (!widget || !widget.states || !widget.states[stateIndex]) return;

        widget.states[stateIndex].name = newName;
      }),


    updateWidgetOnTap: (screenId, widgetId, onTap) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          const widget = list.find((w) => w.id === widgetId);
          if (widget) {
            widget.onTap = { ...(widget.onTap || {}), ...onTap };
          }
        }
      }),

    updateWidgetRole: (screenId, widgetId, role, appConfig = {}) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          const widget = list.find((w) => w.id === widgetId);
          if (widget) {
            widget.role = role;
            widget.isApp = role === 'app';
            if (role === 'app') {
              widget.onTap = {
                action: 'navigate_screen',
                targetScreenId: appConfig.targetScreenId || widget.onTap?.targetScreenId || null,
                animation: appConfig.animation || widget.onTap?.animation || 'slide_left',
                duration: appConfig.duration || widget.onTap?.duration || 300,
              };
            }
          }
        }
      }),

    renameWidget: (screenId, widgetId, newName) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        
        let sanitized = newName.replace(/[^a-zA-Z0-9_]/g, '_');
        if (/^[0-9]/.test(sanitized)) {
          sanitized = '_' + sanitized;
        }
        if (!sanitized) {
          sanitized = 'widget';
        }
        
        const isDuplicate = list.some((w) => w.id !== widgetId && (w.name === sanitized || w.id === sanitized));
        if (isDuplicate) {
          let suffix = 1;
          while (list.some((w) => w.id !== widgetId && (w.name === `${sanitized}_${suffix}` || w.id === `${sanitized}_${suffix}`))) {
            suffix++;
          }
          sanitized = `${sanitized}_${suffix}`;
        }
        
        const widget = list.find((w) => w.id === widgetId);
        if (widget) {
          widget.name = sanitized;
        }
      }),

    updateWidgetOnTap: (screenId, widgetId, onTapConfig) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          const widget = list.find((w) => w.id === widgetId);
          if (widget) {
            widget.onTap = { ...widget.onTap, ...onTapConfig };
          }
        }
      }),

    toggleWidgetLock: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          const widget = list.find((w) => w.id === widgetId);
          if (widget) widget.locked = !widget.locked;
        }
      }),

    toggleWidgetVisibility: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          const widget = list.find((w) => w.id === widgetId);
          if (widget) widget.visible = !widget.visible;
        }
      }),

    reorderWidgets: (screenId, reorderedIds) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (list) {
          state.widgets[screenId] = reorderedIds
            .map((id) => list.find((w) => w.id === id))
            .filter(Boolean);
          state.widgets[screenId].forEach((w, index) => { w.zIndex = index; });
        }
      }),

    // ── Canva-style Layer Hierarchy Management ──────────────────────────────
    bringToFront: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list || list.length <= 1) return;
        const idx = list.findIndex((w) => w.id === widgetId);
        if (idx === -1) return;
        const widget = list[idx];
        const targetPageId = widget.pageId;

        // Find last index of widget belonging to same page
        let targetIdx = list.length - 1;
        if (targetPageId) {
          for (let i = list.length - 1; i >= 0; i--) {
            if (list[i].pageId === targetPageId || list[i].pageId === 'persistent' || list[i].persistent || list[i].type === 'notification_bar') {
              targetIdx = i;
              break;
            }
          }
        }

        if (idx === targetIdx) return;
        list.splice(idx, 1);
        list.splice(targetIdx, 0, widget);
        list.forEach((w, i) => { w.zIndex = i; });
      }),

    bringForward: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list || list.length <= 1) return;
        const idx = list.findIndex((w) => w.id === widgetId);
        if (idx === -1) return;
        const widget = list[idx];
        const targetPageId = widget.pageId;

        // Find next widget on same page
        let nextIdx = -1;
        for (let i = idx + 1; i < list.length; i++) {
          if (!targetPageId || list[i].pageId === targetPageId || list[i].pageId === 'persistent' || list[i].persistent || list[i].type === 'notification_bar') {
            nextIdx = i;
            break;
          }
        }

        if (nextIdx === -1) return;
        [list[idx], list[nextIdx]] = [list[nextIdx], list[idx]];
        list.forEach((w, i) => { w.zIndex = i; });
      }),

    sendBackward: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list || list.length <= 1) return;
        const idx = list.findIndex((w) => w.id === widgetId);
        if (idx === -1) return;
        const widget = list[idx];
        const targetPageId = widget.pageId;

        // Find prev widget on same page
        let prevIdx = -1;
        for (let i = idx - 1; i >= 0; i--) {
          if (!targetPageId || list[i].pageId === targetPageId || list[i].pageId === 'persistent' || list[i].persistent || list[i].type === 'notification_bar') {
            prevIdx = i;
            break;
          }
        }

        if (prevIdx === -1) return;
        [list[idx], list[prevIdx]] = [list[prevIdx], list[idx]];
        list.forEach((w, i) => { w.zIndex = i; });
      }),

    sendToBack: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list || list.length <= 1) return;
        const idx = list.findIndex((w) => w.id === widgetId);
        if (idx === -1) return;
        const widget = list[idx];
        const targetPageId = widget.pageId;

        // Find first index of widget belonging to same page
        let targetIdx = 0;
        if (targetPageId) {
          for (let i = 0; i < list.length; i++) {
            if (list[i].pageId === targetPageId || list[i].pageId === 'persistent' || list[i].persistent || list[i].type === 'notification_bar') {
              targetIdx = i;
              break;
            }
          }
        }

        if (idx === targetIdx) return;
        list.splice(idx, 1);
        list.splice(targetIdx, 0, widget);
        list.forEach((w, i) => { w.zIndex = i; });
      }),

    duplicateWidget: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        const idx = list.findIndex((w) => w.id === widgetId);
        if (idx === -1) return;
        const source = list[idx];

        const newId = `widget-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const clone = JSON.parse(JSON.stringify(source));
        clone.id = newId;
        clone.name = `${source.name || source.type}_copy`;
        clone.x = Math.round((source.x || 0) + 16);
        clone.y = Math.round((source.y || 0) + 16);
        clone.zIndex = list.length;

        list.splice(idx + 1, 0, clone);
        list.forEach((w, i) => { w.zIndex = i; });

        state.selectedWidgetId = newId;
        state.selectedWidgetIds = [newId];
      }),

    clearScreenWidgets: (screenId) =>
      set((state) => {
        state.widgets[screenId] = [];
        state.selectedWidgetId = null;
        state.selectedWidgetIds = [];
      }),

    // ── Batch Position/Size Update (Alignment Toolbar) ───────────────────────
    // patches: [{ id, x?, y?, width?, height? }, ...]
    batchUpdateWidgets: (screenId, patches) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        patches.forEach(({ id, x, y, width, height }) => {
          const w = list.find((w) => w.id === id);
          if (!w) return;
          if (x !== undefined) w.x = x;
          if (y !== undefined) w.y = y;
          if (width !== undefined) w.width = width;
          if (height !== undefined) w.height = height;
        });
      }),

    clearAllWidgets: () =>
      set((state) => {
        state.widgets = {};
        state.groups = {};
        state.selectedWidgetId = null;
        state.selectedWidgetIds = [];
      }),

    // ── Clock Split / Join ────────────────────────────────────────────────────
    // Split a clock widget into independent hour, separator, minute sub-widgets
    splitClockWidget: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        const idx = list.findIndex((w) => w.id === widgetId);
        if (idx === -1) return;
        const clock = list[idx];
        if (clock.type !== 'clock') return;

        const baseId = `csplit-${Date.now()}`;
        const props = clock.props || {};

        // Calculate approximate sub-widget positions from the clock widget bounds
        const charW = (props.hourFontSize || 36) * 0.62;
        const sepW = (props.hourFontSize || 36) * 0.32;
        const hourW = charW * 2 + 8;
        const minW = charW * 2 + 8;
        const sepWidgetW = sepW + 8;
        const h = (props.hourFontSize || 36) + 10;

        const totalW = hourW + sepWidgetW + minW;
        const startX = clock.x + Math.max(0, (clock.width - totalW) / 2);

        const groupId = `group-clock-${Date.now()}`;

        const shared = {
          screenId: clock.screenId,
          pageId: clock.pageId,
          zIndex: clock.zIndex,
          locked: false,
          visible: true,
          persistent: clock.persistent,
          onTap: { action: 'none', targetScreenId: null, targetPageIndex: null, overlayScreenId: null, customEventName: null, animation: 'slide_left', duration: 300 },
          // Tag with the original clock ID so we can rejoin later
          _splitSourceId: clock.id,
          groupId,
        };

        const hourWidget = {
          ...shared,
          id: `${baseId}-hour`,
          type: 'clock_hour',
          x: Math.round(startX),
          y: clock.y + Math.max(0, (clock.height - h) / 2),
          width: Math.round(hourW),
          height: h,
          props: {
            text: '10',
            fontSize: props.hourFontSize || 36,
            color: props.hourColor || '#ffffff',
            fontStyle: props.hourFontStyle || 'bold',
          },
        };

        const sepWidget = {
          ...shared,
          id: `${baseId}-sep`,
          type: 'clock_separator',
          x: Math.round(startX + hourW),
          y: clock.y + Math.max(0, (clock.height - h) / 2),
          width: Math.round(sepWidgetW),
          height: h,
          props: {
            text: props.separatorChar || ':',
            fontSize: props.hourFontSize || 36,
            color: props.separatorColor || '#94a3b8',
            fontStyle: 'bold',
          },
        };

        const minWidget = {
          ...shared,
          id: `${baseId}-min`,
          type: 'clock_minute',
          x: Math.round(startX + hourW + sepWidgetW),
          y: clock.y + Math.max(0, (clock.height - h) / 2),
          width: Math.round(minW),
          height: h,
          props: {
            text: '09',
            fontSize: props.minuteFontSize || 36,
            color: props.minuteColor || '#3b82f6',
            fontStyle: props.minuteFontStyle || 'bold',
          },
        };

        // Replace the clock widget with 3 sub-widgets at the same position
        list.splice(idx, 1, hourWidget, sepWidget, minWidget);

        // Add the group record
        state.groups[groupId] = {
          id: groupId,
          name: 'Split Clock',
          memberIds: [hourWidget.id, sepWidget.id, minWidget.id],
          collapsed: false,
        };

        // Deselect
        state.selectedWidgetId = null;
        state.selectedWidgetIds = [];
      }),

    // Join clock sub-widgets back into a single clock widget
    joinClockWidgets: (screenId, subWidgetIds) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;

        // Find the sub-widgets
        const subs = subWidgetIds.map((id) => list.find((w) => w.id === id)).filter(Boolean);
        if (subs.length === 0) return;

        const hourW = subs.find((w) => w.type === 'clock_hour');
        const minW = subs.find((w) => w.type === 'clock_minute');
        const sepW = subs.find((w) => w.type === 'clock_separator');

        // Calculate bounding box of all sub-widgets
        const allX = subs.map((w) => w.x);
        const allY = subs.map((w) => w.y);
        const allR = subs.map((w) => w.x + w.width);
        const allB = subs.map((w) => w.y + w.height);
        const minX = Math.min(...allX);
        const minY = Math.min(...allY);
        const maxR = Math.max(...allR);
        const maxB = Math.max(...allB);

        // Create a merged clock widget
        const clockWidget = {
          id: `widget-${Date.now()}`,
          type: 'clock',
          screenId,
          pageId: subs[0].pageId || 'page-1',
          x: minX,
          y: minY,
          width: maxR - minX,
          height: maxB - minY,
          zIndex: subs[0].zIndex || 0,
          locked: false,
          visible: true,
          persistent: false,
          props: {
            clockMode: 'digital',
            hourFontSize: hourW?.props?.fontSize || 36,
            hourColor: hourW?.props?.color || '#ffffff',
            hourFontStyle: hourW?.props?.fontStyle || 'bold',
            minuteFontSize: minW?.props?.fontSize || 36,
            minuteColor: minW?.props?.color || '#3b82f6',
            minuteFontStyle: minW?.props?.fontStyle || 'bold',
            separatorChar: sepW?.props?.text || ':',
            separatorColor: sepW?.props?.color || '#94a3b8',
            separatorVisible: true,
            showSeconds: false,
            secFontSize: 20,
            secColor: '#ef4444',
            secFontStyle: 'bold',
            dialColor: '#1e293b',
            dialBorderColor: '#475569',
            handHourColor: '#ffffff',
            handMinuteColor: '#3b82f6',
            handSecondColor: '#ef4444',
            showTickMarks: true,
            showAnalogSeconds: true,
            showDialNumbers: false,
            dialNumberColor: '#94a3b8',
            dialNumberFontSize: 11,
            dialImageUrl: null,
            handHourImageUrl: null,
            handHourWidth: 12,
            handHourHeight: 0,
            handHourPivotX: 0.5,
            handHourPivotY: 0.85,
            handMinuteImageUrl: null,
            handMinuteWidth: 8,
            handMinuteHeight: 0,
            handMinutePivotX: 0.5,
            handMinutePivotY: 0.85,
            handSecondImageUrl: null,
            handSecondWidth: 4,
            handSecondHeight: 0,
            handSecondPivotX: 0.5,
            handSecondPivotY: 0.85,
          },
          onTap: { action: 'none', targetScreenId: null, targetPageIndex: null, overlayScreenId: null, customEventName: null, animation: 'slide_left', duration: 300 },
        };

        // Remove sub-widgets and insert merged clock at the first sub's position
        const firstIdx = Math.min(...subWidgetIds.map((id) => list.findIndex((w) => w.id === id)).filter((i) => i !== -1));
        state.widgets[screenId] = list.filter((w) => !subWidgetIds.includes(w.id));
        state.widgets[screenId].splice(firstIdx, 0, clockWidget);

        state.selectedWidgetId = clockWidget.id;
        state.selectedWidgetIds = [];
      }),

    // Split a status bar into status_clock, status_wifi, and status_battery sub-widgets (grouped)
    splitStatusBarWidget: (screenId, widgetId) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;
        const idx = list.findIndex((w) => w.id === widgetId);
        if (idx === -1) return;
        const sbar = list[idx];
        if (sbar.type !== 'notification_bar') return;

        const baseId = `sbsplit-${Date.now()}`;
        const props = sbar.props || {};

        // Tag the sbar parent itself as split to only draw its background block
        sbar.props = { ...sbar.props, isSplit: true };

        const groupId = `group-sbar-${Date.now()}`;
        sbar.groupId = groupId;

        const shared = {
          screenId: sbar.screenId,
          pageId: 'persistent',
          zIndex: sbar.zIndex || 99999,
          locked: false,
          visible: true,
          persistent: true,
          isStatusBar: true,
          onTap: { action: 'none', targetScreenId: null, targetPageIndex: null, overlayScreenId: null, customEventName: null, animation: 'slide_left', duration: 300 },
          _splitSourceId: sbar.id,
          groupId: groupId,
        };

        const safeY = Math.max(4, sbar.y);

        const clockWidget = {
          ...shared,
          id: `${baseId}-clock`,
          type: 'status_clock',
          x: sbar.x + 10,
          y: safeY,
          width: 50,
          height: sbar.height,
          props: {
            text: '10:09',
            fontSize: 11,
            color: props.color || '#ffffff',
            fontStyle: 'bold',
            positionMode: 'left',
          },
        };

        const wifiWidget = {
          ...shared,
          id: `${baseId}-wifi`,
          x: sbar.x + sbar.width - 50,
          y: safeY,
          width: 14,
          height: sbar.height,
          type: 'status_wifi',
          props: {
            color: props.color || '#ffffff',
            wifiStyle: 'classic',
            showWifi: props.showWifi !== false,
            positionMode: 'right',
          },
        };

        const batteryWidget = {
          ...shared,
          id: `${baseId}-battery`,
          x: sbar.x + sbar.width - 56,
          y: safeY,
          width: 50,
          height: sbar.height,
          type: 'status_battery',
          props: {
            color: props.color || '#ffffff',
            batteryLevel: props.batteryLevel !== undefined ? props.batteryLevel : 80,
            isCharging: props.isCharging || false,
            showPercentage: false,
            baseColor: '#10b981',
            lowBatteryThreshold: 20,
            lowBatteryColor: '#ef4444',
            chargingColor: '#10b981',
            positionMode: 'right',
          },
        };

        // Insert the children elements right after the parent bar in the list
        list.splice(idx + 1, 0, clockWidget, wifiWidget, batteryWidget);

        // Add the group record
        state.groups[groupId] = {
          id: groupId,
          name: 'Status Bar',
          memberIds: [sbar.id, clockWidget.id, wifiWidget.id, batteryWidget.id],
          collapsed: false,
        };

        state.selectedWidgetId = sbar.id;
        state.selectedWidgetIds = [];
      }),

    // Join status bar sub-widgets back into a single notification bar
    joinStatusBarWidgets: (screenId, subWidgetIds) =>
      set((state) => {
        const list = state.widgets[screenId];
        if (!list) return;

        const subs = subWidgetIds.map((id) => list.find((w) => w.id === id)).filter(Boolean);
        if (subs.length === 0) return;

        // Find parent bar using splitSource ID reference
        const splitSourceId = subs[0]._splitSourceId;
        const parentBar = list.find((w) => w.id === splitSourceId);

        const clockW = subs.find((w) => w.type === 'status_clock');
        const wifiW = subs.find((w) => w.type === 'status_wifi');
        const batteryW = subs.find((w) => w.type === 'status_battery');

        if (parentBar) {
          parentBar.props = {
            ...parentBar.props,
            isSplit: false,
            color: clockW?.props?.color || batteryW?.props?.color || parentBar.props.color || '#ffffff',
            batteryLevel: batteryW?.props?.batteryLevel !== undefined ? batteryW?.props?.batteryLevel : parentBar.props.batteryLevel,
            isCharging: batteryW?.props?.isCharging || parentBar.props.isCharging || false,
            showWifi: wifiW?.props?.showWifi !== false,
          };
          
          if (parentBar.groupId && state.groups[parentBar.groupId]) {
            delete state.groups[parentBar.groupId];
          }
          parentBar.groupId = null;
        }

        // Filter out child sub-widgets
        state.widgets[screenId] = list.filter((w) => !subWidgetIds.includes(w.id));

        state.selectedWidgetId = parentBar ? parentBar.id : null;
        state.selectedWidgetIds = [];
      }),
  }))
);
