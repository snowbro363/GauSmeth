import { gaussSeidel } from './gaussSeidel'

self.onmessage = (event: MessageEvent<Parameters<typeof gaussSeidel>>) => {
  self.postMessage(gaussSeidel(...event.data))
}
