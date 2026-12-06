import { generateWidgets, convertColor, parseColor } from './widgetGenerator.js';
import { getAnimConstant } from './animGenerator.js';

export function generateScreens(screens, widgets, edges = [], controlCenterConfig = { enabled: true, triggerDirection: 'swipe_down' }) {
  let declarations = '';
  let definitions = '';
  let eventCallbacks = '';
  let eventDeclarations = '';

  screens.forEach((screen) => {
    const varName = `ui_${screen.id.replace(/-/g, '_')}`;
    declarations += `extern lv_obj_t *${varName};\n`;
    declarations += `void ${varName}_screen_init(void);\n`;

    definitions += `lv_obj_t *${varName} = NULL;\n`;

    // Retrieve child widgets for this screen
    const rawScreenWidgets = widgets[screen.id] || [];
    const screenWidgets = [...rawScreenWidgets];

    const isStatusBarType = (w) =>
      w.isStatusBar || w.pageId === 'persistent' || w.type === 'notification_bar' || w.type === 'status_clock' || w.type === 'status_wifi' || w.type === 'status_battery';

    // Status bar inheritance: If enabled on this screen but no status bar widgets are defined,
    // borrow the exact custom status bar from root screen or any screen that has them
    const screenHasStatusBar = screen.statusBarConfig?.enabled !== false;
    const hasStatusWidgets = screenWidgets.some(isStatusBarType);

    if (screenHasStatusBar && !hasStatusWidgets) {
      const rootScreen = screens.find((s) => s.isRoot) || screens[0];
      const rootWidgets = (rootScreen && rootScreen.id !== screen.id && widgets[rootScreen.id]) || [];
      const rootStatusWidgets = rootWidgets.filter(isStatusBarType);

      if (rootStatusWidgets.length > 0) {
        rootStatusWidgets.forEach((w) => {
          screenWidgets.push({
            ...w,
            id: `${screen.id}_${w.id}`,
            screenId: screen.id,
            pageId: 'persistent',
            persistent: true,
            isStatusBar: true,
            zIndex: 99999,
          });
        });
      } else {
        const allWidgetsFlat = Object.values(widgets).flat();
        const statusTemplates = allWidgetsFlat.filter(isStatusBarType);
        const uniqueKeys = new Set();
        statusTemplates.forEach((w) => {
          const key = w.type;
          if (!uniqueKeys.has(key)) {
            uniqueKeys.add(key);
            screenWidgets.push({
              ...w,
              id: `${screen.id}_${w.id}`,
              screenId: screen.id,
              pageId: 'persistent',
              persistent: true,
              isStatusBar: true,
              zIndex: 99999,
            });
          }
        });

        // Absolute Fallback: If project has no status widgets anywhere, synthesize default bar
        if (screenWidgets.filter(isStatusBarType).length === 0) {
          screenWidgets.push({
            id: `${screen.id}_status_bar_bg`,
            screenId: screen.id,
            pageId: 'persistent',
            persistent: true,
            type: 'notification_bar',
            name: 'status_bar_bg',
            x: 0,
            y: 0,
            width: 410,
            height: 24,
            zIndex: 99990,
            props: { bgColor: 'transparent', barStyle: 'classic' },
          });
        }
      }
    }

    const rawPages = screen.pages || [{ id: 'page-1', name: 'Main Page', gridX: 0, gridY: 0 }];

    // Fix: Ghost Tile Prevention — only include pages that have at least 1 widget assigned to them.
    // Empty pages (no widgets with matching pageId) create invisible tiles that produce unexpected
    // vertical/horizontal scroll regions the user cannot see or navigate intentionally.
    const allPageIds = new Set(rawPages.map((p) => p.id));
    const pageIdsWithWidgets = new Set(
      (widgets[screen.id] || []).filter((w) => allPageIds.has(w.pageId) && !w.persistent && !w.isStatusBar).map((w) => w.pageId)
    );
    // A page with baked images counts as non-empty even if it has no live widgets
    const validPages = rawPages.filter(
      (p) => pageIdsWithWidgets.has(p.id) || p._wholeTileBgVar || p._wholeTileOverlayVar
    );
    // Fallback: if all pages are empty (e.g. screen just created), keep the first one to avoid
    // generating a tileview with zero tiles which would crash LVGL at runtime.
    const pages = validPages.length > 0 ? validPages : rawPages.slice(0, 1);
    const hasMultiplePages = pages.length > 1;

    if (hasMultiplePages) {
      declarations += `extern lv_obj_t *${varName}_tileview;\n`;
      definitions += `lv_obj_t *${varName}_tileview = NULL;\n`;

      const wpModeEarly = screen.wallpaperMode || 'hybrid';
      const hasWallpaperEarly = Boolean(((screen.bgImage && screen.bgImage.trim() !== '') || screen.bgImageVarName) && wpModeEarly !== 'none');
      if (hasWallpaperEarly && wpModeEarly === 'hybrid') {
        declarations += `extern lv_obj_t *${varName}_home_wallpaper;\n`;
        definitions += `lv_obj_t *${varName}_home_wallpaper = NULL;\n`;
      }

      const minX = Math.min(...pages.map((p) => p.gridX || 0));
      const minY = Math.min(...pages.map((p) => p.gridY || 0));
      pages.forEach((page) => {
        const col = (page.gridX || 0) - minX;
        const row = (page.gridY || 0) - minY;
        const tileVar = `${varName}_tile_${col}_${row}`;
        declarations += `extern lv_obj_t *${tileVar};\n`;
        definitions += `lv_obj_t *${tileVar} = NULL;\n`;
      });
    }

    // Retrieve declarations & callbacks for all widgets globally
    const widgetCodes = generateWidgets(screen.id, screenWidgets, screens, edges);
    // Widget global definitions go into ui.c
    definitions += widgetCodes.declarations;
    // Bug B Fix: Also export widget pointers as 'extern' in ui.h so firmware can access them
    // for sensor data updates (clock, heart rate, battery, steps, etc.)
    // Note: Strip any initializers (e.g. "= NULL;") because C standard prohibits initializers on extern declarations
    const widgetExterns = widgetCodes.declarations
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const clean = line.replace(/\s*=\s*[^;]+;/, ';').trim();
        return clean.startsWith('extern ') ? clean : `extern ${clean}`;
      })
      .join('\n');
    declarations += widgetExterns ? widgetExterns + '\n' : '';
    eventCallbacks += widgetCodes.eventCallbacks;
    eventDeclarations += widgetCodes.eventDeclarations || '';

    // Check for global drawer roles
    const notifScreen = screens.find((s) => s.role === 'notification_center');
    const controlScreen = screens.find((s) => s.role === 'control_center');

    // Check for screen-level transitions in edges (where no triggerWidgetId is attached)
    const screenEdges = (edges || []).filter((e) => e.source === screen.id && !e.triggerWidgetId);
    let hasScreenEvents = false;
    const screenEventCbName = `ui_event_${screen.id.replace(/-/g, '_')}_screen`;

    let screenCbBody = `void ${screenEventCbName}(lv_event_t * e) {\n`;
    screenCbBody += `    lv_event_code_t event_code = lv_event_get_code(e);\n`;

    const handledTriggers = new Set();
    screenEdges.forEach((edge) => {
      const targetScreen = screens.find((s) => s.id === edge.target);
      if (!targetScreen) return;
      const targetVarName = `ui_${targetScreen.id.replace(/-/g, '_')}`;
      const animConst = getAnimConstant(edge.animation || 'slide_left');
      const dur = edge.duration || 300;

      if (edge.trigger === 'swipe_left') {
        hasScreenEvents = true;
        handledTriggers.add('swipe_left');
        screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_LEFT) {\n`;
        screenCbBody += `        _ui_screen_change(&${targetVarName}, ${animConst}, ${dur}, 0, &${targetVarName}_screen_init);\n`;
        screenCbBody += `    }\n`;
      } else if (edge.trigger === 'swipe_right') {
        hasScreenEvents = true;
        handledTriggers.add('swipe_right');
        screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_RIGHT) {\n`;
        screenCbBody += `        _ui_screen_change(&${targetVarName}, ${animConst}, ${dur}, 0, &${targetVarName}_screen_init);\n`;
        screenCbBody += `    }\n`;
      } else if (edge.trigger === 'swipe_up') {
        hasScreenEvents = true;
        handledTriggers.add('swipe_up');
        screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_TOP) {\n`;
        screenCbBody += `        _ui_screen_change(&${targetVarName}, ${animConst}, ${dur}, 0, &${targetVarName}_screen_init);\n`;
        screenCbBody += `    }\n`;
      } else if (edge.trigger === 'swipe_down') {
        hasScreenEvents = true;
        handledTriggers.add('swipe_down');
        screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_BOTTOM) {\n`;
        screenCbBody += `        _ui_screen_change(&${targetVarName}, ${animConst}, ${dur}, 0, &${targetVarName}_screen_init);\n`;
        screenCbBody += `    }\n`;
      } else if (edge.trigger === 'button_press' || !edge.trigger) {
        hasScreenEvents = true;
        screenCbBody += `    if (event_code == LV_EVENT_CLICKED) {\n`;
        screenCbBody += `        _ui_screen_change(&${targetVarName}, ${animConst}, ${dur}, 0, &${targetVarName}_screen_init);\n`;
        screenCbBody += `    }\n`;
      }
    });

    // Smart Global Drawer Integration – keep drawer gestures, and attach opening gestures on the root screen.
    // The blocks below handle notification and control drawers.

    const rootScreenForDismiss = screens.find((s) => s.isRoot) || screens[0];
    const rootVarForDismiss = `ui_${rootScreenForDismiss.id.replace(/-/g, '_')}`;

    // Opening gestures on root screen for drawers
    // CRITICAL BUG FIX: If this root screen hosts a tileview (hasMultiplePages), do NOT attach
    // swipe_up / swipe_down screen-level gestures. The tileview handles internal vertical swipes
    // and those events bubble up to the screen root. If we register a gesture handler here,
    // it would call _ui_screen_change() on itself, destroying the entire tileview and forcing a reload.
    // Drawer gestures on tileview host screens are handled by overlay widgets or tileview callbacks instead.
    const isDrawerScreen = screen.id === notifScreen?.id || screen.id === controlScreen?.id;
    if (!isDrawerScreen && !hasMultiplePages) {
      if (notifScreen && !handledTriggers.has('swipe_down')) {
        hasScreenEvents = true;
        const notifVar = `ui_${notifScreen.id.replace(/-/g, '_')}`;
        screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_BOTTOM) {\n`;
        screenCbBody += `        _ui_screen_change(&${notifVar}, LV_SCR_LOAD_ANIM_MOVE_TOP, 250, 0, &${notifVar}_screen_init);\n`;
        screenCbBody += `    }\n`;
      }
      if (controlScreen && controlCenterConfig?.enabled !== false) {
        const isSwipeDown = (controlCenterConfig?.triggerDirection || 'swipe_down') === 'swipe_down';
        const triggerDir = isSwipeDown ? 'LV_DIR_BOTTOM' : 'LV_DIR_TOP';
        const animConst = isSwipeDown ? 'LV_SCR_LOAD_ANIM_MOVE_TOP' : 'LV_SCR_LOAD_ANIM_MOVE_BOTTOM';
        const triggerKey = isSwipeDown ? 'swipe_down' : 'swipe_up';
        if (!handledTriggers.has(triggerKey)) {
          hasScreenEvents = true;
          const ctrlVar = `ui_${controlScreen.id.replace(/-/g, '_')}`;
          screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == ${triggerDir}) {\n`;
          screenCbBody += `        _ui_screen_change(&${ctrlVar}, ${animConst}, 250, 0, &${ctrlVar}_screen_init);\n`;
          screenCbBody += `    }\n`;
        }
      }
    }

    // Auto-dismiss gestures inside the drawer screens back to root screen
    if (screen.id === notifScreen?.id && !handledTriggers.has('swipe_up')) {
      hasScreenEvents = true;
      screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_TOP) {\n`;
      screenCbBody += `        _ui_screen_change(&${rootVarForDismiss}, LV_SCR_LOAD_ANIM_MOVE_TOP, 250, 0, &${rootVarForDismiss}_screen_init);\n`;
      screenCbBody += `    }\n`;
    }

    if (screen.id === controlScreen?.id) {
      if (!handledTriggers.has('swipe_down')) {
        hasScreenEvents = true;
        screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_BOTTOM) {\n`;
        screenCbBody += `        _ui_screen_change(&${rootVarForDismiss}, LV_SCR_LOAD_ANIM_MOVE_BOTTOM, 250, 0, &${rootVarForDismiss}_screen_init);\n`;
        screenCbBody += `    }\n`;
      }
      if (!handledTriggers.has('swipe_up')) {
        hasScreenEvents = true;
        screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_TOP) {\n`;
        screenCbBody += `        _ui_screen_change(&${rootVarForDismiss}, LV_SCR_LOAD_ANIM_MOVE_TOP, 250, 0, &${rootVarForDismiss}_screen_init);\n`;
        screenCbBody += `    }\n`;
      }
    }

    // Auto-resolve Swipe Right (Back) on sub-screens.
    // CRITICAL BUG A FIX: Do NOT attach swipe_right back-gesture on:
    //   (a) the root screen itself (would navigate to itself or a stale parent),
    //   (b) notification/control drawer screens (they have their own dismiss gesture above),
    //   (c) screens that HOST a tileview (hasMultiplePages) — on those screens the tileview
    //       already owns horizontal swipe events via GESTURE_BUBBLE=off. Attaching a screen-level
    //       LV_DIR_RIGHT handler here would re-trigger _ui_screen_change() from ghost-bubbled
    //       swipe events that are NOT consumed by the tileview in edge cases (e.g. swipe on the
    //       tileview's inert status-bar overlay area).
    if (
      screen.id !== rootScreenForDismiss.id &&
      screen.id !== notifScreen?.id &&
      screen.id !== controlScreen?.id &&
      !hasMultiplePages &&
      !handledTriggers.has('swipe_right')
    ) {
      hasScreenEvents = true;
      const incomingEdge = (edges || []).find((e) => e.target === screen.id);
      const parentScreenId = incomingEdge ? incomingEdge.source : rootScreenForDismiss.id;
      const parentScreen = screens.find((s) => s.id === parentScreenId) || rootScreenForDismiss;
      const parentVar = `ui_${parentScreen.id.replace(/-/g, '_')}`;
      screenCbBody += `    if (event_code == LV_EVENT_GESTURE && lv_indev_get_gesture_dir(lv_indev_get_act()) == LV_DIR_RIGHT) {\n`;
      screenCbBody += `        _ui_screen_change(&${parentVar}, LV_SCR_LOAD_ANIM_MOVE_RIGHT, 250, 0, &${parentVar}_screen_init);\n`;
      screenCbBody += `    }\n`;
    }

    screenCbBody += `}\n\n`;

    if (hasScreenEvents) {
      eventDeclarations += `void ${screenEventCbName}(lv_event_t * e);\n`;
      eventCallbacks += screenCbBody;
    }

    // Filter widgets based on screen and page status bar configuration
    const shouldIncludeWidget = (w, page = null) => {
      const isStatus = w.isStatusBar || w.pageId === 'persistent' || w.type === 'notification_bar' || w.type === 'status_clock' || w.type === 'status_wifi' || w.type === 'status_battery';
      if (isStatus) {
        if (screen.statusBarConfig?.enabled === false) return false;
        if (page && page.showStatusBar === false) return false;
        const config = screen.statusBarConfig;
        if (config) {
          if (w.type === 'status_clock' && config.showClock === false) return false;
          if (w.type === 'status_wifi' && config.showWifi === false) return false;
          if (w.type === 'status_battery' && config.showBattery === false) return false;
          if (w.type === 'notification_bar' && config.showBg === false) return false;
        }
      }
      return true;
    };

    // Generate initializer block
    const isOverlayWidget = (w) => (
      w.pageId === 'persistent' ||
      w.isStatusBar ||
      w.persistent ||
      w.type === 'notification_bar' ||
      w.type === 'navbar' ||
      w.type === 'status_clock' ||
      w.type === 'status_wifi' ||
      w.type === 'status_battery'
    );
    const hasOverlayWidgets = screenWidgets.some((w) => isOverlayWidget(w) && shouldIncludeWidget(w));
    const isScrollableScreen = (screen.scroll?.direction === 'vertical' || screen.scroll?.direction === 'horizontal');
    const useScrollContainer = isScrollableScreen && hasOverlayWidgets;

    definitions += `\nvoid ${varName}_screen_init(void) {\n`;
    definitions += `    ${varName} = lv_obj_create(NULL);\n`;
    if (!useScrollContainer) {
      if (screen.scroll?.direction === 'vertical') {
        definitions += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
        definitions += `    lv_obj_set_scroll_dir(${varName}, LV_DIR_VER);\n`;
        definitions += `    lv_obj_set_scrollbar_mode(${varName}, LV_SCROLLBAR_MODE_AUTO);\n`;
        if (screen.scroll?.elastic === false) {
          definitions += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLL_ELASTIC);\n`;
          definitions += `    lv_obj_set_scroll_snap_y(${varName}, LV_SCROLL_SNAP_NONE);\n`;
        } else {
          definitions += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_SCROLL_ELASTIC);\n`;
          definitions += `    lv_obj_set_scroll_snap_y(${varName}, LV_SCROLL_SNAP_NONE);\n`;
        }
      } else if (screen.scroll?.direction === 'horizontal') {
        definitions += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
        definitions += `    lv_obj_set_scroll_dir(${varName}, LV_DIR_HOR);\n`;
        definitions += `    lv_obj_set_scrollbar_mode(${varName}, LV_SCROLLBAR_MODE_AUTO);\n`;
        if (screen.scroll?.elastic === false) {
          definitions += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLL_ELASTIC);\n`;
          definitions += `    lv_obj_set_scroll_snap_x(${varName}, LV_SCROLL_SNAP_NONE);\n`;
        } else {
          definitions += `    lv_obj_add_flag(${varName}, LV_OBJ_FLAG_SCROLL_ELASTIC);\n`;
          definitions += `    lv_obj_set_scroll_snap_x(${varName}, LV_SCROLL_SNAP_NONE);\n`;
        }
      } else {
        definitions += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
      }
    } else {
      definitions += `    lv_obj_clear_flag(${varName}, LV_OBJ_FLAG_SCROLLABLE);\n`;
    }
    
    // Background Color
    const scrBg = parseColor(screen.bgColor || '#000000');
    definitions += `    lv_obj_set_style_bg_color(${varName}, lv_color_hex(${scrBg.hex}), LV_PART_MAIN);\n`;
    definitions += `    lv_obj_set_style_bg_opa(${varName}, ${scrBg.opa}, LV_PART_MAIN);\n\n`;

    // Background Image (Wallpaper) Strategy: 'full' | 'hybrid' | 'none'
    const wpMode = screen.wallpaperMode || 'hybrid';
    const hasWallpaper = Boolean(((screen.bgImage && screen.bgImage.trim() !== '') || screen.bgImageVarName) && wpMode !== 'none');

    if (hasWallpaper && (!hasMultiplePages || wpMode === 'full')) {
      const rawName = screen.bgAssetName || `bg_${screen.id.replace(/-/g, '_')}`;
      const imgVar = screen.bgImageVarName || `ui_${rawName.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
      definitions += `    lv_obj_set_style_bg_img_src(${varName}, &${imgVar}, LV_PART_MAIN);\n\n`;
    }

    // Attach screen-level gesture / clicked events
    if (hasScreenEvents) {
      definitions += `    lv_obj_add_event_cb(${varName}, ${screenEventCbName}, LV_EVENT_ALL, NULL);\n\n`;
    }

    const hasWidgets = screenWidgets.length > 0;
    if (hasWidgets || hasMultiplePages) {
      definitions += `    lv_obj_t *parent = ${varName};\n\n`;
    }
    
    if (hasMultiplePages) {
      const tileviewVar = `${varName}_tileview`;
      definitions += `    ${tileviewVar} = lv_tileview_create(${varName});\n`;
      definitions += `    lv_obj_set_size(${tileviewVar}, LV_PCT(100), LV_PCT(100));\n`;
      definitions += `    lv_obj_set_style_bg_opa(${tileviewVar}, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
      // BUG FIX: Without clearing GESTURE_BUBBLE, swipe between tiles propagates to the screen root
      // event handler, which calls _ui_screen_change() on itself, reloading and destroying the tileview.
      definitions += `    lv_obj_clear_flag(${tileviewVar}, LV_OBJ_FLAG_GESTURE_BUBBLE);\n`;
      definitions += `    lv_obj_set_scrollbar_mode(${tileviewVar}, LV_SCROLLBAR_MODE_OFF);\n\n`;

      const minX = Math.min(...pages.map((p) => p.gridX || 0));
      const minY = Math.min(...pages.map((p) => p.gridY || 0));

      // Build a lookup of which (col, row) cells are occupied by VALID pages
      // to compute per-tile allowed swipe directions dynamically.
      const occupiedCells = new Set(pages.map((p) => `${(p.gridX || 0) - minX},${(p.gridY || 0) - minY}`));

      const mainPage = pages.find((p) => (p.gridX === 0 && p.gridY === 0)) || pages[0];
      const mainCol = (mainPage.gridX || 0) - minX;
      const mainRow = (mainPage.gridY || 0) - minY;

      // Find Control Center page (placed at gridY < 0 or role === 'control_center')
      const controlPage = pages.find((p) => 
        (p.gridY !== undefined && p.gridY < 0) ||
        p.role === 'control_center' ||
        (p.name && /control|quick.*setting/i.test(p.name))
      );
      const controlCol = controlPage ? (controlPage.gridX || 0) - minX : -1;
      const controlRow = controlPage ? (controlPage.gridY || 0) - minY : -1;
      const controlGestureCbName = controlPage ? `ui_tileview_control_gesture_cb_${varName.replace(/^ui_/, '')}` : null;
      const controlDismissCbName = controlPage ? `ui_tileview_control_dismiss_cb_${varName.replace(/^ui_/, '')}` : null;

      if (controlPage && controlCenterConfig?.enabled !== false) {
        const isSwipeDown = (controlCenterConfig?.triggerDirection || 'swipe_down') === 'swipe_down';
        const openDir = isSwipeDown ? 'LV_DIR_BOTTOM' : 'LV_DIR_TOP';
        let controlGestureCbCode = `void ${controlGestureCbName}(lv_event_t * e) {\n`;
        controlGestureCbCode += `    if (lv_event_get_code(e) == LV_EVENT_GESTURE) {\n`;
        controlGestureCbCode += `        lv_dir_t dir = lv_indev_get_gesture_dir(lv_indev_get_act());\n`;
        controlGestureCbCode += `        if (dir == ${openDir}) {\n`;
        controlGestureCbCode += `            lv_obj_t *tv = (lv_obj_t *)lv_event_get_user_data(e);\n`;
        controlGestureCbCode += `            if (tv) {\n`;
        controlGestureCbCode += `                lv_obj_set_tile_id(tv, ${controlCol}, ${controlRow}, LV_ANIM_ON);\n`;
        controlGestureCbCode += `            }\n`;
        controlGestureCbCode += `        }\n`;
        controlGestureCbCode += `    }\n`;
        controlGestureCbCode += `}\n\n`;

        let controlDismissCbCode = `void ${controlDismissCbName}(lv_event_t * e) {\n`;
        controlDismissCbCode += `    if (lv_event_get_code(e) == LV_EVENT_GESTURE) {\n`;
        controlDismissCbCode += `        lv_dir_t dir = lv_indev_get_gesture_dir(lv_indev_get_act());\n`;
        controlDismissCbCode += `        if (dir == LV_DIR_TOP || dir == LV_DIR_BOTTOM) {\n`;
        controlDismissCbCode += `            lv_obj_t *tv = (lv_obj_t *)lv_event_get_user_data(e);\n`;
        controlDismissCbCode += `            if (tv) {\n`;
        controlDismissCbCode += `                lv_obj_set_tile_id(tv, ${mainCol}, ${mainRow}, LV_ANIM_ON);\n`;
        controlDismissCbCode += `            }\n`;
        controlDismissCbCode += `        }\n`;
        controlDismissCbCode += `    }\n`;
        controlDismissCbCode += `}\n\n`;

        eventCallbacks += controlGestureCbCode + controlDismissCbCode;
        eventDeclarations += `void ${controlGestureCbName}(lv_event_t * e);\n`;
        eventDeclarations += `void ${controlDismissCbName}(lv_event_t * e);\n`;
      }

      pages.forEach((page) => {
        const col = (page.gridX || 0) - minX;
        const row = (page.gridY || 0) - minY;
        const tileVar = `${varName}_tile_${col}_${row}`;

        // Bidirectional Axis Rule:
        // Every time two tiles are connected along an axis (horizontal or vertical),
        // both tiles MUST permit both directions on that axis (LV_DIR_HOR or LV_DIR_VER).
        // If single-directional (e.g. only LV_DIR_BOTTOM), LVGL will reject attempts to push
        // the screen back halfway through a swipe gesture, locking the user into finishing the slide.
        // Purely horizontal tiles exclude LV_DIR_VER (preventing diagonal drift & unwanted vertical swipes),
        // and purely vertical tiles exclude LV_DIR_HOR.
        const hasLeft = occupiedCells.has(`${col - 1},${row}`);
        const hasRight = occupiedCells.has(`${col + 1},${row}`);
        const hasTop = occupiedCells.has(`${col},${row - 1}`);
        const hasBottom = occupiedCells.has(`${col},${row + 1}`);

        const hasHorizontalNeighbor = hasLeft || hasRight;
        const hasVerticalNeighbor = hasTop || hasBottom;

        const dirs = [];
        if (hasHorizontalNeighbor) {
          dirs.push('LV_DIR_HOR');
        }
        if (hasVerticalNeighbor) {
          dirs.push('LV_DIR_VER');
        }
        const dirExpr = dirs.length > 0 ? dirs.join(' | ') : 'LV_DIR_NONE';

        definitions += `    // Page: ${page.name} (grid ${page.gridX}, ${page.gridY}) → col=${col}, row=${row}\n`;
        definitions += `    ${tileVar} = lv_tileview_add_tile(${tileviewVar}, ${col}, ${row}, ${dirExpr});\n`;
        // Clear SCROLLABLE on the tile itself to prevent unintended internal scroll jitter
        definitions += `    lv_obj_clear_flag(${tileVar}, LV_OBJ_FLAG_SCROLLABLE);\n`;

        // If this tile lacks vertical neighbors, listen for LV_DIR_BOTTOM gesture to jump to Control Center
        if (controlPage && row !== controlRow && !hasVerticalNeighbor) {
          definitions += `    lv_obj_add_event_cb(${tileVar}, ${controlGestureCbName}, LV_EVENT_GESTURE, ${tileviewVar});\n`;
        }
        // If this is the Control Center tile itself, listen for LV_DIR_TOP gesture to dismiss back to home
        if (controlPage && row === controlRow && !hasVerticalNeighbor) {
          definitions += `    lv_obj_add_event_cb(${tileVar}, ${controlDismissCbName}, LV_EVENT_GESTURE, ${tileviewVar});\n`;
        }

        definitions += `    parent = ${tileVar};\n`;

        // In Hybrid mode: attach Home-only wallpaper object with pure black fallback for fade-to-black
        const isWatchfacePage = page.isWatchface || ((page.gridX === 0 || page.gridX === undefined) && (page.gridY === 0 || page.gridY === undefined));
        if (hasWallpaper && wpMode === 'hybrid' && isWatchfacePage && !page._wholeTileBgVar) {
          const rawName = screen.bgAssetName || `bg_${screen.id.replace(/-/g, '_')}`;
          const imgVar = screen.bgImageVarName || `ui_${rawName.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
          definitions += `    // Hybrid AMOLED Wallpaper: Home-only image object with pure black base for fade-to-black\n`;
          definitions += `    lv_obj_set_style_bg_color(${tileVar}, lv_color_hex(0x000000), LV_PART_MAIN);\n`;
          definitions += `    lv_obj_set_style_bg_opa(${tileVar}, LV_OPA_COVER, LV_PART_MAIN);\n`;
          definitions += `    ${varName}_home_wallpaper = lv_img_create(${tileVar});\n`;
          definitions += `    lv_img_set_src(${varName}_home_wallpaper, &${imgVar});\n`;
          definitions += `    lv_obj_set_pos(${varName}_home_wallpaper, 0, 0);\n`;
          definitions += `    lv_obj_clear_flag(${varName}_home_wallpaper, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n`;
          definitions += `    lv_obj_move_background(${varName}_home_wallpaper);\n\n`;
        }

        // Phase 4: Whole-Tile Bake — inject background image FIRST (z=0)
        if (page._wholeTileBgVar) {
          const bgObjVar = `${tileVar}_bg_img`;
          definitions += `    // Whole-Tile Bake: pre-rendered background (eliminates all static lv_obj_create overhead)\n`;
          definitions += `    lv_obj_t *${bgObjVar} = lv_img_create(parent);\n`;
          definitions += `    lv_img_set_src(${bgObjVar}, &${page._wholeTileBgVar});\n`;
          definitions += `    lv_obj_set_pos(${bgObjVar}, 0, 0);\n`;
          definitions += `    lv_obj_clear_flag(${bgObjVar}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n\n`;
        }

        // Retrieve widgets belonging to this page only (filtered by status bar settings)
        // Widgets with _skip=true emit nothing from widgetGenerator (already baked)
        // Widgets with _needsProxy=true emit transparent hitbox proxies
        const pageWidgets = screenWidgets.filter((w) => w.pageId === page.id && !isOverlayWidget(w) && shouldIncludeWidget(w, page));
        const pageWidgetCodes = generateWidgets(screen.id, pageWidgets, screens, edges);
        definitions += pageWidgetCodes.instantiations;

        // Phase 4: Whole-Tile Bake — inject overlay image LAST (z=top)
        if (page._wholeTileOverlayVar) {
          const ovObjVar = `${tileVar}_overlay_img`;
          definitions += `    // Whole-Tile Bake: pre-rendered overlay (floats above dynamic widgets)\n`;
          definitions += `    lv_obj_t *${ovObjVar} = lv_img_create(parent);\n`;
          definitions += `    lv_img_set_src(${ovObjVar}, &${page._wholeTileOverlayVar});\n`;
          definitions += `    lv_obj_set_pos(${ovObjVar}, 0, 0);\n`;
          definitions += `    lv_obj_clear_flag(${ovObjVar}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n\n`;
        }
      });

      // Set initial focus to main page
      definitions += `    // Set initial focus tile to main page\n`;
      definitions += `    lv_obj_update_layout(${varName});\n`;
      definitions += `    lv_obj_set_tile_id(${tileviewVar}, ${mainCol}, ${mainRow}, LV_ANIM_OFF);\n`;

      // P-3: Tile HIDDEN off-viewport — attach SCROLL_END + SCROLL_BEGIN handler
      // When user finishes swiping, hide all tiles except current + direct neighbors.
      // On scroll start, un-hide all tiles so neighboring tiles render correctly during transition.
      // This saves significant MCU render budget by preventing off-viewport tile draw calls.
      const tileCbName = `ui_tileview_scroll_cb_${varName.replace(/^ui_/, '')}`;
      const numCols = Math.max(...pages.map((p) => (p.gridX || 0) - minX)) + 1;
      const numRows = Math.max(...pages.map((p) => (p.gridY || 0) - minY)) + 1;
      definitions += `    lv_obj_add_event_cb(${tileviewVar}, ${tileCbName}, LV_EVENT_SCROLL_END, NULL);\n`;
      definitions += `    lv_obj_add_event_cb(${tileviewVar}, ${tileCbName}, LV_EVENT_SCROLL_BEGIN, NULL);\n\n`;

      if (hasWallpaper && wpMode === 'hybrid') {
        const wpScrollCbName = `ui_home_wallpaper_scroll_cb_${varName.replace(/^ui_/, '')}`;
        definitions += `    lv_obj_add_event_cb(${tileviewVar}, ${wpScrollCbName}, LV_EVENT_SCROLL, NULL);\n`;
        definitions += `    lv_obj_add_event_cb(${tileviewVar}, ${wpScrollCbName}, LV_EVENT_SCROLL_END, NULL);\n\n`;

        let wpScrollCbCode = `void ${wpScrollCbName}(lv_event_t * e) {\n`;
        wpScrollCbCode += `    if (!${varName}_home_wallpaper) return;\n`;
        wpScrollCbCode += `    lv_obj_t *tv = lv_event_get_target(e);\n`;
        wpScrollCbCode += `    lv_coord_t tv_w = lv_obj_get_width(tv);\n`;
        wpScrollCbCode += `    lv_coord_t tv_h = lv_obj_get_height(tv);\n`;
        wpScrollCbCode += `    if (tv_w <= 0 || tv_h <= 0) return;\n`;
        wpScrollCbCode += `    lv_coord_t sx = lv_obj_get_scroll_x(tv);\n`;
        wpScrollCbCode += `    lv_coord_t sy = lv_obj_get_scroll_y(tv);\n`;
        wpScrollCbCode += `    lv_coord_t dx = abs(sx - (${mainCol} * tv_w));\n`;
        wpScrollCbCode += `    lv_coord_t dy = abs(sy - (${mainRow} * tv_h));\n`;
        wpScrollCbCode += `    int32_t dist_pct = (dx * 100) / tv_w + (dy * 100) / tv_h;\n`;
        wpScrollCbCode += `    if (dist_pct >= 100 || (lv_event_get_code(e) == LV_EVENT_SCROLL_END && dist_pct > 10)) {\n`;
        wpScrollCbCode += `        lv_obj_add_flag(${varName}_home_wallpaper, LV_OBJ_FLAG_HIDDEN);\n`;
        wpScrollCbCode += `        lv_obj_set_style_img_opa(${varName}_home_wallpaper, 0, LV_PART_MAIN);\n`;
        wpScrollCbCode += `    } else {\n`;
        wpScrollCbCode += `        int32_t opa = 255 - ((dist_pct * 255) / 100);\n`;
        wpScrollCbCode += `        if (opa < 0) opa = 0;\n`;
        wpScrollCbCode += `        if (opa > 255) opa = 255;\n`;
        wpScrollCbCode += `        lv_obj_clear_flag(${varName}_home_wallpaper, LV_OBJ_FLAG_HIDDEN);\n`;
        wpScrollCbCode += `        lv_obj_set_style_img_opa(${varName}_home_wallpaper, (lv_opa_t)opa, LV_PART_MAIN);\n`;
        wpScrollCbCode += `    }\n`;
        wpScrollCbCode += `}\n\n`;
        eventCallbacks += wpScrollCbCode;
        eventDeclarations += `void ${wpScrollCbName}(lv_event_t * e);\n`;
      }

      // Generate the tile visibility callback as a static C function
      const tileVarNames = pages.map((page) => {
        const col = (page.gridX || 0) - minX;
        const row = (page.gridY || 0) - minY;
        return { col, row, tileVar: `${varName}_tile_${col}_${row}` };
      });
      let tileCbCode = `void ${tileCbName}(lv_event_t * e) {\n`;
      tileCbCode += `    lv_event_code_t code = lv_event_get_code(e);\n`;
      tileCbCode += `    lv_obj_t *tv = lv_event_get_target(e);\n`;
      tileCbCode += `    if (code == LV_EVENT_SCROLL_BEGIN) {\n`;
      // On scroll start: show all tiles so neighbor tiles render during transition animation
      tileVarNames.forEach(({ tileVar }) => {
        tileCbCode += `        lv_obj_clear_flag(${tileVar}, LV_OBJ_FLAG_HIDDEN);\n`;
      });
      tileCbCode += `        return;\n`;
      tileCbCode += `    }\n`;
      tileCbCode += `    // LV_EVENT_SCROLL_END: hide all non-adjacent tiles\n`;
      tileCbCode += `    lv_obj_t *act_tile = lv_tileview_get_tile_act(tv);\n`;
      tileCbCode += `    int32_t cur_col = -1, cur_row = -1;\n`;
      tileVarNames.forEach(({ col, row, tileVar }) => {
        tileCbCode += `    if (act_tile == ${tileVar}) { cur_col = ${col}; cur_row = ${row}; }\n`;
      });
      tileCbCode += `    if (cur_col < 0) return; // safety: unknown tile\n`;
      tileVarNames.forEach(({ col, row, tileVar }) => {
        // Show current tile and immediate horizontal/vertical neighbors
        tileCbCode += `    if (!(cur_col == ${col} && cur_row == ${row}) && !(abs(cur_col - ${col}) <= 1 && cur_row == ${row}) && !(abs(cur_row - ${row}) <= 1 && cur_col == ${col})) {\n`;
        tileCbCode += `        lv_obj_add_flag(${tileVar}, LV_OBJ_FLAG_HIDDEN);\n`;
        tileCbCode += `    } else {\n`;
        tileCbCode += `        lv_obj_clear_flag(${tileVar}, LV_OBJ_FLAG_HIDDEN);\n`;
        tileCbCode += `    }\n`;
      });
      tileCbCode += `}\n\n`;
      eventCallbacks += tileCbCode;
      eventDeclarations += `void ${tileCbName}(lv_event_t * e);\n`;

      // Overlay status bar or persistent elements directly on the screen (above the tileview)
      const overlayWidgets = screenWidgets.filter((w) => isOverlayWidget(w) && shouldIncludeWidget(w));
      if (overlayWidgets.length > 0) {
        definitions += `    // Persistent / Overlay widgets (Fixed on Screen Root above Tileview)\n`;
        definitions += `    parent = ${varName};\n`;
        const overlayWidgetCodes = generateWidgets(screen.id, overlayWidgets, screens, edges);
        definitions += overlayWidgetCodes.instantiations;
        overlayWidgets.forEach((w) => {
          const wVar = `ui_${w.id.replace(/-/g, '_')}`;
          definitions += `    if (${wVar}) lv_obj_move_foreground(${wVar});\n`;
        });
      }
    } else {
      const overlayWidgets = screenWidgets.filter((w) => isOverlayWidget(w) && shouldIncludeWidget(w));
      const bodyWidgets = screenWidgets.filter((w) => !overlayWidgets.includes(w) && shouldIncludeWidget(w));

      if (useScrollContainer) {
        const sbHeight = 28;
        // Inner scroll container for body content (starts at Y=28, strictly clipped below status bar)
        const scrollCont = `${varName}_scroll_cont`;
        definitions += `    // Inner scroll container for body content (strictly clipped below status bar)\n`;
        definitions += `    lv_obj_t *${scrollCont} = lv_obj_create(${varName});\n`;
        if (screen.scroll?.direction === 'vertical') {
          definitions += `    lv_obj_set_pos(${scrollCont}, 0, ${sbHeight});\n`;
          definitions += `    lv_obj_set_size(${scrollCont}, LV_PCT(100), LV_PCT(100));\n`;
          definitions += `    lv_obj_add_flag(${scrollCont}, LV_OBJ_FLAG_SCROLLABLE);\n`;
          definitions += `    lv_obj_add_flag(${scrollCont}, LV_OBJ_FLAG_GESTURE_BUBBLE);\n`;
          definitions += `    lv_obj_set_scroll_dir(${scrollCont}, LV_DIR_VER);\n`;
          if (screen.scroll?.elastic === false) {
            definitions += `    lv_obj_clear_flag(${scrollCont}, LV_OBJ_FLAG_SCROLL_ELASTIC);\n`;
            definitions += `    lv_obj_set_scroll_snap_y(${scrollCont}, LV_SCROLL_SNAP_NONE);\n`;
          } else {
            definitions += `    lv_obj_add_flag(${scrollCont}, LV_OBJ_FLAG_SCROLL_ELASTIC);\n`;
            definitions += `    lv_obj_set_scroll_snap_y(${scrollCont}, LV_SCROLL_SNAP_NONE);\n`;
          }
        } else {
          definitions += `    lv_obj_set_size(${scrollCont}, LV_PCT(100), LV_PCT(100));\n`;
          definitions += `    lv_obj_add_flag(${scrollCont}, LV_OBJ_FLAG_SCROLLABLE);\n`;
          definitions += `    lv_obj_add_flag(${scrollCont}, LV_OBJ_FLAG_GESTURE_BUBBLE);\n`;
          definitions += `    lv_obj_set_scroll_dir(${scrollCont}, LV_DIR_HOR);\n`;
          if (screen.scroll?.elastic === false) {
            definitions += `    lv_obj_clear_flag(${scrollCont}, LV_OBJ_FLAG_SCROLL_ELASTIC);\n`;
            definitions += `    lv_obj_set_scroll_snap_x(${scrollCont}, LV_SCROLL_SNAP_NONE);\n`;
          } else {
            definitions += `    lv_obj_add_flag(${scrollCont}, LV_OBJ_FLAG_SCROLL_ELASTIC);\n`;
            definitions += `    lv_obj_set_scroll_snap_x(${scrollCont}, LV_SCROLL_SNAP_NONE);\n`;
          }
        }
        definitions += `    lv_obj_set_style_bg_opa(${scrollCont}, LV_OPA_TRANSP, LV_PART_MAIN);\n`;
        definitions += `    lv_obj_set_style_border_width(${scrollCont}, 0, LV_PART_MAIN);\n`;
        definitions += `    lv_obj_set_style_pad_all(${scrollCont}, 0, LV_PART_MAIN);\n`;
        definitions += `    parent = ${scrollCont};\n`;
        const bodyCodes = generateWidgets(screen.id, bodyWidgets, screens, edges);
        definitions += bodyCodes.instantiations;

        // Status Bar Shield Mask (Prevents scrolling bleed-through and saves MCU render overhead)
        const shieldVar = `${varName}_status_bar_shield`;
        definitions += `    // Status Bar Mask Shield (prevents scrolling bleed-through & eliminates overdraw)\n`;
        definitions += `    lv_obj_t *${shieldVar} = lv_obj_create(${varName});\n`;
        definitions += `    lv_obj_set_pos(${shieldVar}, 0, 0);\n`;
        definitions += `    lv_obj_set_size(${shieldVar}, LV_PCT(100), ${sbHeight});\n`;
        definitions += `    lv_obj_clear_flag(${shieldVar}, LV_OBJ_FLAG_SCROLLABLE | LV_OBJ_FLAG_CLICKABLE);\n`;
        definitions += `    lv_obj_add_flag(${shieldVar}, LV_OBJ_FLAG_FLOATING);\n`;
        definitions += `    lv_obj_set_style_bg_color(${shieldVar}, lv_color_hex(${scrBg.hex}), LV_PART_MAIN);\n`;
        definitions += `    lv_obj_set_style_bg_opa(${shieldVar}, LV_OPA_COVER, LV_PART_MAIN);\n`;
        definitions += `    lv_obj_set_style_border_width(${shieldVar}, 0, LV_PART_MAIN);\n`;
        definitions += `    lv_obj_set_style_radius(${shieldVar}, 0, LV_PART_MAIN);\n\n`;

        // Render overlay / status bar on top layer directly under root screen container
        definitions += `    // Fixed Top-Layer Status Bar & Persistent Overlays\n`;
        definitions += `    parent = ${varName};\n`;
        const overlayCodes = generateWidgets(screen.id, overlayWidgets, screens, edges);
        definitions += overlayCodes.instantiations;
      } else {
        const firstPage = pages[0];
        if (firstPage?._wholeTileBgVar) {
          const bgObjVar = `${varName}_bg_img`;
          definitions += `    // Whole-Tile Bake: pre-rendered background (eliminates all static lv_obj_create overhead)\n`;
          definitions += `    lv_obj_t *${bgObjVar} = lv_img_create(parent);\n`;
          definitions += `    lv_img_set_src(${bgObjVar}, &${firstPage._wholeTileBgVar});\n`;
          definitions += `    lv_obj_set_pos(${bgObjVar}, 0, 0);\n`;
          definitions += `    lv_obj_clear_flag(${bgObjVar}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n\n`;
        }

        const bodyCodes = generateWidgets(screen.id, bodyWidgets, screens, edges);
        definitions += bodyCodes.instantiations;

        if (firstPage?._wholeTileOverlayVar) {
          const ovObjVar = `${varName}_overlay_img`;
          definitions += `    // Whole-Tile Bake: pre-rendered overlay (floats above dynamic widgets)\n`;
          definitions += `    lv_obj_t *${ovObjVar} = lv_img_create(parent);\n`;
          definitions += `    lv_img_set_src(${ovObjVar}, &${firstPage._wholeTileOverlayVar});\n`;
          definitions += `    lv_obj_set_pos(${ovObjVar}, 0, 0);\n`;
          definitions += `    lv_obj_clear_flag(${ovObjVar}, LV_OBJ_FLAG_CLICKABLE | LV_OBJ_FLAG_SCROLLABLE);\n\n`;
        }

        if (overlayWidgets.length > 0) {
          definitions += `    // Fixed Top-Layer Status Bar & Persistent Overlays\n`;
          const overlayCodes = generateWidgets(screen.id, overlayWidgets, screens, edges);
          definitions += overlayCodes.instantiations;
        }
      }
    }

    definitions += `}\n\n`;
  });

  return {
    declarations,
    definitions,
    eventCallbacks,
    eventDeclarations,
  };
}
