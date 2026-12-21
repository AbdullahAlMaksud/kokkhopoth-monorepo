import * as T from "three";
import { createModel, disposeModel, type Maps } from "./models";
import { cameraPath } from "./camera";
import type { Shot, Model } from "./plan";
import type { Theme } from "../render";

async function getMaps(): Promise<Maps> {
  const loader = new T.TextureLoader();
  const [earth, moon] = await Promise.all(
    ["earth", "moon"].map(async (name) => {
      const map = await loader.loadAsync("/studio/" + name + ".jpg");
      map.colorSpace = T.SRGBColorSpace;
      return map;
    }),
  );
  return { earth, moon };
}
const size = 768;

// Sample the depth buffer, keeping the chosen subject's focal plane sharp.
function lens(target: T.WebGLRenderTarget) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new T.ShaderMaterial({
    uniforms: {
      image: { value: target.texture },
      depth: { value: target.depthTexture },
      focus: { value: 0 },
      amount: { value: 1 },
      portrait: { value: true },
    },
    vertexShader:
      "varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `
      varying vec2 v;
      uniform sampler2D image, depth;
      uniform float focus,amount;
      uniform bool portrait;
      void main(){
        float z=texture2D(depth,v).r;
        float d=30./(30.-29.*z);
        float radius=smoothstep(.35,2.6,abs(focus-d))*amount;
        vec4 c=texture2D(image,v);
        if(radius>.03 && z<.9999){
          for(int i=0;i<12;i++){
            float a=float(i)*2.39996;
            vec2 offset=vec2(cos(a),sin(a))*sqrt(float(i)+1.)*.00165;
            c+=texture2D(image,v+radius*offset);
          }
          c/=13.;
        }
        gl_FragColor=c;
        #include <colorspace_fragment>
        // Only feather edges inside the video frame, keeping outer crops sharp.
        float vertical = min(v.y,1.-v.y);
        float edge = portrait ? vertical : min(vertical,v.x);
        gl_FragColor *= smoothstep(.0,.135,edge);
      }`,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  scene.add(quad);
  return {
    scene,
    camera,
    material,
    dispose() {
      quad.geometry.dispose();
      material.dispose();
    },
  };
}

export async function createStage() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
  });
  if (!context) throw Error("WebGL 2");
  const maps = await getMaps();
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setSize(size, size, false);
  renderer.setClearColor(0, 0);
  const target = new T.WebGLRenderTarget(size, size, {
    depthTexture: new T.DepthTexture(size, size),
    samples: 2,
  });
  const blur = lens(target);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 1, 30);
  const sky = new T.HemisphereLight(0xe2f6ff, 0x465e91, 1.25);
  const key = new T.DirectionalLight(0xfff2d0, 2.55);
  key.position.set(-4, 6, 4);
  const rim = new T.DirectionalLight(0x77ceff, 3);
  rim.position.set(4, 2, -4);
  scene.add(sky, key, rim);
  const cache = new Map<Model, ReturnType<typeof createModel>>();
  let lastTheme: Theme | undefined;
  const clear = () => {
    for (const { group } of cache.values()) {
      scene.remove(group);
      disposeModel(group);
    }
    cache.clear();
  };
  function draw(
    shot: Shot,
    theme: Theme,
    time: number,
    p: number,
    portrait: boolean,
  ) {
    if (context!.isContextLost()) throw Error("WebGL context lost");
    if (lastTheme !== theme) {
      clear();
      lastTheme = theme;
    }
    if (!cache.has(shot.model)) {
      const model = createModel(shot.model, theme, maps);
      cache.set(shot.model, model);
      scene.add(model.group);
    }
    for (const [name, model] of cache)
      model.group.visible = name === shot.model;
    const model = cache.get(shot.model)!;
    model.animate(time);
    model.group.updateMatrixWorld();
    const pose = cameraPath(shot, p);
    const a = model.main.getWorldPosition(new T.Vector3());
    const b = model.detail.getWorldPosition(new T.Vector3());
    const focus = pose.wide ? new T.Vector3() : a.lerp(b, pose.shift);
    const aim = focus.clone();
    aim.x += pose.truck * 0.68;
    const { distance, azimuth, elevation } = pose;
    camera.position
      .setFromSphericalCoords(distance, Math.PI / 2 - elevation, azimuth)
      .add(aim);
    camera.position.x += pose.truck;
    camera.lookAt(aim);
    camera.zoom = pose.zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const radius =
      shot.model === "lunar" || shot.model === "solar"
        ? 0.9 - 0.56 * pose.shift
        : shot.model === "water"
          ? 0.74 - 0.3 * pose.shift
          : 0.12;
    blur.material.uniforms.focus.value =
      -focus.clone().applyMatrix4(camera.matrixWorldInverse).z - radius;
    blur.material.uniforms.amount.value = pose.wide ? 0 : 1;
    blur.material.uniforms.portrait.value = portrait;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(blur.scene, blur.camera);
    return canvas;
  }
  return {
    draw,
    dispose() {
      clear();
      maps.earth.dispose();
      maps.moon.dispose();
      target.dispose();
      blur.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
export type Stage = Awaited<ReturnType<typeof createStage>>;
