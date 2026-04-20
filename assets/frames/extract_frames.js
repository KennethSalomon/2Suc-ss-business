/**
 * Script d'extraction et d'optimisation des frames
 * Pré-requis: npm install fluent-ffmpeg sharp
 */
const ffmpeg = require('fluent-ffmpeg');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Configuration des chemins absolue pour éviter les erreurs de dossier
const inputVideo = path.join(__dirname, '../../video.mp4'); 
const outputDir = __dirname; // Le script est déjà dans assets/frames/
const tempDir = path.join(__dirname, 'temp_frames');

// 1. Vérifie si les images existent déjà
if (fs.existsSync(path.join(outputDir, 'frame_0001.webp'))) {
    console.log('--- Les frames sont déjà présentes au bon endroit. Abandon. ---');
    process.exit(0);
}  



if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

// 2. Nettoyage sécurisé (uniquement les images)
if (fs.existsSync(outputDir)) {
    fs.readdirSync(outputDir).forEach(f => {
        if (f.endsWith('.webp') || f.endsWith('.jpg')) {
            fs.unlinkSync(path.join(outputDir, f));
        }
    });
}

console.log('--- Frames manquantes. Début de l\'extraction ---');

ffmpeg(inputVideo)
  .on('end', async () => {
    console.log('Extraction terminée. Optimisation WebP en cours...');
    const files = fs.readdirSync(tempDir);
    
    for (const file of files) {
      const inputPath = path.join(tempDir, file);
      const outputPath = path.join(outputDir, file.replace('.jpg', '.webp'));
      
      await sharp(inputPath)
        .resize(1280, 720, { fit: 'cover' }) // 'cover' assure que l'iPhone remplit bien l'espace
        .webp({ quality: 80, effort: 6, lossless: false })
        .toFile(outputPath);
      
      fs.unlinkSync(inputPath); // Supprime le temporaire
      console.log(`Optimisé : ${file}`);
    }
    
    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
    console.log('--- Processus terminé avec succès ---');
  })
  .on('error', (err) => console.error('Erreur FFmpeg:', err))
  .output(`${tempDir}frame_%04d.jpg`)
  .run();