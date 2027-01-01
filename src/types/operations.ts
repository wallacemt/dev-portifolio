export type Situation = "online" | "degraded" | "offline" | "unknown";
export type IntegrationStatus = "available" | "unavailable" | "not_configured";
export type ContainerState = "running" | "stopped" | "restarting" | "unhealthy" | "starting";
export type HealthCheck = "passing" | "failing" | "not_configured";

export interface OperationContainer { names: string[]; stackName: string | null; state: ContainerState }
export interface OperationAlert { name: string; severity: string | null; startsAt: string }

export interface Operation {
  status: Situation;
  containers: OperationContainer[];
  alerts: OperationAlert[];
  health: HealthCheck;
  missingContainers: string[];
}

export interface ProjectOperation extends Operation { id: string; title: string; stackName: string | null }
export interface StackOperation extends Operation { name: string }

export interface OperationsOverview {
  checkedAt: string;
  integrations: { infrastructure: IntegrationStatus; alertmanager: IntegrationStatus };
  projects: ProjectOperation[];
  unassignedStacks: StackOperation[];
}
