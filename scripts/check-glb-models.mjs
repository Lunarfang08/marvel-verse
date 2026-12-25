import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modelDir = path.join(root, 'public', 'models');
const files = (await readdir(modelDir)).filter(name => name.toLowerCase().endsWith('.glb')).sort();

if (!files.length) {
  console.error('No .glb files found in public/models.');
  process.exitCode = 1;
} else {
  let failures = 0;
  for (const name of files) {
    const fullPath = path.join(modelDir, name);
    const data = await readFile(fullPath);
    let issue = '';

    if (data.length < 20) issue = 'file is too short to be a GLB';
    else if (data.toString('ascii', 0, 4) !== 'glTF') issue = 'missing GLB magic header';
    else if (data.readUInt32LE(4) !== 2) issue = `unsupported GLB version ${data.readUInt32LE(4)}`;
    else if (data.readUInt32LE(8) !== data.length) issue = `header length ${data.readUInt32LE(8)} does not match file length ${data.length}`;
    else {
      const jsonLength = data.readUInt32LE(12);
      const chunkType = data.toString('ascii', 16, 20);
      if (chunkType !== 'JSON') issue = 'first GLB chunk is not JSON';
      else if (20 + jsonLength > data.length) issue = 'JSON chunk extends past end of file';
      else {
        try {
          const gltf = JSON.parse(data.toString('utf8', 20, 20 + jsonLength));
          if (gltf.asset?.version !== '2.0') issue = 'glTF asset.version is not 2.0';
          else if (!Array.isArray(gltf.nodes) || !gltf.nodes.length) issue = 'model has no scene nodes';
          else if (!Array.isArray(gltf.meshes) || !gltf.meshes.length) issue = 'model has no meshes';
        } catch {
          issue = 'invalid JSON chunk';
        }
      }
    }

    if (issue) {
      failures += 1;
      console.error(`FAIL  ${name}: ${issue}`);
    } else {
      const custom = name.toLowerCase() !== 'base-hero.glb';
      console.log(`${custom ? 'OK    ' : 'BASE  '}${name} (${(data.length / 1024 / 1024).toFixed(2)} MB)`);
    }
  }

  if (failures) {
    console.error(`\n${failures} invalid GLB file(s).`);
    process.exitCode = 1;
  } else {
    console.log(`\n${files.length} valid GLB file(s). Custom files use <character-id>-<suit-id>.glb or <character-id>.glb.`);
  }
}
