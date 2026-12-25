const POLL_MS = 40;

/**
 * Compila sem travar a página: perguntar o resultado cedo demais congela tudo até a placa de vídeo terminar,
 * o que em aparelho simples passa de um segundo. Devolve `null` se falhar ou se `cancelled` virar verdadeiro.
 */
export async function compileProgram(gl: WebGLRenderingContext, vertex: string, fragment: string, cancelled: () => boolean): Promise<WebGLProgram | null> {
  const program = gl.createProgram();
  if (!program) return null;
  const shaders = ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  do {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    if (cancelled() || gl.isContextLost()) return null;
  } while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.warn("Shader:", shaders.map((shader) => shader && gl.getShaderInfoLog(shader)).filter(Boolean).join(" ") || gl.getProgramInfoLog(program));
  return null;
}
