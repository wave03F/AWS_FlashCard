import type { Topic } from '../../topics/topicTypes'
import { AI_SECURITY_TOPIC } from './aiSecurity'
import { GENAI_CONCEPTS_TOPIC } from './genaiConcepts'
import { ML_LIFECYCLE_TOPIC } from './mlLifecycle'
import { MODEL_CUSTOMIZATION_TOPIC } from './modelCustomization'
import { RESPONSIBLE_AI_TOPIC } from './responsibleAi'

/** AIF-C01 topic pages, in exam-guide domain order. */
export const AIF_TOPICS: readonly Topic[] = [
  ML_LIFECYCLE_TOPIC,
  GENAI_CONCEPTS_TOPIC,
  MODEL_CUSTOMIZATION_TOPIC,
  RESPONSIBLE_AI_TOPIC,
  AI_SECURITY_TOPIC,
]
