import { detect } from './detect';

addEventListener('message', ({ data }: MessageEvent<{ id: number; code: string }>) => {
  postMessage({ id: data.id, found: detect(data.code) });
});
