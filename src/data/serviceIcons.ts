// Official AWS Architecture Icons, one SVG per service id in src/assets/aws-icons.
// Services without their own icon (e.g. Security Groups, Free Tier) use the icon
// of their AWS category instead. Vite turns each file into a hashed asset URL,
// so the SVGs are fetched only when a card that shows them is rendered.

const modules = import.meta.glob<string>('../assets/aws-icons/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** Service id -> icon URL. */
export const SERVICE_ICON_URLS: ReadonlyMap<string, string> = new Map(
  Object.entries(modules).map(([path, url]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.svg'.length),
    url,
  ]),
)

/**
 * Features that have no icon of their own borrow the icon of the service they
 * belong to (AWS publishes icons per service, not per feature).
 */
const ICON_ALIASES: Readonly<Record<string, string>> = {
  'bedrock-knowledge-bases': 'bedrock',
  'bedrock-agents': 'bedrock',
  'bedrock-guardrails': 'bedrock',
  'bedrock-model-evaluation': 'bedrock',
  'bedrock-prompt-management': 'bedrock',
  'agentcore-identity': 'bedrock-agentcore',
  'agentcore-policy': 'bedrock-agentcore',
  'sagemaker-jumpstart': 'sagemaker',
  'sagemaker-canvas': 'sagemaker',
  'sagemaker-data-wrangler': 'sagemaker',
  'sagemaker-feature-store': 'sagemaker',
  'sagemaker-clarify': 'sagemaker',
  'sagemaker-model-monitor': 'sagemaker',
  'sagemaker-pipelines': 'sagemaker',
  'sagemaker-model-cards': 'sagemaker',
}

/** Icon URL for a service id, or undefined when no icon file exists. */
export function serviceIconUrl(id: string): string | undefined {
  return SERVICE_ICON_URLS.get(id) ?? SERVICE_ICON_URLS.get(ICON_ALIASES[id] ?? '')
}
