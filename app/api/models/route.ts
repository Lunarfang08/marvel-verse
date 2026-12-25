import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Scans public/models/ and returns all custom .glb/.gltf filenames (excluding base-hero.glb). */
export async function GET() {
  try {
    const dir = path.join(process.cwd(), 'public', 'models');
    const entries = await readdir(dir);
    const files = entries.filter(f => /\.(glb|gltf)$/i.test(f) && f.toLowerCase() !== 'base-hero.glb');
    return NextResponse.json({ files });
  } catch {
    return NextResponse.json({ files: [] });
  }
}
