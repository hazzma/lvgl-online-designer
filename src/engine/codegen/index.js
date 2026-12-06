import { generateFonts } from './fontGenerator.js';
import { generateAnimations } from './animGenerator.js';
import { generateScreens } from './screenGenerator.js';
import { generateDisplayDriver } from './displayDriverGenerator.js';
import { generateTouchDriver } from './touchDriverGenerator.js';
import { generatePlatformioIni } from './platformioIniGenerator.js';
import { generateMain } from './mainGenerator.js';
import { bakeActivityRingsTrack } from './imageConverter.js';
import * as fontsData from './fontsData.js';

// Standard static lv_conf.h config for target smartwatch boards
const LV_CONF_H_CONTENT = `
#ifndef LV_CONF_H
#define LV_CONF_H

#define LV_COLOR_DEPTH 16
#define LV_COLOR_16_SWAP 1
#define LV_MEM_CUSTOM 1
#define LV_MEM_SIZE (256U * 1024U) // System allocator mapping

/* Font parameters */
#define LV_FONT_MONTSERRAT_12 1
#define LV_FONT_MONTSERRAT_14 1
#define LV_FONT_MONTSERRAT_16 1
#define LV_FONT_MONTSERRAT_28 1

#define LV_TICK_CUSTOM     1
#define LV_TICK_CUSTOM_SYS_TIME_EXPR (esp_timer_get_time() / 1000)

#endif // LV_CONF_H
`.trim();

export function generateProject(
  projectName,
  screens,
  widgets,
  edges,
  device,
  convertedImages = [],
  targetFramework = 'arduino',
  exportType = 'project',
  controlCenterConfig = { enabled: true, triggerDirection: 'swipe_down' }
) {
  const warnings = [];
  const dev = device || { width: 410, height: 502, displayController: 'CO5300', framework: targetFramework === 'arduino' ? 'Arduino' : 'ESP-IDF' };

  const isEspIdf = (targetFramework === 'espidf');
  const isLibrary = (exportType === 'library');
  const allConvertedImages = [...(convertedImages || [])];

  // 1. Gather Font definitions
  const fonts = generateFonts(widgets);

  // 2. Gather Animations helpers
  const anims = generateAnimations(edges);

  // 3. Compile Screens & Child Widgets code
  const screenCodes = generateScreens(screens, widgets, edges, controlCenterConfig);

  // 4. Compile display & touch hardware drivers
  const displayDrv = generateDisplayDriver(dev);
  const touchDrv = generateTouchDriver(dev);

  // 5. Compile boot main entry loops & platformio target config
  const mainCode = generateMain(dev);
  const pioConfig = isEspIdf
    ? `
[env:esp32s3_espidf]
platform = espressif32
board = esp32-s3-devkitc-1
framework = espidf
monitor_speed = 115200
monitor_filters = esp32_exception_decoder
board_build.f_cpu = 240000000L
board_build.f_flash = 80000000L
board_build.flash_mode = qio
board_build.flash_size = 16MB
build_flags =
    -D CORE_DEBUG_LEVEL=3
    -D CONFIG_LCD_QSPI_SPEED_HZ=20000000
    -I include
    -I src
    -I src/ui
`.trim()
    : generatePlatformioIni(dev);

  // Find root/initial screen
  const rootScreen = screens.find((s) => s.isRoot) || screens[0];
  const rootVarName = rootScreen ? `ui_${rootScreen.id.replace(/-/g, '_')}` : '';
  const rootPages = rootScreen?.pages || [];
  const rootHasTileview = rootPages.length > 1;
  const rootMinX = Math.min(...rootPages.map((p) => p.gridX || 0), 0);
  const rootMinY = Math.min(...rootPages.map((p) => p.gridY || 0), 0);
  const rootMainPage = rootPages.find((p) => (p.gridX === 0 && p.gridY === 0)) || rootPages[0];
  const rootMainCol = (rootMainPage?.gridX || 0) - rootMinX;
  const rootMainRow = (rootMainPage?.gridY || 0) - rootMinY;

  const BUILTIN_SIZES = [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48];

  // Generate dynamic font defines for lv_conf.h
  const fontDefines = (fonts.builtinFontsToEnable || fonts.usedFonts.filter((size) => BUILTIN_SIZES.includes(size)))
    .map((size) => `#define LV_FONT_MONTSERRAT_${size} 1`)
    .join('\n');

  // Smartwatch target lv_conf.h structure
  const dynamicLvConf = `
#ifndef LV_CONF_H
#define LV_CONF_H

#define LV_COLOR_DEPTH 16
#define LV_COLOR_16_SWAP 1
#define LV_MEM_CUSTOM 1
#define LV_MEM_SIZE (256U * 1024U) // System allocator mapping

/* Dynamic Font parameters */
${fontDefines}

#define LV_TICK_CUSTOM     1
#define LV_TICK_CUSTOM_SYS_TIME_EXPR (esp_timer_get_time() / 1000)

#endif // LV_CONF_H
  `.trim();

  // Collect all image references from widgets & wallpapers across all screens
  const allImageVarNames = new Set(allConvertedImages.map((img) => img.varName));
  Object.entries(widgets || {}).forEach(([screenId, widgetList]) => {
    if (!Array.isArray(widgetList)) return;
    const parentScreen = (screens || []).find((s) => s.id === screenId);
    const screenBg = parentScreen?.bgColor || '#000000';
    widgetList.forEach((w) => {
      if (w.type === 'image') {
        const rawName = w.props?.assetName || `img_${w.id.replace(/-/g, '_')}`;
        const assetName = `ui_${rawName.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
        allImageVarNames.add(assetName);
      } else if (w.type === 'button' && w.props?.icon) {
        const rawName = w.props?.assetName ? w.props.assetName.replace(/^ui_/, '') : `img_${(w.name || w.id).replace(/[^a-zA-Z0-9_]/g, '_')}_icon`;
        const assetName = `ui_${rawName.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
        allImageVarNames.add(assetName);
      } else if (w.type === 'activity_rings') {
        const trackAsset = w.props?._bakedTrackAsset || w.props?._trackAsset || 'ui_img_activity_track';
        allImageVarNames.add(trackAsset);

        // Auto-bake track image file into allConvertedImages if not already provided
        const existing = allConvertedImages.find((img) => img.varName === trackAsset || img.cFileName?.includes(trackAsset));
        if (!existing) {
          const bakedTrack = bakeActivityRingsTrack(w, screenBg, trackAsset);
          if (bakedTrack) {
            allConvertedImages.push(bakedTrack);
          }
        }
      }
    });
  });

  const imageDeclarations = Array.from(allImageVarNames)
    .map((varName) => `LV_IMG_DECLARE(${varName});`)
    .join('\n');

  // Multi-wallpaper gallery C array exporter
  const wallpaperImages = allConvertedImages.filter(
    (img) => img.isWallpaper || img.varName.includes('_bg_') || img.varName.includes('_wallpaper_')
  );
  const wallpaperCount = wallpaperImages.length;
  const defaultWpObj = wallpaperImages.find((img) => img.isDefault) || wallpaperImages[0];
  const defaultWallpaperVar = defaultWpObj?.varName || null;

  let wallpaperArrayH = '';
  let wallpaperArrayC = '';

  if (wallpaperCount > 0) {
    wallpaperArrayH = `
// Wallpaper Gallery Selector Array
extern const lv_img_dsc_t* ui_wallpapers[${wallpaperCount}];
#define UI_WALLPAPER_COUNT ${wallpaperCount}
${defaultWallpaperVar ? `#define UI_DEFAULT_WALLPAPER (&${defaultWallpaperVar})` : ''}
`;

    wallpaperArrayC = `
// Wallpaper Gallery Definitions
const lv_img_dsc_t* ui_wallpapers[${wallpaperCount}] = {
${wallpaperImages.map((img) => `    &${img.varName},`).join('\n')}
};
`;
  }

  // Gather unique event callback declarations
  // Strip 'static ' prefix if present, because callback prototypes in a shared header (ui.h)
  // must never be static (otherwise they trigger -Wunused-function in every other file that includes ui.h)
  const uniqueEventDecls = Array.from(new Set((screenCodes.eventDeclarations || '').split('\n').filter(Boolean)))
    .map((line) => line.replace(/^static\s+/, ''))
    .join('\n');

  // Assemble ui.h header content
  const rawUiHContent = `
#ifndef UI_H
#define UI_H

#ifdef __cplusplus
extern "C" {
#endif

#include "lvgl.h"

// Fallback symbol macros for standard LVGL v8
#ifndef LV_SYMBOL_SEARCH
#define LV_SYMBOL_SEARCH "\xEF\x80\x82" /* FontAwesome search glyph */
#endif

// Custom Font definitions
${fonts.declarations}

// Image Asset declarations
${imageDeclarations}
${wallpaperArrayH}

// Animation & Helper declarations
${anims.declarations}

// Event Callback declarations
${uniqueEventDecls}

// Screen definitions
${screenCodes.declarations}

void ui_init(void);

#ifdef __cplusplus
}
#endif

#endif // UI_H
  `.trim();

  // Sanitize ui.h: C standard prohibits initializers on extern declarations in header files
  // e.g. "extern lv_obj_t * ui_btn_... = NULL;" -> "extern lv_obj_t * ui_btn_...;"
  const uiHContent = rawUiHContent
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('extern ') && trimmed.includes('=')) {
        return line.replace(/\s*=\s*[^;]+;/, ';');
      }
      return line;
    })
    .join('\n');

  // Assemble ui.c implementation content
  const uiCContent = `
#include "ui.h"

// Font mappings
${fonts.mappings}

// Event Callback Forward Declarations
${uniqueEventDecls}

// Globals
${screenCodes.definitions}
${wallpaperArrayC}

// Transition animation helpers
${anims.helpers}

// Event callbacks
${screenCodes.eventCallbacks}

// Main initializer
void ui_init(void) {
${rootVarName ? `    // Initialize first screen
    if (${rootVarName} == NULL) {
        ${rootVarName}_screen_init();
    }
    lv_disp_load_scr(${rootVarName});
    lv_obj_update_layout(${rootVarName});
${rootHasTileview ? `    if (${rootVarName}_tileview) {
        lv_obj_set_tile_id(${rootVarName}_tileview, ${rootMainCol}, ${rootMainRow}, LV_ANIM_OFF);
    }` : ''}` : `    // No screens defined`}
}
  `.trim();

  // ── Standalone UI Library Mode Output ──
  if (isLibrary) {
    const libraryReadme = `
# 📦 WatchForge Standalone LVGL UI Library

This directory contains portable LVGL v8 UI components generated by **WatchForge**.

---

## 🛠️ Integration Guide

### 1. Add UI Source Files
Copy the generated \`src/ui/\` folder into your existing firmware codebase (e.g. inside your project's \`src/\` folder or Arduino library path).

### 2. Include Header & Initialize UI
In your main application file (\`main.cpp\` / \`main.c\`):

\`\`\`c
#include "ui/ui.h"

void setup() {
    // 1. Initialize your own display & touch panel drivers
    // my_display_driver_init();
    // my_touch_driver_init();

    // 2. Initialize WatchForge UI Components
    ui_init();
}

void loop() {
    // Keep LVGL timer tick handler running
    lv_timer_handler();
    delay(5);
}
\`\`\`

---
Happy Coding! Built with ⚡ WatchForge Designer.
`.trim();

    const libFiles = {
      'src/ui/ui.h': uiHContent,
      'src/ui/ui.c': uiCContent,
      'README_UI_LIBRARY.md': libraryReadme,
    };

    allConvertedImages.forEach((img) => {
      if (img.cFileName && img.cContent) {
        libFiles[img.cFileName] = img.cContent;
      }
      if (img.hFileName && img.hContent) {
        libFiles[img.hFileName] = img.hContent;
      }
    });

    // Attach bundled custom fonts if used for library
    if (fonts.packagedFontsToInclude) {
      fonts.packagedFontsToInclude.forEach((size) => {
        const fontContent = fontsData[`font_${size}_c`];
        if (fontContent) {
          libFiles[`src/ui/fonts/ui_font_montserrat_${size}.c`] = fontContent;
        }
      });
    }

    return {
      files: libFiles,
      warnings,
    };
  }

  const isArduino = dev.framework === 'Arduino' || targetFramework === 'arduino';
  const mainFilename = isArduino ? 'src/main.cpp' : 'src/main.c';

  const readmeInstructions = `
# 🚀 WatchForge Exported LVGL Project Guide

Welcome! This directory contains the complete C/C++ firmware code generated by **WatchForge** for your LVGL smartwatch display project.

---

## 🛠️ 1. Project Overview & File Structure

\`\`\`
├── platformio.ini         # PlatformIO project configuration
├── README_LVGL_INSTRUCTIONS.md # This instruction guide
├── include/
│   └── lv_conf.h          # Pre-configured LVGL configuration file
└── src/
    ├── main.cpp / main.c  # Application entry point with lv_init() & UI setup
    ├── display_driver.h/c # Hardware TFT display driver initialization
    ├── touch_driver.h/c   # Capacitive / Resistive touch panel driver
    └── ui/
        ├── ui.h           # Header with all UI object declarations & macros
        ├── ui.c           # Main UI initializer (ui_init) & event callbacks
        ├── screens/       # Generated screen C files
        ├── images/        # Converted RGB565 C array image assets
        └── fonts/         # Custom font declarations
\`\`\`

---

## 🚀 2. Quick Start & Initialization

To initialize the UI in your firmware application (\`main.cpp\` / \`main.c\`):

\`\`\`cpp
#include <Arduino.h>
#include "lvgl.h"
#include "ui/ui.h"

void setup() {
    Serial.begin(115200);
    
    // 1. Initialize Display & Touch Hardware Drivers
    // display_driver_init();
    // touch_driver_init();

    // 2. Initialize WatchForge UI Components
    ui_init();
}

void loop() {
    // Keep LVGL timer running (required for animations & touch events)
    lv_timer_handler(); // Or lv_task_handler() for LVGL v8
    delay(5);
}
\`\`\`

---

## 🖼️ 3. How to Switch Wallpapers Programmatically

WatchForge exports all project wallpapers into the \`ui_wallpapers[]\` array. You can switch wallpapers at runtime (e.g. on button press or touch gesture):

\`\`\`c
// Access wallpaper array and count
extern const lv_img_dsc_t* ui_wallpapers[];
#define UI_WALLPAPER_COUNT // Total uploaded wallpapers

// Example: Switch background wallpaper of ui_MainScreen
int selected_wallpaper_index = 1; // 0, 1, 2...

if (selected_wallpaper_index < UI_WALLPAPER_COUNT) {
    lv_obj_set_style_bg_img_src(ui_MainScreen, ui_wallpapers[selected_wallpaper_index], LV_PART_MAIN);
}
\`\`\`

---

## 🧩 4. Catalog of UI Components & Runtime Modification Guide

Below is a reference guide for modifying generated components in your C/C++ firmware code:

### 1. Text Labels (\`ui_TextLabel\`)
- **Update Text at Runtime**:
  \`\`\`c
  lv_label_set_text(ui_TextLabel, "Hello ESP32!");
  // Formatted string
  lv_label_set_text_fmt(ui_TextLabel, "Battery: %d%%", 85);
  \`\`\`
- **Change Text Color**:
  \`\`\`c
  lv_obj_set_style_text_color(ui_TextLabel, lv_color_hex(0x06B6D4), LV_PART_MAIN);
  \`\`\`

### 2. Buttons (\`ui_Button\`)
- **Attach Custom C Event Callback**:
  \`\`\`c
  static void button_click_event_cb(lv_event_t * e) {
      lv_event_code_t code = lv_event_get_code(e);
      if(code == LV_EVENT_CLICKED) {
          Serial.println("Button Clicked!");
      }
  }

  // Inside setup():
  lv_obj_add_event_cb(ui_Button, button_click_event_cb, LV_EVENT_CLICKED, NULL);
  \`\`\`

### 3. Sliders (\`ui_Slider\`)
- **Set & Get Slider Value**:
  \`\`\`c
  // Set slider value with smooth animation
  lv_slider_set_value(ui_Slider, 75, LV_ANIM_ON);

  // Read current value
  int current_val = lv_slider_get_value(ui_Slider);
  \`\`\`

### 4. Switches (\`ui_Switch\`)
- **Check & Set Switch State**:
  \`\`\`c
  // Check if switch is ON
  bool is_on = lv_obj_has_state(ui_Switch, LV_STATE_CHECKED);

  // Turn ON switch programmatically
  lv_obj_add_state(ui_Switch, LV_STATE_CHECKED);

  // Turn OFF switch
  lv_obj_clear_state(ui_Switch, LV_STATE_CHECKED);
  \`\`\`

### 5. Arcs / Gauges (\`ui_Arc\`)
- **Update Arc Value & Color**:
  \`\`\`c
  // Update progress value (0 to 100)
  lv_arc_set_value(ui_Arc, 60);

  // Change indicator color dynamically
  lv_obj_set_style_arc_color(ui_Arc, lv_color_hex(0x22C55E), LV_PART_INDICATOR);
  \`\`\`

### 6. Image Widgets (\`ui_Image\`)
- **Update Image Source at Runtime**:
  \`\`\`c
  // Set to another converted C image descriptor
  lv_img_set_src(ui_Image, &ui_img_wifi_connected);
  \`\`\`

### 7. Clocks & Time Display
- **Update Digital Clock Hours & Minutes**:
  \`\`\`c
  char time_buf[16];
  snprintf(time_buf, sizeof(time_buf), "%02d:%02d", current_hour, current_minute);
  lv_label_set_text(ui_ClockLabel, time_buf);
  \`\`\`

### 8. Battery Pill Badge (\`ui_status_battery\` / \`ui_battery\`)
- **Update Battery Level & Percentage at Runtime**:
  \`\`\`c
  int battery_pct = 88; // Read from ADC / Fuel Gauge IC
  
  // 1. Update inner fill bar (0-100)
  if (ui_wf_status_battery_bar) {
      lv_bar_set_value(ui_wf_status_battery_bar, battery_pct, LV_ANIM_OFF);
      
      if (battery_pct <= 0) {
          lv_obj_set_style_bg_opa(ui_wf_status_battery_bar, LV_OPA_TRANSP, LV_PART_INDICATOR);
      } else {
          lv_obj_set_style_bg_opa(ui_wf_status_battery_bar, LV_OPA_COVER, LV_PART_INDICATOR);
          // Dynamic status colors: Green (>50%), Amber (21-50%), Red (<=20%)
          if (battery_pct <= 20) {
              lv_obj_set_style_bg_color(ui_wf_status_battery_bar, lv_color_hex(0xEF4444), LV_PART_INDICATOR);
          } else if (battery_pct <= 50) {
              lv_obj_set_style_bg_color(ui_wf_status_battery_bar, lv_color_hex(0xF59E0B), LV_PART_INDICATOR);
          } else {
              lv_obj_set_style_bg_color(ui_wf_status_battery_bar, lv_color_hex(0x10B981), LV_PART_INDICATOR);
          }
      }
  }

  // 2. Update percentage label text
  if (ui_wf_status_battery_lbl) {
      char bat_str[16];
      snprintf(bat_str, sizeof(bat_str), "%d%%", battery_pct);
      lv_label_set_text(ui_wf_status_battery_lbl, bat_str);
  }
  \`\`\`

---

## 🚨 ESP32-S3 QSPI AMOLED (CO5300) Crash Prevention & 60 FPS Setup

### 1. Mandatory \`rounder_cb\` (Prevents DMA / Column Address Crashes)
In \`display_driver.c\` / \`display_co5300.c\`, assign a rounder callback so all partial redraw areas align to 2-byte QSPI boundaries:
\`\`\`c
static void lvgl_rounder_cb(lv_disp_drv_t * disp_drv, lv_area_t * area) {
    // Round x1 down to even, x2 up to odd (width = even pixels / 4-byte QSPI word aligned)
    area->x1 = area->x1 & ~0x1;
    area->x2 = (area->x2 & ~0x1) + 1;
    
    if (area->x2 >= 410) area->x2 = 409;
    if (area->y2 >= 502) area->y2 = 501;
}

// In display driver registration:
disp_drv.rounder_cb = lvgl_rounder_cb;
\`\`\`

### 2. FreeRTOS Task Stack Size
Due to the comprehensive multi-screen tileview hierarchy, allocate at least **24 KB - 32 KB** stack for the LVGL GUI task:
\`\`\`c
xTaskCreatePinnedToCore(lvgl_task, "LVGL_GUI", 1024 * 28, NULL, 5, NULL, 1);
\`\`\`

### 3. Optimal DMA Draw Buffers (Internal SRAM)
\`\`\`c
#define DISP_BUF_LINES 50
static lv_color_t *buf1 = heap_caps_malloc(410 * DISP_BUF_LINES * sizeof(lv_color_t), MALLOC_CAP_DMA | MALLOC_CAP_INTERNAL);
static lv_color_t *buf2 = heap_caps_malloc(410 * DISP_BUF_LINES * sizeof(lv_color_t), MALLOC_CAP_DMA | MALLOC_CAP_INTERNAL);
lv_disp_draw_buf_init(&draw_buf, buf1, buf2, 410 * DISP_BUF_LINES);
\`\`\`

---

Happy Coding! Built with ⚡ WatchForge Designer.
  `.trim();

  const files = {
    'platformio.ini': pioConfig,
    'README_LVGL_INSTRUCTIONS.md': readmeInstructions,
    'include/lv_conf.h': dynamicLvConf,
    [isEspIdf ? 'src/main.c' : mainFilename]: mainCode,
    'src/display_driver.h': displayDrv.hContent,
    'src/display_driver.c': displayDrv.cContent,
    'src/touch_driver.h': touchDrv.hContent,
    'src/touch_driver.c': touchDrv.cContent,
    'src/ui/ui.h': uiHContent,
    'src/ui/ui.c': uiCContent,
  };

  if (isEspIdf) {
    files['src/CMakeLists.txt'] = `
FILE(GLOB_RECURSE ui_srcs "ui/*.c")
idf_component_register(SRCS "main.c" "display_driver.c" "touch_driver.c" \${ui_srcs}
                       INCLUDE_DIRS "." "include" "src" "src/ui")
    `.trim();
    files['src/idf_component.yml'] = `dependencies:
  kodediy/esp_lcd_co5300: "^1.0.2"
  waveshare/esp_lcd_touch_cst9217: "^1.0.3"
  lvgl/lvgl: "^8.3.11"
`;
  }

  // Attach all converted image .c and .h files into output ZIP files map
  allConvertedImages.forEach((img) => {
    if (img.cFileName && img.cContent) {
      files[img.cFileName] = img.cContent;
    }
    if (img.hFileName && img.hContent) {
      files[img.hFileName] = img.hContent;
    }
  });

  // Attach bundled custom fonts if used
  if (fonts.packagedFontsToInclude) {
    fonts.packagedFontsToInclude.forEach((size) => {
      const fontContent = fontsData[`font_${size}_c`];
      if (fontContent) {
        files[`src/ui/fonts/ui_font_montserrat_${size}.c`] = fontContent;
      }
    });
  }

  return {
    files,
    warnings,
  };
}
