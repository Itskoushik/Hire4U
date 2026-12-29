import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { zipSync } from 'fflate'
const extension = new URL('../../extension/', import.meta.url)
const files = [
  'README.txt','TESTS.txt','account.js','catalog.js','celebrate.png',
  'checks.mjs','company.js','concepts.js','desk.png','evidence.js',
  'excelDesk.js','exclusions.js','history.js','icon.png','industry.js',
  'inter-license.txt','inter.woff2','logo.webp','manifest.json','match.js',
  'panel.css','panel.html','panel.js','profile.js','review.js','robot.png',
  'score.js','sheet-license.txt','sheet.js','typing.gif','workbook.js',
  'worker.js','workspace.js'
]
const entries = {}
for (const name of files) entries['Hire4U/' + name] = new Uint8Array(await readFile(new URL(name, extension)))
const manifest = JSON.parse(new TextDecoder().decode(entries['Hire4U/manifest.json']))
if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) throw new Error('Invalid extension version')
const publicDir = new URL('../public/', import.meta.url)
await mkdir(publicDir, {recursive:true})
const target = new URL('Hire4U-Chrome-v' + manifest.version + '.zip', publicDir)
await writeFile(target, zipSync(entries, {level:6}))
console.log('Packaged ' + fileURLToPath(target))
