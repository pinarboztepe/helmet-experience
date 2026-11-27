# VANTA helmet asset

Place an owned or properly licensed motorcycle helmet in this directory as
`helmet.glb`. The home page checks for it while prerendering. Rebuild and include
the file in the deployed public assets when adding or replacing it. The existing
hero placeholder stays visible while the file loads, if it is absent, or if the
scene cannot render.

- Export a glTF 2.0 binary with embedded meshes and textures. The current loader
  expects an asset that does not require external Draco or KTX2 decoders. Meshopt
  support is available through Drei.
- Export the assembled helmet upright, with +Y up and the visor facing +Z. Use
  consistent units, preferably metres. Keep all geometry at the same scale and
  remove scene cameras, lights, hidden duplicates, and outlier geometry. The scene
  centers the assembled bounds and scales the longest dimension to two scene units.
- Keep the outer shell, visor, EPS liner, interior padding, ventilation components,
  and chin strap in independently transformable nodes or named groups, with
  nonoverlapping subtrees and intentional pivots. Retain the assembled transforms
  in the export. Use stable, unique node names after GLTFLoader sanitization.
- Use metallic-roughness PBR materials. Keep the shell finish, visor, padding,
  and strap on separate material assignments. Prefer embedded, appropriately sized
  textures and verify the visor's transparency and sorting in the browser.
- Populate `helmetMeshMapping` in `src/components/helmet/helmet-config.ts` from the
  loaded scene's node names. Multiple nodes can map to a part. Optional targets
  specify displacement in parent space, relative XYZ rotation in radians, and
  per-axis scale multipliers. Keep each node in one entry. Empty mappings are
  supported while the asset is being prepared.
- Check the asset on representative mobile hardware and record its source and
  redistribution rights alongside the model. Validate fit, shadowing, and the
  assembled transforms before authoring separation poses.

The scroll timeline in `HelmetExperience.tsx` owns camera and model poses.
The demand-rendered canvas stays mounted throughout the editorial chapters and
leaves the viewport at Collection. Separation defaults to zero until the real
model has been mapped and its animation targets have been authored.
