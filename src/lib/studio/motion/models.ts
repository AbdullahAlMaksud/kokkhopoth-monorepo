import * as T from "three";
import type { Model } from "./plan";
import type { Theme } from "../render";

export type Maps = { earth: T.Texture; moon: T.Texture };
const up = new T.Vector3(0, 1, 0);
const V = T.Vector3;
const shades = {
  orbit: ["#69dfff", "#ffbb69", "#edf7ff"],
  dawn: ["#117d86", "#ed5d32", "#f4cc87"],
  pulse: ["#7bffbb", "#ffd16f", "#72ceff"],
};

export function createModel(model: Model, theme: Theme, maps: Maps) {
  const group = new T.Group();
  const [blue, gold, white] = shades[theme];
  const diagram = theme === "pulse",
    clay = theme === "dawn";
  function sphere(r: number, color: string, map?: T.Texture) {
    const geometry = new T.SphereGeometry(
      r,
      r > 0.3 ? 64 : 18,
      r > 0.3 ? 40 : 12,
    );
    const ball = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({
        color: map && !clay ? "#ffffff" : color,
        map: clay ? null : (map ?? null),
        roughness: clay ? 0.95 : 0.56,
        metalness: clay ? 0 : 0.12,
        emissive: map && !clay ? "#08162e" : color,
        emissiveIntensity: diagram ? 0.24 : 0.06,
        flatShading: clay,
      }),
    );
    if (diagram && r > 0.26) {
      const grid = new T.Mesh(
        new T.SphereGeometry(r * 1.008, 24, 16),
        new T.MeshBasicMaterial({
          color: blue,
          wireframe: true,
          transparent: true,
          opacity: 0.37,
        }),
      );
      ball.add(grid);
    }
    group.add(ball);
    return ball;
  }
  function link(a: T.Vector3, b: T.Vector3, r: number, color: string) {
    const direction = b.clone().sub(a);
    const mesh = new T.Mesh(
      new T.CylinderGeometry(r, r, direction.length(), 10),
      new T.MeshStandardMaterial({
        color,
        roughness: 0.5,
        emissive: color,
        emissiveIntensity: 0.24,
      }),
    );
    mesh.position.lerpVectors(a, b, 0.5);
    mesh.quaternion.setFromUnitVectors(up, direction.normalize());
    group.add(mesh);
    return mesh;
  }
  function ring(radius: number, color: string, tube = 0.009) {
    const mesh = new T.Mesh(
      new T.TorusGeometry(radius, tube, 6, 128),
      new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.72 }),
    );
    mesh.rotation.x = Math.PI / 2;
    group.add(mesh);
    return mesh;
  }
  const main = new T.Object3D(),
    detail = new T.Object3D();
  group.add(main, detail);
  let animate: (seconds: number) => void;
  if (model === "lunar" || model === "solar") {
    const sun = model === "solar";
    const center = sphere(
      1.04,
      sun ? "#ffab33" : blue,
      sun ? undefined : maps.earth,
    );
    const satellite = sphere(
      sun ? 0.48 : 0.4,
      sun ? blue : white,
      sun ? maps.earth : maps.moon,
    );
    const pivot = new T.Group();
    group.add(pivot);
    pivot.add(satellite);
    satellite.position.set(1.89, 0, 0);
    // Keep a fixed lunar meridian facing Earth throughout the revolution.
    satellite.rotation.y = Math.PI;
    ring(1.89, clay ? "#995335" : blue);
    const marker = sphere(0.055, gold);
    satellite.add(marker);
    marker.position.set(0.4, 0, 0);
    marker.visible = !sun;
    const halo = new T.Mesh(
      new T.SphereGeometry(1.105, 64, 40),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: {
          color: { value: new T.Color(sun ? "#ff8e16" : "#43bfff") },
        },
        vertexShader:
          "varying vec3 n; void main(){ n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader:
          "uniform vec3 color; varying vec3 n; void main(){ float rim=pow(1.-abs(normalize(n).z),2.5); gl_FragColor=vec4(color,rim); }",
      }),
    );
    center.add(halo);
    if (sun) {
      center.material.emissive.set("#ff7d18");
      center.material.emissiveIntensity = 1.25;
      for (let i = 0; i < 12; i++) {
        const arc = ring(0.23 + Math.sin(i) * 0.06, gold, 0.012);
        arc.position.set(Math.cos(i * 2.4), Math.sin(i * 2.4), 0);
        arc.rotation.set(i * 0.33, i * 0.5, i);
        center.add(arc);
      }
    }
    group.rotation.z = -0.24;
    animate = (t) => {
      center.rotation.y = -2.6 + t * 0.34;
      pivot.rotation.y = -0.65 + t * 0.31;
      if (sun) satellite.rotation.y = t * 1.5;
      detail.position
        .copy(satellite.position)
        .applyQuaternion(pivot.quaternion);
    };
  } else if (model === "water") {
    main.position.y = 0.47;
    sphere(0.9, "#ef4e43").position.copy(main.position);
    for (const side of [-1, 1]) {
      const point = new V(
        side * 1.47 * Math.sin((52.25 * Math.PI) / 180),
        0.47 - 1.47 * Math.cos((52.25 * Math.PI) / 180),
        0,
      );
      link(main.position, point, 0.135, white);
      sphere(0.53, white).position.copy(point);
      detail.position.copy(point);
    }
    animate = (t) => {
      group.rotation.set(0.2 * Math.sin(t), 0.6 * Math.sin(0.7 * t), -0.12);
    };
  } else if (model === "helix") {
    for (const side of [-1, 1]) {
      const points = Array.from(
        { length: 81 },
        (_, i) =>
          new V(
            side * 0.74 * Math.cos(i * 0.14),
            i * 0.05 - 2,
            side * 0.74 * Math.sin(i * 0.14),
          ),
      );
      const spine = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(points),
          128,
          0.085,
          10,
          false,
        ),
        new T.MeshStandardMaterial({ color: side > 0 ? blue : gold }),
      );
      group.add(spine);
      for (let i = 0; i <= 80; i += 5) {
        const point = points[i];
        sphere(0.116, side > 0 ? blue : gold).position.copy(point);
        link(point, new V(0, point.y, 0), 0.055, i % 10 === 0 ? white : blue);
        if (i === 45) detail.position.copy(point).multiplyScalar(0.5);
      }
    }
    animate = (t) => {
      group.rotation.set(0.05, t * 0.5, -0.48);
    };
  } else if (model === "wave") {
    const bars = Array.from({ length: 45 }, (_, i) => {
      const point = sphere(0.064, i % 5 === 2 ? gold : blue);
      const bar = link(new V(), up, 0.018, blue);
      return { point, bar };
    });
    animate = (t) => {
      group.rotation.set(-0.2, 0.35 * Math.cos(0.6 * t), 0.1);
      bars.forEach(({ point, bar }, i) => {
        const x = (i - 22) * 0.089,
          y = 0.85 * Math.sin(x * 3.4 - 2 * t);
        point.position.set(x, y, 0);
        bar.position.set(x, y / 2, 0);
        bar.scale.y = Math.max(0.002, Math.abs(y));
      });
      detail.position.set(
        (((2 * t + Math.PI * 1.5) % (2 * Math.PI)) - Math.PI) / 3.4,
        0.85,
        0,
      );
    };
  } else {
    sphere(0.45, gold);
    const nodes = Array.from({ length: 18 }, (_, i) => {
      const y = 1 - (i + 0.5) / 9,
        r = Math.sqrt(1 - y * y);
      const point = new V(
        r * Math.cos(i * 2.4),
        y,
        r * Math.sin(i * 2.4),
      ).multiplyScalar(1.72);
      sphere(
        i % 4 === 0 ? 0.17 : 0.12,
        i % 4 === 0 ? white : blue,
      ).position.copy(point);
      link(new V(), point, 0.012, blue);
      return point;
    });
    for (const [i, a] of nodes.entries())
      for (const b of nodes.slice(i + 1))
        if (a.distanceTo(b) < 1.55) link(a, b, 0.009, blue);
    const packet = sphere(0.095, gold);
    animate = (t) => {
      group.rotation.set(0.2, t * 0.29, 0.12);
      detail.position.copy(nodes[7]);
      packet.position.copy(detail.position).multiplyScalar((t * 0.65) % 1);
    };
  }
  return { group, main, detail, animate };
}

export function disposeModel(group: T.Group) {
  group.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
}
