// "Building Tiffin": the explainer series, in reading order. Each chapter
// follows the same made-up food-delivery app as it grows. A slug listed here
// before its post exists is skipped, so chapters can land one at a time.
export const series = {
  name: 'Building Tiffin',
  intro:
    'One made-up food-delivery app, from two engineers and a shared folder to an AI agent. Each chapter is the problem it hit next.',
  slugs: [
    'git-101',
    'docker-101',
    'kubernetes-101',
    'load-balancers-and-api-gateways',
    'kafka-vs-rabbitmq',
    'building-an-ai-agent-platform',
  ],
};

export function seriesIndex(slug: string) {
  return series.slugs.indexOf(slug);
}
