// Brings a photo to life: its lamps go on one after another, the sea moves, and it leans a little
// towards the mouse. It is drawn by the graphics card from the photo itself and a small light map
// (public/media/*-map.webp), so there is no video to download. scripts/get-photos.mjs explains
// what the colours of a map mean.

const VERTEX = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = vec2(corner.x, -corner.y) * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`

const SHARED = `
precision highp float;
varying vec2 at;
uniform sampler2D photo, map;
uniform vec4 cover;    // where the canvas lies on the photo: x, y, width, height
uniform vec2 crop;     // which part of the whole picture this photo is: start and width
uniform vec2 lean;
uniform vec3 lantern;  // the mouse: x, y, how bright
uniform float time, lit, ratio;

float random(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(random(i), random(i + vec2(1, 0)), f.x), mix(random(i + vec2(0, 1)), random(i + vec2(1, 1)), f.x), f.y);
}
// Places are always given on the whole picture, also if this photo is only a part of it
vec3 look(vec2 p) { return texture2D(photo, vec2((p.x - crop.x) / crop.y, p.y)).rgb; }
vec2 place() {
  vec2 p = cover.xy + at * cover.zw;
  return vec2(crop.x + p.x * crop.y, p.y);
}
// The same spot in the last light of the day, before anyone is home
vec3 asleep(vec3 c, vec3 dark, vec3 pale) {
  float l = dot(c, vec3(0.32, 0.56, 0.12));
  return dark + pale * pow(min(l, 0.86), 1.25);
}
// Lamps breathe a little, each at its own pace
float flicker(vec2 p) {
  float own = random(floor(p * vec2(46.0, 32.0)));
  return 0.5 + 0.5 * sin(time * (0.6 + own * 1.7) + own * 40.0);
}
vec3 warm(vec3 c, float glow, float on, vec2 p, float land) {
  c += vec3(1.0, 0.6, 0.2) * glow * on * (0.05 + 0.17 * flicker(p));
  vec2 away = (p - lantern.xy) * vec2(ratio, 1.0);
  return c + c * vec3(1.0, 0.74, 0.4) * exp(-dot(away, away) * 26.0) * lantern.z * land * on;
}
`

const VILLAGE = `
const vec2 HUB = vec2(0.6612, 0.2772);
const vec2 WHEEL = vec2(0.0094, 0.056);

// The sails of the large windmill are in the photo. This paints the sky over them, and draws
// them again where they are now.
vec3 windmill(vec2 p, vec3 c) {
  vec2 q = (p - HUB) / WHEEL;
  if (abs(q.x) > 1.25 || abs(q.y) > 1.1) return c;
  float tower = mix(0.6672, 0.6642, (p.y - 0.28) / 0.055);
  bool isSky = p.y < 0.2735 || p.x < tower;
  bool isPole = abs(p.y - 0.2773) < 0.0042;
  if (!isPole || p.x > HUB.x) {
    if (isSky) {
      vec3 left = look(vec2(0.6345, p.y)), right = look(vec2(0.6735, min(p.y, 0.262)));
      c = p.y < 0.262 ? mix(left, right, clamp((p.x - 0.6345) / 0.039, 0.0, 1.0)) : left;
    } else if (p.x < 0.672 && p.y > 0.282) {
      c = look(vec2(0.6735, p.y));
    }
  }
  float turn = time * 0.16, sail = 0.0;
  for (int i = 0; i < 6; i++) {
    float a = turn + float(i) * 0.5236;
    vec2 tip = vec2(sin(a) * WHEEL.x + cos(a) * 0.0012, -cos(a) * WHEEL.y);
    vec2 d = (p - HUB) * vec2(ratio, 1.0), t = tip * vec2(ratio, 1.0);
    float along = clamp(dot(d, t) / dot(t, t), -1.0, 1.0);
    sail = max(sail, 1.0 - smoothstep(0.0006, 0.0016, length(d - t * along)));
  }
  vec2 d = (p - HUB) * vec2(ratio, 1.0);
  sail = max(sail, 1.0 - smoothstep(0.004, 0.0052, length(d * vec2(0.7, 1.0))));
  return mix(c, vec3(0.17, 0.135, 0.13), sail * 0.94);
}

void main() {
  vec2 p = place();
  float depth = texture2D(map, p).r;
  p -= lean * (depth - 0.3);
  vec3 m = texture2D(map, p).rgb;
  float land = smoothstep(0.03, 0.16, m.r);
  float home = land * (1.0 - m.g); // the roofs are drawn exactly against the sky in green
  float water = p.y > 0.352 ? m.g * (1.0 - land) : 0.0;

  // The sea: waves are small at the horizon and larger at the shore
  float wave = 0.0;
  if (water > 0.01) {
    float d = clamp((p.y - 0.352) / 0.2, 0.0, 1.0);
    vec2 q = vec2((p.x - 0.1) * 34.0, 9.0) / (d + 0.16);
    wave = noise(q + vec2(time * 0.22, time * 0.75)) * 0.6 + noise(q * 2.1 + vec2(-time * 0.3, time * 1.1)) * 0.4 - 0.5;
    wave *= smoothstep(0.0, 0.25, d) * water;
    p.y += wave * 0.006 * (0.3 + d);
  }

  vec3 c = windmill(p, look(p));
  c *= 1.0 + wave * 0.42;
  c += vec3(1.0, 0.62, 0.34) * max(wave - 0.12, 0.0) * exp(-pow((p.x - 0.1) * 5.0, 2.0)) * 0.5;

  // House by house, from the bottom of the hill to the top. What glows most goes on first, and
  // its light then reaches the walls around it.
  float order = 0.3 * noise(p * vec2(15.0, 10.0) + 3.7) + 0.22 * noise(p * vec2(64.0, 44.0)) + 0.48 * (1.0 - p.y);
  order = clamp(order - m.b * 0.2, 0.0, 0.8);
  float on = smoothstep(order, order + 0.2, lit);
  c = mix(c, mix(asleep(c, vec3(0.035, 0.07, 0.095), vec3(0.3, 0.42, 0.52)), c, on), home);
  c *= mix(vec3(0.86, 0.92, 0.95), vec3(1.0), max(lit, home));
  gl_FragColor = vec4(warm(c, m.b, on, p, land), 1.0);
}`

const HOUSE = `
void main() {
  vec2 p = place();
  p -= lean * (texture2D(map, p).r - 0.45) * 0.8;
  vec3 m = texture2D(map, p).rgb;
  float land = smoothstep(0.1, 0.3, m.r);
  vec3 c = look(p);
  float order = m.g * 0.88 + (noise(p * vec2(60.0, 40.0)) - 0.5) * 0.04;
  float on = smoothstep(order, order + 0.06, lit);
  c = mix(c, mix(asleep(c, vec3(0.012, 0.028, 0.06), vec3(0.13, 0.21, 0.34)), c, on), land);
  c *= mix(0.7, 1.0, max(lit, land));
  gl_FragColor = vec4(warm(c, m.b, on, p, land), 1.0);
}`

// "tall" is the same as in scripts/get-photos.mjs. "focus" is what stays in view if the canvas
// has another shape than the photo, like object-position.
export const SCENES = {
  village: { shader: VILLAGE, ratio: 1.5, tall: [0.425, 0.33] },
  house: { shader: HOUSE, ratio: 1.5, tall: [0.465, 0.34] },
}

const ZOOM = 1.035 // a little larger than the frame, so that leaning never shows an edge
const MAX_PIXELS = 2_300_000

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

// Read away from the main thread, so that the page keeps running
const loadImage = (src) => fetch(src).then((response) => response.blob()).then((blob) => createImageBitmap(blob))

// Draws the photo at "src" on the canvas. Throws if this device can't do it, and then the photo
// below simply stays as it is.
export async function createLivingPhoto(canvas, src, name, { isTall, focus }) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true })
  if (!gl) throw new Error("WebGL isn't available")
  const scene = SCENES[name]
  const [photo, map] = await Promise.all([loadImage(src), loadImage(`/media/${name}-map.webp`)])

  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, SHARED + scene.shader))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "corner")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const addTexture = (unit, image) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
    image.close()
    for (const [key, value] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) {
      gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${key}`], gl[value])
    }
  }
  addTexture(0, photo)
  addTexture(1, map)

  const at = Object.fromEntries(["photo", "map", "cover", "crop", "lean", "lantern", "time", "lit", "ratio"].map((key) => [key, gl.getUniformLocation(program, key)]))
  const crop = isTall ? scene.tall : [0, 1]
  gl.uniform1i(at.photo, 0)
  gl.uniform1i(at.map, 1)
  gl.uniform2f(at.crop, ...crop)
  gl.uniform1f(at.ratio, scene.ratio)

  let cover = [0, 0, 1, 1]
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (width * height)))
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    gl.viewport(0, 0, canvas.width, canvas.height)
    const shape = (width / height) / (scene.ratio * crop[1])
    const w = Math.min(1, shape) / ZOOM
    const h = Math.min(1, 1 / shape) / ZOOM
    cover = [(1 - w) * focus[0], (1 - h) * focus[1], w, h]
    gl.uniform4f(at.cover, ...cover)
  }
  resize()

  const now = { lean: [0, 0], lantern: [0.5, 0.5, 0] }
  const wanted = { lean: [0, 0], lantern: [0.5, 0.5, 0] }
  const follow = (values, goals, speed) => values.forEach((value, i) => { values[i] = value + (goals[i] - value) * speed })

  return {
    resize,
    // x and y go from 0 to 1 across the canvas
    point(x, y, isThere) {
      wanted.lean = isThere ? [(x - 0.5) * 0.022, (y - 0.5) * 0.014] : [0, 0]
      wanted.lantern = [crop[0] + (cover[0] + x * cover[2]) * crop[1], cover[1] + y * cover[3], isThere ? 0.8 : 0]
      if (now.lantern[2] < 0.01) [now.lantern[0], now.lantern[1]] = wanted.lantern
    },
    draw(seconds, lit) {
      follow(now.lean, wanted.lean, 0.05)
      follow(now.lantern, wanted.lantern, 0.09)
      // Without a mouse the camera breathes slowly
      gl.uniform2f(at.lean, now.lean[0] + Math.sin(seconds * 0.21) * 0.0035, now.lean[1] + Math.cos(seconds * 0.17) * 0.002)
      gl.uniform3f(at.lantern, ...now.lantern)
      gl.uniform1f(at.time, seconds)
      gl.uniform1f(at.lit, lit)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    isLost: () => gl.isContextLost(),
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  }
}
