# Outfits for the 3D people

Period clothes built in headless Blender on a bare body, worn on the person's own skeleton, so every motion clip and face
expression still works. First one: `ballplayer.py`, a 1910s baseball uniform (`models/people/Ballplayer_1910.glb`).

    pip install bpy pillow            # Blender as a Python module, no GPU or window needed
    DEPS=DEPS node tools/people-pack/pack.mjs person RB/Assets/Avatars/Professions/Sports_Male_01 WORK
    CLOTH_CACHE=WORK/cloth.npz python3 tools/people-pack/outfits/ballplayer.py WORK/Sports_Male_01.glb WORK/out
    DEPS=DEPS node tools/people-pack/outfits/dress.mjs WORK/Sports_Male_01.glb WORK/out prototypes/ricks-look/models/people/NAME.glb

`Sports_Male_01` is a swimmer: a bare body to dress, with nothing modern underneath. About a minute a build; 25 s once the cloth
is cached (delete the cache after changing a garment's shape).

A new outfit is a new script beside `ballplayer.py`, using `garment.py`:
- Loose cloth: `shell()` grows it from the body, `drape()` settles it with real folds, `weights()` makes it bend with the body.
- Close layers (stockings, sleeves): `shell()` alone. Hard parts (cap, belt, soles): `loft()`, placed by casting rays at the body.
- Trim (`follow`) copies the weights of the cloth it sits on. Hats use `weights(only='Bip01_Head')`.
- The body under the clothes is deleted, so skin cannot poke through.

Things that went wrong once: rays from the waist hit the hands (cap their reach); a cuff textured by distance along the arm must be
continuous across the elbow; an under-layer that runs past the inner elbow pokes out in a crouch; cloth must be double-sided.
Check a new outfit with the bend test: `prototypes/period-clothes`, `INIT='window.BEND=1' node rend.cjs stills 0.5,1.5,...`,
then `tools/check_steady.cjs` and `tools/check_contact.cjs`.
