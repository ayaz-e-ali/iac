
export interface EnvConfig {
    name: string;
    instanceCount: number;
    dbInstanceType: string;
    enableAutoScaling: boolean;
    cpu: number;
    memory: number;
}

const configs: Record<string, EnvConfig> = {
    dev: {
        name: "dev",
        instanceCount: 1,
        dbInstanceType: "db.t3.micro",
        enableAutoScaling: false,
        cpu: 256,
        memory: 512,
    },
    prod: {
        name: "prod",
        instanceCount: 3,
        dbInstanceType: "db.t3.small",
        enableAutoScaling: true,
        cpu: 1024,
        memory: 2048,
    },    
};

export function getEnvConfig(stack: string): EnvConfig {
    const config = configs[stack];
    if (!config) {
        throw new Error(`Config for stack ${stack} not found.`);
    }
    return config;
}