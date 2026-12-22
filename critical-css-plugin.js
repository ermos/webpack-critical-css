const fs = require('fs')
const path = require('path')

// Inlines the critical CSS of an HTML page once webpack has written the stylesheets.
module.exports = class CriticalCssPlugin {
    constructor({ src, target, ...options }) {
        this.src = src
        this.target = target
        this.options = options
    }

    apply(compiler) {
        compiler.hooks.afterEmit.tapPromise('CriticalCssPlugin', async () => {
            const { generate } = await import('critical')
            const html = fs.readFileSync(this.src, 'utf8')
            const { css } = await generate({
                ...this.options,
                base: path.dirname(this.target),
                html,
                inline: false,
            })
            // The page already preloads the full stylesheet, so only the critical rules are added before it.
            fs.writeFileSync(this.target, html.replace('<link ', () => `<style>${css}</style>\n  <link `))
        })
    }
}
