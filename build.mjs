import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
const {outputFiles} = await build({bundle:true,minify:true,entryPoints:['main.tsx'],outdir:'output',write:false,target:['es2020','safari15'],define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline'});
const css=outputFiles.find(f=>f.path.endsWith('.css')).text;
const js=outputFiles.find(f=>f.path.endsWith('.js')).text.replace(/<\/script/gi,'<\\/script');

await writeFile('index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101624"><meta name="description" content="Practice board-game tactics through move-by-move drills in Tic-Tac-Toe, Connect Four, Battleship, Reversi and Nim, plus Monopoly tactics."><meta name="apple-mobile-web-app-title" content="Raise the BarGames">
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
<link rel="manifest" href="./manifest.webmanifest">
<title>Raise the BarGames</title><style>${css}</style></head><body><div id="root"></div><noscript>Turn on JavaScript to play the board-game drills. <span lang="de">Aktiviere JavaScript, um die Brettspielübungen zu nutzen.</span></noscript><script>${js}</script></body></html>\n`);
