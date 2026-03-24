let grasses = [];
let bubbles = [];
const GRASS_COUNT = 80;
const BUBBLE_COUNT = 80;
const grassColors = [
  '#9b5de5',
  '#f15bb5',
  '#fee440',
  '#00bbf9',
  '#00f5d4'
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(2);
  initGrass();
  initBubbles();
  noStroke();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initGrass();
  initBubbles();
}

function initGrass() {
  grasses = [];
  for (let i = 0; i < GRASS_COUNT; i++) {
    const h = random(height * 0.2, height * 0.45);
    const topY = height - h;
    const c = color(random(grassColors));
    c.setAlpha(180);
    grasses.push({
      x: random(width),
      baseY: height,
      height: h,
      topY: constrain(topY, height * 0.34, height),
      thickness: random(40, 50),
      color: c,
      speed: random(0.0025, 0.01),
      waveOffset: random(1000),
      swayA: random(30, 70),
      segments: int(random(5, 9))
    });
  }
}

function initBubbles() {
  bubbles = [];
  for (let i = 0; i < BUBBLE_COUNT; i++) {
    bubbles.push(new Bubble());
  }
}

function draw() {
  background('#e3f2fd');
  blendMode(BLEND);
  drawGrass();
  drawBubbles();
}

function drawGrass() {
  grasses.forEach((g, index) => {
    const t = frameCount * g.speed + g.waveOffset;
    const points = [];

    for (let i = 0; i <= g.segments; i++) {
      const inter = i / g.segments;
      const y = lerp(g.baseY, g.topY, inter);
      const xOffset = map(noise(g.x * 0.005 + inter * 0.5, t * 0.3), 0, 1, -g.swayA, g.swayA);
      const xWobble = g.x + xOffset;
      points.push({x: xWobble, y});
    }

    // 以曲線與 stroke 表示粗細，並使用 fill 來提供半透明色塊
    stroke(g.color);
    strokeWeight(g.thickness);
    noFill();
    beginShape();
    curveVertex(points[0].x, points[0].y);
    for (let p of points) {
      curveVertex(p.x, p.y);
    }
    curveVertex(points[points.length - 1].x, points[points.length - 1].y);
    endShape();

    // 內部高光造型
    noStroke();
    fill(255, 140);
    beginShape();
    curveVertex(points[0].x, points[0].y);
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const adjX = p.x + (i % 2 === 0 ? 4 : -4);
      curveVertex(adjX, p.y);
    }
    curveVertex(points[points.length - 1].x, points[points.length - 1].y);
    endShape();
    strokeWeight(1);
    stroke(255, 180);

  });
}

class Bubble {
  constructor() {
    this.reset();
    this.popTimer = 0;
    this.popped = false;
  }

  reset() {
    this.x = random(width);
    this.y = random(height, height + 300);
    this.r = random(6, 16);
    this.speed = random(0.6, 2.5);
    this.alpha = 0.5;
    this.pop = false;
  }

  update() {
    if (!this.pop) {
      this.y -= this.speed;
      this.alpha = map(this.y, height, height * 0.25, 0.5, 0.05, true);
      if (this.y < height * 0.25) {
        this.pop = true;
        this.popTimer = 6;
      }
    } else {
      this.popTimer--;
      if (this.popTimer <= 0) {
        this.reset();
        this.pop = false;
      }
    }
  }

  show() {
    if (!this.pop) {
      noStroke();
      fill(255, this.alpha * 255);
      ellipse(this.x, this.y, this.r * 2);
      fill(255, 204);
      ellipse(this.x - this.r * 0.3, this.y - this.r * 0.3, this.r * 0.4);
    } else {
      stroke(255, 180);
      strokeWeight(1);
      noFill();
      const spread = map(this.popTimer, 6, 0, 0, 14);
      ellipse(this.x, this.y, this.r * 2 + spread);
      line(this.x - spread, this.y, this.x + spread, this.y);
      line(this.x, this.y - spread, this.x, this.y + spread);
    }
  }
}

function drawBubbles() {
  for (let b of bubbles) {
    b.update();
    b.show();
  }
}
