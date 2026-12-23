import { VERTEX } from './shaders'

export type Uniforms = Record<string, WebGLUniformLocation | null>

function shader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const s = gl.createShader(type)
  if (!s) throw new Error('shader unavailable')
  gl.shaderSource(s, source)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error')
  return s
}

export function program(gl: WebGL2RenderingContext, fragment: string): { program: WebGLProgram; at: Uniforms } {
  const p = gl.createProgram()
  gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, fragment))
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'program error')
  const at: Uniforms = {}
  const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(p, i)!.name.replace('[0]', '')
    at[name] = gl.getUniformLocation(p, name)
  }
  return { program: p, at }
}

interface TextureOptions {
  srgb?: boolean
  repeat?: boolean
  premultiply?: boolean
  nearest?: boolean
}

export function texture(gl: WebGL2RenderingContext, unit: number, source: TexImageSource | { data: Uint8Array; size: number }, options: TextureOptions = {}): WebGLTexture {
  const { srgb = true, repeat = false, premultiply = false, nearest = false } = options
  const t = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply)
  const format = srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8
  if ('data' in source && 'size' in source) gl.texImage2D(gl.TEXTURE_2D, 0, format, source.size, source.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, source.data)
  else gl.texImage2D(gl.TEXTURE_2D, 0, format, gl.RGBA, gl.UNSIGNED_BYTE, source as TexImageSource)
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
  if (nearest) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    return t
  }
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  if (aniso && repeat) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8)
  return t
}

export async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}
