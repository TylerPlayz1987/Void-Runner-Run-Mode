      // Entry point: run once DOM is ready
      window.onload = function () {
        // ---------------------------------------------------------------------
        // Game audio and UI state variables
        // ---------------------------------------------------------------------
        // audioCtx: Web Audio API context for generated SFX (oscillators)
        // masterVol: global volume multiplier (0.0-1.0)
        // musicVol: background music volume control (0.0-1.0)
        // sfxVol: sound effects volume control (0.0-1.0)
        // musicMuted / sfxMuted: explicit toggle state
        // isRetro8bit: state for retro low-res filter effect
        // frameCount: global frame counter for animations
        // running: whether game loop is active
        // isPaused: when true the game sim stops updating
        // currentLevel / lastCheckpoint: progression tracking
        // deathCount: player deaths shown on UI
        // cheatsUsed: toggles high-score saving checks
        // shake: camera shake amount for effects
        // winParticles: victory particle effect storage
        // flashAlpha: white flash overlay timer for checkpoints
        let audioCtx,
          masterVol = 0.5,
          musicVol = 0.5,
          sfxVol = 0.5,
          musicMuted = false,
          sfxMuted = false,
          isRetro8bit = false,
          simpleBackgroundMode = false,
          frameCount = 0,
          running = false,
          isPaused = false,
          currentLevel = 1,
          lastCheckpoint = 1,
          deathCount = 0,
          cheatsUsed = false,
          adminFlyEnabled = false,
          adminDeleteMode = false,
          adminPanelReturnToPause = false,
          tutorialMode = false,
          showingPostTutorialSettings = false,
          loopStarted = false,
          shake = 0,
          winParticles = [],
          flashAlpha = 0,
          // Speed Running mode state
          // speedRunMode: true while player is in speed run mode
          // speedRunStartTime: timestamp used for stopwatch elapsed time
          // speedRunGameOverMode: true while speed run game-over overlay is active
          speedRunMode = false,
          speedRunStartTime = 0,
          speedRunGameOverMode = false,
          speedRunGlitchWallX = -260,
          speedRunGlitchWallW = 34,
          speedRunGlitchWallSpeed = 0.9,
          fullRestartResumeOnCancel = false,
          fullRestartOpenedFromResetPrompt = false,
          mobileSupportEnabled = false,
          mobileBtnSize = 64,
          mobileBtnBottom = 10,
          mobileBtnLeft = 14,
          screenScale = 100,
          buttonCustomizationActive = false,
          showCustomizeGrid = false,
          touchStartDistance = 0,
          defaultButtonPositions = {
            "btn-left": { x: 14, y: 0 },
            "btn-right": { x: 90, y: 0 },
            "btn-run": { x: 14, y: 80 },
            "btn-jump": { x: 108, y: 80 },
            "btn-dash": { x: 166, y: 80 }
          },
          defaultButtonSizes = {
            "btn-left": 64,
            "btn-right": 64,
            "btn-run": 64,
            "btn-jump": 64,
            "btn-dash": 64
          },
          buttonPositions = JSON.parse(JSON.stringify(defaultButtonPositions)),
          buttonSizes = JSON.parse(JSON.stringify(defaultButtonSizes)),
          currentCustomizingButton = null,
          customizeStartData = null,
          makerMode = false,
          makerTesting = false,
          customLevelActive = false,
          playingSharedLevel = false,
          makerTool = "select",
          makerPlatformType = "normal",
          makerObstacleType = "spike",
          makerPowerupType = "shield",
          makerCameraX = 0,
          makerDragState = null,
          makerPanState = null,
          makerSelected = null,
          customLevelDraft = null,
          makerPanelDragState = null,
          classicRevampedFacing = 1;
        let postTutorialTourSteps = [];
        let postTutorialTourIndex = 0;
        const canvas = document.getElementById("canvas"),
          mainCtx = canvas.getContext("2d"),
          container = document.getElementById("container"),
          cpNotif = document.getElementById("cp-notif"),
          powerupBoxSlot = document.getElementById("powerupBoxSlot"),
          powerupBoxIcon = document.getElementById("powerupBoxIcon"),
          powerupBoxIcons = powerupBoxIcon.querySelectorAll("[data-powerup-icon]"),
          slowTimeIndicator = document.getElementById("slowTimeIndicator"),
          extraLifeIndicator = document.getElementById("extraLifeIndicator"),
          tutorialHintEl = document.getElementById("tutorialHint"),
          tourExplainEl = document.getElementById("tourExplain");
        const tourExplainTextEl = document.getElementById("tourExplainText");
        const tourContinueBtn = document.getElementById("tourContinueBtn");
        const versionPickerBtn = document.getElementById("versionPickerBtn");
        const versionPickerMenu = document.getElementById("versionPickerMenu");
        const versionPickerTitle = document.getElementById("versionPickerTitle");
        const versionPickerCloseBtn = document.getElementById("versionPickerClose");
        const versionPickerList = document.getElementById("versionPickerList");
        let ctx = mainCtx;
        const retroCanvas = document.createElement("canvas");
        retroCanvas.width = 160;
        retroCanvas.height = 80;
        const retroCtx = retroCanvas.getContext("2d");
        canvas.width = 800;
        canvas.height = 400;

        // Module-level color/palette lookups for simple background mode.
        // Defined once here to avoid per-frame allocations in the hot render path.
        const SIMPLE_THEME_PLAYER_COLORS = {
          winter: "#ffffff",
          santasworkshop: "#fff8e9",
          sunny: "#ffd452",
          moony: "#d8ddff",
          toybox: "#ff6a6a",
          deepsea: "#5fd9ff",
          cyber: "#4ff5ff",
          glitchworld: "#f564ff",
          easter: "#ffa9d6",
          tjtheme: "#ffd94d",
          aprilfools: "#ff9cd6",
          pirate: "#f0c37a",
          jungle: "#86cd71",
          neonrailyard: "#9dfbff",
          crystalcavern: "#a7eaff",
          clockworkskyforge: "#f4c27a",
          classicrevamped: "#7fcf7f",
          magma: "#ff8a4f",
          stardust: "#a8ccff",
          catmodel: "#ddb5ff",
          zelda: "#a8dc7b",
          strawberry: "#ef4765",
          blueberry: "#91c5ff",
        };

        const SIMPLE_BG_PALETTES = {
          winter: ["#091f31", "#b7d4de"],
          santasworkshop: ["#6a302c", "#29151a"],
          sunny: ["#8bd2ff", "#e8f8ff"],
          moony: ["#0f1630", "#26325c"],
          toybox: ["#ffe56a", "#ffd061"],
          deepsea: ["#0a4171", "#031a33"],
          cyber: ["#2a0a4a", "#5a1975"],
          glitchworld: ["#060511", "#1b0d31"],
          easter: ["#f8f2ff", "#fceccf"],
          tjtheme: ["#d8bfe8", "#8f5ab9"],
          aprilfools: ["#fff4fb", "#fff7de"],
          pirate: ["#5d8caf", "#1f4f77"],
          jungle: ["#17502a", "#11351d"],
          neonrailyard: ["#061123", "#0d1f3a"],
          crystalcavern: ["#101935", "#0a1228"],
          clockworkskyforge: ["#3b2414", "#21140c"],
          classicrevamped: ["#04140e", "#041008"],
          magma: ["#3a1612", "#1f0c0a"],
          stardust: ["#050713", "#1a2250"],
          catmodel: ["#0c402f", "#0a2018"],
          zelda: ["#1a2012", "#30471e"],
          strawberry: ["#622339", "#27101d"],
          blueberry: ["#1d3768", "#08172e"],
        };

        let bestLevel = localStorage.getItem("core_best_v20") || 1;
        let speedRunBestLevel = localStorage.getItem("core_speedrun_best_level_v1") || 1;
        let speedRunBestTime = parseFloat(localStorage.getItem("core_speedrun_best_time_v1") || "0");
        document.getElementById("best").textContent = bestLevel;

        const fallbackVersionData = {
          currentVersion: "v0.9.1",
          versions: [{ label: "v0.9.1 (Current)", path: "./", current: true }],
        };
        const versionData = window.VR_VERSION_DATA || fallbackVersionData;
        const currentGameVersion =
          typeof versionData.currentVersion === "string" && versionData.currentVersion.trim()
            ? versionData.currentVersion.trim()
            : fallbackVersionData.currentVersion;
        const versionOptions = Array.isArray(versionData.versions) && versionData.versions.length
          ? versionData.versions
          : fallbackVersionData.versions;

        function closeVersionPicker() {
          versionPickerMenu.style.display = "none";
          versionPickerBtn.setAttribute("aria-expanded", "false");
        }

        function setBestStatLabel(label, value) {
          const bestStat = document.getElementById("best-stat");
          if (!bestStat) return;
          bestStat.innerHTML = `${label}: <span id="best"></span>`;
          const bestValueEl = document.getElementById("best");
          if (bestValueEl) bestValueEl.textContent = value;
        }

        function openVersionPicker() {
          versionPickerMenu.style.display = "flex";
          versionPickerBtn.setAttribute("aria-expanded", "true");
        }

        function buildVersionPicker() {
          versionPickerBtn.textContent = currentGameVersion;
          versionPickerTitle.textContent = `Choose Version (${currentGameVersion})`;
          versionPickerList.innerHTML = "";

          for (const option of versionOptions) {
            if (!option || typeof option !== "object") continue;
            const label = typeof option.label === "string" ? option.label.trim() : "";
            const path = typeof option.path === "string" ? option.path.trim() : "";
            if (!label || !path) continue;

            const isCurrent = Boolean(option.current);
            const optionBtn = document.createElement("button");
            optionBtn.type = "button";
            optionBtn.className = "version-option-btn";
            if (isCurrent) optionBtn.classList.add("current");
            optionBtn.textContent = isCurrent ? `${label} - Playing` : label;
            optionBtn.onclick = () => {
              if (isCurrent) {
                closeVersionPicker();
                return;
              }
              window.location.href = path;
            };
            versionPickerList.appendChild(optionBtn);
          }

          if (!versionPickerList.children.length) {
            const fallbackBtn = document.createElement("button");
            fallbackBtn.type = "button";
            fallbackBtn.className = "version-option-btn current";
            fallbackBtn.textContent = `${currentGameVersion} - Playing`;
            fallbackBtn.onclick = () => closeVersionPicker();
            versionPickerList.appendChild(fallbackBtn);
          }
        }

        buildVersionPicker();
        closeVersionPicker();

        versionPickerBtn.onclick = (e) => {
          e.stopPropagation();
          if (versionPickerMenu.style.display === "flex") {
            closeVersionPicker();
          } else {
            openVersionPicker();
          }
        };

        versionPickerCloseBtn.onclick = () => closeVersionPicker();
        versionPickerMenu.onclick = (e) => e.stopPropagation();
        document.addEventListener("click", () => closeVersionPicker());

        updateHudModeUi();
        updateSpeedRunBestTimeUi();

        function updateBestLevelUi() {
          if (customLevelActive) {
            const levelName = customLevelDraft && customLevelDraft.name ? customLevelDraft.name : "Untitled Level";
            setBestStatLabel("Level Name", levelName);
            return;
          }
          const highScore = speedRunMode ? speedRunBestLevel : bestLevel;
          setBestStatLabel("High Score", highScore);
        }

        function updateHudModeUi() {
          const inMakerEditor = makerMode && !makerTesting;
          document.getElementById("ui-left").style.display = inMakerEditor ? "none" : "flex";
          document.getElementById("ui-right").style.display = inMakerEditor ? "none" : "flex";
          document.getElementById("death-stat").style.display = speedRunMode ? "none" : "block";
          updateBestLevelUi();
        }
        
        // Achievements are defined in js/data/achievements-data.js.
        const achievements = JSON.parse(
          JSON.stringify(window.VR_ACHIEVEMENT_DATA.achievementsTemplate)
        );
        const achievementIconImageSources = window.VR_ACHIEVEMENT_DATA.iconSources;
        const achievementIconImageCache = {};

        function getAchievementIconImage(achievementId) {
          const src = achievementIconImageSources[achievementId];
          if (!src) return null;
          if (!achievementIconImageCache[achievementId]) {
            const img = new Image();
            img.src = src;
            img.onload = () => renderAchievements();
            achievementIconImageCache[achievementId] = img;
          }
          return achievementIconImageCache[achievementId];
        }
        
        // Helper function to get achievements for a specific mode
        function getAchievementsForMode(mode) {
          return Object.entries(achievements).filter(
            ([, ach]) => !ach.mode || ach.mode === mode
          );
        }

        // Load unlocked achievements from localStorage with corruption recovery.
        let storedAchievements = {};
        try {
          const rawStoredAchievements = localStorage.getItem("void_achievements");
          storedAchievements = rawStoredAchievements
            ? JSON.parse(rawStoredAchievements)
            : {};
        } catch (_err) {
          storedAchievements = {};
          localStorage.removeItem("void_achievements");
        }
        for (let key in achievements) {
          achievements[key].unlocked = storedAchievements[key] || false;
        }

        // Persistent run-mode jump progress for run achievements.
        let totalRunModeJumps = parseInt(localStorage.getItem("void_total_run_jumps") || "0", 10);
        if (!Number.isFinite(totalRunModeJumps) || totalRunModeJumps < 0) {
          totalRunModeJumps = 0;
        }

        // Persistent progress for Speed Demon.
        let speedDemonLevelCount = parseInt(
          localStorage.getItem("void_speed_demon_level_count") || "0",
          10
        );
        if (!Number.isFinite(speedDemonLevelCount) || speedDemonLevelCount < 0) {
          speedDemonLevelCount = 0;
        }

        // Persistent cumulative main-menu idle progress for "Staring into the Void".
        let mainMenuIdleMs = parseInt(
          localStorage.getItem("void_main_menu_idle_ms") || "0",
          10
        );
        if (!Number.isFinite(mainMenuIdleMs) || mainMenuIdleMs < 0) {
          mainMenuIdleMs = 0;
        }
        let mainMenuIdleLastTick = Date.now();
        let mainMenuIdleDirty = false;
        let mainMenuIdleLastPersist = 0;

        function persistMainMenuIdleProgress(force = false) {
          if (!force && !mainMenuIdleDirty) return;
          const now = Date.now();
          if (!force && now - mainMenuIdleLastPersist < 5000) return;
          localStorage.setItem("void_main_menu_idle_ms", String(mainMenuIdleMs));
          mainMenuIdleDirty = false;
          mainMenuIdleLastPersist = now;
        }

        function isOnStartMenuScreen() {
          return (
            document.getElementById("startMenu").style.display !== "none" &&
            document.getElementById("modeMenu").style.display === "none" &&
            !running
          );
        }

        function trackMainMenuIdleTime() {
          const now = Date.now();
          const deltaMs = Math.min(1000, Math.max(0, now - mainMenuIdleLastTick));
          mainMenuIdleLastTick = now;

          if (document.hidden) return;
          if (!isOnStartMenuScreen()) return;
          if (achievements.staringIntoTheVoid.unlocked) return;

          mainMenuIdleMs += deltaMs;
          mainMenuIdleDirty = true;
          persistMainMenuIdleProgress();

          if (mainMenuIdleMs >= 180000) {
            unlockAchievement("staringIntoTheVoid");
            persistMainMenuIdleProgress(true);
          }
        }

        setInterval(trackMainMenuIdleTime, 250);
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) {
            persistMainMenuIdleProgress(true);
          }
          mainMenuIdleLastTick = Date.now();
        });
        window.addEventListener("beforeunload", () => {
          persistMainMenuIdleProgress(true);
        });

        // Per-level challenge tracking for "Is This Thing On?"
        let noMoveStartJumpCount = 0;
        let noMoveStartMoved = false;
        let noMoveStartX = 50;
        let speedDemonRunHeldThisLevel = false;
        
        // Render achievements on initialization
        renderAchievements();
        
        function unlockAchievement(achievementId) {
          if (achievements[achievementId] && !achievements[achievementId].unlocked) {
            achievements[achievementId].unlocked = true;
            storedAchievements[achievementId] = true;
            localStorage.setItem("void_achievements", JSON.stringify(storedAchievements));
            play.ach();
            showAchievementNotification(achievements[achievementId]);
          }
        }
        
        function showAchievementNotification(achievement) {
          const notif = document.createElement("div");
          notif.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 0, 0, 0.95);
            border: 2px solid #ffd700;
            padding: 12px;
            color: #ffd700;
            font-family: "Courier New", monospace;
            font-weight: bold;
            border-radius: 5px;
            min-width: 220px;
            z-index: 500;
            box-shadow: 0 0 15px #ffd700;
            display: flex;
            align-items: center;
            gap: 10px;
            pointer-events: none;
          `;
          const iconCanvas = document.createElement("canvas");
          drawAchievementIcon(iconCanvas, achievement.id);
          iconCanvas.style.width = "44px";
          iconCanvas.style.height = "44px";
          iconCanvas.style.flexShrink = "0";

          const textWrap = document.createElement("div");
          textWrap.innerHTML = `<div style="font-size: 14px;">ACHIEVEMENT UNLOCKED</div><div style="font-size: 12px; margin-top: 4px;">${achievement.name}</div>`;

          notif.appendChild(iconCanvas);
          notif.appendChild(textWrap);
          document.body.appendChild(notif);
          setTimeout(() => {
            notif.style.transition = "opacity 0.5s";
            notif.style.opacity = "0";
            setTimeout(() => notif.remove(), 500);
          }, 3000);
          renderAchievements();
        }
        
        function drawAchievementIcon(canvas, achievementId) {
          const ctx = canvas.getContext("2d");
          canvas.width = 50;
          canvas.height = 50;

          const imageIcon = getAchievementIconImage(achievementId);
          if (imageIcon && imageIcon.complete && imageIcon.naturalWidth > 0) {
            ctx.clearRect(0, 0, 50, 50);
            ctx.drawImage(imageIcon, 0, 0, 50, 50);
            return;
          }
          
          if (achievementId === "floorIsLava") {
            // Draw orange/red door icon for "Floor is Lava"
            ctx.fillStyle = "#ff6600";
            ctx.fillRect(5, 8, 40, 34);
            ctx.fillStyle = "#ff3300";
            ctx.fillRect(10, 13, 30, 24);
            ctx.fillStyle = "#ffaa00";
            ctx.beginPath();
            ctx.arc(32, 25, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#ffcc00";
            ctx.lineWidth = 2;
            ctx.strokeRect(5, 8, 40, 34);
          } else if (achievementId === "spacebarCrusher") {
            // Pixel-style icon: night sky, white block, and dark platform.
            ctx.fillStyle = "#05070a";
            ctx.fillRect(0, 0, 50, 50);

            ctx.fillStyle = "#6f7782";
            ctx.fillRect(0, 34, 50, 16);
            ctx.fillStyle = "#2f3338";
            ctx.fillRect(0, 34, 50, 4);

            ctx.fillStyle = "#f2f4f8";
            ctx.fillRect(16, 24, 18, 10);

            ctx.fillStyle = "#8893a1";
            ctx.fillRect(6, 8, 2, 2);
            ctx.fillRect(10, 6, 1, 1);
            ctx.fillRect(13, 10, 1, 1);
            ctx.fillRect(21, 7, 2, 2);
            ctx.fillRect(28, 9, 1, 1);
            ctx.fillRect(36, 6, 2, 2);
            ctx.fillRect(41, 10, 1, 1);
          } else if (achievementId === "isThisThingOn") {
            // Simple doodle-style icon matching the provided concept image.
            ctx.fillStyle = "#f2f2f2";
            ctx.fillRect(0, 0, 50, 50);

            // Ground/platform
            ctx.fillStyle = "#4a4a4a";
            ctx.fillRect(0, 34, 50, 16);
            ctx.fillStyle = "#2f2f2f";
            ctx.fillRect(0, 34, 50, 2);

            // Character outline
            ctx.strokeStyle = "#111";
            ctx.lineWidth = 2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(9, 34);
            ctx.quadraticCurveTo(10, 16, 17, 10);
            ctx.quadraticCurveTo(28, 4, 41, 13);
            ctx.quadraticCurveTo(44, 15, 41, 18);
            ctx.quadraticCurveTo(31, 20, 18, 20);
            ctx.stroke();

            // Face
            ctx.fillStyle = "#111";
            ctx.beginPath();
            ctx.arc(25, 17, 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(36, 16, 1.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(21, 22);
            ctx.lineTo(30, 22);
            ctx.stroke();

            // Body/arms
            ctx.beginPath();
            ctx.moveTo(12, 34);
            ctx.lineTo(16, 45);
            ctx.moveTo(30, 33);
            ctx.lineTo(33, 45);
            ctx.stroke();

            // Small spinner/loading rays over head
            const cx = 18;
            const cy = 6;
            const rays = 10;
            for (let i = 0; i < rays; i++) {
              const a = (Math.PI * 2 * i) / rays;
              const x1 = cx + Math.cos(a) * 4;
              const y1 = cy + Math.sin(a) * 4;
              const x2 = cx + Math.cos(a) * 7;
              const y2 = cy + Math.sin(a) * 7;
              const v = Math.floor((255 * i) / rays);
              ctx.strokeStyle = `rgb(${v},${v},${v})`;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
            }
          }
        }
        
        function renderAchievements() {
          const container = document.getElementById("achievements-container");
          container.innerHTML = "";
          
          // Determine which mode we're in and render appropriate achievements
          let currentMode = "run"; // Default to run mode
          if (tutorialMode) {
            currentMode = "tutorial"; // Tutorial mode has no achievements
          } else if (speedRunMode) {
            currentMode = "speedrun"; // Speedrun mode has its own achievements
          }
          
          // Only render achievements if not in tutorial mode
          if (tutorialMode) return;
          
          const visibleAchievements = getAchievementsForMode(currentMode);

          for (const [key, achievement] of visibleAchievements) {
            
            const badge = document.createElement("div");
            badge.className = "achievement-badge" + (achievement.unlocked ? "" : " achievement-badge-locked");
            
            const canvas = document.createElement("canvas");
            drawAchievementIcon(canvas, key);
            canvas.style.width = "100%";
            canvas.style.height = "100%";
            
            badge.appendChild(canvas);
            
            if (achievement.unlocked) {
              const tooltip = document.createElement("div");
              tooltip.className = "achievement-tooltip";
              tooltip.textContent = achievement.description;
              badge.appendChild(tooltip);
              badge.title = achievement.name;
            } else {
              badge.title = achievement.name + " (Locked)";
            }
            
            container.appendChild(badge);
          }
        }
        
        let shieldItem = null,
          customLevelShieldItems = [],
          wells = [],
          powerupBoxItem = null,
          droppedPowerupItems = [],
          slowTimeTimer = 0,
          hasExtraLife = false;
        const playerWellsInRange = new Set();
        const playerWellsAtTeleportCore = new Set();
        let currentTheme = "winter",
          infiniteInvincibility = false;
        const winterCrashIgnitionFrames = 60 * 120;
        const winterCrashBurnFrames = 60 * 30;
        let winterCrashWorldX = null,
          winterCrashAge = 0,
          winterCrashCooldown = 0,
          winterCrashCheckTimer = 180;
        const menuMusic = document.getElementById("menuMusic");
        const { themes, getLavaFx, getWellFx } = window.VR_THEME_DATA;

        function syncMenuMusicVolume() {
          if (menuMusic) {
            menuMusic.volume = musicMuted ? 0 : musicVol * masterVol;
          }
        }

        function playMenuMusic() {
          if (!menuMusic) return;
          syncMenuMusicVolume();
          const playAttempt = menuMusic.play();
          if (playAttempt) {
            playAttempt.catch((error) => {
              if (!["NotAllowedError", "AbortError"].includes(error.name)) {
                console.error("Unable to play Frozen-Wonder menu music.", error);
              }
            });
          }
        }

        function stopMenuMusic() {
          if (menuMusic) menuMusic.pause();
        }

        const themeBackgroundImages = {};
        const themeGoalImages = {};
        const themePlayerImages = {};
        const themePlatformImages = {};
        const themeSpikeImages = {};
        function getThemeBackgroundImage(themeName) {
          const theme = themes[themeName];
          if (!theme || !theme.bgImage) return null;
          if (!themeBackgroundImages[themeName]) {
            const image = new Image();
            image.src = theme.bgImage;
            themeBackgroundImages[themeName] = image;
          }
          return themeBackgroundImages[themeName];
        }
        function getThemeGoalImage(themeName) {
          const theme = themes[themeName];
          if (!theme || !theme.goalImage) return null;
          if (!themeGoalImages[themeName]) {
            const image = new Image();
            image.src = theme.goalImage;
            themeGoalImages[themeName] = image;
          }
          return themeGoalImages[themeName];
        }
        function getThemePlayerImage(themeName) {
          const theme = themes[themeName];
          if (!theme || !theme.playerImage) return null;
          if (!themePlayerImages[themeName]) {
            const image = new Image();
            image.src = theme.playerImage;
            themePlayerImages[themeName] = image;
          }
          return themePlayerImages[themeName];
        }
        function getThemePlatformImage(themeName) {
          const theme = themes[themeName];
          if (!theme || !theme.platformImage) return null;
          if (!themePlatformImages[themeName]) {
            const image = new Image();
            image.src = theme.platformImage;
            themePlatformImages[themeName] = image;
          }
          return themePlatformImages[themeName];
        }
        function getThemeSpikeImage(themeName) {
          const theme = themes[themeName];
          if (!theme || !theme.spikeImage) return null;
          if (!themeSpikeImages[themeName]) {
            const image = new Image();
            image.src = theme.spikeImage;
            themeSpikeImages[themeName] = image;
          }
          return themeSpikeImages[themeName];
        }
        function parseThemeColor(color, fallback) {
          if (typeof color !== "string") return fallback;
          const normalized = color.trim();
          const shortHex = normalized.match(/^#([0-9a-f]{3})$/i);
          if (shortHex) {
            const [r, g, b] = shortHex[1].split("").map((part) => parseInt(part + part, 16));
            return { r, g, b };
          }
          const fullHex = normalized.match(/^#([0-9a-f]{6})$/i);
          if (fullHex) {
            return {
              r: parseInt(fullHex[1].slice(0, 2), 16),
              g: parseInt(fullHex[1].slice(2, 4), 16),
              b: parseInt(fullHex[1].slice(4, 6), 16),
            };
          }
          return fallback;
        }
        function mixThemeColors(colorA, colorB, amount) {
          const clampedAmount = Math.max(0, Math.min(1, amount));
          const a = parseThemeColor(colorA, { r: 255, g: 255, b: 255 });
          const b = parseThemeColor(colorB, a);
          return {
            r: Math.round(a.r + (b.r - a.r) * clampedAmount),
            g: Math.round(a.g + (b.g - a.g) * clampedAmount),
            b: Math.round(a.b + (b.b - a.b) * clampedAmount),
          };
        }
        function rgbaFromRgb(rgb, alpha = 1) {
          return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
        }
        function getThemePlatformPalette(themeName) {
          const theme = themes[themeName] || themes.classic;
          const fallbackTheme = themes.classic;
          const platformBase = parseThemeColor(theme.plat, parseThemeColor(fallbackTheme.plat, { r: 51, g: 51, b: 51 }));
          const backgroundBase = parseThemeColor(theme.bg, parseThemeColor(fallbackTheme.bg, platformBase));
          const brightBase = parseThemeColor("#ffffff", platformBase);
          return {
            bodyTop: mixThemeColors(platformBase, backgroundBase, 0.16),
            bodyBottom: mixThemeColors(platformBase, backgroundBase, 0.48),
            bodyTopTouched: mixThemeColors(platformBase, backgroundBase, 0.28),
            bodyBottomTouched: mixThemeColors(platformBase, backgroundBase, 0.66),
            accent: mixThemeColors(platformBase, brightBase, 0.12),
            stripe: mixThemeColors(platformBase, backgroundBase, 0.34),
            outline: mixThemeColors(platformBase, backgroundBase, 0.74),
          };
        }
        function drawClassicRevampedPlatform(p, camX, touched) {
          const x = p.x - camX;
          const y = p.y;
          const w = p.w;
          const h = p.h;
          const topColor = touched ? { r: 62, g: 62, b: 66 } : { r: 78, g: 78, b: 84 };
          const bodyColor = touched ? { r: 36, g: 36, b: 40 } : { r: 48, g: 48, b: 54 };
          const sideColor = touched ? { r: 20, g: 20, b: 24 } : { r: 28, g: 28, b: 32 };
          const highlightColor = { r: 212, g: 212, b: 218 };
          const depth = Math.max(4, Math.min(10, Math.round(h * 0.42)));
          const lip = Math.max(2, Math.round(depth * 0.42));

          ctx.fillStyle = rgbaFromRgb(bodyColor);
          ctx.fillRect(x, y + lip, w, h - lip);

          ctx.beginPath();
          ctx.moveTo(x + 1, y + 1);
          ctx.lineTo(x + w - 1, y + 1);
          ctx.lineTo(x + w + depth, y + depth * 0.65);
          ctx.lineTo(x + depth, y + depth * 0.65);
          ctx.closePath();
          ctx.fillStyle = rgbaFromRgb(topColor);
          ctx.fill();

          // Give each platform type a unique top-surface texture while keeping the same 3D form.
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x + 1, y + 1);
          ctx.lineTo(x + w - 1, y + 1);
          ctx.lineTo(x + w + depth, y + depth * 0.65);
          ctx.lineTo(x + depth, y + depth * 0.65);
          ctx.closePath();
          ctx.clip();
          if (p.isPhase) {
            ctx.strokeStyle = "rgba(150,220,255,0.28)";
            ctx.lineWidth = 1;
            for (let ty = y + 2; ty < y + depth * 0.65 + 1; ty += 3) {
              ctx.beginPath();
              ctx.moveTo(x + 1, ty);
              ctx.lineTo(x + w + depth - 1, ty);
              ctx.stroke();
            }
          } else if (p.isSinking) {
            ctx.strokeStyle = "rgba(20,20,24,0.5)";
            ctx.lineWidth = 1;
            for (let tx = x + 4; tx < x + w + depth - 2; tx += 12) {
              ctx.beginPath();
              ctx.moveTo(tx, y + 1);
              ctx.lineTo(tx + 8, y + depth * 0.65);
              ctx.stroke();
            }
          } else if (p.moveRange > 0) {
            ctx.strokeStyle = "rgba(230,230,235,0.2)";
            ctx.lineWidth = 1;
            for (let tx = x - 8; tx < x + w + depth + 8; tx += 10) {
              ctx.beginPath();
              ctx.moveTo(tx, y + depth * 0.65);
              ctx.lineTo(tx + 10, y + 1);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = "rgba(255,255,255,0.14)";
            for (let tx = x + 6; tx < x + w + depth - 4; tx += 16) {
              ctx.fillRect(tx, y + 2, 2, 2);
            }
          }
          ctx.restore();

          ctx.beginPath();
          ctx.moveTo(x + w - 1, y + 1);
          ctx.lineTo(x + w + depth, y + depth * 0.65);
          ctx.lineTo(x + w + depth, y + h + depth * 0.65);
          ctx.lineTo(x + w - 1, y + h);
          ctx.closePath();
          ctx.fillStyle = rgbaFromRgb(sideColor);
          ctx.fill();

          // Strong front-face texture differences so platform types are easy to tell apart.
          const frontY = y + lip;
          const frontH = Math.max(2, h - lip);
          ctx.save();
          ctx.beginPath();
          ctx.rect(x + 1, frontY + 1, Math.max(1, w - 2), Math.max(1, frontH - 2));
          ctx.clip();
          if (p.isPhase) {
            ctx.fillStyle = "rgba(110,220,255,0.3)";
            for (let yy = frontY + 2; yy < frontY + frontH; yy += 6) {
              ctx.fillRect(x + 2, yy, w - 4, 2);
            }
            ctx.strokeStyle = "rgba(185,245,255,0.55)";
            ctx.lineWidth = 1;
            for (let yy = frontY + 4; yy < frontY + frontH; yy += 12) {
              ctx.beginPath();
              ctx.moveTo(x + 3, yy);
              ctx.lineTo(x + w - 3, yy);
              ctx.stroke();
            }
          } else if (p.isSinking) {
            ctx.strokeStyle = "rgba(8,8,10,0.8)";
            ctx.lineWidth = 1.2;
            for (let cx = x + 6; cx < x + w - 6; cx += 18) {
              ctx.beginPath();
              ctx.moveTo(cx, frontY + 2);
              ctx.lineTo(cx + 3, frontY + frontH * 0.35);
              ctx.lineTo(cx - 2, frontY + frontH * 0.62);
              ctx.lineTo(cx + 4, frontY + frontH - 2);
              ctx.stroke();
            }
          } else if (p.moveRange > 0) {
            const slide = Math.floor((frameCount * 0.8) % 14);
            ctx.fillStyle = "rgba(220,220,230,0.3)";
            for (let cx = x - 12 + slide; cx < x + w + 12; cx += 14) {
              ctx.beginPath();
              ctx.moveTo(cx, frontY + 2);
              ctx.lineTo(cx + 7, frontY + 2);
              ctx.lineTo(cx + 2, frontY + frontH - 2);
              ctx.lineTo(cx - 5, frontY + frontH - 2);
              ctx.closePath();
              ctx.fill();
            }
          } else {
            ctx.strokeStyle = "rgba(255,255,255,0.22)";
            ctx.lineWidth = 1;
            for (let sx = x + 12; sx < x + w - 6; sx += 16) {
              ctx.beginPath();
              ctx.moveTo(sx, frontY + 2);
              ctx.lineTo(sx, frontY + frontH - 2);
              ctx.stroke();
            }
            ctx.fillStyle = "rgba(235,235,240,0.35)";
            for (let sx = x + 8; sx < x + w - 6; sx += 20) {
              ctx.fillRect(sx, frontY + 4, 2, 2);
              ctx.fillRect(sx, frontY + frontH - 6, 2, 2);
            }
          }
          ctx.restore();

          ctx.fillStyle = rgbaFromRgb(highlightColor, 0.75);
          ctx.fillRect(x + 2, y + 2, w - 4, 2);
          ctx.fillStyle = "rgba(16,16,18,0.68)";
          ctx.fillRect(x + 2, y + h - 3, w - 4, 2);

          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        }
        function drawClassicRevampedBlock(x, y, w, h, camX, touched) {
          const drawX = x - camX;
          const hazardBase = parseThemeColor((themes.classic || {}).hazards, { r: 243, g: 51, b: 51 });
          const topColor = touched
            ? mixThemeColors(hazardBase, { r: 110, g: 22, b: 22 }, 0.5)
            : mixThemeColors(hazardBase, { r: 255, g: 170, b: 170 }, 0.26);
          const bodyColor = touched
            ? mixThemeColors(hazardBase, { r: 60, g: 10, b: 10 }, 0.4)
            : mixThemeColors(hazardBase, { r: 100, g: 20, b: 20 }, 0.18);
          const palette = getThemePlatformPalette("classic");
          const sideColor = mixThemeColors(bodyColor, palette.outline, 0.5);
          const topShadow = mixThemeColors(topColor, palette.stripe, 0.35);
          const depth = Math.max(5, Math.min(12, Math.round(Math.min(w, h) * 0.18)));

          ctx.fillStyle = rgbaFromRgb(sideColor);
          ctx.fillRect(drawX + depth, y + depth, w, h);
          ctx.fillStyle = rgbaFromRgb(bodyColor);
          ctx.fillRect(drawX, y, w, h);

          ctx.beginPath();
          ctx.moveTo(drawX, y);
          ctx.lineTo(drawX + w, y);
          ctx.lineTo(drawX + w + depth, y + depth);
          ctx.lineTo(drawX + depth, y + depth);
          ctx.closePath();
          ctx.fillStyle = rgbaFromRgb(topShadow);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(drawX + w, y);
          ctx.lineTo(drawX + w + depth, y + depth);
          ctx.lineTo(drawX + w + depth, y + h + depth);
          ctx.lineTo(drawX + w, y + h);
          ctx.closePath();
          ctx.fillStyle = rgbaFromRgb(sideColor);
          ctx.fill();

          ctx.strokeStyle = rgbaFromRgb(palette.outline, 0.85);
          ctx.lineWidth = 1.4;
          ctx.strokeRect(drawX + 0.5, y + 0.5, w - 1, h - 1);
          ctx.strokeStyle = rgbaFromRgb(mixThemeColors(palette.accent, { r: 255, g: 255, b: 255 }, 0.14), 0.7);
          ctx.beginPath();
          ctx.moveTo(drawX + 3, y + 3);
          ctx.lineTo(drawX + w - 3, y + 3);
          ctx.stroke();
        }
        function drawClassicRevampedSpike(sx, sy, w, h, shape, camX, isSeeker = false) {
          const drawX = sx - camX;
          const spikeTop = isSeeker ? { r: 255, g: 118, b: 118 } : { r: 255, g: 92, b: 92 };
          const spikeFront = isSeeker ? { r: 188, g: 22, b: 22 } : { r: 221, g: 28, b: 28 };
          const spikeSide = isSeeker ? { r: 112, g: 10, b: 10 } : { r: 136, g: 12, b: 12 };
          const spikeEdge = { r: 255, g: 230, b: 230 };
          const depth = Math.max(3, Math.min(8, Math.round(Math.min(w, h) * 0.22)));

          const drawSingleSpike = (baseX, baseW) => {
            const tipX = baseX + baseW * 0.5;
            ctx.fillStyle = rgbaFromRgb(spikeFront);
            ctx.beginPath();
            ctx.moveTo(baseX, sy);
            ctx.lineTo(tipX, sy - h);
            ctx.lineTo(baseX + baseW, sy);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(tipX, sy - h);
            ctx.lineTo(baseX + baseW, sy);
            ctx.lineTo(baseX + baseW + depth, sy - depth * 0.35);
            ctx.lineTo(tipX + depth * 0.45, sy - h + depth * 0.25);
            ctx.closePath();
            ctx.fillStyle = rgbaFromRgb(spikeSide);
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(baseX, sy);
            ctx.lineTo(tipX, sy - h);
            ctx.lineTo(baseX + baseW * 0.2, sy);
            ctx.closePath();
            ctx.fillStyle = rgbaFromRgb(spikeTop);
            ctx.fill();

            ctx.strokeStyle = rgbaFromRgb(spikeEdge, 0.85);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(baseX, sy);
            ctx.lineTo(tipX, sy - h);
            ctx.lineTo(baseX + baseW, sy);
            ctx.stroke();
          };

          if (shape === "split") {
            const gap = Math.max(2, Math.floor(w * 0.18));
            const toothW = Math.max(4, Math.floor((w - gap) / 2));
            drawSingleSpike(drawX, toothW);
            drawSingleSpike(drawX + toothW + gap, toothW);
          } else if (shape === "needle") {
            drawSingleSpike(drawX + Math.max(0, (w - Math.min(w, 10)) / 2), Math.min(w, 10));
          } else {
            drawSingleSpike(drawX, w);
          }

          if (isSeeker) {
            ctx.save();
            ctx.globalAlpha = 0.22 + 0.12 * Math.sin(frameCount * 0.18 + sx * 0.01);
            ctx.fillStyle = "rgba(255,170,170,0.55)";
            ctx.fillRect(drawX - 1, sy - h, w + 2, h);
            ctx.restore();
          }
        }
        function drawClassicRevampedShieldPowerup(x, y, w, h) {
          const centerX = x + w / 2;
          const shellGradient = ctx.createLinearGradient(x, y, x, y + h);
          shellGradient.addColorStop(0, "#fbfdff");
          shellGradient.addColorStop(0.2, "#d9e0ea");
          shellGradient.addColorStop(0.55, "#ffffff");
          shellGradient.addColorStop(1, "#a0a9b8");

          const faceGradient = ctx.createLinearGradient(x, y, x, y + h);
          faceGradient.addColorStop(0, "#63d7ff");
          faceGradient.addColorStop(0.52, "#2fa2ea");
          faceGradient.addColorStop(1, "#1058b0");

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(centerX, y + 1);
          ctx.lineTo(x + w - 2, y + 4);
          ctx.lineTo(x + w - 3, y + h * 0.56);
          ctx.quadraticCurveTo(x + w - 3, y + h * 0.9, centerX, y + h - 1);
          ctx.quadraticCurveTo(x + 3, y + h * 0.9, x + 2, y + h * 0.56);
          ctx.lineTo(x + 2, y + 4);
          ctx.closePath();
          ctx.fillStyle = shellGradient;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(centerX, y + 2.5);
          ctx.lineTo(x + w - 4, y + 5);
          ctx.lineTo(x + w - 4, y + h * 0.55);
          ctx.quadraticCurveTo(x + w - 4, y + h * 0.84, centerX, y + h - 2.5);
          ctx.quadraticCurveTo(x + 4, y + h * 0.84, x + 4, y + h * 0.55);
          ctx.lineTo(x + 4, y + 5);
          ctx.closePath();
          ctx.fillStyle = faceGradient;
          ctx.fill();

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(centerX - 5.4, y + 5.3);
          ctx.quadraticCurveTo(x + 5.2, y + 7, x + 4.8, y + h * 0.58);
          ctx.quadraticCurveTo(x + 5.2, y + h * 0.75, centerX - 1.2, y + h - 2.5);
          ctx.lineTo(centerX - 5.2, y + h - 2.5);
          ctx.quadraticCurveTo(x + 2.9, y + h * 0.75, x + 3.3, y + h * 0.52);
          ctx.quadraticCurveTo(x + 2.8, y + 6.1, centerX - 5.4, y + 5.3);
          ctx.closePath();
          ctx.fillStyle = "rgba(255,255,255,0.18)";
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(x + 4.4, y + 5.8);
          ctx.lineTo(centerX - 1.6, y + 3.4);
          ctx.strokeStyle = "rgba(255,255,255,0.42)";
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(centerX, y + 1);
          ctx.lineTo(x + w - 2, y + 4);
          ctx.lineTo(x + w - 3, y + h * 0.56);
          ctx.quadraticCurveTo(x + w - 3, y + h * 0.9, centerX, y + h - 1);
          ctx.quadraticCurveTo(x + 3, y + h * 0.9, x + 2, y + h * 0.56);
          ctx.lineTo(x + 2, y + 4);
          ctx.closePath();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "rgba(255,255,255,0.94)";
          ctx.stroke();
          ctx.lineWidth = 1;
          ctx.strokeStyle = "rgba(60,78,96,0.92)";
          ctx.stroke();

          ctx.fillStyle = "rgba(255,255,255,0.55)";
          ctx.beginPath();
          ctx.arc(x + 6.2, y + 6.1, 1.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.restore();
        }
        function drawPowerupPickupIcon(type, x, y, w, h) {
          if (type === "shield") {
            if (currentTheme === "classicrevamped") {
              drawClassicRevampedShieldPowerup(x, y, w, h);
            } else {
              ctx.strokeStyle = "#0cf";
              ctx.lineWidth = 3;
              ctx.strokeRect(x, y, w, h);
              ctx.fillStyle = "rgba(0,200,255,0.5)";
              ctx.fillRect(x + w * 0.25, y + h * 0.25, w * 0.5, h * 0.5);
            }
            return;
          }

          if (type === "slowTime") {
            const radius = Math.min(w, h) * 0.46;
            const centerX = x + w / 2;
            const centerY = y + h / 2;
            ctx.fillStyle = "#51439c";
            ctx.strokeStyle = "#e2dcff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = "#ffc96b";
            ctx.lineWidth = 2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - radius * 0.55);
            ctx.lineTo(centerX, centerY);
            ctx.lineTo(centerX + radius * 0.45, centerY + radius * 0.25);
            ctx.stroke();
            return;
          }

          if (type === "extraLife") {
            const centerX = x + w / 2;
            ctx.beginPath();
            ctx.moveTo(centerX, y + h * 0.92);
            ctx.bezierCurveTo(centerX - w * 0.15, y + h * 0.72, x, y + h * 0.48, x + w * 0.1, y + h * 0.25);
            ctx.bezierCurveTo(x + w * 0.25, y - h * 0.02, centerX - w * 0.04, y + h * 0.02, centerX, y + h * 0.22);
            ctx.bezierCurveTo(centerX + w * 0.04, y + h * 0.02, x + w * 0.75, y - h * 0.02, x + w * 0.9, y + h * 0.25);
            ctx.bezierCurveTo(x + w, y + h * 0.48, centerX + w * 0.15, y + h * 0.72, centerX, y + h * 0.92);
            ctx.fillStyle = "#ed4b62";
            ctx.fill();
            ctx.strokeStyle = "#ffe0e4";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
        function drawClassicRevampedLavaWall(x, y, w, h) {
          const depth = Math.max(8, Math.min(22, Math.round(w * 0.35)));
          const topRim = Math.max(4, Math.round(h * 0.06));
          const sideX = x + w - depth;

          const shadow = ctx.createLinearGradient(x, y, x, y + h);
          shadow.addColorStop(0, "rgba(0,0,0,0.28)");
          shadow.addColorStop(1, "rgba(0,0,0,0.52)");
          ctx.fillStyle = shadow;
          ctx.fillRect(x + depth * 0.15, y + 2, w, h);

          const front = ctx.createLinearGradient(x, y, x, y + h);
          front.addColorStop(0, "#ffcb4f");
          front.addColorStop(0.12, "#ff7d1b");
          front.addColorStop(0.45, "#ff431f");
          front.addColorStop(1, "#9f0f0f");
          ctx.fillStyle = front;
          ctx.fillRect(x, y, w - depth, h);

          const side = ctx.createLinearGradient(sideX, y, x + w, y);
          side.addColorStop(0, "#8b120f");
          side.addColorStop(1, "#4e0507");
          ctx.fillStyle = side;
          ctx.beginPath();
          ctx.moveTo(x + w - depth, y + topRim);
          ctx.lineTo(x + w, y);
          ctx.lineTo(x + w, y + h);
          ctx.lineTo(x + w - depth, y + h - topRim);
          ctx.closePath();
          ctx.fill();

          const top = ctx.createLinearGradient(x, y, x, y + topRim + 6);
          top.addColorStop(0, "rgba(255,255,255,0.5)");
          top.addColorStop(1, "rgba(255,150,80,0.18)");
          ctx.fillStyle = top;
          ctx.beginPath();
          ctx.moveTo(x + 1, y + 1);
          ctx.lineTo(x + w - depth + 1, y + 1);
          ctx.lineTo(x + w - depth - 1, y + topRim + 1);
          ctx.lineTo(x + 2, y + topRim + 1);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = "rgba(255,245,200,0.9)";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(x + 0.5, y + 0.5, w - depth - 1, h - 1);
          ctx.strokeStyle = "rgba(95,10,14,0.95)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + w - depth + 0.5, y + topRim);
          ctx.lineTo(x + w + 0.5, y + 0.5);
          ctx.lineTo(x + w + 0.5, y + h + 0.5);
          ctx.lineTo(x + w - depth + 0.5, y + h - topRim);
          ctx.stroke();

          ctx.save();
          ctx.globalAlpha = 0.75;
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          for (let i = 0; i < 4; i++) {
            const stripeY = y + 4 + i * Math.max(8, Math.floor(h / 5));
            ctx.fillRect(x + 3, stripeY, w - depth - 6, 2);
          }
          ctx.restore();
        }
        function getClassicRevampedPlayerFrame() {
          if (!player.grounded) {
            return player.vy < -1 ? 6 : 7;
          }
          if (player.dashTimer > 0) return 4;
          if (Math.abs(player.vx) > 0.35) {
            return Math.floor(frameCount / 6) % 2 === 0 ? 1 : 2;
          }
          const idleCycle = frameCount % 300;
          if (idleCycle < 20) return 3;
          if (idleCycle >= 150 && idleCycle < 180) return 4;
          return 0;
        }
        function drawClassicRevampedPlayer(x, y) {
          if (player.vx > 0.2) {
            classicRevampedFacing = 1;
          } else if (player.vx < -0.2) {
            classicRevampedFacing = -1;
          }
          const isIdle = player.grounded && player.dashTimer <= 0 && Math.abs(player.vx) <= 0.35;
          const idleBob = isIdle ? Math.sin(frameCount * 0.08) * 1.2 : 0;
          const sheet = getThemePlayerImage("classicrevamped");
          const theme = themes.classicrevamped || {};
          const frameWidth = theme.playerFrameWidth || 96;
          const frameHeight = theme.playerFrameHeight || 96;
          const totalFrames = Math.max(1, theme.playerFrameCount || 1);
          if (sheet && sheet.complete && sheet.naturalWidth > 0) {
            const frameIndex = Math.min(totalFrames - 1, Math.max(0, getClassicRevampedPlayerFrame()));
            const srcX = frameIndex * frameWidth;
            const drawW = player.w + 22;
            const drawH = player.h + 22;
            const centerX = x + player.w / 2;
            const centerY = y + player.h / 2 + idleBob;
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.scale(classicRevampedFacing, 1);
            ctx.drawImage(sheet, srcX, 0, frameWidth, frameHeight, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();
            return;
          }

          const palette = getThemePlatformPalette("classicrevamped");
          ctx.save();
          ctx.translate(0, idleBob);
          ctx.fillStyle = rgbaFromRgb(palette.bodyBottom);
          ctx.fillRect(x, y, player.w, player.h);
          ctx.fillStyle = rgbaFromRgb(palette.bodyTop);
          ctx.fillRect(x + 2, y + 2, player.w - 4, player.h - 4);
          ctx.strokeStyle = rgbaFromRgb(palette.outline, 0.85);
          ctx.strokeRect(x + 0.5, y + 0.5, player.w - 1, player.h - 1);
          ctx.restore();
        }
        function drawSolPlatform(x, y, w, h, fallbackColor) {
          const solPlatformImage = getThemePlatformImage("catmodel");
          if (solPlatformImage && solPlatformImage.complete && solPlatformImage.naturalWidth > 0) {
            const srcY = Math.floor(solPlatformImage.naturalHeight * 0.78);
            const srcH = Math.max(1, solPlatformImage.naturalHeight - srcY);
            ctx.drawImage(
              solPlatformImage,
              0,
              srcY,
              solPlatformImage.naturalWidth,
              srcH,
              x,
              y,
              w,
              h,
            );
          } else {
            ctx.fillStyle = fallbackColor;
            ctx.fillRect(x, y, w, h);
          }
        }
        function drawWinterPlatformLights(p, camX) {
          const x = p.x - camX;
          const startX = x + 5;
          const endX = x + p.w - 5;
          const span = endX - startX;
          const count = Math.max(2, Math.floor(p.w / 20));
          const colors = ["#ff5268", "#ffd45b", "#5df0a2", "#68bdff"];
          const wireY = p.y + 2;

          ctx.save();
          ctx.strokeStyle = "rgba(235,246,250,0.9)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(startX, wireY);
          ctx.quadraticCurveTo(x + p.w / 2, wireY + 5, endX, wireY);
          ctx.stroke();

          for (let i = 0; i < count; i++) {
            const progress = i / (count - 1);
            const bulbX = startX + span * progress;
            const bulbY = wireY + 5 * (1 - (2 * progress - 1) ** 2) + 2.5;
            const colorIndex =
              ((i + Math.floor(p.x / 20)) % colors.length + colors.length) % colors.length;
            const color = colors[colorIndex];
            const pulse = 0.82 + Math.sin(frameCount * 0.09 + i * 1.7 + p.x * 0.02) * 0.18;

            ctx.globalAlpha = pulse * 0.28;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(bulbX, bulbY, 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = pulse;
            ctx.beginPath();
            ctx.arc(bulbX, bulbY, 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff8dc";
            ctx.globalAlpha = pulse * 0.9;
            ctx.beginPath();
            ctx.arc(bulbX - 0.7, bulbY - 0.7, 0.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        function drawNeonRailyardPlatform(p, camX, touched) {
          const x = p.x - camX;
          const pulse = 0.5 + 0.5 * Math.sin(frameCount * 0.18 + p.x * 0.01);
          const palette = getThemePlatformPalette("neonrailyard");
          const body = ctx.createLinearGradient(x, p.y, x, p.y + p.h);
          body.addColorStop(0, touched ? rgbaFromRgb(palette.bodyTopTouched) : rgbaFromRgb(palette.bodyTop));
          body.addColorStop(1, touched ? rgbaFromRgb(palette.bodyBottomTouched) : rgbaFromRgb(palette.bodyBottom));
          ctx.fillStyle = body;
          ctx.fillRect(x, p.y, p.w, p.h);

          ctx.fillStyle = rgbaFromRgb(palette.accent, 0.42 + pulse * 0.35);
          ctx.fillRect(x + 1, p.y + 1, p.w - 2, Math.max(2, p.h * 0.2));

          ctx.strokeStyle = rgbaFromRgb(palette.stripe, 0.7);
          ctx.lineWidth = 1;
          for (let sx = 6; sx < p.w; sx += 16) {
            ctx.beginPath();
            ctx.moveTo(x + sx, p.y + 3);
            ctx.lineTo(x + sx - 4, p.y + p.h - 2);
            ctx.stroke();
          }

          ctx.strokeStyle = rgbaFromRgb(palette.accent, 0.48 + pulse * 0.32);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
        }
        function drawCrystalCavernPlatform(p, camX, touched) {
          const x = p.x - camX;
          const palette = getThemePlatformPalette("crystalcavern");
          const base = ctx.createLinearGradient(x, p.y, x, p.y + p.h);
          base.addColorStop(0, touched ? rgbaFromRgb(palette.bodyTopTouched) : rgbaFromRgb(palette.bodyTop));
          base.addColorStop(1, touched ? rgbaFromRgb(palette.bodyBottomTouched) : rgbaFromRgb(palette.bodyBottom));
          ctx.fillStyle = base;
          ctx.fillRect(x, p.y, p.w, p.h);

          for (let i = 0; i < 5; i++) {
            const shardSeed = Math.sin(p.x * 0.013 + i * 1.7) * 0.5 + 0.5;
            const shardX = x + 8 + i * ((p.w - 16) / 5);
            const shardW = 8 + shardSeed * 6;
            const shardH = 4 + (i % 3) * 2;
            ctx.fillStyle = i % 2 === 0 ? rgbaFromRgb(palette.accent, 0.25) : rgbaFromRgb(palette.accent, 0.18);
            ctx.beginPath();
            ctx.moveTo(shardX, p.y + p.h - 2);
            ctx.lineTo(shardX + shardW * 0.5, p.y + p.h - 2 - shardH);
            ctx.lineTo(shardX + shardW, p.y + p.h - 2);
            ctx.closePath();
            ctx.fill();
          }

          const shimmer = 0.35 + 0.25 * Math.sin(frameCount * 0.1 + p.x * 0.02);
          ctx.strokeStyle = rgbaFromRgb(palette.accent, shimmer);
          ctx.lineWidth = 1.4;
          ctx.strokeRect(x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
        }
        function drawClockworkSkyforgePlatform(p, camX, touched) {
          const x = p.x - camX;
          const palette = getThemePlatformPalette("clockworkskyforge");
          const metal = ctx.createLinearGradient(x, p.y, x, p.y + p.h);
          metal.addColorStop(0, touched ? rgbaFromRgb(palette.bodyTopTouched) : rgbaFromRgb(palette.bodyTop));
          metal.addColorStop(1, touched ? rgbaFromRgb(palette.bodyBottomTouched) : rgbaFromRgb(palette.bodyBottom));
          ctx.fillStyle = metal;
          ctx.fillRect(x, p.y, p.w, p.h);

          ctx.strokeStyle = rgbaFromRgb(palette.accent, 0.28);
          ctx.lineWidth = 1;
          for (let bx = 8; bx < p.w; bx += 20) {
            ctx.beginPath();
            ctx.moveTo(x + bx, p.y + 2);
            ctx.lineTo(x + bx, p.y + p.h - 2);
            ctx.stroke();
          }

          ctx.fillStyle = rgbaFromRgb(palette.accent, 0.68);
          for (let rx = 10; rx < p.w; rx += 24) {
            ctx.beginPath();
            ctx.arc(x + rx, p.y + 4, 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + rx, p.y + p.h - 4, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.strokeStyle = rgbaFromRgb(palette.outline, 0.75);
          ctx.lineWidth = 1.4;
          ctx.strokeRect(x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
        }
        // Theme particles/background add-ons (cosmetic)
        const cyberBldgs = Array.from({ length: 12 }, () => ({
          x: Math.random() * 1200,
          w: 80 + Math.random() * 60,
          h: 180 + Math.random() * 180,
          s: 0.15 + Math.random() * 0.1,
          neon: ["#f0f", "#0ff", "#f06"][Math.floor(Math.random() * 3)],
        }));
        const hoverCars = Array.from({ length: 6 }, () => ({
          x: Math.random() * 800,
          y: 150 + Math.random() * 150,
          s: 2 + Math.random() * 3,
          w: 15,
          c: ["#f0f", "#0ff"][Math.floor(Math.random() * 2)],
        }));
        const fallingStars = Array.from({ length: 3 }, () => ({
          x: Math.random() * 800,
          y: Math.random() * -400,
          s: 10 + Math.random() * 5,
          w: 3,
          l: 80 + Math.random() * 100,
        }));
        const fallingToys = Array.from({ length: 14 }, () => ({
          x: Math.random() * 860 - 30,
          y: Math.random() * -500,
          size: 10 + Math.random() * 18,
          vy: 0.45 + Math.random() * 1.2,
          drift: (Math.random() - 0.5) * 0.6,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.035,
          shape: ["block", "duck", "ball", "spinner"][
            Math.floor(Math.random() * 4)
          ],
          color: ["#f44336", "#2196f3", "#4caf50", "#ff9800", "#9c27b0"][
            Math.floor(Math.random() * 5)
          ],
        }));
        const moonTreeTops = Array.from({ length: 52 }, () => ({
          x: Math.random() * 2600,
          // Keep tree bases below the visible canvas so only the tops peek in.
          baseY: 432 + Math.random() * 88,
          w: 20 + Math.random() * 38,
          h: 110 + Math.random() * 170,
          parallax: 0.08 + Math.random() * 0.22,
          sway: Math.random() * Math.PI * 2,
          swayAmp: 0.25 + Math.random() * 0.8,
          tone: ["rgba(4,8,16,0.96)", "rgba(7,12,24,0.95)", "rgba(10,15,30,0.92)"][
            Math.floor(Math.random() * 3)
          ],
        }));
        const sunnyClouds = [
          { x: 50, y: 50, w: 100, h: 40 },
          { x: 300, y: 80, w: 120, h: 45 },
          { x: 600, y: 40, w: 90, h: 35 },
          { x: 850, y: 100, w: 110, h: 40 },
          { x: 1100, y: 60, w: 100, h: 38 },
        ];
        const magmaDots = Array.from({ length: 30 }, () => ({
          x: Math.random() * 800,
          y: Math.random() * 400,
          s: 1 + Math.random() * 2,
        }));
        const volcanoes = Array.from({ length: 4 }, (_, i) => ({
          x: i * 400,
          type: i % 2,
        }));
        const stars = Array.from({ length: 50 }, () => ({
          x: Math.random() * 800,
          y: Math.random() * 400,
          s: Math.random() * 2,
        }));
        // World state arrays and input map
        let platforms = [],
          hazards = [],
          lavaParticles = [],
          keys = {},
          jumpDust = [];
        const PLATFORM_W = 120,
          SPIKE_W = 15,
          SPIKE_H = 12,
          GRAVITY_WELL_TELEPORT_CHANCE = 0.02,
          GRAVITY_WELL_TELEPORT_CORE_RADIUS = 18,
          GRAVITY_WELL_TELEPORT_PRELUDE_MOVE_MS = 850,
          GRAVITY_WELL_TELEPORT_PRELUDE_GROW_MS = 650,
          GRAVITY_WELL_TELEPORT_MIN_LEVELS = 5,
          GRAVITY_WELL_TELEPORT_MAX_LEVELS = 10,
          GRAVITY_WELL_TELEPORT_LAYER_DURATION_MS = 850,
          GRAVITY_WELL_TELEPORT_HOLD_MS = 2400,
          GRAVITY_WELL_TELEPORT_REVEAL_LAYER_DURATION_MS = 600,
          GRAVITY_WELL_TELEPORT_LAYERS = [
            "background",
            "platforms",
            "obstacles",
            "player",
          ],
          SPEED_ZONE_START_LEVEL = 40,
          SPEED_ZONE_CHANCE = 0.33,
          FAKE_HAZARD_START_LEVEL = 70,
          FAKE_HAZARD_CHANCE = 0.12,
          GHOST_POWERUP_CHANCE = 0.3,
          SLOW_TIME_DURATION_FRAMES = 5 * 60;
        const tutorialStages = [
          {
            title: "Move and jump",
            instructions: "Use A/D or arrows to move and W, Up, or Space to jump. Press L or use the bottom-left switch for fullscreen.",
            requiredActions: ["move", "jump"],
            layout: "move-jump",
            goalY: 220,
          },
          {
            title: "Run",
            instructions: "Hold Shift while moving to run, then reach the exit.",
            requiredActions: ["run"],
            layout: "run",
          },
          {
            title: "Double jump",
            instructions: "Jump, then press jump again while you are still in the air.",
            requiredActions: ["doubleJump"],
            layout: "double-jump",
            goalY: 210,
          },
          {
            title: "Dash",
            instructions: "Press Q to dash, then reach the exit.",
            requiredActions: ["dash"],
            layout: "dash",
          },
          {
            title: "Moving platforms",
            instructions: "Jump onto the moving platform and ride it to the other side.",
            requiredActions: ["movingPlatform"],
            layout: "moving-platform",
            goalY: 260,
          },
          {
            title: "Phase platforms",
            instructions: "Wait for the blue platform to appear, land on it, then reach the exit.",
            requiredActions: ["phasePlatform"],
            layout: "phase-platform",
            goalY: 265,
          },
          {
            title: "Speed zones",
            instructions: "Cross both zones: teal boosts your speed and amber slows you down.",
            requiredActions: ["boostZone", "slowZone"],
            layout: "speed-zones",
          },
          {
            title: "Clear the spikes",
            instructions: "Jump over the spikes and get safely to the other side.",
            requiredActions: ["jump", "spikeClear"],
            layout: "spikes",
          },
          {
            title: "Seekers",
            instructions: "Avoid the moving seeker and reach the far side of its platform.",
            requiredActions: ["seekerClear"],
            layout: "seeker",
          },
          {
            title: "Sinking platforms",
            instructions: "Land on the sinking platform, then keep moving before it drops.",
            requiredActions: ["sinkingPlatform", "sinkingEscape"],
            layout: "sinking",
            goalY: 260,
          },
          {
            title: "Ghost rewards",
            instructions: "Ghost obstacles are harmless and have a 30% chance to award a random power-up. This lesson guarantees a Shield, then Slow Time. The second reward is stored while your Shield is active; press F to drop it, then pick it back up.",
            requiredActions: [
              "fakeHazard",
              "ghostShield",
              "boxPowerup",
              "releasePowerup",
              "recoverPowerup",
            ],
            layout: "fake-hazard",
          },
          {
            title: "Shield power-up",
            instructions: "Collect the shield power-up; it protects you from one hit.",
            requiredActions: ["shield"],
            layout: "shield",
          },
          {
            title: "Slow Time",
            instructions: "Collect the guaranteed Slow Time reward. For 5 seconds, moving platforms and hazards move at half speed; your movement stays normal.",
            requiredActions: ["slowTime"],
            layout: "slow-time",
          },
          {
            title: "Extra Life",
            instructions: "Collect the practice Extra Life, then touch the spikes to try its one-time revive at this stage's start. In regular play, Extra Life is only available in Run Mode.",
            requiredActions: ["extraLife", "extraLifeUsed"],
            layout: "extra-life",
          },
          {
            title: "Gravity wells",
            instructions: "Enter the purple well's pull, avoid its deadly core, then use movement and jumps to escape.",
            requiredActions: ["gravityWell", "wellEscape"],
            layout: "gravity-well",
          },
          {
            title: "Gravity well teleports",
            instructions: "In Run Mode and Speed Running, entering a gravity well has a 2% chance to send you 5-10 levels forward. Enter this tutorial well to see a guaranteed example.",
            requiredActions: ["wellTeleport"],
            layout: "gravity-well-teleport",
          },
          {
            title: "Lava walls",
            instructions: "Lava rises and falls in cycles. Time a jump through the opening and get across.",
            requiredActions: ["jump", "lavaClear"],
            layout: "lava",
          },
          {
            title: "Checkpoints and restarts",
            instructions: "Press R to restart this practice lesson. Then press Shift+R to preview the full-restart warning. The confirm button is disabled here, so no progress will be reset; choose No, Go Back or press Escape.",
            requiredActions: ["checkpointRestart", "fullRestartPreview"],
            layout: "restarts",
          },
          {
            title: "Hazard unlocks",
            instructions: "Run Mode unlocks: L10 spikes, L15 lava, L20 moving platforms, L30 phase, L40 speed zones and seekers, L50 sinking, L55 wells, L70 ghosts and power-ups.",
            requiredActions: [],
            layout: "info",
          },
          {
            title: "Achievements",
            instructions: "Run Mode achievements are tracked here. Press P, open Achievements, then Back and Resume.",
            requiredActions: ["achievements"],
            layout: "achievements",
          },
        ];
        const tutorialActionLabels = {
          move: "move",
          jump: "jump",
          run: "run while holding Shift",
          doubleJump: "double jump",
          dash: "dash with Q",
          movingPlatform: "ride the moving platform",
          phasePlatform: "land on the phase platform",
          boostZone: "cross the teal boost zone",
          slowZone: "cross the amber slow zone",
          spikeClear: "get past the spikes",
          seekerClear: "get past the seeker",
          sinkingPlatform: "land on the sinking platform",
          sinkingEscape: "move off the sinking platform",
          fakeHazard: "walk through the fake hazard",
          ghostShield: "activate the first ghost's Shield",
          boxPowerup: "store a reward in the box",
          releasePowerup: "drop the stored reward with F",
          recoverPowerup: "pick up the dropped reward",
          slowTime: "collect the Slow Time power-up",
          shield: "collect the shield",
          extraLife: "collect the practice Extra Life",
          extraLifeUsed: "touch the spikes to use the Extra Life",
          checkpointRestart: "press R to restart this practice lesson",
          fullRestartPreview: "press Shift+R to preview the full-restart warning",
          gravityWell: "enter the gravity well",
          wellEscape: "move out of the gravity well",
          wellTeleport: "trigger the gravity well teleport",
          lavaClear: "get past the lava wall",
          achievements: "open the Achievements page",
        };
        let tutorialStageIndex = 0;
        let tutorialWellTeleportComplete = false;
        let gravityWellTeleportAnimation = null;
        let tutorialActions = new Set();
        let tutorialHintText = "";

        function setLevelDisplay() {
          document.getElementById("lvl").textContent = tutorialMode
            ? "TUTORIAL"
            : customLevelActive
              ? "CUSTOM"
              : currentLevel;
        }

        function createDefaultCustomLevel() {
          return {
            name: "Untitled Level",
            theme: "winter",
            width: 2600,
            spawn: { x: 60, y: 300 },
            goal: { x: 2380, y: 260, w: 40, h: 40 },
            platforms: [
              { x: 0, y: 350, w: 480, h: 50, kind: "normal" },
              { x: 620, y: 300, w: 180, h: 18, kind: "moving", moveRange: 70, moveSpeed: 1.7 },
              { x: 980, y: 255, w: 160, h: 18, kind: "phase", isPhase: true },
              { x: 1360, y: 245, w: 220, h: 18, kind: "speedBoost", hasSpeedZone: true, speedZoneType: "boost", speedZoneX: 40, speedZoneW: 110, speedZoneDuration: 600, speedZoneMul: 1.6 },
              { x: 1760, y: 300, w: 220, h: 18, kind: "sinking", isSinking: true },
              { x: 2200, y: 330, w: 260, h: 20, kind: "fakeSpike", hasFakeHazard: true, fakeType: "ghostSpike", fakeX: 90, fakeW: 26, fakeH: 16 },
            ],
            obstacles: [
              { type: "spike", x: 880, y: 300, w: 26, h: 14, shape: "wide" },
              { type: "block", x: 1580, y: 220, w: 40, h: 85 },
              { type: "seeker", x: 1180, y: 250, w: 20, h: 14, range: 45, speed: 2.2, shape: "split" },
              { type: "lavaWall", x: 2000, w: 30, h: 120, speed: 2, holdMax: 50 },
              { type: "well", x: 2110, y: 230, r: 75, core: 10 },
            ],
            powerups: [],
          };
        }

        function cloneCustomLevelData(levelData) {
          return JSON.parse(JSON.stringify(levelData));
        }

        function clamp(v, min, max) {
          return Math.max(min, Math.min(max, v));
        }

        function encodeBytesToBase64(bytes) {
          let binary = "";
          for (const byte of bytes) {
            binary += String.fromCharCode(byte);
          }
          return btoa(binary);
        }

        function decodeBase64ToBytes(base64) {
          const binary = atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          return bytes;
        }

        function normalizeCustomLevel(levelData) {
          const fallback = createDefaultCustomLevel();
          const src = levelData && typeof levelData === "object" ? levelData : fallback;
          const name = typeof src.name === "string" && src.name.trim() ? src.name.trim().slice(0, 32) : fallback.name;
          const levelTheme = typeof src.theme === "string" && themes[src.theme] ? src.theme : fallback.theme;
          const width = clamp(Number(src.width) || fallback.width, 800, 30000);
          const spawn = src.spawn || fallback.spawn;
          const goalData = src.goal || fallback.goal;

          const normalized = {
            name,
            theme: levelTheme,
            width,
            spawn: {
              x: clamp(Number(spawn.x) || fallback.spawn.x, 0, width - 30),
              y: clamp(Number(spawn.y) || fallback.spawn.y, 0, 380),
            },
            goal: {
              x: clamp(Number(goalData.x) || fallback.goal.x, 0, width - 20),
              y: clamp(Number(goalData.y) || fallback.goal.y, 0, 360),
              w: clamp(Number(goalData.w) || fallback.goal.w, 20, 140),
              h: clamp(Number(goalData.h) || fallback.goal.h, 20, 140),
            },
            platforms: [],
            obstacles: [],
            powerups: [],
          };

          const platforms = Array.isArray(src.platforms) ? src.platforms : fallback.platforms;
          for (const p of platforms) {
            if (!p || typeof p !== "object") continue;
            const kind = String(p.kind || "normal");
            const w = clamp(Number(p.w) || 100, 20, 1000);
            const h = clamp(Number(p.h) || 18, 8, 120);
            const speedZoneW = clamp(Number(p.speedZoneW) || Math.min(90, w), 10, w);
            normalized.platforms.push({
              x: clamp(Number(p.x) || 0, 0, width - 10),
              y: clamp(Number(p.y) || 0, 0, 390),
              w,
              h,
              kind,
              isPhase: kind === "phase" || !!p.isPhase,
              isSinking: kind === "sinking" || !!p.isSinking,
              moveRange: kind === "moving" ? clamp(Number(p.moveRange) || 70, 10, 240) : clamp(Number(p.moveRange) || 0, 0, 240),
              moveSpeed: clamp(Number(p.moveSpeed) || 1.7, 0.2, 8),
              hasSpeedZone: kind === "speedBoost" || kind === "speedSlow" || !!p.hasSpeedZone,
              speedZoneType:
                kind === "speedBoost"
                  ? "boost"
                  : kind === "speedSlow"
                    ? "slow"
                    : (p.speedZoneType === "slow" ? "slow" : "boost"),
              speedZoneX: clamp(Number(p.speedZoneX) || 20, 0, Math.max(0, w - speedZoneW)),
              speedZoneW,
              speedZoneDuration: clamp(Number(p.speedZoneDuration) || 600, 120, 2400),
              speedZoneMul:
                kind === "speedSlow"
                  ? clamp(Number(p.speedZoneMul) || 0.58, 0.25, 0.95)
                  : kind === "speedBoost"
                    ? clamp(Number(p.speedZoneMul) || 1.6, 1.05, 3)
                    : clamp(Number(p.speedZoneMul) || 1.5, 0.25, 3),
              hasFakeHazard: kind === "fakeSpike" || kind === "fakeBlock" || !!p.hasFakeHazard,
              fakeType:
                kind === "fakeSpike"
                  ? "ghostSpike"
                  : kind === "fakeBlock"
                    ? "ghostBlock"
                    : (p.fakeType === "ghostBlock" ? "ghostBlock" : "ghostSpike"),
              fakeW: clamp(Number(p.fakeW) || (kind === "fakeBlock" ? 28 : 24), 10, Math.max(10, w)),
              fakeH: clamp(Number(p.fakeH) || (kind === "fakeBlock" ? 18 : 14), 8, 80),
              fakeX: clamp(Number(p.fakeX) || 0, 0, Math.max(0, w - clamp(Number(p.fakeW) || 24, 10, w))),
            });
          }

          const obstacleList = [];
          if (Array.isArray(src.obstacles)) obstacleList.push(...src.obstacles);
          if (Array.isArray(src.spikes)) {
            for (const s of src.spikes) obstacleList.push(Object.assign({ type: "spike" }, s));
          }
          if (Array.isArray(src.blocks)) {
            for (const b of src.blocks) obstacleList.push(Object.assign({ type: "block" }, b));
          }

          for (const o of obstacleList) {
            if (!o || typeof o !== "object") continue;
            const type = String(o.type || "").trim();
            if (type === "spike") {
              normalized.obstacles.push({
                type: "spike",
                x: clamp(Number(o.x) || 0, 0, width - 8),
                y: clamp(Number(o.y) || 0, 0, 390),
                w: clamp(Number(o.w) || 18, 8, 80),
                h: clamp(Number(o.h) || 12, 6, 80),
                shape: ["triangle", "wide", "split", "needle"].includes(o.shape)
                  ? o.shape
                  : "triangle",
              });
            } else if (type === "block") {
              normalized.obstacles.push({
                type: "block",
                x: clamp(Number(o.x) || 0, 0, width - 8),
                y: clamp(Number(o.y) || 0, 0, 390),
                w: clamp(Number(o.w) || 30, 10, 220),
                h: clamp(Number(o.h) || 60, 10, 260),
              });
            } else if (type === "seeker") {
              normalized.obstacles.push({
                type: "seeker",
                x: clamp(Number(o.x) || 0, 0, width - 8),
                y: clamp(Number(o.y) || 0, 0, 390),
                w: clamp(Number(o.w) || 18, 8, 80),
                h: clamp(Number(o.h) || 12, 6, 80),
                range: clamp(Number(o.range) || 40, 10, 220),
                speed: clamp(Number(o.speed) || 2.2, 0.5, 8),
                shape: ["triangle", "wide", "split", "needle"].includes(o.shape)
                  ? o.shape
                  : "triangle",
              });
            } else if (type === "lavaStatic") {
              normalized.obstacles.push({
                type: "lavaStatic",
                x: clamp(Number(o.x) || 0, 0, width - 12),
                y: clamp(Number(o.y) || 0, 0, 390),
                w: clamp(Number(o.w) || 60, 10, 320),
                h: clamp(Number(o.h) || 50, 10, 220),
              });
            } else if (type === "lavaWall") {
              normalized.obstacles.push({
                type: "lavaWall",
                x: clamp(Number(o.x) || 0, 0, width - 10),
                w: clamp(Number(o.w) || 30, 10, 100),
                h: clamp(Number(o.h) || 120, 25, 340),
                speed: clamp(Number(o.speed) || 2, 0.2, 8),
                holdMax: clamp(Number(o.holdMax) || 50, 5, 220),
              });
            } else if (type === "well") {
              normalized.obstacles.push({
                type: "well",
                x: clamp(Number(o.x) || 0, 0, width),
                y: clamp(Number(o.y) || 0, 0, 390),
                r: clamp(Number(o.r) || 85, 25, 220),
                core: clamp(Number(o.core) || 10, 0, 40),
              });
            }
          }

          const powerupList = Array.isArray(src.powerups) ? src.powerups : [];
          for (const p of powerupList) {
            if (!p || typeof p !== "object") continue;
            const type = String(p.type || "").trim();
            if (type === "shield") {
              const w = clamp(Number(p.w) || 20, 10, 60);
              const h = clamp(Number(p.h) || 20, 10, 60);
              normalized.powerups.push({
                type: "shield",
                x: clamp(Number(p.x) || 0, 0, width - w),
                y: clamp(Number(p.y) || 0, 0, 390 - h),
                w,
                h,
              });
            }
          }

          if (!normalized.platforms.length) {
            normalized.platforms.push({ x: 0, y: 350, w: 500, h: 50 });
          }

          return normalized;
        }

        function encodeCustomLevel(levelData) {
          const payload = {
            tag: "void-runner-custom-level",
            v: 1,
            data: normalizeCustomLevel(levelData),
          };
          const json = JSON.stringify(payload);
          const bytes = new TextEncoder().encode(json);
          const base64 = encodeBytesToBase64(bytes);
          return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
        }

        function decodeCustomLevel(code) {
          if (!code || typeof code !== "string") {
            throw new Error("No code provided");
          }
          const compact = code.trim().replace(/\s+/g, "");
          const normalizedB64 = compact.replace(/-/g, "+").replace(/_/g, "/");
          const padLength = (4 - (normalizedB64.length % 4)) % 4;
          const padded = normalizedB64 + "=".repeat(padLength);
          const bytes = decodeBase64ToBytes(padded);
          const json = new TextDecoder().decode(bytes);
          const parsed = JSON.parse(json);
          if (!parsed || parsed.tag !== "void-runner-custom-level") {
            throw new Error("Invalid level code");
          }
          if (parsed.v !== 1) {
            throw new Error("Unsupported level code version");
          }
          return normalizeCustomLevel(parsed.data);
        }

        function applyCustomLevelToWorld(levelData) {
          const level = normalizeCustomLevel(levelData);
          shieldItem = null;
          customLevelShieldItems = [];
          droppedPowerupItems = [];
          wells = [];
          playerWellsInRange.clear();
          playerWellsAtTeleportCore.clear();
          hazards = [];
          lavaParticles = [];
          platforms = [];

          for (const p of level.platforms) {
            platforms.push({
              x: p.x,
              y: p.y,
              w: p.w,
              h: p.h,
              kind: p.kind || "normal",
              isPhase: !!p.isPhase,
              isSinking: !!p.isSinking,
              isTouched: false,
              hasSpike: false,
              spikeX: 0,
              spikeW: SPIKE_W,
              spikeH: SPIKE_H,
              spikeShape: "triangle",
              moveRange: Number(p.moveRange) || 0,
              startX: p.x,
              moveDir: 1,
              moveSpeed: Number(p.moveSpeed) || 1.5,
              hasSeeker: false,
              seekerX: 0,
              seekerDir: 1,
              seekerW: SPIKE_W,
              seekerH: SPIKE_H,
              seekerShape: "triangle",
              hasSpeedZone: !!p.hasSpeedZone,
              speedZoneType: p.speedZoneType || null,
              speedZoneX: Number(p.speedZoneX) || 0,
              speedZoneW: Number(p.speedZoneW) || 0,
              speedZoneDuration: Number(p.speedZoneDuration) || 0,
              speedZoneMul: Number(p.speedZoneMul) || 1,
              hasFakeHazard: !!p.hasFakeHazard,
              fakeType: p.fakeType || null,
              fakeX: Number(p.fakeX) || 0,
              fakeW: Number(p.fakeW) || 0,
              fakeH: Number(p.fakeH) || 0,
            });
          }

          for (const o of level.obstacles) {
            if (o.type === "spike") {
              platforms.push({
                x: o.x - 2,
                y: o.y,
                w: Math.max(8, o.w + 4),
                h: 8,
                isPhase: false,
                isSinking: false,
                isTouched: false,
                hasSpike: true,
                spikeX: 2,
                spikeW: o.w,
                spikeH: o.h,
                spikeShape: o.shape || "triangle",
                moveRange: 0,
                startX: o.x - 2,
                moveDir: 1,
                moveSpeed: 1.5,
                hasSeeker: false,
                seekerX: 0,
                seekerDir: 1,
                seekerW: SPIKE_W,
                seekerH: SPIKE_H,
                seekerShape: "triangle",
                hasSpeedZone: false,
                speedZoneType: null,
                speedZoneX: 0,
                speedZoneW: 0,
                speedZoneDuration: 0,
                speedZoneMul: 1,
                hasFakeHazard: false,
                fakeType: null,
                fakeX: 0,
                fakeW: 0,
                fakeH: 0,
              });
            } else if (o.type === "block") {
              hazards.push({
                type: "block",
                x: o.x,
                y: o.y,
                w: o.w,
                h: o.h,
              });
            } else if (o.type === "lavaStatic") {
              hazards.push({
                type: "lavaStatic",
                x: o.x,
                y: o.y,
                w: o.w,
                h: o.h,
              });
            } else if (o.type === "lavaWall") {
              hazards.push({
                type: "lava",
                x: o.x,
                w: o.w,
                y: 400,
                h: 0,
                maxH: o.h,
                speed: o.speed,
                rising: true,
                hold: 0,
                holdMax: o.holdMax,
                warned: false,
              });
            } else if (o.type === "seeker") {
              hazards.push({
                type: "seeker",
                x: o.x,
                y: o.y,
                w: o.w,
                h: o.h,
                minX: o.x - o.range,
                maxX: o.x + o.range,
                speed: o.speed,
                dir: 1,
                shape: o.shape || "triangle",
              });
            } else if (o.type === "well") {
              wells.push({
                x: o.x,
                y: o.y,
                r: o.r,
                core: o.core,
              });
            }
          }

          if (Array.isArray(level.powerups)) {
            for (const p of level.powerups) {
              if (!p || p.type !== "shield") continue;
              customLevelShieldItems.push({
                type: p.type,
                x: p.x,
                y: p.y,
                w: p.w,
                h: p.h,
                collected: false,
              });
            }
          }

          goal.x = level.goal.x;
          goal.y = level.goal.y;
          goal.w = level.goal.w;
          goal.h = level.goal.h;
          return level;
        }

        function setTutorialUiVisible(visible) {
          tutorialHintEl.style.display = visible ? "block" : "none";
          if (!visible) {
            tutorialHintText = "";
            tutorialHintEl.textContent = "";
          }
        }

        function getTutorialMissingActions() {
          const stage = tutorialStages[tutorialStageIndex];
          return stage.requiredActions.filter((action) => !tutorialActions.has(action));
        }

        function markTutorialAction(action) {
          if (
            !tutorialMode ||
            !tutorialStages[tutorialStageIndex].requiredActions.includes(action)
          ) {
            return;
          }
          if (tutorialActions.has(action)) return;
          tutorialActions.add(action);
          updateTutorialHint();
        }

        function isRunMode() {
          return !tutorialMode && !speedRunMode && !customLevelActive && !makerMode;
        }

        function getPowerupDisplayName(type) {
          if (type === "shield") return "Shield";
          if (type === "slowTime") return "Slow Time";
          if (type === "extraLife") return "Extra Life";
          return "";
        }

        function updatePowerupBoxUi() {
          const hasStoredPowerup = powerupBoxItem !== null;
          powerupBoxSlot.style.display = hasStoredPowerup ? "flex" : "none";
          powerupBoxSlot.setAttribute("aria-hidden", String(!hasStoredPowerup));
          powerupBoxSlot.setAttribute(
            "aria-label",
            hasStoredPowerup
              ? `${getPowerupDisplayName(powerupBoxItem)} stored. Press F to drop it.`
              : "",
          );
          powerupBoxIcon.style.display = hasStoredPowerup ? "grid" : "none";
          powerupBoxIcon.setAttribute(
            "aria-label",
            hasStoredPowerup ? getPowerupDisplayName(powerupBoxItem) : "",
          );
          for (const icon of powerupBoxIcons) {
            icon.classList.toggle(
              "active",
              icon.dataset.powerupIcon === powerupBoxItem,
            );
          }
        }

        function updatePowerupStatusUi() {
          const slowTimeText =
            slowTimeTimer > 0
              ? `Slow Time ${Math.ceil(slowTimeTimer / 60)}s`
              : "";
          if (slowTimeIndicator.textContent !== slowTimeText) {
            slowTimeIndicator.textContent = slowTimeText;
          }
          const slowTimeDisplay = slowTimeText ? "block" : "none";
          if (slowTimeIndicator.style.display !== slowTimeDisplay) {
            slowTimeIndicator.style.display = slowTimeDisplay;
          }
          const extraLifeText = hasExtraLife ? "Extra Life x1" : "";
          if (extraLifeIndicator.textContent !== extraLifeText) {
            extraLifeIndicator.textContent = extraLifeText;
          }
          const extraLifeDisplay = hasExtraLife ? "block" : "none";
          if (extraLifeIndicator.style.display !== extraLifeDisplay) {
            extraLifeIndicator.style.display = extraLifeDisplay;
          }
        }

        function clearPowerupInventory() {
          gravityWellTeleportAnimation = null;
          powerupBoxItem = null;
          droppedPowerupItems = [];
          player.hasShield = false;
          slowTimeTimer = 0;
          hasExtraLife = false;
          updatePowerupBoxUi();
          updatePowerupStatusUi();
        }

        function getActivePowerupItems() {
          const levelItems = customLevelActive
            ? customLevelShieldItems
            : (shieldItem ? [shieldItem] : []);
          return levelItems.concat(droppedPowerupItems);
        }

        function hasActivePowerup() {
          return player.hasShield || slowTimeTimer > 0 || hasExtraLife;
        }

        function activatePowerup(type) {
          if (hasActivePowerup()) return false;
          if (type === "shield") {
            player.hasShield = true;
            markTutorialAction("shield");
            showPowerupNotice("Shield acquired. It protects you from one hit.");
          } else if (type === "slowTime") {
            slowTimeTimer = SLOW_TIME_DURATION_FRAMES;
            markTutorialAction("slowTime");
            showPowerupNotice("Slow Time active: movers and hazards are at half speed for 5 seconds.");
          } else if (
            type === "extraLife" &&
            (isRunMode() ||
              adminPanelUnlocked ||
              (tutorialMode &&
                tutorialStages[tutorialStageIndex].layout === "extra-life"))
          ) {
            hasExtraLife = true;
            if (tutorialMode) {
              markTutorialAction("extraLife");
              showPowerupNotice(
                "Practice Extra Life acquired. Touch the spikes to try the revive.",
              );
            } else {
              showPowerupNotice(
                "Extra Life acquired. Your next death restarts this level once.",
              );
            }
          } else {
            return false;
          }
          updatePowerupStatusUi();
          return true;
        }

        function showPowerupNotice(message) {
          cpNotif.textContent = message;
          cpNotif.style.opacity = "1";
          setTimeout(() => {
            if (cpNotif.textContent !== message) return;
            cpNotif.style.opacity = "0";
            setTimeout(() => {
              if (cpNotif.textContent === message) {
                cpNotif.textContent = "Checkpoint Reached";
              }
            }, 500);
          }, 1800);
        }

        function spawnDroppedPowerup(type) {
          droppedPowerupItems.push({
            type,
            x: player.x + player.w + 10,
            y: 0,
            w: 20,
            h: 20,
            vy: 0,
            landedOn: null,
            platformOffsetX: 0,
            collected: false,
            isDropped: true,
          });
        }

        function storePowerup(type, replaceExisting = false) {
          if (powerupBoxItem !== null && !replaceExisting) return false;
          const replacedPowerup = powerupBoxItem;
          powerupBoxItem = type;
          updatePowerupBoxUi();
          markTutorialAction("boxPowerup");
          if (replacedPowerup !== null) spawnDroppedPowerup(replacedPowerup);
          return true;
        }

        function releaseStoredPowerup() {
          if (powerupBoxItem === null) return;
          const releasedPowerup = powerupBoxItem;
          powerupBoxItem = null;
          updatePowerupBoxUi();
          spawnDroppedPowerup(releasedPowerup);
          markTutorialAction("releasePowerup");
          showPowerupNotice(
            `${getPowerupDisplayName(releasedPowerup)} dropped. Pick it up to store or use it.`,
          );
          play.wn();
        }

        function updateDroppedPowerups() {
          for (const item of droppedPowerupItems) {
            if (item.landedOn && platforms.includes(item.landedOn)) {
              item.x = item.landedOn.x + item.platformOffsetX;
              item.y = item.landedOn.y - item.h;
              if (
                item.x + item.w > item.landedOn.x &&
                item.x < item.landedOn.x + item.landedOn.w
              ) {
                continue;
              }
            }
            item.landedOn = null;
            const previousBottom = item.y + item.h;
            item.vy = Math.min(12, item.vy + 0.45);
            item.y += item.vy;
            const landingPlatform = platforms.find(
              (platform) =>
                platform.isSolidNow !== false &&
                item.x + item.w > platform.x &&
                item.x < platform.x + platform.w &&
                previousBottom <= platform.y &&
                item.y + item.h >= platform.y,
            );
            if (landingPlatform) {
              item.y = landingPlatform.y - item.h;
              item.vy = 0;
              item.landedOn = landingPlatform;
              item.platformOffsetX = item.x - landingPlatform.x;
            } else if (item.y + item.h >= 400) {
              item.y = 400 - item.h;
              item.vy = 0;
            }
          }
        }

        function awardGhostObstaclePowerup(platform) {
          if (platform.fakeRewarded) return;
          platform.fakeRewarded = true;
          const guaranteedTutorialReward =
            tutorialMode &&
            tutorialStages[tutorialStageIndex].layout === "fake-hazard";
          if (!guaranteedTutorialReward && Math.random() >= GHOST_POWERUP_CHANCE) {
            return;
          }

          const rewardTypes = isRunMode()
            ? ["shield", "slowTime", "extraLife"]
            : ["shield", "slowTime"];
          const powerupType = guaranteedTutorialReward
            ? platform.fakeRewardType
            : rewardTypes[Math.floor(Math.random() * rewardTypes.length)];
          if (!powerupType) return;

          if (!hasActivePowerup()) {
            activatePowerup(powerupType);
            if (powerupType === "shield") markTutorialAction("ghostShield");
          } else if (storePowerup(powerupType, true)) {
            showPowerupNotice(
              `${getPowerupDisplayName(powerupType)} stored in the box. Press F to drop it.`,
            );
          }
          play.wn();
        }

        function updateTutorialHint() {
          if (!tutorialMode) return;
          const stage = tutorialStages[tutorialStageIndex];
          const missingActions = getTutorialMissingActions();
          const progressText = missingActions.length
            ? `Try: ${missingActions.map((action) => tutorialActionLabels[action]).join(", ")}.`
            : stage.requiredActions.length
              ? "Practice complete. Reach the exit to continue."
              : "Read this tip, then reach the exit.";
          const nextText =
            `CHALLENGE ${tutorialStageIndex + 1}/${tutorialStages.length} - ${stage.title}. ` +
            `${stage.instructions} ${progressText}`;
          if (nextText !== tutorialHintText) {
            tutorialHintText = nextText;
            tutorialHintEl.textContent = nextText;
          }
        }

        function makeTutorialPlatform(x, y, w = PLATFORM_W, extra = {}) {
          return Object.assign(
            {
              x,
              y,
              w,
              h: 15,
              isPhase: false,
              isSinking: false,
              isTouched: false,
              hasSpike: false,
              spikeX: 0,
              spikeW: SPIKE_W,
              spikeH: SPIKE_H,
              spikeShape: "triangle",
              moveRange: 0,
              startX: x,
              moveDir: 1,
              moveSpeed: 1.5,
              hasSeeker: false,
              seekerX: 0,
              seekerDir: 1,
              seekerW: SPIKE_W,
              seekerH: SPIKE_H,
              seekerShape: "triangle",
              hasSpeedZone: false,
              speedZoneType: null,
              speedZoneX: 0,
              speedZoneW: 0,
              speedZoneDuration: 0,
              speedZoneMul: 1,
              hasFakeHazard: false,
              fakeType: null,
              fakeX: 0,
              fakeW: 0,
              fakeH: 0,
              fakeRewardType: null,
            },
            extra,
          );
        }
        function createSpikeProfile(level = 1, isSeeker = false) {
          let shape = "triangle";
          const roll = Math.random();
          if (level < 20) {
            shape = roll < 0.55 ? "wide" : roll < 0.9 ? "triangle" : "split";
          } else if (level < 40) {
            shape =
              roll < 0.35
                ? "wide"
                : roll < 0.65
                  ? "triangle"
                  : "split";
          } else {
            shape =
              roll < 0.2
                ? "wide"
                : roll < 0.4
                  ? "triangle"
                  : roll < 0.75
                    ? "split"
                    : "needle";
          }
          if (isSeeker && shape === "needle" && level < 45) shape = "split";
          const scale = Math.min(1.4, 1 + level * 0.006);
          if (shape === "needle") {
            return {
              shape,
              w: 8 + Math.floor(Math.random() * 5),
              h: Math.floor((16 + Math.random() * 9) * scale),
            };
          }
          if (shape === "wide") {
            return {
              shape,
              w: Math.floor((20 + Math.random() * 9) * Math.min(1.25, scale)),
              h: 8 + Math.floor(Math.random() * 6),
            };
          }
          if (shape === "split") {
            return {
              shape,
              w: 16 + Math.floor(Math.random() * 9),
              h: Math.floor((10 + Math.random() * 9) * Math.min(1.25, scale)),
            };
          }
          return {
            shape,
            w: 12 + Math.floor(Math.random() * 9),
            h: Math.floor((10 + Math.random() * 7) * Math.min(1.2, scale)),
          };
        }
        function drawSpike(sx, sy, w, h, shape, camX, isSeeker = false) {
          const drawX = sx - camX;
          if (currentTheme === "santasworkshop") {
            if (isSeeker) {
              drawWorkshopToySeeker(
                drawX,
                sy - h,
                w,
                h,
                frameCount * 0.8,
              );
            } else {
              drawSantaWorkshopCandySpike(drawX, sy, w, h, shape);
            }
            return;
          }
          if (currentTheme === "winter") {
            if (isSeeker) {
              drawSnowyTownSnowball(drawX, sy - h, w, h, frameCount * 0.1);
            } else {
              drawSnowyTownIcicle(drawX, sy, w, h, shape);
            }
            return;
          }
          if (currentTheme === "catmodel") {
            const solSpikeImage = getThemeSpikeImage("catmodel");
            if (solSpikeImage && solSpikeImage.complete && solSpikeImage.naturalWidth > 0) {
              ctx.drawImage(solSpikeImage, drawX, sy - h, w, h);
              if (isSeeker) {
                // Seeker spikes get a cyan shimmer to differentiate from regular Sol spikes.
                ctx.fillStyle = "rgba(110,245,255,0.34)";
                ctx.fillRect(drawX, sy - h, w, h);
                ctx.strokeStyle = "rgba(170,255,255,0.8)";
                ctx.lineWidth = 1.5;
                ctx.strokeRect(drawX + 0.5, sy - h + 0.5, Math.max(0, w - 1), Math.max(0, h - 1));
              }
              return;
            }
          }
          if (shape === "split") {
            const gap = Math.max(2, Math.floor(w * 0.2));
            const toothW = Math.max(4, (w - gap) / 2);
            ctx.beginPath();
            ctx.moveTo(drawX, sy);
            ctx.lineTo(drawX + toothW / 2, sy - h);
            ctx.lineTo(drawX + toothW, sy);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(drawX + toothW + gap, sy);
            ctx.lineTo(drawX + toothW + gap + toothW / 2, sy - h);
            ctx.lineTo(drawX + toothW + gap + toothW, sy);
            ctx.fill();
            return;
          }
          if (shape === "diamond") shape = "triangle";
          ctx.beginPath();
          ctx.moveTo(drawX, sy);
          ctx.lineTo(drawX + w / 2, sy - h);
          ctx.lineTo(drawX + w, sy);
          ctx.fill();
        }
        // Player state and physics
        const player = {
          x: 50,
          y: 200,
          w: 20,
          h: 20,
          vx: 0,
          vy: 0,
          momentumX: 0,
          speed: 5,
          runSpeed: 8,
          jump: -12,
          grounded: false,
          trail: [],
          hasShield: false,
          invincibleTimer: 0,
          spaghettified: false,
          deathScale: 1,
          deathRotate: 0,
          isBeingRescued: false,
          rescueTarget: null,
          stretchX: 1,
          stretchY: 1,
          coyoteTime: 0,
          jumpBuffer: 0,
          jumpHeld: false,
          hasAirJump: true,
          speedZoneTimer: 0,
          speedZoneType: null,
          speedZoneMul: 1,
          standPlatform: null,
          dashCooldown: 0,
          dashSpeed: 15,
          dashDuration: 15,
          dashTimer: 0,
          currentDashSpeed: 15,
          dashHeld: false,
        };
        let goal = { x: 0, y: 0, w: 40, h: 40 };
        function sfx(f, t, d, v, slide = 0) {
          // Generate a simple oscillator-based sound effect.
          // f: frequency in Hz, t: waveform type, d: duration seconds, v: volume gain.
          // slide: optional frequency glide target (for jump / warp chirp effects).
          try {
            if (!audioCtx) return;
            if (audioCtx.state === "suspended") audioCtx.resume();
            const o = audioCtx.createOscillator(),
              g = audioCtx.createGain();
            o.type = t;
            o.frequency.setValueAtTime(f, audioCtx.currentTime);
            if (slide)
              o.frequency.exponentialRampToValueAtTime(
                slide,
                audioCtx.currentTime + d,
              );
            const effectiveSfxVol = sfxMuted ? 0 : sfxVol * masterVol;
            g.gain.setValueAtTime(v * effectiveSfxVol, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(
              0.0001,
              audioCtx.currentTime + d,
            );
            o.connect(g);
            g.connect(audioCtx.destination);
            o.start();
            o.stop(audioCtx.currentTime + d);
          } catch (e) {}
        }
        const play = {
          jp: () => sfx(180, "square", 0.1, 0.08, 450),
          wn: () => {
            sfx(523, "triangle", 0.1, 0.1);
            setTimeout(() => sfx(659, "triangle", 0.1, 0.1), 80);
          },
          ach: () => {
            // Bright three-note chime for achievement unlocks.
            sfx(784, "triangle", 0.08, 0.1);
            setTimeout(() => sfx(988, "triangle", 0.1, 0.1), 80);
            setTimeout(() => sfx(1175, "triangle", 0.12, 0.11), 170);
          },
          di: () => sfx(150, "sawtooth", 0.4, 0.1, 40),
          rewind: () => {
            sfx(220, "triangle", 0.15, 0.12, 360);
            setTimeout(() => sfx(120, "sine", 0.2, 0.08, 220), 70);
          },
          cp: () => {
            sfx(300, "sine", 1.2, 0.2, 1400);
            sfx(450, "sine", 1.2, 0.1, 1600);
          },
          dash: () => {
            // Short layered whoosh for dash start.
            sfx(240, "sawtooth", 0.08, 0.07, 110);
            setTimeout(() => sfx(160, "triangle", 0.06, 0.045, 80), 12);
          },
          well: () => sfx(60, "sine", 0.8, 0.15, 10),
          grab: () => sfx(400, "sawtooth", 0.2, 0.1, 100),
        };
        function useCheat() {
          cheatsUsed = true;
          document.getElementById("best").textContent = "CHEATS USED";
        }
        // Procedurally generate platforms/hazards for the current level
        // - resets collectible/shield state
        // - creates base ground and progressively harder obstacles
        function generateLevel() {
          shieldItem = null;
          customLevelShieldItems = [];
          droppedPowerupItems = [];
          wells = [];
          playerWellsInRange.clear();
          playerWellsAtTeleportCore.clear();
          platforms = [{ x: 0, y: 350, w: 300, h: 50, isPhase: false }];
          hazards = [];
          let lx = 300,
            ly = 350;
          for (let i = 0; i < 4 + currentLevel; i++) {
            let gp = 110 + Math.random() * 80,
              vd = (Math.random() - 0.5) * 140;
            lx += gp;
            ly = Math.max(120, Math.min(340, ly + vd));
            let isG = i === 3 + currentLevel,
              ph =
                currentLevel >= 30 &&
                !isG &&
                !platforms[platforms.length - 1].isPhase &&
                Math.random() < 0.35,
              isSink = currentLevel >= 50 && !isG && !ph && Math.random() < 0.3;
            const canPlaceOnPlatform = !isG && !ph && !isSink;
            const allowObstacleStacking = currentLevel >= 50;
            let platformHasObstacle = false;
            let hasFakeHazard =
              currentLevel >= FAKE_HAZARD_START_LEVEL &&
              canPlaceOnPlatform &&
              Math.random() < FAKE_HAZARD_CHANCE;
            if (hasFakeHazard) platformHasObstacle = true;
            let hasSpike =
                currentLevel >= 10 &&
                canPlaceOnPlatform &&
                !hasFakeHazard &&
                (allowObstacleStacking || !platformHasObstacle) &&
                Math.random() < 0.3;
            if (hasSpike) platformHasObstacle = true;
            let hasSeeker =
                currentLevel >= 40 &&
                canPlaceOnPlatform &&
                !hasFakeHazard &&
                !hasSpike &&
                (allowObstacleStacking || !platformHasObstacle) &&
                Math.random() < 0.3;
            if (hasSeeker) platformHasObstacle = true;
            const hasSpeedZone =
              currentLevel >= SPEED_ZONE_START_LEVEL &&
              !isG &&
              !ph &&
              !hasFakeHazard &&
              Math.random() < SPEED_ZONE_CHANCE;
            const platformWidth = PLATFORM_W;
            const speedZoneW = hasSpeedZone ? 34 + Math.random() * 36 : 0;
            const speedZoneX = hasSpeedZone
              ? Math.random() * (platformWidth - speedZoneW)
              : 0;
            const speedZoneType = hasSpeedZone
              ? Math.random() < 0.5
                ? "boost"
                : "slow"
              : null;
            const fakeType = hasFakeHazard
              ? Math.random() < 0.7
                ? "ghostSpike"
                : "ghostBlock"
              : null;
            const fakeW = hasFakeHazard
              ? fakeType === "ghostSpike"
                ? 16 + Math.random() * 14
                : 20 + Math.random() * 18
              : 0;
            const fakeH = hasFakeHazard
              ? fakeType === "ghostSpike"
                ? 12 + Math.random() * 10
                : 14 + Math.random() * 10
              : 0;
            const spikeProfile = hasSpike ? createSpikeProfile(currentLevel, false) : null;
            const seekerProfile = hasSeeker ? createSpikeProfile(currentLevel, true) : null;
            platforms.push({
              x: lx,
              y: ly,
              w: platformWidth,
              h: 15,
              isPhase: ph,
              isSinking: isSink,
              isTouched: false,
              hasSpike,
              spikeX: hasSpike ? Math.random() * (PLATFORM_W - spikeProfile.w) : 0,
              spikeW: hasSpike ? spikeProfile.w : SPIKE_W,
              spikeH: hasSpike ? spikeProfile.h : SPIKE_H,
              spikeShape: hasSpike ? spikeProfile.shape : "triangle",
              moveRange:
                currentLevel >= 20 && !isG && Math.random() < 0.4
                  ? 50 + Math.random() * 50
                  : 0,
              startX: lx,
              moveDir: 1,
              moveSpeed: 1.5,
              hasSeeker,
              seekerX: 0,
              seekerDir: 1,
              seekerW: hasSeeker ? seekerProfile.w : SPIKE_W,
              seekerH: hasSeeker ? seekerProfile.h : SPIKE_H,
              seekerShape: hasSeeker ? seekerProfile.shape : "triangle",
              hasSpeedZone,
              speedZoneType,
              speedZoneX,
              speedZoneW,
              speedZoneDuration:
                hasSpeedZone ? 600 + Math.floor(Math.random() * 301) : 0,
              speedZoneMul:
                speedZoneType === "boost"
                  ? 1.55 + Math.random() * 0.25
                  : speedZoneType === "slow"
                    ? 0.5 + Math.random() * 0.15
                    : 1,
              hasFakeHazard,
              fakeType,
              fakeX: hasFakeHazard ? Math.random() * (PLATFORM_W - fakeW) : 0,
              fakeW,
              fakeH,
            });
            let lastP = platforms[platforms.length - 1];
            if (
              currentLevel >= 55 &&
              canPlaceOnPlatform &&
              !hasFakeHazard &&
              (allowObstacleStacking || !platformHasObstacle) &&
              Math.random() < 0.25
            ) {
              wells.push({
                x: lx + 60,
                y: ly - 100,
                r: 110,
                core: 10,
              });
              platformHasObstacle = true;
            }

            // lava wall hazard from this platform (bottom-up wall)
            if (
              currentLevel >= 15 &&
              canPlaceOnPlatform &&
              !hasFakeHazard &&
              (allowObstacleStacking || !platformHasObstacle) &&
              Math.random() < 0.22 &&
              Math.abs(lastP.x - 50) > 140 &&
              Math.abs(lastP.x - goal.x) > 120
            ) {
              const requiredHeight = 400 - lastP.y + 24; // ensure it reaches through platform
              const levelHeight = 100 + Math.min(140, currentLevel * 2);
              hazards.push({
                type: "lava",
                x: lastP.x + lastP.w / 2 - 12,
                w: 24,
                y: 400,
                h: 0,
                maxH: Math.max(requiredHeight, levelHeight),
                speed: 1.6 + Math.min(2.6, currentLevel * 0.03),
                rising: true,
                hold: 0,
                holdMax: 40,
                warned: false,
              });
              platformHasObstacle = true;
            }

            if (
              !isRunMode() &&
              currentLevel >= 35 &&
              !shieldItem &&
              !isG &&
              !lastP.isPhase &&
              Math.random() < 0.2
            )
              shieldItem = {
                type: "shield",
                x: lastP.x + lastP.w / 2 - 10,
                y: lastP.y - 30,
                w: 20,
                h: 20,
                collected: false,
              };
            if (isG) {
              goal.x = lx + 40;
              goal.y = ly - 45;
            }
          }
        }

        function generateTutorialLevel() {
          customLevelShieldItems = [];
          shieldItem = null;
          wells = [];
          playerWellsInRange.clear();
          playerWellsAtTeleportCore.clear();
          hazards = [];

          const stage = tutorialStages[tutorialStageIndex];
          switch (stage.layout) {
            case "move-jump":
              platforms = [
                makeTutorialPlatform(0, 350, 230, { h: 50 }),
                makeTutorialPlatform(320, 305, 180),
                makeTutorialPlatform(560, 260, 220),
              ];
              break;
            case "run":
              platforms = [makeTutorialPlatform(0, 350, 760, { h: 50 })];
              break;
            case "double-jump":
              platforms = [
                makeTutorialPlatform(0, 350, 210, { h: 50 }),
                makeTutorialPlatform(270, 300, 155),
                makeTutorialPlatform(480, 250, 280),
              ];
              break;
            case "dash":
              platforms = [
                makeTutorialPlatform(0, 350, 260, { h: 50 }),
                makeTutorialPlatform(390, 350, 370, { h: 50 }),
              ];
              break;
            case "moving-platform":
              platforms = [
                makeTutorialPlatform(0, 350, 190, { h: 50 }),
                makeTutorialPlatform(260, 310, 140, {
                  moveRange: 45,
                  moveSpeed: 1.5,
                }),
                makeTutorialPlatform(490, 310, 270, { h: 50 }),
              ];
              break;
            case "phase-platform":
              platforms = [
                makeTutorialPlatform(0, 350, 190, { h: 50 }),
                makeTutorialPlatform(250, 305, 140, { isPhase: true }),
                makeTutorialPlatform(440, 305, 320, { h: 50 }),
              ];
              break;
            case "speed-zones":
              platforms = [
                makeTutorialPlatform(0, 350, 370, {
                  h: 50,
                  hasSpeedZone: true,
                  speedZoneType: "boost",
                  speedZoneX: 120,
                  speedZoneW: 70,
                  speedZoneDuration: 240,
                  speedZoneMul: 1.6,
                }),
                makeTutorialPlatform(370, 350, 390, {
                  h: 50,
                  hasSpeedZone: true,
                  speedZoneType: "slow",
                  speedZoneX: 80,
                  speedZoneW: 70,
                  speedZoneDuration: 240,
                  speedZoneMul: 0.6,
                }),
              ];
              break;
            case "spikes":
              platforms = [
                makeTutorialPlatform(0, 350, 760, {
                  h: 50,
                  hasSpike: true,
                  spikeX: 270,
                  spikeW: 42,
                  spikeH: 18,
                  spikeShape: "wide",
                }),
              ];
              break;
            case "seeker":
              platforms = [
                makeTutorialPlatform(0, 350, 200, { h: 50 }),
                makeTutorialPlatform(200, 350, 400, {
                  h: 50,
                  hasSeeker: true,
                  seekerX: 180,
                  seekerW: 24,
                  seekerH: 16,
                  seekerShape: "split",
                }),
                makeTutorialPlatform(600, 350, 160, { h: 50 }),
              ];
              break;
            case "sinking":
              platforms = [
                makeTutorialPlatform(0, 350, 190, { h: 50 }),
                makeTutorialPlatform(250, 310, 150, { isSinking: true }),
                makeTutorialPlatform(470, 350, 290, { h: 50 }),
              ];
              break;
            case "fake-hazard":
              platforms = [
                makeTutorialPlatform(0, 350, 260, {
                  h: 50,
                  hasFakeHazard: true,
                  fakeType: "ghostSpike",
                  fakeX: 100,
                  fakeW: 36,
                  fakeH: 18,
                  fakeRewardType: "shield",
                }),
                makeTutorialPlatform(260, 350, 500, {
                  h: 50,
                  hasFakeHazard: true,
                  fakeType: "ghostSpike",
                  fakeX: 110,
                  fakeW: 36,
                  fakeH: 18,
                  fakeRewardType: "slowTime",
                }),
              ];
              break;
            case "shield":
              platforms = [makeTutorialPlatform(0, 350, 760, { h: 50 })];
              shieldItem = {
                type: "shield",
                x: 360,
                y: 320,
                w: 20,
                h: 20,
                collected: false,
              };
              break;
            case "slow-time":
              platforms = [
                makeTutorialPlatform(0, 350, 280, { h: 50 }),
                makeTutorialPlatform(290, 320, 100, {
                  moveRange: 30,
                  moveSpeed: 1.5,
                }),
                makeTutorialPlatform(400, 350, 360, { h: 50 }),
              ];
              shieldItem = {
                type: "slowTime",
                x: 110,
                y: 320,
                w: 20,
                h: 20,
                collected: false,
              };
              break;
            case "extra-life":
              platforms = [
                makeTutorialPlatform(0, 350, 760, {
                  h: 50,
                  hasSpike: true,
                  spikeX: 310,
                  spikeW: 42,
                  spikeH: 18,
                  spikeShape: "wide",
                }),
              ];
              if (!tutorialActions.has("extraLife")) {
                shieldItem = {
                  type: "extraLife",
                  x: 120,
                  y: 320,
                  w: 20,
                  h: 20,
                  collected: false,
                };
              }
              break;
            case "gravity-well":
              platforms = [makeTutorialPlatform(0, 350, 760, { h: 50 })];
              wells = [{ x: 360, y: 310, r: 110, core: 10 }];
              break;
            case "gravity-well-teleport":
              if (tutorialWellTeleportComplete) {
                platforms = [
                  makeTutorialPlatform(0, 350, 180, { h: 50 }),
                  makeTutorialPlatform(250, 300, 150),
                  makeTutorialPlatform(470, 350, 290, { h: 50 }),
                ];
              } else {
                platforms = [makeTutorialPlatform(0, 350, 760, { h: 50 })];
                wells = [{ x: 160, y: 320, r: 95, core: 0 }];
              }
              break;
            case "lava":
              platforms = [makeTutorialPlatform(0, 350, 760, { h: 50 })];
              hazards = [
                {
                  type: "lava",
                  x: 350,
                  w: 38,
                  y: 400,
                  h: 0,
                  maxH: 100,
                  speed: 1.8,
                  rising: true,
                  hold: 0,
                  holdMax: 90,
                  warned: false,
                },
              ];
              break;
            case "info":
            case "restarts":
            case "achievements":
              platforms = [makeTutorialPlatform(0, 350, 760, { h: 50 })];
              break;
          }

          goal.x = 700;
          goal.y = stage.goalY ?? 310;
          goal.w = 40;
          goal.h = 40;
          tutorialHintText = "";
          updateTutorialHint();
        }
        // Handle player death and reset after falling/out of bounds/hazard hit
        function resetPlayerForRun(spawnY = 200, spawnX = 50) {
          player.x = spawnX;
          player.y = spawnY;
          player.vx = 0;
          player.vy = 0;
          player.trail = [];
          player.invincibleTimer = 0;
          player.isBeingRescued = false;
          player.rescueTarget = null;
          player.stretchX = 1;
          player.stretchY = 1;
          player.coyoteTime = 0;
          player.jumpBuffer = 0;
          player.jumpHeld = false;
          player.hasAirJump = true;
          player.dashCooldown = 0;
          player.dashSpeed = 15;
          player.dashDuration = 15;
          player.dashTimer = 0;
          player.currentDashSpeed = 15;
          player.dashHeld = false;
          noMoveStartJumpCount = 0;
          noMoveStartMoved = false;
          noMoveStartX = player.x;
          speedDemonRunHeldThisLevel = !!(keys["ShiftLeft"] || keys["ShiftRight"]);
        }

        function resetTutorialPlayer() {
          for (const code of [
            "ArrowLeft",
            "ArrowRight",
            "KeyA",
            "KeyD",
            "KeyW",
            "ArrowUp",
            "Space",
            "ShiftLeft",
            "ShiftRight",
            "KeyQ",
          ]) {
            keys[code] = 0;
          }
          resetPlayerForRun(330);
          player.momentumX = 0;
          player.grounded = false;
          player.hasShield = false;
          slowTimeTimer = 0;
          hasExtraLife = false;
          updatePowerupStatusUi();
          player.spaghettified = false;
          player.deathScale = 1;
          player.deathRotate = 0;
          player.standPlatform = null;
          player.speedZoneTimer = 0;
          player.speedZoneType = null;
          player.speedZoneMul = 1;
        }

        function showGravityWellTeleportNotice(message) {
          cpNotif.textContent = message;
          cpNotif.style.opacity = "1";
          setTimeout(() => {
            if (cpNotif.textContent === message) {
              cpNotif.textContent = "Checkpoint Reached";
              cpNotif.style.opacity = "0";
            }
          }, 2200);
        }

        function teleportFromTutorialWell(well) {
          startGravityWellTeleportAnimation({ isTutorial: true, well });
        }

        function teleportForwardFromGravityWell(well) {
          const maxAdvance = speedRunMode
            ? Math.min(GRAVITY_WELL_TELEPORT_MAX_LEVELS, 100 - currentLevel)
            : GRAVITY_WELL_TELEPORT_MAX_LEVELS;
          if (maxAdvance < GRAVITY_WELL_TELEPORT_MIN_LEVELS) return;

          const levelsAdvanced =
            GRAVITY_WELL_TELEPORT_MIN_LEVELS +
            Math.floor(
              Math.random() *
                (maxAdvance - GRAVITY_WELL_TELEPORT_MIN_LEVELS + 1),
            );
          startGravityWellTeleportAnimation({ levelsAdvanced, well });
        }

        function spawnTestGravityWell() {
          wells.push({
            x: player.x + player.w / 2 + 125,
            y: player.y + player.h / 2,
            r: 110,
            core: 10,
            isTestWell: true,
          });
          showGravityWellTeleportNotice(
            "Test gravity well spawned ahead. Enter its center for a guaranteed teleport.",
          );
        }

        function startGravityWellTeleportAnimation({
          isTutorial = false,
          levelsAdvanced = 0,
          well = null,
        } = {}) {
          gravityWellTeleportAnimation = {
            isTutorial,
            levelsAdvanced,
            well,
            wellScreenX: well ? well.x - (player.x - 150) : 400,
            wellScreenY: well ? well.y : 200,
            wellRadius: well ? well.r : 40,
            elapsedMs: 0,
            lastUpdateAt: performance.now(),
            destinationReady: false,
          };
        }

        function getGravityWellTeleportLayerScale(layer) {
          const animation = gravityWellTeleportAnimation;
          if (!animation) return 1;
          const sceneElapsedMs = Math.max(
            0,
            animation.elapsedMs -
              GRAVITY_WELL_TELEPORT_PRELUDE_MOVE_MS -
              GRAVITY_WELL_TELEPORT_PRELUDE_GROW_MS,
          );

          const layerIndex = GRAVITY_WELL_TELEPORT_LAYERS.indexOf(layer);
          if (layerIndex < 0) return 1;

          const layerCount = GRAVITY_WELL_TELEPORT_LAYERS.length;
          const suckDuration =
            layerCount * GRAVITY_WELL_TELEPORT_LAYER_DURATION_MS;
          const revealStart = suckDuration + GRAVITY_WELL_TELEPORT_HOLD_MS;
          const revealDuration =
            layerCount * GRAVITY_WELL_TELEPORT_REVEAL_LAYER_DURATION_MS;
          const smoothStep = (value) => value * value * (3 - 2 * value);

          if (sceneElapsedMs < suckDuration) {
            const progress =
              (sceneElapsedMs -
                layerIndex * GRAVITY_WELL_TELEPORT_LAYER_DURATION_MS) /
              GRAVITY_WELL_TELEPORT_LAYER_DURATION_MS;
            if (progress <= 0) return 1;
            if (progress >= 1) return 0;
            return 1 - smoothStep(progress);
          }

          if (sceneElapsedMs < revealStart) return 0;

          const revealProgress =
            (sceneElapsedMs -
              revealStart -
              layerIndex * GRAVITY_WELL_TELEPORT_REVEAL_LAYER_DURATION_MS) /
            GRAVITY_WELL_TELEPORT_REVEAL_LAYER_DURATION_MS;
          if (revealProgress <= 0) return 0;
          if (revealProgress >= 1) return 1;
          return smoothStep(revealProgress);
        }

        function updateGravityWellTeleportAnimation() {
          const animation = gravityWellTeleportAnimation;
          if (!animation) return;

          const now = performance.now();
          animation.elapsedMs += Math.min(
            50,
            Math.max(0, now - animation.lastUpdateAt),
          );
          animation.lastUpdateAt = now;
          const sceneElapsedMs = Math.max(
            0,
            animation.elapsedMs -
              GRAVITY_WELL_TELEPORT_PRELUDE_MOVE_MS -
              GRAVITY_WELL_TELEPORT_PRELUDE_GROW_MS,
          );

          const layerCount = GRAVITY_WELL_TELEPORT_LAYERS.length;
          const suckDuration =
            layerCount * GRAVITY_WELL_TELEPORT_LAYER_DURATION_MS;
          const revealStart = suckDuration + GRAVITY_WELL_TELEPORT_HOLD_MS;
          const animationDuration =
            revealStart +
            layerCount * GRAVITY_WELL_TELEPORT_REVEAL_LAYER_DURATION_MS;

          if (!animation.destinationReady && sceneElapsedMs >= revealStart) {
            animation.destinationReady = true;
            clearWinterCarCrash();
            if (animation.isTutorial) {
              tutorialWellTeleportComplete = true;
              markTutorialAction("wellTeleport");
              generateTutorialLevel();
              resetTutorialPlayer();
            } else {
              currentLevel += animation.levelsAdvanced;
              if (!speedRunMode) lastCheckpoint = currentLevel;
              setLevelDisplay();
              resetPlayerForRun(200);
              player.speedZoneTimer = 0;
              player.speedZoneType = null;
              player.speedZoneMul = 1;
              player.standPlatform = null;
              generateLevel();
              if (speedRunMode) resetSpeedRunGlitchWall();
            }
          }

          if (sceneElapsedMs >= animationDuration) {
            gravityWellTeleportAnimation = null;
            if (animation.isTutorial) {
              showGravityWellTeleportNotice(
                "Tutorial warp! In regular play, this is a 2% chance to jump 5-10 levels.",
              );
            } else {
              showGravityWellTeleportNotice(
                speedRunMode
                  ? `Gravity well warp! Jumped ahead ${animation.levelsAdvanced} levels.`
                  : `Gravity well warp! Jumped ahead ${animation.levelsAdvanced} levels. Checkpoint set at Level ${currentLevel}.`,
              );
            }
          }
        }

        function drawGravityWellTeleportPortal(x, y, radius, elapsedSeconds) {
          ctx.save();
          ctx.translate(x, y);

          const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 1.8);
          glow.addColorStop(0, "rgba(0,0,0,1)");
          glow.addColorStop(0.55, "rgba(10,4,22,0.98)");
          glow.addColorStop(0.78, "rgba(104,67,170,0.75)");
          glow.addColorStop(1, "rgba(120,80,190,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, radius * 1.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#000";
          ctx.beginPath();
          ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowBlur = Math.min(42, radius * 0.4);
          ctx.shadowColor = "#a887f5";
          for (let ring = 0; ring < 3; ring++) {
            const ringRadius = radius * (0.8 + ring * 0.24);
            const rotation = elapsedSeconds * (ring % 2 === 0 ? 1 : -1);
            ctx.strokeStyle = `rgba(190,160,255,${0.75 - ring * 0.16})`;
            ctx.lineWidth = Math.max(1, 2 - ring * 0.35);
            ctx.beginPath();
            ctx.ellipse(
              0,
              0,
              ringRadius,
              ringRadius * (0.54 + ring * 0.08),
              rotation,
              elapsedSeconds * 1.8 + ring,
              elapsedSeconds * 1.8 + ring + Math.PI * 1.35,
            );
            ctx.stroke();
          }
          ctx.restore();
        }

        function drawGravityWellTeleportEffect() {
          const animation = gravityWellTeleportAnimation;
          if (!animation) return;

          const preludeMoveProgress = Math.min(
            1,
            animation.elapsedMs / GRAVITY_WELL_TELEPORT_PRELUDE_MOVE_MS,
          );
          const preludeDuration =
            GRAVITY_WELL_TELEPORT_PRELUDE_MOVE_MS +
            GRAVITY_WELL_TELEPORT_PRELUDE_GROW_MS;
          const smoothStep = (value) => value * value * (3 - 2 * value);
          if (animation.elapsedMs < preludeDuration) {
            const growProgress = smoothStep(
              Math.max(
                0,
                Math.min(
                  1,
                  (animation.elapsedMs -
                    GRAVITY_WELL_TELEPORT_PRELUDE_MOVE_MS) /
                    GRAVITY_WELL_TELEPORT_PRELUDE_GROW_MS,
                ),
              ),
            );
            const moveProgress = smoothStep(preludeMoveProgress);
            const x =
              animation.wellScreenX +
              (canvas.width / 2 - animation.wellScreenX) * moveProgress;
            const y =
              animation.wellScreenY +
              (canvas.height / 2 - animation.wellScreenY) * moveProgress;
            const radius =
              animation.wellRadius + (190 - animation.wellRadius) * growProgress;
            drawGravityWellTeleportPortal(
              x,
              y,
              radius,
              animation.elapsedMs / 1000,
            );
            return;
          }

          const sceneElapsedMs = animation.elapsedMs - preludeDuration;
          const suckDuration =
            GRAVITY_WELL_TELEPORT_LAYERS.length *
            GRAVITY_WELL_TELEPORT_LAYER_DURATION_MS;
          const revealStart = suckDuration + GRAVITY_WELL_TELEPORT_HOLD_MS;
          const revealDuration =
            GRAVITY_WELL_TELEPORT_LAYERS.length *
            GRAVITY_WELL_TELEPORT_REVEAL_LAYER_DURATION_MS;
          const revealProgress = Math.max(
            0,
            Math.min(1, (sceneElapsedMs - revealStart) / revealDuration),
          );
          const opacity = 1 - revealProgress;
          const elapsedSeconds = sceneElapsedMs / 1000;
          const suckProgress = Math.min(1, sceneElapsedMs / suckDuration);
          const radius = 190 - suckProgress * 146;

          if (
            sceneElapsedMs >= suckDuration &&
            sceneElapsedMs < revealStart
          ) {
            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          ctx.save();
          ctx.globalAlpha = opacity;
          drawGravityWellTeleportPortal(
            canvas.width / 2,
            canvas.height / 2,
            radius,
            elapsedSeconds,
          );
          ctx.restore();
        }

        function die() {
          if (player.spaghettified) return;
          if (customLevelActive) {
            shake = 10;
            deathCount++;
            document.getElementById("deaths").textContent = deathCount;
            play.di();
            const loaded = applyCustomLevelToWorld(customLevelDraft);
            resetPlayerForRun(loaded.spawn.y, loaded.spawn.x);
            player.hasShield = false;
            slowTimeTimer = 0;
            updatePowerupStatusUi();
            player.spaghettified = false;
            player.deathScale = 1;
            player.deathRotate = 0;
            player.speedZoneTimer = 0;
            player.speedZoneType = null;
            player.speedZoneMul = 1;
            player.standPlatform = null;
            return;
          }
          // Speed Running Mode: any death instantly shows game over (no respawn)
          if (speedRunMode) {
            showSpeedRunGameOver();
            return;
          }
          
          // Check for "Floor is Lava" achievement (run mode only, magma theme).
          if (!tutorialMode && !speedRunMode && currentTheme === "magma") {
            unlockAchievement("floorIsLava");
          }
          const tutorialExtraLifeStage =
            tutorialMode &&
            tutorialStages[tutorialStageIndex].layout === "extra-life";
          const usedExtraLife =
            (isRunMode() || tutorialExtraLifeStage) && hasExtraLife;
          if (usedExtraLife) {
            hasExtraLife = false;
            updatePowerupStatusUi();
            if (tutorialExtraLifeStage) {
              markTutorialAction("extraLifeUsed");
            }
          }
          
          shake = 15;
          deathCount++;
          document.getElementById("deaths").textContent = deathCount;
          if (!tutorialMode && !usedExtraLife) {
            currentLevel = lastCheckpoint;
          }
          setLevelDisplay();
          play.di();
          container.style.borderColor = "#f44";
          setTimeout(() => (container.style.borderColor = "#333"), 200);
          if (tutorialMode) {
            generateTutorialLevel();
            resetTutorialPlayer();
          } else {
            generateLevel();
            resetPlayerForRun(330);
            if (speedRunMode) resetSpeedRunGlitchWall();
          }
          player.hasShield = false;
          slowTimeTimer = 0;
          updatePowerupStatusUi();
          player.spaghettified = false;
          player.deathScale = 1;
          player.deathRotate = 0;
          player.isBeingRescued = false;
          player.stretchX = 1;
          player.stretchY = 1;
          player.coyoteTime = 0;
          player.jumpBuffer = 0;
          player.speedZoneTimer = 0;
          player.speedZoneType = null;
          player.speedZoneMul = 1;
          player.standPlatform = null;
          if (usedExtraLife) {
            showPowerupNotice(
              tutorialExtraLifeStage
                ? "Extra Life used. You restarted this tutorial stage."
                : `Extra Life used. You restarted Level ${currentLevel}.`,
            );
          }
        }
        function findSafePlatform() {
          let s = platforms;
          let minD = Infinity;
          platforms.forEach((p) => {
            if (!p.isPhase && !p.hasSpike && !p.hasSeeker && !p.isSinking) {
              let d = Math.abs(p.x - player.x);
              if (d < minD) {
                minD = d;
                s = p;
              }
            }
          });
          return s;
        }
        function emitJumpDust() {
          if (currentTheme === "catmodel") {
            for (let i = 0; i < 16; i++) {
              jumpDust.push({
                x: player.x + player.w / 2 + (Math.random() - 0.5) * 10,
                y: player.y + player.h - 1,
                vx: (Math.random() - 0.5) * 1.8,
                vy: -3.2 - Math.random() * 2.4,
                size: 2 + Math.random() * 3,
                alpha: 0.95,
                life: 18 + Math.floor(Math.random() * 12),
                kind: "solFlame",
              });
            }
            return;
          }
          if (currentTheme === "classicrevamped") {
            for (let i = 0; i < 12; i++) {
              jumpDust.push({
                x: player.x + player.w / 2 + (Math.random() - 0.5) * 9,
                y: player.y + player.h,
                vx: (Math.random() - 0.5) * 1.9,
                vy: -3.1 - Math.random() * 1.6,
                size: 1.8 + Math.random() * 2,
                alpha: 0.86,
                life: 18 + Math.floor(Math.random() * 8),
                kind: "classicRevampedDust",
              });
            }
            return;
          }
          if (currentTheme === "neonrailyard") {
            for (let i = 0; i < 14; i++) {
              jumpDust.push({
                x: player.x + player.w / 2 + (Math.random() - 0.5) * 11,
                y: player.y + player.h,
                vx: (Math.random() - 0.5) * 2.1,
                vy: -3.4 - Math.random() * 1.8,
                size: 1.8 + Math.random() * 2.1,
                alpha: 0.9,
                life: 16 + Math.floor(Math.random() * 9),
                kind: "neonSpark",
              });
            }
            return;
          }
          if (currentTheme === "crystalcavern") {
            for (let i = 0; i < 12; i++) {
              jumpDust.push({
                x: player.x + player.w / 2 + (Math.random() - 0.5) * 10,
                y: player.y + player.h,
                vx: (Math.random() - 0.5) * 1.7,
                vy: -3.1 - Math.random() * 1.7,
                size: 2 + Math.random() * 2.2,
                alpha: 0.88,
                life: 20 + Math.floor(Math.random() * 10),
                kind: "crystalShard",
              });
            }
            return;
          }
          if (currentTheme === "clockworkskyforge") {
            for (let i = 0; i < 13; i++) {
              jumpDust.push({
                x: player.x + player.w / 2 + (Math.random() - 0.5) * 12,
                y: player.y + player.h,
                vx: (Math.random() - 0.5) * 1.9,
                vy: -3 - Math.random() * 1.6,
                size: 1.8 + Math.random() * 2,
                alpha: 0.9,
                life: 18 + Math.floor(Math.random() * 10),
                kind: "forgeEmber",
              });
            }
            return;
          }
          for (let i = 0; i < 12; i++) {
            jumpDust.push({
              x: player.x + player.w / 2 + (Math.random() - 0.5) * 8,
              y: player.y + player.h,
              vx: (Math.random() - 0.5) * 2.5,
              vy: -4 - Math.random() * 1.5,
              size: 2 + Math.random() * 2,
              alpha: 0.85,
              life: 18 + Math.floor(Math.random() * 8),
            });
          }
        }

        function emitPlatformChips() {
          for (let i = 0; i < 8; i++) {
            jumpDust.push({
              x: player.x + player.w / 2 + (Math.random() - 0.5) * 12,
              y: player.y + player.h + 2,
              vx: (Math.random() - 0.5) * 3,
              vy: -2 - Math.random() * 2,
              size: 1 + Math.random() * 2,
              alpha: 0.9,
              life: 25 + Math.floor(Math.random() * 10),
            });
          }
        }

        function performJump(useAirJump = false) {
          player.vy = player.jump;
          player.grounded = false;
          player.jumpBuffer = 0;
          if (useAirJump) player.hasAirJump = false;
          markTutorialAction(useAirJump ? "doubleJump" : "jump");

          // Count only run-mode jumps (exclude tutorial and speedrun achievements).
          if (!tutorialMode && !speedRunMode) {
            totalRunModeJumps++;
            localStorage.setItem("void_total_run_jumps", String(totalRunModeJumps));
            if (totalRunModeJumps >= 500) {
              unlockAchievement("spacebarCrusher");
            }

            if (!noMoveStartMoved) {
              noMoveStartJumpCount++;
              if (noMoveStartJumpCount >= 50) {
                unlockAchievement("isThisThingOn");
              }
            }
          }

          play.jp();
          player.stretchX = 0.6;
          player.stretchY = 1.4;
          emitJumpDust();
        }

        function win() {
          clearWinterCarCrash();
          if (customLevelActive) {
            play.wn();
            cpNotif.textContent = "Custom Level Complete!";
            cpNotif.style.opacity = "1";
            running = false;
            setTimeout(() => {
              cpNotif.textContent = "Checkpoint Reached";
              cpNotif.style.opacity = "0";
              if (makerMode) {
                makerTesting = false;
                customLevelActive = false;
                playingSharedLevel = false;
                document.getElementById("makerStopTestBtn").style.display = "none";
                setTopControlsVisible(false);
                running = false;
                updateHudModeUi();
                updateMakerUi();
              } else {
                returnToStartMenu();
              }
            }, 1500);
            return;
          }
          if (tutorialMode) {
            if (tutorialStageIndex < tutorialStages.length - 1) {
              play.cp();
              tutorialWellTeleportComplete = false;
              tutorialStageIndex++;
              tutorialActions.clear();
              clearPowerupInventory();
              generateTutorialLevel();
              resetTutorialPlayer();
              return;
            }
            running = false;
            play.cp();
            const prevText = cpNotif.textContent;
            cpNotif.textContent = "Tutorial Complete! Showing settings + notes next...";
            cpNotif.style.opacity = "1";
            container.style.borderColor = "#0f0";
            container.style.boxShadow = "0 0 30px #0f0";
            setTimeout(() => {
              container.style.borderColor = "#333";
              container.style.boxShadow = "none";
              cpNotif.style.opacity = "0";
              cpNotif.textContent = prevText;
              tutorialMode = false;
              setTutorialUiVisible(false);
              runPostTutorialSettingsTour();
            }, 2200);
            return;
          }
          currentLevel++;
          setLevelDisplay();
          // Check if speed run mode reached level 100
          if (speedRunMode && currentLevel > 100) {
            const elapsedTime = Date.now() - speedRunStartTime;
            play.wn();
            const prevText = cpNotif.textContent;
            cpNotif.textContent = `Speed Run Complete! Final Time: ${formatSpeedRunTime(elapsedTime)}`;
            cpNotif.style.opacity = "1";
            container.style.borderColor = "#f44";
            container.style.boxShadow = "0 0 30px #f44";
            running = false;
            setTimeout(() => {
              container.style.borderColor = "#333";
              container.style.boxShadow = "none";
              cpNotif.style.opacity = "0";
              cpNotif.textContent = prevText;
              speedRunMode = false;
              document.getElementById("speedRunTimer").classList.remove("active");
              returnToStartMenu();
            }, 3500);
            return;
          }
          for (let i = 0; i < 30; i++)
            winParticles.push({
              x: goal.x + goal.w / 2,
              y: goal.y + goal.h / 2,
              vx: (Math.random() - 0.5) * 12,
              vy: (Math.random() - 0.5) * 12,
              l: 40,
            });
          // Skip checkpoint logic in speed run mode
          if (!speedRunMode && currentLevel % 5 === 0) {
            lastCheckpoint = currentLevel;
            play.cp();
            flashAlpha = 0.5;
            cpNotif.style.opacity = "1";
            container.style.borderColor = "#0f0";
            container.style.boxShadow = "0 0 30px #0f0";
            setTimeout(() => {
              container.style.borderColor = "#333";
              container.style.boxShadow = "none";
              cpNotif.style.opacity = "0";
            }, 1500);
          } else play.wn();
          if (!cheatsUsed) {
            if (speedRunMode && currentLevel > speedRunBestLevel) {
              speedRunBestLevel = currentLevel;
              localStorage.setItem("core_speedrun_best_level_v1", speedRunBestLevel);
              updateBestLevelUi();
            } else if (!speedRunMode && currentLevel > bestLevel) {
              bestLevel = currentLevel;
              localStorage.setItem("core_best_v20", bestLevel);
              updateBestLevelUi();
            }
          }
          if (!tutorialMode && !speedRunMode && speedDemonRunHeldThisLevel) {
            speedDemonLevelCount++;
            localStorage.setItem(
              "void_speed_demon_level_count",
              String(speedDemonLevelCount)
            );
            if (speedDemonLevelCount >= 10) {
              unlockAchievement("speedDemon");
            }
          }
          resetPlayerForRun(200);
          player.x = 50;
          player.y = 200;
          player.vx = 0;
          player.vy = 0;
          player.invincibleTimer = 0;
          player.isBeingRescued = false;
          player.speedZoneTimer = 0;
          player.speedZoneType = null;
          player.speedZoneMul = 1;
          player.standPlatform = null;
          generateLevel();
          if (speedRunMode) {
            resetSpeedRunGlitchWall();
          }
        }

        function resetSpeedRunGlitchWall() {
          speedRunGlitchWallX = -260;
          speedRunGlitchWallSpeed = 0.78 + Math.min(1.05, currentLevel * 0.02);
        }

        // Main game simulation, runs every frame before draw()
        function update() {
          if (gravityWellTeleportAnimation) {
            if (running && !isPaused) updateGravityWellTeleportAnimation();
            return;
          }
          if (!running || isPaused) return;
          if (makerMode && !makerTesting) return;
          frameCount++;
          const worldMotionScale = slowTimeTimer > 0 ? 0.5 : 1;
          if (slowTimeTimer > 0) slowTimeTimer--;
          updatePowerupStatusUi();
          if (currentTheme === "winter") {
            if (winterCrashCooldown > 0) winterCrashCooldown--;
            if (winterCrashWorldX !== null) {
              winterCrashAge++;
              const crashScreenX = winterCrashWorldX - (player.x - 150) * 0.56;
              if (
                winterCrashAge >= winterCrashIgnitionFrames + winterCrashBurnFrames ||
                crashScreenX < -100 ||
                crashScreenX > canvas.width + 100
              ) {
                clearWinterCarCrash();
              }
            }
            winterCrashCheckTimer--;
            if (winterCrashCheckTimer <= 0) {
              winterCrashCheckTimer = 180 + Math.floor(Math.random() * 181);
              if (
                winterCrashWorldX === null &&
                winterCrashCooldown <= 0 &&
                Math.random() < 0.035
              ) {
                triggerWinterCarCrash();
              }
            }
          }
          if (shake > 0) shake *= 0.9;
          if (flashAlpha > 0) flashAlpha -= 0.02;
          player.stretchX += (1 - player.stretchX) * 0.15;
          player.stretchY += (1 - player.stretchY) * 0.15;
          // Update speed run timer display
          if (speedRunMode && !speedRunGameOverMode) {
            const elapsedTime = Date.now() - speedRunStartTime;
            document.getElementById("speedRunTimer").textContent = formatSpeedRunTime(elapsedTime);
            speedRunGlitchWallX += speedRunGlitchWallSpeed * worldMotionScale;
            if (
              player.x + player.w > speedRunGlitchWallX &&
              player.x < speedRunGlitchWallX + speedRunGlitchWallW
            ) {
              showSpeedRunGameOver();
              return;
            }
          }
          for (let i = winParticles.length - 1; i >= 0; i--) {
            let p = winParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.l--;
            if (p.l <= 0) winParticles.splice(i, 1);
          }
          if (player.isBeingRescued) {
            let tX =
                player.rescueTarget.x +
                player.rescueTarget.w / 2 -
                player.w / 2,
              tY = player.rescueTarget.y - player.h - 5;
            player.x += (tX - player.x) * 0.08;
            player.y += (tY - player.y) * 0.08;
            if (Math.abs(player.x - tX) < 5 && Math.abs(player.y - tY) < 5) {
              player.isBeingRescued = false;
              player.vx = 0;
              player.vy = 0;
              player.invincibleTimer = 60;
            }
            return;
          }
          if (player.invincibleTimer > 0) player.invincibleTimer--;
          if (player.spaghettified) {
            player.deathScale *= 0.96;
            player.deathRotate += 0.15;
            if (player.deathScale < 0.05) {
              player.spaghettified = false;
              die();
            }
            return;
          }
          if (adminFlyEnabled) {
            const horizontalInput =
              (keys["ArrowRight"] || keys["KeyD"] ? 1 : 0) -
              (keys["ArrowLeft"] || keys["KeyA"] ? 1 : 0);
            const verticalInput =
              (keys["ArrowDown"] || keys["KeyS"] ? 1 : 0) -
              (keys["ArrowUp"] || keys["KeyW"] || keys["Space"] ? 1 : 0);
            const flySpeed =
              player.speed * (keys["ShiftLeft"] || keys["ShiftRight"] ? 2 : 1);
            player.x = Math.max(0, player.x + horizontalInput * flySpeed);
            player.y = Math.max(
              0,
              Math.min(
                canvas.height - player.h,
                player.y + verticalInput * flySpeed,
              ),
            );
            player.vx = horizontalInput * flySpeed;
            player.vy = verticalInput * flySpeed;
            player.grounded = false;
            player.standPlatform = null;
            return;
          }
          if (keys["ShiftLeft"] || keys["ShiftRight"] || player.dashTimer > 0) {
            player.trail.push({ x: player.x, y: player.y });
          if (player.trail.length > 12) player.trail.shift();
          } else {
            player.trail = [];
          }
          let activeSpeedZone = null;
          for (let p of platforms) {
            if (!p.hasSpeedZone) continue;
            const zoneX = p.x + p.speedZoneX;
            if (
              player.x + player.w > zoneX &&
              player.x < zoneX + p.speedZoneW &&
              player.y + player.h >= p.y - 6 &&
              player.y + player.h <= p.y + p.h + 8
            ) {
              activeSpeedZone = p;
              break;
            }
          }
          if (activeSpeedZone) {
            if (activeSpeedZone.speedZoneType === "boost") {
              markTutorialAction("boostZone");
            } else if (activeSpeedZone.speedZoneType === "slow") {
              markTutorialAction("slowZone");
            }
            if (player.speedZoneType === activeSpeedZone.speedZoneType) {
              player.speedZoneTimer = Math.max(
                player.speedZoneTimer,
                activeSpeedZone.speedZoneDuration,
              );
            } else {
              player.speedZoneTimer = activeSpeedZone.speedZoneDuration;
            }
            player.speedZoneType = activeSpeedZone.speedZoneType;
            player.speedZoneMul = activeSpeedZone.speedZoneMul;
          }
          if (player.speedZoneTimer > 0) {
            player.speedZoneTimer--;
          } else {
            player.speedZoneType = null;
            player.speedZoneMul = 1;
          }

          if (!(keys["ShiftLeft"] || keys["ShiftRight"])) {
            speedDemonRunHeldThisLevel = false;
          }
          
          // Handle dash cooldown and duration
          if (player.dashCooldown > 0) player.dashCooldown--;
          if (player.dashTimer > 0) {
            player.dashTimer--;
            if (player.dashTimer === 0) {
              player.dashCooldown = 90; // 1.5 second cooldown at 60fps
            }
          }
          
          // Check for dash input (Q key) using edge detection so dash only triggers on a fresh press
          const dashKeyDown = !!keys["KeyQ"];
          const dashPressed = dashKeyDown && !player.dashHeld;
          player.dashHeld = dashKeyDown;
          if (dashPressed && player.dashCooldown === 0 && player.dashTimer === 0) {
            markTutorialAction("dash");
            player.dashTimer = player.dashDuration;
            // Determine dash direction based on current momentum or input
            let dashDir = player.momentumX !== 0 ? Math.sign(player.momentumX) : 
                         ((keys["ArrowRight"] || keys["KeyD"] ? 1 : 0) - (keys["ArrowLeft"] || keys["KeyA"] ? 1 : 0));
            if (dashDir === 0) dashDir = 1; // Default to right if no direction
            
            // Increase dash speed if sprinting
            let currentDashSpeed = player.dashSpeed;
            if (keys["ShiftLeft"] || keys["ShiftRight"]) {
              currentDashSpeed *= 1.5; // 50% faster when sprinting
            }
            player.currentDashSpeed = currentDashSpeed;
            
            player.vx = dashDir * currentDashSpeed;
            player.vy = 0; // Reset vertical velocity for cleaner dash
            play.dash();
            // Add dash trail effect
            player.trail.push({ x: player.x, y: player.y });
            if (player.trail.length > 12) player.trail.shift();
          }
          
          let s =
            keys["ShiftLeft"] || keys["ShiftRight"]
              ? player.runSpeed
              : player.speed;
          s *= player.speedZoneMul;
          let inputDir =
            (keys["ArrowRight"] || keys["KeyD"] ? 1 : 0) -
            (keys["ArrowLeft"] || keys["KeyA"] ? 1 : 0);
          if (inputDir !== 0) {
            markTutorialAction("move");
            if (keys["ShiftLeft"] || keys["ShiftRight"]) {
              markTutorialAction("run");
            }
            noMoveStartMoved = true;
            player.momentumX += inputDir * 0.6;
            player.momentumX = Math.max(-s, Math.min(s, player.momentumX));
          } else {
            player.momentumX *= 0.8;
            if (Math.abs(player.momentumX) < 0.03) player.momentumX = 0;
          }
          
          // Apply dash velocity or normal momentum
          if (player.dashTimer > 0) {
            // During dash, maintain dash velocity
            player.vx = Math.sign(player.vx) * player.currentDashSpeed;
          } else {
            player.vx = player.momentumX;
          }
          
          player.vy += 0.6;
          let dead = false,
            suckedIn = false,
            wellTeleportRequested = false,
            teleportWell = null;
          const wellsInRange = new Set();
          const wellsAtTeleportCore = new Set();
          wells.forEach((w) => {
            let dx = w.x - (player.x + 10),
              dy = w.y - (player.y + 10),
              dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < w.r) {
              wellsInRange.add(w);
              if (dist < GRAVITY_WELL_TELEPORT_CORE_RADIUS) {
                wellsAtTeleportCore.add(w);
              }
              if (
                dist < GRAVITY_WELL_TELEPORT_CORE_RADIUS &&
                !playerWellsAtTeleportCore.has(w) &&
                !wellTeleportRequested
              ) {
                const tutorialTeleportDemo =
                  tutorialMode &&
                  tutorialStages[tutorialStageIndex].layout === "gravity-well-teleport" &&
                  !tutorialWellTeleportComplete;
                const randomTeleportAllowed =
                  !tutorialMode &&
                  !customLevelActive &&
                  (!speedRunMode ||
                    currentLevel <=
                      100 - GRAVITY_WELL_TELEPORT_MIN_LEVELS);
                if (tutorialTeleportDemo || (w.isTestWell && randomTeleportAllowed)) {
                  wellTeleportRequested = true;
                        teleportWell = w;
                } else if (
                  randomTeleportAllowed &&
                  Math.random() < GRAVITY_WELL_TELEPORT_CHANCE
                ) {
                  wellTeleportRequested = true;
                        teleportWell = w;
                }
              }
              markTutorialAction("gravityWell");
              let f = (1 - dist / w.r) * 1.1 * worldMotionScale;
              player.vx += (dx / dist) * f;
              player.vy += (dy / dist) * f;
              if (w.core > 0 && dist < w.core) {
                if (player.hasShield) {
                  player.hasShield = false;
                  player.invincibleTimer = 120;
                  player.vy = -16;
                  play.di();
                } else if (
                  player.invincibleTimer <= 0 &&
                  !infiniteInvincibility
                ) {
                  suckedIn = true;
                  dead = true;
                }
              }
            }
          });
          playerWellsInRange.clear();
          wellsInRange.forEach((w) => playerWellsInRange.add(w));
          playerWellsAtTeleportCore.clear();
          wellsAtTeleportCore.forEach((w) =>
            playerWellsAtTeleportCore.add(w),
          );
          if (wellTeleportRequested) {
            if (tutorialMode) {
              teleportFromTutorialWell(teleportWell);
            } else {
              teleportForwardFromGravityWell(teleportWell);
            }
            return;
          }
          if (player.grounded) player.coyoteTime = 6;
          else if (player.coyoteTime > 0) player.coyoteTime--;
          const jumpPressed =
            keys["ArrowUp"] || keys["KeyW"] || keys["Space"];
          if (jumpPressed && !player.jumpHeld) player.jumpBuffer = 6;
          else if (player.jumpBuffer > 0) player.jumpBuffer--;
          player.jumpHeld = jumpPressed;
          if (player.jumpBuffer > 0 && player.coyoteTime > 0) {
            player.coyoteTime = 0;
            // Cancel dash if jumping from ground
            if (player.dashTimer > 0) {
              player.dashTimer = 0;
              player.dashCooldown = 90; // Reset cooldown when canceling dash with jump
            }
            performJump(false);
          } else if (player.jumpBuffer > 0 && player.hasAirJump && player.coyoteTime === 0) {
            // Cancel dash if using air jump
            if (player.dashTimer > 0) {
              player.dashTimer = 0;
              player.dashCooldown = 90; // Reset cooldown when canceling dash with jump
            }
            performJump(true);
          }
          hazards.forEach((h) => {
            if (h.type === "lava") {
              if (!h.warned && h.rising && h.h < 10) {
                h.warned = true;
                sfx(270, "sawtooth", 0.07, 0.11, 240);
              }
              if (h.h >= h.maxH && h.rising) {
                h.h = h.maxH;
                h.hold = (h.hold || 0) + worldMotionScale;
                if (h.hold >= h.holdMax) {
                  h.rising = false;
                  h.hold = 0;
                }
              } else if (h.h <= 0 && !h.rising) {
                h.h = 0;
                h.hold = (h.hold || 0) + worldMotionScale;
                if (h.hold >= h.holdMax) {
                  h.rising = true;
                  h.hold = 0;
                  h.warned = false;
                }
              } else {
                h.h += (h.rising ? h.speed : -h.speed) * worldMotionScale;
                h.h = Math.max(0, Math.min(h.maxH, h.h));
              }
              h.y = 400 - h.h;

              // emit rim particles while active
              if (h.h > 10 && currentTheme !== "winter" && Math.random() < 0.35) {
                const lavaFx = getLavaFx(currentTheme);
                lavaParticles.push({
                  x: h.x + Math.random() * h.w,
                  y: h.y,
                  vx: (Math.random() - 0.5) * 0.6,
                  vy: -1 - Math.random() * 0.8,
                  life: 24 + Math.floor(Math.random() * 12),
                  size: 1 + Math.random() * 2,
                  tintMix: Math.random(),
                  particleA: lavaFx.particleA,
                  particleB: lavaFx.particleB,
                  style: lavaFx.particleStyle,
                });
              }
            } else if (h.type === "seeker") {
              h.x += (h.speed || 2.2) * (h.dir || 1) * worldMotionScale;
              if (h.x >= h.maxX) {
                h.x = h.maxX;
                h.dir = -1;
              } else if (h.x <= h.minX) {
                h.x = h.minX;
                h.dir = 1;
              }
            } else if (h.r) {
              h.sy += h.s * h.dir * worldMotionScale;
              if (h.sy > h.r || h.sy < 50) h.dir *= -1;
              h.y = h.sy;
            }
          });
          let nX = player.x + player.vx,
            nY = player.y + player.vy;
          let wasGrounded = player.grounded;
          player.grounded = false;
          let maxPlatformDelta = 0;
          platforms.forEach((p) => {
            p.isSolidNow = !p.isPhase || frameCount % 300 < 240;
            let dX = 0;
            let dY = 0;
            const oY = p.y;
            if (p.moveRange > 0) {
              let oX = p.x;
              p.x += p.moveSpeed * p.moveDir * worldMotionScale;
              if (p.x > p.startX + p.moveRange || p.x < p.startX - p.moveRange)
                p.moveDir *= -1;
              dX = p.x - oX;
            }
            if (p.isSinking && p.isTouched) p.y += 2.5 * worldMotionScale;
            dY = p.y - oY;
            p.deltaX = dX;
            p.deltaY = dY;
            maxPlatformDelta = Math.max(
              maxPlatformDelta,
              Math.abs(dX),
              Math.abs(dY),
            );
            if (p.hasSeeker) {
              p.seekerX += 2.5 * p.seekerDir * worldMotionScale;
              if (p.seekerX > p.w - p.seekerW || p.seekerX < 0) p.seekerDir *= -1;
            }
          });

          // Sub-steps reduce tunneling and improve corner handling.
          const steps = Math.max(
            1,
            Math.ceil(
              Math.max(Math.abs(player.vx), Math.abs(player.vy), maxPlatformDelta) /
                8,
            ),
          );
          const stepX = player.vx / steps;
          const stepY = player.vy / steps;
          let resolvedX = player.x;
          let resolvedY = player.y;
          let inheritedLandingMove = false;

          // Carry player with moving platforms when standing on top.
          if (wasGrounded && player.vy >= 0) {
            let carryPlatform = null;
            if (
              player.standPlatform &&
              player.standPlatform.isSolidNow &&
              platforms.includes(player.standPlatform)
            ) {
              carryPlatform = player.standPlatform;
            } else {
              for (let p of platforms) {
                if (!p.isSolidNow) continue;
                if (
                  Math.abs(player.y + player.h - p.y) < 10 &&
                  player.x + player.w > p.x + 1 &&
                  player.x < p.x + p.w - 1
                ) {
                  carryPlatform = p;
                  break;
                }
              }
            }
            if (carryPlatform) {
              if (
                carryPlatform.moveRange > 0 &&
                ((carryPlatform.deltaX || 0) !== 0 ||
                  (carryPlatform.deltaY || 0) !== 0)
              ) {
                markTutorialAction("movingPlatform");
              }
              resolvedX += carryPlatform.deltaX || 0;
              resolvedY += carryPlatform.deltaY || 0;
            }
          }

          for (let i = 0; i < steps; i++) {
            let nextX = resolvedX + stepX;
            for (let p of platforms) {
              if (!p.isSolidNow) continue;
              if (
                nextX < p.x + p.w &&
                nextX + player.w > p.x &&
                resolvedY < p.y + p.h &&
                resolvedY + player.h > p.y
              ) {
                if (stepX > 0) {
                  nextX = p.x - player.w;
                } else if (stepX < 0) {
                  nextX = p.x + p.w;
                } else {
                  // Resolve stationary penetrations (e.g., platform moving into player).
                  const pushLeft = p.x - player.w - nextX;
                  const pushRight = p.x + p.w - nextX;
                  nextX +=
                    Math.abs(pushLeft) <= Math.abs(pushRight)
                      ? pushLeft
                      : pushRight;
                }
                player.vx = 0;
                player.momentumX = 0;
              }
            }
            resolvedX = nextX;

            let nextY = resolvedY + stepY;
            for (let p of platforms) {
              if (!p.isSolidNow) continue;
              if (
                resolvedX < p.x + p.w &&
                resolvedX + player.w > p.x &&
                nextY < p.y + p.h &&
                nextY + player.h > p.y
              ) {
                if (stepY >= 0 && resolvedY + player.h <= p.y + 1) {
                  nextY = p.y - player.h;
                  player.vy = 0;
                  player.grounded = true;
                  player.hasAirJump = true; // restore air jump on landing
                  if (!wasGrounded && !inheritedLandingMove && p.deltaX) {
                    resolvedX += p.deltaX;
                    resolvedY += p.deltaY || 0;
                    inheritedLandingMove = true;
                  }
                  if (p.isSinking) {
                    p.isTouched = true;
                    markTutorialAction("sinkingPlatform");
                  }
                  if (p.isPhase) markTutorialAction("phasePlatform");
                  player.standPlatform = p;
                  if (!wasGrounded) {
                    player.stretchX = 1.5;
                    player.stretchY = 0.5;
                  }
                } else if (stepY < 0 && resolvedY >= p.y + p.h - 1) {
                  nextY = p.y + p.h;
                  player.vy = 0;
                }
              }
            }
            resolvedY = nextY;
          }

          nX = resolvedX;
          nY = resolvedY;

          updateDroppedPowerups();
          const activePowerupItems = getActivePowerupItems();
          for (const s of activePowerupItems) {
            if (!s || s.collected) continue;
            if (
              nX < s.x + s.w &&
              nX + player.w > s.x &&
              nY < s.y + s.h &&
              nY + player.h > s.y
            ) {
              const powerupType = s.type || "shield";
              if (hasActivePowerup()) {
                if (!storePowerup(powerupType)) continue;
                showPowerupNotice(
                  `${getPowerupDisplayName(powerupType)} stored in the box. Press F to drop it.`,
                );
              } else {
                if (!activatePowerup(powerupType)) continue;
              }
              s.collected = true;
              if (s.isDropped) {
                droppedPowerupItems.splice(droppedPowerupItems.indexOf(s), 1);
                markTutorialAction("recoverPowerup");
              }
              play.wn();
              break;
            }
          }
          if (player.invincibleTimer <= 0 && !dead && !infiniteInvincibility) {
            for (let h of hazards) {
              if (
                nX < h.x + h.w &&
                nX + player.w > h.x &&
                nY < h.y + h.h &&
                nY + player.h > h.y
              ) {
                dead = true;
                break;
              }
            }
            for (let p of platforms) {
              if (p.hasSpike || p.hasSeeker) {
                let sx = p.hasSpike ? p.x + p.spikeX : p.x + p.seekerX;
                let sw = p.hasSpike ? p.spikeW : p.seekerW;
                let sh = p.hasSpike ? p.spikeH : p.seekerH;
                if (
                  nX + player.w > sx &&
                  nX < sx + sw &&
                  nY + player.h > p.y - sh &&
                  nY < p.y
                ) {
                  dead = true;
                  break;
                }
              }
            }
          }
          if (nY > 400) {
            if (player.hasShield || infiniteInvincibility) {
              player.hasShield = false;
              player.isBeingRescued = true;
              player.rescueTarget = findSafePlatform();
              play.grab();
              return;
            } else {
              die();
              return;
            }
          }
          if (dead) {
            if (player.hasShield && !suckedIn) {
              player.hasShield = false;
              player.invincibleTimer = 120;
              player.vy = -8;
              play.di();
            } else if (suckedIn) {
              player.spaghettified = true;
              play.well();
              return;
            } else {
              die();
              return;
            }
          }
          const previousPlayerX = player.x;
          player.x = nX;
          player.y = nY;
          for (const p of platforms) {
            if (!p.hasFakeHazard) continue;
            const fakeLeft = p.x + p.fakeX;
            const fakeRight = fakeLeft + p.fakeW;
            const fakeTop = p.y - p.fakeH;
            const playerLeft = Math.min(previousPlayerX, player.x);
            const playerRight = Math.max(
              previousPlayerX + player.w,
              player.x + player.w,
            );
            if (
              playerRight > fakeLeft &&
              playerLeft < fakeRight &&
              player.y + player.h > fakeTop &&
              player.y < p.y
            ) {
              awardGhostObstaclePowerup(p);
            }
          }
          if (Math.abs(player.x - noMoveStartX) > 1.5) {
            noMoveStartMoved = true;
          }
          if (tutorialMode) {
            for (const p of platforms) {
              if (
                p.hasSpike &&
                player.x > p.x + p.spikeX + p.spikeW
              ) {
                markTutorialAction("spikeClear");
              }
              if (p.hasSeeker && player.x > p.x + p.w) {
                markTutorialAction("seekerClear");
              }
              if (
                p.isSinking &&
                tutorialActions.has("sinkingPlatform") &&
                inputDir !== 0 &&
                player.x > p.x + p.w
              ) {
                markTutorialAction("sinkingEscape");
              }
              if (
                p.hasFakeHazard &&
                player.x > p.x + p.fakeX + p.fakeW
              ) {
                markTutorialAction("fakeHazard");
              }
            }
            for (const hazard of hazards) {
              if (hazard.type === "lava" && player.x > hazard.x + hazard.w) {
                markTutorialAction("lavaClear");
              }
            }
            if (tutorialActions.has("gravityWell") && inputDir !== 0) {
              const stillInsideWell = wells.some((well) => {
                const dx = well.x - (player.x + 10);
                const dy = well.y - (player.y + 10);
                return Math.sqrt(dx * dx + dy * dy) < well.r;
              });
              if (!stillInsideWell) markTutorialAction("wellEscape");
            }
          }
          if (tutorialMode) updateTutorialHint();
          if (player.grounded) player.hasAirJump = true; // always restore while touching ground
          if (!player.grounded) player.standPlatform = null;
          if (!wasGrounded && player.grounded) {
            if (currentTheme === "pirate") {
              emitPlatformChips();
            } else {
              emitJumpDust();
            }
          }
          if (
            player.x + player.w > goal.x &&
            player.x < goal.x + goal.w &&
            player.y + player.h > goal.y &&
            player.y < goal.y + goal.h
          ) {
            if (tutorialMode) {
              const missingActions = getTutorialMissingActions();
              if (missingActions.length) {
                const hint =
                  `Try ${missingActions.map((action) => tutorialActionLabels[action]).join(", ")} ` +
                  "before reaching the exit.";
                tutorialHintText = hint;
                tutorialHintEl.textContent = hint;
                return;
              }
            }
            win();
            return;
          }
        }
        // Render player sprite/shape based on current theme and status effects (shield, rescue, spaghettified)
        function drawPlayer(x, y, c) {
          ctx.save();
          ctx.translate(x + player.w / 2, y + player.h);
          ctx.scale(player.stretchX, player.stretchY);
          ctx.translate(-(x + player.w / 2), -(y + player.h));
          if (player.spaghettified) {
            let tw = wells.find((w) => Math.abs(w.x - (player.x + 10)) < w.r);
            if (tw) {
              let camX = player.x - 150;
              ctx.translate(tw.x - camX, tw.y);
              ctx.rotate(player.deathRotate);
              ctx.scale(player.deathScale, player.deathScale * 3);
              x = -10;
              y = -10;
            }
          }
          if (player.invincibleTimer > 0 || infiniteInvincibility) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#fff";
            ctx.globalAlpha = 0.5 + Math.sin(frameCount / 5) * 0.3;
          }
          if (player.isBeingRescued) {
            ctx.fillStyle = "#e0ac69";
            let hX = x - 5,
              hY = y - 5;
            ctx.fillRect(hX + 10, hY + 25, 10, 20);
            ctx.fillRect(hX + 2, hY + 10, 26, 15);
            ctx.fillStyle = "#d29958";
            ctx.fillRect(hX - 2, hY + 15, 6, 6);
            ctx.fillRect(hX + 4, hY - 4, 4, 14);
            ctx.fillRect(hX + 10, hY - 8, 4, 18);
            ctx.fillRect(hX + 16, hY - 6, 4, 16);
            ctx.fillRect(hX + 22, hY, 4, 10);
          }
          if (currentTheme === "winter") {
            const ribbonWidth = Math.max(3, player.w * 0.18);
            ctx.fillStyle = "#bb354b";
            ctx.fillRect(x + 1, y + 4, player.w - 2, player.h - 5);
            ctx.fillStyle = "#d96a73";
            ctx.fillRect(x + 3, y + 6, player.w - 6, 2);
            ctx.fillStyle = "#ffd66b";
            ctx.fillRect(
              x + player.w / 2 - ribbonWidth / 2,
              y + 3,
              ribbonWidth,
              player.h - 4,
            );
            ctx.fillRect(x + 1, y + 9, player.w - 2, 3);
            ctx.fillStyle = "#a52c42";
            ctx.fillRect(x, y + 2, player.w, 4);
            ctx.strokeStyle = "#e9c873";
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 2.5, player.w - 1, 4);
            ctx.fillStyle = "#ffd66b";
            ctx.beginPath();
            ctx.ellipse(x + player.w * 0.38, y + 1, player.w * 0.16, 2, -0.5, 0, Math.PI * 2);
            ctx.ellipse(x + player.w * 0.62, y + 1, player.w * 0.16, 2, 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(x + player.w / 2 - 1.5, y - 1, 3, 4);
          } else if (simpleBackgroundMode) {
            ctx.fillStyle = SIMPLE_THEME_PLAYER_COLORS[currentTheme] || c;
            ctx.fillRect(x, y, player.w, player.h);
            ctx.strokeStyle = "rgba(255,255,255,0.35)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 0.75, y + 0.75, player.w - 1.5, player.h - 1.5);
            ctx.fillStyle = "rgba(255,255,255,0.22)";
            ctx.fillRect(x + 2, y + 2, player.w - 4, 3);
          } else if (currentTheme === "moony") {
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(x + 10, y + 10, 10, 0, Math.PI * 2);
            ctx.fill();
          } else if (currentTheme === "sunny") {
            ctx.fillStyle = c;
            const cX = x + 10,
              cY = y + 10;
            ctx.beginPath();
            ctx.arc(cX, cY, 7, 0, Math.PI * 2);
            ctx.fill();
            for (let i = 0; i < 8; i++) {
              ctx.beginPath();
              let a = (i / 8) * (Math.PI * 2);
              ctx.moveTo(cX + Math.cos(a) * 7, cY + Math.sin(a) * 7);
              ctx.lineTo(cX + Math.cos(a) * 11, cY + Math.sin(a) * 11);
              ctx.lineWidth = 2;
              ctx.strokeStyle = c;
              ctx.stroke();
            }
          } else if (currentTheme === "toybox") {
            ctx.fillStyle = c;
            ctx.fillRect(x + 2, y + 6, 16, 14);
            ctx.fillRect(x + 5, y + 1, 10, 5);
            ctx.fillRect(x + 9, y, 2, 2);
            ctx.fillStyle = "#fff";
            ctx.fillRect(x + 7, y + 2, 2, 2);
            ctx.fillRect(x + 11, y + 2, 2, 2);
          } else if (currentTheme === "deepsea") {
            ctx.fillStyle = c;
            ctx.fillRect(x, y + 5, 20, 12);
            ctx.fillRect(x + 12, y + 1, 2, 4);
            ctx.fillRect(x + 12, y + 1, 4, 2);
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(x + 8, y + 11, 3, 0, Math.PI * 2);
            ctx.fill();
          } else if (currentTheme === "glitchworld") {
            const jitterX = Math.sin(frameCount * 0.25 + y) * 1.3;
            const jitterY = Math.cos(frameCount * 0.18 + x) * 0.9;
            ctx.fillStyle = c;
            ctx.fillRect(x - 1 + jitterX, y + jitterY, 22, 20);
            ctx.save();
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = "#ff3bb5";
            ctx.fillRect(x - 3 + jitterX, y + 2 + jitterY, 20, 16);
            ctx.fillStyle = "#52e3ff";
            ctx.fillRect(x + 2 + jitterX, y - 2 + jitterY, 16, 16);
            ctx.restore();
            ctx.fillStyle = "#0a0a14";
            ctx.fillRect(x + 6 + jitterX, y + 6 + jitterY, 8, 8);
          } else if (currentTheme === "easter") {
            // Classic cube body with bunny ears and a small basket.
            ctx.fillStyle = c;
            ctx.fillRect(x, y, player.w, player.h);

            // Bunny ears.
            ctx.fillStyle = "#fff";
            ctx.fillRect(x + 4, y - 10, 4, 10);
            ctx.fillRect(x + 12, y - 10, 4, 10);
            ctx.fillStyle = "#ffb7d8";
            ctx.fillRect(x + 5, y - 8, 2, 7);
            ctx.fillRect(x + 13, y - 8, 2, 7);

            // Basket held in front.
            ctx.fillStyle = "#9c6a3a";
            ctx.fillRect(x + 11, y + 9, 9, 7);
            ctx.strokeStyle = "#74471f";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x + 15.5, y + 9, 4, Math.PI, 0);
            ctx.stroke();
            ctx.fillStyle = "#ffd27f";
            ctx.fillRect(x + 12, y + 11, 2, 2);
            ctx.fillStyle = "#9de4c9";
            ctx.fillRect(x + 15, y + 12, 2, 2);
          } else if (currentTheme === "strawberry") {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.moveTo(x + player.w / 2, y + player.h);
            ctx.bezierCurveTo(
              x - 1,
              y + player.h * 0.62,
              x,
              y + 3,
              x + player.w / 2,
              y + 4,
            );
            ctx.bezierCurveTo(
              x + player.w + 1,
              y + 3,
              x + player.w + 1,
              y + player.h * 0.62,
              x + player.w / 2,
              y + player.h,
            );
            ctx.fill();
            ctx.strokeStyle = "#a82243";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = "#78bd56";
            ctx.beginPath();
            ctx.moveTo(x + 2, y + 5);
            ctx.lineTo(x + 6, y + 1);
            ctx.lineTo(x + 10, y + 4);
            ctx.lineTo(x + 14, y + 1);
            ctx.lineTo(x + 18, y + 5);
            ctx.lineTo(x + 15, y + 7);
            ctx.lineTo(x + 5, y + 7);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#ffe8a3";
            for (const seed of [
              [6, 10],
              [14, 10],
              [9, 14],
              [15, 16],
              [6, 17],
            ]) {
              ctx.beginPath();
              ctx.ellipse(x + seed[0], y + seed[1], 0.8, 1.2, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (currentTheme === "blueberry") {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(x + player.w / 2, y + player.h / 2 + 1, player.w * 0.46, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#334d91";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = "rgba(255,255,255,0.35)";
            ctx.beginPath();
            ctx.ellipse(x + 7, y + 7, 3.2, 2.2, -0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#586eb5";
            ctx.beginPath();
            for (let point = 0; point < 10; point++) {
              const angle = -Math.PI / 2 + (point / 10) * Math.PI * 2;
              const radius = point % 2 === 0 ? 5 : 2.4;
              const pointX = x + player.w / 2 + Math.cos(angle) * radius;
              const pointY = y + 3 + Math.sin(angle) * radius;
              if (point === 0) ctx.moveTo(pointX, pointY);
              else ctx.lineTo(pointX, pointY);
            }
            ctx.closePath();
            ctx.fill();
          } else if (currentTheme === "aprilfools") {
            const wobble = Math.sin(frameCount * 0.3 + y * 0.1) * 1.4;
            ctx.fillStyle = c;
            ctx.fillRect(x - 1, y + wobble, player.w + 2, player.h);

            // Layered pastel offset blocks sell the intentionally chaotic look.
            ctx.save();
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = "#b5f1ff";
            ctx.fillRect(x + 2, y - 2 + wobble, 15, 14);
            ctx.fillStyle = "#ffe39a";
            ctx.fillRect(x - 2, y + 4 + wobble, 14, 12);
            ctx.fillStyle = "#ffc1e2";
            ctx.fillRect(x + 6, y + 7 + wobble, 13, 11);
            ctx.restore();

            // Tiny party hat.
            ctx.fillStyle = "#ff86c5";
            ctx.beginPath();
            ctx.moveTo(x + 10, y - 11 + wobble);
            ctx.lineTo(x + 4, y - 1 + wobble);
            ctx.lineTo(x + 16, y - 1 + wobble);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#fff7b8";
            ctx.fillRect(x + 9, y - 12 + wobble, 2, 2);
          } else if (currentTheme === "tjtheme") {
            const tjPlayerImage = getThemePlayerImage("tjtheme");
            if (tjPlayerImage && tjPlayerImage.complete && tjPlayerImage.naturalWidth > 0) {
              ctx.drawImage(tjPlayerImage, x - 3, y - 2, player.w + 6, player.h + 6);
            } else {
              const bob = Math.sin(frameCount * 0.08 + x * 0.05) * 0.7;
              ctx.save();
              ctx.translate(0, bob);

              // Round yellow rubber duck body.
              ctx.fillStyle = "#ffd94d";
              ctx.beginPath();
              ctx.ellipse(x + 10, y + 12, 11, 9, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = "#f8cb2d";
              ctx.beginPath();
              ctx.ellipse(x + 10, y + 12, 8.5, 6.8, 0, 0, Math.PI * 2);
              ctx.fill();

              // Head and cheek highlight.
              ctx.fillStyle = "#ffd94d";
              ctx.beginPath();
              ctx.ellipse(x + 10, y + 9, 8.5, 7, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "rgba(255,255,255,0.16)";
              ctx.beginPath();
              ctx.ellipse(x + 6.5, y + 11.5, 3.2, 2.1, -0.25, 0, Math.PI * 2);
              ctx.fill();

              // Orange beak.
              ctx.fillStyle = "#ff7a1a";
              ctx.beginPath();
              ctx.ellipse(x + 10, y + 12, 6.8, 4.2, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#ff9b3b";
              ctx.beginPath();
              ctx.ellipse(x + 10, y + 11.5, 5.4, 2.4, 0, 0, Math.PI * 2);
              ctx.fill();

              // Beak lip and nostril line.
              ctx.strokeStyle = "rgba(220,90,20,0.8)";
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(x + 5.6, y + 12);
              ctx.lineTo(x + 14.6, y + 12);
              ctx.stroke();

              // Eyes.
              ctx.fillStyle = "#111";
              ctx.beginPath();
              ctx.arc(x + 7.5, y + 7.5, 1.7, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(x + 13, y + 7.5, 1.7, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = "#fff8d8";
              ctx.beginPath();
              ctx.arc(x + 8.1, y + 6.8, 0.45, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(x + 13.6, y + 6.8, 0.45, 0, Math.PI * 2);
              ctx.fill();

              // Tiny wing bumps.
              ctx.fillStyle = "#f0c71a";
              ctx.beginPath();
              ctx.ellipse(x + 3, y + 13.5, 2.5, 3.5, -0.55, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.ellipse(x + 17, y + 13.5, 2.5, 3.5, 0.55, 0, Math.PI * 2);
              ctx.fill();

              ctx.restore();
            }
          } else if (currentTheme === "pirate") {
            // Draw pirate body
            ctx.fillStyle = c;
            ctx.fillRect(x, y, player.w, player.h);
            
            // Draw beard
            ctx.fillStyle = "#3d3d3d";
            // Beard shape - triangular
            ctx.beginPath();
            ctx.moveTo(x + 4, y + 12);
            ctx.lineTo(x + 16, y + 12);
            ctx.lineTo(x + 10, y + 18);
            ctx.closePath();
            ctx.fill();
            
            // Beard texture lines
            ctx.strokeStyle = "#2a2a2a";
            ctx.lineWidth = 1;
            for (let i = 1; i < 5; i++) {
              let progress = i / 5;
              let startX = 4 + (16 - 4) * progress;
              let endX = 10;
              let startY = 12 + (18 - 12) * progress;
              let endY = 18;
              // Deterministic offset so beard does not flicker between frames
              const beardSeed = Math.sin(x * 12.9898 + y * 78.233 + i * 37.719) * 10000;
              const offset = (beardSeed - Math.floor(beardSeed) - 0.5) * 2;
              ctx.beginPath();
              ctx.moveTo(x + startX, y + startY);
              ctx.lineTo(x + endX + offset, y + endY);
              ctx.stroke();
            }
            
            // Draw pirate hat (tricorn/bicorne style)
            // Hat brim
            ctx.fillStyle = "#1a1a1a";
            ctx.beginPath();
            ctx.ellipse(x + 10, y - 3, 12, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Hat crown (pointed top)
            ctx.fillStyle = "#2a2a2a";
            ctx.beginPath();
            ctx.moveTo(x + 10, y - 8);
            ctx.lineTo(x + 4, y - 2);
            ctx.lineTo(x + 16, y - 2);
            ctx.closePath();
            ctx.fill();
            
            // Skull and crossbones on hat
            ctx.fillStyle = "#ffd700";
            // Skull
            ctx.beginPath();
            ctx.arc(x + 10, y - 5, 2, 0, Math.PI * 2);
            ctx.fill();
            // Crossbones
            ctx.strokeStyle = "#ffd700";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + 8, y - 5);
            ctx.lineTo(x + 12, y - 5);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x + 9, y - 4.5);
            ctx.lineTo(x + 11, y - 5.5);
            ctx.stroke();
          } else if (currentTheme === "jungle") {
            // Square monkey-style model that still matches the blocky player style.
            const monkeyColor = "#7a452d";
            const bellyColor = "#d7b58d";
            ctx.fillStyle = monkeyColor;
            ctx.fillRect(x + 2, y + 2, player.w - 4, player.h - 4);
            ctx.fillStyle = bellyColor;
            ctx.fillRect(x + 5, y + 6, player.w - 10, player.h - 10);
            ctx.strokeStyle = monkeyColor;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x + player.w - 4, y + player.h - 6);
            ctx.quadraticCurveTo(
              x + player.w + 4,
              y + player.h - 12,
              x + player.w + 2,
              y + player.h - 2,
            );
            ctx.stroke();
          } else if (currentTheme === "classicrevamped") {
            drawClassicRevampedPlayer(x, y);
          } else if (currentTheme === "neonrailyard") {
            const pulse = 0.5 + 0.5 * Math.sin(frameCount * 0.2);
            const shell = ctx.createLinearGradient(x, y, x, y + player.h);
            shell.addColorStop(0, "#89fcff");
            shell.addColorStop(1, "#42b9cf");
            ctx.fillStyle = shell;
            ctx.fillRect(x + 1, y + 1, player.w - 2, player.h - 2);
            ctx.strokeStyle = "rgba(20,50,70,0.9)";
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, player.w - 2, player.h - 2);
            ctx.fillStyle = `rgba(255,190,120,${0.5 + pulse * 0.35})`;
            ctx.fillRect(x + 3, y + 3, player.w - 6, 2);
            ctx.fillStyle = "#11324f";
            ctx.fillRect(x + 5, y + 7, 4, 4);
            ctx.fillRect(x + 11, y + 7, 4, 4);
            ctx.fillStyle = "#0b1f30";
            ctx.fillRect(x + 7, y + 13, 6, 3);
          } else if (currentTheme === "crystalcavern") {
            ctx.fillStyle = "#8ee6ff";
            ctx.beginPath();
            ctx.moveTo(x + 10, y - 2);
            ctx.lineTo(x + 19, y + 6);
            ctx.lineTo(x + 15, y + 20);
            ctx.lineTo(x + 5, y + 20);
            ctx.lineTo(x + 1, y + 6);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "rgba(255,255,255,0.45)";
            ctx.beginPath();
            ctx.moveTo(x + 10, y + 1);
            ctx.lineTo(x + 15, y + 7);
            ctx.lineTo(x + 12, y + 15);
            ctx.lineTo(x + 8, y + 15);
            ctx.lineTo(x + 5, y + 7);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "rgba(120,190,255,0.85)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 3, y + 3, 14, 14);
          } else if (currentTheme === "clockworkskyforge") {
            ctx.fillStyle = "#d39b4f";
            ctx.fillRect(x + 1, y + 1, player.w - 2, player.h - 2);
            ctx.fillStyle = "#9c6a33";
            ctx.fillRect(x + 4, y + 4, player.w - 8, player.h - 8);
            ctx.strokeStyle = "#5a381d";
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, player.w - 2, player.h - 2);
            ctx.fillStyle = "#f4d48a";
            ctx.beginPath();
            ctx.arc(x + 6, y + 6, 1.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 14, y + 6, 1.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 6, y + 14, 1.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 14, y + 14, 1.6, 0, Math.PI * 2);
            ctx.fill();
          } else if (currentTheme === "catmodel") {
            const solPlayerImage = getThemePlayerImage("catmodel");
            if (
              solPlayerImage &&
              solPlayerImage.complete &&
              solPlayerImage.naturalWidth > 0
            ) {
              const maxW = player.w + 10;
              const maxH = player.h + 12;
              const scale = Math.min(
                maxW / solPlayerImage.naturalWidth,
                maxH / solPlayerImage.naturalHeight,
              );
              const drawW = solPlayerImage.naturalWidth * scale;
              const drawH = solPlayerImage.naturalHeight * scale;
              const drawX = x + (player.w - drawW) / 2;
              const drawY = y + (player.h - drawH) / 2;
              ctx.drawImage(solPlayerImage, drawX, drawY, drawW, drawH);
            } else {
              // Sol fallback if image is unavailable.
              const body = "#c393e8";
              const face = "#e7cffc";
              const earOuter = "#a860c7";
              const earInner = "#f8d7ff";
              const eyeWhite = "#ffffff";
              const eyeIris = "#f5d44a";
              const eyePupil = "#291e1a";
              const nose = "#ff8fba";
              const gem = "#ff61ab";
              const whisker = "#814887";

              // Body base
              ctx.fillStyle = body;
              ctx.fillRect(x, y, player.w, player.h);

              // Face piece
              ctx.fillStyle = face;
              ctx.fillRect(x + 2, y + 3, player.w - 4, player.h - 8);

              // Ears
              ctx.fillStyle = earOuter;
              ctx.beginPath();
              ctx.moveTo(x + 2, y);
              ctx.lineTo(x + 9, y - 12);
              ctx.lineTo(x + 15, y);
              ctx.closePath();
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(x + 10, y);
              ctx.lineTo(x + 17, y - 12);
              ctx.lineTo(x + 23, y);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = earInner;
              ctx.beginPath();
              ctx.moveTo(x + 4, y - 1);
              ctx.lineTo(x + 9, y - 8);
              ctx.lineTo(x + 13, y - 1);
              ctx.closePath();
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(x + 12, y - 1);
              ctx.lineTo(x + 17, y - 8);
              ctx.lineTo(x + 21, y - 1);
              ctx.closePath();
              ctx.fill();

              // Gem
              ctx.fillStyle = gem;
              ctx.beginPath();
              ctx.moveTo(x + 10, y + 2);
              ctx.lineTo(x + 12, y - 1);
              ctx.lineTo(x + 14, y + 2);
              ctx.closePath();
              ctx.fill();

              // Eyes
              const leftEyeX = x + 5;
              const rightEyeX = x + 12;
              const eyeY = y + 8;
              ctx.fillStyle = eyeWhite;
              ctx.fillRect(leftEyeX, eyeY, 5, 6);
              ctx.fillRect(rightEyeX, eyeY, 5, 6);

              ctx.fillStyle = eyeIris;
              ctx.fillRect(leftEyeX + 1, eyeY + 1, 3, 5);
              ctx.fillRect(rightEyeX + 1, eyeY + 1, 3, 5);

              ctx.fillStyle = eyePupil;
              ctx.fillRect(leftEyeX + 2, eyeY + 2, 1, 3);
              ctx.fillRect(rightEyeX + 2, eyeY + 2, 1, 3);

              ctx.fillStyle = "rgba(255,255,255,0.85)";
              ctx.fillRect(leftEyeX + 2, eyeY + 2, 1, 1);
              ctx.fillRect(rightEyeX + 2, eyeY + 2, 1, 1);

              // Nose and mouth
              ctx.fillStyle = nose;
              ctx.fillRect(x + 10, y + 12, 2, 2);
              ctx.strokeStyle = whisker;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(x + 11, y + 14);
              ctx.lineTo(x + 9, y + 16);
              ctx.moveTo(x + 11, y + 14);
              ctx.lineTo(x + 13, y + 16);
              ctx.stroke();

              // Whiskers
              ctx.strokeStyle = whisker;
              ctx.beginPath();
              ctx.moveTo(x + 5, y + 13);
              ctx.lineTo(x + 2, y + 13);
              ctx.moveTo(x + 5, y + 15);
              ctx.lineTo(x + 2, y + 15);
              ctx.moveTo(x + 15, y + 13);
              ctx.lineTo(x + 18, y + 13);
              ctx.moveTo(x + 15, y + 15);
              ctx.lineTo(x + 18, y + 15);
              ctx.stroke();

              // Tail accent
              ctx.strokeStyle = "#a373b8";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(x + player.w, y + player.h - 4);
              ctx.quadraticCurveTo(
                x + player.w + 7,
                y + player.h - 12,
                x + player.w + 4,
                y + player.h - 19,
              );
              ctx.stroke();
            }
          } else if (currentTheme === "zelda") {
            const zeldaPlayerImage = getThemePlayerImage("zelda");
            if (
              zeldaPlayerImage &&
              zeldaPlayerImage.complete &&
              zeldaPlayerImage.naturalWidth > 0
            ) {
              const maxW = player.w + 8;
              const maxH = player.h + 10;
              const scale = Math.min(
                maxW / zeldaPlayerImage.naturalWidth,
                maxH / zeldaPlayerImage.naturalHeight,
              );
              const drawW = zeldaPlayerImage.naturalWidth * scale;
              const drawH = zeldaPlayerImage.naturalHeight * scale;
              const drawX = x + (player.w - drawW) / 2;
              const drawY = y + (player.h - drawH) / 2;
              ctx.drawImage(zeldaPlayerImage, drawX, drawY, drawW, drawH);
            } else {
              // Keep the core block body but add Link-inspired hat details.
              ctx.fillStyle = c;
              ctx.fillRect(x, y, player.w, player.h);

              // Hat brim.
              ctx.fillStyle = "#1f8b3f";
              ctx.fillRect(x + 2, y + 1, 16, 4);

              // Hat crown and trailing tail.
              ctx.beginPath();
              ctx.moveTo(x + 3, y + 2);
              ctx.lineTo(x + 13, y - 8);
              ctx.lineTo(x + 19, y + 2);
              ctx.closePath();
              ctx.fill();
              ctx.beginPath();
              ctx.moveTo(x + 15, y + 2);
              ctx.lineTo(x + 22, y + 6);
              ctx.lineTo(x + 14, y + 7);
              ctx.closePath();
              ctx.fill();

              // Hair under the cap.
              ctx.fillStyle = "#b67d2e";
              ctx.fillRect(x + 3, y + 9, 2, 5);
              ctx.fillRect(x + 15, y + 9, 2, 5);
            }
          } else {
            ctx.fillStyle = c;
            ctx.fillRect(x, y, player.w, player.h);
          }
          if (currentTheme === "santasworkshop") {
            drawSantaHat(x, y, player.w);
          }
          if (player.speedZoneTimer > 0) {
            const pulse = 0.45 + Math.sin(frameCount / 8) * 0.25;
            if (player.speedZoneType === "boost") {
              ctx.strokeStyle = `rgba(80,255,210,${0.55 + pulse})`;
              ctx.lineWidth = 2;
              ctx.strokeRect(x - 4, y - 4, player.w + 8, player.h + 8);
              ctx.fillStyle = `rgba(120,255,230,${0.3 + pulse * 0.25})`;
              ctx.fillRect(x - 8, y + 4, 3, 3);
              ctx.fillRect(x - 12, y + 9, 2, 2);
            } else if (player.speedZoneType === "slow") {
              ctx.strokeStyle = `rgba(255,190,90,${0.55 + pulse})`;
              ctx.lineWidth = 2;
              ctx.strokeRect(x - 4, y - 4, player.w + 8, player.h + 8);
              ctx.fillStyle = `rgba(255,210,130,${0.28 + pulse * 0.22})`;
              ctx.fillRect(x + player.w + 5, y + 5, 3, 3);
              ctx.fillRect(x + player.w + 10, y + 10, 2, 2);
            }
          }
          ctx.restore();
        }

        function drawGoalTriangle(ctx, cx, cy, size) {
          const h = size * 1.15;
          ctx.beginPath();
          ctx.moveTo(cx, cy - h / 2);
          ctx.lineTo(cx - size, cy + h / 2);
          ctx.lineTo(cx + size, cy + h / 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        function ensureCustomLevelDraft() {
          if (!customLevelDraft) {
            customLevelDraft = createDefaultCustomLevel();
          }
          return customLevelDraft;
        }

        function updateMakerToolButtons() {
          document.querySelectorAll(".maker-tool-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.tool === makerTool);
          });
          canvas.style.cursor = makerMode && !makerTesting
            ? (makerTool === "select" ? "grab" : "crosshair")
            : "default";
        }

        function updateMakerUi() {
          const level = ensureCustomLevelDraft();
          const widthInput = document.getElementById("makerLevelWidthInput");
          if (widthInput) widthInput.value = String(Math.round(level.width));
          if (customLevelActive) {
            setBestStatLabel("Level Name", level.name || "Untitled Level");
          }
          const platformSelect = document.getElementById("makerPlatformTypeSelect");
          if (platformSelect) platformSelect.value = makerPlatformType;
          const obstacleSelect = document.getElementById("makerObstacleTypeSelect");
          if (obstacleSelect) obstacleSelect.value = makerObstacleType;
          const powerupSelect = document.getElementById("makerPowerupTypeSelect");
          if (powerupSelect) powerupSelect.value = makerPowerupType;
          const themeSelect = document.getElementById("makerThemeSelect");
          if (themeSelect) themeSelect.value = level.theme || "winter";
          const stopTestBtn = document.getElementById("makerStopTestBtn");
          const testBtn = document.getElementById("makerTestBtn");
          if (stopTestBtn) stopTestBtn.style.display = makerTesting ? "block" : "none";
          if (testBtn) testBtn.textContent = makerTesting ? "Testing..." : "Test";
          updateMakerToolButtons();
        }

        function hitTestMakerObject(worldX, worldY) {
          const level = ensureCustomLevelDraft();
          const all = [];
          for (let i = 0; i < level.platforms.length; i++) {
            all.push({ type: "platform", index: i, obj: level.platforms[i], z: 1 });
          }
          for (let i = 0; i < level.obstacles.length; i++) {
            all.push({ type: "obstacle", index: i, obj: level.obstacles[i], z: 2 });
          }
          for (let i = 0; i < level.powerups.length; i++) {
            all.push({ type: "powerup", index: i, obj: level.powerups[i], z: 3 });
          }
          all.push({ type: "goal", index: -1, obj: level.goal, z: 4 });

          all.sort((a, b) => a.z - b.z);
          for (let i = all.length - 1; i >= 0; i--) {
            const item = all[i];
            if (item.type === "obstacle" && item.obj.type === "well") {
              const w = item.obj;
              const dx = worldX - w.x;
              const dy = worldY - w.y;
              if (dx * dx + dy * dy <= w.r * w.r) {
                return item;
              }
            } else if (item.type === "obstacle" && item.obj.type === "spike") {
              const s = item.obj;
              if (
                worldX >= s.x &&
                worldX <= s.x + s.w &&
                worldY >= s.y - s.h &&
                worldY <= s.y
              ) {
                return item;
              }
            } else if (item.type === "obstacle" && item.obj.type === "lavaWall") {
              const l = item.obj;
              const topY = 400 - l.h;
              if (worldX >= l.x && worldX <= l.x + l.w && worldY >= topY && worldY <= 400) {
                return item;
              }
            } else {
              const o = item.obj;
              if (
                worldX >= o.x &&
                worldX <= o.x + o.w &&
                worldY >= o.y &&
                worldY <= o.y + o.h
              ) {
                return item;
              }
            }
          }
          return null;
        }

        function deleteMakerObject(hit) {
          if (!hit || hit.type === "goal") return;
          const level = ensureCustomLevelDraft();
          if (hit.type === "platform") level.platforms.splice(hit.index, 1);
          else if (hit.type === "obstacle") level.obstacles.splice(hit.index, 1);
          else if (hit.type === "powerup") level.powerups.splice(hit.index, 1);
        }

        function drawMakerScene() {
          const level = ensureCustomLevelDraft();
          ctx = mainCtx;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          const g = ctx.createLinearGradient(0, 0, 0, 400);
          g.addColorStop(0, "#071019");
          g.addColorStop(1, "#0f1c28");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 800, 400);

          const worldStart = Math.floor(makerCameraX / 20) * 20;
          const worldEnd = makerCameraX + 820;
          for (let x = worldStart; x <= worldEnd; x += 20) {
            const sx = x - makerCameraX;
            ctx.strokeStyle = x % 100 === 0 ? "rgba(80,160,220,0.28)" : "rgba(80,160,220,0.1)";
            ctx.lineWidth = x % 100 === 0 ? 1.5 : 1;
            ctx.beginPath();
            ctx.moveTo(sx, 0);
            ctx.lineTo(sx, 400);
            ctx.stroke();
          }
          for (let y = 0; y <= 400; y += 20) {
            ctx.strokeStyle = y % 100 === 0 ? "rgba(80,160,220,0.26)" : "rgba(80,160,220,0.09)";
            ctx.lineWidth = y % 100 === 0 ? 1.5 : 1;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(800, y);
            ctx.stroke();
          }

          const levelEndX = level.width - makerCameraX;
          ctx.fillStyle = "rgba(40, 220, 255, 0.2)";
          ctx.fillRect(levelEndX - 2, 0, 4, 400);

          ctx.fillStyle = "#60798d";
          for (const p of level.platforms) {
            if (p.isPhase) ctx.fillStyle = "#58a7ff";
            else if (p.isSinking) ctx.fillStyle = "#8f8f8f";
            else if (p.moveRange > 0) ctx.fillStyle = "#87909a";
            else ctx.fillStyle = "#60798d";
            ctx.fillRect(p.x - makerCameraX, p.y, p.w, p.h);

            if (p.moveRange > 0) {
              ctx.strokeStyle = "rgba(190, 220, 255, 0.5)";
              ctx.beginPath();
              ctx.moveTo(p.x - makerCameraX - p.moveRange, p.y + p.h / 2);
              ctx.lineTo(p.x - makerCameraX + p.w + p.moveRange, p.y + p.h / 2);
              ctx.stroke();
            }
            if (p.hasSpeedZone) {
              const zx = p.x - makerCameraX + p.speedZoneX;
              ctx.fillStyle = p.speedZoneType === "slow" ? "rgba(255,190,80,0.7)" : "rgba(70,255,210,0.7)";
              ctx.fillRect(zx, p.y + 2, p.speedZoneW, Math.max(3, p.h - 4));
            }
            if (p.hasFakeHazard) {
              ctx.save();
              ctx.globalAlpha = 0.55;
              ctx.fillStyle = "#cfd9ff";
              if (p.fakeType === "ghostBlock") {
                ctx.fillRect(p.x - makerCameraX + p.fakeX, p.y - p.fakeH, p.fakeW, p.fakeH);
              } else {
                drawSpike(p.x + p.fakeX, p.y, p.fakeW, p.fakeH, "triangle", makerCameraX);
              }
              ctx.restore();
            }
          }

          for (const o of level.obstacles) {
            if (o.type === "spike") {
              ctx.fillStyle = "#ffb366";
              drawSpike(o.x, o.y, o.w, o.h, o.shape || "triangle", makerCameraX);
            } else if (o.type === "block") {
              ctx.fillStyle = "#f15959";
              ctx.fillRect(o.x - makerCameraX, o.y, o.w, o.h);
            } else if (o.type === "lavaStatic") {
              ctx.fillStyle = "#ff6a2b";
              ctx.fillRect(o.x - makerCameraX, o.y, o.w, o.h);
            } else if (o.type === "lavaWall") {
              if (currentTheme === "winter") {
                drawSnowyTownSnowmanWall(o.x - makerCameraX, 400 - o.h, o.w, o.h);
              } else if (currentTheme === "classicrevamped") {
                drawClassicRevampedLavaWall(o.x - makerCameraX, 400 - o.h, o.w, o.h);
              } else {
                ctx.fillStyle = "#ff6a2b";
                ctx.fillRect(o.x - makerCameraX, 400 - o.h, o.w, o.h);
              }
            } else if (o.type === "seeker") {
              if (currentTheme === "winter") {
                ctx.strokeStyle = "rgba(174,227,247,0.8)";
                ctx.beginPath();
                ctx.moveTo(o.x - makerCameraX - (o.range || 0), o.y + o.h / 2);
                ctx.lineTo(o.x - makerCameraX + o.w + (o.range || 0), o.y + o.h / 2);
                ctx.stroke();
                drawSnowyTownSnowball(
                  o.x - makerCameraX,
                  o.y,
                  o.w,
                  o.h,
                  frameCount * 0.1,
                );
              } else {
                ctx.fillStyle = "#ff79ff";
                ctx.fillRect(o.x - makerCameraX, o.y, o.w, o.h);
                ctx.strokeStyle = "rgba(255, 170, 255, 0.8)";
                ctx.beginPath();
                ctx.moveTo(o.x - makerCameraX - (o.range || 0), o.y + o.h / 2);
                ctx.lineTo(o.x - makerCameraX + o.w + (o.range || 0), o.y + o.h / 2);
                ctx.stroke();
              }
            } else if (o.type === "well") {
              if (currentTheme === "winter") {
                drawSnowyTownWhirlwind(o.x - makerCameraX, o.y, o.r, o.core);
              } else if (currentTheme === "classicrevamped") {
                const drawX = o.x - makerCameraX;
                const drawY = o.y;
                const outerR = o.r * 0.95;
                const innerR = Math.max(8, o.r * 0.52);
                const coreR = o.core > 0 ? Math.max(4, o.core * 0.85) : 0;

                ctx.fillStyle = "rgba(0,0,0,0.28)";
                ctx.beginPath();
                ctx.ellipse(drawX, drawY + outerR * 0.22, outerR * 1.02, outerR * 0.76, 0, 0, Math.PI * 2);
                ctx.fill();

                const outer = ctx.createRadialGradient(drawX, drawY, innerR * 0.2, drawX, drawY, outerR);
                outer.addColorStop(0, "rgba(138, 80, 255, 0.22)");
                outer.addColorStop(0.55, "rgba(40, 22, 84, 0.72)");
                outer.addColorStop(1, "rgba(0,0,0,0.92)");
                ctx.fillStyle = outer;
                ctx.beginPath();
                ctx.ellipse(drawX, drawY, outerR, outerR * 0.8, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = "rgba(190, 150, 255, 0.8)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(drawX, drawY, outerR, outerR * 0.8, 0, 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = "rgba(0,0,0,0.9)";
                ctx.beginPath();
                ctx.ellipse(drawX, drawY, innerR, innerR * 0.76, 0, 0, Math.PI * 2);
                ctx.fill();

                if (coreR > 0) {
                  ctx.fillStyle = "rgba(65, 10, 105, 0.95)";
                  ctx.beginPath();
                  ctx.ellipse(drawX, drawY, coreR, coreR * 0.82, 0, 0, Math.PI * 2);
                  ctx.fill();
                }
              } else {
                ctx.strokeStyle = "#7a7aff";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(o.x - makerCameraX, o.y, o.r, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = "rgba(122, 122, 255, 0.15)";
                ctx.beginPath();
                ctx.arc(o.x - makerCameraX, o.y, o.r, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          for (const p of level.powerups) {
            if (p.type === "shield") {
              if (currentTheme === "classicrevamped") {
                drawClassicRevampedShieldPowerup(p.x - makerCameraX, p.y, p.w, p.h);
              } else {
                ctx.fillStyle = "rgba(70, 220, 255, 0.2)";
                ctx.fillRect(p.x - makerCameraX, p.y, p.w, p.h);
                ctx.strokeStyle = "#66e6ff";
                ctx.lineWidth = 2;
                ctx.strokeRect(p.x - makerCameraX, p.y, p.w, p.h);
              }
            }
          }

          ctx.strokeStyle = "#67ffc1";
          ctx.lineWidth = 2;
          ctx.strokeRect(level.goal.x - makerCameraX, level.goal.y, level.goal.w, level.goal.h);
          ctx.fillStyle = "rgba(103,255,193,0.25)";
          ctx.fillRect(level.goal.x - makerCameraX, level.goal.y, level.goal.w, level.goal.h);

          ctx.strokeStyle = "#7ee8ff";
          ctx.lineWidth = 2;
          ctx.strokeRect(level.spawn.x - makerCameraX, level.spawn.y, 20, 20);
          ctx.fillStyle = "rgba(126,232,255,0.28)";
          ctx.fillRect(level.spawn.x - makerCameraX, level.spawn.y, 20, 20);

          if (makerSelected && makerSelected.obj) {
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 2;
            if (makerSelected.type === "obstacle" && makerSelected.obj.type === "spike") {
              const s = makerSelected.obj;
              ctx.strokeRect(s.x - makerCameraX - 2, s.y - s.h - 2, s.w + 4, s.h + 4);
            } else if (makerSelected.type === "obstacle" && makerSelected.obj.type === "well") {
              const w = makerSelected.obj;
              ctx.beginPath();
              ctx.arc(w.x - makerCameraX, w.y, w.r + 3, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              const o = makerSelected.obj;
              ctx.strokeRect(o.x - makerCameraX - 2, o.y - 2, o.w + 4, o.h + 4);
            }
          }

          ctx.fillStyle = "rgba(0,0,0,0.55)";
          ctx.fillRect(10, 10, 276, 58);
          ctx.fillStyle = "#bdefff";
          ctx.font = "12px Courier New";
          ctx.fillText(`Camera: ${Math.round(makerCameraX)} px`, 18, 28);
          ctx.fillText(`Level Length: ${Math.round(level.width)} px`, 18, 45);
          ctx.fillText(`Name: ${level.name || "Untitled Level"}`, 18, 62);
        }

        function drawSimpleThemeBackground(themeName, theme, camX) {
          const pair = SIMPLE_BG_PALETTES[themeName] || [theme.bg || "#111", "#060606"];
          const g = ctx.createLinearGradient(0, 0, 0, 400);
          g.addColorStop(0, pair[0]);
          g.addColorStop(1, pair[1]);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 800, 400);

          if (themeName === "classicrevamped") {
            ctx.strokeStyle = "rgba(88,205,125,0.17)";
            ctx.lineWidth = 1;
            for (let x = -24; x <= 824; x += 24) {
              const drawX = x - (camX * 0.15 % 24);
              ctx.beginPath();
              ctx.moveTo(drawX, 0);
              ctx.lineTo(drawX, 400);
              ctx.stroke();
            }
            for (let y = 0; y <= 400; y += 24) {
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(800, y);
              ctx.stroke();
            }
          }
        }

        function drawBerryThemeBackground(themeName, camX) {
          const strawberry = themeName === "strawberry";
          const g = ctx.createLinearGradient(0, 0, 0, 400);
          g.addColorStop(0, themes[themeName].bg);
          g.addColorStop(1, strawberry ? "#69243a" : "#1d3768");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 800, 400);

          ctx.save();
          ctx.globalAlpha = 0.16;
          for (let i = 0; i < 10; i++) {
            const x = ((i * 157 - camX * 0.12 + 1200) % 1000) - 100;
            const y = 55 + ((i * 73) % 270);
            const radius = 15 + (i % 4) * 5;
            if (strawberry) {
              ctx.fillStyle = "#ff91a5";
              ctx.beginPath();
              ctx.moveTo(x, y - radius);
              ctx.bezierCurveTo(
                x + radius * 1.4,
                y - radius * 1.25,
                x + radius * 1.25,
                y + radius * 0.45,
                x,
                y + radius * 1.55,
              );
              ctx.bezierCurveTo(
                x - radius * 1.25,
                y + radius * 0.45,
                x - radius * 1.4,
                y - radius * 1.25,
                x,
                y - radius,
              );
              ctx.fill();
              ctx.fillStyle = "#9cdb72";
              ctx.beginPath();
              ctx.ellipse(x, y - radius, radius * 0.7, radius * 0.22, 0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = "#a9c7ff";
              ctx.beginPath();
              ctx.arc(x, y, radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#dce8ff";
              ctx.beginPath();
              ctx.arc(x - radius * 0.3, y - radius * 0.35, radius * 0.22, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#586eb5";
              ctx.beginPath();
              for (let point = 0; point < 10; point++) {
                const angle = -Math.PI / 2 + (point / 10) * Math.PI * 2;
                const pointRadius = point % 2 === 0 ? radius * 0.42 : radius * 0.2;
                const pointX = x + Math.cos(angle) * pointRadius;
                const pointY = y + Math.sin(angle) * pointRadius;
                if (point === 0) ctx.moveTo(pointX, pointY);
                else ctx.lineTo(pointX, pointY);
              }
              ctx.closePath();
              ctx.fill();
            }
          }
          ctx.restore();
        }

        function drawBerryPlatform(platform, cameraX, themeName) {
          const theme = themes[themeName];
          const x = platform.x - cameraX;
          ctx.fillStyle = platform.isTouched ? theme.platTouched : theme.plat;
          ctx.fillRect(x, platform.y, platform.w, platform.h);
          ctx.fillStyle = theme.accent;
          ctx.fillRect(x, platform.y, platform.w, Math.min(3, platform.h));
          ctx.strokeStyle = themeName === "strawberry" ? "#ffb8a8" : "#d5e5ff";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, platform.y + 0.5, Math.max(0, platform.w - 1), Math.max(0, platform.h - 1));

          for (let dotX = x + 10; dotX < x + platform.w - 4; dotX += 18) {
            ctx.fillStyle = themeName === "strawberry" ? "#ffe8a3" : "#c8d8ff";
            ctx.beginPath();
            ctx.ellipse(dotX, platform.y + Math.min(platform.h - 2, 8), 1.4, 1.8, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        function drawSnowyTownSnowmanWall(x, y, w, h) {
          if (h <= 0) return;

          const centerX = x + w / 2;
          const bottom = y + h;
          const baseRy = h * 0.21;
          const middleRy = h * 0.17;
          const headRy = h * 0.12;
          const baseRx = Math.min(w * 0.62, h * 0.16, 20);
          const middleRx = baseRx * 0.78;
          const headRx = baseRx * 0.62;
          const baseY = bottom - baseRy;
          const middleY = bottom - baseRy * 2 - middleRy;
          const headY = bottom - (baseRy + middleRy) * 2 - headRy;

          ctx.save();
          ctx.shadowBlur = 0;
          ctx.lineCap = "round";
          ctx.strokeStyle = "#795638";
          ctx.lineWidth = Math.max(1.5, Math.min(3, w * 0.08));
          for (const direction of [-1, 1]) {
            const armStartX = centerX + direction * middleRx * 0.82;
            const armEndX = centerX + direction * (middleRx + Math.min(12, w * 0.4));
            ctx.beginPath();
            ctx.moveTo(armStartX, middleY);
            ctx.lineTo(armEndX, middleY - h * 0.06);
            ctx.lineTo(armEndX + direction * 4, middleY - h * 0.11);
            ctx.moveTo(armEndX, middleY - h * 0.06);
            ctx.lineTo(armEndX + direction * 4, middleY - h * 0.02);
            ctx.stroke();
          }

          const drawSnowball = (ballX, ballY, radiusX, radiusY) => {
            const snow = ctx.createRadialGradient(
              ballX - radiusX * 0.35,
              ballY - radiusY * 0.4,
              1,
              ballX,
              ballY,
              Math.max(radiusX, radiusY),
            );
            snow.addColorStop(0, "#ffffff");
            snow.addColorStop(0.7, "#e5f3f8");
            snow.addColorStop(1, "#a9c7d4");
            ctx.fillStyle = snow;
            ctx.strokeStyle = "rgba(248,254,255,0.95)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(ballX, ballY, radiusX, radiusY, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          };

          drawSnowball(centerX, baseY, baseRx, baseRy);
          drawSnowball(centerX, middleY, middleRx, middleRy);
          drawSnowball(centerX, headY, headRx, headRy);

          if (h > 35) {
            const scarfY = headY + headRy * 0.8;
            ctx.strokeStyle = "#c83d50";
            ctx.lineWidth = Math.max(2, h * 0.035);
            ctx.beginPath();
            ctx.moveTo(centerX - middleRx * 0.68, scarfY);
            ctx.lineTo(centerX + middleRx * 0.68, scarfY);
            ctx.stroke();
            ctx.fillStyle = "#c83d50";
            ctx.beginPath();
            ctx.moveTo(centerX + middleRx * 0.35, scarfY);
            ctx.lineTo(centerX + middleRx * 0.55, scarfY + h * 0.12);
            ctx.lineTo(centerX + middleRx * 0.15, scarfY + h * 0.08);
            ctx.closePath();
            ctx.fill();
          }

          ctx.fillStyle = "#29343a";
          const eyeY = headY - headRy * 0.22;
          const eyeOffset = headRx * 0.32;
          const eyeSize = Math.max(0.8, headRx * 0.1);
          ctx.beginPath();
          ctx.arc(centerX - eyeOffset, eyeY, eyeSize, 0, Math.PI * 2);
          ctx.arc(centerX + eyeOffset, eyeY, eyeSize, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#f28a32";
          ctx.beginPath();
          ctx.moveTo(centerX + headRx * 0.28, headY);
          ctx.lineTo(centerX + headRx + Math.min(6, w * 0.2), headY + headRy * 0.12);
          ctx.lineTo(centerX + headRx * 0.28, headY + headRy * 0.3);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#29343a";
          for (const buttonY of [middleY, middleY + middleRy * 0.42]) {
            ctx.beginPath();
            ctx.arc(centerX, buttonY, Math.max(0.8, middleRx * 0.11), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        function drawSnowyTownIcicle(x, baseY, w, h, shape) {
          if (w <= 0 || h <= 0) return;
          const shimmer = 0.75 + Math.sin(frameCount * 0.12 + x * 0.04) * 0.25;
          const inheritedAlpha = ctx.globalAlpha;

          ctx.save();
          ctx.shadowColor = "#b9edff";
          ctx.shadowBlur = 5 * shimmer;
          const drawOne = (icicleX, icicleW, icicleH) => {
            ctx.globalAlpha = inheritedAlpha;
            const tipX = icicleX + icicleW * (0.44 + shimmer * 0.08);
            const gradient = ctx.createLinearGradient(
              icicleX,
              baseY - icicleH,
              icicleX + icicleW,
              baseY,
            );
            gradient.addColorStop(0, "#ffffff");
            gradient.addColorStop(0.38, "#a9eaff");
            gradient.addColorStop(1, "#4e9dc5");
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(icicleX, baseY);
            ctx.lineTo(icicleX + icicleW * 0.22, baseY - icicleH * 0.28);
            ctx.lineTo(tipX, baseY - icicleH);
            ctx.lineTo(icicleX + icicleW * 0.82, baseY - icicleH * 0.32);
            ctx.lineTo(icicleX + icicleW, baseY);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = `rgba(239,252,255,${0.65 + shimmer * 0.3})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.globalAlpha = inheritedAlpha * (0.35 + shimmer * 0.35);
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.moveTo(icicleX + icicleW * 0.2, baseY - 1);
            ctx.lineTo(tipX, baseY - icicleH + 2);
            ctx.lineTo(icicleX + icicleW * 0.48, baseY - icicleH * 0.2);
            ctx.closePath();
            ctx.fill();
          };

          if (shape === "split" && w >= 8) {
            const gap = Math.max(2, w * 0.14);
            const icicleW = (w - gap) / 2;
            drawOne(x, icicleW, h * 0.88);
            drawOne(x + icicleW + gap, icicleW, h);
          } else {
            drawOne(x, w, h);
          }
          ctx.restore();
        }

        function drawSnowyTownSnowball(x, y, w, h, rotation) {
          const radius = Math.min(w, h) * 0.48;
          if (radius <= 0) return;

          ctx.save();
          ctx.translate(x + w / 2, y + h / 2);
          ctx.rotate(rotation);
          ctx.shadowColor = "rgba(142,225,255,0.8)";
          ctx.shadowBlur = 5;
          const snow = ctx.createRadialGradient(
            -radius * 0.32,
            -radius * 0.38,
            1,
            0,
            0,
            radius,
          );
          snow.addColorStop(0, "#ffffff");
          snow.addColorStop(0.72, "#e5f4fa");
          snow.addColorStop(1, "#9ec3d2");
          ctx.fillStyle = snow;
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(245,253,255,0.95)";
          ctx.lineWidth = 1.25;
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.fillStyle = "#29343a";
          const eyeRadius = Math.max(0.8, radius * 0.12);
          ctx.beginPath();
          ctx.arc(-radius * 0.27, -radius * 0.2, eyeRadius, 0, Math.PI * 2);
          ctx.arc(radius * 0.27, -radius * 0.2, eyeRadius, 0, Math.PI * 2);
          ctx.fill();
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath();
            ctx.arc(i * radius * 0.22, radius * 0.35, eyeRadius * 0.72, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = "rgba(255,255,255,0.8)";
          ctx.beginPath();
          ctx.arc(-radius * 0.35, -radius * 0.4, radius * 0.12, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        function drawSnowyTownWhirlwind(cx, cy, radius, core) {
          ctx.save();
          ctx.shadowBlur = 0;
          const glow = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
          glow.addColorStop(0, core > 0 ? "rgba(28,66,92,0.95)" : "rgba(239,251,255,0.9)");
          glow.addColorStop(0.38, "rgba(179,231,247,0.72)");
          glow.addColorStop(0.78, "rgba(104,183,216,0.42)");
          glow.addColorStop(1, "rgba(116,200,232,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();

          for (let i = 0; i < 5; i++) {
            const ringRadius = radius * (0.32 + i * 0.12);
            const start = frameCount * (i % 2 === 0 ? 0.035 : -0.035) + i * 1.2;
            ctx.beginPath();
            ctx.ellipse(
              cx,
              cy,
              ringRadius,
              ringRadius * 0.72,
              start * 0.3,
              start,
              start + 1.7,
            );
            ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.9)" : "rgba(118,210,242,0.85)";
            ctx.lineWidth = Math.max(1.2, radius * 0.045);
            ctx.stroke();
          }

          for (let i = 0; i < 7; i++) {
            const angle = frameCount * 0.045 + (i / 7) * Math.PI * 2;
            const orbitRadius = radius * (0.35 + (i % 3) * 0.16);
            const flakeX = cx + Math.cos(angle) * orbitRadius;
            const flakeY = cy + Math.sin(angle) * orbitRadius * 0.72;
            ctx.fillStyle = "rgba(255,255,255,0.95)";
            ctx.beginPath();
            ctx.arc(flakeX, flakeY, Math.max(1, radius * 0.045), 0, Math.PI * 2);
            ctx.fill();
          }

          if (core > 0) {
            const coreRadius = Math.min(core, radius * 0.38);
            ctx.fillStyle = "rgba(8,28,45,0.96)";
            ctx.beginPath();
            ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "rgba(191,244,255,0.95)";
            ctx.lineWidth = Math.max(1.5, radius * 0.06);
            ctx.stroke();
          } else {
            ctx.fillStyle = "rgba(255,255,255,0.85)";
            ctx.beginPath();
            ctx.arc(cx, cy, radius * 0.14, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        function drawWinterTownBackground(camX) {
          const sky = ctx.createLinearGradient(0, 0, 0, 400);
          sky.addColorStop(0, "#091421");
          sky.addColorStop(0.58, "#27465c");
          sky.addColorStop(1, "#9bb9c6");
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, 800, 400);

          ctx.fillStyle = "rgba(227,244,255,0.82)";
          ctx.beginPath();
          ctx.arc(680 - ((camX * 0.025) % 850), 74, 25, 0, Math.PI * 2);
          ctx.fill();

          const hillOffset = (camX * 0.08) % 800;
          for (let layer = 0; layer < 2; layer++) {
            const baseY = layer === 0 ? 245 : 278;
            ctx.fillStyle = layer === 0 ? "#57788b" : "#7e9eac";
            ctx.beginPath();
            ctx.moveTo(-800 - hillOffset, 340);
            for (let i = -1; i <= 3; i++) {
              const x = i * 400 - hillOffset;
              ctx.quadraticCurveTo(x + 190, baseY - layer * 8, x + 400, 340);
            }
            ctx.lineTo(1200, 400);
            ctx.lineTo(-800, 400);
            ctx.closePath();
            ctx.fill();
          }

          const townCameraX = camX * 0.2;
          const firstTownIndex = Math.floor(townCameraX / 150) - 1;
          for (let i = firstTownIndex; i < firstTownIndex + 8; i++) {
            const variation = ((i % 3) + 3) % 3;
            const x = i * 150 - townCameraX - 36;
            const width = 112 + (i % 2 === 0 ? 0 : 12);
            const height = 76 + variation * 16;
            const baseY = 337;
            const roofY = baseY - height;

            ctx.fillStyle = i % 2 === 0 ? "#172c3c" : "#20394b";
            ctx.fillRect(x, roofY, width, height);
            ctx.fillStyle = "#132535";
            ctx.beginPath();
            ctx.moveTo(x - 9, roofY + 3);
            ctx.lineTo(x + width * 0.5, roofY - 28);
            ctx.lineTo(x + width + 9, roofY + 3);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#d9edf2";
            ctx.lineWidth = 5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x - 7, roofY - 1);
            ctx.lineTo(x + width * 0.5, roofY - 31);
            ctx.lineTo(x + width + 7, roofY - 1);
            ctx.stroke();
            ctx.lineCap = "butt";

            if (variation === 0) {
              ctx.fillStyle = "#523c36";
              ctx.fillRect(x + width - 25, roofY - 23, 12, 24);
              ctx.fillStyle = "rgba(225,242,248,0.72)";
              ctx.fillRect(x + width - 28, roofY - 25, 18, 4);
              ctx.fillStyle = "rgba(255,214,139,0.18)";
              ctx.beginPath();
              ctx.arc(x + width - 19, roofY - 32 - Math.sin(frameCount * 0.035 + i) * 3, 10, 0, Math.PI * 2);
              ctx.fill();
            }

            for (let row = 0; row < 2; row++) {
              for (let col = 0; col < 2; col++) {
                const wx = x + 18 + col * 48;
                const wy = roofY + 20 + row * 30;
                ctx.fillStyle = (i + row + col) % 3 === 0
                  ? "rgba(255,210,128,0.9)"
                  : "rgba(190,221,235,0.72)";
                ctx.fillRect(wx, wy, 16, 18);
                ctx.fillStyle = "rgba(36,48,58,0.8)";
                ctx.fillRect(wx + 7, wy, 2, 18);
                ctx.fillRect(wx, wy + 8, 16, 2);
              }
            }

            ctx.fillStyle = "#d8eaf0";
            ctx.fillRect(x - 7, baseY - 2, width + 14, 5);
          }

          ctx.fillStyle = "#889da5";
          ctx.fillRect(0, 337, 800, 22);
          ctx.fillStyle = "#e8f2f4";
          ctx.fillRect(0, 337, 800, 4);
          ctx.fillStyle = "#c0cdd1";
          ctx.fillRect(0, 354, 800, 5);
          ctx.fillStyle = "#29343b";
          ctx.fillRect(0, 359, 800, 41);
          ctx.fillStyle = "rgba(220,237,240,0.42)";
          ctx.fillRect(0, 360, 800, 2);
          const roadMarkOffset = (camX * 0.62) % 120;
          ctx.fillStyle = "rgba(239,225,172,0.78)";
          for (let i = -1; i < 8; i++) {
            ctx.fillRect(i * 120 - roadMarkOffset, 379, 48, 2);
          }

          const trafficColors = ["#bd5960", "#d9a64c", "#6398ad"];
          const crashScreenX =
            winterCrashWorldX === null
              ? null
              : winterCrashWorldX - camX * 0.56;
          for (let i = 0; i < trafficColors.length; i++) {
            const rightboundX =
              ((i * 350 + frameCount * (0.72 + i * 0.08) - camX * 0.56) % 960 + 960) % 960 - 60;
            const leftboundX =
              ((i * 390 - frameCount * (0.62 + i * 0.07) - camX * 0.56) % 960 + 960) % 960 - 60;
            if (crashScreenX === null || Math.abs(rightboundX - crashScreenX) > 60) {
              drawWinterCar(rightboundX, 362, trafficColors[i], true);
            }
            if (crashScreenX === null || Math.abs(leftboundX - crashScreenX) > 60) {
              drawWinterCar(leftboundX, 382, trafficColors[(i + 1) % trafficColors.length], false);
            }
          }
          if (crashScreenX !== null) {
            drawWinterCarCrash(crashScreenX);
          }

          const treeCameraX = camX * 0.46;
          const firstTreeIndex = Math.floor(treeCameraX / 188) - 1;
          for (let i = firstTreeIndex; i < firstTreeIndex + 7; i++) {
            const x = i * 188 - treeCameraX + 92;
            const top = 198 + (Math.abs(i) % 2) * 13;
            ctx.fillStyle = "#493c34";
            ctx.fillRect(x - 4, top + 64, 8, 337 - (top + 64));
            for (let tier = 0; tier < 3; tier++) {
              const tierY = top + tier * 24;
              const halfWidth = 17 + tier * 10;
              ctx.fillStyle = tier % 2 === 0 ? "#164638" : "#1c5848";
              ctx.beginPath();
              ctx.moveTo(x, tierY);
              ctx.lineTo(x - halfWidth, tierY + 34);
              ctx.lineTo(x + halfWidth, tierY + 34);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = "rgba(222,242,247,0.9)";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(x, tierY + 4);
              ctx.lineTo(x - halfWidth + 4, tierY + 32);
              ctx.moveTo(x, tierY + 4);
              ctx.lineTo(x + halfWidth - 4, tierY + 32);
              ctx.stroke();
            }
          }

          const lampCameraX = camX * 0.62;
          const firstLampIndex = Math.floor(lampCameraX / 280) - 1;
          for (let i = firstLampIndex; i < firstLampIndex + 5; i++) {
            const x = i * 280 - lampCameraX + 45;
            ctx.strokeStyle = "#263b49";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(x, 334);
            ctx.lineTo(x, 231);
            ctx.lineTo(x + 15, 221);
            ctx.stroke();
            ctx.fillStyle = "rgba(255,207,125,0.14)";
            ctx.beginPath();
            ctx.arc(x + 16, 226, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffd98e";
            ctx.fillRect(x + 11, 219, 10, 13);
            ctx.fillStyle = "#e7f2ef";
            ctx.fillRect(x + 8, 216, 16, 3);
          }
        }

        const SANTA_WORKSHOP_AREAS = [
          {
            id: "toyAssembly",
            label: "TOY ASSEMBLY",
            palette: {
              wall: ["#55282a", "#7b3d34", "#3d2423"],
              ceiling: "#382326",
              beam: "#9c6240",
              floor: "#6e422b",
              floorTop: "#b47b48",
              floorLine: "#4a3027",
            },
          },
          {
            id: "santaOffice",
            label: "SANTA'S OFFICE",
            palette: {
              wall: ["#26344f", "#455978", "#202b43"],
              ceiling: "#1c263d",
              beam: "#788ba6",
              floor: "#302d43",
              floorTop: "#777196",
              floorLine: "#48445d",
            },
          },
          {
            id: "reindeerPens",
            label: "REINDEER PENS",
            palette: {
              wall: ["#72553c", "#987249", "#5f4834"],
              ceiling: "#56412f",
              beam: "#765538",
              floor: "#594431",
              floorTop: "#b8945e",
              floorLine: "#806440",
            },
          },
          {
            id: "northPole",
            label: "OUTSIDE THE NORTH POLE",
            palette: {
              wall: ["#102e52", "#4e83a1", "#d9eff5"],
              ceiling: "#193c5b",
              beam: "#aacdd9",
              floor: "#dceef4",
              floorTop: "#b4d5e0",
              floorLine: "#fff",
            },
          },
          {
            id: "giftWrapping",
            label: "GIFT WRAPPING",
            palette: {
              wall: ["#1e3d4b", "#336171", "#193342"],
              ceiling: "#182e3c",
              beam: "#3e6971",
              floor: "#3c354e",
              floorTop: "#766583",
              floorLine: "#514762",
            },
          },
          {
            id: "candyKitchen",
            label: "CANDY KITCHEN",
            palette: {
              wall: ["#5d4031", "#8b6042", "#4a3028"],
              ceiling: "#50372c",
              beam: "#916744",
              floor: "#674d36",
              floorTop: "#c08b4f",
              floorLine: "#72563b",
            },
          },
          {
            id: "sleighHangar",
            label: "SLEIGH HANGAR",
            palette: {
              wall: ["#263847", "#486276", "#273744"],
              ceiling: "#1f2c38",
              beam: "#728893",
              floor: "#34434c",
              floorTop: "#88979a",
              floorLine: "#43545d",
            },
          },
        ];
        const SANTA_WORKSHOP_ELF_TASK_OFFSETS = {
          hammer: 0,
          paint: 1.4,
          wrap: 2.8,
          load: 4.2,
          write: 0.7,
          feed: 3.5,
          carry: 2.1,
        };
        let santaWorkshopAreaId = "toyAssembly";
        let santaWorkshopAreasByLevel = new Map([[1, "toyAssembly"]]);

        function resetSantaWorkshopArea() {
          santaWorkshopAreaId = "toyAssembly";
          santaWorkshopAreasByLevel = new Map([
            [currentLevel, santaWorkshopAreaId],
          ]);
        }

        function getSantaWorkshopArea() {
          let areaId = santaWorkshopAreasByLevel.get(currentLevel);
          if (!areaId) {
            const previousAreaId =
              santaWorkshopAreasByLevel.get(currentLevel - 1) ||
              santaWorkshopAreaId;
            const choices = SANTA_WORKSHOP_AREAS.filter(
              (area) => area.id !== previousAreaId,
            );
            const nextArea =
              choices[Math.floor(Math.random() * choices.length)];
            areaId = nextArea.id;
            santaWorkshopAreasByLevel.set(currentLevel, areaId);
          }
          santaWorkshopAreaId = areaId;
          return (
            SANTA_WORKSHOP_AREAS.find(
              (area) => area.id === areaId,
            ) || SANTA_WORKSHOP_AREAS[0]
          );
        }

        function drawSantaWorkshopElf(
          centerX,
          floorY,
          task,
          animationOffset = 0,
          walking = false,
          facing = 1,
          carriedItem = "papers",
        ) {
          const cycle =
            frameCount * 0.08 +
            animationOffset +
            (SANTA_WORKSHOP_ELF_TASK_OFFSETS[task] || 0);
          const reach = Math.sin(cycle) * 2;
          const step = walking ? Math.sin(cycle) * 2.5 : 0;
          ctx.save();
          if (facing < 0) {
            ctx.translate(centerX, 0);
            ctx.scale(-1, 1);
            ctx.translate(-centerX, 0);
          }
          ctx.lineCap = "round";

          ctx.fillStyle = "#39251e";
          ctx.fillRect(
            centerX - 8 + step,
            floorY - 5 - Math.max(0, step),
            7,
            5,
          );
          ctx.fillRect(
            centerX + 2 - step,
            floorY - 5 - Math.max(0, -step),
            7,
            5,
          );
          ctx.fillStyle = "#28734b";
          ctx.fillRect(centerX - 8, floorY - 18, 16, 14);
          ctx.fillStyle = "#c7353e";
          ctx.fillRect(centerX - 8, floorY - 8, 16, 3);
          ctx.fillStyle = "#f4c85f";
          ctx.fillRect(centerX - 1, floorY - 9, 3, 5);

          ctx.fillStyle = "#edbd91";
          ctx.beginPath();
          ctx.arc(centerX, floorY - 27, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(centerX - 7, floorY - 28);
          ctx.lineTo(centerX - 13, floorY - 31);
          ctx.lineTo(centerX - 8, floorY - 24);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(centerX + 7, floorY - 28);
          ctx.lineTo(centerX + 13, floorY - 31);
          ctx.lineTo(centerX + 8, floorY - 24);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#237a4c";
          ctx.beginPath();
          ctx.moveTo(centerX - 9, floorY - 32);
          ctx.lineTo(centerX - 5, floorY - 43);
          ctx.lineTo(centerX + 2, floorY - 35);
          ctx.lineTo(centerX + 10, floorY - 39);
          ctx.lineTo(centerX + 8, floorY - 30);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#d54049";
          ctx.fillRect(centerX - 9, floorY - 33, 18, 3);
          ctx.fillStyle = "#fff3dc";
          ctx.beginPath();
          ctx.arc(centerX + 10, floorY - 39, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#3b2925";
          ctx.fillRect(centerX - 3, floorY - 28, 1.5, 2);
          ctx.fillRect(centerX + 3, floorY - 28, 1.5, 2);

          ctx.strokeStyle = "#edbd91";
          ctx.lineWidth = 4;
          ctx.beginPath();
          if (task === "carry") {
            ctx.moveTo(centerX - 7, floorY - 15);
            ctx.lineTo(centerX + 11, floorY - 12 + reach);
            ctx.moveTo(centerX + 7, floorY - 15);
            ctx.lineTo(centerX + 20, floorY - 12 + reach);
          } else {
            ctx.moveTo(centerX - 7, floorY - 15);
            ctx.lineTo(centerX - 14, floorY - 9 + reach);
            ctx.moveTo(centerX + 7, floorY - 15);
            ctx.lineTo(
              centerX + (task === "paint" ? 15 : 12),
              floorY - 10 + (task === "wrap" ? -reach : reach),
            );
          }
          ctx.stroke();
          if (task === "carry") {
            drawSantaWorkshopCarriedProp(
              centerX + 8,
              floorY - 27 + reach,
              carriedItem,
            );
          } else if (task === "paint") {
            ctx.strokeStyle = "#8b5a2b";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(centerX + 14, floorY - 11 + reach);
            ctx.lineTo(centerX + 21, floorY - 25 + reach);
            ctx.stroke();
            ctx.fillStyle = "#f15c58";
            ctx.fillRect(centerX + 19, floorY - 27 + reach, 4, 5);
          } else if (task === "hammer") {
            ctx.fillStyle = "#f3ca69";
            ctx.fillRect(centerX + 9, floorY - 20 + reach, 8, 4);
            ctx.fillStyle = "#78523a";
            ctx.fillRect(centerX + 12, floorY - 19 + reach, 2, 9);
          } else if (task === "write") {
            ctx.fillStyle = "#704c35";
            ctx.fillRect(centerX + 9, floorY - 24 + reach, 11, 14);
            ctx.fillStyle = "#fff1cc";
            ctx.fillRect(centerX + 11, floorY - 22 + reach, 7, 9);
            ctx.strokeStyle = "#c43a45";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(centerX + 12, floorY - 19 + reach);
            ctx.lineTo(centerX + 17, floorY - 19 + reach);
            ctx.moveTo(centerX + 12, floorY - 16 + reach);
            ctx.lineTo(centerX + 16, floorY - 16 + reach);
            ctx.stroke();
          } else if (task === "feed") {
            ctx.fillStyle = "#f28a36";
            ctx.beginPath();
            ctx.moveTo(centerX + 12, floorY - 16 + reach);
            ctx.lineTo(centerX + 24, floorY - 19 + reach);
            ctx.lineTo(centerX + 13, floorY - 12 + reach);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#438b48";
            ctx.fillRect(centerX + 11, floorY - 20 + reach, 4, 3);
          }
          ctx.restore();
        }

        function drawSantaWorkshopCarriedProp(x, y, item) {
          ctx.save();
          if (item === "toy") {
            ctx.fillStyle = "#cf3943";
            ctx.fillRect(x + 1, y + 5, 20, 9);
            ctx.fillStyle = "#3b9760";
            ctx.fillRect(x + 5, y + 1, 10, 5);
            ctx.fillStyle = "#f4cf67";
            ctx.fillRect(x + 8, y + 3, 3, 3);
            ctx.fillStyle = "#48352b";
            ctx.beginPath();
            ctx.arc(x + 5, y + 15, 2.5, 0, Math.PI * 2);
            ctx.arc(x + 17, y + 15, 2.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (item === "papers") {
            ctx.fillStyle = "#e9d8ae";
            ctx.fillRect(x + 3, y + 3, 17, 12);
            ctx.fillStyle = "#fff1ce";
            ctx.fillRect(x + 1, y + 1, 17, 12);
            ctx.strokeStyle = "#ad3d42";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 2, y + 7);
            ctx.lineTo(x + 17, y + 7);
            ctx.stroke();
            ctx.fillStyle = "#35764b";
            ctx.fillRect(x + 8, y + 1, 3, 12);
          } else if (item === "feed") {
            ctx.fillStyle = "#b88a52";
            ctx.beginPath();
            ctx.moveTo(x + 3, y + 5);
            ctx.lineTo(x + 7, y + 2);
            ctx.lineTo(x + 16, y + 2);
            ctx.lineTo(x + 20, y + 5);
            ctx.lineTo(x + 18, y + 15);
            ctx.lineTo(x + 5, y + 15);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#e2c47f";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x + 7, y + 3);
            ctx.lineTo(x + 8, y + 15);
            ctx.moveTo(x + 15, y + 3);
            ctx.lineTo(x + 14, y + 15);
            ctx.stroke();
          } else if (item === "lantern") {
            ctx.strokeStyle = "#513a2c";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x + 10, y + 6, 6, Math.PI, 0);
            ctx.stroke();
            ctx.fillStyle = "#d9a64f";
            ctx.fillRect(x + 4, y + 5, 12, 12);
            ctx.fillStyle = "#fff0a5";
            ctx.fillRect(x + 7, y + 8, 6, 6);
            ctx.fillStyle = "#b64a3f";
            ctx.fillRect(x + 2, y + 4, 16, 2);
          } else if (item === "ribbons") {
            ctx.fillStyle = "#d2454e";
            ctx.fillRect(x + 1, y + 5, 20, 5);
            ctx.fillStyle = "#4a9b69";
            ctx.fillRect(x + 3, y + 1, 15, 5);
            ctx.fillStyle = "#f0d47a";
            ctx.beginPath();
            ctx.arc(x + 6, y + 3.5, 2, 0, Math.PI * 2);
            ctx.arc(x + 15, y + 7.5, 2, 0, Math.PI * 2);
            ctx.fill();
          } else if (item === "cookies") {
            ctx.fillStyle = "#8b6042";
            ctx.fillRect(x + 1, y + 10, 21, 4);
            ctx.fillStyle = "#d99b50";
            for (let cookie = 0; cookie < 3; cookie++) {
              ctx.beginPath();
              ctx.arc(x + 6 + cookie * 6, y + 8, 3.5, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = "#5b3928";
            ctx.fillRect(x + 5, y + 7, 1.5, 1.5);
            ctx.fillRect(x + 12, y + 8, 1.5, 1.5);
            ctx.fillRect(x + 17, y + 6, 1.5, 1.5);
          } else {
            ctx.fillStyle = "#72523a";
            ctx.fillRect(x + 1, y + 7, 20, 8);
            ctx.fillStyle = "#c7a46d";
            ctx.fillRect(x + 3, y + 5, 16, 3);
            ctx.strokeStyle = "#e1c98d";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 7, y + 6);
            ctx.lineTo(x + 13, y + 1);
            ctx.lineTo(x + 17, y + 5);
            ctx.stroke();
          }
          ctx.restore();
        }

        function drawSantaWorkshopWalkingElf(
          anchorX,
          floorY,
          phase = 0,
          carriedItem = "papers",
        ) {
          const walkPhase = frameCount * 0.025 + phase;
          const centerX = anchorX + Math.sin(walkPhase) * 72;
          const facing = Math.cos(walkPhase) >= 0 ? 1 : -1;
          drawSantaWorkshopElf(
            centerX,
            floorY,
            "carry",
            phase,
            true,
            facing,
            carriedItem,
          );
        }

        function drawWorkshopReindeer(x, y, scale = 1, frame = 0) {
          ctx.save();
          ctx.translate(x, y + Math.sin(frame * 0.06) * 1.5);
          ctx.scale(scale, scale);
          ctx.fillStyle = "#704a35";
          ctx.beginPath();
          ctx.ellipse(0, 0, 23, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#8c6040";
          ctx.beginPath();
          ctx.ellipse(19, -12, 8, 11, -0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(25, -19, 7, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#cf514b";
          ctx.beginPath();
          ctx.arc(31, -18, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#e5d0a6";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(20, -25);
          ctx.lineTo(16, -33);
          ctx.lineTo(12, -36);
          ctx.moveTo(18, -28);
          ctx.lineTo(24, -34);
          ctx.lineTo(27, -38);
          ctx.stroke();
          ctx.strokeStyle = "#513a2c";
          ctx.lineWidth = 3;
          for (const legX of [-14, -4, 10, 17]) {
            ctx.beginPath();
            ctx.moveTo(legX, 7);
            ctx.lineTo(legX + (frame % 2 ? 1 : -1), 18);
            ctx.stroke();
          }
          ctx.restore();
        }

        function drawSantaWorkshopStation(x, area, simpleMode) {
          ctx.save();
          ctx.fillStyle = "rgba(49,24,24,0.88)";
          ctx.fillRect(x + 170, 61, 540, 30);
          ctx.strokeStyle = "#d7ad62";
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 170, 61, 540, 30);
          ctx.fillStyle = "#ffe2a0";
          ctx.font = "bold 15px Courier New";
          ctx.textAlign = "center";
          ctx.fillText(area.label, x + 440, 81);

          ctx.save();
          ctx.globalAlpha *= simpleMode ? 0.34 : 0.52;
          ctx.translate(x + 440, 335);
          ctx.scale(0.72, 0.72);
          ctx.translate(-x - 440, -335);

          if (!simpleMode && area.id === "toyAssembly") {
            ctx.fillStyle = "#704c35";
            ctx.fillRect(x + 85, 125, 165, 12);
            ctx.fillRect(x + 650, 125, 165, 12);
            for (let shelfX = 0; shelfX < 3; shelfX++) {
              const sx = x + 105 + shelfX * 55;
              ctx.fillStyle = ["#d3434c", "#e7b64f", "#3f9c68"][shelfX];
              ctx.fillRect(sx, 101, 28, 23);
              ctx.fillStyle = "#f3dbad";
              ctx.fillRect(sx + 4, 106, 20, 3);
            }
            for (let shelfX = 0; shelfX < 3; shelfX++) {
              const sx = x + 685 + shelfX * 38;
              ctx.fillStyle = ["#3f9c68", "#d3434c", "#e7b64f"][shelfX];
              ctx.fillRect(sx, 101, 25, 23);
            }
          }

          if (area.id === "toyAssembly") {
            ctx.fillStyle = "#81502e";
            ctx.fillRect(x + 155, 271, 610, 14);
            ctx.fillStyle = "#d4a467";
            ctx.fillRect(x + 155, 268, 610, 5);
            ctx.fillStyle = "#684027";
            ctx.fillRect(x + 180, 285, 12, 55);
            ctx.fillRect(x + 725, 285, 12, 55);
            drawSantaWorkshopElf(x + 235, 268, "hammer");
            drawSantaWorkshopElf(x + 335, 268, "paint");
            drawSantaWorkshopElf(x + 425, 268, "hammer");
            drawSantaWorkshopElf(x + 610, 268, "wrap");
            drawSantaWorkshopElf(x + 710, 268, "paint");
            drawWorkshopToySeeker(x + 510, 244, 44, 26, 0);
            drawSantaWorkshopGiftBox(x + 600, 248, 38, 22);
            drawSantaWorkshopWalkingElf(x + 500, 340, 0, "toy");
            drawSantaWorkshopWalkingElf(x + 650, 340, Math.PI / 2, "toy");
            drawSantaWorkshopWalkingElf(x + 790, 340, Math.PI, "toy");
          } else if (area.id === "santaOffice") {
            ctx.fillStyle = "#593b2d";
            ctx.fillRect(x + 120, 115, 145, 225);
            ctx.fillStyle = "#b8874e";
            for (let shelf = 0; shelf < 3; shelf++) {
              const sy = 143 + shelf * 37;
              ctx.fillRect(x + 128, sy, 129, 5);
              for (let book = 0; book < 7; book++) {
                ctx.fillStyle = ["#bd4244", "#39795a", "#e0b759"][book % 3];
                ctx.fillRect(x + 134 + book * 17, sy - 17, 11, 17);
              }
              ctx.fillStyle = "#b8874e";
            }
            ctx.fillStyle = "#7a4c32";
            ctx.fillRect(x + 280, 280, 460, 16);
            ctx.fillStyle = "#d6ad70";
            ctx.fillRect(x + 265, 274, 490, 8);
            ctx.fillStyle = "#4c3028";
            for (const legX of [285, 410, 590, 730]) {
              ctx.fillRect(x + legX, 296, 12, 44);
            }
            ctx.fillStyle = "#c63b43";
            ctx.fillRect(x + 423, 248, 124, 26);
            ctx.fillRect(x + 438, 268, 94, 8);
            ctx.fillStyle = "#f5dfb5";
            ctx.fillRect(x + 444, 254, 44, 3);
            drawSantaWorkshopElf(x + 300, 274, "write");
            drawSantaWorkshopElf(x + 390, 274, "write");
            drawSantaWorkshopElf(x + 575, 274, "write");
            drawSantaWorkshopElf(x + 700, 274, "wrap");
            drawSantaWorkshopWalkingElf(x + 370, 340, 0, "papers");
            drawSantaWorkshopWalkingElf(x + 520, 340, Math.PI / 2, "papers");
            drawSantaWorkshopWalkingElf(x + 650, 340, Math.PI, "papers");
            drawSantaWorkshopWalkingElf(x + 790, 340, Math.PI * 1.5, "papers");
            ctx.fillStyle = "#ffe2a0";
            ctx.font = "bold 12px Courier New";
            ctx.fillText("NICE LIST", x + 190, 107);
          } else if (area.id === "reindeerPens") {
            ctx.fillStyle = "#4d382b";
            ctx.fillRect(x + 75, 265, 810, 8);
            ctx.fillRect(x + 75, 321, 810, 8);
            for (let post = 0; post < 10; post++) {
              ctx.fillRect(x + 85 + post * 86, 255, 9, 85);
            }
            ctx.fillStyle = "#8b6744";
            ctx.fillRect(x + 82, 301, 795, 17);
            drawWorkshopReindeer(x + 235, 318, 0.9, frameCount);
            drawWorkshopReindeer(x + 470, 320, 1, frameCount + 40);
            drawWorkshopReindeer(x + 720, 318, 0.82, frameCount + 80);
            ctx.fillStyle = "#a97743";
            ctx.fillRect(x + 135, 320, 125, 20);
            ctx.fillStyle = "#dfc66e";
            ctx.fillRect(x + 143, 313, 109, 8);
            drawSantaWorkshopElf(x + 305, 336, "feed");
            drawSantaWorkshopElf(x + 555, 336, "feed");
            drawSantaWorkshopElf(x + 825, 336, "wrap");
            drawSantaWorkshopWalkingElf(x + 430, 340, Math.PI / 2, "feed");
            drawSantaWorkshopWalkingElf(x + 700, 340, 0, "feed");
          } else if (area.id === "northPole") {
            ctx.fillStyle = "#effaff";
            ctx.beginPath();
            ctx.moveTo(x + 60, 332);
            ctx.quadraticCurveTo(x + 170, 270, x + 285, 332);
            ctx.quadraticCurveTo(x + 405, 280, x + 520, 332);
            ctx.quadraticCurveTo(x + 670, 270, x + 820, 332);
            ctx.lineTo(x + 820, 350);
            ctx.lineTo(x + 60, 350);
            ctx.closePath();
            ctx.fill();
            for (let tree = 0; tree < 5; tree++) {
              const tx = x + 120 + tree * 155;
              const treeH = 48 + (tree % 2) * 14;
              ctx.fillStyle = "#345443";
              ctx.beginPath();
              ctx.moveTo(tx, 330 - treeH);
              ctx.lineTo(tx - 24, 330);
              ctx.lineTo(tx + 24, 330);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = "#dceef2";
              ctx.fillRect(tx - 2, 325 - treeH, 4, 4);
            }
            drawSantaWorkshopElf(x + 255, 340, "wrap");
            drawSantaWorkshopElf(x + 425, 340, "paint");
            drawSantaWorkshopElf(x + 605, 340, "hammer");
            drawSantaWorkshopElf(x + 760, 340, "wrap");
            drawSantaWorkshopGiftBox(x + 490, 310, 25, 25);
            drawSantaWorkshopWalkingElf(x + 350, 340, 0, "lantern");
            drawSantaWorkshopWalkingElf(x + 500, 340, Math.PI / 2, "lantern");
            drawSantaWorkshopWalkingElf(x + 670, 340, Math.PI, "lantern");
          } else if (area.id === "giftWrapping") {
            ctx.fillStyle = "#75482f";
            ctx.fillRect(x + 90, 297, 780, 18);
            ctx.fillStyle = "#efc66c";
            ctx.fillRect(x + 90, 291, 780, 6);
            ctx.fillStyle = "#4b3329";
            ctx.fillRect(x + 120, 315, 12, 25);
            ctx.fillRect(x + 820, 315, 12, 25);
            for (let box = 0; box < 5; box++) {
              drawSantaWorkshopGiftBox(
                x + 175 + box * 125,
                264 - (box % 2) * 8,
                34,
                27,
              );
            }
            drawSantaWorkshopElf(x + 145, 291, "wrap");
            drawSantaWorkshopElf(x + 315, 291, "paint");
            drawSantaWorkshopElf(x + 490, 291, "wrap");
            drawSantaWorkshopElf(x + 665, 291, "write");
            drawSantaWorkshopElf(x + 835, 291, "wrap");
            drawSantaWorkshopWalkingElf(x + 390, 340, 0, "ribbons");
            drawSantaWorkshopWalkingElf(x + 540, 340, Math.PI / 2, "ribbons");
            drawSantaWorkshopWalkingElf(x + 690, 340, Math.PI, "ribbons");
          } else if (area.id === "candyKitchen") {
            for (let oven = 0; oven < 3; oven++) {
              const ox = x + 140 + oven * 245;
              ctx.fillStyle = "#4b3b38";
              ctx.fillRect(ox, 180, 180, 160);
              ctx.fillStyle = "#c38452";
              ctx.fillRect(ox + 10, 190, 160, 12);
              ctx.fillStyle = "#26252b";
              ctx.fillRect(ox + 24, 225, 132, 76);
              ctx.fillStyle = "rgba(255,163,72,0.45)";
              ctx.fillRect(ox + 30, 231, 120, 64);
              ctx.fillStyle = "#d8a664";
              ctx.fillRect(ox + 6, 316, 168, 9);
              ctx.fillStyle = "#fff0d2";
              ctx.font = "bold 9px Courier New";
              ctx.fillText("OVEN " + (oven + 1), ox + 90, 216);
            }
            ctx.fillStyle = "#9b6940";
            ctx.fillRect(x + 80, 286, 790, 12);
            ctx.fillStyle = "#f1d190";
            ctx.fillRect(x + 80, 281, 790, 5);
            ctx.fillStyle = "#5c3d2c";
            for (const supportX of [x + 125, x + 330, x + 535, x + 740, x + 835]) {
              ctx.fillRect(supportX, 298, 12, 42);
            }
            drawSantaWorkshopElf(x + 115, 281, "paint");
            drawSantaWorkshopElf(x + 330, 281, "wrap");
            drawSantaWorkshopElf(x + 545, 281, "hammer");
            drawSantaWorkshopElf(x + 760, 281, "write");
            for (let cookie = 0; cookie < 9; cookie++) {
              ctx.fillStyle = cookie % 2 ? "#c98a43" : "#e4bd70";
              ctx.beginPath();
              ctx.arc(x + 170 + cookie * 75, 274, 5, 0, Math.PI * 2);
              ctx.fill();
            }
            drawSantaWorkshopWalkingElf(x + 450, 340, 0, "cookies");
            drawSantaWorkshopWalkingElf(x + 830, 340, Math.PI / 2, "cookies");
          } else {
            ctx.fillStyle = "#45312b";
            ctx.beginPath();
            ctx.moveTo(x + 235, 286);
            ctx.lineTo(x + 285, 249);
            ctx.lineTo(x + 640, 249);
            ctx.lineTo(x + 692, 286);
            ctx.lineTo(x + 660, 310);
            ctx.lineTo(x + 276, 310);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#d7ad62";
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.strokeStyle = "#bfa06d";
            ctx.lineWidth = 5;
            ctx.beginPath();
            for (const supportX of [x + 315, x + 405, x + 535, x + 635]) {
              ctx.moveTo(supportX, 307);
              ctx.lineTo(supportX, 340);
            }
            ctx.stroke();
            ctx.strokeStyle = "#4b342e";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(x + 250, 338);
            ctx.lineTo(x + 680, 338);
            ctx.stroke();
            ctx.fillStyle = "#d9434e";
            ctx.fillRect(x + 306, 263, 285, 5);
            ctx.fillStyle = "#efd18b";
            ctx.fillRect(x + 347, 273, 28, 18);
            ctx.fillRect(x + 402, 266, 34, 24);
            ctx.fillRect(x + 465, 274, 30, 17);
            ctx.fillStyle = "#704c35";
            ctx.fillRect(x + 160, 310, 44, 28);
            ctx.fillRect(x + 740, 306, 48, 32);
            drawSantaWorkshopElf(x + 280, 286, "load");
            drawSantaWorkshopElf(x + 410, 286, "hammer");
            drawSantaWorkshopElf(x + 540, 286, "load");
            drawSantaWorkshopElf(x + 645, 292, "load");
            drawSantaWorkshopWalkingElf(x + 360, 340, 0, "tools");
            drawSantaWorkshopWalkingElf(x + 530, 340, Math.PI / 2, "tools");
            drawSantaWorkshopWalkingElf(x + 690, 340, Math.PI, "tools");
          }
          ctx.restore();
          ctx.restore();
        }

        function drawSantaWorkshopBackground(camX, simpleMode = false) {
          const stationWidth = 960;
          const loopWidth = stationWidth * 4;
          const area = getSantaWorkshopArea();
          const isOutside = area.id === "northPole";
          const isReindeerPens = area.id === "reindeerPens";
          const progress = Math.max(
            0,
            (Math.max(1, currentLevel) - 1) * stationWidth + camX,
          );
          const loopProgress = ((progress % loopWidth) + loopWidth) % loopWidth;
          const stationOffset = loopProgress % stationWidth;
          const wall = ctx.createLinearGradient(0, 0, 0, 400);
          wall.addColorStop(0, area.palette.wall[0]);
          wall.addColorStop(isOutside ? 0.6 : 0.58, area.palette.wall[1]);
          wall.addColorStop(1, area.palette.wall[2]);
          ctx.fillStyle = wall;
          ctx.fillRect(0, 0, 800, 400);

          if (!isOutside && !isReindeerPens) {
            ctx.fillStyle = area.palette.ceiling;
            ctx.fillRect(0, 0, 800, 48);
            ctx.fillStyle = area.palette.beam;
            const beamOffset = (progress * 0.16) % 170;
            for (let beamX = -beamOffset - 170; beamX < 850; beamX += 170) {
              ctx.fillRect(beamX, 0, 12, 54);
            }
          }

          if (!isOutside && !isReindeerPens) {
            const windowOffset = (progress * 0.1) % 280;
            for (let windowX = -windowOffset - 280; windowX < 900; windowX += 280) {
              ctx.fillStyle = "#193b50";
              ctx.fillRect(windowX + 24, 77, 208, 112);
              const night = ctx.createLinearGradient(0, 77, 0, 189);
              night.addColorStop(0, "#244b66");
              night.addColorStop(1, "#a9d8e6");
              ctx.fillStyle = night;
              ctx.fillRect(windowX + 29, 82, 198, 102);
              ctx.fillStyle = "rgba(255,255,255,0.86)";
              for (let flake = 0; flake < 8; flake++) {
                const fx = windowX + 38 + ((flake * 37 + frameCount * (0.25 + (flake % 3) * 0.08)) % 180);
                const fy = 91 + ((flake * 19 + frameCount * 0.45) % 82);
                ctx.fillRect(fx, fy, flake % 3 === 0 ? 3 : 2, 2);
              }
              ctx.fillStyle = "#5d432f";
              ctx.fillRect(windowX + 24, 130, 208, 8);
              ctx.fillRect(windowX + 125, 77, 6, 112);
              ctx.fillStyle = "#d6b77c";
              ctx.fillRect(windowX + 18, 71, 220, 7);
              ctx.fillRect(windowX + 18, 188, 220, 7);
            }
          }

          ctx.strokeStyle = "#214b39";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(0, 57);
          ctx.quadraticCurveTo(200, 99, 400, 57);
          ctx.quadraticCurveTo(600, 15, 800, 57);
          ctx.stroke();
          const bulbColors = ["#e7424c", "#f4d15d", "#55c77c", "#7edcff"];
          for (let bulb = 0; bulb < 16; bulb++) {
            const bx = bulb * 54;
            const by = 57 + Math.sin(bx / 800 * Math.PI * 2) * 21;
            ctx.fillStyle = bulbColors[bulb % bulbColors.length];
            ctx.shadowColor = ctx.fillStyle;
            ctx.shadowBlur = simpleMode ? 2 : 8;
            ctx.beginPath();
            ctx.arc(bx, by + 7, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.shadowBlur = 0;

          if (isOutside) {
            ctx.fillStyle = area.palette.floor;
            ctx.fillRect(0, 335, 800, 65);
            ctx.fillStyle = area.palette.floorLine;
            for (let flake = 0; flake < 45; flake++) {
              const fx = (flake * 83 + frameCount * (0.15 + (flake % 4) * 0.08)) % 800;
              const fy = (flake * 47 + frameCount * 0.35) % 325;
              ctx.fillRect(fx, fy, flake % 3 === 0 ? 3 : 2, 2);
            }
            ctx.fillStyle = area.palette.floorTop;
            ctx.fillRect(0, 335, 800, 5);
          } else {
            ctx.fillStyle = area.palette.floor;
            ctx.fillRect(0, 335, 800, 65);
            ctx.fillStyle = area.palette.floorTop;
            ctx.fillRect(0, 335, 800, 8);
            ctx.fillStyle = area.palette.floorLine;
            const floorOffset = (progress * 0.55) % 90;
            for (let floorX = -floorOffset; floorX < 800; floorX += 90) {
              ctx.fillRect(floorX, 344, 2, 56);
            }
            if (!isReindeerPens) {
              ctx.fillStyle = "#c43e49";
              ctx.fillRect(0, 329, 800, 5);
              ctx.fillStyle = "#e7bd66";
              for (let stripeX = -40 - floorOffset; stripeX < 840; stripeX += 42) {
                ctx.fillRect(stripeX, 329, 21, 5);
              }
            }
          }

          for (let tile = -1; tile <= 1; tile++) {
            const tileX = tile * stationWidth - stationOffset;
            drawSantaWorkshopStation(tileX, area, simpleMode);
          }
        }

        function drawSantaWorkshopPlatform(platform, camX, touched) {
          const x = platform.x - camX;
          const y = platform.y;
          ctx.fillStyle = touched ? "#6840a0" : "#126b70";
          ctx.fillRect(x, y, platform.w, platform.h);
          ctx.fillStyle = "#ffe17a";
          ctx.fillRect(x, y, platform.w, Math.min(5, platform.h));
          ctx.strokeStyle = "#f4f0dc";
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 0.5, y + 0.5, platform.w - 1, platform.h - 1);
          for (let stripeX = 5; stripeX < platform.w - 5; stripeX += 28) {
            ctx.fillStyle = Math.floor(stripeX / 28) % 2 ? "#70d69b" : "#ff6d68";
            ctx.fillRect(x + stripeX, y + 7, 7, Math.max(2, platform.h - 8));
          }
        }

        function drawSantaWorkshopDoor(x, y, w, h) {
          const doorW = Math.max(52, w + 12);
          const doorH = Math.max(66, h + 24);
          const doorX = x + (w - doorW) / 2;
          const doorY = y + h - doorH;
          const archInset = 5;

          ctx.save();
          ctx.shadowBlur = 14;
          ctx.shadowColor = "rgba(255,218,122,0.65)";
          ctx.fillStyle = "#f0d99e";
          ctx.beginPath();
          ctx.moveTo(doorX, doorY + doorH);
          ctx.lineTo(doorX, doorY + 18);
          ctx.quadraticCurveTo(doorX, doorY, doorX + doorW / 2, doorY);
          ctx.quadraticCurveTo(doorX + doorW, doorY, doorX + doorW, doorY + 18);
          ctx.lineTo(doorX + doorW, doorY + doorH);
          ctx.closePath();
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.fillStyle = "#9a3e3d";
          ctx.beginPath();
          ctx.moveTo(doorX + archInset, doorY + doorH - 4);
          ctx.lineTo(doorX + archInset, doorY + 19);
          ctx.quadraticCurveTo(doorX + archInset, doorY + 5, doorX + doorW / 2, doorY + 5);
          ctx.quadraticCurveTo(doorX + doorW - archInset, doorY + 5, doorX + doorW - archInset, doorY + 19);
          ctx.lineTo(doorX + doorW - archInset, doorY + doorH - 4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#b95449";
          ctx.fillRect(doorX + 10, doorY + 29, doorW - 20, 2);
          ctx.fillRect(doorX + 10, doorY + 48, doorW - 20, 2);
          ctx.strokeStyle = "#713638";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(doorX + 10, doorY + 31, doorW - 20, 15);
          ctx.strokeRect(doorX + 10, doorY + 50, doorW - 20, 11);
          ctx.fillStyle = "#ffe28a";
          ctx.beginPath();
          ctx.arc(doorX + doorW - 12, doorY + doorH * 0.67, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#28734b";
          ctx.beginPath();
          ctx.arc(doorX + doorW / 2, doorY + 21, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#d9434e";
          ctx.beginPath();
          ctx.arc(doorX + doorW / 2, doorY + 21, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#382326";
          ctx.fillRect(doorX + 4, doorY - 12, doorW - 8, 10);
          ctx.fillStyle = "#ffe7ad";
          ctx.font = "bold 8px Courier New";
          ctx.textAlign = "center";
          ctx.fillText("NEXT AREA", doorX + doorW / 2, doorY - 4);
          ctx.restore();
        }

        function drawSantaWorkshopGiftBox(x, y, w, h, ghost = false) {
          ctx.save();
          if (ghost) ctx.globalAlpha *= 0.48;
          ctx.fillStyle = ghost ? "#f5e9d8" : "#c93643";
          ctx.fillRect(x, y, w, h);
          ctx.fillStyle = ghost ? "#b9e8ff" : "#f2d16d";
          ctx.fillRect(x + w * 0.42, y, Math.max(3, w * 0.16), h);
          ctx.fillRect(x, y + h * 0.42, w, Math.max(3, h * 0.16));
          ctx.strokeStyle = ghost ? "#e9fbff" : "#ffeab0";
          ctx.lineWidth = Math.max(1, Math.min(2, w * 0.06));
          ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
          ctx.beginPath();
          ctx.ellipse(x + w * 0.38, y - 2, w * 0.18, h * 0.14, -0.5, 0, Math.PI * 2);
          ctx.ellipse(x + w * 0.62, y - 2, w * 0.18, h * 0.14, 0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        function drawSantaWorkshopCandySpike(x, baseY, w, h, shape) {
          if (w <= 0 || h <= 0) return;
          const count = shape === "split" ? 2 : shape === "wide" ? 3 : 1;
          const gap = count > 1 ? Math.max(2, w * 0.08) : 0;
          const spikeW = (w - gap * (count - 1)) / count;
          ctx.save();
          for (let i = 0; i < count; i++) {
            const sx = x + i * (spikeW + gap);
            const spikeH = h * (count === 3 && i === 1 ? 1.12 : 1);
            ctx.beginPath();
            ctx.moveTo(sx, baseY);
            ctx.lineTo(sx + spikeW * 0.5, baseY - spikeH);
            ctx.lineTo(sx + spikeW, baseY);
            ctx.closePath();
            ctx.save();
            ctx.clip();
            ctx.fillStyle = "#ce3442";
            ctx.fillRect(sx, baseY - spikeH, spikeW, spikeH);
            ctx.strokeStyle = "#fff0cf";
            ctx.lineWidth = Math.max(2, spikeW * 0.22);
            for (let stripeY = baseY - spikeH; stripeY < baseY + spikeW; stripeY += Math.max(6, spikeW * 0.55)) {
              ctx.beginPath();
              ctx.moveTo(sx - spikeW, stripeY);
              ctx.lineTo(sx + spikeW * 2, stripeY - spikeW * 1.3);
              ctx.stroke();
            }
            ctx.restore();
            ctx.strokeStyle = "#ffe9bd";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          ctx.restore();
        }

        function drawWorkshopToySeeker(x, y, w, h, rotation = 0) {
          const bob = Math.sin(frameCount * 0.08) * 1.2;
          ctx.save();
          ctx.translate(x + w / 2, y + h / 2 + bob);
          ctx.rotate(rotation * 0.025);
          ctx.fillStyle = "#a72d38";
          ctx.fillRect(-w * 0.42, -h * 0.3, w * 0.84, h * 0.72);
          ctx.fillStyle = "#e0b95e";
          ctx.fillRect(-w * 0.48, -h * 0.42, w * 0.96, Math.max(2, h * 0.16));
          ctx.fillStyle = "#f8e6bf";
          ctx.fillRect(-w * 0.24, -h * 0.08, Math.max(2, w * 0.16), Math.max(2, h * 0.16));
          ctx.fillRect(w * 0.08, -h * 0.08, Math.max(2, w * 0.16), Math.max(2, h * 0.16));
          ctx.fillStyle = "#29202a";
          ctx.fillRect(-w * 0.18, -h * 0.04, Math.max(1, w * 0.06), Math.max(1, h * 0.1));
          ctx.fillRect(w * 0.14, -h * 0.04, Math.max(1, w * 0.06), Math.max(1, h * 0.1));
          ctx.strokeStyle = "#e0b95e";
          ctx.lineWidth = Math.max(1, w * 0.06);
          ctx.beginPath();
          ctx.moveTo(0, -h * 0.3);
          ctx.lineTo(0, -h * 0.52);
          ctx.stroke();
          ctx.fillStyle = "#55c77c";
          ctx.beginPath();
          ctx.arc(0, -h * 0.55, Math.max(1.5, w * 0.07), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        function drawSantaWorkshopCandyWall(x, y, w, h) {
          if (h <= 0) return;
          ctx.save();
          const syrup = ctx.createLinearGradient(x, y, x + w, y);
          syrup.addColorStop(0, "#a72f38");
          syrup.addColorStop(0.5, "#e65b47");
          syrup.addColorStop(1, "#a72f38");
          ctx.fillStyle = syrup;
          ctx.fillRect(x, y, w, h);
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          ctx.strokeStyle = "rgba(255,239,202,0.82)";
          ctx.lineWidth = Math.max(5, Math.min(12, w * 0.28));
          for (let stripe = -h; stripe < w + h; stripe += 30) {
            ctx.beginPath();
            ctx.moveTo(x + stripe, y + h);
            ctx.lineTo(x + stripe + h, y);
            ctx.stroke();
          }
          ctx.restore();
          ctx.fillStyle = "#fff1d2";
          ctx.beginPath();
          ctx.moveTo(x, y + 4);
          for (let wave = 0; wave <= w; wave += 12) {
            ctx.lineTo(x + wave, y + 3 + Math.sin(wave * 0.25 + frameCount * 0.08) * 3);
          }
          ctx.lineTo(x + w, y);
          ctx.lineTo(x, y);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        function drawSantaWorkshopGravityWell(cx, cy, radius, core) {
          ctx.save();
          const glow = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius);
          glow.addColorStop(0, "rgba(32,18,26,0.96)");
          glow.addColorStop(0.5, "rgba(137,35,48,0.62)");
          glow.addColorStop(1, "rgba(137,35,48,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
          for (let ring = 0; ring < 3; ring++) {
            ctx.beginPath();
            ctx.ellipse(
              cx,
              cy,
              radius * (0.38 + ring * 0.2),
              radius * (0.24 + ring * 0.16),
              frameCount * (ring % 2 ? -0.002 : 0.002),
              frameCount * 0.025 + ring,
              frameCount * 0.025 + ring + Math.PI * 1.35,
            );
            ctx.strokeStyle = ring % 2 ? "#f4d06e" : "#e3444d";
            ctx.lineWidth = Math.max(2, radius * 0.035);
            ctx.stroke();
          }
          ctx.fillStyle = "#21151b";
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(7, radius * 0.16), 0, Math.PI * 2);
          ctx.fill();
          if (core > 0) {
            ctx.fillStyle = "#d9b45c";
            ctx.beginPath();
            ctx.arc(cx, cy, core + Math.sin(frameCount / 5) * 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#38202b";
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(3, core * 0.42), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        function drawSantaHat(x, y, width) {
          ctx.save();
          ctx.fillStyle = "#d32f3d";
          ctx.beginPath();
          ctx.moveTo(x + 2, y + 3);
          ctx.lineTo(x + width * 0.35, y - 5);
          ctx.quadraticCurveTo(x + width * 0.7, y - 10, x + width - 2, y + 1);
          ctx.lineTo(x + width - 1, y + 4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#fff5e3";
          ctx.fillRect(x + 1, y + 1, width - 2, 3);
          ctx.beginPath();
          ctx.arc(x + width - 2, y - 5, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        function triggerWinterCarCrash() {
          if (currentTheme !== "winter" || winterCrashWorldX !== null) return;
          winterCrashWorldX =
            260 + Math.random() * 280 + (player.x - 150) * 0.56;
          winterCrashAge = 0;
          winterCrashCooldown = 900;
        }

        function clearWinterCarCrash() {
          winterCrashWorldX = null;
          winterCrashAge = 0;
        }

        function drawWinterCarCrash(screenX) {
          const age = winterCrashAge;
          const buildup = Math.min(1, age / winterCrashIgnitionFrames);
          const burnProgress = Math.min(
            1,
            Math.max(0, (age - winterCrashIgnitionFrames) / winterCrashBurnFrames),
          );
          const opacity = 1 - burnProgress;
          const smokeStrength =
            age < winterCrashIgnitionFrames ? 0.35 + buildup * 0.65 : 1 - burnProgress * 0.4;
          const smokePuffs = 3 + Math.floor(buildup * 5);

          ctx.save();
          for (let i = 0; i < smokePuffs; i++) {
            const phase = (frameCount * (0.012 + buildup * 0.014) + i * 0.23) % 1;
            const drift =
              Math.sin(frameCount * 0.018 + i * 2.1) * (5 + buildup * 9) +
              phase * (8 + buildup * 10);
            const radius = (4 + buildup * 7 + (i % 3) * 2) * (0.65 + phase * 0.55);
            ctx.globalAlpha = opacity * smokeStrength * (0.18 + (1 - phase) * 0.3);
            ctx.fillStyle = "#56616a";
            ctx.beginPath();
            ctx.arc(
              screenX - 17 + (i % 4) * 11 + drift,
              366 - phase * (20 + smokeStrength * 34) - Math.floor(i / 4) * 5,
              radius,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }

          const smallFireProgress = Math.max(
            0,
            Math.min(1, (buildup - 0.88) / 0.12),
          );
          const fireLevel =
            age < winterCrashIgnitionFrames
              ? smallFireProgress * 0.3
              : Math.min(1, 0.72 + (age - winterCrashIgnitionFrames) / 90);
          if (fireLevel > 0) {
            for (let i = -1; i <= 1; i++) {
              const flicker = 0.78 + Math.sin(frameCount * 0.19 + i * 2) * 0.22;
              const flameHeight = (8 + fireLevel * 34) * flicker;
              const flameWidth = 5 + fireLevel * 4;
              const flameX = screenX + i * 9;
              ctx.globalAlpha = opacity;
              ctx.fillStyle = "#f4511e";
              ctx.beginPath();
              ctx.moveTo(flameX - flameWidth, 372);
              ctx.quadraticCurveTo(
                flameX - flameWidth * 0.8,
                372 - flameHeight * 0.55,
                flameX,
                372 - flameHeight,
              );
              ctx.quadraticCurveTo(
                flameX + flameWidth * 1.15,
                372 - flameHeight * 0.48,
                flameX + flameWidth,
                372,
              );
              ctx.fill();
              ctx.fillStyle = "#ffc247";
              ctx.beginPath();
              ctx.moveTo(flameX - flameWidth * 0.42, 372);
              ctx.quadraticCurveTo(
                flameX - flameWidth * 0.2,
                372 - flameHeight * 0.35,
                flameX,
                372 - flameHeight * 0.65,
              );
              ctx.quadraticCurveTo(
                flameX + flameWidth * 0.45,
                372 - flameHeight * 0.28,
                flameX + flameWidth * 0.42,
                372,
              );
              ctx.fill();
            }
          }

          const sparkProgress =
            age < winterCrashIgnitionFrames
              ? Math.max(0, Math.min(1, (age / winterCrashIgnitionFrames - 0.75) / 0.25))
              : 1;
          if (sparkProgress > 0) {
            ctx.globalAlpha = opacity * sparkProgress;
            ctx.strokeStyle = "#ffe17a";
            ctx.lineWidth = 2;
            for (let i = 0; i < 6; i++) {
              const angle = frameCount * 0.12 + (i / 6) * Math.PI * 2;
              const innerRadius = 9 + (i % 3) * 3;
              const outerRadius =
                innerRadius + 4 + Math.sin(frameCount * 0.3 + i) * 4;
              ctx.beginPath();
              ctx.moveTo(
                screenX + Math.cos(angle) * innerRadius,
                372 + Math.sin(angle) * 7,
              );
              ctx.lineTo(
                screenX + Math.cos(angle) * outerRadius,
                372 + Math.sin(angle) * outerRadius,
              );
              ctx.stroke();
            }
          }

          if (age >= winterCrashIgnitionFrames && age < winterCrashIgnitionFrames + 45) {
            const burstProgress = (age - winterCrashIgnitionFrames) / 45;
            ctx.globalAlpha = opacity * (1 - burstProgress) * 0.7;
            ctx.strokeStyle = "#ff9c32";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(screenX, 372, 10 + burstProgress * 38, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.globalAlpha = opacity;
          ctx.save();
          ctx.translate(screenX, 379);
          ctx.rotate(Math.PI);
          drawWinterCar(-25, -15, "#9f3f48", false);
          ctx.restore();
          ctx.restore();
        }

        function drawWinterCar(x, y, color, facesLeft) {
          ctx.save();
          ctx.translate(x + (facesLeft ? 50 : 0), y);
          if (facesLeft) ctx.scale(-1, 1);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(2, 13);
          ctx.lineTo(3, 8);
          ctx.quadraticCurveTo(4, 5, 9, 5);
          ctx.lineTo(17, 5);
          ctx.lineTo(23, 0);
          ctx.lineTo(36, 0);
          ctx.quadraticCurveTo(40, 0, 43, 6);
          ctx.lineTo(48, 8);
          ctx.quadraticCurveTo(50, 9, 50, 12);
          ctx.lineTo(50, 14);
          ctx.lineTo(2, 14);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#cde1e8";
          ctx.beginPath();
          ctx.moveTo(20, 5);
          ctx.lineTo(25, 1.5);
          ctx.lineTo(35, 1.5);
          ctx.quadraticCurveTo(38, 1.5, 40, 5);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#19252d";
          ctx.beginPath();
          ctx.arc(13, 14, 4, 0, Math.PI * 2);
          ctx.arc(40, 14, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#b8c5c9";
          ctx.beginPath();
          ctx.arc(13, 14, 1.8, 0, Math.PI * 2);
          ctx.arc(40, 14, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffe6aa";
          ctx.fillRect(47, 9, 2, 3);
          ctx.fillStyle = "#f08c83";
          ctx.fillRect(3, 9, 2, 3);
          ctx.restore();
        }

        function drawWinterSnowfall() {
          ctx.save();
          for (let i = 0; i < 58; i++) {
            const speed = 0.8 + (i % 5) * 0.28;
            const x = ((i * 149 + frameCount * (0.32 + (i % 4) * 0.08)) % 840) - 20;
            const y = (i * 71 + frameCount * speed) % 430 - 15;
            const sway = Math.sin(frameCount * 0.018 + i * 1.7) * (2 + (i % 4));
            const size = i % 7 === 0 ? 2.4 : 1.3 + (i % 3) * 0.45;
            ctx.globalAlpha = 0.35 + (i % 5) * 0.11;
            ctx.fillStyle = "#f4fbff";
            ctx.beginPath();
            ctx.arc(x + sway, y, size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Core world rendering in current theme
        function drawScene() {
          const t = themes[currentTheme];
          ctx.save();
          if (shake > 0)
            ctx.translate(
              (Math.random() - 0.5) * shake,
              (Math.random() - 0.5) * shake,
            );
          const camX = player.x - 150;
          const backgroundScale =
            getGravityWellTeleportLayerScale("background");
          ctx.save();
          ctx.translate(400, 200);
          ctx.scale(backgroundScale, backgroundScale);
          ctx.translate(-400, -200);
          if (currentTheme === "santasworkshop") {
            drawSantaWorkshopBackground(camX, simpleBackgroundMode);
          } else if (simpleBackgroundMode) {
            drawSimpleThemeBackground(currentTheme, t, camX);
          } else if (t.aurora) {
            let s = Math.sin(frameCount / 100) * 20;
            let g = ctx.createLinearGradient(0, 0, 0, 400);
            g.addColorStop(0, "#000033");
            g.addColorStop(1, "#660099");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 400);
          } else if (t.bgImage) {
            const bgImage = getThemeBackgroundImage(currentTheme);
            if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) {
              ctx.drawImage(bgImage, 0, 0, 800, 400);
              ctx.fillStyle = "rgba(11, 61, 46, 0.12)";
              ctx.fillRect(0, 0, 800, 400);
            } else {
              ctx.fillStyle = t.bg;
              ctx.fillRect(0, 0, 800, 400);
            }
          } else if (currentTheme === "winter") {
            drawWinterTownBackground(camX);
          } else if (currentTheme === "sunny") {
            let g = ctx.createLinearGradient(0, 0, 0, 400);
            g.addColorStop(0, "#87CEEB");
            g.addColorStop(1, "#e0f6ff");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 400);
            // Draw clouds
            ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
            ctx.globalAlpha = 0.8;
            const cloudOffset = (camX * 0.3) % 800;
            sunnyClouds.forEach((cloud) => {
              const cx = cloud.x - cloudOffset;
              if (cx > -cloud.w && cx < 800) {
                const r = cloud.h * 0.5;
                const midR = cloud.h * 0.62;
                ctx.beginPath();
                ctx.arc(cx, cloud.y, r, 0, Math.PI * 2);
                ctx.arc(cx + cloud.w * 0.3, cloud.y - cloud.h * 0.25, midR, 0, Math.PI * 2);
                ctx.arc(cx + cloud.w * 0.6, cloud.y, r, 0, Math.PI * 2);
                ctx.fill();
              }
            });
            ctx.globalAlpha = 1;
          } else if (currentTheme === "toybox") {
            let g = ctx.createLinearGradient(0, 0, 0, 400);
            g.addColorStop(0, "#ffeb3b");
            g.addColorStop(1, "#fbc02d");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 400);
          } else if (currentTheme === "deepsea") {
            let g = ctx.createLinearGradient(0, 0, 0, 400);
            g.addColorStop(0, "#0077be");
            g.addColorStop(1, "#001a33");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 400);
          } else if (currentTheme === "cyber") {
            let g = ctx.createLinearGradient(0, 0, 0, 400);
            g.addColorStop(0, "#2a0a4a");
            g.addColorStop(0.5, "#4a105a");
            g.addColorStop(1, "#6a1a7a");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 400);
          } else if (currentTheme === "glitchworld") {
            const base = ctx.createLinearGradient(0, 0, 800, 400);
            base.addColorStop(0, "#04010e");
            base.addColorStop(0.45, "#12062c");
            base.addColorStop(1, "#020307");
            ctx.fillStyle = base;
            ctx.fillRect(0, 0, 800, 400);

            const drift = frameCount * 1.35;
            for (let i = 0; i < 16; i++) {
              const bandY = (i * 29 + drift) % 420;
              const width = 260 + ((i % 4) * 70);
              const startX = ((i * 93 - camX * 0.2) % 1000) - 120;
              const color = i % 2 === 0 ? "rgba(255,50,170,0.12)" : "rgba(80,255,245,0.1)";
              ctx.fillStyle = color;
              ctx.fillRect(startX, bandY, width, 2);
            }

            for (let y = 0; y < 400; y += 5) {
              const alpha = 0.06 + Math.sin((frameCount + y) * 0.08) * 0.03;
              ctx.fillStyle = `rgba(150,140,255,${alpha})`;
              ctx.fillRect(0, y, 800, 1);
            }

            for (let i = 0; i < 14; i++) {
              const shardX = ((i * 171 + frameCount * (0.9 + (i % 3) * 0.25)) % 980) - 90;
              const shardY = (i * 51 + Math.sin(frameCount * 0.03 + i) * 18 + 20) % 380;
              const len = 12 + (i % 5) * 6;
              ctx.strokeStyle = i % 2 === 0 ? "rgba(255,70,190,0.45)" : "rgba(90,250,255,0.45)";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(shardX, shardY);
              ctx.lineTo(shardX + len, shardY - len * 0.5);
              ctx.stroke();
            }
          } else if (currentTheme === "easter") {
            let g = ctx.createLinearGradient(0, 0, 0, 400);
            g.addColorStop(0, "#f9f3ff");
            g.addColorStop(0.55, "#e8f7ff");
            g.addColorStop(1, "#fef1d7");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 400);

            // Soft horizontal color ribbons.
            const bands = ["rgba(255,190,220,0.25)", "rgba(180,240,225,0.22)", "rgba(255,230,160,0.22)"];
            for (let i = 0; i < 7; i++) {
              const y = 28 + i * 50 + Math.sin(frameCount * 0.02 + i) * 8;
              ctx.fillStyle = bands[i % bands.length];
              ctx.fillRect(0, y, 800, 18);
            }

            // Floating egg confetti.
            for (let i = 0; i < 18; i++) {
              const px = ((i * 123 + frameCount * (0.35 + (i % 4) * 0.08)) % 940) - 70;
              const py = 25 + ((i * 41 + Math.sin(frameCount * 0.015 + i) * 30) % 330);
              const hue = i % 3;
              ctx.fillStyle =
                hue === 0
                  ? "rgba(255,166,201,0.55)"
                  : hue === 1
                    ? "rgba(151,230,203,0.55)"
                    : "rgba(255,218,138,0.55)";
              ctx.beginPath();
              ctx.ellipse(px, py, 4, 6, Math.sin(i + frameCount * 0.01) * 0.5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (currentTheme === "tjtheme") {
            const sky = ctx.createLinearGradient(0, 0, 0, 400);
            sky.addColorStop(0, "#d9c1ef");
            sky.addColorStop(0.55, "#bf94e4");
            sky.addColorStop(1, "#8f5ab9");
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, 800, 400);

            for (let i = 0; i < 14; i++) {
              const sx = ((i * 147 + frameCount * (0.35 + (i % 4) * 0.12)) % 980) - 110;
              const sy = 30 + i * 18 + Math.sin(frameCount * 0.03 + i) * 16;
              ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(255,220,140,0.09)";
              ctx.beginPath();
              ctx.arc(sx, sy, 16 + (i % 4) * 7, 0, Math.PI * 2);
              ctx.fill();
            }

            const cityScroll = (camX * 0.12) % 220;
            for (let i = 0; i < 12; i++) {
              const bx = i * 78 - cityScroll - 40;
              const bh = 70 + (i % 5) * 28 + (i % 3) * 12;
              const by = 400 - bh;
              ctx.fillStyle = i % 2 === 0 ? "#34254f" : "#493062";
              ctx.fillRect(bx, by, 56, bh);
              ctx.fillStyle = "rgba(255,255,255,0.18)";
              for (let w = 0; w < 4; w++) {
                for (let h = 0; h < 6; h++) {
                  if ((w + h + i + frameCount) % 3 === 0) {
                    ctx.fillRect(bx + 8 + w * 10, by + 8 + h * 14, 4, 6);
                  }
                }
              }
            }

            for (let i = 0; i < 16; i++) {
              const dx = ((i * 97 + frameCount * 1.6) % 920) - 60;
              const dy = 180 + Math.sin(frameCount * 0.05 + i) * 16 + (i % 4) * 6;
              ctx.fillStyle = i % 2 === 0 ? "rgba(255,220,120,0.28)" : "rgba(255,140,140,0.28)";
              ctx.fillRect(dx, dy, 14 + (i % 3) * 5, 6 + (i % 2) * 3);
            }

            for (let i = 0; i < 6; i++) {
              const puffX = ((i * 185 + frameCount * (0.28 + i * 0.03)) % 950) - 70;
              const puffY = 64 + Math.sin(frameCount * 0.025 + i) * 22 + i * 4;
              ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(255,230,170,0.07)";
              ctx.beginPath();
              ctx.arc(puffX, puffY, 24 + i * 3, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (currentTheme === "aprilfools") {
            const pulse = 0.5 + 0.5 * Math.sin(frameCount * 0.055);
            let g = ctx.createLinearGradient(0, 0, 800, 400);
            g.addColorStop(0, "#fff1f8");
            g.addColorStop(0.3, "#e6fbff");
            g.addColorStop(0.6, "#f9ecff");
            g.addColorStop(1, "#fff6d8");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 400);

            // Fast moving pastel stripes with phase offsets for chaotic motion.
            for (let i = 0; i < 17; i++) {
              const y =
                ((i * 31 + frameCount * (1.8 + (i % 4) * 0.4)) % 470) - 35 +
                Math.sin(frameCount * 0.09 + i * 1.9) * 12;
              const h = 10 + (i % 3) * 6;
              ctx.fillStyle =
                i % 3 === 0
                  ? `rgba(255,167,226,${0.15 + pulse * 0.2})`
                  : i % 3 === 1
                    ? `rgba(174,241,255,${0.15 + (1 - pulse) * 0.2})`
                    : `rgba(255,237,156,${0.16 + pulse * 0.17})`;
              ctx.fillRect(0, y, 800, h);
            }

            // Rotating checker confetti chunks.
            for (let i = 0; i < 46; i++) {
              const speed = 0.9 + (i % 6) * 0.17;
              const x = ((i * 83 + frameCount * speed) % 1000) - 100;
              const y =
                12 + ((i * 41 + frameCount * (0.38 + (i % 5) * 0.11)) % 368);
              const size = 4 + (i % 5) * 3;
              const rot = frameCount * (0.04 + (i % 4) * 0.015) + i * 0.7;
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(rot);
              ctx.fillStyle =
                i % 4 === 0
                  ? "rgba(255,147,213,0.62)"
                  : i % 4 === 1
                    ? "rgba(149,233,255,0.62)"
                    : i % 4 === 2
                      ? "rgba(255,228,129,0.62)"
                      : "rgba(207,184,255,0.62)";
              ctx.fillRect(-size * 0.5, -size * 0.5, size, size);
              ctx.fillStyle = "rgba(255,255,255,0.35)";
              ctx.fillRect(-size * 0.2, -size * 0.2, size * 0.4, size * 0.4);
              ctx.restore();
            }

            // Sine-wave scanlines with horizontal drift.
            for (let y = 0; y < 400; y += 6) {
              const drift = Math.sin(frameCount * 0.12 + y * 0.08) * 18;
              const alpha = 0.03 + (Math.sin(frameCount * 0.2 + y * 0.11) + 1) * 0.03;
              ctx.fillStyle = `rgba(255,255,255,${alpha})`;
              ctx.fillRect(drift, y, 820, 2);
            }

            // Big drifting pastel blobs for extra visual chaos depth.
            for (let i = 0; i < 20; i++) {
              const bx = ((i * 157 - camX * 0.22 + frameCount * (0.7 + (i % 3) * 0.24)) % 1080) - 140;
              const by =
                24 + i * 17 + Math.sin(frameCount * (0.04 + (i % 4) * 0.008) + i) * 22;
              const r = 12 + (i % 5) * 8;
              ctx.fillStyle =
                i % 2 === 0
                  ? `rgba(255,196,232,${0.16 + pulse * 0.12})`
                  : `rgba(188,242,255,${0.16 + (1 - pulse) * 0.12})`;
              ctx.beginPath();
              ctx.arc(bx, by, r, 0, Math.PI * 2);
              ctx.fill();
            }

            // Brief flicker bars to make the scene feel intentionally unstable.
            for (let i = 0; i < 8; i++) {
              const jitterY = (i * 53 + frameCount * 4.2) % 420;
              const jitterW = 180 + (i % 3) * 120;
              const jitterX = ((i * 149 + frameCount * (2.4 + i * 0.08)) % 980) - 120;
              ctx.fillStyle =
                i % 2 === 0
                  ? "rgba(255,150,220,0.13)"
                  : "rgba(150,240,255,0.13)";
              ctx.fillRect(jitterX, jitterY, jitterW, 3);
            }
          } else if (currentTheme === "pirate") {
            // Sky gradient (day sky)
            let g = ctx.createLinearGradient(0, 0, 0, 250);
            g.addColorStop(0, "#4a7a9a");
            g.addColorStop(1, "#8ab4d5");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 250);
            
            // Water gradient
            let wg = ctx.createLinearGradient(0, 250, 0, 400);
            wg.addColorStop(0, "#1a4f7a");
            wg.addColorStop(1, "#0a2a4a");
            ctx.fillStyle = wg;
            ctx.fillRect(0, 250, 800, 150);
            
            // Water waves effect - more rough and dramatic with shading
            for (let w = 0; w < 5; w++) {
              let waveY = 250 + w * 25 + Math.sin((frameCount + w * 20) / 15) * 12;
              
              // Draw wave fill with shading
              ctx.fillStyle = "rgba(20,60,120,0.15)";
              ctx.beginPath();
              for (let x = 0; x <= 800; x += 30) {
                let y = waveY + Math.sin((x + frameCount * 1.5) / 25 + w) * 6;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.lineTo(800, 400);
              ctx.lineTo(0, 400);
              ctx.closePath();
              ctx.fill();
              
              // Draw wave outline
              ctx.strokeStyle = "rgba(100,150,200,0.5)";
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              for (let x = 0; x <= 800; x += 30) {
                let y = waveY + Math.sin((x + frameCount * 1.5) / 25 + w) * 6;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
              
              // Draw shadow under wave crest for depth
              ctx.strokeStyle = "rgba(0,30,80,0.3)";
              ctx.lineWidth = 3;
              ctx.beginPath();
              for (let x = 0; x <= 800; x += 30) {
                let y = waveY + Math.sin((x + frameCount * 1.5) / 25 + w) * 6 + 8;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
            }
            
            // Draw pirate ship in background with bobbing animation.
            // Render two copies offset by 800px so the ship tiles seamlessly as the parallax scrolls.
            let shipXBase = ((300 - camX * 0.2) % 800 + 800) % 800;
            let bobbing = Math.sin(frameCount / 25) * 12 + Math.sin(frameCount / 18) * 8; // More dramatic bobbing
            let shipY = 230 + bobbing; // Sits lower in the water

            for (const shipOffset of [0, -800]) {
            let shipX = shipXBase + shipOffset;
            // Ship shadow underwater
            ctx.fillStyle = "rgba(0,0,0,0.1)";
            ctx.beginPath();
            ctx.ellipse(shipX, shipY + 65, 100, 20, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Ship hull (larger)
            ctx.fillStyle = "#5a3a2a";
            ctx.beginPath();
            ctx.moveTo(shipX - 100, shipY);
            ctx.lineTo(shipX + 100, shipY);
            ctx.lineTo(shipX + 90, shipY + 50);
            ctx.lineTo(shipX - 90, shipY + 50);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#3a2a1a";
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Hull planks detail
            ctx.strokeStyle = "rgba(60,40,20,0.4)";
            ctx.lineWidth = 1;
            for (let i = 0; i < 4; i++) {
              ctx.beginPath();
              ctx.moveTo(shipX - 85, shipY + 12 + i * 10);
              ctx.lineTo(shipX + 85, shipY + 12 + i * 10);
              ctx.stroke();
            }
            
            // Portholes in hull
            ctx.fillStyle = "rgba(0,0,0,0.3)";
            for (let ph = 0; ph < 3; ph++) {
              ctx.beginPath();
              ctx.arc(shipX - 50 + ph * 50, shipY + 25, 6, 0, Math.PI * 2);
              ctx.fill();
            }
            
            // Ship deck
            ctx.fillStyle = "#8a6a5a";
            ctx.fillRect(shipX - 95, shipY - 8, 190, 10);
            
            // Deck planks
            ctx.strokeStyle = "rgba(60,40,20,0.3)";
            ctx.lineWidth = 1;
            for (let i = 0; i < 8; i++) {
              ctx.beginPath();
              ctx.moveTo(shipX - 90 + i * 25, shipY - 6);
              ctx.lineTo(shipX - 90 + i * 25, shipY + 2);
              ctx.stroke();
            }
            
            // Barrels on deck
            ctx.fillStyle = "#7a5a4a";
            ctx.beginPath();
            ctx.ellipse(shipX - 60, shipY - 15, 10, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(shipX + 60, shipY - 15, 10, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#4a3a2a";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(shipX - 60, shipY - 15, 10, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(shipX + 60, shipY - 15, 10, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
            
            // Ship cabin/castle (main structure)
            ctx.fillStyle = "#6a4a3a";
            ctx.fillRect(shipX - 50, shipY - 45, 100, 40);
            ctx.strokeStyle = "#3a2a1a";
            ctx.lineWidth = 2;
            ctx.strokeRect(shipX - 50, shipY - 45, 100, 40);
            
            // Cabin roof/peaked
            ctx.fillStyle = "#7a5a4a";
            ctx.beginPath();
            ctx.moveTo(shipX - 50, shipY - 45);
            ctx.lineTo(shipX, shipY - 60);
            ctx.lineTo(shipX + 50, shipY - 45);
            ctx.closePath();
            ctx.fill();
            
            // Windows on cabin
            ctx.fillStyle = "#ffd700";
            ctx.fillRect(shipX - 35, shipY - 35, 12, 12);
            ctx.fillRect(shipX + 10, shipY - 35, 12, 12);
            ctx.fillRect(shipX - 10, shipY - 20, 12, 12);
            
            // Window panes
            ctx.strokeStyle = "#aa8800";
            ctx.lineWidth = 1;
            for (let win of [[-35, -35], [10, -35], [-10, -20]]) {
              ctx.beginPath();
              ctx.moveTo(shipX + win[0] + 6, shipY + win[1]);
              ctx.lineTo(shipX + win[0] + 6, shipY + win[1] + 12);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(shipX + win[0], shipY + win[1] + 6);
              ctx.lineTo(shipX + win[0] + 12, shipY + win[1] + 6);
              ctx.stroke();
            }
            
            // Front mast (taller)
            ctx.strokeStyle = "#4a3a2a";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(shipX - 30, shipY - 8);
            ctx.lineTo(shipX - 30, shipY - 110);
            ctx.stroke();
            
            // Back mast (rear mast)
            ctx.strokeStyle = "#4a3a2a";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(shipX + 20, shipY - 8);
            ctx.lineTo(shipX + 20, shipY - 70);
            ctx.stroke();
            
            // Rigging lines
            ctx.strokeStyle = "rgba(100,80,60,0.4)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(shipX - 30, shipY - 110);
            ctx.lineTo(shipX - 80, shipY + 5);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(shipX - 30, shipY - 110);
            ctx.lineTo(shipX + 80, shipY + 5);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(shipX + 20, shipY - 70);
            ctx.lineTo(shipX - 80, shipY + 5);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(shipX + 20, shipY - 70);
            ctx.lineTo(shipX + 80, shipY + 5);
            ctx.stroke();
            
            // Animated sails (billowing effect)
            let sway = Math.sin(frameCount / 40) * 15;
            ctx.fillStyle = "rgba(200,150,100,0.7)";
            
            // Front sail
            ctx.beginPath();
            ctx.moveTo(shipX - 30, shipY - 100);
            ctx.lineTo(shipX - 30 - 80 - sway, shipY + 30);
            ctx.lineTo(shipX - 30 - 60 - sway, shipY - 90);
            ctx.closePath();
            ctx.fill();
            
            // Back sail
            ctx.beginPath();
            ctx.moveTo(shipX + 20, shipY - 60);
            ctx.lineTo(shipX + 20 - 50 - sway * 0.7, shipY + 20);
            ctx.lineTo(shipX + 20 - 35 - sway * 0.7, shipY - 50);
            ctx.closePath();
            ctx.fill();
            
            // Pirate flag (animated fluttering)
            let flagWave = Math.sin(frameCount / 20) * 3;
            ctx.fillStyle = "#2a1a0a";
            ctx.beginPath();
            ctx.moveTo(shipX - 30, shipY - 105);
            ctx.lineTo(shipX - 30 + 50 + flagWave, shipY - 90);
            ctx.lineTo(shipX - 30 + 50 + flagWave, shipY - 75);
            ctx.lineTo(shipX - 30, shipY - 90);
            ctx.closePath();
            ctx.fill();
            
            // Skull and crossbones on flag
            ctx.fillStyle = "#ffd700";
            // Skull
            ctx.beginPath();
            ctx.arc(shipX - 10, shipY - 90, 6, 0, Math.PI * 2);
            ctx.fill();
            // Eye sockets
            ctx.fillStyle = "#2a1a0a";
            ctx.beginPath();
            ctx.arc(shipX - 13, shipY - 92, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(shipX - 7, shipY - 92, 2, 0, Math.PI * 2);
            ctx.fill();
            // Crossbones on flag
            ctx.fillStyle = "#ffd700";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(shipX - 15, shipY - 88);
            ctx.lineTo(shipX - 5, shipY - 88);
            ctx.stroke();
            } // end ship offset loop
          } else if (currentTheme === "jungle") {
            let g = ctx.createLinearGradient(0, 0, 0, 400);
            g.addColorStop(0, "#0f3f20");
            g.addColorStop(0.5, "#1f5e30");
            g.addColorStop(1, "#163b1b");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 800, 400);

            // Far canopy silhouettes.
            for (let i = 0; i < 8; i++) {
              const cx = ((i * 110 - camX * 0.08 + frameCount * 0.2) % 900) - 80;
              const scale = 0.6 + (i % 3) * 0.13;
              ctx.fillStyle = "rgba(20,55,25,0.7)";
              ctx.beginPath();
              ctx.moveTo(cx, 300);
              ctx.bezierCurveTo(
                cx + 50 * scale,
                240 * scale,
                cx + 90 * scale,
                260 * scale,
                cx + 130 * scale,
                220 * scale,
              );
              ctx.bezierCurveTo(
                cx + 180 * scale,
                260 * scale,
                cx + 220 * scale,
                240 * scale,
                cx + 270 * scale,
                300,
              );
              ctx.closePath();
              ctx.fill();
            }

            // Mid-layer vines.
            ctx.strokeStyle = "rgba(98,160,80,0.64)";
            ctx.lineWidth = 3;
            for (let i = 0; i < 5; i++) {
              const vx = (i * 150 + frameCount * 0.18) % 870;
              ctx.beginPath();
              ctx.moveTo(vx, 0);
              ctx.quadraticCurveTo(
                vx - 6,
                150 + Math.sin(frameCount * 0.015 + i) * 12,
                vx + 2,
                340,
              );
              ctx.stroke();
              for (let li = 0; li < 3; li++) {
                const ly = 30 + li * 60 + Math.sin(frameCount * 0.02 + i + li) * 8;
                const lx = vx + (li % 2 === 0 ? -8 : 8);
                ctx.fillStyle = "rgba(160,220,130,0.82)";
                ctx.beginPath();
                ctx.ellipse(lx, ly, 3, 5, li * 0.3, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            // Far tree trunks and crowns.
            for (let i = 0; i < 14; i++) {
              const tx = ((i * 70 - camX * 0.1 + frameCount * 0.06) % 900) - 60;
              const verticalOffset = (i % 4) * 12;
              const treeHeight =
                120 + ((i * 7) % 60) + Math.sin(frameCount * 0.013 + i) * 10 + verticalOffset;
              const treeWidth = 8 + (i % 4) * 3;
              const trunkY = 220 - verticalOffset;
              ctx.fillStyle = "rgba(18,40,20,0.86)";
              ctx.fillRect(tx, trunkY, treeWidth, treeHeight);

              const leafColors = ["rgba(32,98,30,0.94)", "rgba(58,120,44,0.88)"];
              for (let j = 0; j < 3; j++) {
                ctx.fillStyle = leafColors[j % leafColors.length];
                const yBase = trunkY - j * 20 + 16;
                const width = 34 + (j % 2) * 8;
                const height = 16 + (j % 2) * 4;
                ctx.beginPath();
                ctx.ellipse(
                  tx + treeWidth / 2,
                  yBase,
                  width,
                  height,
                  Math.sin(frameCount * 0.01 + j) * 0.1,
                  0,
                  Math.PI * 2,
                );
                ctx.fill();
              }
            }

            // Fireflies.
            for (let i = 0; i < 20; i++) {
              const fx = ((i * 43 + frameCount * 1.2) % 860) - 30;
              const fy = 80 + ((i * 37) % 220) + Math.sin(frameCount * 0.02 + i) * 12;
              const glow = 0.35 + 0.25 * Math.sin(frameCount * 0.08 + i);
              const r = 1 + 0.9 * (0.5 + Math.sin(frameCount * 0.03 + i) * 0.45);
              ctx.fillStyle = `rgba(255,255,190,${glow})`;
              ctx.beginPath();
              ctx.arc(fx, fy, r, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (currentTheme === "neonrailyard") {
            const sky = ctx.createLinearGradient(0, 0, 0, 400);
            sky.addColorStop(0, "#040913");
            sky.addColorStop(0.55, "#0b1730");
            sky.addColorStop(1, "#050b18");
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, 800, 400);

            for (let i = 0; i < 14; i++) {
              const by = 150 + (i % 5) * 18;
              const bx = ((i * 135 - camX * 0.18) % 980) - 120;
              const bw = 110 + (i % 4) * 35;
              const bh = 220 + (i % 3) * 25;
              ctx.fillStyle = i % 2 === 0 ? "rgba(8,14,25,0.82)" : "rgba(10,18,31,0.78)";
              ctx.fillRect(bx, by, bw, bh);
              ctx.fillStyle = i % 2 === 0 ? "rgba(96,246,255,0.2)" : "rgba(255,164,90,0.18)";
              for (let w = 0; w < 5; w++) {
                const wy = by + 18 + w * 28;
                ctx.fillRect(bx + 8, wy, bw - 16, 2);
              }
            }

            for (let i = 0; i < 16; i++) {
              const railY = 232 + i * 10 + Math.sin(frameCount * 0.03 + i) * 3;
              const railX = ((i * 90 - camX * 0.6) % 980) - 120;
              ctx.strokeStyle = i % 2 === 0 ? "rgba(90,255,255,0.26)" : "rgba(255,170,95,0.22)";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(railX, railY);
              ctx.lineTo(railX + 240, railY - 8);
              ctx.stroke();
            }

            for (let i = 0; i < 22; i++) {
              const sx = ((i * 63 + frameCount * (1.4 + (i % 3) * 0.2)) % 900) - 40;
              const sy = 26 + (i * 17) % 160;
              const alpha = 0.35 + 0.25 * Math.sin(frameCount * 0.09 + i);
              ctx.fillStyle = `rgba(120,255,250,${alpha})`;
              ctx.fillRect(sx, sy, 2, 2);
            }
          } else if (currentTheme === "crystalcavern") {
            const cave = ctx.createLinearGradient(0, 0, 0, 400);
            cave.addColorStop(0, "#0b1128");
            cave.addColorStop(0.55, "#131b38");
            cave.addColorStop(1, "#0c1328");
            ctx.fillStyle = cave;
            ctx.fillRect(0, 0, 800, 400);

            for (let i = 0; i < 10; i++) {
              const cx = ((i * 155 - camX * 0.12) % 980) - 120;
              const cy = 50 + (i % 4) * 35;
              const cw = 120 + (i % 3) * 45;
              const ch = 170 + (i % 2) * 40;
              ctx.fillStyle = "rgba(18,28,54,0.56)";
              ctx.beginPath();
              ctx.moveTo(cx, cy + ch);
              ctx.lineTo(cx + cw * 0.25, cy);
              ctx.lineTo(cx + cw * 0.7, cy + ch * 0.1);
              ctx.lineTo(cx + cw, cy + ch);
              ctx.closePath();
              ctx.fill();
            }

            for (let i = 0; i < 18; i++) {
              const gx = ((i * 88 - camX * 0.24 + frameCount * 0.4) % 940) - 70;
              const gy = 70 + (i * 29) % 300;
              const twinkle = 0.24 + (Math.sin(frameCount * 0.07 + i * 1.3) + 1) * 0.18;
              ctx.fillStyle = `rgba(165,240,255,${twinkle})`;
              ctx.beginPath();
              ctx.moveTo(gx, gy - 5);
              ctx.lineTo(gx + 4, gy);
              ctx.lineTo(gx, gy + 5);
              ctx.lineTo(gx - 4, gy);
              ctx.closePath();
              ctx.fill();
            }

            for (let i = 0; i < 20; i++) {
              const dripX = ((i * 46 - camX * 0.04) % 860) - 20;
              const dripY = (i * 19 + frameCount * 0.5) % 380;
              ctx.fillStyle = "rgba(130,190,255,0.18)";
              ctx.fillRect(dripX, dripY, 1.5, 6);
            }
          } else if (currentTheme === "clockworkskyforge") {
            const sky = ctx.createLinearGradient(0, 0, 0, 400);
            sky.addColorStop(0, "#2e1d12");
            sky.addColorStop(0.55, "#3b2414");
            sky.addColorStop(1, "#1e130c");
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, 800, 400);

            for (let i = 0; i < 9; i++) {
              const gx = ((i * 170 - camX * (0.06 + (i % 2) * 0.03)) % 1000) - 130;
              const gy = 80 + (i % 3) * 95;
              const radius = 34 + (i % 4) * 12;
              const rot = frameCount * (0.008 + (i % 3) * 0.003) * (i % 2 === 0 ? 1 : -1);
              ctx.save();
              ctx.translate(gx, gy);
              ctx.rotate(rot);
              ctx.strokeStyle = "rgba(180,130,70,0.36)";
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(0, 0, radius, 0, Math.PI * 2);
              ctx.stroke();
              for (let t = 0; t < 8; t++) {
                const a = (t / 8) * Math.PI * 2;
                const tx = Math.cos(a) * radius;
                const ty = Math.sin(a) * radius;
                ctx.fillStyle = "rgba(200,150,95,0.34)";
                ctx.fillRect(tx - 2, ty - 6, 4, 12);
              }
              ctx.restore();
            }

            const cloudColor = "rgba(235,210,170,0.12)";
            for (let i = 0; i < 10; i++) {
              const cx = ((i * 140 - camX * 0.2 + frameCount * (0.35 + i * 0.02)) % 980) - 120;
              const cy = 42 + (i % 4) * 32;
              ctx.fillStyle = cloudColor;
              ctx.beginPath();
              ctx.ellipse(cx, cy, 40 + (i % 3) * 16, 14 + (i % 2) * 7, 0, 0, Math.PI * 2);
              ctx.fill();
            }

            for (let i = 0; i < 14; i++) {
              const ex = ((i * 70 + frameCount * 1.1) % 900) - 50;
              const ey = 190 + (i * 13) % 190;
              ctx.fillStyle = "rgba(255,140,65,0.22)";
              ctx.fillRect(ex, ey, 2, 6);
            }
          } else if (currentTheme === "classicrevamped") {
            const sky = ctx.createLinearGradient(0, 0, 0, 400);
            sky.addColorStop(0, "#021008");
            sky.addColorStop(0.5, "#03170f");
            sky.addColorStop(1, "#010704");
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, 800, 400);

            // Full-screen green grid, similar to main menu but covering the entire playfield.
            ctx.strokeStyle = "rgba(84,210,128,0.25)";
            ctx.lineWidth = 1;
            for (let x = -24; x <= 824; x += 24) {
              const drawX = x - (camX * 0.18 % 24);
              ctx.beginPath();
              ctx.moveTo(drawX, 0);
              ctx.lineTo(drawX, 400);
              ctx.stroke();
            }
            for (let y = -20; y <= 420; y += 20) {
              const depth = y / 400;
              const alpha = 0.14 + depth * 0.12;
              ctx.strokeStyle = `rgba(88,205,125,${alpha})`;
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(800, y);
              ctx.stroke();
            }

            // Purple void hue overlay focused on the bottom/fall area.
            const voidGlow = ctx.createLinearGradient(0, 250, 0, 400);
            voidGlow.addColorStop(0, "rgba(60,18,98,0)");
            voidGlow.addColorStop(0.45, "rgba(112,48,176,0.2)");
            voidGlow.addColorStop(1, "rgba(165,86,245,0.3)");
            ctx.fillStyle = voidGlow;
            ctx.fillRect(0, 0, 800, 400);
          } else if (currentTheme === "strawberry" || currentTheme === "blueberry") {
            drawBerryThemeBackground(currentTheme, camX);
          } else {
            ctx.fillStyle = t.bg;
            ctx.fillRect(0, 0, 800, 400);
          }
          if (currentTheme === "winter") {
            drawWinterSnowfall();
          }
          if (
            !simpleBackgroundMode &&
            (
              t.stars ||
              currentTheme === "moony" ||
              currentTheme === "stardust" ||
              currentTheme === "deepsea" ||
              currentTheme === "cyber" ||
              currentTheme === "glitchworld" ||
              currentTheme === "aprilfools" ||
              currentTheme === "neonrailyard" ||
              currentTheme === "crystalcavern"
            )
          ) {
            stars.forEach((s) => {
              if (currentTheme === "deepsea") {
                s.x -= 0.8;
                if (s.x < -10) s.x = canvas.width + 10;
                ctx.fillStyle = "rgba(255,255,255,0.2)";
                ctx.fillRect(s.x, s.y, 4, 2);
                ctx.fillRect(s.x - 2, s.y - 1, 2, 4);
              } else if (currentTheme === "aprilfools") {
                const twinkle = 0.2 + (Math.sin(frameCount * 0.11 + s.x * 0.05 + s.y * 0.07) + 1) * 0.22;
                ctx.fillStyle =
                  s.s % 3 === 0
                    ? `rgba(255,165,222,${twinkle})`
                    : s.s % 3 === 1
                      ? `rgba(172,243,255,${twinkle})`
                      : `rgba(255,238,163,${twinkle})`;
                ctx.fillRect(s.x, s.y, s.s + 1, s.s + 1);
              } else {
                ctx.fillStyle =
                  currentTheme === "moony" ||
                  currentTheme === "stardust" ||
                  currentTheme === "cyber" ||
                  currentTheme === "glitchworld"
                    ? "#FFF"
                    : "rgba(255,255,255,0.2)";
                ctx.fillRect(s.x, s.y, s.s, s.s);
              }
            });
          }
          if (!simpleBackgroundMode && currentTheme === "stardust") {
            fallingStars.forEach((fs, i) => {
              fs.x -= fs.s * 0.4;
              fs.y += fs.s * 0.4;
              if (fs.x < -100 || fs.y > 500) {
                fs.x = 400 + Math.random() * 800;
                fs.y = Math.random() * -400;
              }
              let g = ctx.createLinearGradient(
                fs.x,
                fs.y,
                fs.x + fs.l,
                fs.y - fs.l,
              );
              g.addColorStop(0, "rgba(255,255,255,0.8)");
              g.addColorStop(1, "transparent");
              ctx.strokeStyle = g;
              ctx.lineWidth = fs.w;
              ctx.beginPath();
              ctx.moveTo(fs.x, fs.y);
              ctx.lineTo(fs.x + fs.l, fs.y - fs.l);
              ctx.stroke();
              ctx.fillStyle = "white";
              ctx.beginPath();
              ctx.arc(fs.x, fs.y, fs.w + 1, 0, Math.PI * 2);
              ctx.fill();
              ctx.shadowBlur = 10;
              ctx.shadowColor = "white";
              ctx.fill();
              ctx.shadowBlur = 0;
            });
          }
          if (!simpleBackgroundMode && currentTheme === "moony") {
            moonTreeTops.forEach((tree, i) => {
              let tx = (tree.x - camX * tree.parallax) % 2600;
              if (tx < -220) tx += 2600;
              const sway =
                Math.sin(frameCount / 95 + tree.sway + i * 0.12) * tree.swayAmp;
              const topY = tree.baseY - tree.h;

              ctx.save();
              ctx.translate(tx + sway, 0);
              ctx.fillStyle = tree.tone;

              // Tall conifer silhouette made from stacked triangular layers.
              for (let layer = 0; layer < 4; layer++) {
                const p = layer / 3;
                const yTop = topY + p * tree.h * 0.62;
                const yBottom = yTop + tree.h * (0.35 - layer * 0.03);
                const halfW = tree.w * (0.32 + p * 0.72);
                ctx.beginPath();
                ctx.moveTo(0, yTop);
                ctx.lineTo(halfW, yBottom);
                ctx.lineTo(-halfW, yBottom);
                ctx.closePath();
                ctx.fill();
              }
              ctx.restore();
            });

            let mist = ctx.createLinearGradient(0, 300, 0, 400);
            mist.addColorStop(0, "rgba(32,42,72,0)");
            mist.addColorStop(1, "rgba(4,8,18,0.48)");
            ctx.fillStyle = mist;
            ctx.fillRect(0, 300, 800, 100);
          }
          if (!simpleBackgroundMode && currentTheme === "toybox") {
            fallingToys.forEach((toy, i) => {
              toy.y += toy.vy;
              toy.x += toy.drift + Math.sin((frameCount + i * 7) / 28) * 0.25;
              toy.rot += toy.rotSpeed;

              if (toy.y > 440) {
                toy.y = -30 - Math.random() * 220;
                toy.x = Math.random() * 860 - 30;
                toy.size = 10 + Math.random() * 18;
                toy.vy = 0.45 + Math.random() * 1.2;
                toy.drift = (Math.random() - 0.5) * 0.6;
                toy.rotSpeed = (Math.random() - 0.5) * 0.035;
                toy.shape = ["block", "duck", "ball", "spinner"][
                  Math.floor(Math.random() * 4)
                ];
                toy.color = [
                  "#f44336",
                  "#2196f3",
                  "#4caf50",
                  "#ff9800",
                  "#9c27b0",
                ][Math.floor(Math.random() * 5)];
              }

              ctx.save();
              ctx.translate(toy.x, toy.y);
              ctx.rotate(toy.rot);
              ctx.globalAlpha = 0.45;
              if (toy.shape === "block") {
                ctx.fillStyle = toy.color;
                ctx.fillRect(-toy.size / 2, -toy.size / 2, toy.size, toy.size);
                ctx.fillStyle = "rgba(255,255,255,0.4)";
                ctx.fillRect(
                  -toy.size * 0.32,
                  -toy.size * 0.32,
                  toy.size * 0.64,
                  toy.size * 0.64,
                );
              } else if (toy.shape === "duck") {
                ctx.fillStyle = toy.color;
                ctx.beginPath();
                ctx.arc(0, 0, toy.size * 0.32, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(toy.size * 0.24, -toy.size * 0.2, toy.size * 0.18, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#ffcc66";
                ctx.fillRect(toy.size * 0.34, -toy.size * 0.2, toy.size * 0.16, toy.size * 0.1);
              } else if (toy.shape === "ball") {
                ctx.fillStyle = toy.color;
                ctx.beginPath();
                ctx.arc(0, 0, toy.size * 0.34, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = "rgba(255,255,255,0.65)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, toy.size * 0.18, 0, Math.PI * 2);
                ctx.stroke();
              } else {
                ctx.strokeStyle = toy.color;
                ctx.lineWidth = Math.max(2, toy.size * 0.14);
                ctx.beginPath();
                ctx.moveTo(-toy.size * 0.4, 0);
                ctx.lineTo(toy.size * 0.4, 0);
                ctx.moveTo(0, -toy.size * 0.4);
                ctx.lineTo(0, toy.size * 0.4);
                ctx.stroke();
                ctx.fillStyle = "rgba(255,255,255,0.75)";
                ctx.beginPath();
                ctx.arc(0, 0, toy.size * 0.12, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            });
          }
          if (!simpleBackgroundMode && currentTheme === "cyber") {
            ctx.fillStyle = "#ffffaa";
            ctx.beginPath();
            ctx.arc(200, 60, 25, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#ffffaa";
            ctx.fill();
            ctx.shadowBlur = 0;
            cyberBldgs.forEach((b, i) => {
              let bx = (b.x - camX * b.s) % 1200;
              if (bx < -b.w) bx += 1200;
              ctx.fillStyle = "#0f0f1c";
              ctx.fillRect(bx, 400 - b.h, b.w, b.h);
              ctx.fillStyle = b.neon;
              ctx.fillRect(bx + b.w / 2 - 10, 400 - b.h + 20, 20, 30);
              ctx.fillStyle =
                (Math.floor(frameCount / 30) + i) % 2 === 0
                  ? b.neon + "66"
                  : b.neon + "22";
              for (let wx = 0; wx < b.w - 10; wx += 20) {
                for (let wy = 60; wy < b.h - 20; wy += 40) {
                  ctx.fillRect(bx + 5 + wx, 400 - b.h + wy, 10, 15);
                }
              }
            });
            hoverCars.forEach((c) => {
              c.x -= c.s;
              if (c.x < -20) c.x = 820;
              ctx.fillStyle = c.c;
              ctx.fillRect(c.x, c.y, c.w, 4);
              ctx.shadowBlur = 10;
              ctx.shadowColor = c.c;
              ctx.fillRect(c.x, c.y, c.w, 4);
              ctx.shadowBlur = 0;
            });
            for (let i = 0; i < 10; i++) {
              let px = i * 100 - ((camX * 0.4) % 100);
              ctx.fillStyle = "#0f0f1c";
              ctx.fillRect(px, 350, 15, 50);
              ctx.fillStyle = "#f0f";
              ctx.fillRect(px + 2, 350, 11, 2);
            }
          }
          if (!simpleBackgroundMode && currentTheme === "magma") {
            let vxBase = 500 - camX * 0.1;
            volcanoes.forEach((v) => {
              let vx = (v.x + vxBase) % 1600;
              if (vx < -400) vx += 1600;
              if (v.type === 0) {
                ctx.fillStyle = "#2d1414";
                ctx.beginPath();
                ctx.moveTo(vx - 400, 400);
                ctx.lineTo(vx - 150, 220);
                ctx.lineTo(vx + 100, 400);
                ctx.fill();
              } else {
                ctx.fillStyle = "#1a0808";
                ctx.beginPath();
                ctx.moveTo(vx - 250, 400);
                ctx.lineTo(vx - 30, 140);
                ctx.lineTo(vx + 30, 140);
                ctx.lineTo(vx + 250, 400);
                ctx.fill();
                ctx.strokeStyle = "#ff4500";
                ctx.lineWidth = 5;
                [-12, 5, 18].forEach((off, i) => {
                  let flowY = 140 + Math.sin(frameCount / 25 + i) * 20;
                  ctx.beginPath();
                  ctx.moveTo(vx + off, 140);
                  ctx.bezierCurveTo(
                    vx + off * 2,
                    200,
                    vx + off * 3,
                    300,
                    vx + off * 4,
                    400,
                  );
                  ctx.stroke();
                });
                ctx.fillStyle = "#555";
                for (let i = 0; i < 4; i++) {
                  let ashX =
                    (vx + Math.sin(frameCount / 40 + i + v.x) * 50) % 800;
                  if (ashX < 0) ashX += 800;
                  let ashY = 120 - ((frameCount + i * 60) % 200);
                  ctx.beginPath();
                  ctx.arc(ashX, ashY, 15 + i * 5, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
            });
            ctx.fillStyle = "#ff4500";
            ctx.globalAlpha = 0.6 + Math.sin(frameCount / 15) * 0.2;
            ctx.fillRect(0, 370, 800, 30);
            ctx.globalAlpha = 1;
          }
          ctx.restore();
          const obstacleScale =
            getGravityWellTeleportLayerScale("obstacles");
          ctx.save();
          ctx.translate(400, 200);
          ctx.scale(obstacleScale, obstacleScale);
          ctx.translate(-400, -200);
          if (speedRunMode && !speedRunGameOverMode) {
            const wallScreenX = speedRunGlitchWallX - camX;
            if (wallScreenX < canvas.width + 24 && wallScreenX + speedRunGlitchWallW > -24) {
              const band = ctx.createLinearGradient(
                wallScreenX,
                0,
                wallScreenX + speedRunGlitchWallW,
                0,
              );
              band.addColorStop(0, "rgba(255, 0, 200, 0.65)");
              band.addColorStop(0.5, "rgba(80, 255, 245, 0.7)");
              band.addColorStop(1, "rgba(255, 0, 140, 0.6)");
              ctx.fillStyle = band;
              ctx.fillRect(wallScreenX, 0, speedRunGlitchWallW, canvas.height);
              for (let y = 0; y < canvas.height; y += 12) {
                ctx.fillStyle = y % 24 === 0 ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.15)";
                ctx.fillRect(wallScreenX - 2, y + ((frameCount + y) % 5), speedRunGlitchWallW + 4, 2);
              }
            }
          }
          if (t.glitch) ctx.globalAlpha = 0.8;
          const glitchFrontX =
            speedRunMode && !speedRunGameOverMode
              ? speedRunGlitchWallX + speedRunGlitchWallW
              : -Infinity;

          function getWallGlitchAmount(worldX, worldW = 0) {
            if (!speedRunMode || speedRunGameOverMode) return 0;
            const center = worldX + worldW * 0.5;
            if (center >= glitchFrontX) return 0;
            return Math.min(1, (glitchFrontX - center) / 280);
          }

          function drawWallGlitchOverlay(x, y, w, h, amount) {
            if (amount <= 0) return;
            const layers = 1 + Math.floor(amount * 3);
            for (let i = 0; i < layers; i++) {
              const rowY = y + ((frameCount * (2 + i) + i * 17) % Math.max(1, h));
              const bandH = 1 + ((frameCount + i) % 3);
              const shift = (Math.sin(frameCount * 0.2 + i * 1.7) * 6) * amount;
              ctx.fillStyle =
                i % 2 === 0
                  ? `rgba(255,40,190,${0.2 + amount * 0.3})`
                  : `rgba(90,255,245,${0.18 + amount * 0.25})`;
              ctx.fillRect(x + shift, rowY, w, bandH);
            }
            ctx.strokeStyle = `rgba(255,255,255,${0.08 + amount * 0.2})`;
            ctx.strokeRect(x, y, w, h);
          }

          function getObjectGlitchOffset(amount, seed) {
            if (amount <= 0) return { x: 0, y: 0 };
            const baseShake = 1 + amount * 3.5;
            const time = frameCount + seed * 11.37;
            let x = Math.round(Math.sin(time * 0.67) * baseShake);
            let y = Math.round(Math.cos(time * 0.53) * baseShake * 0.65);

            // Occasional pop to sell a teleport-like glitch without displacing objects too far.
            const popTick = Math.floor((frameCount + seed * 17) * 0.08);
            if (popTick % 9 === 0) {
              x += Math.round((Math.sin(seed * 29 + frameCount) * (5 + amount * 8)));
              y += Math.round((Math.cos(seed * 41 + frameCount * 0.9) * (3 + amount * 6)));
            }
            return { x, y };
          }

          const wellFx = getWellFx(currentTheme);
          wells.forEach((w) => {
            if (
              gravityWellTeleportAnimation &&
              gravityWellTeleportAnimation.well === w
            ) {
              return;
            }
            const wellGlitch = getWallGlitchAmount(w.x - w.r, w.r * 2);
            const wellOffset = getObjectGlitchOffset(
              wellGlitch,
              (w.x + w.y + w.r) * 0.01,
            );
            ctx.save();
            ctx.translate(wellOffset.x, wellOffset.y);
            const cx = w.x - camX;
            const cy = w.y;
            if (currentTheme === "winter") {
              drawSnowyTownWhirlwind(cx, cy, w.r, w.core);
            } else if (currentTheme === "santasworkshop") {
              drawSantaWorkshopGravityWell(cx, cy, w.r, w.core);
            } else if (currentTheme === "classicrevamped") {
              const ringPulse = 0.94 + Math.sin(frameCount * 0.06 + w.x * 0.01) * 0.06;

              // Soft floor shadow to anchor the well and sell depth.
              const floorShadow = ctx.createRadialGradient(cx, cy + w.r * 0.25, 0, cx, cy + w.r * 0.25, w.r * 1.15);
              floorShadow.addColorStop(0, "rgba(0,0,0,0.38)");
              floorShadow.addColorStop(1, "rgba(0,0,0,0)");
              ctx.fillStyle = floorShadow;
              ctx.beginPath();
              ctx.ellipse(cx, cy + w.r * 0.25, w.r * 1.1, w.r * 0.8, 0, 0, Math.PI * 2);
              ctx.fill();

              // Outer rim glow and beveled ring.
              const rimGlow = ctx.createRadialGradient(cx, cy, w.r * 0.1, cx, cy, w.r);
              rimGlow.addColorStop(0, w.core > 0 ? wellFx.coreMid : wellFx.normalMid);
              rimGlow.addColorStop(0.55, w.core > 0 ? wellFx.coreInner : wellFx.normalInner);
              rimGlow.addColorStop(1, "transparent");
              ctx.fillStyle = rimGlow;
              ctx.beginPath();
              ctx.ellipse(cx, cy, w.r * 1.02, w.r * 0.86, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = w.core > 0 ? wellFx.coreRing : wellFx.normalRing;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.ellipse(cx, cy, w.r * ringPulse, w.r * 0.82 * ringPulse, 0, 0, Math.PI * 2);
              ctx.stroke();

              // Inner pit with stronger central darkness for 3D depth.
              const pit = ctx.createRadialGradient(cx, cy + 1, 0, cx, cy + 1, w.r * 0.7);
              pit.addColorStop(0, w.core > 0 ? wellFx.coreMid : wellFx.normalMid);
              pit.addColorStop(0.45, w.core > 0 ? "rgba(20,10,32,0.9)" : "rgba(10,10,16,0.9)");
              pit.addColorStop(1, "rgba(0,0,0,0.96)");
              ctx.fillStyle = pit;
              ctx.beginPath();
              ctx.ellipse(cx, cy, w.r * 0.72, w.r * 0.58, 0, 0, Math.PI * 2);
              ctx.fill();

              // Core orb and highlight.
              if (w.core > 0) {
                const coreR = w.core + Math.sin(frameCount / 5) * 2;
                ctx.fillStyle = wellFx.coreFill || "#000";
                ctx.beginPath();
                ctx.ellipse(cx, cy, coreR * 1.08, coreR * 0.84, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = wellFx.coreStroke;
                ctx.lineWidth = 2.5;
                ctx.stroke();

                ctx.fillStyle = "rgba(255,255,255,0.22)";
                ctx.beginPath();
                ctx.ellipse(cx - coreR * 0.28, cy - coreR * 0.22, coreR * 0.36, coreR * 0.24, -0.2, 0, Math.PI * 2);
                ctx.fill();
              }

              // Orbiting detail arcs for a richer animated look.
              for (let i = 0; i < 4; i++) {
                const orbitR = (w.core || 10) + 8 + i * 10;
                const start = frameCount / 20 + i * 0.95;
                const arcLen = 0.55 + i * 0.08;
                ctx.beginPath();
                ctx.ellipse(cx, cy, orbitR, orbitR * 0.74, 0, start, start + arcLen);
                ctx.strokeStyle = w.core > 0 ? wellFx.coreRing : wellFx.normalRing;
                ctx.lineWidth = 1.4 - i * 0.2;
                ctx.stroke();
              }
            } else {
              ctx.beginPath();
              ctx.arc(cx, cy, w.r, 0, Math.PI * 2);
              let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w.r);
              if (w.core > 0) {
                g.addColorStop(0, wellFx.coreInner);
                g.addColorStop(0.3, wellFx.coreMid);
              } else {
                g.addColorStop(0, wellFx.normalInner);
                g.addColorStop(0.3, wellFx.normalMid);
              }
              g.addColorStop(1, "transparent");
              ctx.fillStyle = g;
              ctx.fill();
              if (w.core > 0) {
                ctx.beginPath();
                ctx.arc(
                  cx,
                  cy,
                  w.core + Math.sin(frameCount / 5) * 2,
                  0,
                  Math.PI * 2,
                );
                ctx.fillStyle = wellFx.coreFill || "#000";
                ctx.fill();
                ctx.strokeStyle = wellFx.coreStroke;
                ctx.lineWidth = 3;
                ctx.stroke();
              }
              for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(
                  cx,
                  cy,
                  (w.core || 10) + 10 + i * 15,
                  frameCount / 20 + i,
                  frameCount / 20 + i + 1,
                );
                ctx.strokeStyle = w.core > 0 ? wellFx.coreRing : wellFx.normalRing;
                ctx.stroke();
              }
            }

            drawWallGlitchOverlay(
              w.x - camX - w.r,
              w.y - w.r,
              w.r * 2,
              w.r * 2,
              wellGlitch,
            );
            ctx.restore();
          });
          const activePowerupItems = getActivePowerupItems();
          for (const s of activePowerupItems) {
            if (!s || s.collected) continue;
            const shieldGlitch = getWallGlitchAmount(s.x, s.w);
            const shieldOffset = getObjectGlitchOffset(
              shieldGlitch,
              (s.x + s.y) * 0.01,
            );
            ctx.save();
            ctx.translate(shieldOffset.x, shieldOffset.y);
            drawPowerupPickupIcon(
              s.type || "shield",
              s.x - camX,
              s.y,
              s.w,
              s.h,
            );
            drawWallGlitchOverlay(
              s.x - camX,
              s.y,
              s.w,
              s.h,
              shieldGlitch,
            );
            ctx.restore();
          }
          if (player.hasShield && !player.spaghettified) {
            ctx.beginPath();
            ctx.arc(
              150 + player.w / 2,
              player.y + player.h / 2,
              25,
              0,
              Math.PI * 2,
            );
            ctx.strokeStyle =
              "rgba(0,255,255," + (0.5 + Math.sin(frameCount / 10) * 0.2) + ")";
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.fillStyle = "rgba(0,255,255,0.1)";
            ctx.fill();
          }
          // Jump dust particles
          for (let i = jumpDust.length - 1; i >= 0; i--) {
            const p = jumpDust[i];
            if (p.kind === "solFlame") {
              const heat = p.life / 30;
              const g = Math.floor(90 + heat * 130);
              const b = Math.floor(25 + heat * 40);
              ctx.fillStyle = `rgba(255,${g},${b},${p.alpha})`;
              ctx.beginPath();
              ctx.arc(p.x - camX, p.y, p.size * 0.75, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = `rgba(255,245,180,${Math.max(0, p.alpha - 0.25)})`;
              ctx.beginPath();
              ctx.arc(p.x - camX, p.y + 0.6, p.size * 0.35, 0, Math.PI * 2);
              ctx.fill();
            } else if (p.kind === "neonSpark") {
              const blink = 0.55 + 0.45 * Math.sin(frameCount * 0.3 + p.x * 0.1);
              ctx.fillStyle = `rgba(95,255,250,${p.alpha * blink})`;
              ctx.fillRect(p.x - camX, p.y, p.size + 1, Math.max(1, p.size * 0.7));
              ctx.fillStyle = `rgba(255,175,100,${Math.max(0, p.alpha - 0.2)})`;
              ctx.fillRect(p.x - camX + p.size * 0.2, p.y - 1, Math.max(1, p.size * 0.45), p.size + 1);
            } else if (p.kind === "crystalShard") {
              ctx.fillStyle = `rgba(165,235,255,${p.alpha})`;
              ctx.beginPath();
              ctx.moveTo(p.x - camX, p.y - p.size * 0.6);
              ctx.lineTo(p.x - camX + p.size * 0.55, p.y);
              ctx.lineTo(p.x - camX, p.y + p.size * 0.7);
              ctx.lineTo(p.x - camX - p.size * 0.5, p.y);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = `rgba(255,255,255,${Math.max(0, p.alpha - 0.25)})`;
              ctx.fillRect(p.x - camX - 0.5, p.y - 0.5, 1, 1);
            } else if (p.kind === "forgeEmber") {
              ctx.fillStyle = `rgba(255,150,70,${p.alpha})`;
              ctx.beginPath();
              ctx.arc(p.x - camX, p.y, p.size * 0.62, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = `rgba(255,225,140,${Math.max(0, p.alpha - 0.22)})`;
              ctx.fillRect(p.x - camX - p.size * 0.18, p.y - p.size * 0.18, p.size * 0.36, p.size * 0.36);
            } else if (p.kind === "classicRevampedDust") {
              ctx.fillStyle = `rgba(178,205,235,${p.alpha})`;
              ctx.beginPath();
              ctx.moveTo(p.x - camX, p.y - p.size * 0.55);
              ctx.lineTo(p.x - camX + p.size * 0.45, p.y);
              ctx.lineTo(p.x - camX, p.y + p.size * 0.6);
              ctx.lineTo(p.x - camX - p.size * 0.45, p.y);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = `rgba(230,244,255,${Math.max(0, p.alpha - 0.25)})`;
              ctx.fillRect(p.x - camX - 0.5, p.y - 0.5, 1, 1);
            } else {
              ctx.fillStyle = `rgba(168,168,168,${p.alpha})`;
              ctx.fillRect(p.x - camX, p.y, p.size, p.size);
            }
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2;
            p.alpha = Math.max(0, p.alpha - 0.04);
            p.life--; if (p.life <= 0 || p.alpha <= 0) jumpDust.splice(i, 1);
          }

          // Lava rim particles
          for (let i = lavaParticles.length - 1; i >= 0; i--) {
            const p = lavaParticles[i];
            const fade = Math.max(0, p.life / 35);
            const particleA = p.particleA || [255, 140, 30];
            const particleB = p.particleB || [255, 210, 80];
            const tintMix = typeof p.tintMix === "number" ? p.tintMix : 0.5;
            const style = p.style || "ember";
            const r = Math.floor(
              particleA[0] * (1 - tintMix) + particleB[0] * tintMix,
            );
            const g = Math.floor(
              particleA[1] * (1 - tintMix) + particleB[1] * tintMix,
            );
            const b = Math.floor(
              particleA[2] * (1 - tintMix) + particleB[2] * tintMix,
            );
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${fade})`;
            if (style === "bubble") {
              ctx.beginPath();
              ctx.arc(p.x - camX, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            } else if (style === "spark") {
              ctx.fillRect(p.x - camX, p.y, p.size + 1, p.size * 0.8);
              ctx.fillRect(
                p.x - camX + p.size * 0.3,
                p.y - p.size * 0.4,
                p.size * 0.4,
                p.size * 1.4,
              );
            } else {
              ctx.fillRect(p.x - camX, p.y, p.size, p.size);
            }
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            p.life--;
            if (p.life <= 0) lavaParticles.splice(i, 1);
          }
          const gx = goal.x - camX;
          const gy = goal.y;
          const gw = goal.w;
          const gh = goal.h;
          const goalGlitch = getWallGlitchAmount(goal.x, goal.w);
          const goalOffset = getObjectGlitchOffset(
            goalGlitch,
            (goal.x + goal.y + goal.w) * 0.01,
          );
          const goalTheme =
            currentTheme === "santasworkshop"
              ? currentTheme
              : simpleBackgroundMode
                ? "classic"
                : currentTheme === "aprilfools"
                  ? [
                      "classic",
                      "sunny",
                      "moony",
                      "toybox",
                      "deepsea",
                      "magma",
                      "cyber",
                      "glitchworld",
                      "easter",
                      "stardust",
                      "pirate",
                      "jungle",
                      "neonrailyard",
                      "crystalcavern",
                      "clockworkskyforge",
                    ][Math.floor(frameCount / 8) % 15]
                  : currentTheme;
          ctx.save();
          ctx.translate(goalOffset.x, goalOffset.y);
          ctx.save();
          if (goalTheme === "santasworkshop") {
            drawSantaWorkshopDoor(gx, gy, gw, gh);
          } else if (goalTheme === "sunny") {
            ctx.fillStyle = "#ffeb3b";
            ctx.shadowBlur = 12;
            ctx.shadowColor = "#fff05a";
            ctx.fillRect(gx, gy, gw, gh);
            ctx.strokeStyle = "#f2c200";
            ctx.lineWidth = 3;
            ctx.strokeRect(gx, gy, gw, gh);
          } else if (goalTheme === "moony") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            ctx.shadowBlur = 15;
            ctx.shadowColor = "rgba(255,255,255,0.8)";
            ctx.fillStyle = "rgba(200,180,255,0.6)";
            ctx.fillRect(-gw / 2, -gh / 2, gw, gh);
            ctx.strokeStyle = "#d0c0ff";
            ctx.lineWidth = 3;
            ctx.strokeRect(-gw / 2, -gh / 2, gw, gh);
            ctx.restore();
          } else if (goalTheme === "toybox") {
            ctx.fillStyle = "#f44336";
            ctx.fillRect(gx, gy, gw, gh);
            ctx.fillStyle = "#fff";
            ctx.fillRect(gx + 4, gy + 4, gw - 8, gh - 8);
            ctx.fillStyle = "#2196f3";
            ctx.fillRect(gx + 8, gy + 8, gw - 16, gh - 16);
          } else if (goalTheme === "deepsea") {
            ctx.fillStyle = "#6b4c2d";
            ctx.fillRect(gx, gy + gh * 0.6, gw, gh * 0.4);
            ctx.fillStyle = "#a77b5f";
            for (let i = 0; i < 4; i++) {
              ctx.fillRect(gx + i * 12, gy + gh * 0.55, 6, gh * 0.45);
            }
            ctx.fillStyle = "#00bcd4";
            ctx.globalAlpha = 0.6;
            ctx.fillRect(gx, gy, gw, gh);
            ctx.globalAlpha = 1;
          } else if (goalTheme === "magma") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            const flame = 0.8 + Math.sin(frameCount / 10) * 0.2;
            ctx.fillStyle = `rgba(${255},${Math.floor(80 + 120*flame)},0,1)`;
            ctx.beginPath();
            ctx.moveTo(0, -gh * 0.4);
            ctx.lineTo(gw * 0.25, gh * 0.4);
            ctx.lineTo(-gw * 0.25, gh * 0.4);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else if (goalTheme === "cyber") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            ctx.rotate(frameCount * 0.07);
            ctx.strokeStyle = "#0ff";
            ctx.lineWidth = 3;
            ctx.fillStyle = "rgba(0,255,255,0.4)";
            ctx.beginPath();
            ctx.moveTo(0, -gh * 0.5);
            ctx.lineTo(gw * 0.5, 0);
            ctx.lineTo(0, gh * 0.5);
            ctx.lineTo(-gw * 0.5, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          } else if (goalTheme === "glitchworld") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            const pulse = 0.7 + Math.sin(frameCount * 0.18) * 0.2;
            ctx.rotate(frameCount * 0.045);
            ctx.fillStyle = `rgba(98,255,240,${0.35 + pulse * 0.2})`;
            ctx.strokeStyle = "#ff2ec3";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, -gh * 0.55);
            ctx.lineTo(gw * 0.35, -gh * 0.1);
            ctx.lineTo(gw * 0.55, gh * 0.1);
            ctx.lineTo(0, gh * 0.55);
            ctx.lineTo(-gw * 0.55, gh * 0.1);
            ctx.lineTo(-gw * 0.35, -gh * 0.1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          } else if (goalTheme === "easter") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            const bob = Math.sin(frameCount * 0.08) * 2;
            ctx.translate(0, bob);
            ctx.fillStyle = "#fff6ce";
            ctx.strokeStyle = "#f2b6d8";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(0, 0, gw * 0.45, gh * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#9de4c9";
            ctx.fillRect(-6, -3, 4, 4);
            ctx.fillStyle = "#ffd27f";
            ctx.fillRect(2, 1, 4, 4);
            ctx.restore();
          } else if (goalTheme === "tjtheme") {
            const tjGoalImage = getThemeGoalImage("tjtheme");
            if (tjGoalImage && tjGoalImage.complete && tjGoalImage.naturalWidth > 0) {
              ctx.drawImage(tjGoalImage, gx, gy, gw, gh);
            } else {
              ctx.save();
              ctx.translate(gx + gw / 2, gy + gh / 2);
              const wobble = Math.sin(frameCount * 0.09) * 0.06;
              ctx.rotate(wobble);
              ctx.fillStyle = "#4b2a1a";
              ctx.fillRect(-gw * 0.35, -gh * 0.18, gw * 0.7, gh * 0.36);
              ctx.fillRect(-gw * 0.12, -gh * 0.55, gw * 0.24, gh * 0.42);
              ctx.fillRect(-gw * 0.55, -gh * 0.02, gw * 0.22, gh * 0.2);
              ctx.fillRect(gw * 0.33, -gh * 0.04, gw * 0.22, gh * 0.2);
              ctx.fillStyle = "#6f4629";
              ctx.fillRect(-gw * 0.15, -gh * 0.08, gw * 0.3, gh * 0.16);
              ctx.fillStyle = "#8fd16a";
              ctx.beginPath();
              ctx.moveTo(-gw * 0.16, -gh * 0.34);
              ctx.lineTo(gw * 0.05, -gh * 0.48);
              ctx.lineTo(gw * 0.18, -gh * 0.24);
              ctx.lineTo(gw * 0.02, -gh * 0.12);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = "#ffe089";
              ctx.beginPath();
              ctx.arc(gw * 0.42, -gh * 0.28, 5, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          } else if (goalTheme === "stardust") {
            let pulse = 0.7 + 0.3 * Math.sin(frameCount / 15);
            let rad = (gw / 2) * (1 + pulse * 0.15);
            let g = ctx.createRadialGradient(
              gx + gw / 2,
              gy + gh / 2,
              0,
              gx + gw / 2,
              gy + gh / 2,
              rad,
            );
            g.addColorStop(0, "rgba(255,255,255,0.9)");
            g.addColorStop(0.7, "rgba(180,220,255,0.7)");
            g.addColorStop(1, "rgba(80,180,255,0.1)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(gx + gw / 2, gy + gh / 2, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(gx + gw / 2, gy + gh / 2, gw * 0.25, 0, Math.PI * 2);
            ctx.fill();
          } else if (goalTheme === "pirate") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);

            // Open chest lid.
            ctx.fillStyle = "#7f4f24";
            ctx.strokeStyle = "#3b230f";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-gw * 0.42, -gh * 0.1);
            ctx.lineTo(gw * 0.42, -gh * 0.1);
            ctx.lineTo(gw * 0.32, -gh * 0.55);
            ctx.lineTo(-gw * 0.32, -gh * 0.55);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Gold inside chest.
            ctx.fillStyle = "#ffd24a";
            ctx.fillRect(-gw * 0.32, -gh * 0.05, gw * 0.64, gh * 0.2);
            ctx.fillStyle = "#ffec8a";
            for (let i = 0; i < 5; i++) {
              const cx = -gw * 0.25 + i * (gw * 0.13);
              const cy = -gh * 0.08;
              ctx.beginPath();
              ctx.arc(cx, cy, 3, 0, Math.PI * 2);
              ctx.fill();
            }

            // Chest body.
            ctx.fillStyle = "#9b6535";
            ctx.fillRect(-gw * 0.45, -gh * 0.02, gw * 0.9, gh * 0.62);
            ctx.strokeStyle = "#4a2d15";
            ctx.strokeRect(-gw * 0.45, -gh * 0.02, gw * 0.9, gh * 0.62);

            // Metal straps and lock.
            ctx.fillStyle = "#d8a73b";
            ctx.fillRect(-gw * 0.42, gh * 0.1, gw * 0.84, 3);
            ctx.fillRect(-gw * 0.42, gh * 0.34, gw * 0.84, 3);
            ctx.fillStyle = "#f2c14e";
            ctx.fillRect(-3, gh * 0.18, 6, 8);

            // Soft treasure glow.
            ctx.globalAlpha = 0.35 + Math.sin(frameCount * 0.08) * 0.1;
            ctx.fillStyle = "#ffe17a";
            ctx.beginPath();
            ctx.ellipse(0, -gh * 0.1, gw * 0.45, gh * 0.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (goalTheme === "jungle") {
            // Leaf-trophy style goal block for jungle.
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            ctx.rotate(Math.sin(frameCount * 0.03) * 0.05);
            ctx.fillStyle = "#8abe6c";
            ctx.fillRect(-gw / 2, -gh / 2, gw, gh);
            ctx.fillStyle = "#5d8c40";
            ctx.beginPath();
            ctx.moveTo(-gw / 2, 0);
            ctx.lineTo(0, -gh / 2);
            ctx.lineTo(gw / 2, 0);
            ctx.lineTo(0, gh / 2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else if (goalTheme === "neonrailyard") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            const spin = frameCount * 0.08;
            for (let i = 0; i < 2; i++) {
              ctx.save();
              ctx.rotate(spin + i * Math.PI * 0.5);
              ctx.strokeStyle = i === 0 ? "rgba(110,255,250,0.9)" : "rgba(255,180,95,0.85)";
              ctx.lineWidth = 2.4;
              ctx.strokeRect(-gw * 0.33, -gh * 0.33, gw * 0.66, gh * 0.66);
              ctx.restore();
            }
            ctx.fillStyle = "rgba(130,255,255,0.35)";
            ctx.beginPath();
            ctx.arc(0, 0, gw * 0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (goalTheme === "crystalcavern") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            const pulse = 0.85 + 0.15 * Math.sin(frameCount * 0.09);
            ctx.fillStyle = "rgba(170,240,255,0.9)";
            ctx.beginPath();
            ctx.moveTo(0, -gh * 0.52 * pulse);
            ctx.lineTo(gw * 0.42 * pulse, -gh * 0.1);
            ctx.lineTo(gw * 0.2 * pulse, gh * 0.48);
            ctx.lineTo(-gw * 0.2 * pulse, gh * 0.48);
            ctx.lineTo(-gw * 0.42 * pulse, -gh * 0.1);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "rgba(120,200,255,0.95)";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = "rgba(255,255,255,0.45)";
            ctx.fillRect(-2, -gh * 0.18, 4, gh * 0.36);
            ctx.restore();
          } else if (goalTheme === "clockworkskyforge") {
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            const rot = frameCount * 0.06;
            ctx.rotate(rot);
            ctx.strokeStyle = "rgba(225,175,95,0.95)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, gw * 0.33, 0, Math.PI * 2);
            ctx.stroke();
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * Math.PI * 2;
              const tx = Math.cos(a) * gw * 0.33;
              const ty = Math.sin(a) * gw * 0.33;
              ctx.fillStyle = "rgba(205,150,75,0.9)";
              ctx.fillRect(tx - 1.7, ty - 4.8, 3.4, 9.6);
            }
            ctx.fillStyle = "rgba(245,220,155,0.9)";
            ctx.beginPath();
            ctx.arc(0, 0, gw * 0.14, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (goalTheme === "classicrevamped") {
            // 3D objective block matching the revamped classic style.
            const depth = Math.max(6, Math.round(Math.min(gw, gh) * 0.24));
            const front = { r: 64, g: 64, b: 70 };
            const top = { r: 92, g: 92, b: 98 };
            const side = { r: 36, g: 36, b: 40 };
            const pulse = 0.5 + 0.5 * Math.sin(frameCount * 0.1);

            ctx.fillStyle = rgbaFromRgb(side, 0.95);
            ctx.beginPath();
            ctx.moveTo(gx + gw, gy);
            ctx.lineTo(gx + gw + depth, gy + depth * 0.55);
            ctx.lineTo(gx + gw + depth, gy + gh + depth * 0.55);
            ctx.lineTo(gx + gw, gy + gh);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = rgbaFromRgb(top, 0.95);
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.lineTo(gx + gw, gy);
            ctx.lineTo(gx + gw + depth, gy + depth * 0.55);
            ctx.lineTo(gx + depth, gy + depth * 0.55);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = rgbaFromRgb(front, 0.95);
            ctx.fillRect(gx, gy, gw, gh);

            ctx.strokeStyle = "rgba(255,255,255,0.45)";
            ctx.lineWidth = 1.4;
            ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, gh - 1);

            // Subtle inner glow to keep it readable as a goal object.
            ctx.fillStyle = `rgba(190,245,210,${0.22 + pulse * 0.18})`;
            ctx.fillRect(gx + 4, gy + 4, gw - 8, gh - 8);

            ctx.strokeStyle = `rgba(210,255,225,${0.35 + pulse * 0.25})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(gx + gw * 0.18, gy + gh * 0.52);
            ctx.lineTo(gx + gw * 0.82, gy + gh * 0.52);
            ctx.stroke();
          } else if (goalTheme === "zelda") {
            // Triforce objective marker.
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            const pulse = 0.85 + Math.sin(frameCount * 0.09) * 0.15;
            const triSize = gw * 0.28;

            ctx.shadowBlur = 18;
            ctx.shadowColor = "rgba(255, 214, 64, 0.95)";
            ctx.fillStyle = "rgba(255, 206, 61, 0.95)";
            ctx.strokeStyle = "#9b6e14";
            ctx.lineWidth = 2;

            drawGoalTriangle(ctx, 0, -gh * 0.12, triSize * pulse);
            drawGoalTriangle(ctx, -triSize, gh * 0.26, triSize * pulse);
            drawGoalTriangle(ctx, triSize, gh * 0.26, triSize * pulse);

            // Small center glint.
            ctx.fillStyle = "rgba(255, 248, 180, 0.85)";
            ctx.beginPath();
            ctx.arc(0, gh * 0.02, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (goalTheme === "strawberry") {
            const theme = themes.strawberry;
            const pulse = 0.9 + Math.sin(frameCount * 0.08) * 0.1;
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            ctx.scale(pulse, pulse);
            ctx.shadowBlur = 18;
            ctx.shadowColor = theme.goal;
            ctx.fillStyle = theme.player;
            ctx.beginPath();
            ctx.moveTo(0, gh * 0.46);
            ctx.bezierCurveTo(-gw * 0.58, gh * 0.05, -gw * 0.5, -gh * 0.48, 0, -gh * 0.32);
            ctx.bezierCurveTo(gw * 0.5, -gh * 0.48, gw * 0.58, gh * 0.05, 0, gh * 0.46);
            ctx.fill();
            ctx.fillStyle = theme.accent;
            ctx.beginPath();
            ctx.moveTo(-gw * 0.32, -gh * 0.31);
            ctx.lineTo(-gw * 0.16, -gh * 0.48);
            ctx.lineTo(0, -gh * 0.35);
            ctx.lineTo(gw * 0.16, -gh * 0.48);
            ctx.lineTo(gw * 0.32, -gh * 0.31);
            ctx.lineTo(gw * 0.18, -gh * 0.24);
            ctx.lineTo(-gw * 0.18, -gh * 0.24);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = theme.goal;
            for (let i = 0; i < 7; i++) {
              const seedX = ((i % 3) - 1) * gw * 0.19;
              const seedY = -gh * 0.08 + Math.floor(i / 3) * gh * 0.17;
              ctx.beginPath();
              ctx.ellipse(seedX, seedY, 1.2, 2, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          } else if (goalTheme === "blueberry") {
            const theme = themes.blueberry;
            const pulse = 0.9 + Math.sin(frameCount * 0.08) * 0.1;
            ctx.save();
            ctx.translate(gx + gw / 2, gy + gh / 2);
            ctx.scale(pulse, pulse);
            ctx.shadowBlur = 18;
            ctx.shadowColor = theme.goal;
            ctx.fillStyle = theme.player;
            ctx.beginPath();
            ctx.ellipse(0, gh * 0.04, gw * 0.43, gh * 0.46, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#334d91";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = "#586eb5";
            ctx.beginPath();
            for (let point = 0; point < 10; point++) {
              const angle = -Math.PI / 2 + (point / 10) * Math.PI * 2;
              const radius = point % 2 === 0 ? gw * 0.16 : gw * 0.07;
              const pointX = Math.cos(angle) * radius;
              const pointY = -gh * 0.34 + Math.sin(angle) * radius;
              if (point === 0) ctx.moveTo(pointX, pointY);
              else ctx.lineTo(pointX, pointY);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else if (goalTheme === "catmodel") {
            const solGoalImage = getThemeGoalImage("catmodel");
            const solGoalScale = 1.35;
            if (solGoalImage && solGoalImage.complete && solGoalImage.naturalWidth > 0) {
              const drawW = gw * solGoalScale;
              const drawH = gh * solGoalScale;
              const drawX = gx - (drawW - gw) / 2;
              const drawY = gy - (drawH - gh) / 2;
              ctx.drawImage(solGoalImage, drawX, drawY, drawW, drawH);
            } else {
              // Sol fallback: glowing ellipse with glow
              ctx.save();
              ctx.translate(gx + gw / 2, gy + gh / 2);
              const pulse = 0.8 + 0.2 * Math.sin(frameCount * 0.08);
              ctx.shadowBlur = 20;
              ctx.shadowColor = "rgba(245, 217, 255, 0.8)";
              ctx.fillStyle = "rgba(232, 171, 255, 0.9)";
              ctx.beginPath();
              ctx.ellipse(
                0,
                0,
                gw * 0.45 * solGoalScale * pulse,
                gh * 0.5 * solGoalScale * pulse,
                0,
                0,
                Math.PI * 2,
              );
              ctx.fill();
              ctx.strokeStyle = "#d9a8ff";
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.restore();
            }
          } else {
            ctx.fillStyle = "#0f0";
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#0f0";
            ctx.fillRect(gx, gy, gw, gh);
          }
          ctx.restore();
          drawWallGlitchOverlay(gx, gy, gw, gh, goalGlitch);
          ctx.restore();
          winParticles.forEach((p) => {
            ctx.fillStyle = `rgba(0,255,0,${p.l / 40})`;
            ctx.fillRect(p.x - camX, p.y, 5, 5);
          });
          if (t.glow) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = t.hazards;
          }
          const lavaFx = getLavaFx(currentTheme);
          hazards.forEach((h) => {
            const hazardGlitch = getWallGlitchAmount(h.x, h.w);
            const hazardOffset = getObjectGlitchOffset(
              hazardGlitch,
              (h.x + h.y + h.w) * 0.01,
            );
            ctx.save();
            ctx.translate(hazardOffset.x, hazardOffset.y);
            if (h.type === "lava") {
              if (currentTheme === "santasworkshop") {
                drawSantaWorkshopCandyWall(
                  h.x - camX,
                  h.y,
                  h.w,
                  h.h,
                );
              } else if (currentTheme === "winter") {
                drawSnowyTownSnowmanWall(h.x - camX, h.y, h.w, h.h);
              } else if (currentTheme === "pirate") {
                // Water wall effect for pirate theme
                let waterGlow = ctx.createRadialGradient(
                  h.x - camX + h.w / 2,
                  h.y + h.h / 2,
                  0,
                  h.x - camX + h.w / 2,
                  h.y + h.h / 2,
                  Math.max(20, h.h),
                );
                waterGlow.addColorStop(0, "rgba(100, 200, 255, 0.8)");
                waterGlow.addColorStop(0.45, "rgba(150, 220, 255, 0.6)");
                waterGlow.addColorStop(1, "rgba(200, 240, 255, 0.3)");
                ctx.fillStyle = waterGlow;
                ctx.fillRect(h.x - camX - 16, h.y - 16, h.w + 32, h.h + 32);
                
                // Water base
                ctx.fillStyle = "rgba(50, 150, 255, 0.8)";
                ctx.fillRect(h.x - camX, h.y, h.w, h.h);
                
                // Water surface waves
                ctx.strokeStyle = "rgba(100, 200, 255, 0.9)";
                ctx.lineWidth = 2;
                const waveOffset = frameCount * 0.05;
                for (let i = 0; i < 3; i++) {
                  const y = h.y + i * 4 + Math.sin((h.x - camX) * 0.1 + waveOffset + i) * 2;
                  ctx.beginPath();
                  ctx.moveTo(h.x - camX, y);
                  ctx.lineTo(h.x - camX + h.w, y);
                  ctx.stroke();
                }
                
                // Water droplets/reflection effect - use deterministic positions to avoid frame flicker
                ctx.fillStyle = "rgba(150, 220, 255, 0.4)";
                const dropBaseSeed = h.x * 374761 + h.y * 668265263;
                for (let i = 0; i < 5; i++) {
                  const rx = Math.abs(Math.sin(dropBaseSeed + i * 12.9898)) % 1;
                  const ry = Math.abs(Math.sin(dropBaseSeed + i * 78.233)) % 1;
                  const rr = Math.abs(Math.sin(dropBaseSeed + i * 37.719)) % 1;
                  const dropletX = h.x - camX + rx * h.w;
                  const dropletY = h.y + ry * h.h;
                  const radius = 1 + rr * 2;
                  ctx.beginPath();
                  ctx.arc(dropletX, dropletY, radius, 0, Math.PI * 2);
                  ctx.fill();
                }
              } else if (currentTheme === "catmodel") {
                const solSpikeImage = getThemeSpikeImage("catmodel");
                let glow = ctx.createRadialGradient(
                  h.x - camX + h.w / 2,
                  h.y + h.h / 2,
                  0,
                  h.x - camX + h.w / 2,
                  h.y + h.h / 2,
                  Math.max(20, h.h),
                );
                glow.addColorStop(0, "rgba(37,150,190,0.72)");
                glow.addColorStop(0.45, "rgba(37,150,190,0.42)");
                glow.addColorStop(1, "rgba(10,50,70,0)");
                ctx.fillStyle = glow;
                ctx.fillRect(h.x - camX - 14, h.y - 14, h.w + 28, h.h + 28);

                if (solSpikeImage && solSpikeImage.complete && solSpikeImage.naturalWidth > 0) {
                  // Stretch texture with height so visuals extend as the lava wall rises.
                  ctx.drawImage(solSpikeImage, h.x - camX, h.y, h.w, h.h);
                  ctx.fillStyle = "rgba(37,150,190,0.45)";
                  ctx.fillRect(h.x - camX, h.y, h.w, h.h);
                } else {
                  ctx.fillStyle = "#2596be";
                  ctx.fillRect(h.x - camX, h.y, h.w, h.h);
                }
                ctx.strokeStyle = "rgba(159,224,245,0.85)";
                ctx.lineWidth = 2;
                ctx.strokeRect(h.x - camX, h.y, h.w, h.h);
              } else {
                let glow = ctx.createRadialGradient(
                  h.x - camX + h.w / 2,
                  h.y + h.h / 2,
                  0,
                  h.x - camX + h.w / 2,
                  h.y + h.h / 2,
                  Math.max(20, h.h),
                );
                glow.addColorStop(0, lavaFx.glowInner);
                glow.addColorStop(0.45, lavaFx.glowMid);
                glow.addColorStop(1, lavaFx.glowOuter);
                ctx.fillStyle = glow;
                ctx.fillRect(h.x - camX - 16, h.y - 16, h.w + 32, h.h + 32);
                ctx.fillStyle = lavaFx.fill;
                ctx.fillRect(h.x - camX, h.y, h.w, h.h);
                ctx.strokeStyle = lavaFx.stroke;
                ctx.lineWidth = 2;
                ctx.strokeRect(h.x - camX, h.y, h.w, h.h);
              }
            } else if (h.type === "lavaStatic") {
              if (currentTheme === "santasworkshop") {
                drawSantaWorkshopCandyWall(
                  h.x - camX,
                  h.y,
                  h.w,
                  h.h,
                );
              } else {
                const glow = ctx.createRadialGradient(
                  h.x - camX + h.w / 2,
                  h.y + h.h / 2,
                  0,
                  h.x - camX + h.w / 2,
                  h.y + h.h / 2,
                  Math.max(20, h.h),
                );
                glow.addColorStop(0, lavaFx.glowInner);
                glow.addColorStop(0.45, lavaFx.glowMid);
                glow.addColorStop(1, lavaFx.glowOuter);
                ctx.fillStyle = glow;
                ctx.fillRect(
                  h.x - camX - 10,
                  h.y - 10,
                  h.w + 20,
                  h.h + 20,
                );
                ctx.fillStyle = lavaFx.fill;
                ctx.fillRect(h.x - camX, h.y, h.w, h.h);
                ctx.strokeStyle = lavaFx.stroke;
                ctx.lineWidth = 2;
                ctx.strokeRect(h.x - camX, h.y, h.w, h.h);
              }
            } else if (h.type === "seeker") {
              if (currentTheme === "santasworkshop") {
                drawWorkshopToySeeker(
                  h.x - camX,
                  h.y,
                  h.w,
                  h.h,
                  frameCount * (h.speed || 2.2) * 0.08 * (h.dir || 1),
                );
              } else if (currentTheme === "winter") {
                drawSnowyTownSnowball(
                  h.x - camX,
                  h.y,
                  h.w,
                  h.h,
                  frameCount * (h.speed || 2.2) * 0.08 * (h.dir || 1),
                );
              } else if (currentTheme === "classicrevamped") {
                drawClassicRevampedSpike(h.x, h.y + h.h, h.w, h.h, h.shape || "split", camX, true);
              } else {
                ctx.fillStyle = t.hazards;
                drawSpike(h.x, h.y + h.h, h.w, h.h, h.shape || "split", camX, true);
              }
            } else {
              if (currentTheme === "classicrevamped") {
                drawClassicRevampedBlock(h.x, h.y, h.w, h.h, camX, false);
              } else if (currentTheme === "santasworkshop") {
                drawSantaWorkshopGiftBox(
                  h.x - camX,
                  h.y,
                  h.w,
                  h.h,
                );
              } else {
                ctx.fillStyle = t.hazards;
                ctx.fillRect(h.x - camX, h.y, h.w, h.h);
              }
            }
            drawWallGlitchOverlay(h.x - camX, h.y, h.w, h.h, hazardGlitch);
            ctx.restore();
          });
          ctx.restore();
          ctx.shadowBlur = 0;
          const platformScale =
            getGravityWellTeleportLayerScale("platforms");
          ctx.save();
          ctx.translate(400, 200);
          ctx.scale(platformScale, platformScale);
          ctx.translate(-400, -200);
          const isEasterTheme = currentTheme === "easter";
          platforms.forEach((p) => {
            const platformGlitch = getWallGlitchAmount(p.x, p.w);
            const platformOffset = getObjectGlitchOffset(
              platformGlitch,
              (p.x + p.y + p.w) * 0.01,
            );
            ctx.save();
            ctx.translate(platformOffset.x, platformOffset.y);
            let cy = frameCount % 300,
              sol = !p.isPhase || cy < 240;
            const phaseWarning = p.isPhase && cy >= 180 && cy < 240;
            const phaseBlink = phaseWarning && Math.floor(cy / 10) % 2 === 0;
            ctx.globalAlpha = sol ? (phaseBlink ? 0.25 : 1) : 0.1;
            if (p.isSinking) {
              if (currentTheme === "strawberry" || currentTheme === "blueberry") {
                drawBerryPlatform(p, camX, currentTheme);
              } else if (currentTheme === "santasworkshop") {
                drawSantaWorkshopPlatform(p, camX, p.isTouched);
              } else if (currentTheme === "pirate") {
                ctx.fillStyle = p.isTouched ? "#664" : "#885";
                ctx.fillRect(p.x - camX, p.y, p.w, p.h);
                ctx.strokeStyle = "rgba(100,60,40,0.8)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(p.x - camX + 5, p.y + p.h / 2);
                ctx.lineTo(p.x - camX + p.w - 5, p.y + p.h / 2);
                ctx.stroke();
              } else if (currentTheme === "neonrailyard") {
                drawNeonRailyardPlatform(p, camX, p.isTouched);
              } else if (currentTheme === "crystalcavern") {
                drawCrystalCavernPlatform(p, camX, p.isTouched);
              } else if (currentTheme === "clockworkskyforge") {
                drawClockworkSkyforgePlatform(p, camX, p.isTouched);
              } else if (currentTheme === "classicrevamped") {
                drawClassicRevampedPlatform(p, camX, p.isTouched);
              } else if (currentTheme === "catmodel") {
                drawSolPlatform(p.x - camX, p.y, p.w, p.h, t.plat);
                if (p.isTouched) {
                  ctx.fillStyle = "rgba(0,0,0,0.22)";
                  ctx.fillRect(p.x - camX, p.y, p.w, p.h);
                }
              } else {
                ctx.fillStyle = isEasterTheme
                  ? p.isTouched
                    ? "#f6bcd9"
                    : "#ffd7eb"
                  : p.isTouched
                    ? "#444"
                    : "#888";
                ctx.fillRect(p.x - camX, p.y, p.w, p.h);
                ctx.strokeStyle = isEasterTheme
                  ? "rgba(255,255,255,0.55)"
                  : "rgba(255,255,255,0.3)";
                ctx.beginPath();
                ctx.moveTo(p.x - camX + 10, p.y);
                ctx.lineTo(p.x - camX + 20, p.y + 8);
                ctx.moveTo(p.x - camX + 80, p.y + 2);
                ctx.lineTo(p.x - camX + 70, p.y + 12);
                ctx.stroke();
              }
            } else {
              if (currentTheme === "strawberry" || currentTheme === "blueberry") {
                drawBerryPlatform(p, camX, currentTheme);
              } else if (currentTheme === "santasworkshop") {
                drawSantaWorkshopPlatform(p, camX, p.isTouched);
              } else if (currentTheme === "pirate") {
                const base = p.moveRange > 0 ? "#6d4c3c" : "#7a5a45";
                ctx.fillStyle = base;
                ctx.fillRect(p.x - camX, p.y, p.w, p.h);

                // Add wood grain/splinter details - use deterministic positions based on platform coords
                ctx.strokeStyle = "rgba(80,50,30,0.5)";
                ctx.lineWidth = 1;
                let plankCount = Math.max(3, Math.floor(p.w / 30));
                for (let i = 1; i < plankCount; i++) {
                  const grainSeed = Math.sin(p.x * 12.9898 + i * 78.233) * 43758.5453;
                  const grainOff = (grainSeed - Math.floor(grainSeed) - 0.5) * 3;
                  let px = p.x - camX + (p.w / plankCount) * i + grainOff;
                  ctx.beginPath();
                  ctx.moveTo(px, p.y + 2);
                  ctx.lineTo(px, p.y + p.h - 2);
                  ctx.stroke();
                }

                for (let i = 0; i < 4; i++) {
                  const s1 = Math.abs(Math.sin(p.x * 37.719 + p.y * 12.9898 + i * 100)) % 1;
                  const s2 = Math.abs(Math.sin(p.x * 78.233 + p.y * 37.719 + i * 200)) % 1;
                  const s3 = Math.abs(Math.sin(p.x * 21.533 + p.y * 43.758 + i * 300)) % 1;
                  const s4 = Math.abs(Math.sin(p.x * 65.438 + p.y * 21.533 + i * 400)) % 1;
                  let sx = p.x - camX + s1 * p.w;
                  let sy = p.y + s2 * p.h;
                  let ex = sx + (s3 - 0.5) * 10;
                  let ey = sy + (s4 - 0.5) * 6;
                  ctx.beginPath();
                  ctx.moveTo(sx, sy);
                  ctx.lineTo(ex, ey);
                  ctx.stroke();
                }

                ctx.strokeStyle = "rgba(255,230,180,0.2)";
                for (let i = 0; i < 2; i++) {
                  let sx = p.x - camX + 5 + i * 20;
                  ctx.beginPath();
                  ctx.moveTo(sx, p.y + 4);
                  ctx.lineTo(sx + 4, p.y + p.h - 6);
                  ctx.stroke();
                }
              } else if (currentTheme === "neonrailyard") {
                drawNeonRailyardPlatform(p, camX, false);
              } else if (currentTheme === "crystalcavern") {
                drawCrystalCavernPlatform(p, camX, false);
              } else if (currentTheme === "clockworkskyforge") {
                drawClockworkSkyforgePlatform(p, camX, false);
              } else if (currentTheme === "classicrevamped") {
                drawClassicRevampedPlatform(p, camX, p.isTouched);
              } else if (currentTheme === "catmodel") {
                drawSolPlatform(p.x - camX, p.y, p.w, p.h, t.plat);
              } else {
                ctx.fillStyle =
                  isEasterTheme
                    ? p.isPhase &&
                      cy >= 120 &&
                      cy < 240 &&
                      Math.floor(frameCount / 10) % 2
                      ? "#ffeaf4"
                      : "#ffd7eb"
                    : p.isPhase &&
                        cy >= 120 &&
                        cy < 240 &&
                        Math.floor(frameCount / 10) % 2
                      ? "#fff"
                      : p.isPhase
                        ? "#08f"
                        : p.moveRange > 0
                          ? "#555"
                          : t.plat;
                ctx.fillRect(p.x - camX, p.y, p.w, p.h);
              }
            }
            if (currentTheme === "winter") {
              drawWinterPlatformLights(p, camX);
            }
            if (p.hasSpeedZone) {
              const zoneX = p.x + p.speedZoneX - camX;
              const zoneY = p.y + 1;
              const pulse = 0.55 + Math.sin(frameCount / 8 + p.x * 0.01) * 0.25;
              ctx.fillStyle =
                p.speedZoneType === "boost"
                  ? `rgba(0,255,180,${0.45 + pulse * 0.2})`
                  : `rgba(255,170,40,${0.45 + pulse * 0.2})`;
              ctx.fillRect(zoneX, zoneY, p.speedZoneW, p.h - 2);
              ctx.strokeStyle =
                p.speedZoneType === "boost"
                  ? "rgba(180,255,240,0.8)"
                  : "rgba(255,240,170,0.8)";
              ctx.lineWidth = 1;
              ctx.strokeRect(zoneX, zoneY, p.speedZoneW, p.h - 2);
              ctx.strokeStyle =
                p.speedZoneType === "boost"
                  ? "rgba(20,180,140,0.7)"
                  : "rgba(180,120,30,0.7)";
              for (let zx = 0; zx < p.speedZoneW; zx += 6) {
                ctx.beginPath();
                ctx.moveTo(zoneX + zx, zoneY);
                ctx.lineTo(zoneX + zx - 4, zoneY + p.h - 2);
                ctx.stroke();
              }
            }
            if (p.hasSpike || p.hasSeeker) {
              ctx.fillStyle = t.hazards;
              let sx = p.hasSpike ? p.x + p.spikeX : p.x + p.seekerX;
              let sw = p.hasSpike ? p.spikeW : p.seekerW;
              let sh = p.hasSpike ? p.spikeH : p.seekerH;
              let ss = p.hasSpike ? p.spikeShape : p.seekerShape;
              if (currentTheme === "classicrevamped") {
                drawClassicRevampedSpike(sx, p.y, sw, sh, ss, camX, p.hasSeeker);
              } else {
                drawSpike(sx, p.y, sw, sh, ss, camX, p.hasSeeker);
              }
            }
            if (p.hasFakeHazard) {
              const fx = p.x + p.fakeX;
              ctx.save();
              ctx.globalAlpha = 0.35 + Math.sin(frameCount / 12 + p.x * 0.01) * 0.15;
              ctx.fillStyle = currentTheme === "cyber" ? "#0ff" : "#fff";
              ctx.strokeStyle = currentTheme === "cyber" ? "#f0f" : "#88f";
              if (p.fakeType === "ghostSpike") {
                if (currentTheme === "classicrevamped") {
                  drawClassicRevampedSpike(fx, p.y, p.fakeW, p.fakeH, "triangle", camX);
                } else {
                  drawSpike(fx, p.y, p.fakeW, p.fakeH, "triangle", camX);
                }
              } else {
                const bx = fx - camX;
                const by = p.y - p.fakeH;
                if (currentTheme === "santasworkshop") {
                  drawSantaWorkshopGiftBox(
                    bx,
                    by,
                    p.fakeW,
                    p.fakeH,
                    true,
                  );
                } else {
                  ctx.fillRect(bx, by, p.fakeW, p.fakeH);
                  ctx.strokeRect(bx, by, p.fakeW, p.fakeH);
                }
              }
              ctx.restore();
            }
            drawWallGlitchOverlay(p.x - camX, p.y - 2, p.w, p.h + 4, platformGlitch);
            ctx.restore();
          });
          ctx.globalAlpha = 1;
          ctx.restore();
          const playerScale = getGravityWellTeleportLayerScale("player");
          ctx.save();
          ctx.translate(400, 200);
          ctx.scale(playerScale, playerScale);
          ctx.translate(-400, -200);
          if (!player.spaghettified)
            player.trail.forEach((tr, i) => {
              const drawX = 150 - (player.x - tr.x);
              const drawY = tr.y;
              if (currentTheme === "catmodel") {
                const trailAlpha = Math.max(0, i / 16);
                const pulse = 0.75 + Math.sin(frameCount * 0.35 + i) * 0.18;
                const flameH = Math.max(6, player.h * (0.32 + i * 0.02) * pulse);
                const flameW = Math.max(4, player.w * (0.3 + i * 0.015));
                ctx.globalAlpha = trailAlpha;
                ctx.fillStyle = "rgba(255,130,35,0.95)";
                ctx.beginPath();
                ctx.ellipse(
                  drawX + player.w * 0.5,
                  drawY + player.h * 0.88,
                  flameW,
                  flameH,
                  0,
                  0,
                  Math.PI * 2,
                );
                ctx.fill();
                ctx.fillStyle = "rgba(255,235,170,0.92)";
                ctx.beginPath();
                ctx.ellipse(
                  drawX + player.w * 0.5,
                  drawY + player.h * 0.9,
                  flameW * 0.45,
                  flameH * 0.52,
                  0,
                  0,
                  Math.PI * 2,
                );
                ctx.fill();
              } else if (currentTheme === "neonrailyard") {
                const trailAlpha = Math.max(0, i / 16);
                const pulse = 0.6 + 0.4 * Math.sin(frameCount * 0.25 + i);
                ctx.globalAlpha = trailAlpha;
                ctx.strokeStyle = `rgba(105,255,250,${0.85 * pulse})`;
                ctx.lineWidth = Math.max(1.4, 4 - i * 0.2);
                ctx.beginPath();
                ctx.moveTo(drawX + player.w * 0.25, drawY + player.h * 0.7);
                ctx.lineTo(drawX + player.w * 0.75, drawY + player.h * 0.3);
                ctx.stroke();
                ctx.strokeStyle = `rgba(255,170,90,${0.55 * pulse})`;
                ctx.beginPath();
                ctx.moveTo(drawX + player.w * 0.2, drawY + player.h * 0.82);
                ctx.lineTo(drawX + player.w * 0.82, drawY + player.h * 0.42);
                ctx.stroke();
              } else if (currentTheme === "crystalcavern") {
                const trailAlpha = Math.max(0, i / 16);
                ctx.globalAlpha = trailAlpha;
                ctx.fillStyle = "rgba(170,240,255,0.85)";
                ctx.beginPath();
                ctx.moveTo(drawX + player.w * 0.5, drawY + player.h * 0.2);
                ctx.lineTo(drawX + player.w * 0.82, drawY + player.h * 0.55);
                ctx.lineTo(drawX + player.w * 0.5, drawY + player.h * 0.9);
                ctx.lineTo(drawX + player.w * 0.18, drawY + player.h * 0.55);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = "rgba(255,255,255,0.4)";
                ctx.fillRect(drawX + player.w * 0.47, drawY + player.h * 0.38, 1.5, player.h * 0.3);
              } else if (currentTheme === "clockworkskyforge") {
                const trailAlpha = Math.max(0, i / 16);
                const spin = frameCount * 0.2 + i;
                const radius = Math.max(2.6, player.w * 0.16 + i * 0.18);
                ctx.globalAlpha = trailAlpha;
                ctx.strokeStyle = "rgba(220,170,95,0.85)";
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(drawX + player.w * 0.5, drawY + player.h * 0.5, radius, 0, Math.PI * 2);
                ctx.stroke();
                for (let t = 0; t < 6; t++) {
                  const a = spin + (t / 6) * Math.PI * 2;
                  const tx = drawX + player.w * 0.5 + Math.cos(a) * radius;
                  const ty = drawY + player.h * 0.5 + Math.sin(a) * radius;
                  ctx.fillStyle = "rgba(250,220,145,0.82)";
                  ctx.fillRect(tx - 1, ty - 2, 2, 4);
                }
              } else {
                ctx.globalAlpha = i / 15;
                drawPlayer(drawX, drawY, t.player);
              }
            });
          ctx.globalAlpha = 1;
          drawPlayer(150, player.y, t.player);
          ctx.restore();
          if (flashAlpha > 0) {
            ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.restore();
        }

        // Top-level draw entry - handles retro scaling wrapper
        // Converts main rendering to low-res offscreen buffer when 8-bit mode is enabled.
        function draw() {
          if (makerMode && !makerTesting) {
            drawMakerScene();
            return;
          }
          const isRetro = isRetro8bit;
          if (isRetro) {
            retroCtx.setTransform(1, 0, 0, 1, 0, 0);
            retroCtx.imageSmoothingEnabled = false;
            retroCtx.clearRect(0, 0, retroCanvas.width, retroCanvas.height);
            ctx = retroCtx;
            ctx.save();
            ctx.scale(0.2, 0.2);
            drawScene();
            ctx.restore();
            ctx = mainCtx;
            ctx.imageSmoothingEnabled = false;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(
              retroCanvas,
              0,
              0,
              retroCanvas.width,
              retroCanvas.height,
              0,
              0,
              canvas.width,
              canvas.height,
            );
          } else {
            ctx = mainCtx;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawScene();
          }
          if (gravityWellTeleportAnimation) {
            drawGravityWellTeleportEffect();
          }
        }

        // Pause/resume and menu toggling (also handles music pause/resume)
        function toggle() {
          // Speed Running Mode: pause menu disabled during speed runs (no pausing allowed)
          if (!running || speedRunGameOverMode || speedRunMode || makerMode) return;
          isPaused = !isPaused;
          const m = document.getElementById("bgMusic");
          if (m) {
            if (isPaused) {
              m.pause();
            } else if (themes[currentTheme] && themes[currentTheme].music) {
              m.play().catch(() => {});
            }
          }
          document.getElementById("pauseMenu").style.display = isPaused
            ? "flex"
            : "none";
          document.getElementById("mainPausePage").style.display = "flex";
          document.getElementById("settingsPage").style.display = "none";
          document.getElementById("audioPage").style.display = "none";
          document.getElementById("themePage").style.display = "none";
          document.getElementById("mobileSupportPage").style.display = "none";
          document.getElementById("screenSizePage").style.display = "none";
          document.getElementById("tutorialNotesPage").style.display = "none";
          document.getElementById("cheatsPage").style.display = "none";
          document.getElementById("achievementsPage").style.display = "none";
          document.getElementById("exitTutorialBtn").style.display =
            tutorialMode ? "block" : "none";
        }

        function clearPostTutorialTour() {
          postTutorialTourSteps = [];
          postTutorialTourIndex = 0;
          tourExplainTextEl.textContent = "";
          tourExplainEl.style.display = "none";
        }

        function showPauseTourPage(pageId) {
          const pageIds = [
            "mainPausePage",
            "settingsPage",
            "audioPage",
            "themePage",
            "mobileSupportPage",
            "screenSizePage",
            "tutorialNotesPage",
            "cheatsPage",
            "achievementsPage",
          ];
          for (const id of pageIds) {
            document.getElementById(id).style.display = id === pageId ? "flex" : "none";
          }
        }

        function showPostTutorialTourStep() {
          const step = postTutorialTourSteps[postTutorialTourIndex];
          if (!step) {
            returnToStartMenu();
            return;
          }
          showPauseTourPage(step.page);
          tourExplainTextEl.textContent = step.text;
          tourContinueBtn.textContent =
            postTutorialTourIndex === postTutorialTourSteps.length - 1
              ? "Finish"
              : "Continue";
          tourExplainEl.style.display = "flex";
        }

        function advancePostTutorialTour() {
          if (!showingPostTutorialSettings) return;
          postTutorialTourIndex++;
          showPostTutorialTourStep();
        }

        function runPostTutorialSettingsTour() {
          clearPostTutorialTour();
          showingPostTutorialSettings = true;
          running = false;
          isPaused = true;
          currentLevel = 1;
          lastCheckpoint = 1;
          setLevelDisplay();
          setTopControlsVisible(false);
          document.getElementById("pauseMenu").style.display = "flex";

          postTutorialTourSteps = [
            {
              page: "settingsPage",
              text: "Settings include Audio, Visuals, Mobile Support, Screen Size, and Tutorial Notes. Press Continue to explore each page.",
            },
            {
              page: "audioPage",
              text: "Audio: Master controls all sound. Music and SFX have separate volume sliders and mute buttons.",
            },
            {
              page: "themePage",
              text: "Visuals: choose a theme, toggle the 8-bit filter, or simplify the background.",
            },
            {
              page: "mobileSupportPage",
              text: "Mobile Support: enable on-screen controls and customize their layout.",
            },
            {
              page: "screenSizePage",
              text: "Screen Size: adjust the game scale. Fullscreen can also be toggled with L or the bottom-left switch.",
            },
            {
              page: "cheatsPage",
              text: "Cheats/Debug includes Invincibility and Warp for testing.",
            },
            {
              page: "cheatsPage",
              text: "Using debug tools marks score as CHEATS USED and blocks normal high score progress.",
            },
            {
              page: "tutorialNotesPage",
              text: "Tutorial Notes has the full recap. Reopen it anytime from Settings.",
            },
          ];
          postTutorialTourIndex = 0;
          tourContinueBtn.onclick = advancePostTutorialTour;
          showPostTutorialTourStep();
        }

        function returnToStartMenu() {
          clearPostTutorialTour();
          clearPowerupInventory();
          adminFlyEnabled = false;
          adminDeleteMode = false;
          canvas.style.cursor = "default";
          tutorialMode = false;
          makerMode = false;
          makerTesting = false;
          customLevelActive = false;
          playingSharedLevel = false;
          speedRunMode = false;
          speedRunGameOverMode = false;
          updateHudModeUi();
          showingPostTutorialSettings = false;
          tutorialStageIndex = 0;
          tutorialWellTeleportComplete = false;
          tutorialActions.clear();
          setTutorialUiVisible(false);
          running = false;
          isPaused = false;
          currentLevel = 1;
          lastCheckpoint = 1;
          setLevelDisplay();
          const m = document.getElementById("bgMusic");
          if (m) m.pause();
          cpNotif.textContent = "Checkpoint Reached";
          cpNotif.style.opacity = "0";
          tourExplainTextEl.textContent = "";
          tourExplainEl.style.display = "none";
          document.getElementById("topControls").style.display = "none";
          document.getElementById("pauseMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "none";
          document.getElementById("sharedLevelModal").style.display = "none";
          document.getElementById("levelMakerPanel").style.display = "none";
          document.getElementById("changelogMenu").style.display = "none";
          document.getElementById("speedRunMenu").style.display = "none";
          document.getElementById("speedRunTimer").classList.remove("active");
          document.getElementById("startMenu").style.display = "flex";
          playMenuMusic();
          canvas.style.cursor = "default";
        }

        function showSpeedRunMenu() {
          document.getElementById("startMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "none";
          document.getElementById("speedRunMenu").style.display = "flex";
          updateSpeedRunThemeUi();
          updateSpeedRunBestTimeUi();
        }

        function hideSpeedRunMenu() {
          document.getElementById("speedRunMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "flex";
        }

        function updateSpeedRunThemeUi() {
          updateThemeButtonsUi();
        }

        function setTopControlsVisible(visible) {
          document.getElementById("topControls").style.display = visible ? "flex" : "none";
        }

        function showPauseMenuPage(pageId) {
          const pageIds = [
            "mainPausePage",
            "settingsPage",
            "audioPage",
            "themePage",
            "mobileSupportPage",
            "screenSizePage",
            "tutorialNotesPage",
            "cheatsPage",
            "achievementsPage",
          ];
          for (const id of pageIds) {
            document.getElementById(id).style.display = id === pageId ? "flex" : "none";
          }
        }

        function openPauseShortcut(pageId) {
          if (!running || speedRunMode || speedRunGameOverMode || makerMode) return;
          const pauseMenu = document.getElementById("pauseMenu");
          const pageEl = document.getElementById(pageId);
          const samePageAlreadyOpen =
            pauseMenu.style.display === "flex" && pageEl && pageEl.style.display === "flex";

          if (samePageAlreadyOpen) {
            isPaused = false;
            pauseMenu.style.display = "none";
            const m = document.getElementById("bgMusic");
            if (m && themes[currentTheme] && themes[currentTheme].music) {
              m.play().catch(() => {});
            }
            return;
          }

          isPaused = true;
          const m = document.getElementById("bgMusic");
          if (m) m.pause();
          pauseMenu.style.display = "flex";
          showPauseMenuPage(pageId);
          document.getElementById("exitTutorialBtn").style.display =
            tutorialMode ? "block" : "none";
        }

        function ensureAudioContext() {
          try {
            if (!audioCtx)
              audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === "suspended") audioCtx.resume();
          } catch (e) {}
        }

        function startSelectedMode(isTutorial) {
          dismissAdminPanel();
          ensureAudioContext();
          stopMenuMusic();
          clearPostTutorialTour();
          clearPowerupInventory();
          adminFlyEnabled = false;
          adminDeleteMode = false;
          canvas.style.cursor = "default";
          makerMode = false;
          makerTesting = false;
          customLevelActive = false;
          playingSharedLevel = false;
          document.getElementById("levelMakerPanel").style.display = "none";
          tutorialMode = isTutorial;
          tutorialStageIndex = 0;
          tutorialWellTeleportComplete = false;
          tutorialActions.clear();
          speedRunMode = false;
          updateHudModeUi();
          showingPostTutorialSettings = false;
          setTutorialUiVisible(tutorialMode);
          currentLevel = 1;
          resetSantaWorkshopArea();
          lastCheckpoint = 1;
          setLevelDisplay();
          document.getElementById("startMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "none";
          setTopControlsVisible(true);
          document.getElementById("speedRunTimer").classList.remove("active");

          if (tutorialMode) {
            generateTutorialLevel();
            resetTutorialPlayer();
          } else {
            generateLevel();
            resetPlayerForRun(330);
          }

          const m = document.getElementById("bgMusic");
          if (m && themes[currentTheme] && themes[currentTheme].music) {
            m.src = themes[currentTheme].music;
            m.volume = musicMuted ? 0 : musicVol * masterVol;
            m.play().catch(() => {});
          }
          running = true;
          if (!loopStarted) {
            loopStarted = true;
            (function loop() {
              update();
              draw();
              requestAnimationFrame(loop);
            })();
          }
        };

        function startCustomLevelPlay(levelData, fromMaker = false) {
          dismissAdminPanel();
          ensureAudioContext();
          stopMenuMusic();
          clearPostTutorialTour();
          clearPowerupInventory();
          adminFlyEnabled = false;
          adminDeleteMode = false;
          canvas.style.cursor = "default";
          tutorialMode = false;
          speedRunMode = false;
          speedRunGameOverMode = false;
          makerMode = !!fromMaker;
          makerTesting = !!fromMaker;
          customLevelActive = true;
          playingSharedLevel = !fromMaker;
          updateHudModeUi();
          showingPostTutorialSettings = false;
          setTutorialUiVisible(false);
          currentLevel = 1;
          resetSantaWorkshopArea();
          lastCheckpoint = 1;
          setLevelDisplay();

          customLevelDraft = normalizeCustomLevel(levelData);
          const loaded = applyCustomLevelToWorld(customLevelDraft);
          setTheme(loaded.theme || "classic");
          resetPlayerForRun(loaded.spawn.y, loaded.spawn.x);

          document.getElementById("startMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "none";
          document.getElementById("sharedLevelModal").style.display = "none";
          document.getElementById("speedRunMenu").style.display = "none";
          document.getElementById("levelMakerPanel").style.display = fromMaker ? "flex" : "none";
          setTopControlsVisible(false);

          running = true;
          isPaused = false;
          if (!loopStarted) {
            loopStarted = true;
            (function loop() {
              update();
              draw();
              requestAnimationFrame(loop);
            })();
          }
          updateMakerUi();
        }

        function enterLevelMakerMode() {
          dismissAdminPanel();
          ensureAudioContext();
          stopMenuMusic();
          clearPostTutorialTour();
          tutorialMode = false;
          speedRunMode = false;
          speedRunGameOverMode = false;
          makerMode = true;
          makerTesting = false;
          customLevelActive = false;
          playingSharedLevel = false;
          isPaused = false;
          running = false;
          makerTool = "select";
          makerSelected = null;
          makerDragState = null;
          makerPanState = null;
          const level = ensureCustomLevelDraft();
          setTheme(level.theme || "classic");
          makerCameraX = Math.max(0, Math.min(makerCameraX, level.width - 800));
          setTutorialUiVisible(false);
          updateHudModeUi();
          currentLevel = 1;
          lastCheckpoint = 1;
          setLevelDisplay();
          document.getElementById("startMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "none";
          document.getElementById("sharedLevelModal").style.display = "none";
          document.getElementById("pauseMenu").style.display = "none";
          document.getElementById("levelMakerPanel").style.display = "flex";
          setTopControlsVisible(false);
          updateMakerUi();
          if (!loopStarted) {
            loopStarted = true;
            (function loop() {
              update();
              draw();
              requestAnimationFrame(loop);
            })();
          }
        }

        function clampMakerCamera() {
          const level = ensureCustomLevelDraft();
          makerCameraX = clamp(makerCameraX, 0, Math.max(0, level.width - 800));
        }

        function getMakerWorldPoint(ev) {
          const rect = canvas.getBoundingClientRect();
          const x = ((ev.clientX - rect.left) / rect.width) * canvas.width;
          const y = ((ev.clientY - rect.top) / rect.height) * canvas.height;
          return {
            screenX: x,
            screenY: y,
            worldX: x + makerCameraX,
            worldY: y,
          };
        }

        function placeMakerObject(worldX, worldY) {
          const level = ensureCustomLevelDraft();
          const snap = 10;
          const x = Math.round(worldX / snap) * snap;
          const y = Math.round(worldY / snap) * snap;

          if (makerTool === "platform") {
            const platform = {
              x: clamp(x, 0, level.width - 140),
              y: clamp(y, 0, 380),
              w: 140,
              h: 18,
              kind: makerPlatformType,
              isPhase: false,
              isSinking: false,
              moveRange: 0,
              moveSpeed: 1.7,
              hasSpeedZone: false,
              speedZoneType: null,
              speedZoneX: 20,
              speedZoneW: 90,
              speedZoneDuration: 600,
              speedZoneMul: 1.6,
              hasFakeHazard: false,
              fakeType: null,
              fakeX: 30,
              fakeW: 24,
              fakeH: 14,
            };
            if (makerPlatformType === "moving") {
              platform.moveRange = 70;
              platform.moveSpeed = 1.7;
            } else if (makerPlatformType === "phase") {
              platform.isPhase = true;
            } else if (makerPlatformType === "sinking") {
              platform.isSinking = true;
            } else if (makerPlatformType === "speedBoost") {
              platform.hasSpeedZone = true;
              platform.speedZoneType = "boost";
              platform.speedZoneMul = 1.6;
            } else if (makerPlatformType === "speedSlow") {
              platform.hasSpeedZone = true;
              platform.speedZoneType = "slow";
              platform.speedZoneMul = 0.58;
            } else if (makerPlatformType === "fakeSpike") {
              platform.hasFakeHazard = true;
              platform.fakeType = "ghostSpike";
            } else if (makerPlatformType === "fakeBlock") {
              platform.hasFakeHazard = true;
              platform.fakeType = "ghostBlock";
              platform.fakeW = 28;
              platform.fakeH = 18;
            }
            level.platforms.push(platform);
          } else if (makerTool === "obstacle") {
            if (makerObstacleType === "spike") {
              level.obstacles.push({ type: "spike", x: clamp(x, 0, level.width - 24), y: clamp(y, 12, 390), w: 24, h: 12, shape: "triangle" });
            } else if (makerObstacleType === "block") {
              level.obstacles.push({ type: "block", x: clamp(x, 0, level.width - 30), y: clamp(y, 0, 380), w: 40, h: 80 });
            } else if (makerObstacleType === "seeker") {
              level.obstacles.push({ type: "seeker", x: clamp(x, 0, level.width - 20), y: clamp(y, 0, 390), w: 20, h: 14, range: 45, speed: 2.2, shape: "split" });
            } else if (makerObstacleType === "lavaWall") {
              level.obstacles.push({ type: "lavaWall", x: clamp(x, 0, level.width - 30), w: 30, h: clamp(400 - y, 25, 340), speed: 2, holdMax: 50 });
            } else if (makerObstacleType === "well") {
              level.obstacles.push({ type: "well", x: clamp(x, 0, level.width), y: clamp(y, 0, 390), r: 75, core: 10 });
            }
          } else if (makerTool === "powerup") {
            if (makerPowerupType === "shield") {
              level.powerups.push({ type: "shield", x: clamp(x, 0, level.width - 20), y: clamp(y, 0, 390 - 20), w: 20, h: 20 });
            }
          }
        }

        function startMakerDrag(hit, worldX, worldY) {
          if (!hit) return;
          const obj = hit.obj;
          makerSelected = hit;
          makerDragState = {
            type: hit.type,
            index: hit.index,
            obj,
            dx: worldX - obj.x,
            dy: worldY - obj.y,
          };
        }

        function onMakerPointerDown(ev) {
          if (!makerMode || makerTesting) return;
          if (ev.button !== 0 && ev.button !== 1) return;
          const p = getMakerWorldPoint(ev);
          const level = ensureCustomLevelDraft();

          if (ev.shiftKey || ev.button === 1) {
            makerPanState = { x: ev.clientX, startCam: makerCameraX };
            canvas.style.cursor = "grabbing";
            return;
          }

          if (makerTool === "goal") {
            level.goal.x = clamp(p.worldX - level.goal.w * 0.5, 0, level.width - level.goal.w);
            level.goal.y = clamp(p.worldY - level.goal.h * 0.5, 0, 390 - level.goal.h);
            makerSelected = { type: "goal", index: -1, obj: level.goal };
            startMakerDrag(makerSelected, p.worldX, p.worldY);
            return;
          }

          const hit = hitTestMakerObject(p.worldX, p.worldY);
          if (makerTool === "delete") {
            deleteMakerObject(hit);
            if (makerSelected && hit && makerSelected.obj === hit.obj) makerSelected = null;
            return;
          }

          if (makerTool === "select") {
            makerSelected = hit;
            if (hit) startMakerDrag(hit, p.worldX, p.worldY);
            return;
          }

          placeMakerObject(p.worldX, p.worldY);
          clampMakerCamera();
        }

        function onMakerPointerMove(ev) {
          if (!makerMode || makerTesting) return;
          const level = ensureCustomLevelDraft();
          if (makerPanState) {
            const dx = ev.clientX - makerPanState.x;
            makerCameraX = makerPanState.startCam - dx;
            clampMakerCamera();
            return;
          }
          if (!makerDragState) return;
          const p = getMakerWorldPoint(ev);
          const obj = makerDragState.obj;
          if (!obj) return;

          if (makerDragState.type === "obstacle" && obj.type === "spike") {
            obj.x = clamp(Math.round((p.worldX - makerDragState.dx) / 10) * 10, 0, level.width - obj.w);
            obj.y = clamp(Math.round((p.worldY - makerDragState.dy) / 10) * 10, obj.h, 390);
          } else if (makerDragState.type === "obstacle" && obj.type === "well") {
            obj.x = clamp(Math.round((p.worldX - makerDragState.dx) / 10) * 10, 0, level.width);
            obj.y = clamp(Math.round((p.worldY - makerDragState.dy) / 10) * 10, 0, 390);
          } else if (makerDragState.type === "obstacle" && obj.type === "lavaWall") {
            obj.x = clamp(Math.round((p.worldX - makerDragState.dx) / 10) * 10, 0, level.width - obj.w);
            obj.h = clamp(400 - Math.round((p.worldY - makerDragState.dy) / 10) * 10, 25, 340);
          } else if (makerDragState.type === "goal") {
            obj.x = clamp(Math.round((p.worldX - makerDragState.dx) / 10) * 10, 0, level.width - obj.w);
            obj.y = clamp(Math.round((p.worldY - makerDragState.dy) / 10) * 10, 0, 390 - obj.h);
          } else {
            obj.x = clamp(Math.round((p.worldX - makerDragState.dx) / 10) * 10, 0, level.width - obj.w);
            obj.y = clamp(Math.round((p.worldY - makerDragState.dy) / 10) * 10, 0, 390 - obj.h);
          }
        }

        function stopMakerPointerInteraction() {
          makerDragState = null;
          makerPanState = null;
          updateMakerToolButtons();
        }

        canvas.addEventListener("pointerdown", (ev) => {
          if (
            !adminPanelUnlocked ||
            !adminDeleteMode ||
            !running ||
            isPaused ||
            gravityWellTeleportAnimation ||
            ev.button !== 0
          ) {
            return;
          }
          ev.preventDefault();
          deleteAdminObjectAt(ev);
        });
        canvas.addEventListener("mousedown", onMakerPointerDown);
        window.addEventListener("mousemove", onMakerPointerMove);
        window.addEventListener("mouseup", stopMakerPointerInteraction);

        canvas.addEventListener("wheel", (ev) => {
          if (!makerMode || makerTesting) return;
          ev.preventDefault();
          makerCameraX += ev.deltaY * 0.9;
          clampMakerCamera();
        }, { passive: false });

        document.querySelectorAll(".maker-tool-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            makerTool = btn.dataset.tool || "select";
            updateMakerToolButtons();
          });
        });

        document.getElementById("makerPlatformTypeSelect").addEventListener("change", (ev) => {
          makerPlatformType = String(ev.target.value || "normal");
        });

        document.getElementById("makerObstacleTypeSelect").addEventListener("change", (ev) => {
          makerObstacleType = String(ev.target.value || "spike");
        });

        document.getElementById("makerPowerupTypeSelect").addEventListener("change", (ev) => {
          makerPowerupType = String(ev.target.value || "shield");
        });

        document.getElementById("makerThemeSelect").addEventListener("change", (ev) => {
          const level = ensureCustomLevelDraft();
          const nextTheme = String(ev.target.value || "winter");
          level.theme = themes[nextTheme] ? nextTheme : "winter";
          setTheme(level.theme);
        });

        const makerPanel = document.getElementById("levelMakerPanel");
        const makerHeader = document.getElementById("makerHeader");
        // Float the panel in the viewport so it is not constrained by the game box.
        if (makerPanel && makerPanel.parentElement !== document.body) {
          document.body.appendChild(makerPanel);
        }
        makerHeader.addEventListener("pointerdown", (ev) => {
          if (!makerMode || makerTesting) return;
          const panelRect = makerPanel.getBoundingClientRect();
          makerPanelDragState = {
            pointerId: ev.pointerId,
            offsetX: ev.clientX - panelRect.left,
            offsetY: ev.clientY - panelRect.top,
          };
          makerHeader.setPointerCapture(ev.pointerId);
          ev.preventDefault();
        });

        window.addEventListener("pointermove", (ev) => {
          if (!makerPanelDragState || !makerMode || makerTesting) return;
          if (ev.pointerId !== makerPanelDragState.pointerId) return;
          const panelRect = makerPanel.getBoundingClientRect();
          let left = ev.clientX - makerPanelDragState.offsetX;
          let top = ev.clientY - makerPanelDragState.offsetY;
          left = clamp(left, 0, window.innerWidth - panelRect.width);
          top = clamp(top, 0, window.innerHeight - panelRect.height);
          makerPanel.style.left = `${left}px`;
          makerPanel.style.top = `${top}px`;
          makerPanel.style.right = "auto";
          makerPanel.style.bottom = "auto";
        });

        const clearMakerPanelDrag = () => {
          makerPanelDragState = null;
        };
        window.addEventListener("pointerup", clearMakerPanelDrag);
        window.addEventListener("pointercancel", clearMakerPanelDrag);

        document.getElementById("makerApplyLengthBtn").onclick = () => {
          const level = ensureCustomLevelDraft();
          const requested = parseInt(document.getElementById("makerLevelWidthInput").value, 10);
          level.width = clamp(Number.isFinite(requested) ? requested : level.width, 800, 30000);
          level.goal.x = clamp(level.goal.x, 0, level.width - level.goal.w);
          for (const p of level.platforms) p.x = clamp(p.x, 0, level.width - p.w);
          for (const o of level.obstacles) {
            if (o.type === "well") o.x = clamp(o.x, 0, level.width);
            else if (o.type === "lavaWall") o.x = clamp(o.x, 0, level.width - o.w);
            else o.x = clamp(o.x, 0, level.width - (o.w || 0));
          }
          for (const p of level.powerups) {
            p.x = clamp(p.x, 0, level.width - (p.w || 0));
          }
          clampMakerCamera();
          updateMakerUi();
        };

        document.getElementById("makerTestBtn").onclick = () => {
          if (makerTesting) return;
          const level = ensureCustomLevelDraft();
          startCustomLevelPlay(level, true);
        };

        document.getElementById("makerStopTestBtn").onclick = () => {
          if (!makerTesting) return;
          makerTesting = false;
          customLevelActive = false;
          running = false;
          setTopControlsVisible(false);
          updateHudModeUi();
          updateMakerUi();
        };

        document.getElementById("makerNewBtn").onclick = () => {
          customLevelDraft = createDefaultCustomLevel();
          makerSelected = null;
          makerCameraX = 0;
          updateMakerUi();
        };

        document.getElementById("makerExitBtn").onclick = () => {
          returnToStartMenu();
          document.getElementById("startMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "flex";
        };

        document.getElementById("makerExportBtn").onclick = async () => {
          try {
            const level = ensureCustomLevelDraft();
            openLevelNameModal(level.name || "Untitled Level", async () => {
              try {
                const name = (levelNameInput.value || "").trim().slice(0, 32) || "Untitled Level";
                level.name = name;
                const code = encodeCustomLevel(level);
                const output = document.getElementById("makerCodeOutput");
                output.value = code;
                output.focus();
                output.select();
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  await navigator.clipboard.writeText(code);
                  flashCodeMessage("level code copied");
                } else {
                  flashCodeMessage("level code generated");
                }
                updateMakerUi();
                updateBestLevelUi();
              } catch (_err) {
                flashCodeMessage("failed to generate code");
              }
            });
          } catch (_err) {
            flashCodeMessage("failed to generate code");
          }
        };

        document.getElementById("makerImportBtn").onclick = () => {
          const raw = prompt("Paste shared level code");
          if (!raw) return;
          try {
            customLevelDraft = decodeCustomLevel(raw);
            makerSelected = null;
            makerCameraX = 0;
            updateMakerUi();
            flashCodeMessage("level loaded");
          } catch (_err) {
            flashCodeMessage("invalid level code");
          }
        };

        document.getElementById("startBtn").onclick = () => {
          dismissAdminPanel();
          ensureAudioContext();
          document.getElementById("startMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "flex";
        };
        const code1 = "test";
        const adminPanelCodeHash =
          "e2f76fbb2a016c7108e8183244a7b7f07afe7cd96fc67303b6477c3849633892";
        const secretThemeCode = "zelda";
        const secretThemeUnlockKey = "void_secret_theme_zelda_unlocked";
        const tjThemeCode = "tj_theme";
        const tjThemeUnlockKey = "void_secret_theme_tjtheme_unlocked";
        const aprilFoolsThemeCode = "april_fools2026";
        const aprilFoolsThemeUnlockKey = "void_secret_theme_aprilfools_unlocked";
        const solThemeCode = "sol";
        const solThemeUnlockKey = "void_secret_theme_sol_unlocked";
        const classicRevampedThemeCode = "classic_new";
        const classicRevampedThemeUnlockKey = "void_secret_theme_classicrevamped_unlocked";
        const picnicThemeCode = "picnic";
        const picnicThemeUnlockKey = "void_secret_themes_picnic_unlocked";
        let secretThemeUnlocked = localStorage.getItem(secretThemeUnlockKey) === "1";
        let tjThemeUnlocked = localStorage.getItem(tjThemeUnlockKey) === "1";
        let aprilFoolsThemeUnlocked = localStorage.getItem(aprilFoolsThemeUnlockKey) === "1";
        let solThemeUnlocked = localStorage.getItem(solThemeUnlockKey) === "1";
        let classicRevampedThemeUnlocked = localStorage.getItem(classicRevampedThemeUnlockKey) === "1";
        let picnicThemesUnlocked = localStorage.getItem(picnicThemeUnlockKey) === "1";
        const codeEntryModal = document.getElementById("codeEntryModal");
        const codeEntryInput = document.getElementById("codeEntryInput");
        const codeEntrySubmitBtn = document.getElementById("codeEntrySubmitBtn");
        const codeEntryCancelBtn = document.getElementById("codeEntryCancelBtn");
        const adminPanel = document.getElementById("adminPanel");
        const adminPanelMessage = document.getElementById("adminPanelMessage");
        let adminPanelUnlocked = false;
        const levelNameModal = document.getElementById("levelNameModal");
        const levelNameInput = document.getElementById("levelNameInput");
        const levelNameSubmitBtn = document.getElementById("levelNameSubmitBtn");
        const levelNameCancelBtn = document.getElementById("levelNameCancelBtn");
        const sharedLevelModal = document.getElementById("sharedLevelModal");
        const sharedLevelInput = document.getElementById("sharedLevelInput");
        const sharedLevelPlayBtn = document.getElementById("sharedLevelPlayBtn");
        const sharedLevelCancelBtn = document.getElementById("sharedLevelCancelBtn");
        const aprilFoolsWarningModal = document.getElementById("aprilFoolsWarningModal");
        const aprilFoolsConfirmBtn = document.getElementById("aprilFoolsConfirmBtn");
        const aprilFoolsBackBtn = document.getElementById("aprilFoolsBackBtn");

        function updateSecretThemeButtonUi() {
          const buttonSpecs = [
            {
              container: document.getElementById("themeButtons"),
              theme: "zelda",
              label: "Zelda",
              unlocked: secretThemeUnlocked,
            },
            {
              container: document.getElementById("speedRunThemeButtons"),
              theme: "zelda",
              label: "Zelda",
              unlocked: secretThemeUnlocked,
            },
            {
              container: document.getElementById("themeButtons"),
              theme: "tjtheme",
              label: "TJ's Theme",
              unlocked: tjThemeUnlocked,
            },
            {
              container: document.getElementById("speedRunThemeButtons"),
              theme: "tjtheme",
              label: "TJ's Theme",
              unlocked: tjThemeUnlocked,
            },
            {
              container: document.getElementById("themeButtons"),
              theme: "classicrevamped",
              label: "Classic Revamped",
              unlocked: classicRevampedThemeUnlocked,
            },
            {
              container: document.getElementById("speedRunThemeButtons"),
              theme: "classicrevamped",
              label: "Classic Revamped",
              unlocked: classicRevampedThemeUnlocked,
            },
            {
              container: document.getElementById("themeButtons"),
              theme: "aprilfools",
              label: "April Fools",
              unlocked: aprilFoolsThemeUnlocked,
            },
            {
              container: document.getElementById("speedRunThemeButtons"),
              theme: "aprilfools",
              label: "April Fools",
              unlocked: aprilFoolsThemeUnlocked,
            },
            {
              container: document.getElementById("themeButtons"),
              theme: "catmodel",
              label: "Sol",
              unlocked: solThemeUnlocked,
            },
            {
              container: document.getElementById("speedRunThemeButtons"),
              theme: "catmodel",
              label: "Sol",
              unlocked: solThemeUnlocked,
            },
            {
              container: document.getElementById("themeButtons"),
              theme: "strawberry",
              label: "Strawberry",
              unlocked: picnicThemesUnlocked,
            },
            {
              container: document.getElementById("speedRunThemeButtons"),
              theme: "strawberry",
              label: "Strawberry",
              unlocked: picnicThemesUnlocked,
            },
            {
              container: document.getElementById("themeButtons"),
              theme: "blueberry",
              label: "Blueberry",
              unlocked: picnicThemesUnlocked,
            },
            {
              container: document.getElementById("speedRunThemeButtons"),
              theme: "blueberry",
              label: "Blueberry",
              unlocked: picnicThemesUnlocked,
            },
          ];

          for (const spec of buttonSpecs) {
            if (!spec.container) continue;
            let themeBtn = spec.container.querySelector(`[data-theme="${spec.theme}"]`);
            if (!themeBtn) {
              themeBtn = document.createElement("button");
              themeBtn.type = "button";
              themeBtn.className = "theme-btn";
              themeBtn.dataset.theme = spec.theme;
              themeBtn.textContent = spec.label;
              spec.container.appendChild(themeBtn);
            }
            themeBtn.onclick = () => {
              if (spec.theme === "aprilfools") {
                trySetTheme(spec.theme);
              } else {
                setTheme(spec.theme);
              }
            };
            themeBtn.style.display = spec.unlocked ? "" : "none";
          }

          const makerThemeSelect = document.getElementById("makerThemeSelect");
          if (makerThemeSelect) {
            const classicRevampedOption = makerThemeSelect.querySelector('option[value="classicrevamped"]');
            if (classicRevampedOption) {
              classicRevampedOption.style.display = classicRevampedThemeUnlocked ? "" : "none";
              if (!classicRevampedThemeUnlocked && makerThemeSelect.value === "classicrevamped") {
                makerThemeSelect.value = "classic";
              }
            }
          }
        }

        function closeCodeEntryModal() {
          codeEntryModal.style.display = "none";
          codeEntryInput.value = "";
        }

        async function matchesAdminPanelCode(value) {
          if (!window.crypto || !window.crypto.subtle) return null;
          try {
            const digest = await window.crypto.subtle.digest(
              "SHA-256",
              new TextEncoder().encode(value),
            );
            const digestHex = Array.from(new Uint8Array(digest), (byte) =>
              byte.toString(16).padStart(2, "0"),
            ).join("");
            return digestHex === adminPanelCodeHash;
          } catch (error) {
            console.error("Could not verify the admin panel code.", error);
            return null;
          }
        }

        function updateAdminPanelAccessUi() {
          const display = adminPanelUnlocked ? "block" : "none";
          document.getElementById("adminPanelMenuBtn").style.display = display;
          document.getElementById("adminPanelPauseBtn").style.display = display;
          document.getElementById("topAdminBtn").style.display = display;
        }

        function setAdminPanelOpen(isOpen) {
          adminPanel.classList.toggle("is-open", isOpen);
          adminPanel.setAttribute("aria-hidden", String(!isOpen));
        }

        function isAdminPanelOpen() {
          return adminPanel.classList.contains("is-open");
        }

        function updateAdminPanelUi() {
          document.getElementById("adminFlyBtn").textContent =
            `Flight: ${adminFlyEnabled ? "ON" : "OFF"}`;
          document.getElementById("adminInvincibleBtn").textContent =
            `Invincibility: ${infiniteInvincibility ? "ON" : "OFF"}`;
          document.getElementById("adminDeleteModeBtn").textContent =
            `Delete Mode: ${adminDeleteMode ? "ON" : "OFF"}`;
          document.getElementById("adminSpawnBtn").disabled = !running;
          document.getElementById("adminWarpBtn").disabled = !running;
          document.getElementById("adminRestartLevelBtn").disabled = !running;
          document.getElementById("adminFlyBtn").disabled = !running;
          document.getElementById("adminInvincibleBtn").disabled = !running;
          document.getElementById("adminDeleteModeBtn").disabled = !running;
          document.getElementById("adminClearPowerupsBtn").disabled = !running;
          document.getElementById("adminClearCrashBtn").disabled =
            !running || currentTheme !== "winter" || winterCrashWorldX === null;
          adminPanelMessage.textContent = running
            ? "Live test tools enabled. Changes affect this run only."
            : "Start a game mode to use gameplay tools.";
        }

        function openAdminPanel(fromPauseMenu = false) {
          if (!adminPanelUnlocked) return;
          adminPanelReturnToPause = fromPauseMenu && isPaused;
          if (adminPanelReturnToPause) {
            document.getElementById("pauseMenu").style.display = "none";
          }
          setAdminPanelOpen(true);
          updateAdminPanelUi();
        }

        function closeAdminPanel() {
          const returnToPause = adminPanelReturnToPause;
          dismissAdminPanel();
          if (returnToPause) {
            document.getElementById("pauseMenu").style.display = "flex";
            showPauseMenuPage("mainPausePage");
            isPaused = true;
          }
        }

        function dismissAdminPanel() {
          setAdminPanelOpen(false);
          adminPanelReturnToPause = false;
        }

        function spawnAdminObject(type) {
          if (!running) return;
          const x = player.x + 150;
          const y = Math.max(30, Math.min(350, player.y + 20));
          const platformY = Math.max(50, Math.min(370, player.y + player.h + 24));
          let label = "object";

          if (
            ["platform", "movingPlatform", "phasePlatform", "sinkingPlatform", "speedBoost", "speedSlow", "spike", "ghostSpike", "ghostBlock"].includes(type)
          ) {
            const isSpike = type === "spike";
            const isGhost = type === "ghostSpike" || type === "ghostBlock";
            const isSpeedZone = type === "speedBoost" || type === "speedSlow";
            const platform = {
              x,
              y: platformY,
              w: 120,
              h: 18,
              isPhase: type === "phasePlatform",
              isSinking: type === "sinkingPlatform",
              isTouched: false,
              hasSpike: isSpike,
              spikeX: 20,
              spikeW: 80,
              spikeH: 18,
              spikeShape: "wide",
              moveRange: type === "movingPlatform" ? 70 : 0,
              startX: x,
              moveDir: 1,
              moveSpeed: 1.5,
              hasSeeker: false,
              seekerX: 0,
              seekerDir: 1,
              seekerW: SPIKE_W,
              seekerH: SPIKE_H,
              seekerShape: "triangle",
              hasSpeedZone: isSpeedZone,
              speedZoneType:
                type === "speedBoost"
                  ? "boost"
                  : type === "speedSlow"
                    ? "slow"
                    : null,
              speedZoneX: isSpeedZone ? 20 : 0,
              speedZoneW: isSpeedZone ? 80 : 0,
              speedZoneDuration: isSpeedZone ? 600 : 0,
              speedZoneMul:
                type === "speedBoost" ? 1.6 : type === "speedSlow" ? 0.58 : 1,
              hasFakeHazard: isGhost,
              fakeType: type === "ghostBlock" ? "ghostBlock" : "ghostSpike",
              fakeX: 36,
              fakeW: type === "ghostBlock" ? 36 : 28,
              fakeH: type === "ghostBlock" ? 22 : 18,
              adminSpawned: true,
            };
            platforms.push(platform);
            label = isSpike
              ? "spikes"
              : isGhost
                ? "ghost obstacle"
                : type === "speedBoost"
                  ? "speed boost platform"
                  : type === "speedSlow"
                    ? "slow zone platform"
                : type === "platform"
                  ? "platform"
                  : `${type.replace("Platform", "").toLowerCase()} platform`;
          } else if (type === "block") {
            hazards.push({
              type: "block",
              x,
              y,
              w: 40,
              h: 50,
              adminSpawned: true,
            });
            label = "block";
          } else if (type === "seeker") {
            hazards.push({
              type: "seeker",
              x,
              y,
              w: 20,
              h: 14,
              minX: x - 50,
              maxX: x + 50,
              speed: 2.2,
              dir: 1,
              shape: "split",
              adminSpawned: true,
            });
            label = "seeker";
          } else if (type === "lavaWall") {
            hazards.push({
              type: "lava",
              x,
              y: 400,
              w: 30,
              h: 0,
              maxH: 120,
              speed: 2,
              rising: true,
              hold: 0,
              holdMax: 50,
              warned: false,
              adminSpawned: true,
            });
            label = "lava wall";
          } else if (type === "lavaStatic") {
            hazards.push({
              type: "lavaStatic",
              x,
              y,
              w: 70,
              h: 24,
              adminSpawned: true,
            });
            label = "static lava";
          } else if (type === "gravityWell") {
            wells.push({
              x,
              y,
              r: 110,
              core: 10,
              isTestWell: true,
              adminSpawned: true,
            });
            label = "gravity well (guaranteed teleport)";
          } else if (type === "winterCrash") {
            if (currentTheme !== "winter") {
              adminPanelMessage.textContent =
                "Switch to Snowy Town before spawning a car crash.";
              return;
            }
            if (winterCrashWorldX !== null) {
              adminPanelMessage.textContent = "A car crash is already active.";
              return;
            }
            triggerWinterCarCrash();
            label = "Snowy Town car crash";
          } else if (type === "goal") {
            goal = { x, y, w: 40, h: 40 };
            label = "goal";
          } else if (["shield", "slowTime", "extraLife"].includes(type)) {
            droppedPowerupItems.push({
              type,
              x,
              y,
              w: 20,
              h: 20,
              vy: 0,
              landedOn: null,
              platformOffsetX: 0,
              collected: false,
              isDropped: true,
              adminSpawned: true,
            });
            label = `${type} power-up`;
          } else {
            adminPanelMessage.textContent = "Unknown test object.";
            return;
          }

          useCheat();
          updateAdminPanelUi();
          adminPanelMessage.textContent = `Spawned ${label} near the player.`;
        }

        function deleteAdminObjectAt(ev) {
          const rect = canvas.getBoundingClientRect();
          const screenX = ((ev.clientX - rect.left) / rect.width) * canvas.width;
          const worldX = screenX + player.x - 150;
          const worldY = ((ev.clientY - rect.top) / rect.height) * canvas.height;
          const insideRect = (object, y = object.y) =>
            worldX >= object.x &&
            worldX <= object.x + object.w &&
            worldY >= y &&
            worldY <= y + object.h;

          for (let i = wells.length - 1; i >= 0; i--) {
            const well = wells[i];
            const dx = worldX - well.x;
            const dy = worldY - well.y;
            if (dx * dx + dy * dy <= well.r * well.r) {
              wells.splice(i, 1);
              playerWellsInRange.delete(well);
              playerWellsAtTeleportCore.delete(well);
              useCheat();
              showGravityWellTeleportNotice("Admin removed the gravity well.");
              return;
            }
          }

          for (let i = hazards.length - 1; i >= 0; i--) {
            const hazard = hazards[i];
            const top = hazard.type === "lava" ? 400 - hazard.h : hazard.y;
            if (insideRect(hazard, top)) {
              hazards.splice(i, 1);
              useCheat();
              showGravityWellTeleportNotice("Admin removed the hazard.");
              return;
            }
          }

          for (let i = platforms.length - 1; i >= 0; i--) {
            const platform = platforms[i];
            const platformHit = insideRect(platform);
            const spikeHit =
              platform.hasSpike &&
              worldX >= platform.x + platform.spikeX &&
              worldX <= platform.x + platform.spikeX + platform.spikeW &&
              worldY >= platform.y - platform.spikeH &&
              worldY <= platform.y;
            const seekerHit =
              platform.hasSeeker &&
              worldX >= platform.x + platform.seekerX &&
              worldX <= platform.x + platform.seekerX + platform.seekerW &&
              worldY >= platform.y - platform.seekerH &&
              worldY <= platform.y;
            const ghostHit =
              platform.hasFakeHazard &&
              worldX >= platform.x + platform.fakeX &&
              worldX <= platform.x + platform.fakeX + platform.fakeW &&
              worldY >= platform.y - platform.fakeH &&
              worldY <= platform.y;
            if (platformHit || spikeHit || seekerHit || ghostHit) {
              platforms.splice(i, 1);
              useCheat();
              showGravityWellTeleportNotice("Admin removed the platform or obstacle.");
              return;
            }
          }

          const powerup = getActivePowerupItems().find((item) =>
            item && !item.collected && insideRect(item),
          );
          if (powerup) {
            if (shieldItem === powerup) shieldItem = null;
            const customIndex = customLevelShieldItems.indexOf(powerup);
            if (customIndex >= 0) customLevelShieldItems.splice(customIndex, 1);
            const droppedIndex = droppedPowerupItems.indexOf(powerup);
            if (droppedIndex >= 0) droppedPowerupItems.splice(droppedIndex, 1);
            useCheat();
            showGravityWellTeleportNotice("Admin removed the power-up.");
            return;
          }

          if (goal && insideRect(goal)) {
            goal = { x: -10000, y: -10000, w: 40, h: 40 };
            useCheat();
            showGravityWellTeleportNotice("Admin removed the goal.");
          }
        }

        function restartAdminCurrentLevel() {
          if (!running) return;
          useCheat();
          clearPowerupInventory();
          adminFlyEnabled = false;
          gravityWellTeleportAnimation = null;
          if (customLevelActive) {
            const loaded = applyCustomLevelToWorld(customLevelDraft);
            resetPlayerForRun(loaded.spawn.y, loaded.spawn.x);
          } else if (tutorialMode) {
            generateTutorialLevel();
            resetTutorialPlayer();
          } else {
            generateLevel();
            resetPlayerForRun(330);
          }
          player.vx = 0;
          player.vy = 0;
          player.momentumX = 0;
          setLevelDisplay();
          isPaused = false;
          setAdminPanelOpen(false);
          adminPanelReturnToPause = false;
          document.getElementById("pauseMenu").style.display = "none";
          updateAdminPanelUi();
        }

        let levelNameSubmitAction = null;
        
        function closeLevelNameModal() {
          levelNameModal.style.display = "none";
          levelNameInput.value = "";
          levelNameSubmitAction = null;
        }
        
        function openLevelNameModal(initialValue, onSubmit) {
          levelNameSubmitAction = typeof onSubmit === "function" ? onSubmit : null;
          levelNameInput.value = typeof initialValue === "string" ? initialValue : "";
          levelNameModal.style.display = "flex";
          levelNameInput.focus();
          levelNameInput.select();
        }

        function openAprilFoolsWarningModal() {
          aprilFoolsWarningModal.style.display = "flex";
        }

        function closeAprilFoolsWarningModal() {
          aprilFoolsWarningModal.style.display = "none";
        }

        async function submitCodeEntry() {
          const entered = codeEntryInput.value;
          if (!entered) {
            closeCodeEntryModal();
            return;
          }
          const normalized = entered.trim().toLowerCase();
          if (normalized === code1) {
            flashCodeMessage("test done");
          } else if (normalized === secretThemeCode) {
            if (!secretThemeUnlocked) {
              secretThemeUnlocked = true;
              localStorage.setItem(secretThemeUnlockKey, "1");
              updateSecretThemeButtonUi();
            }
            flashCodeMessage("zelda theme unlocked");
          } else if (normalized === tjThemeCode) {
            if (!tjThemeUnlocked) {
              tjThemeUnlocked = true;
              localStorage.setItem(tjThemeUnlockKey, "1");
              updateSecretThemeButtonUi();
            }
            flashCodeMessage("tj's theme unlocked");
          } else if (normalized === aprilFoolsThemeCode) {
            if (!aprilFoolsThemeUnlocked) {
              aprilFoolsThemeUnlocked = true;
              localStorage.setItem(aprilFoolsThemeUnlockKey, "1");
              updateSecretThemeButtonUi();
            }
            flashCodeMessage("april fools theme unlocked");
          } else if (normalized === solThemeCode) {
            if (!solThemeUnlocked) {
              solThemeUnlocked = true;
              localStorage.setItem(solThemeUnlockKey, "1");
              updateSecretThemeButtonUi();
            }
            flashCodeMessage("sol theme unlocked");
          } else if (normalized === classicRevampedThemeCode) {
            if (!classicRevampedThemeUnlocked) {
              classicRevampedThemeUnlocked = true;
              localStorage.setItem(classicRevampedThemeUnlockKey, "1");
              updateSecretThemeButtonUi();
            }
            flashCodeMessage("classic revamped unlocked");
          } else if (normalized === picnicThemeCode) {
            if (!picnicThemesUnlocked) {
              picnicThemesUnlocked = true;
              localStorage.setItem(picnicThemeUnlockKey, "1");
              updateSecretThemeButtonUi();
            }
            flashCodeMessage("strawberry and blueberry themes unlocked");
          } else {
            const adminCodeMatches = await matchesAdminPanelCode(normalized);
            if (adminCodeMatches === null) {
              flashCodeMessage("admin code check unavailable in this browser");
              return;
            }
            if (adminCodeMatches) {
              adminPanelUnlocked = true;
              updateAdminPanelAccessUi();
              flashCodeMessage("admin test panel unlocked");
              closeCodeEntryModal();
              return;
            }
            flashCodeMessage("invalid code");
            return;
          }
          closeCodeEntryModal();
        }

        function openCodeEntryModal() {
          codeEntryModal.style.display = "flex";
          codeEntryInput.value = "";
          codeEntryInput.focus();
        }

        function openSharedLevelModal() {
          sharedLevelModal.style.display = "flex";
          sharedLevelInput.value = "";
          sharedLevelInput.focus();
        }

        function closeSharedLevelModal() {
          sharedLevelModal.style.display = "none";
          sharedLevelInput.value = "";
        }

        function submitSharedLevelCode() {
          try {
            const parsed = decodeCustomLevel(sharedLevelInput.value || "");
            closeSharedLevelModal();
            startCustomLevelPlay(parsed, false);
            flashCodeMessage("shared level loaded");
          } catch (err) {
            flashCodeMessage("invalid level code");
          }
        }

        function flashCodeMessage(text) {
          const flashEl = document.getElementById("codeFlashMessage");
          flashEl.textContent = text;
          flashEl.classList.remove("active");
          void flashEl.offsetWidth;
          flashEl.classList.add("active");
        }
        document.getElementById("menuCodesBtn").onclick = () => {
          openCodeEntryModal();
        };
        document.getElementById("adminPanelMenuBtn").onclick = () =>
          openAdminPanel();
        document.getElementById("adminPanelPauseBtn").onclick = () =>
          openAdminPanel(true);
        document.getElementById("topAdminBtn").onclick = () =>
          openAdminPanel();
        document.getElementById("adminPanelCloseBtn").onclick = closeAdminPanel;
        updateAdminPanelAccessUi();
        document.getElementById("playSharedLevelBtn").onclick = () => {
          openSharedLevelModal();
        };
        codeEntrySubmitBtn.onclick = submitCodeEntry;
        codeEntryCancelBtn.onclick = closeCodeEntryModal;
        levelNameSubmitBtn.onclick = () => {
          if (typeof levelNameSubmitAction === "function") {
            levelNameSubmitAction();
          }
          closeLevelNameModal();
        };
        levelNameCancelBtn.onclick = closeLevelNameModal;
        sharedLevelPlayBtn.onclick = submitSharedLevelCode;
        sharedLevelCancelBtn.onclick = closeSharedLevelModal;
        codeEntryInput.addEventListener("keydown", (e) => {
          if (e.code === "Enter") {
            e.preventDefault();
            submitCodeEntry();
          } else if (e.code === "Escape") {
            e.preventDefault();
            closeCodeEntryModal();
          }
        });
        levelNameInput.addEventListener("keydown", (e) => {
          if (e.code === "Enter") {
            e.preventDefault();
            if (typeof levelNameSubmitAction === "function") {
              levelNameSubmitAction();
            }
            closeLevelNameModal();
          } else if (e.code === "Escape") {
            e.preventDefault();
            closeLevelNameModal();
          }
        });
        sharedLevelInput.addEventListener("keydown", (e) => {
          if ((e.code === "Enter" && (e.ctrlKey || e.metaKey)) || (e.code === "NumpadEnter" && (e.ctrlKey || e.metaKey))) {
            e.preventDefault();
            submitSharedLevelCode();
          } else if (e.code === "Escape") {
            e.preventDefault();
            closeSharedLevelModal();
          }
        });
        document.getElementById("openChangelogBtn").onclick = () => {
          document.getElementById("startMenu").style.display = "none";
          document.getElementById("changelogMenu").style.display = "flex";
        };
        document.getElementById("changelogBackBtn").onclick = () => {
          document.getElementById("changelogMenu").style.display = "none";
          document.getElementById("startMenu").style.display = "flex";
        };
        document.getElementById("modeBackBtn").onclick = () => {
          document.getElementById("modeMenu").style.display = "none";
          document.getElementById("startMenu").style.display = "flex";
        };
        document.getElementById("runModeBtn").onclick = () => startSelectedMode(false);
        document.getElementById("tutorialBtn").onclick = () => startSelectedMode(true);
        // Mode menu entry point for Speed Running mode
        document.getElementById("speedRunModeBtn").onclick = () => showSpeedRunMenu();
        document.getElementById("storyModeBtn").onclick = () => {
          const storyMenuApi = window.VRStoryModeMenu;
          if (storyMenuApi && typeof storyMenuApi.open === "function") {
            storyMenuApi.open();
            return;
          }
          document.getElementById("modeMenu").style.display = "none";
          document.getElementById("storyModeMenu").style.display = "flex";
        };
        document.getElementById("levelMakerModeBtn").onclick = () => enterLevelMakerMode();
        document.getElementById("speedRunBackBtn").onclick = () => hideSpeedRunMenu();
        document.getElementById("speedRunStartBtn").onclick = () => startSpeedRunMode();

        // Speed Running Mode: Initialize and start a new speed run attempt
        // Sets all vars to level 1, records start time, fully resets game state, begins main loop
        // Goal: reach level 100 as quickly as possible without dying (any death = game over)
        function startSpeedRunMode() {
          dismissAdminPanel();
          ensureAudioContext();
          stopMenuMusic();
          clearPostTutorialTour();
          clearPowerupInventory();
          speedRunMode = true;
          updateHudModeUi();
          tutorialMode = false;
          speedRunGameOverMode = false;
          // Record exact start time (milliseconds) for accurate timer
          speedRunStartTime = Date.now();
          resetSpeedRunGlitchWall();
          showingPostTutorialSettings = false;
          setTutorialUiVisible(false);
          currentLevel = 1;
          lastCheckpoint = 1;
          deathCount = 0;
          // Reset visual effects and counters from any previous attempt
          shake = 0;
          flashAlpha = 0;
          winParticles = [];
          document.getElementById("deaths").textContent = deathCount;
          setLevelDisplay();
          document.getElementById("startMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "none";
          document.getElementById("speedRunMenu").style.display = "none";
          setTopControlsVisible(false);
          // Show timer UI and reset stopwatch display
          document.getElementById("speedRunTimer").classList.add("active");
          document.getElementById("speedRunTimer").textContent = "00:00.000";
          document.getElementById("speedRunGameOver").style.display = "none";
          document.getElementById("pauseMenu").style.display = "none";
          // Keep pause state off because pausing is disabled in this mode
          isPaused = false;

          // Fully reset generated world state before creating level 1
          platforms = [];
          hazards = [];
          wells = [];
          playerWellsInRange.clear();
          playerWellsAtTeleportCore.clear();
          shieldItem = null;
          customLevelShieldItems = [];
          
          generateLevel();
          resetPlayerForRun(330);

          const m = document.getElementById("bgMusic");
          if (m && themes[currentTheme] && themes[currentTheme].music) {
            m.src = themes[currentTheme].music;
            m.volume = musicMuted ? 0 : musicVol * masterVol;
            m.play().catch(() => {});
          }
          running = true;
          if (!loopStarted) {
            loopStarted = true;
            (function loop() {
              update();
              draw();
              requestAnimationFrame(loop);
            })();
          }
        }

        // Speed Running Mode: Converts milliseconds to MM:SS.mmm format for timer display and game over screen
        // Args: ms - elapsed time in milliseconds since speed run started
        // Returns: formatted string like "01:23.456" (1 minute, 23 seconds, 456 milliseconds)
        function formatSpeedRunTime(ms) {
          const minutes = Math.floor(ms / 60000);
          const seconds = Math.floor((ms % 60000) / 1000);
          const milliseconds = ms % 1000;
          return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
        }

        function updateSpeedRunBestTimeUi() {
          const display = speedRunBestTime > 0 ? formatSpeedRunTime(speedRunBestTime) : "--:--.---";
          const menuLabel = document.getElementById("speedRunBestTimeLabel");
          const gameOverLabel = document.getElementById("speedRunGameOverBestTime");
          if (menuLabel) menuLabel.textContent = display;
          if (gameOverLabel) gameOverLabel.textContent = display;
        }

        // Speed Running Mode: Display game over screen showing level reached and elapsed time
        // Called when player dies (any death = instant game over, no respawn or checkpoint)
        // Shows final level and formatted time, offers restart or return to menu
        function showSpeedRunGameOver() {
          if (!speedRunMode) return;
          speedRunGameOverMode = true;
          // Stop game and lock input
          running = false;
          isPaused = true;
          // Calculate final time for display
          const elapsedTime = Date.now() - speedRunStartTime;
          if (elapsedTime > 0 && (speedRunBestTime === 0 || elapsedTime < speedRunBestTime)) {
            speedRunBestTime = elapsedTime;
            localStorage.setItem("core_speedrun_best_time_v1", String(speedRunBestTime));
          }
          document.getElementById("speedRunGameOverLevel").textContent = currentLevel;
          document.getElementById("speedRunGameOverTime").textContent = formatSpeedRunTime(elapsedTime);
          updateSpeedRunBestTimeUi();
          // Show game over overlay and hide pause button  
          document.getElementById("speedRunGameOver").style.display = "flex";
          setTopControlsVisible(false);
        }

        document.getElementById("speedRunRestartBtn").onclick = () => {
          // Restart launches a brand-new speed run from level 1
          startSpeedRunMode();
        };

        document.getElementById("speedRunMenuBtn").onclick = () => {
          // Return to the Speed Run submenu from game over
          speedRunMode = false;
          speedRunGameOverMode = false;
          document.getElementById("speedRunGameOver").style.display = "none";
          document.getElementById("speedRunTimer").classList.remove("active");
          showSpeedRunMenu();
        };

        document.getElementById("speedRunMainMenuBtn").onclick = () => {
          // Exit speed run flow and return to main menu
          speedRunMode = false;
          speedRunGameOverMode = false;
          document.getElementById("speedRunGameOver").style.display = "none";
          document.getElementById("speedRunTimer").classList.remove("active");
          setTheme("classic");
          returnToStartMenu();
        };
        document.getElementById("exitTutorialBtn").onclick = () => {
          returnToStartMenu();
          document.getElementById("startMenu").style.display = "none";
          document.getElementById("modeMenu").style.display = "flex";
        };

        document.getElementById("pauseBtn").onclick = toggle;
        document.getElementById("topAchBtn").onclick = () => {
          openPauseShortcut("achievementsPage");
          renderAchievements();
        };
        document.getElementById("topMobileBtn").onclick = () => {
          openPauseShortcut("mobileSupportPage");
        };
        document.getElementById("topThemeBtn").onclick = () => {
          openPauseShortcut("themePage");
        };
        document.getElementById("topCheatsBtn").onclick = () => {
          openPauseShortcut("cheatsPage");
        };
        document.getElementById("resumeBtn").onclick = toggle;
        document.getElementById("settingsBtn").onclick = () => {
          document.getElementById("mainPausePage").style.display = "none";
          document.getElementById("settingsPage").style.display = "flex";
          document.getElementById("audioPage").style.display = "none";
          document.getElementById("themePage").style.display = "none";
          document.getElementById("mobileSupportPage").style.display = "none";
          document.getElementById("screenSizePage").style.display = "none";
          document.getElementById("tutorialNotesPage").style.display = "none";
          document.getElementById("achievementsPage").style.display = "none";
          document.getElementById("cheatsPage").style.display = "none";
        };
        document.getElementById("openAudioBtn").onclick = () => {
          document.getElementById("settingsPage").style.display = "none";
          document.getElementById("audioPage").style.display = "flex";
        };
        document.getElementById("openThemeBtn").onclick = () => {
          document.getElementById("settingsPage").style.display = "none";
          document.getElementById("themePage").style.display = "flex";
        };
        document.getElementById("openMobileSupportBtn").onclick = () => {
          document.getElementById("settingsPage").style.display = "none";
          document.getElementById("mobileSupportPage").style.display = "flex";
        };
        document.getElementById("openControlLayoutBtn").onclick = () => {
          // Start button customization mode - keep game paused
          buttonCustomizationActive = true;
          document.getElementById("pauseMenu").style.display = "none";
          document.getElementById("mobileControls").classList.add("customizing");
          document.getElementById("customizeConfirmBar").classList.add("active");
          showCustomizeGrid = false;
          document.getElementById("mobileControls").classList.remove("show-grid");
          const gridBtn = document.getElementById("customizeGridBtn");
          if (gridBtn) {
            gridBtn.classList.remove("active");
            gridBtn.textContent = "Show Grid";
          }
          
          // Position buttons absolutely based on saved positions
          updateButtonPositions();
        };
        document.getElementById("openScreenSizeBtn").onclick = () => {
          document.getElementById("mobileSupportPage").style.display = "none";
          document.getElementById("screenSizePage").style.display = "flex";
        };
        document.getElementById("openTutorialNotesBtn").onclick = () => {
          document.getElementById("settingsPage").style.display = "none";
          document.getElementById("tutorialNotesPage").style.display = "flex";
        };
        document.getElementById("settingsBackBtn").onclick = () => {
          if (showingPostTutorialSettings) {
            returnToStartMenu();
            return;
          }
          document.getElementById("settingsPage").style.display = "none";
          document.getElementById("mainPausePage").style.display = "flex";
        };
        document.getElementById("audioBackBtn").onclick = () => {
          document.getElementById("audioPage").style.display = "none";
          document.getElementById("settingsPage").style.display = "flex";
        };
        document.getElementById("themeBackBtn").onclick = () => {
          document.getElementById("themePage").style.display = "none";
          document.getElementById("settingsPage").style.display = "flex";
        };
        document.getElementById("mobileSupportBackBtn").onclick = () => {
          document.getElementById("mobileSupportPage").style.display = "none";
          document.getElementById("settingsPage").style.display = "flex";
        };
        document.getElementById("screenSizeBackBtn").onclick = () => {
          document.getElementById("screenSizePage").style.display = "none";
          document.getElementById("mobileSupportPage").style.display = "flex";
        };
        document.getElementById("tutorialNotesBackBtn").onclick = () => {
          document.getElementById("tutorialNotesPage").style.display = "none";
          document.getElementById("settingsPage").style.display = "flex";
        };
        const openCheatsPage = () => {
          showPauseMenuPage("cheatsPage");
        };
        document.getElementById("cheatsBtn").onclick = () => {
          openCheatsPage();
        };
        document.getElementById("cheatBackBtn").onclick = () => {
          document.getElementById("cheatsPage").style.display = "none";
          document.getElementById("mainPausePage").style.display = "flex";
        };
        document.getElementById("achievementsBtn").onclick = () => {
          markTutorialAction("achievements");
          showPauseMenuPage("achievementsPage");
          renderAchievements();
        };
        document.getElementById("achievementsBackBtn").onclick = () => {
          document.getElementById("achievementsPage").style.display = "none";
          document.getElementById("mainPausePage").style.display = "flex";
        };

        function hideResetPrompt() {
          document.getElementById("resetConfirm").style.display = "none";
          document.getElementById("mainPausePage").style.display = "flex";
        }

        function hideFullRestartPrompt(shouldResume = true) {
          document.getElementById("fullRestartConfirm").style.display = "none";
          setFullRestartPromptDemo(false);
          if (shouldResume && fullRestartResumeOnCancel) {
            fullRestartResumeOnCancel = false;
            isPaused = false;
            const m = document.getElementById("bgMusic");
            if (m && themes[currentTheme] && themes[currentTheme].music) {
              m.play().catch(() => {});
            }
          }
          if (fullRestartOpenedFromResetPrompt) {
            document.getElementById("resetConfirm").style.display = "flex";
          }
          fullRestartOpenedFromResetPrompt = false;
        }

        function isTutorialRestartDemo() {
          return (
            tutorialMode &&
            tutorialStages[tutorialStageIndex].layout === "restarts"
          );
        }

        function setFullRestartPromptDemo(isDemo) {
          document.getElementById("fullRestartTitle").textContent = isDemo
            ? "Full Restart Preview"
            : "Confirm Full Restart";
          document.getElementById("fullRestartDescription").textContent = isDemo
            ? "A full restart returns to Level 1 and clears your best score."
            : "This will reset to Level 1 and clear your best score.";
          document.getElementById("fullRestartWarning").textContent = isDemo
            ? "Tutorial demo only: this will not reset your progress. Choose No, Go Back or press Escape."
            : "Warning: all your achievements will be gone.";
          const confirmButton = document.getElementById(
            "confirmFullRestartBtn",
          );
          confirmButton.disabled = isDemo;
          confirmButton.textContent = isDemo
            ? "Demo Only (Disabled)"
            : "Yes, Full Restart";
        }

        function showResetPrompt() {
          document.getElementById("mainPausePage").style.display = "none";
          document.getElementById("fullRestartConfirm").style.display = "none";
          document.getElementById("resetConfirm").style.display = "flex";
        }

        function showFullRestartPrompt() {
          const tutorialDemo = isTutorialRestartDemo();
          setFullRestartPromptDemo(tutorialDemo);
          if (tutorialDemo) markTutorialAction("fullRestartPreview");
          fullRestartOpenedFromResetPrompt =
            document.getElementById("resetConfirm").style.display === "flex";
          fullRestartResumeOnCancel = running && !isPaused;
          if (fullRestartResumeOnCancel) {
            isPaused = true;
            const m = document.getElementById("bgMusic");
            if (m) m.pause();
          }
          document.getElementById("resetConfirm").style.display = "none";
          document.getElementById("mainPausePage").style.display = "none";
          document.getElementById("fullRestartConfirm").style.display = "flex";
        }

        function respawnPlayer() {
          resetPlayerForRun(200);
          player.hasShield = false;
          slowTimeTimer = 0;
          updatePowerupStatusUi();
          player.spaghettified = false;
          player.deathScale = 1;
          player.deathRotate = 0;
        }

        function warpToLevel(targetLevel, markCheat = true) {
          const level = Math.max(1, Math.floor(targetLevel));
          if (!Number.isFinite(level)) return;

          tutorialMode = false;
          setTutorialUiVisible(false);
          currentLevel = level;
          lastCheckpoint = level;
          setLevelDisplay();
          generateLevel();
          resetPlayerForRun(330);
          player.hasShield = false;
          slowTimeTimer = 0;
          updatePowerupStatusUi();
          player.spaghettified = false;
          player.deathScale = 1;
          player.deathRotate = 0;
          player.speedZoneTimer = 0;
          player.speedZoneType = null;
          player.speedZoneMul = 1;
          player.standPlatform = null;

          isPaused = false;
          document.getElementById("pauseMenu").style.display = "none";

          const m = document.getElementById("bgMusic");
          if (m && running && themes[currentTheme] && themes[currentTheme].music) {
            m.play().catch(() => {});
          }

          if (markCheat) {
            useCheat();
          }
        }

        function applyDefaults() {
          masterVol = 0.5;
          musicVol = 0.5;
          sfxVol = 0.5;
          musicMuted = false;
          sfxMuted = false;
          isRetro8bit = false;
          simpleBackgroundMode = false;
          infiniteInvincibility = false;
          adminFlyEnabled = false;
          adminDeleteMode = false;
          canvas.style.cursor = "default";
          tutorialMode = false;
          showingPostTutorialSettings = false;
          clearPostTutorialTour();
          setTutorialUiVisible(false);
          currentTheme = "winter";
          document.getElementById("masterSlider").value = 50;
          document.getElementById("musicSlider").value = 50;
          document.getElementById("sfxSlider").value = 50;
          document.getElementById("masterValue").textContent = "50%";
          document.getElementById("musicValue").textContent = "50%";
          document.getElementById("sfxValue").textContent = "50%";
          setTheme("winter");
          document.getElementById("retroToggleBtn").textContent = "8-bit: OFF";
          document.getElementById("simpleBgToggleBtn").textContent = "Simple Background: OFF";
          document.getElementById("invincibleBtn").textContent = "Invincibility: OFF";
          mobileSupportEnabled = false;
          resetMobileButtonLayout();
          screenScale = 100;
          buttonCustomizationActive = false;
          document.getElementById("screenSizeSlider").value = screenScale;
          updateControlLayoutUi();
          updateScreenSizeUi();
          updateMobileSupportUi();
          updateAudioButtonsUi();
          syncMenuMusicVolume();
          const m = document.getElementById("bgMusic");
          if (m) {
            if (themes[currentTheme].music) {
              m.src = themes[currentTheme].music;
              m.volume = musicVol * masterVol;
              m.play().catch(() => {});
            } else {
              m.pause();
            }
          }
        }

        function runRewindAnimation(fromLevel) {
          const overlay = document.getElementById("timeTravelAnimation");
          const clockHand = document.getElementById("clockHand");
          const levelLabel = document.getElementById("timeLevelLabel");
          const progressBar = document.getElementById("rewindProgress");

          const duration = Math.min(3500, 1100 + fromLevel * 90);
          const startTime = performance.now();
          const startAngle = 0;
          const endAngle = -360;
          const startLevel = Math.max(1, fromLevel);
          let currentLevel = startLevel;

          levelLabel.textContent = `Rewinding from Level ${currentLevel}`;
          progressBar.style.width = "0%";
          clockHand.style.transform = `rotate(${startAngle}deg)`;
          overlay.style.display = "flex";

          function animate(now) {
            const t = Math.min(1, (now - startTime) / duration);
            const angle = startAngle + (endAngle - startAngle) * t;
            clockHand.style.transform = `rotate(${angle}deg)`;
            progressBar.style.width = `${(t * 100).toFixed(2)}%`;

            const targetLevel = Math.max(
              1,
              Math.round(startLevel - (startLevel - 1) * t),
            );
            if (targetLevel !== currentLevel) {
              currentLevel = targetLevel;
              levelLabel.textContent =
                currentLevel === 1
                  ? "Rewind complete"
                  : `Rewinding to Level ${currentLevel}`;
            }

            if (t < 1) {
              requestAnimationFrame(animate);
            } else {
              setTimeout(() => {
                overlay.style.display = "none";
              }, 450);
            }
          }

          requestAnimationFrame(animate);
        }

        function checkpointRestart() {
          gravityWellTeleportAnimation = null;
          if (isTutorialRestartDemo()) {
            markTutorialAction("checkpointRestart");
          }
          hideFullRestartPrompt(false);
          if (!tutorialMode) {
            currentLevel = lastCheckpoint;
            generateLevel();
          } else {
            generateTutorialLevel();
          }
          setLevelDisplay();
          respawnPlayer();
          isPaused = false;
          document.getElementById("pauseMenu").style.display = "none";
          hideResetPrompt();
        }

        function fullRestart() {
          if (isTutorialRestartDemo()) return;
          hideFullRestartPrompt(false);
          fullRestartResumeOnCancel = false;
          const fromLevel = currentLevel;
          const wasTutorial = tutorialMode;
          clearPowerupInventory();

          deathCount = 0;
          document.getElementById("deaths").textContent = deathCount;

          localStorage.removeItem("void_achievements");
          storedAchievements = {};
          for (let key in achievements) {
            achievements[key].unlocked = false;
          }
          totalRunModeJumps = 0;
          localStorage.removeItem("void_total_run_jumps");
          mainMenuIdleMs = 0;
          mainMenuIdleDirty = false;
          mainMenuIdleLastPersist = Date.now();
          localStorage.removeItem("void_main_menu_idle_ms");
          renderAchievements();

          if (wasTutorial) {
            // In tutorial, full restart should restart tutorial from its start.
            applyDefaults();
            tutorialMode = true;
            tutorialWellTeleportComplete = false;
            showingPostTutorialSettings = false;
            setTutorialUiVisible(true);
            lastCheckpoint = 1;
            currentLevel = 1;
            setLevelDisplay();
            generateTutorialLevel();
            respawnPlayer();
            isPaused = false;
            document.getElementById("pauseMenu").style.display = "none";
            hideResetPrompt();
            play.rewind();
            runRewindAnimation(fromLevel);
            return;
          }

          tutorialMode = false;
          setTutorialUiVisible(false);
          lastCheckpoint = 1;
          currentLevel = 1;
          resetSantaWorkshopArea();
          bestLevel = 1;
          speedRunBestLevel = 1;
          localStorage.setItem("core_best_v20", 1);
          localStorage.setItem("core_speedrun_best_level_v1", 1);
          localStorage.removeItem("void_secret_theme_zelda_unlocked");
          localStorage.removeItem("void_secret_theme_tjtheme_unlocked");
          localStorage.removeItem("void_secret_theme_sol_unlocked");
          localStorage.removeItem("void_secret_theme_classicrevamped_unlocked");
          localStorage.removeItem(picnicThemeUnlockKey);
          secretThemeUnlocked = false;
          tjThemeUnlocked = false;
          solThemeUnlocked = false;
          classicRevampedThemeUnlocked = false;
          picnicThemesUnlocked = false;
          updateSecretThemeButtonUi();
          setLevelDisplay();
          updateBestLevelUi();
          applyDefaults();
          generateLevel();
          respawnPlayer();
          isPaused = false;
          document.getElementById("pauseMenu").style.display = "none";
          hideResetPrompt();
          play.rewind();
          runRewindAnimation(fromLevel);
        }

        document.getElementById("restartBtn").onclick = showResetPrompt;
        document.getElementById("pauseMainMenuBtn").onclick = returnToStartMenu;
        document.getElementById("cancelResetBtn").onclick = hideResetPrompt;
        document.getElementById("checkpointRestartBtn").onclick = checkpointRestart;
        document.getElementById("fullRestartBtn").onclick = showFullRestartPrompt;
        document.getElementById("confirmFullRestartBtn").onclick = fullRestart;
        document.getElementById("cancelFullRestartBtn").onclick = () =>
          hideFullRestartPrompt(true);

        let lastSliderPreviewAt = 0;
        function playSliderPreview(kind, value) {
          const now = performance.now();
          if (now - lastSliderPreviewAt < 85) return;
          lastSliderPreviewAt = now;
          ensureAudioContext();
          if (!audioCtx) return;
          try {
            const normalized = Math.max(0, Math.min(1, value / 100));
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type =
              kind === "sfx"
                ? "square"
                : kind === "music"
                  ? "sine"
                  : "triangle";
            const baseFreq = kind === "sfx" ? 320 : kind === "music" ? 220 : 270;
            osc.frequency.setValueAtTime(
              baseFreq + normalized * 420,
              audioCtx.currentTime,
            );
            const previewVol = (0.012 + normalized * 0.045) * Math.max(0.2, masterVol);
            gain.gain.setValueAtTime(previewVol, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(
              0.0001,
              audioCtx.currentTime + 0.075,
            );
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.08);
          } catch (_err) {}
        }

        document.getElementById("masterSlider").oninput = (e) => {
          masterVol = e.target.value / 100;
          document.getElementById("masterValue").textContent =
            e.target.value + "%";
          const m = document.getElementById("bgMusic");
          if (m) {
            m.volume = musicMuted ? 0 : musicVol * masterVol;
          }
          syncMenuMusicVolume();
          playSliderPreview("master", Number(e.target.value));
        };
        document.getElementById("musicSlider").oninput = (e) => {
          musicVol = e.target.value / 100;
          document.getElementById("musicValue").textContent =
            e.target.value + "%";
          const m = document.getElementById("bgMusic");
          if (m) {
            m.volume = musicMuted ? 0 : musicVol * masterVol;
          }
          if (musicMuted && musicVol > 0 && masterVol > 0) {
            // auto-unmute if user adjusts the music slider
            musicMuted = false;
            document.getElementById("musicMuteBtn").textContent = "Music: ON";
            updateAudioButtonsUi();
          }
          syncMenuMusicVolume();
          playSliderPreview("music", Number(e.target.value));
        };
        document.getElementById("sfxSlider").oninput = (e) => {
          sfxVol = e.target.value / 100;
          document.getElementById("sfxValue").textContent =
            e.target.value + "%";
          if (sfxMuted && sfxVol > 0 && masterVol > 0) {
            sfxMuted = false;
            document.getElementById("sfxMuteBtn").textContent = "SFX: ON";
            updateAudioButtonsUi();
          }
          playSliderPreview("sfx", Number(e.target.value));
        };
        document.getElementById("musicMuteBtn").onclick = () => {
          musicMuted = !musicMuted;
          const m = document.getElementById("bgMusic");
          if (m) {
            m.volume = musicMuted ? 0 : musicVol * masterVol;
          }
          syncMenuMusicVolume();
          updateAudioButtonsUi();
        };
        document.getElementById("sfxMuteBtn").onclick = () => {
          sfxMuted = !sfxMuted;
          updateAudioButtonsUi();
        };
        document.getElementById("muteAllBtn").onclick = () => {
          const shouldMute = !(musicMuted && sfxMuted);
          musicMuted = shouldMute;
          sfxMuted = shouldMute;
          const m = document.getElementById("bgMusic");
          if (m) {
            m.volume = musicMuted ? 0 : musicVol * masterVol;
          }
          syncMenuMusicVolume();
          updateAudioButtonsUi();
        };
        function updateThemeButtonsUi() {
          const themeButtons = document.querySelectorAll(".theme-btn");
          for (const btn of themeButtons) {
            btn.classList.toggle("active", btn.dataset.theme === currentTheme);
          }
        }

        function setTheme(themeName) {
          currentTheme = themeName;
          updateThemeButtonsUi();
          
          // Adjust stat colors for better visibility on dark theme backgrounds
          const levelStat = document.querySelector('#ui-left > .stat:first-child');
          if (themeName === "zelda") {
            if (levelStat) {
              levelStat.style.color = "#ffd54a";
              levelStat.style.borderColor = "#ffd54a";
            }
          } else {
            if (levelStat) {
              levelStat.style.color = "";
              levelStat.style.borderColor = "";
            }
          }
          
          const m = document.getElementById("bgMusic");
          if (m && themes[currentTheme] && themes[currentTheme].music) {
            m.src = themes[currentTheme].music;
            m.volume = musicMuted ? 0 : musicVol * masterVol;
            if (running || currentTheme === "sunny") {
              m.play().catch(() => {});
            } else {
              m.pause();
            }
          } else if (m) {
            m.pause();
          }
        }

        function trySetTheme(themeName) {
          if (themeName === "aprilfools") {
            openAprilFoolsWarningModal();
            return;
          }
          setTheme(themeName);
        }

        document.querySelectorAll(".theme-btn").forEach((btn) => {
          btn.onclick = () => {
            trySetTheme(btn.dataset.theme);
          };
        });
        aprilFoolsConfirmBtn.onclick = () => {
          closeAprilFoolsWarningModal();
          setTheme("aprilfools");
        };
        aprilFoolsBackBtn.onclick = () => {
          closeAprilFoolsWarningModal();
          setTheme("classic");
        };
        updateSecretThemeButtonUi();
        setTheme(currentTheme);
        document.getElementById("retroToggleBtn").onclick = () => {
          isRetro8bit = !isRetro8bit;
          document.getElementById("retroToggleBtn").textContent =
            "8-bit: " + (isRetro8bit ? "ON" : "OFF");
        };
        document.getElementById("simpleBgToggleBtn").onclick = () => {
          simpleBackgroundMode = !simpleBackgroundMode;
          document.getElementById("simpleBgToggleBtn").textContent =
            "Simple Background: " + (simpleBackgroundMode ? "ON" : "OFF");
        };
        const fullscreenToggleBtn = document.getElementById("fullscreenToggleBtn");

        function getFullscreenElement() {
          return document.fullscreenElement || document.webkitFullscreenElement || null;
        }

        function isGameFullscreen() {
          const shell = document.getElementById("gameShell");
          if (!shell) return false;
          return getFullscreenElement() === shell;
        }

        function updateFullscreenToggleUi() {
          if (!fullscreenToggleBtn) return;
          fullscreenToggleBtn.setAttribute("aria-checked", String(isGameFullscreen()));
        }

        async function toggleGameFullscreen() {
          const shell = document.getElementById("gameShell");
          if (!shell) return;
          try {
            if (isGameFullscreen()) {
              if (document.exitFullscreen) {
                await document.exitFullscreen();
              } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
              }
            } else if (shell.requestFullscreen) {
              await shell.requestFullscreen();
            } else if (shell.webkitRequestFullscreen) {
              shell.webkitRequestFullscreen();
            }
          } catch (_err) {
            // Ignore blocked fullscreen requests and keep UI in sync.
          }
          updateFullscreenToggleUi();
        }

        if (fullscreenToggleBtn) {
          fullscreenToggleBtn.onclick = () => {
            toggleGameFullscreen();
          };
        }
        document.addEventListener("fullscreenchange", () => { updateFullscreenToggleUi(); updateScreenSizeUi(); });
        document.addEventListener("webkitfullscreenchange", () => { updateFullscreenToggleUi(); updateScreenSizeUi(); });
        updateFullscreenToggleUi();
        document.getElementById("invincibleBtn").onclick = () => {
          infiniteInvincibility = !infiniteInvincibility;
          document.getElementById("invincibleBtn").textContent =
            "Invincibility: " + (infiniteInvincibility ? "ON" : "OFF");
          useCheat();
          play.wn();
        };
        document.getElementById("warpBtn").onclick = () => {
          let v = parseInt(document.getElementById("warpInput").value);
          if (v > 0) {
            warpToLevel(v, true);
          }
        };
        document.getElementById("adminFlyBtn").onclick = () => {
          if (!running) return;
          adminFlyEnabled = !adminFlyEnabled;
          player.vx = 0;
          player.vy = 0;
          player.momentumX = 0;
          player.dashTimer = 0;
          player.grounded = false;
          player.standPlatform = null;
          useCheat();
          updateAdminPanelUi();
        };
        document.getElementById("adminInvincibleBtn").onclick = () => {
          if (!running) return;
          infiniteInvincibility = !infiniteInvincibility;
          document.getElementById("invincibleBtn").textContent =
            `Invincibility: ${infiniteInvincibility ? "ON" : "OFF"}`;
          useCheat();
          play.wn();
          updateAdminPanelUi();
        };
        document.getElementById("adminSpawnBtn").onclick = () => {
          spawnAdminObject(
            document.getElementById("adminSpawnType").value,
          );
        };
        document.getElementById("adminDeleteModeBtn").onclick = () => {
          if (!running) return;
          adminDeleteMode = !adminDeleteMode;
          useCheat();
          canvas.style.cursor = adminDeleteMode ? "crosshair" : "default";
          updateAdminPanelUi();
          adminPanelMessage.textContent = adminDeleteMode
            ? "Delete Mode armed. Close the panel, resume, then click a world object."
            : "Delete Mode disabled.";
        };
        document.getElementById("adminWarpBtn").onclick = () => {
          const level = Number(
            document.getElementById("adminWarpInput").value,
          );
          if (!running || !Number.isInteger(level) || level < 1) {
            adminPanelMessage.textContent = "Enter a whole level number greater than zero.";
            return;
          }
          if (customLevelActive) {
            adminPanelMessage.textContent =
              "Level warp is only available in standard game modes.";
            return;
          }
          if (speedRunMode && level > 100) {
            adminPanelMessage.textContent = "Speed Running is capped at Level 100.";
            return;
          }
          warpToLevel(level, true);
          setAdminPanelOpen(false);
          adminPanelReturnToPause = false;
        };
        document.getElementById("adminRestartLevelBtn").onclick =
          restartAdminCurrentLevel;
        document.getElementById("adminClearCrashBtn").onclick = () => {
          if (!running || winterCrashWorldX === null) return;
          clearWinterCarCrash();
          useCheat();
          updateAdminPanelUi();
          adminPanelMessage.textContent = "Active car crash cleared.";
        };
        document.getElementById("adminClearPowerupsBtn").onclick = () => {
          if (!running) return;
          clearPowerupInventory();
          useCheat();
          adminPanelMessage.textContent = "Active and stored power-ups cleared.";
        };
        function submenuBack() {
          const settingsPage = document.getElementById("settingsPage");
          const audioPage = document.getElementById("audioPage");
          const themePage = document.getElementById("themePage");
          const mobileSupportPage = document.getElementById("mobileSupportPage");
          const screenSizePage = document.getElementById("screenSizePage");
          const tutorialNotesPage = document.getElementById("tutorialNotesPage");
          const cheatsPage = document.getElementById("cheatsPage");

          if (
            audioPage.style.display === "flex" ||
            themePage.style.display === "flex" ||
            mobileSupportPage.style.display === "flex" ||
            tutorialNotesPage.style.display === "flex"
          ) {
            audioPage.style.display = "none";
            themePage.style.display = "none";
            mobileSupportPage.style.display = "none";
            tutorialNotesPage.style.display = "none";
            settingsPage.style.display = "flex";
            return true;
          }

          if (screenSizePage.style.display === "flex") {
            screenSizePage.style.display = "none";
            mobileSupportPage.style.display = "flex";
            return true;
          }

          if (cheatsPage.style.display === "flex") {
            cheatsPage.style.display = "none";
            settingsPage.style.display = "flex";
            return true;
          }

          if (settingsPage.style.display === "flex") {
            if (showingPostTutorialSettings) {
              returnToStartMenu();
              return true;
            }
            settingsPage.style.display = "none";
            document.getElementById("mainPausePage").style.display = "flex";
            return true;
          }

          return false;
        }

        function updateMobileSupportUi() {
          const toggleBtn = document.getElementById("mobileSupportToggleBtn");
          const controls = document.getElementById("mobileControls");
          const customizeBtn = document.getElementById("openControlLayoutBtn");
          const resetBtn = document.getElementById("resetControlLayoutBtn");
          const screenBtn = document.getElementById("openScreenSizeBtn");
          toggleBtn.textContent =
            "Mobile Support: " + (mobileSupportEnabled ? "ON" : "OFF");
          if (mobileSupportEnabled) controls.classList.add("active");
          else controls.classList.remove("active");
          customizeBtn.style.display = mobileSupportEnabled ? "block" : "none";
          if (resetBtn) resetBtn.style.display = mobileSupportEnabled ? "block" : "none";
          screenBtn.style.display = mobileSupportEnabled ? "block" : "none";
        }

        function resetMobileButtonLayout() {
          buttonPositions = JSON.parse(JSON.stringify(defaultButtonPositions));
          buttonSizes = JSON.parse(JSON.stringify(defaultButtonSizes));
          mobileBtnSize = 64;
          mobileBtnBottom = 10;
          mobileBtnLeft = 14;
          for (const btn of document.querySelectorAll(".mobile-btn.customizing")) {
            btn.classList.remove("customizing");
          }
          currentCustomizingButton = null;
          customizeStartData = null;
        }

        function snapMobileButtonLayout(gridSize = 8) {
          for (const btnId of Object.keys(buttonPositions)) {
            buttonPositions[btnId].x = Math.round(buttonPositions[btnId].x / gridSize) * gridSize;
            buttonPositions[btnId].y = Math.round(buttonPositions[btnId].y / gridSize) * gridSize;
          }
          for (const btnId of Object.keys(buttonSizes)) {
            buttonSizes[btnId] = Math.max(40, Math.round(buttonSizes[btnId] / gridSize) * gridSize);
          }
        }

        function updateAudioButtonsUi() {
          document.getElementById("musicMuteBtn").textContent =
            "Music: " + (musicMuted ? "OFF" : "ON");
          document.getElementById("sfxMuteBtn").textContent =
            "SFX: " + (sfxMuted ? "OFF" : "ON");
          const muteAllBtn = document.getElementById("muteAllBtn");
          if (muteAllBtn) {
            muteAllBtn.textContent = musicMuted && sfxMuted ? "Unmute All" : "Mute All";
          }
        }

        function updateControlLayoutUi() {
          const controls = document.getElementById("mobileControls");
          controls.style.bottom = mobileBtnBottom + "px";
          controls.style.left = mobileBtnLeft + "px";
          for (const btn of document.querySelectorAll("#mobileControls .mobile-btn")) {
            btn.style.height = mobileBtnSize + "px";
            btn.style.fontSize = Math.round(mobileBtnSize * 0.28) + "px";
            if (btn.classList.contains("wide")) {
              btn.style.width = Math.round(mobileBtnSize * 1.35) + "px";
              btn.style.borderRadius = Math.round(mobileBtnSize * 0.5) + "px";
              btn.style.fontSize = Math.max(11, Math.round(mobileBtnSize * 0.22)) + "px";
            } else {
              btn.style.width = mobileBtnSize + "px";
              btn.style.borderRadius = Math.round(mobileBtnSize * 0.5) + "px";
            }
          }
        }

        function updateScreenSizeUi() {
          document.getElementById("screenSizeValue").textContent =
            screenScale + "%";
          // When fullscreen is active the browser controls #gameShell layout;
          // applying a scale transform would shrink the game inside the
          // fullscreen overlay, so we reset it and let the CSS handle sizing.
          document.getElementById("gameShell").style.transform =
            isGameFullscreen() ? "none" : `scale(${screenScale / 100})`;
        }

        document.getElementById("mobileSupportToggleBtn").onclick = () => {
          mobileSupportEnabled = !mobileSupportEnabled;
          updateMobileSupportUi();
        };

        document.getElementById("snapControlLayoutBtn").onclick = () => {
          snapMobileButtonLayout();
          updateButtonPositions();
        };

        document.getElementById("customizeGridBtn").onclick = () => {
          showCustomizeGrid = !showCustomizeGrid;
          const controls = document.getElementById("mobileControls");
          const gridBtn = document.getElementById("customizeGridBtn");
          controls.classList.toggle("show-grid", showCustomizeGrid);
          gridBtn.classList.toggle("active", showCustomizeGrid);
          gridBtn.textContent = showCustomizeGrid ? "Hide Grid" : "Show Grid";
        };

        document.getElementById("resetControlLayoutBtn").onclick = () => {
          resetMobileButtonLayout();
          updateButtonPositions();
        };

        document.getElementById("confirmCustomizeBtn").onclick = () => {
          snapMobileButtonLayout();
          // Exit customization mode and return to mobile settings
          forceReleaseAllMobileInputs();
          buttonCustomizationActive = false;
          currentCustomizingButton = null;
          document.getElementById("mobileControls").classList.remove("customizing");
          document.getElementById("mobileControls").classList.remove("show-grid");
          document.getElementById("customizeConfirmBar").classList.remove("active");
          showCustomizeGrid = false;
          const gridBtn = document.getElementById("customizeGridBtn");
          if (gridBtn) {
            gridBtn.classList.remove("active");
            gridBtn.textContent = "Show Grid";
          }
          
          // Remove customizing highlight from all buttons
          for (const btn of document.querySelectorAll(".mobile-btn.customizing")) {
            btn.classList.remove("customizing");
          }
          
          // Return to mobile support settings page
          document.getElementById("pauseMenu").style.display = "flex";
          document.getElementById("mainPausePage").style.display = "none";
            document.getElementById("settingsPage").style.display = "none";
          document.getElementById("mobileSupportPage").style.display = "flex";
        };

        function updateButtonPositions() {
          const controlsContainer = document.getElementById("mobileControls");
          const containerHeight = controlsContainer.getBoundingClientRect().height;
          const buttons = document.querySelectorAll("#mobileControls .mobile-btn");
          buttons.forEach(btn => {
            const btnId = btn.id;
            const pos = buttonPositions[btnId];
            const size = buttonSizes[btnId];
            
            btn.style.position = "absolute";
            btn.style.left = pos.x + "px";
            btn.style.bottom = (containerHeight - pos.y - size) + "px";
            btn.style.width = (btn.classList.contains("wide") ? size * 1.35 : size) + "px";
            btn.style.height = size + "px";
            if (btn.id === "btn-jump") {
              btn.style.fontSize = Math.max(11, Math.round(size * 0.22)) + "px";
            } else {
              btn.style.fontSize = Math.round(size * 0.28) + "px";
            }
            btn.style.borderRadius = Math.round(size * 0.5) + "px";
            btn.style.transition = "none";
          });
        }

        // Individual button click handling for customization selection
        document.querySelectorAll("#mobileControls .mobile-btn").forEach(btn => {
          btn.addEventListener("click", (e) => {
            if (!buttonCustomizationActive) {
              // Normal button operation outside customization
              return;
            }
            e.preventDefault();
            e.stopPropagation();
            
            // Remove previous custom styling
            if (currentCustomizingButton && currentCustomizingButton !== btn) {
              currentCustomizingButton.classList.remove("customizing");
            }
            
            // Add custom styling to selected button
            btn.classList.add("customizing");
            currentCustomizingButton = btn;
          });
        });

        // Touch/mouse drag handling for button repositioning
        let isDragging = false;
        let draggedButton = null;
        let dragOffsetX = 0;
        let dragOffsetY = 0;

        document.addEventListener("mousedown", (e) => {
          if (!buttonCustomizationActive) return;
          const btn = e.target.closest("#mobileControls .mobile-btn");
          if (!btn) return;
          draggedButton = btn;
          isDragging = true;
          dragOffsetX = e.clientX - btn.getBoundingClientRect().left;
          dragOffsetY = e.clientY - btn.getBoundingClientRect().top;
          e.preventDefault();
        });

        document.addEventListener("mousemove", (e) => {
          if (!isDragging || !draggedButton || !buttonCustomizationActive) return;
          const container = document.getElementById("mobileControls");
          const containerRect = container.getBoundingClientRect();
          let newX = e.clientX - containerRect.left - dragOffsetX;
          let newY = e.clientY - containerRect.top - dragOffsetY;
          
          // Clamp to container bounds
          newX = Math.max(0, Math.min(newX, containerRect.width - draggedButton.offsetWidth));
          newY = Math.max(0, Math.min(newY, containerRect.height - draggedButton.offsetHeight));
          
          draggedButton.style.left = newX + "px";
          draggedButton.style.bottom = (containerRect.height - newY - draggedButton.offsetHeight) + "px";
          
          // Update saved position
          buttonPositions[draggedButton.id].x = newX;
          buttonPositions[draggedButton.id].y = newY;
        });

        document.addEventListener("mouseup", () => {
          isDragging = false;
          draggedButton = null;
        });

        document.addEventListener("touchstart", (e) => {
          if (!buttonCustomizationActive) return;
          const btn = e.target.closest("#mobileControls .mobile-btn");
          if (!btn) return;
          if (e.touches.length === 1) {
            draggedButton = btn;
            isDragging = true;
            dragOffsetX = e.touches[0].clientX - btn.getBoundingClientRect().left;
            dragOffsetY = e.touches[0].clientY - btn.getBoundingClientRect().top;
          } else if (e.touches.length === 2 && draggedButton) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            touchStartDistance = Math.sqrt(dx * dx + dy * dy);
            customizeStartData = {
              buttonId: draggedButton.id,
              startSize: buttonSizes[draggedButton.id]
            };
          }
        }, { passive: false });

        document.addEventListener("touchmove", (e) => {
          if (!buttonCustomizationActive) return;
          if (e.touches.length === 1 && isDragging && draggedButton) {
            const container = document.getElementById("mobileControls");
            const containerRect = container.getBoundingClientRect();
            let newX = e.touches[0].clientX - containerRect.left - dragOffsetX;
            let newY = e.touches[0].clientY - containerRect.top - dragOffsetY;
            
            newX = Math.max(0, Math.min(newX, containerRect.width - draggedButton.offsetWidth));
            newY = Math.max(0, Math.min(newY, containerRect.height - draggedButton.offsetHeight));
            
            draggedButton.style.left = newX + "px";
            draggedButton.style.bottom = (containerRect.height - newY - draggedButton.offsetHeight) + "px";
            
            buttonPositions[draggedButton.id].x = newX;
            buttonPositions[draggedButton.id].y = newY;
            e.preventDefault();
          } else if (e.touches.length === 2 && draggedButton && customizeStartData) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const currentDistance = Math.sqrt(dx * dx + dy * dy);
            if (touchStartDistance > 0) {
              const scale = currentDistance / touchStartDistance;
              let newSize = Math.round(customizeStartData.startSize * scale);
              newSize = Math.max(40, Math.min(100, newSize));
              buttonSizes[customizeStartData.buttonId] = newSize;
              updateButtonPositions();
              e.preventDefault();
            }
          }
        }, { passive: false });

        document.addEventListener("touchend", () => {
          isDragging = false;
          draggedButton = null;
          touchStartDistance = 0;
          customizeStartData = null;
        });

        document.getElementById("screenSizeSlider").oninput = (e) => {
          screenScale = parseInt(e.target.value, 10);
          updateScreenSizeUi();
        };

        updateControlLayoutUi();
        updateScreenSizeUi();
        updateMobileSupportUi();
        updatePowerupBoxUi();
        updatePowerupStatusUi();
        updateThemeButtonsUi();
        updateAudioButtonsUi();
        const startMenuMusicFromInput = () => {
          if (
            !running &&
            document.getElementById("startMenu").style.display !== "none"
          ) {
            playMenuMusic();
          }
        };
        document.addEventListener("pointerdown", startMenuMusicFromInput, true);
        document.addEventListener("keydown", startMenuMusicFromInput, true);
        playMenuMusic();

        const activePointerToCode = new Map();
        function forceReleaseAllMobileInputs() {
          for (const activeCode of activePointerToCode.values()) {
            keys[activeCode] = 0;
          }
          activePointerToCode.clear();
          for (const btn of document.querySelectorAll("#mobileControls [data-code]")) {
            const code = btn.dataset.code;
            if (code) keys[code] = 0;
          }
        }
        const releasePointerFallback = (ev) => {
          const activeCode = activePointerToCode.get(ev.pointerId);
          if (!activeCode) return;
          keys[activeCode] = 0;
          activePointerToCode.delete(ev.pointerId);
        };
        window.addEventListener("pointerup", releasePointerFallback);
        window.addEventListener("pointercancel", releasePointerFallback);

        for (const btn of document.querySelectorAll("#mobileControls [data-code]")) {
          const code = btn.dataset.code;
          const press = (ev) => {
            ev.preventDefault();
            keys[code] = 1;
            activePointerToCode.set(ev.pointerId, code);
            if (btn.setPointerCapture) {
              try {
                btn.setPointerCapture(ev.pointerId);
              } catch (_err) {
                // Some browsers can throw if capture is not allowed for this event target.
              }
            }
          };
          const release = (ev) => {
            ev.preventDefault();
            keys[code] = 0;
            activePointerToCode.delete(ev.pointerId);
            if (btn.hasPointerCapture && btn.hasPointerCapture(ev.pointerId)) {
              try {
                btn.releasePointerCapture(ev.pointerId);
              } catch (_err) {
                // Ignore release errors for already-released or invalid captures.
              }
            }
          };
          btn.addEventListener("pointerdown", press);
          btn.addEventListener("pointerup", release);
          btn.addEventListener("pointercancel", release);
          btn.addEventListener("pointerleave", release);
          btn.addEventListener("contextmenu", (ev) => ev.preventDefault());
        }

        window.onkeydown = (e) => {
          const activeTag = document.activeElement
            ? document.activeElement.tagName
            : "";
          const typingInField =
            activeTag === "INPUT" ||
            activeTag === "TEXTAREA" ||
            activeTag === "SELECT" ||
            (document.activeElement && document.activeElement.isContentEditable);

          // Let text inputs receive "p" normally (e.g., level naming modal).
          if (e.code === "KeyP" && typingInField) {
            return;
          }

          if (e.code === "KeyP" && makerMode && !makerTesting) {
            e.preventDefault();
            return;
          }

          if (
            e.code === "Backslash" &&
            adminPanelUnlocked &&
            (!typingInField || isAdminPanelOpen())
          ) {
            e.preventDefault();
            if (isAdminPanelOpen()) {
              closeAdminPanel();
            } else {
              openAdminPanel(
                isPaused &&
                  document.getElementById("pauseMenu").style.display ===
                    "flex",
              );
            }
            return;
          }

          const isPauseShortcut = e.code === "KeyP" || e.code === "Escape";
          if (isPauseShortcut) {
            if (codeEntryModal.style.display === "flex") {
              e.preventDefault();
              closeCodeEntryModal();
              return;
            }

            if (isAdminPanelOpen()) {
              e.preventDefault();
              closeAdminPanel();
              return;
            }

            if (levelNameModal.style.display === "flex") {
              e.preventDefault();
              closeLevelNameModal();
              return;
            }

            if (sharedLevelModal.style.display === "flex") {
              e.preventDefault();
              closeSharedLevelModal();
              return;
            }

            if (aprilFoolsWarningModal.style.display === "flex") {
              e.preventDefault();
              closeAprilFoolsWarningModal();
              setTheme("classic");
              return;
            }

            if (versionPickerMenu.style.display === "flex") {
              e.preventDefault();
              closeVersionPicker();
              return;
            }

            if (document.getElementById("fullRestartConfirm").style.display === "flex") {
              e.preventDefault();
              hideFullRestartPrompt();
              return;
            }

            if (document.getElementById("pauseMenu").style.display === "flex") {
              e.preventDefault();
              if (submenuBack()) return;
            }

            if (makerMode && !makerTesting) {
              e.preventDefault();
              returnToStartMenu();
              document.getElementById("startMenu").style.display = "none";
              document.getElementById("modeMenu").style.display = "flex";
              return;
            }

            e.preventDefault();
            toggle();
            return;
          }

          if (typingInField) {
            return;
          }

          if (e.code === "KeyF") {
            if (
              running &&
              !isPaused &&
              !e.repeat &&
              (!makerMode || makerTesting)
            ) {
              e.preventDefault();
              releaseStoredPowerup();
            }
            return;
          }

          if (e.code === "KeyI") {
            if (
              !e.repeat &&
              running &&
              !isPaused &&
              currentTheme === "winter" &&
              (!makerMode || makerTesting)
            ) {
              e.preventDefault();
              triggerWinterCarCrash();
            }
            return;
          }

          if (e.code === "KeyL") {
            e.preventDefault();
            if (!e.repeat) toggleGameFullscreen();
            return;
          }

          if (makerMode && !makerTesting) {
            if (e.code === "Delete" || e.code === "Backspace") {
              if (makerSelected && makerSelected.type !== "goal") {
                deleteMakerObject(makerSelected);
                makerSelected = null;
                e.preventDefault();
              }
              return;
            }
            if (e.code === "KeyA") {
              makerCameraX -= 60;
              clampMakerCamera();
              e.preventDefault();
              return;
            }
            if (e.code === "KeyD") {
              makerCameraX += 60;
              clampMakerCamera();
              e.preventDefault();
              return;
            }
            if (e.code === "Digit1") {
              makerTool = "select";
              updateMakerToolButtons();
              e.preventDefault();
              return;
            }
            if (e.code === "Digit2") {
              makerTool = "platform";
              updateMakerToolButtons();
              e.preventDefault();
              return;
            }
            if (e.code === "Digit3") {
              makerTool = "obstacle";
              updateMakerToolButtons();
              e.preventDefault();
              return;
            }
            if (e.code === "Digit4") {
              makerTool = "goal";
              updateMakerToolButtons();
              e.preventDefault();
              return;
            }
            if (e.code === "Digit5") {
              makerTool = "delete";
              updateMakerToolButtons();
              e.preventDefault();
              return;
            }
            if (e.code === "KeyO") {
              const obstacleOrder = ["spike", "seeker", "lavaWall", "well", "block"];
              const idx = obstacleOrder.indexOf(makerObstacleType);
              makerObstacleType = obstacleOrder[(idx + 1) % obstacleOrder.length];
              updateMakerUi();
              e.preventDefault();
              return;
            }
          }

          if (e.code === "KeyO") {
            if (
              !e.repeat &&
              running &&
              !isPaused &&
              !tutorialMode &&
              !customLevelActive &&
              !gravityWellTeleportAnimation &&
              (!makerMode || makerTesting)
            ) {
              e.preventDefault();
              spawnTestGravityWell();
              useCheat();
            }
            return;
          }

          keys[e.code] = 1;

          if (e.code === "KeyR" && !typingInField) {
            if (
              document.getElementById("fullRestartConfirm").style.display ===
              "flex"
            ) {
              e.preventDefault();
              return;
            }
            if (e.repeat) {
              e.preventDefault();
              return;
            }
            // Hotkey restarts only while actively playing (not while paused/in pause UI)
            if (
              running &&
              !isPaused &&
              document.getElementById("pauseMenu").style.display !== "flex" &&
              !speedRunMode &&
              !speedRunGameOverMode
            ) {
              e.preventDefault();
              if (e.shiftKey) {
                // Quick keybind: Shift+R opens confirmation popup for full restart
                showFullRestartPrompt();
              } else {
                // Quick keybind: R restarts from checkpoint immediately
                checkpointRestart();
              }
              return;
            }
          }

          if (
            [
              "ArrowUp",
              "ArrowDown",
              "ArrowLeft",
              "ArrowRight",
              "ShiftLeft",
              "ShiftRight",
              "KeyW",
              "KeyA",
              "KeyS",
              "KeyD",
              "Space",
            ].includes(e.code)
          )
            e.preventDefault();
        };
        window.onkeyup = (e) => (keys[e.code] = 0);
      };
