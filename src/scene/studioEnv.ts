import * as THREE from 'three';

/**
 * Procedural high-contrast studio PMREM environment tailored to BTA Brandbook lighting:
 * Deep obsidian base + crisp white/silver curved softboxes + delicate Lime & cool-blue rim bands.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#070A10';
  ctx.fillRect(0, 0, 512, 256);

  const drawSoftbox = (y: number, h: number, c0: string, c1: string) => {
    const g = ctx.createLinearGradient(0, y, 512, y + h);
    g.addColorStop(0, c0);
    g.addColorStop(0.5, c1);
    g.addColorStop(1, c0);
    ctx.fillStyle = g;
    ctx.fillRect(0, y, 512, h);
  };

  drawSoftbox(14, 30, '#DCE8FF', '#FFFFFF');
  drawSoftbox(62, 12, '#FFFFFF', '#FFF7DC');
  drawSoftbox(112, 26, '#E8F2FF', '#FFFFFF');
  drawSoftbox(168, 14, '#FFFFFF', '#DCE8FF');
  drawSoftbox(214, 24, '#C8D8F2', '#FFFFFF');

  // Subtle BTA Lime & icy-cyan specular accent strips for metallic chrome ridges
  ctx.fillStyle = '#C6FE33';
  ctx.fillRect(150, 82, 140, 7);
  ctx.fillStyle = '#5EB6FF';
  ctx.fillRect(320, 146, 130, 8);
  ctx.fillStyle = '#FD6021';
  ctx.fillRect(58, 192, 85, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(tex);
  tex.dispose();
  pmrem.dispose();
  renderer.initTexture(envRT.texture);

  return envRT.texture;
}
