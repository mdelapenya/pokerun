/**
 * Canvas renderer for a 2D platformer.
 * Renders at an internal resolution of 400x300, displayed at 800x600.
 * Supports camera offsets, parallax backgrounds, sprite animation, health bars, and UI.
 */

const INTERNAL_WIDTH = 400;
const INTERNAL_HEIGHT = 300;
const DISPLAY_WIDTH = 800;
const DISPLAY_HEIGHT = 600;

export { INTERNAL_WIDTH, INTERNAL_HEIGHT, DISPLAY_WIDTH, DISPLAY_HEIGHT };

export default class Renderer {
    /**
     * @param {HTMLCanvasElement} canvas - The display canvas (800x600).
     */
    constructor(canvas) {
        this.displayCanvas = canvas;
        this.displayCanvas.width = DISPLAY_WIDTH;
        this.displayCanvas.height = DISPLAY_HEIGHT;
        this.displayCtx = canvas.getContext('2d');

        // Internal low-res buffer
        this.buffer = document.createElement('canvas');
        this.buffer.width = INTERNAL_WIDTH;
        this.buffer.height = INTERNAL_HEIGHT;
        this.ctx = this.buffer.getContext('2d');

        // Pixel-perfect rendering
        this.displayCtx.imageSmoothingEnabled = false;
        this.ctx.imageSmoothingEnabled = false;

        // Camera offset (set each frame by Camera)
        this.cameraX = 0;
        this.cameraY = 0;

        // Parallax background layers
        // Each layer: { image, speedX, speedY, y }
        this.backgroundLayers = [];
    }

    // ─── Frame lifecycle ───────────────────────────────────────────

    /**
     * Clear the internal buffer.
     * @param {string} [color='#000000'] - Fill color.
     */
    clear(color = '#000000') {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
    }

    /**
     * Flush the internal buffer to the display canvas (2x upscale).
     */
    present() {
        this.displayCtx.imageSmoothingEnabled = false;
        this.displayCtx.drawImage(
            this.buffer,
            0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT,
            0, 0, DISPLAY_WIDTH, DISPLAY_HEIGHT
        );
    }

    // ─── Camera ────────────────────────────────────────────────────

    /**
     * Set the camera offset for this frame.
     * @param {number} x
     * @param {number} y
     */
    setCamera(x, y) {
        this.cameraX = Math.round(x);
        this.cameraY = Math.round(y);
    }

    // ─── Parallax background ──────────────────────────────────────

    /**
     * Register a parallax background layer.
     * @param {HTMLImageElement} image
     * @param {number} speedX - Scroll speed multiplier (0 = static, 1 = matches camera).
     * @param {number} [speedY=0]
     * @param {number} [offsetY=0] - Vertical offset.
     */
    addBackgroundLayer(image, speedX, speedY = 0, offsetY = 0) {
        this.backgroundLayers.push({ image, speedX, speedY, offsetY });
    }

    /**
     * Draw all parallax background layers.
     */
    drawBackgrounds() {
        for (const layer of this.backgroundLayers) {
            const { image, speedX, speedY, offsetY } = layer;
            if (!image || image.complete === false) continue;

            const scrollX = -(this.cameraX * speedX) % image.width;
            const scrollY = -(this.cameraY * speedY) + offsetY;

            // Tile horizontally to fill the screen
            for (let x = scrollX; x < INTERNAL_WIDTH; x += image.width) {
                this.ctx.drawImage(image, Math.round(x), Math.round(scrollY));
            }
            // Handle wrapping from the left
            if (scrollX > 0) {
                for (let x = scrollX - image.width; x < 0; x += image.width) {
                    this.ctx.drawImage(image, Math.round(x), Math.round(scrollY));
                }
            }
        }
    }

    // ─── Tile map ─────────────────────────────────────────────────

    /**
     * Draw a tile map layer.
     * @param {number[][]} mapData - 2D array of tile IDs. 0 = empty.
     * @param {HTMLImageElement} tilesheet - Spritesheet for tiles.
     * @param {number} tileSize - Size of each tile in pixels.
     * @param {number} tilesPerRow - Tiles per row in the tilesheet.
     */
    drawTileMap(mapData, tilesheet, tileSize, tilesPerRow) {
        if (!tilesheet || tilesheet.complete === false) return;

        // Determine visible tile range
        const startCol = Math.max(0, Math.floor(this.cameraX / tileSize));
        const endCol = Math.min(
            mapData[0] ? mapData[0].length : 0,
            Math.ceil((this.cameraX + INTERNAL_WIDTH) / tileSize) + 1
        );
        const startRow = Math.max(0, Math.floor(this.cameraY / tileSize));
        const endRow = Math.min(
            mapData.length,
            Math.ceil((this.cameraY + INTERNAL_HEIGHT) / tileSize) + 1
        );

        for (let row = startRow; row < endRow; row++) {
            if (!mapData[row]) continue;
            for (let col = startCol; col < endCol; col++) {
                const tileId = mapData[row][col];
                if (!tileId || tileId === 0) continue;

                // Tile IDs are 1-based in the tilesheet
                const idx = tileId - 1;
                const sx = (idx % tilesPerRow) * tileSize;
                const sy = Math.floor(idx / tilesPerRow) * tileSize;

                const dx = col * tileSize - this.cameraX;
                const dy = row * tileSize - this.cameraY;

                this.ctx.drawImage(
                    tilesheet,
                    sx, sy, tileSize, tileSize,
                    Math.round(dx), Math.round(dy), tileSize, tileSize
                );
            }
        }
    }

    // ─── Sprites ──────────────────────────────────────────────────

    /**
     * Draw a sprite (or sprite frame) with optional horizontal flip.
     * @param {HTMLImageElement} image
     * @param {number} sx - Source X.
     * @param {number} sy - Source Y.
     * @param {number} sw - Source width.
     * @param {number} sh - Source height.
     * @param {number} dx - Destination X (world coords).
     * @param {number} dy - Destination Y (world coords).
     * @param {number} dw - Destination width.
     * @param {number} dh - Destination height.
     * @param {boolean} [flipX=false] - Mirror horizontally.
     */
    drawSprite(image, sx, sy, sw, sh, dx, dy, dw, dh, flipX = false) {
        if (!image) return;
        // Skip if it's an image that hasn't loaded yet
        if (image.complete === false) return;

        const screenX = Math.round(dx - this.cameraX);
        const screenY = Math.round(dy - this.cameraY);

        // Cull off-screen
        if (
            screenX + dw < 0 || screenX > INTERNAL_WIDTH ||
            screenY + dh < 0 || screenY > INTERNAL_HEIGHT
        ) {
            return;
        }

        if (flipX) {
            this.ctx.save();
            this.ctx.translate(screenX + dw, screenY);
            this.ctx.scale(-1, 1);
            this.ctx.drawImage(image, sx, sy, sw, sh, 0, 0, dw, dh);
            this.ctx.restore();
        } else {
            this.ctx.drawImage(image, sx, sy, sw, sh, screenX, screenY, dw, dh);
        }
    }

    // ─── Primitive drawing (world coords) ─────────────────────────

    /**
     * Draw a filled rectangle in world coordinates.
     */
    drawRect(x, y, w, h, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(
            Math.round(x - this.cameraX),
            Math.round(y - this.cameraY),
            w,
            h
        );
    }

    /**
     * Draw a filled circle in world coordinates.
     */
    drawCircle(x, y, radius, color) {
        const sx = Math.round(x - this.cameraX);
        const sy = Math.round(y - this.cameraY);
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // ─── UI drawing (screen coords, no camera offset) ─────────────

    /**
     * Draw a health bar.
     * @param {number} x - Screen X.
     * @param {number} y - Screen Y.
     * @param {number} width - Total bar width.
     * @param {number} height - Bar height.
     * @param {number} ratio - Fill ratio 0..1.
     * @param {string} [fillColor='#ff0000']
     * @param {string} [bgColor='#333333']
     */
    drawHealthBar(x, y, width, height, ratio, fillColor = '#ff0000', bgColor = '#333333') {
        this.ctx.fillStyle = bgColor;
        this.ctx.fillRect(x, y, width, height);
        this.ctx.fillStyle = fillColor;
        this.ctx.fillRect(x, y, Math.round(width * Math.max(0, Math.min(1, ratio))), height);
        // Border
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x, y, width, height);
    }

    /**
     * Draw text on screen (no camera offset).
     * @param {string} text
     * @param {number} x
     * @param {number} y
     * @param {string} [color='#ffffff']
     * @param {number} [size=8]
     * @param {string} [align='left']
     */
    drawText(text, x, y, color = '#ffffff', size = 8, align = 'left') {
        this.ctx.font = `${size}px monospace`;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = 'top';
        this.ctx.fillText(text, x, y);
    }

    /**
     * Draw a filled rectangle in screen coordinates (for UI).
     */
    drawScreenRect(x, y, w, h, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, w, h);
    }

    /**
     * Set global alpha for fade effects.
     * @param {number} alpha - 0..1.
     */
    setAlpha(alpha) {
        this.ctx.globalAlpha = alpha;
    }

    /**
     * Reset global alpha to 1.
     */
    resetAlpha() {
        this.ctx.globalAlpha = 1;
    }
}
