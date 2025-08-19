


// ------------------------------------------------------------------------------------------ //
// ty chatGPT...
// Cube vertex positions (x, y, z)
const cubePositions = new Float32Array([
  // Front face
  -0.5, -0.5,  0.5,
   0.5, -0.5,  0.5,
   0.5,  0.5,  0.5,
  -0.5,  0.5,  0.5,

  // Back face
  -0.5, -0.5, -0.5,
  -0.5,  0.5, -0.5,
   0.5,  0.5, -0.5,
   0.5, -0.5, -0.5,

  // Top face
  -0.5,  0.5, -0.5,
  -0.5,  0.5,  0.5,
   0.5,  0.5,  0.5,
   0.5,  0.5, -0.5,

  // Bottom face
  -0.5, -0.5, -0.5,
   0.5, -0.5, -0.5,
   0.5, -0.5,  0.5,
  -0.5, -0.5,  0.5,

  // Right face
   0.5, -0.5, -0.5,
   0.5,  0.5, -0.5,
   0.5,  0.5,  0.5,
   0.5, -0.5,  0.5,

  // Left face
  -0.5, -0.5, -0.5,
  -0.5, -0.5,  0.5,
  -0.5,  0.5,  0.5,
  -0.5,  0.5, -0.5,
]);

// Cube normals (x, y, z)
const cubeNormals = new Float32Array([
  // Front
   0.0,  0.0,  1.0,
   0.0,  0.0,  1.0,
   0.0,  0.0,  1.0,
   0.0,  0.0,  1.0,

  // Back
   0.0,  0.0, -1.0,
   0.0,  0.0, -1.0,
   0.0,  0.0, -1.0,
   0.0,  0.0, -1.0,

  // Top
   0.0,  1.0,  0.0,
   0.0,  1.0,  0.0,
   0.0,  1.0,  0.0,
   0.0,  1.0,  0.0,

  // Bottom
   0.0, -1.0,  0.0,
   0.0, -1.0,  0.0,
   0.0, -1.0,  0.0,
   0.0, -1.0,  0.0,

  // Right
   1.0,  0.0,  0.0,
   1.0,  0.0,  0.0,
   1.0,  0.0,  0.0,
   1.0,  0.0,  0.0,

  // Left
  -1.0,  0.0,  0.0,
  -1.0,  0.0,  0.0,
  -1.0,  0.0,  0.0,
  -1.0,  0.0,  0.0,
]);

// Indices for drawing the cube with triangles
const cubeIndices = new Uint16Array([
    0, 1, 2,   0, 2, 3,    // front
    4, 5, 6,   4, 6, 7,    // back
    8, 9,10,   8,10,11,    // top
  12,13,14,  12,14,15,    // bottom
  16,17,18,  16,18,19,    // right
  20,21,22,  20,22,23,    // left
]);


// ------------------------------------------------------------------------------------------ //
const vsSource = `#version 300 es
precision highp float;

mat4 translate(vec3 t)
{
  return mat4
  (
    1.0, 0.0, 0.0, 0.0,
    0.0, 1.0, 0.0, 0.0,
    0.0, 0.0, 1.0, 0.0,
    t.x, t.y, t.z, 1.0
  );
}

mat4 rotate(vec3 r)
{
  float cx = cos(r.x), sx = sin(r.x);
  float cy = cos(r.y), sy = sin(r.y);
  float cz = cos(r.z), sz = sin(r.z);

  mat4 rx = mat4
  (
    1.0, 0.0, 0.0, 0.0,
    0.0, cx,  sx,  0.0,
    0.0, -sx, cx,  0.0,
    0.0, 0.0, 0.0, 1.0
  );

  mat4 ry = mat4
  (
    cy,  0.0, -sy, 0.0,
    0.0, 1.0, 0.0, 0.0,
    sy,  0.0, cy,  0.0,
    0.0, 0.0, 0.0, 1.0
  );

  mat4 rz = mat4
  (
    cz,  sz,  0.0, 0.0,
    -sz, cz,  0.0, 0.0,
    0.0, 0.0, 1.0, 0.0,
    0.0, 0.0, 0.0, 1.0
  );

  return rz * ry * rx;
}

mat4 scale(float s)
{
  return mat4
  (
    s  , 0.0, 0.0, 0.0,
    0.0, s  , 0.0, 0.0,
    0.0, 0.0, s  , 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

layout (location = 0) in vec3 vPosition;
layout (location = 1) in vec3 vNormal;
layout (location = 2) in vec3 iPosition;
layout (location = 3) in vec3 iRotation;
layout (location = 4) in float iScale;

uniform mat4 projView;

out vec3 fPosition;
out vec3 fNormal;

void main()
{
  mat4 model = translate(iPosition) * rotate(iRotation) * scale(iScale);
  gl_Position = projView * model * vec4(vPosition, 1.0);
  fPosition = (model * vec4(vPosition, 1.0)).xyz;
  fNormal = transpose(inverse(mat3(model))) * vNormal;
}
`;

const fsSource = `#version 300 es
precision highp float;

in vec3 fPosition;
in vec3 fNormal;

out vec4 finalColor;

void main()
{
  vec3 light = vec3(0.1);

  vec3 normal = normalize(fNormal);
  vec3 lightPos = vec3(5.0, 5.0, 5.0);
  vec3 fragToLight = normalize(lightPos - fPosition);
  float strength = max(0.0, dot(fragToLight, normal));
  light += strength;

  finalColor = vec4(light, 1.0);
}
`;

// ------------------------------------------------------------------------------------------ //
const randint = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const posneg = () => Math.random() < 0.5 ? -1 : 1;
const canvas = document.querySelector('canvas');
const gl = canvas.getContext('webgl2');
canvas.width = innerWidth;
canvas.height = innerHeight;
gl.viewport(0, 0, canvas.width, canvas.height);

// ------------------------------------------------------------------------------------------ //
const program = gl.createProgram();
let shader = gl.createShader(gl.VERTEX_SHADER);
gl.shaderSource(shader, vsSource);
gl.compileShader(shader);
if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.log(gl.getShaderInfoLog(shader));
gl.attachShader(program, shader);
gl.deleteShader(shader);
shader = gl.createShader(gl.FRAGMENT_SHADER);
gl.shaderSource(shader, fsSource);
gl.compileShader(shader);
if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.log(gl.getShaderInfoLog(shader));
gl.attachShader(program, shader);
gl.deleteShader(shader);
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.log(gl.getProgramInfoLog(program));

const FLOATS_PER_INST = 7;
const MAX_INSTS = 1_000_000;

// ------------------------------------------------------------------------------------------ //
class Geom {
  constructor(positions, normals, indices) {
    this.positions = positions;
    this.normals = normals;
    this.indices = indices;
    this.vao = gl.createVertexArray();
    this.instanceDataBuffer = gl.createBuffer();

    // Config VBOs
    const positionsVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionsVBO);
    gl.bufferData(gl.ARRAY_BUFFER, this.positions, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    const normalsVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalsVBO);
    gl.bufferData(gl.ARRAY_BUFFER, this.normals, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    // Config VAO
    gl.bindVertexArray(this.vao);

    gl.bindBuffer(gl.ARRAY_BUFFER, positionsVBO);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    gl.bindBuffer(gl.ARRAY_BUFFER, normalsVBO);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    // Config EBO
    const indicesEBO = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indicesEBO);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices, gl.STATIC_DRAW);
    // Do not unbind EBO
    // gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);

    // Create the instance data buffer and configure it, no data loading yet
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instanceDataBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, FLOATS_PER_INST * Float32Array.BYTES_PER_ELEMENT * MAX_INSTS, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, FLOATS_PER_INST * Float32Array.BYTES_PER_ELEMENT, 0);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, FLOATS_PER_INST * Float32Array.BYTES_PER_ELEMENT, 3 * Float32Array.BYTES_PER_ELEMENT);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 1, gl.FLOAT, false, FLOATS_PER_INST * Float32Array.BYTES_PER_ELEMENT, 6 * Float32Array.BYTES_PER_ELEMENT);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    // More instancing config
    gl.vertexAttribDivisor(2, 1);
    gl.vertexAttribDivisor(3, 1);
    gl.vertexAttribDivisor(4, 1);

    gl.bindVertexArray(null);
  }
}

// ------------------------------------------------------------------------------------------ //
// Position, rotation, scale data for each instance
class Inst {
  constructor(position, rotation, scale, vel, spin, grow) {
    this.position = position;
    this.rotation = rotation;
    this.scale = scale;
    this.vel = vel;
    this.spin = spin;
    this.grow = grow;
  }
  // loop function also returns "isDead()" for death check
  loop(dt) {
    // Gravity
    // glMatrix.vec3.scaleAndAdd(this.vel, this.vel, [0, -100, 0], dt);

    glMatrix.vec3.scaleAndAdd(this.position, this.position, this.vel, dt);
    glMatrix.vec3.scaleAndAdd(this.rotation, this.rotation, this.spin, dt);
    this.scale += this.grow * dt;
    return this.scale < 0;
  }
}

// ------------------------------------------------------------------------------------------ //
class Renderer {
  constructor() {
    this.instData = new Float32Array(FLOATS_PER_INST * MAX_INSTS);
  }
  render(geom, insts) {
    for (let i = 0; i <= insts.length - 1; i++) {
      const inst = insts[i];
      // Position
      this.instData[FLOATS_PER_INST * i] = inst.position[0];
      this.instData[FLOATS_PER_INST * i + 1] = inst.position[1];
      this.instData[FLOATS_PER_INST * i + 2] = inst.position[2];
      // Rotation
      this.instData[FLOATS_PER_INST * i + 3] = inst.rotation[0];
      this.instData[FLOATS_PER_INST * i + 4] = inst.rotation[1];
      this.instData[FLOATS_PER_INST * i + 5] = inst.rotation[2];
      // Scale
      this.instData[FLOATS_PER_INST * i + 6] = inst.scale;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, geom.instanceDataBuffer);
    // gl.bufferData(gl.ARRAY_BUFFER, this.instData, gl.DYNAMIC_DRAW);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.instData);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    gl.bindVertexArray(geom.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, geom.indices.length, gl.UNSIGNED_SHORT, 0, insts.length);
    gl.bindVertexArray(null);
  }
}

// ------------------------------------------------------------------------------------------ //
class Camera {
  constructor() {
    this.proj = glMatrix.mat4.create();
    this.view = glMatrix.mat4.create();
    this.projView = glMatrix.mat4.create();
  }
  getProjView(dt) {
    glMatrix.mat4.identity(this.proj);
    glMatrix.mat4.identity(this.view);
    glMatrix.mat4.identity(this.projView);
    glMatrix.mat4.perspective(this.proj, 60 * Math.PI / 180, canvas.width / canvas.height, 0.1, 1000);
    glMatrix.mat4.lookAt(this.view, [0, 0, 20], [0, 0, 0], [0, 1, 0]);
    glMatrix.mat4.mul(this.projView, this.proj, this.view);
    return this.projView;
  }
}

// ------------------------------------------------------------------------------------------ //
const cubeGeom = new Geom(cubePositions, cubeNormals, cubeIndices);
const cubeInsts = [];

const renderer = new Renderer();
const camera = new Camera();

const range = 1000;
for (let i = 0; i < 1_000_000; i++) {
  cubeInsts.push(new Inst(
    [randint(-range, range), randint(-range, range), randint(-range, range)],
    [Math.random() * Math.PI, Math.random() * Math.PI, 0],
    1,
    [0, 0, 0],
    [Math.random() * Math.PI, Math.random() * Math.PI, 0],
    0
  ));
}

let last = performance.now();
const loop = now => {
  let dt = (now - last) / 1000;
  console.log(1 / dt);
  dt = Math.min(dt, 50 / 1000); // clamp for tab in and out
  last = now;

  // Spawn instances
  // for (let i = 0; i < 1; i++) {
  //   cubeInsts.push(new Inst(
  //     [0, 0, 0],
  //     [0, 0, 0],
  //     1,

  //     [Math.random() * posneg() * 10, 30, Math.random() * posneg() * 10],
  //     [Math.random() * Math.PI * posneg(), Math.random() * Math.PI * posneg(), 0],
  //     -1
  //   ));
  // }

  // Update each instance
  for (let i = cubeInsts.length - 1; i >= 0; i--) if (cubeInsts[i].loop(dt)) cubeInsts.splice(i, 1);

  // Draw call
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniformMatrix4fv(gl.getUniformLocation(program, 'projView'), false, camera.getProjView(dt));
  renderer.render(cubeGeom, cubeInsts);
  gl.useProgram(null);

  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);

addEventListener('resize', () => {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  gl.viewport(0, 0, canvas.width, canvas.height);
});