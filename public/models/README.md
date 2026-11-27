# Motorcycle Helmet

[Motorcycle Helmet by vinish.dev](https://vinish.dev/free-3d-models/) is licensed
under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).
The 870,752-byte `helmet.glb` retains the creator, source and license metadata
and is committed as supplied.

VANTA's presentation changes are applied at runtime. A matte black material
replaces the shell graphic and glossy clearcoat. The separate rear rating decal
is hidden. The liner, trim, plastics, strap, steel and smoked visor retain their
original materials. The hierarchy is cloned, centered and uniformly scaled for
framing. The visor gains a procedural hinge animation. The stored asset,
including its geometry, UVs, textures and original node transforms, is intact.

## Geometry and separation

The glTF 2.0 asset has no embedded animation. `Helmet` contains eight primitives
and carries the child node `Visor`, which has two primitives. All positions below
are for the original asset. Connected islands were counted by welding positions
to five decimal places for analysis only.

| Node | Material | Triangles | Islands | Separation suitability |
| --- | --- | ---: | ---: | --- |
| Helmet | Moto_Graphic | 5,686 | 1 | Shell surface can move independently. |
| Helmet | Liner | 5,671 | 1 | Visible interior lining can move as a unit. |
| Helmet | Trim | 4,220 | 5 | Move the full trim primitive or split existing islands for individual trim pieces. |
| Helmet | Black_Plastic | 3,964 | 5 | Move as a group or identify individual plastic and vent islands before splitting. |
| Helmet | Dark | 1,360 | 13 | Move as a group or identify individual dark inserts before splitting. |
| Helmet | Strap | 794 | 2 | Move both strap halves together or separate the existing islands. |
| Helmet | Steel | 384 | 1 | Move as its own hardware primitive or with the strap. |
| Helmet | Decal_R | 2 | 1 | Flat decal, hidden at runtime. |
| Visor | Black_Plastic | 760 | 3 | Keep the two side mounts and front tab with the moving visor. |
| Visor | Visor_Smoke | 2,864 | 1 | Keep the transparent shield on the moving visor node. |

The primitives have separate index and position accessors and can be moved
without cutting triangles. Their material boundaries do not guarantee closed
solids. Review exposed surfaces before authoring an exploded view. The asset
has no distinct EPS impact liner or internal ventilation channels. The visible
lining must not be labelled as EPS.

The visor export origin is offset from its hinge. The animation uses the
X-axis through the midpoint of the two mirrored side mounts. The centre is
approximately `[0, -0.00094, 0.0048]` in Visor-local metres. The position
compensation keeps that axis fixed while the visor opens to about 42 degrees
and restores the exact closed pose on reverse scroll.

Mappings are configured in `src/components/helmet/helmet-config.ts` by glTF node
name and, when needed, direct primitive material name. If the file is absent
during prerendering, or if loading or WebGL initialization fails, the hero uses
its designed placeholder. Rebuild the app when replacing the asset.
