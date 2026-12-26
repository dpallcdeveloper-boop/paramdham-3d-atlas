# True 360° 3D Murti Models (`models/*.glb`)

Drop any Image-to-3D `.glb` sculpture (generated from `assets-hq/avatars/<name>.jpg` via Tripo3D, Meshy, Rodin, or Hunyuan3D) into this folder using the matching basename:

- `mahavishnu.glb`
- `brahma.glb`, `saraswati.glb`
- `vishnu.glb`, `lakshmi.glb`
- `shiva.glb`, `parvati.glb`
- `tap_rishis.glb`, `sanakadi.glb`, `dharmaraj_bhrigu.glb`
- `indra_airavata.glb`, `pitr_surya.glb`
- `atal_asura_king.glb`, `king_bali_vamana.glb`, `talatal_tripurantaka_maya.glb`
- `mahatal_naga_king.glb`, `rasatal_daitya_warriors.glb`, `patal_vasuki.glb`
- `sheshshayi_narayan.glb`

`realm-kshar-3d.js` automatically detects `./models/<name>.glb`, scales and grounds it on the lotus pedestal, and hides the 2.5D relief stele. Running `build-standalone.ps1` also embeds any `.glb` files into `Paramdham_Akshar_Kshar_3D_Atlas.html`.
