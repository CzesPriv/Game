const WORLD_WIDTH = 3200;
const WORLD_HEIGHT = 540;
const CASTLE_X = WORLD_WIDTH - 180;
const TILE_SIZE = 64;
const PLATFORM_HEIGHT = 24;
const WALL_WIDTH = TILE_SIZE;
const WALL_EXTRA_HEIGHT = 16;
const WALL_GAP = 12;
const BACKGROUND_TEXTURE_KEY = 'night-sky';
const PLAYER_TEXTURE_KEY = 'cathead';
const PLAYER_CLEAN_TEXTURE_KEY = 'cathead-clean';
const GRASS_TEXTURE_KEY = 'grass';
const PLATFORM_TEXTURE_KEY = 'platform-mulch';
const COIN_TEXTURE_KEY = 'coin';
const CASTLE_SOURCE_KEY = 'castle-source';
const CASTLE_TEXTURE_KEY = 'castle-clean';
const BUNNY_SOURCE_KEY = 'bunny-source';
const BUNNY_TEXTURE_KEY = 'bunny-clean';
const PLAYER_DISPLAY_WIDTH = 56;
const PLAYER_DISPLAY_HEIGHT = 56;
const PLAYER_BODY_WIDTH = 40;
const PLAYER_BODY_HEIGHT = 40;
const PLAYER_BODY_OFFSET_Y = PLAYER_DISPLAY_HEIGHT * 3;
const PLAYER_COLOR_KEY_THRESHOLD = 250;
const BACKGROUND_COLOR_THRESHOLD = 35;
const CASTLE_DISPLAY_WIDTH = 220;
const CASTLE_DISPLAY_HEIGHT = 160;
const BUNNY_DISPLAY_WIDTH = 64;
const BUNNY_DISPLAY_HEIGHT = 64;
const BUNNY_BODY_WIDTH = 48;
const BUNNY_BODY_HEIGHT = 52;
const COIN_SIZE = 28;
const COIN_FLOAT_OFFSET = 26;
const COIN_MIN_VALUE = 10;
const COIN_MAX_VALUE = 50;

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('game');

    this.player = null;
    this.cursors = null;
    this.winText = null;
    this.coins = null;
    this.coinsCollected = 0;
    this.coinsTotal = 0;
    this.coinText = null;
    this.score = 0;
    this.scoreText = null;
    this.castleTextureKey = null;
    this.bunnyTextureKey = null;
  }

  preload() {
    this.load.image(BACKGROUND_TEXTURE_KEY, '/assets/galaxy-background.jpg');
    this.load.image(
      PLAYER_TEXTURE_KEY,
      '/assets/cat-head-transparent-background-psd-file_904887-275.avif'
    );
    this.load.image(GRASS_TEXTURE_KEY, '/assets/grass.jpeg');
    this.load.image(PLATFORM_TEXTURE_KEY, '/assets/platforms-mulch-granite.jpg');
    this.load.image(
      CASTLE_SOURCE_KEY,
      '/assets/medieval-stone-castle-with-red-roof-towers-hill_1308-183717.avif'
    );
    this.load.image(
      BUNNY_SOURCE_KEY,
      '/assets/cute-bunny-rabbit-face-vector-600nw-688048750.webp'
    );
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    const { width, height } = this.cameras.main;
    this.add
      .image(0, 0, BACKGROUND_TEXTURE_KEY)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDisplaySize(width, height)
      .setDepth(-10);

    const playerTextureKey = this.createColorKeyedTexture(
      PLAYER_TEXTURE_KEY,
      PLAYER_CLEAN_TEXTURE_KEY,
      PLAYER_COLOR_KEY_THRESHOLD
    );
    this.castleTextureKey = this.createBackgroundRemovedTexture(
      CASTLE_SOURCE_KEY,
      CASTLE_TEXTURE_KEY,
      BACKGROUND_COLOR_THRESHOLD
    );
    this.bunnyTextureKey = this.createBackgroundRemovedTexture(
      BUNNY_SOURCE_KEY,
      BUNNY_TEXTURE_KEY,
      BACKGROUND_COLOR_THRESHOLD
    );

    const platforms = this.physics.add.staticGroup();
    const groundY = WORLD_HEIGHT - TILE_SIZE / 2;

    for (let x = 0; x < WORLD_WIDTH; x += TILE_SIZE) {
      const tile = platforms
        .create(x, groundY, GRASS_TEXTURE_KEY)
        .setOrigin(0, 0.5);
      tile.setDisplaySize(TILE_SIZE, TILE_SIZE);
      tile.refreshBody();
    }

    let highestPlatformTopY = Infinity;
    const platformLayout = [
      { x: 300, y: 400, tiles: 3 },
      { x: 510, y: 330, tiles: 2 },
      { x: 700, y: 280, tiles: 4 },
      { x: 950, y: 380, tiles: 3 },
      { x: 1175, y: 300, tiles: 2 },
      { x: 1375, y: 240, tiles: 3 },
      { x: 1700, y: 360, tiles: 2 },
      { x: 1950, y: 300, tiles: 3 },
      { x: 2250, y: 260, tiles: 2 },
      { x: 2550, y: 220, tiles: 3 }
    ];

    platformLayout.forEach((platform) => {
      highestPlatformTopY = Math.min(
        highestPlatformTopY,
        platform.y - PLATFORM_HEIGHT / 2
      );

      for (let i = 0; i < platform.tiles; i += 1) {
        const tile = platforms
          .create(platform.x + i * TILE_SIZE, platform.y, PLATFORM_TEXTURE_KEY)
          .setOrigin(0, 0.5);
        tile.setDisplaySize(TILE_SIZE, PLATFORM_HEIGHT);
        tile.refreshBody();
      }
    });

    const tallestPlatformHeight =
      highestPlatformTopY === Infinity
        ? PLATFORM_HEIGHT
        : groundY - highestPlatformTopY;
    const wallHeight = tallestPlatformHeight + WALL_EXTRA_HEIGHT;
    const wallX =
      CASTLE_X - CASTLE_DISPLAY_WIDTH / 2 - WALL_WIDTH / 2 - WALL_GAP;
    const wall = platforms
      .create(wallX, groundY, PLATFORM_TEXTURE_KEY)
      .setOrigin(0.5, 1);
    wall.setDisplaySize(WALL_WIDTH, wallHeight);
    wall.refreshBody();

    this.player = this.physics.add
      .sprite(120, WORLD_HEIGHT - TILE_SIZE - 80, playerTextureKey)
      .setCollideWorldBounds(true)
      .setBounce(0.05);

    this.player.setDisplaySize(PLAYER_DISPLAY_WIDTH, PLAYER_DISPLAY_HEIGHT);
    this.player.body.setSize(PLAYER_BODY_WIDTH, PLAYER_BODY_HEIGHT, true);
    this.player.body.setOffset(
      (PLAYER_DISPLAY_WIDTH - PLAYER_BODY_WIDTH) / 2,
      PLAYER_DISPLAY_HEIGHT - PLAYER_BODY_HEIGHT + PLAYER_BODY_OFFSET_Y
    );

    this.physics.add.collider(this.player, platforms);

    this.cursors = this.input.keyboard.createCursorKeys();

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    this.coinText = this.add
      .text(16, 48, 'Coins: 0/0', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#1b1b1b',
        backgroundColor: 'rgba(255,255,255,0.75)',
        padding: { x: 8, y: 4 }
      })
      .setScrollFactor(0)
      .setDepth(10);

    this.scoreText = this.add
      .text(16, 80, 'Score: 0', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#1b1b1b',
        backgroundColor: 'rgba(255,255,255,0.75)',
        padding: { x: 8, y: 4 }
      })
      .setScrollFactor(0)
      .setDepth(10);

    this.createCoins(platformLayout, groundY);
    this.createEndGoal();

    this.add
      .text(16, 16, 'Arrow keys to move, Up to jump', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#1b1b1b',
        backgroundColor: 'rgba(255,255,255,0.75)',
        padding: { x: 8, y: 4 }
      })
      .setScrollFactor(0);
  }

  update() {
    if (!this.player || !this.cursors) {
      return;
    }

    const { left, right, up } = this.cursors;
    const speed = 240;

    if (left.isDown) {
      this.player.setVelocityX(-speed);
      this.player.setFlipX(true);
    } else if (right.isDown) {
      this.player.setVelocityX(speed);
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(0);
    }

    if (up.isDown && this.player.body.blocked.down) {
      this.player.setVelocityY(-520);
    }
  }

  createColorKeyedTexture(sourceKey, targetKey, threshold) {
    const sourceImage = this.textures.get(sourceKey).getSourceImage();
    const width = sourceImage.width;
    const height = sourceImage.height;

    if (!width || !height) {
      return sourceKey;
    }

    const canvasTexture = this.textures.createCanvas(targetKey, width, height);
    const context = canvasTexture.getContext();
    context.drawImage(sourceImage, 0, 0);

    const imageData = context.getImageData(0, 0, width, height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const red = data[i];
      const green = data[i + 1];
      const blue = data[i + 2];

      if (red >= threshold && green >= threshold && blue >= threshold) {
        data[i + 3] = 0;
      }
    }

    context.putImageData(imageData, 0, 0);
    canvasTexture.refresh();

    return targetKey;
  }

  createCoinTexture() {
    if (this.textures.exists(COIN_TEXTURE_KEY)) {
      return COIN_TEXTURE_KEY;
    }

    const graphics = this.make.graphics({ x: 0, y: 0, add: false });
    const radius = COIN_SIZE / 2;
    const center = COIN_SIZE / 2;

    graphics.fillStyle(0xf6c945, 1);
    graphics.fillCircle(center, center, radius);
    graphics.fillStyle(0xffe08a, 1);
    graphics.fillCircle(center - COIN_SIZE * 0.12, center - COIN_SIZE * 0.12, radius * 0.55);
    graphics.lineStyle(2, 0xd19a17, 1);
    graphics.strokeCircle(center, center, radius - 1);

    graphics.generateTexture(COIN_TEXTURE_KEY, COIN_SIZE, COIN_SIZE);
    graphics.destroy();

    return COIN_TEXTURE_KEY;
  }

  createBackgroundRemovedTexture(sourceKey, targetKey, threshold) {
    const sourceImage = this.textures.get(sourceKey).getSourceImage();
    const width = sourceImage.width;
    const height = sourceImage.height;

    if (!width || !height) {
      return sourceKey;
    }

    const canvasTexture = this.textures.createCanvas(targetKey, width, height);
    const context = canvasTexture.getContext();
    context.drawImage(sourceImage, 0, 0);

    const imageData = context.getImageData(0, 0, width, height);
    const data = imageData.data;
    const sampleSize = 2;

    const getIndex = (x, y) => (y * width + x) * 4;
    const sampleCorner = (startX, startY) => {
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;

      for (let y = startY; y <= startY + sampleSize; y += 1) {
        for (let x = startX; x <= startX + sampleSize; x += 1) {
          const clampedX = Math.min(width - 1, Math.max(0, x));
          const clampedY = Math.min(height - 1, Math.max(0, y));
          const idx = getIndex(clampedX, clampedY);
          r += data[idx];
          g += data[idx + 1];
          b += data[idx + 2];
          count += 1;
        }
      }

      return {
        r: Math.round(r / count),
        g: Math.round(g / count),
        b: Math.round(b / count)
      };
    };

    const corners = [
      sampleCorner(0, 0),
      sampleCorner(width - 1 - sampleSize, 0),
      sampleCorner(0, height - 1 - sampleSize),
      sampleCorner(width - 1 - sampleSize, height - 1 - sampleSize)
    ];

    const isNearBackground = (r, g, b) =>
      corners.some(
        (bg) =>
          Math.abs(r - bg.r) <= threshold &&
          Math.abs(g - bg.g) <= threshold &&
          Math.abs(b - bg.b) <= threshold
      );

    const visited = new Uint8Array(width * height);
    const stack = [];

    const pushIfBackground = (x, y) => {
      const index = y * width + x;
      if (visited[index]) {
        return;
      }
      const idx = getIndex(x, y);
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      if (isNearBackground(r, g, b)) {
        visited[index] = 1;
        stack.push([x, y]);
      }
    };

    for (let x = 0; x < width; x += 1) {
      pushIfBackground(x, 0);
      pushIfBackground(x, height - 1);
    }
    for (let y = 0; y < height; y += 1) {
      pushIfBackground(0, y);
      pushIfBackground(width - 1, y);
    }

    while (stack.length > 0) {
      const [x, y] = stack.pop();
      const idx = getIndex(x, y);
      data[idx + 3] = 0;

      if (x > 0) {
        pushIfBackground(x - 1, y);
      }
      if (x < width - 1) {
        pushIfBackground(x + 1, y);
      }
      if (y > 0) {
        pushIfBackground(x, y - 1);
      }
      if (y < height - 1) {
        pushIfBackground(x, y + 1);
      }
    }

    context.putImageData(imageData, 0, 0);
    canvasTexture.refresh();

    return targetKey;
  }

  createCoins(platformLayout, groundY) {
    const coinTextureKey = this.createCoinTexture();
    const coinPositions = platformLayout
      .filter((_, index) => index % 2 === 0)
      .map((platform) => ({
        x: platform.x + (platform.tiles * TILE_SIZE) / 2,
        y: platform.y - PLATFORM_HEIGHT / 2 - COIN_FLOAT_OFFSET
      }));

    coinPositions.push({
      x: 220,
      y: groundY - TILE_SIZE - COIN_FLOAT_OFFSET
    });

    const minY = Math.min(...coinPositions.map((position) => position.y));
    const maxY = Math.max(...coinPositions.map((position) => position.y));
    const rangeY = Math.max(1, maxY - minY);

    this.coins = this.physics.add.staticGroup();

    coinPositions.forEach((position) => {
      const normalizedHeight = (maxY - position.y) / rangeY;
      const value = Math.round(
        COIN_MIN_VALUE + normalizedHeight * (COIN_MAX_VALUE - COIN_MIN_VALUE)
      );
      const coin = this.coins
        .create(position.x, position.y, coinTextureKey)
        .setOrigin(0.5, 0.5);
      coin.setDisplaySize(COIN_SIZE, COIN_SIZE);
      coin.body.setSize(COIN_SIZE * 0.7, COIN_SIZE * 0.7, true);
      coin.setData('value', value);
      coin.refreshBody();
    });

    this.coinsCollected = 0;
    this.coinsTotal = coinPositions.length;
    this.score = 0;
    this.updateCoinText();
    this.updateScoreText();

    this.physics.add.overlap(this.player, this.coins, this.collectCoin, null, this);
  }

  collectCoin(player, coin) {
    if (!coin.active) {
      return;
    }

    const value = Number(coin.getData('value')) || COIN_MIN_VALUE;
    coin.disableBody(true, true);
    this.coinsCollected += 1;
    this.score += value;
    this.updateCoinText();
    this.updateScoreText();
  }

  updateCoinText() {
    if (!this.coinText) {
      return;
    }

    this.coinText.setText(`Coins: ${this.coinsCollected}/${this.coinsTotal}`);
  }

  updateScoreText() {
    if (!this.scoreText) {
      return;
    }

    this.scoreText.setText(`Score: ${this.score}`);
  }

  createEndGoal() {
    const groundY = WORLD_HEIGHT - TILE_SIZE / 2;

    this.add
      .image(CASTLE_X, groundY, this.castleTextureKey)
      .setOrigin(0.5, 1)
      .setDisplaySize(CASTLE_DISPLAY_WIDTH, CASTLE_DISPLAY_HEIGHT)
      .setDepth(1);

    const bunny = this.physics.add
      .staticImage(
        CASTLE_X + CASTLE_DISPLAY_WIDTH * 0.6,
        groundY - 6,
        this.bunnyTextureKey
      )
      .setOrigin(0.5, 1);
    bunny.setDisplaySize(BUNNY_DISPLAY_WIDTH, BUNNY_DISPLAY_HEIGHT);
    bunny.body.setSize(BUNNY_BODY_WIDTH, BUNNY_BODY_HEIGHT, true);
    bunny.body.setOffset(
      (BUNNY_DISPLAY_WIDTH - BUNNY_BODY_WIDTH) / 2,
      BUNNY_DISPLAY_HEIGHT - BUNNY_BODY_HEIGHT
    );
    bunny.refreshBody();

    this.physics.add.overlap(this.player, bunny, () => {
      if (this.winText) {
        return;
      }
      this.winText = this.add
        .text(480, 80, 'You made it! Bunny princess awaits.', {
          fontFamily: 'monospace',
          fontSize: '20px',
          color: '#111827',
          backgroundColor: 'rgba(255,255,255,0.85)',
          padding: { x: 12, y: 6 }
        })
        .setOrigin(0.5, 0)
        .setScrollFactor(0)
        .setDepth(10);
    });
  }
}
