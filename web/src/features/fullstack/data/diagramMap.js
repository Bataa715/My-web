// Хичээл → диаграм. `after` = аль section-ий ДАРАА гарахыг заана (-1 = lead догол мөрийн дараа).
// Нэмэлтээр teach.sections[i].diagram = 'id' (эсвэл { id, props }) гэж шууд зааж болно.
export const DIAGRAM_MAP = {
  u2l2: [{ id: 'sdlc-cycle', after: -1 }],
  u5l2: [{ id: 'v-model', after: 0 }],
  u5l3: [{ id: 'methodology', props: { mode: 'agile' }, after: 0 }],
  u5l4: [{ id: 'methodology', after: -1 }],
  u7l1: [{ id: 'client-server', after: -1 }],
  u9l1: [{ id: 'git-flow', after: 0 }],
  u9l2: [{ id: 'pipeline', after: 0 }],
  u10l2: [{ id: 'stack-layers', after: 0 }],
  u15l2: [{ id: 'architecture', after: 0 }],
  u16l1: [{ id: 'pipeline', props: { mode: 'env' }, after: 0 }],
}
