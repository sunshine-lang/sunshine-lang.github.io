import { copyFile, mkdir, readdir } from 'node:fs/promises'

// Only the public site belongs in the Pages artifact.
const pages = ['index.html', 'home.html', 'site.css', 'town.css', 'exhibits.css', 'common.js']
const assets = [
  'avatar.jpg', 'person.jpg', 'name.svg', 'workroom.png', 'valet.png',
  'cover.webp', 'token.webp', 'generation.webp', 'three-LICENSE.txt',
]
await mkdir('dist/assets', { recursive: true })
const files = [...pages, ...assets.map(file => 'assets/' + file)]
const allowed = new Set([...files, 'assets', 'assets/world.js'])
const unexpected = (await readdir('dist', {recursive: true})).filter(file => !allowed.has(file.replaceAll('\\', '/')))
if (unexpected.length) {
  throw new Error('Unexpected files in dist. Move them out before building: ' + unexpected.join(', '))
}
await Promise.all(files.map(file => copyFile(file, 'dist/' + file)))
