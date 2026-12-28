export interface SandeshEmbedderHandle {
  available: boolean;
  embeddingsI8: Int8Array | null;
  dim: number;
  embed: (text: string) => Promise<Float32Array>;
}

export async function loadSandeshEmbedder(): Promise<SandeshEmbedderHandle> {
  return {
    available: false,
    embeddingsI8: null,
    dim: 384,
    embed: async () => new Float32Array(0),
  };
}
