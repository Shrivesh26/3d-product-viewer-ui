  import React, { useEffect, useRef, useState } from 'react';
  import * as THREE from 'three';
  import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
  import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

  function dispose(root) {
    root.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        for (const value of Object.values(m)) if (value?.isTexture) value.dispose();
        m.dispose();
      }
    });
  }
  export default function Viewer({ url, background, wireframe }) {
    const host = useRef(null), sceneRef = useRef(null), modelRef = useRef(null), wireRef = useRef(wireframe);
    const [status, setStatus] = useState('Loading model…');
    useEffect(() => { wireRef.current = wireframe; if (modelRef.current) modelRef.current.traverse(o => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if ('wireframe' in m) m.wireframe = wireframe; }); }, [wireframe]);
    useEffect(() => { if (sceneRef.current) sceneRef.current.background = new THREE.Color(background); }, [background]);
    useEffect(() => {
      const el = host.current;
      const scene = new THREE.Scene(); scene.background = new THREE.Color(background); sceneRef.current = scene;
      const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1000); camera.position.set(4, 3, 5);
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); }
      catch { setStatus('WebGL is unavailable in this browser.'); return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
      el.appendChild(renderer.domElement);
      const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true;
      controls.minDistance = 0.1; controls.maxDistance = 100;
      scene.add(new THREE.AmbientLight(0xffffff, 1.6));
      const key = new THREE.DirectionalLight(0xffffff, 3); key.position.set(4, 7, 5); scene.add(key);
      const fill = new THREE.DirectionalLight(0x9dbbff, 1.2); fill.position.set(-4, 2, -3); scene.add(fill);
      const resize = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); };
      const observer = new ResizeObserver(resize); observer.observe(el); resize();
      // Expose a small viewer handle for the reset button.
      el.resetView = () => { if (el.initialView) { camera.position.copy(el.initialView.position); controls.target.copy(el.initialView.target); controls.update(); } };
      el.fitModel = root => {
        const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
        const max = Math.max(size.x, size.y, size.z, 0.01), distance = max / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.8;
        camera.near = Math.max(distance / 1000, 0.001); camera.far = Math.max(distance * 100, 100); camera.updateProjectionMatrix();
        controls.minDistance = distance / 30; controls.maxDistance = distance * 30;
        controls.target.copy(center); camera.position.copy(center).add(new THREE.Vector3(1, 0.7, 1).normalize().multiplyScalar(distance)); controls.update();
        el.initialView = { position: camera.position.clone(), target: controls.target.clone() };
      };
      renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
      return () => { observer.disconnect(); renderer.setAnimationLoop(null); controls.dispose(); if (modelRef.current) { dispose(modelRef.current); modelRef.current = null; } renderer.dispose(); renderer.domElement.remove(); sceneRef.current = null; delete el.resetView; delete el.fitModel; };
    }, []);
    useEffect(() => {
      const scene = sceneRef.current, el = host.current; if (!scene) return;
      let cancelled = false; setStatus('Loading model…');
      new GLTFLoader().load(url, gltf => {
        if (cancelled) { dispose(gltf.scene); return; }
        if (modelRef.current) { scene.remove(modelRef.current); dispose(modelRef.current); }
        const root = gltf.scene; root.traverse(o => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if ('wireframe' in m) m.wireframe = wireRef.current; });
        scene.add(root); modelRef.current = root; el.fitModel?.(root); setStatus('');
      }, undefined, () => { if (!cancelled) setStatus('Could not load this model. Try another GLB file.'); });
      return () => { cancelled = true; };
    }, [url]);
    return <div className="viewport"><div className="canvas" ref={host}/>{status && <div className="viewer-status" role="status">{status}</div>}<button className="reset-view" onClick={() => host.current?.resetView?.()}>Reset view</button></div>;
  }
