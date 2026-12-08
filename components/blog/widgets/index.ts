import type { ComponentType } from 'react';
import { BrokerPicker } from './BrokerPicker';
import { KafkaLog } from './KafkaLog';
import { RabbitRouter } from './RabbitRouter';
import { TangledCheckout } from './TangledCheckout';
import { GitThreeAreas } from './git/GitThreeAreas';
import { GitGraph } from './git/GitGraph';
import { GitMergeRebase } from './git/GitMergeRebase';
import { DockerLayers } from './docker/DockerLayers';
import { DockerContainers } from './docker/DockerContainers';
import { DockerIsolation } from './docker/DockerIsolation';
import { K8sSelfHealing } from './kubernetes/K8sSelfHealing';
import { K8sRollingUpdate } from './kubernetes/K8sRollingUpdate';
import { K8sScheduler } from './kubernetes/K8sScheduler';
import { RequestJourney } from './gateway/RequestJourney';
import { LbAlgorithms } from './gateway/LbAlgorithms';
import { RateLimitBucket } from './gateway/RateLimitBucket';
import { AgentRouter } from './agents/AgentRouter';
import { AgentLoop } from './agents/AgentLoop';
import { ContextBudget } from './agents/ContextBudget';
import { LethalTrifecta } from './agents/LethalTrifecta';

// Name used in a post (`{{widget:name}}`) → component.
export const widgets: Record<string, ComponentType> = {
  'tangled-checkout': TangledCheckout,
  'rabbit-router': RabbitRouter,
  'kafka-log': KafkaLog,
  'broker-picker': BrokerPicker,
  'git-three-areas': GitThreeAreas,
  'git-graph': GitGraph,
  'git-merge-rebase': GitMergeRebase,
  'docker-layers': DockerLayers,
  'docker-containers': DockerContainers,
  'docker-isolation': DockerIsolation,
  'k8s-self-healing': K8sSelfHealing,
  'k8s-rolling-update': K8sRollingUpdate,
  'k8s-scheduler': K8sScheduler,
  'request-journey': RequestJourney,
  'lb-algorithms': LbAlgorithms,
  'rate-limit-bucket': RateLimitBucket,
  'agent-router': AgentRouter,
  'agent-loop': AgentLoop,
  'context-budget': ContextBudget,
  'lethal-trifecta': LethalTrifecta,
};
