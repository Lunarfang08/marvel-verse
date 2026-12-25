# Character GLB assets

Drop validated Blender exports (`.glb`, glTF 2.0) in this folder. The viewer picks them up automatically:

- `<character-id>-<suit-id>.glb` for one exact suit, such as `peter-parker-classic.glb`
- `<character-id>.glb` for all suits of that character, such as `peter-parker.glb`

Exact suit files take precedence over a character file. If neither exists, the viewer uses `base-hero.glb` and applies the suit's colors, gear, and proportions.

Before adding assets, run `npm run models:check`. It checks the GLB container and verifies that each file contains glTF 2.0 scene nodes and meshes. It does not certify model identity, rig compatibility, visual quality, or usage rights; keep the creator, source URL, and license with every downloaded asset.

For each phase, add a short source record here with the character/suit filename, creator, source page, license, and required credit. Sketchfab downloads require a signed-in account and its authenticated download API; public model pages alone do not provide the GLB archive.

## Phase 1 assets

- `miles-morales-classic.glb` — “Miles Morales - Blender Cycles with Rig” by Darth Iron, downloaded from [Sketchfab](https://sketchfab.com/3d-models/miles-morales-blender-cycles-with-rig-5d812244f02c402ba7d0747338d2183e). Licensed CC BY 4.0; credit the creator and link the license. Model page identifies it as a Blender Rigify rig. The app uses it for Miles's classic suit.
- Spider-Armor MK IV reference art is user-provided at `public/suits/peter-parker/spider-armor-mk4.jpeg`; no third-party model has been assigned to that suit yet.
