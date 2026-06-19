// Oxford Learning Center — Three.js 3D Background Scene

class OxfordScene {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.mouse = { x: 0, y: 0 };
    this.targetMouse = { x: 0, y: 0 };
    this.clock = new THREE.Clock();
    this.geoObjects = [];
    this.floatingRings = [];

    this.init();
  }

  init() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.camera.position.z = 35;

    this.createStarfield();
    this.createGeometries();
    this.createFloatingRings();
    this.createGlowSpheres();
    this.bindEvents();
    this.animate();
  }

  createStarfield() {
    const count = 6000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const palette = [
      [0.96, 0.78, 0.26], // gold
      [0.42, 0.39, 1.0],  // purple
      [0.54, 0.36, 1.0],  // violet
      [1.0, 1.0, 1.0],    // white
      [0.8, 0.8, 1.0],    // light blue
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3]     = (Math.random() - 0.5) * 300;
      pos[i3 + 1] = (Math.random() - 0.5) * 300;
      pos[i3 + 2] = (Math.random() - 0.5) * 300;

      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i3]     = c[0];
      col[i3 + 1] = c[1];
      col[i3 + 2] = c[2];

      sizes[i] = Math.random() * 0.5 + 0.1;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
    geo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.35,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    });

    this.stars = new THREE.Points(geo, mat);
    this.scene.add(this.stars);
  }

  createGeometries() {
    const configs = [
      {
        geo: new THREE.IcosahedronGeometry(9, 1),
        color: 0x6c63ff,
        opacity: 0.12,
        pos: [18, 6, -15],
        rot: [0.003, 0.005, 0.001],
      },
      {
        geo: new THREE.OctahedronGeometry(6, 0),
        color: 0xf5c842,
        opacity: 0.18,
        pos: [-18, -4, -8],
        rot: [0.005, 0.002, 0.003],
      },
      {
        geo: new THREE.TetrahedronGeometry(5, 0),
        color: 0x8b5cf6,
        opacity: 0.15,
        pos: [5, -12, -20],
        rot: [0.002, 0.007, 0.004],
      },
      {
        geo: new THREE.TorusGeometry(7, 1.2, 16, 80),
        color: 0x6c63ff,
        opacity: 0.08,
        pos: [-8, 10, -25],
        rot: [0.006, 0.003, 0.002],
      },
    ];

    configs.forEach(({ geo, color, opacity, pos, rot }) => {
      const mat = new THREE.MeshBasicMaterial({
        color,
        wireframe: true,
        transparent: true,
        opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      this.scene.add(mesh);
      this.geoObjects.push({ mesh, rot });
    });
  }

  createFloatingRings() {
    for (let i = 0; i < 5; i++) {
      const radius = 3 + Math.random() * 8;
      const geo = new THREE.TorusGeometry(radius, 0.05 + Math.random() * 0.1, 8, 60);
      const mat = new THREE.MeshBasicMaterial({
        color: Math.random() > 0.5 ? 0x6c63ff : 0xf5c842,
        transparent: true,
        opacity: 0.06 + Math.random() * 0.1,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.position.set(
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 20
      );
      ring.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      this.scene.add(ring);
      this.floatingRings.push({
        mesh: ring,
        speed: 0.002 + Math.random() * 0.005,
        axis: Math.random() > 0.5 ? 'x' : 'y',
      });
    }
  }

  createGlowSpheres() {
    const positions = [
      [-20, 15, -30],
      [25, -10, -20],
      [0, 0, -40],
    ];
    const colors = [0x6c63ff, 0xf5c842, 0x8b5cf6];

    positions.forEach((pos, i) => {
      const geo = new THREE.SphereGeometry(3 + i * 1.5, 32, 32);
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i],
        transparent: true,
        opacity: 0.04,
      });
      const sphere = new THREE.Mesh(geo, mat);
      sphere.position.set(...pos);
      this.scene.add(sphere);
    });
  }

  bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      this.targetMouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Touch support
    window.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      this.targetMouse.x = (touch.clientX / window.innerWidth - 0.5) * 2;
      this.targetMouse.y = -(touch.clientY / window.innerHeight - 0.5) * 2;
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const elapsed = this.clock.getElapsedTime();

    // Smooth mouse follow
    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.04;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.04;

    // Starfield rotation
    this.stars.rotation.x = elapsed * 0.008;
    this.stars.rotation.y = elapsed * 0.012;

    // Breathing effect on star opacity
    this.stars.material.opacity = 0.7 + Math.sin(elapsed * 0.5) * 0.15;

    // Geo objects rotation
    this.geoObjects.forEach(({ mesh, rot }) => {
      mesh.rotation.x += rot[0];
      mesh.rotation.y += rot[1];
      mesh.rotation.z += rot[2];
    });

    // Floating rings
    this.floatingRings.forEach(({ mesh, speed, axis }) => {
      mesh.rotation[axis] += speed;
    });

    // Camera parallax
    this.camera.position.x += (this.mouse.x * 4 - this.camera.position.x) * 0.04;
    this.camera.position.y += (this.mouse.y * 4 - this.camera.position.y) * 0.04;
    this.camera.lookAt(this.scene.position);

    this.renderer.render(this.scene, this.camera);
  }
}

// Mini scene for registration page (lighter)
class MiniScene {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas || typeof THREE === 'undefined') return;

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, this.canvas.offsetWidth / this.canvas.offsetHeight, 0.1, 500);
    this.clock = new THREE.Clock();

    this.renderer.setSize(this.canvas.offsetWidth, this.canvas.offsetHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.camera.position.z = 20;

    this._createParticles();
    this._animate();
  }

  _createParticles() {
    const count = 2000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 100;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: 0.2, color: 0x6c63ff, transparent: true, opacity: 0.6 });
    this.points = new THREE.Points(geo, mat);
    this.scene.add(this.points);
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const t = this.clock.getElapsedTime();
    this.points.rotation.y = t * 0.05;
    this.points.rotation.x = t * 0.03;
    this.renderer.render(this.scene, this.camera);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof THREE === 'undefined') {
    console.warn('Three.js yuklanmadi');
    return;
  }
  if (document.getElementById('bg-canvas')) {
    window._oxfordScene = new OxfordScene('bg-canvas');
  }
  if (document.getElementById('mini-canvas')) {
    window._miniScene = new MiniScene('mini-canvas');
  }
});
