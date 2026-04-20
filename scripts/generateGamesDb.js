import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const romsDir = path.join(__dirname, '../public/roms');
const outFile = path.join(__dirname, '../src/gamesDb.json');

const validExtensions = ['.nes', '.smc', '.sfc', '.gba', '.gb', '.gbc', '.md', '.bin', '.gen'];
const imageExtensions = ['.jpg', '.png', '.jpeg', '.webp'];

const gamesDb = {
  nes: [],
  snes: [],
  gba: []
};

if (fs.existsSync(romsDir)) {
  const cores = fs.readdirSync(romsDir);
  
  cores.forEach(core => {
    const corePath = path.join(romsDir, core);
    if (!fs.statSync(corePath).isDirectory()) return;
    
    if (!gamesDb[core]) {
      gamesDb[core] = [];
    }

    function findRoms(dir) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      entries.forEach(entry => {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          findRoms(fullPath);
        } else {
          const ext = path.extname(entry.name).toLowerCase();
          if (validExtensions.includes(ext)) {
            const basename = path.basename(entry.name, ext);
            
            // Check for cover image in the same directory
            let coverUrl = null;
            for (const imgExt of imageExtensions) {
               if (fs.existsSync(path.join(dir, basename + imgExt))) {
                  // Construct URL using /roms as base assumption
                  const baseDirPart = fullPath.substring(fullPath.indexOf(`${path.sep}roms${path.sep}`));
                  coverUrl = baseDirPart.replace(entry.name, basename + imgExt).replace(/\\/g, '/');
                  break;
               } else if (fs.existsSync(path.join(dir, 'cover' + imgExt))) {
                  const baseDirPart = fullPath.substring(fullPath.indexOf(`${path.sep}roms${path.sep}`));
                  coverUrl = baseDirPart.replace(entry.name, 'cover' + imgExt).replace(/\\/g, '/');
                  break;
               }
            }

            const baseDirPart = fullPath.substring(fullPath.indexOf(`${path.sep}roms${path.sep}`));
            const relativePath = baseDirPart.replace(/\\/g, '/');

            // Format label (use folder name if file is generic like game.nes, else use basename)
            gamesDb[core].push({
              id: `${core}-${basename.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
              label: basename.replace(/_/g, ' '),
              icon: '🎮', 
              file: relativePath,
              cover: coverUrl
            });
          }
        }
      });
    }

    findRoms(corePath);
  });
}

fs.writeFileSync(outFile, JSON.stringify(gamesDb, null, 2));
console.log('✅ gamesDb.json generated successfully!');
