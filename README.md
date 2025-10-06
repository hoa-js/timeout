## @hoajs/timeout

Timeout middleware for Hoa.

## Installation

```bash
$ npm i @hoajs/timeout --save
```

## Quick Start

```js
import { Hoa } from 'hoa'
import { timeout } from '@hoajs/timeout'

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const app = new Hoa()
app.use(timeout(5000))

app.use(async (ctx) => {
  await delay(6000)
  ctx.res.body = 'Hello, Hoa!'
})

export default app
```

## Documentation

The documentation is available on [hoa-js.com](https://hoa-js.com/middleware/timeout.html)

## Test (100% coverage)

```sh
$ npm test
```

## License

MIT
