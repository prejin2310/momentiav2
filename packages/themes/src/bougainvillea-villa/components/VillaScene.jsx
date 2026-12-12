"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AdaptiveDpr,
  PerformanceMonitor,
  PerspectiveCamera,
} from "@react-three/drei";
import {
  Color,
  DoubleSide,
  Object3D,
  Shape,
  SRGBColorSpace,
  TextureLoader,
  MathUtils,
  RepeatWrapping,
} from "three";
import { assets } from "../assets.js";

/** Own every texture so unmount/context failure releases GPU and image resources. */
function useVillaTextures(branch, onFail) {
  const [textures, setTextures] = useState(null);
  const cache = useRef({});
  useEffect(
    () => () => {
      Object.values(cache.current).forEach((texture) => texture.dispose());
      cache.current = {};
    },
    [],
  );
  useEffect(() => {
    let disposed = false;
    const loader = new TextureLoader();
    const names = ["wall", "floor", "door", branch, "handle", "lantern"];
    Promise.all(
      names.map(
        (name) =>
          new Promise((resolve, reject) => {
            if (cache.current[name]) {
              resolve([name, cache.current[name]]);
              return;
            }
            loader.load(
              assets[name],
              (texture) => {
                if (disposed) {
                  texture.dispose();
                  resolve(null);
                  return;
                }
                texture.colorSpace = SRGBColorSpace;
                texture.anisotropy = 2;
                if (name === "floor") {
                  texture.wrapS = texture.wrapT = RepeatWrapping;
                  texture.repeat.set(5, 9);
                }
                cache.current[name] = texture;
                resolve([name, texture]);
              },
              undefined,
              reject,
            );
          }),
      ),
    )
      .then((pairs) => {
        if (!disposed)
          setTextures({ ...cache.current, ...Object.fromEntries(pairs) });
      })
      .catch(() => {
        if (!disposed) onFail();
      });
    return () => {
      disposed = true;
    };
    // Callback identity must not reload assets on every text edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch]);
  // Keep the old floral map visible while a newly selected palette loads.
  // The Canvas/camera and opening progress stay mounted across palette edits.
  return textures
    ? {
        ...textures,
        [branch]:
          textures[branch] ??
          textures["magenta-branch"] ??
          textures["white-branch"] ??
          textures["pink-branch"],
      }
    : null;
}

function Wall({ textures, palette, position = [0, 0, 0] }) {
  const cap = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-1.7, 7);
    shape.lineTo(1.7, 7);
    shape.lineTo(1.7, 3.5);
    shape.absarc(0, 3.5, 1.7, 0, Math.PI, false);
    shape.closePath();
    return shape;
  }, []);
  return (
    <group position={position}>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 9.7, 3.5, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[16, 7, 0.55]} />
          <meshStandardMaterial
            map={textures.wall}
            color={palette.stone}
            roughness={0.94}
          />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.27]} castShadow receiveShadow>
        <extrudeGeometry
          args={[cap, { depth: 0.55, bevelEnabled: false, curveSegments: 20 }]}
        />
        <meshStandardMaterial
          map={textures.wall}
          color={palette.stone}
          roughness={0.94}
        />
      </mesh>
      <mesh position={[0, 3.5, 0.34]}>
        <torusGeometry args={[1.84, 0.14, 6, 40, Math.PI]} />
        <meshStandardMaterial color={palette.stone} roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 1.84, 1.75, 0.34]}>
          <boxGeometry args={[0.28, 3.5, 0.28]} />
          <meshStandardMaterial map={textures.wall} color={palette.stone} />
        </mesh>
      ))}
      <mesh position={[0, 5.7, 0.3]} castShadow>
        <boxGeometry args={[7, 0.22, 1.15]} />
        <meshStandardMaterial map={textures.wall} color={palette.stone} />
      </mesh>
      {Array.from({ length: 15 }, (_, index) => (
        <mesh key={index} position={[-3.2 + index * 0.46, 6.15, 0.76]}>
          <cylinderGeometry args={[0.045, 0.065, 0.7, 6]} />
          <meshStandardMaterial color={palette.stone} />
        </mesh>
      ))}
      <mesh position={[0, 6.55, 0.76]}>
        <boxGeometry args={[7, 0.14, 0.2]} />
        <meshStandardMaterial color={palette.stone} />
      </mesh>
    </group>
  );
}

function Door({ side, intro, textures }) {
  const hinge = useRef();
  const shape = useMemo(() => {
    const s = new Shape();
    s.moveTo(0, 0);
    s.lineTo(1.7, 0);
    s.lineTo(1.7, 5.2);
    s.absarc(1.7, 3.5, 1.7, Math.PI / 2, Math.PI, false);
    s.lineTo(0, 0);
    return s;
  }, []);
  useFrame(() => {
    hinge.current.rotation.y = side * Math.min(1, intro.get() / 0.55) * 1.85;
  });
  return (
    <group ref={hinge} position={[side * 1.7, 0, 0.12]} scale={[-side, 1, 1]}>
      <mesh castShadow receiveShadow>
        <extrudeGeometry
          onUpdate={(geometry) => {
            // Map the wood to the curved leaf rather than a rectangular overlay.
            if (geometry.userData.villaUvs) return;
            const uv = geometry.getAttribute("uv");
            for (let i = 0; i < uv.count; i++)
              uv.setXY(i, uv.getX(i) / 1.7, uv.getY(i) / 5.2);
            uv.needsUpdate = true;
            geometry.userData.villaUvs = true;
          }}
          args={[
            shape,
            {
              depth: 0.14,
              bevelEnabled: true,
              bevelSize: 0.025,
              bevelThickness: 0.02,
              bevelSegments: 1,
              curveSegments: 16,
            },
          ]}
        />
        <meshStandardMaterial map={textures.door} roughness={0.78} />
      </mesh>
      <mesh position={[1.43, 1.95, 0.2]}>
        <planeGeometry args={[0.18, 0.7]} />
        <meshStandardMaterial
          map={textures.handle}
          transparent
          alphaTest={0.1}
          roughness={0.4}
          metalness={0.65}
        />
      </mesh>
    </group>
  );
}

function Flowers({ texture, active, tint = "#ffffff" }) {
  const mesh = useRef();
  const object = useMemo(() => new Object3D(), []);
  const time = useRef(0);
  useFrame((_, delta) => {
    if (active) time.current += Math.min(delta, 0.05);
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1;
      const row = Math.floor(i / 6);
      object.position.set(
        side * (2.2 + (i % 3) * 0.55),
        2.5 + (i % 3) * 1.5,
        -row * 6 + 0.9,
      );
      object.rotation.set(
        0,
        side * 0.12,
        side * 0.18 + Math.sin(time.current * 0.45 + i) * 0.018,
      );
      object.scale.set(3.5, 2.4, 1);
      object.updateMatrix();
      mesh.current.setMatrixAt(i, object.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[null, null, 18]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial
        map={texture}
        color={tint}
        transparent
        alphaTest={0.2}
        side={DoubleSide}
        depthWrite
        roughness={0.95}
      />
    </instancedMesh>
  );
}

function Courtyard({ textures, palette, settings, active }) {
  return (
    <>
      <Wall textures={textures} palette={palette} position={[0, 0, -7]} />
      <Wall textures={textures} palette={palette} position={[0, 0, -15]} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * 5.8, 3.5, -8]}
            rotation={[0, Math.PI / 2, 0]}
            receiveShadow
          >
            <boxGeometry args={[16, 7, 0.3]} />
            <meshStandardMaterial map={textures.wall} color={palette.stone} />
          </mesh>
          {[-4, -10].map((z) => (
            <group key={z} position={[side * 4.3, 0, z]}>
              <mesh position={[0, 0.45, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.35, 0.9, 12]} />
                <meshStandardMaterial color="#BE9474" roughness={1} />
              </mesh>
              <mesh position={[0, 2, 0]}>
                <planeGeometry args={[2.4, 3.6]} />
                <meshStandardMaterial
                  map={textures[palette.branch]}
                  transparent
                  alphaTest={0.2}
                  side={DoubleSide}
                />
              </mesh>
            </group>
          ))}
          <mesh position={[side * 2.45, 3.4, -7.1]}>
            <planeGeometry args={[1.1, 4.5, 1, 1]} />
            <meshStandardMaterial
              color="#FFF8EB"
              roughness={1}
              side={DoubleSide}
              transparent
              opacity={0.78}
            />
          </mesh>
        </group>
      ))}
      {settings.decorations.lights &&
        Array.from({ length: 12 }, (_, i) => (
          <mesh
            key={i}
            position={[
              -4.5 + i * 0.82,
              5.5 - Math.sin((i / 11) * Math.PI) * 0.8,
              -9,
            ]}
          >
            <sphereGeometry args={[0.035, 6, 6]} />
            <meshStandardMaterial
              color="#FFE6AF"
              emissive="#FFD58A"
              emissiveIntensity={2}
            />
          </mesh>
        ))}
    </>
  );
}

function World({ textures, movement, intro, palette, settings, onReady }) {
  const light = useRef();
  const { invalidate, gl, scene } = useThree();
  const warm = useMemo(() => new Color("#F6C38F"), []);
  const day = useMemo(() => new Color("#D7E6DE"), []);
  const [later, setLater] = useState(false);
  useEffect(() => {
    onReady();
    const stop = intro.on("change", (value) => {
      if (value > 0) setLater(true);
      invalidate();
    });
    if (intro.get() > 0) setLater(true);
    const scroll = movement.progress.on("change", invalidate);
    const pointer = movement.pointer.on("change", invalidate);
    return () => {
      stop();
      scroll();
      pointer();
    };
  }, [intro, movement.progress, movement.pointer, invalidate]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const loss = (event) => {
      event.preventDefault();
    };
    gl.domElement.addEventListener("webglcontextlost", loss);
    return () => gl.domElement.removeEventListener("webglcontextlost", loss);
  }, [gl]);
  useFrame(({ camera }, delta) => {
    const opened = intro.get();
    const progress = settings.motion.parallax ? movement.progress.get() : 0;
    const travel = MathUtils.smoothstep(opened, 0.25, 1);
    const targetZ = 10 - travel * 12 - progress * 10;
    const targetX = settings.motion.parallax
      ? movement.pointer.get() * 0.15
      : 0;
    const targetY = settings.motion.parallax ? 2.7 + progress * 0.16 : 2.7;
    camera.position.x = MathUtils.damp(
      camera.position.x,
      targetX,
      3,
      Math.min(delta, 0.05),
    );
    camera.position.y = MathUtils.damp(
      camera.position.y,
      targetY,
      3,
      Math.min(delta, 0.05),
    );
    camera.position.z = MathUtils.damp(
      camera.position.z,
      targetZ,
      4,
      Math.min(delta, 0.05),
    );
    camera.lookAt(0, 2.7, camera.position.z - 9);
    const golden = MathUtils.smoothstep(progress, 0.65, 1);
    light.current.color.setRGB(1, 1 - golden * 0.22, 1 - golden * 0.5);
    scene.background.copy(day).lerp(warm, golden);
    if (
      (movement.active && movement.visible) ||
      Math.abs(camera.position.z - targetZ) > 0.01
    )
      invalidate();
  });
  return (
    <>
      <color attach="background" args={["#D7E6DE"]} />
      <fog attach="fog" args={["#E8DED0", 17, 38]} />
      <PerspectiveCamera
        makeDefault
        position={[0, 2.7, 10]}
        fov={48}
        near={0.1}
        far={55}
      />
      <ambientLight intensity={1.5} />
      <directionalLight
        ref={light}
        position={[-5, 10, 7]}
        intensity={3}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={9}
        shadow-camera-bottom={-5}
        shadow-bias={-0.001}
      />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.03, -8]}
        receiveShadow
      >
        <planeGeometry args={[24, 44]} />
        <meshStandardMaterial
          map={textures.floor}
          roughness={1}
          color={palette.stone}
        />
      </mesh>
      <Wall textures={textures} palette={palette} />
      <Door side={-1} intro={intro} textures={textures} />
      <Door side={1} intro={intro} textures={textures} />
      {settings.decorations.flowers && (
        <Flowers
          texture={textures[palette.branch]}
          active={movement.active}
          tint={palette.branch === "white-branch" ? palette.flower : "#ffffff"}
        />
      )}
      {settings.decorations.lanterns &&
        [-1, 1].map((side) => (
          <mesh key={side} position={[side * 2.5, 3, 0.6]}>
            <planeGeometry args={[0.65, 1.4]} />
            <meshStandardMaterial
              map={textures.lantern}
              transparent
              alphaTest={0.1}
              emissive="#B97C29"
              emissiveIntensity={0.3}
            />
          </mesh>
        ))}
      {later && (
        <Courtyard
          textures={textures}
          palette={palette}
          settings={settings}
          active={movement.active}
        />
      )}
      <AdaptiveDpr />
    </>
  );
}

export default function VillaScene({
  movement,
  intro,
  palette,
  settings,
  onReady,
  onFail,
}) {
  const textures = useVillaTextures(palette.branch, onFail);
  const [low, setLow] = useState(false);
  const canvas = useRef();
  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const fail = () => onFail();
    node.addEventListener("webglcontextlost", fail);
    return () => node.removeEventListener("webglcontextlost", fail);
  }, [textures, onFail]);
  if (!textures || !textures[palette.branch]) return null;
  return (
    <Canvas
      className="bv-canvas"
      ref={canvas}
      aria-hidden="true"
      tabIndex={-1}
      shadows={!low}
      dpr={low ? 1 : [1, 1.5]}
      frameloop="demand"
      gl={{ alpha: false, antialias: false, powerPreference: "low-power" }}
      fallback={null}
    >
      <PerformanceMonitor
        onDecline={() => setLow(true)}
        flipflops={2}
        onFallback={() => setLow(true)}
      />
      <World
        textures={textures}
        movement={movement}
        intro={intro}
        palette={palette}
        settings={settings}
        onReady={onReady}
      />
    </Canvas>
  );
}
