import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type {
  CameraPreset,
  FocalZone,
  PatientSceneSpec,
} from '../../domain/dialogue/patientDialogue';

interface PatientScene3DProps {
  scene: PatientSceneSpec;
  cameraPreset: CameraPreset;
  isSpeaking: boolean;
}

const FOCAL_POSITIONS: Record<FocalZone, [number, number, number]> = {
  chest: [0, 1.18, 0.2],
  thigh_right: [0.16, 0.92, 0.85],
  neck_airway: [0, 1.38, -0.14],
  head: [0, 1.52, -0.24],
  arm_left: [-0.36, 1.06, 0.34],
};

function getCameraTarget(preset: CameraPreset, focalZone: FocalZone): {
  pos: [number, number, number];
  lookAt: [number, number, number];
} {
  if (preset === 'face') {
    return { pos: [0.32, 1.66, 0.72], lookAt: [0, 1.48, -0.24] };
  }
  if (preset === 'chest') {
    return { pos: [0.62, 1.68, 1.08], lookAt: [0, 1.15, 0.16] };
  }
  if (preset === 'focal') {
    const [fx, fy, fz] = FOCAL_POSITIONS[focalZone];
    return { pos: [fx + 0.75, fy + 0.62, fz + 0.95], lookAt: [fx, fy, fz] };
  }
  return { pos: [2.15, 1.85, 2.55], lookAt: [0, 1.12, 0.15] };
}

function CameraRig({
  preset,
  focalZone,
}: {
  preset: CameraPreset;
  focalZone: FocalZone;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const desiredPos = useRef(new THREE.Vector3(2.15, 1.85, 2.55));
  const desiredLook = useRef(new THREE.Vector3(0, 1.12, 0.15));
  const transitioning = useRef(true);

  useEffect(() => {
    const { pos, lookAt } = getCameraTarget(preset, focalZone);
    desiredPos.current.set(...pos);
    desiredLook.current.set(...lookAt);
    transitioning.current = true;
  }, [preset, focalZone]);

  useFrame((_, delta) => {
    if (!transitioning.current || !controlsRef.current) return;
    const t = Math.min(1, delta * 3.8);
    camera.position.lerp(desiredPos.current, t);
    controlsRef.current.target.lerp(desiredLook.current, t);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.025 &&
      controlsRef.current.target.distanceTo(desiredLook.current) < 0.025
    ) {
      transitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      minDistance={0.65}
      maxDistance={5.2}
      maxPolarAngle={Math.PI / 2 - 0.06}
      onStart={() => {
        transitioning.current = false;
      }}
    />
  );
}

function HospitalBayProps({ isCritical }: { isCritical: boolean }) {
  const monitorLightRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useFrame(({ clock }) => {
    if (monitorLightRef.current) {
      const pulse = 0.7 + 0.35 * Math.sin(clock.getElapsedTime() * (isCritical ? 6 : 2.5));
      monitorLightRef.current.emissiveIntensity = pulse;
    }
  });

  return (
    <group>
      {/* Clinical Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#091a11" roughness={0.65} metalness={0.15} />
      </mesh>
      <gridHelper args={[12, 24, '#1b5e38', '#0d2e1c']} position={[0, 0.002, 0]} />

      {/* Back Clinical Wall */}
      <mesh position={[0, 2.2, -1.6]} receiveShadow>
        <boxGeometry args={[8.5, 4.4, 0.12]} />
        <meshStandardMaterial color="#0b2216" roughness={0.85} />
      </mesh>
      {/* UPMS Gold Trim Line on Back Wall */}
      <mesh position={[0, 1.95, -1.53]}>
        <boxGeometry args={[8.4, 0.035, 0.02]} />
        <meshStandardMaterial color="#c5a059" metalness={0.7} roughness={0.25} />
      </mesh>

      {/* Emergency Stretcher Base & Frame */}
      <group position={[0, 0, 0.25]}>
        {/* Pedestal legs */}
        {[
          [-0.44, 0.35, -0.68],
          [0.44, 0.35, -0.68],
          [-0.44, 0.35, 0.72],
          [0.44, 0.35, 0.72],
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.032, 0.036, 0.7, 14]} />
            <meshStandardMaterial color="#8fa399" metalness={0.75} roughness={0.25} />
          </mesh>
        ))}

        {/* Metal bed deck */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.04, 0.07, 2.15]} />
          <meshStandardMaterial color="#203028" metalness={0.5} roughness={0.35} />
        </mesh>

        {/* Mattress lower flat section */}
        <mesh position={[0, 0.81, 0.34]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.12, 1.32]} />
          <meshStandardMaterial color="#d9e4de" roughness={0.82} />
        </mesh>

        {/* Inclined backrest mattress (semi-Fowler clinical angle) */}
        <mesh
          position={[0, 1.05, -0.58]}
          rotation={[0.52, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.96, 0.12, 0.82]} />
          <meshStandardMaterial color="#d9e4de" roughness={0.82} />
        </mesh>

        {/* Pillow */}
        <mesh position={[0, 1.32, -0.74]} rotation={[0.52, 0, 0]} castShadow>
          <boxGeometry args={[0.54, 0.11, 0.34]} />
          <meshStandardMaterial color="#eef5f1" roughness={0.9} />
        </mesh>

        {/* Metallic side safety rails */}
        {[-0.53, 0.53].map((x, idx) => (
          <mesh key={idx} position={[x, 0.94, 0.18]} castShadow>
            <boxGeometry args={[0.025, 0.035, 1.15]} />
            <meshStandardMaterial color="#c5a059" metalness={0.7} roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* Bedside Vital Monitor Stand (Right Side) */}
      <group position={[1.18, 0, -0.35]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.032, 1.44, 14]} />
          <meshStandardMaterial color="#6d8278" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.24, 0.26, 0.06, 20]} />
          <meshStandardMaterial color="#1a2c23" metalness={0.5} roughness={0.4} />
        </mesh>
        {/* Monitor casing */}
        <mesh position={[0, 1.52, 0]} castShadow>
          <boxGeometry args={[0.54, 0.38, 0.09]} />
          <meshStandardMaterial color="#121e18" metalness={0.4} roughness={0.45} />
        </mesh>
        {/* Emissive screen */}
        <mesh position={[0, 1.52, 0.05]}>
          <planeGeometry args={[0.48, 0.31]} />
          <meshStandardMaterial
            ref={monitorLightRef}
            color="#04100a"
            emissive={isCritical ? '#ff2e3b' : '#22c55e'}
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* IV Pole + Saline Bag (Left Side) */}
      <group position={[-1.08, 0, -0.32]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.022, 2.1, 12]} />
          <meshStandardMaterial color="#a6bab0" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.22, 0.24, 0.05, 18]} />
          <meshStandardMaterial color="#1a2c23" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0.14, 1.88, 0]}>
          <boxGeometry args={[0.11, 0.24, 0.06]} />
          <meshStandardMaterial
            color="#9ce8ff"
            transparent
            opacity={0.72}
            roughness={0.15}
          />
        </mesh>
      </group>

      {/* Overhead Surgical Lamp */}
      <group position={[0, 2.75, 0.15]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.48, 0.1, 24]} />
          <meshStandardMaterial color="#13291e" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.055, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.02, 24]} />
          <meshStandardMaterial color="#ffffff" emissive="#fff4d6" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}

function ArticulatedPatient3D({
  scene,
  isSpeaking,
}: {
  scene: PatientSceneSpec;
  isSpeaking: boolean;
}) {
  const chestRef = useRef<THREE.Mesh | null>(null);
  const headGroupRef = useRef<THREE.Group | null>(null);
  const mouthRef = useRef<THREE.Mesh | null>(null);
  const leftEyeRef = useRef<THREE.Mesh | null>(null);
  const rightEyeRef = useRef<THREE.Mesh | null>(null);
  const focalRingRef = useRef<THREE.Mesh | null>(null);

  const skinColor = useMemo(() => {
    if (scene.perfusionState === 'cyanotic') return '#bfa8a8';
    if (scene.perfusionState === 'pale') return '#d8c3b4';
    return '#d8a684';
  }, [scene.perfusionState]);

  const lipColor = useMemo(() => {
    if (scene.perfusionState === 'cyanotic') return '#6e5e7a';
    if (scene.perfusionState === 'pale') return '#9e6c6c';
    return '#a85b5b';
  }, [scene.perfusionState]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Real-time physiological breathing driven by patient's RR
    const breathHz = Math.max(0.18, scene.respiratoryRate / 60);
    const breathWave = Math.sin(t * Math.PI * 2 * breathHz);
    if (chestRef.current) {
      const distressAmp = scene.respiratoryRate >= 26 ? 0.065 : 0.032;
      chestRef.current.scale.y = 1 + breathWave * distressAmp;
      chestRef.current.scale.x = 1 + breathWave * (distressAmp * 0.45);
    }

    // Natural speaking head motion + lip-sync mouth oscillation
    if (headGroupRef.current) {
      if (isSpeaking) {
        headGroupRef.current.rotation.x = 0.22 + Math.sin(t * 4.2) * 0.045;
        headGroupRef.current.rotation.y = Math.sin(t * 2.1) * 0.08;
      } else {
        headGroupRef.current.rotation.x = 0.22 + breathWave * 0.02;
        headGroupRef.current.rotation.y = Math.sin(t * 0.6) * 0.03;
      }
    }

    if (mouthRef.current) {
      if (isSpeaking) {
        const syllable =
          Math.abs(Math.sin(t * 14.5) * 0.6 + Math.sin(t * 23.2) * 0.4);
        mouthRef.current.scale.y = 0.5 + syllable * 2.2;
        mouthRef.current.scale.x = 0.92 + (1 - syllable) * 0.18;
      } else {
        mouthRef.current.scale.y = scene.respiratoryRate >= 28 ? 0.85 : 0.35;
        mouthRef.current.scale.x = 1;
      }
    }

    // Periodic blinking
    const blinkCycle = t % 4.2;
    const eyeScaleY = blinkCycle > 4.02 ? 0.1 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY;
      rightEyeRef.current.scale.y = eyeScaleY;
    }

    // Pulsing clinical focal halo
    if (focalRingRef.current) {
      const s = 1 + 0.12 * Math.sin(t * 4.5);
      focalRingRef.current.scale.set(s, s, 1);
      focalRingRef.current.rotation.z = t * 0.8;
    }
  });

  const focalPos = FOCAL_POSITIONS[scene.focalZone];

  return (
    <group>
      {/* HEAD + EXPRESSIVE FACE + LIP-SYNC MOUTH */}
      <group ref={headGroupRef} position={[0, 1.49, -0.24]} rotation={[0.22, 0, 0]}>
        {/* Cranium */}
        <mesh castShadow>
          <sphereGeometry args={[0.155, 28, 28]} />
          <meshStandardMaterial color={skinColor} roughness={0.62} />
        </mesh>
        {/* Hair cap */}
        <mesh position={[0, 0.045, -0.025]} castShadow>
          <sphereGeometry args={[0.158, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color={scene.sex === 'F' ? '#2c1e18' : '#1e1b18'} roughness={0.85} />
        </mesh>
        {/* Eyes */}
        <mesh ref={leftEyeRef} position={[-0.052, 0.02, 0.138]}>
          <sphereGeometry args={[0.017, 14, 14]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.2} />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.052, 0.02, 0.138]}>
          <sphereGeometry args={[0.017, 14, 14]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.2} />
        </mesh>
        {/* Expressive eyebrows (distressed angle) */}
        <mesh position={[-0.052, 0.055, 0.14]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[0.045, 0.01, 0.01]} />
          <meshStandardMaterial color="#2a201b" />
        </mesh>
        <mesh position={[0.052, 0.055, 0.14]} rotation={[0, 0, -0.22]}>
          <boxGeometry args={[0.045, 0.01, 0.01]} />
          <meshStandardMaterial color="#2a201b" />
        </mesh>
        {/* Nose */}
        <mesh position={[0, -0.008, 0.152]}>
          <coneGeometry args={[0.018, 0.042, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.65} />
        </mesh>
        {/* Articulated Mouth (Lip-Sync Target) */}
        <mesh ref={mouthRef} position={[0, -0.058, 0.138]}>
          <boxGeometry args={[0.062, 0.018, 0.02]} />
          <meshStandardMaterial color={lipColor} roughness={0.5} />
        </mesh>
      </group>

      {/* Neck */}
      <mesh position={[0, 1.34, -0.14]} rotation={[0.45, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.068, 0.16, 18]} />
        <meshStandardMaterial color={skinColor} roughness={0.62} />
      </mesh>

      {/* Cervical Collar if Unit 11 or Trauma Spine */}
      {scene.unitNumber === 11 && (
        <mesh position={[0, 1.34, -0.14]} rotation={[0.45, 0, 0]}>
          <cylinderGeometry args={[0.078, 0.084, 0.11, 20]} />
          <meshStandardMaterial color="#c5a059" roughness={0.45} metalness={0.2} />
        </mesh>
      )}

      {/* Animated Torso / Chest (UPMS Emerald Hospital Gown) */}
      <mesh
        ref={chestRef}
        position={[0, 1.12, 0.12]}
        rotation={[1.08, 0, 0]}
        castShadow
        receiveShadow
      >
        <capsuleGeometry args={[0.21, 0.34, 14, 24]} />
        <meshStandardMaterial color="#134229" roughness={0.78} />
      </mesh>

      {/* Pelvis / Lower Gown */}
      <mesh position={[0, 0.94, 0.45]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.195, 0.18, 12, 20]} />
        <meshStandardMaterial color="#0f3521" roughness={0.82} />
      </mesh>

      {/* Arms (Posture-reactive) */}
      {/* Left Arm */}
      <mesh
        position={scene.posture === 'anaphylaxis_airway' ? [-0.22, 1.24, 0.04] : [-0.31, 1.05, 0.24]}
        rotation={scene.posture === 'anaphylaxis_airway' ? [0.6, 0, -0.7] : [1.3, 0, 0.18]}
        castShadow
      >
        <capsuleGeometry args={[0.056, 0.44, 10, 16]} />
        <meshStandardMaterial color={skinColor} roughness={0.65} />
      </mesh>

      {/* Right Arm (clutches chest or thigh depending on clinical posture) */}
      <mesh
        position={
          scene.posture === 'distressed_chest'
            ? [0.16, 1.21, 0.2]
            : scene.posture === 'hemorrhage_leg'
              ? [0.24, 0.98, 0.56]
              : [0.31, 1.05, 0.24]
        }
        rotation={
          scene.posture === 'distressed_chest'
            ? [1.1, 0.2, 0.95]
            : scene.posture === 'hemorrhage_leg'
              ? [1.45, 0, -0.22]
              : [1.3, 0, -0.18]
        }
        castShadow
      >
        <capsuleGeometry args={[0.056, 0.44, 10, 16]} />
        <meshStandardMaterial color={skinColor} roughness={0.65} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.14, 0.92, 0.88]} rotation={[Math.PI / 2, 0, 0.04]} castShadow>
        <capsuleGeometry args={[0.075, 0.66, 12, 18]} />
        <meshStandardMaterial color="#1f2c26" roughness={0.85} />
      </mesh>
      <mesh position={[0.14, 0.92, 0.88]} rotation={[Math.PI / 2, 0, -0.04]} castShadow>
        <capsuleGeometry args={[0.075, 0.66, 12, 18]} />
        <meshStandardMaterial
          color={scene.focalZone === 'thigh_right' ? '#6e161d' : '#1f2c26'}
          roughness={0.85}
        />
      </mesh>

      {/* Clinical Focal Indicator Halo */}
      <group position={focalPos}>
        <mesh ref={focalRingRef} rotation={[-Math.PI / 2 + 0.3, 0, 0]}>
          <torusGeometry args={[0.18, 0.012, 12, 36]} />
          <meshStandardMaterial
            color="#ff2e3b"
            emissive="#ff2e3b"
            emissiveIntensity={1.6}
          />
        </mesh>
        <Html distanceFactor={4.5} position={[0, 0.24, 0]} center>
          <div className="pointer-events-none whitespace-nowrap border border-[#ff2e3b]/80 bg-[#07170e]/90 px-2 py-0.5 font-mono-tech text-[9px] tracking-wider text-[#ff5a64] uppercase shadow-lg">
            {scene.focalLabel}
          </div>
        </Html>
      </group>
    </group>
  );
}

export function PatientScene3D({
  scene,
  cameraPreset,
  isSpeaking,
}: PatientScene3DProps) {
  const isCritical = scene.spo2 < 90 || scene.heartRate > 125 || scene.respiratoryRate >= 30;

  return (
    <div className="relative h-[380px] w-full bg-[#040c08] sm:h-[470px]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [2.15, 1.85, 2.55], fov: 40, near: 0.1, far: 40 }}
      >
        <color attach="background" args={['#050f0a']} />
        <fog attach="fog" args={['#050f0a', 5.5, 13]} />

        <ambientLight intensity={0.55} />
        <spotLight
          position={[0.2, 3.6, 1.4]}
          angle={0.55}
          penumbra={0.65}
          intensity={2.4}
          color="#fff6e0"
          castShadow
        />
        <pointLight position={[-1.8, 2.0, 1.2]} intensity={0.85} color="#1b5e38" />
        <pointLight
          position={[1.5, 1.7, -0.2]}
          intensity={isCritical ? 1.1 : 0.6}
          color={isCritical ? '#ff2e3b' : '#c5a059'}
        />

        <HospitalBayProps isCritical={isCritical} />
        <ArticulatedPatient3D scene={scene} isSpeaking={isSpeaking} />

        <ContactShadows
          position={[0, 0.01, 0.25]}
          opacity={0.5}
          scale={6}
          blur={2.2}
          far={2.5}
        />

        <CameraRig preset={cameraPreset} focalZone={scene.focalZone} />
      </Canvas>
    </div>
  );
}
