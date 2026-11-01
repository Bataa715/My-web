import * as W from './web.jsx'
import * as S from './se.jsx'

/** Диаграмын бүртгэл: id → компонент. Хичээл рүү холбох нь data/diagramMap.js-д. */
export const DIAGRAMS = {
  'client-server': W.ClientServer,
  'dom-tree': W.DomTree,
  'box-model': W.BoxModel,
  'flex-demo': W.FlexDemo,
  'event-bubble': W.EventBubble,
  'array-methods': W.ArrayMethods,
  'http-status': W.HttpStatus,
  'flask-flow': W.FlaskFlow,
  'rest-crud': W.RestCrud,
  'unit-test': W.UnitTest,
  'sdlc-cycle': S.SdlcCycle,
  'v-model': S.VModel,
  methodology: S.Methodology,
  'git-flow': S.GitFlow,
  pipeline: S.Pipeline,
  'stack-layers': S.StackLayers,
  architecture: S.Architecture,
  'variable-box': S.VariableBox,
}

export default function DiagramView({ id, props }) {
  const C = DIAGRAMS[id]
  if (!C) return null
  return <C {...(props || {})} />
}
