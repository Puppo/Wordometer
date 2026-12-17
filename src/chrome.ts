import type { Engine, Vector } from './embeddings.ts';

export interface EmbedderAPI {
  availability(config: typeof options): Promise<string>;
  params(): Promise<{
    supportedSpaces: { embeddingSpace: string; shutdownDate: number | null }[];
  }>;
  create(config: typeof options): Promise<{
    embed(
      word: string,
      config: { taskType: 'semantic-similarity' },
    ): Promise<{ embeddings: Vector[] }>;
    destroy(): void;
  }>;
}

export const api = (
  globalThis as typeof globalThis & { SemanticEmbedder?: EmbedderAPI }
).SemanticEmbedder;
export const options = { embeddingSpace: 'embeddinggemma-300m' };

export async function chromeEngine(api: EmbedderAPI): Promise<Engine> {
  const session = await api.create(options);
  return {
    space: options.embeddingSpace,
    close: () => session.destroy(),
    async vector(word) {
      const { embeddings } = await session.embed(word, {
        taskType: 'semantic-similarity',
      });
      const item = embeddings[0];
      if (
        !item ||
        item.embeddingSpace !== options.embeddingSpace ||
        !(item.values instanceof Float32Array)
      ) {
        throw Error('Unexpected Chrome embedding. Check the API version.');
      }
      return item;
    },
  };
}

export async function probe(api?: EmbedderAPI) {
  if (!api) return { status: 'not exposed', retirement: 'Unknown' };
  const status = await api.availability(options);
  let retirement = 'Unknown';
  try {
    const { supportedSpaces } = await api.params();
    const info = supportedSpaces.find(
      (s) => s.embeddingSpace === options.embeddingSpace,
    );
    if (info)
      retirement =
        info.shutdownDate == null
          ? 'None scheduled'
          : new Date(info.shutdownDate).toISOString().slice(0, 10);
  } catch {
    /* An optional diagnostic must not block a game. */
  }
  return { status, retirement };
}
