import { EnvConfig } from "./environment";
import { createNetwork } from "./network";
import { createDatabase } from "./database";
import { createIamRoles } from "./iam";
import { createCompute } from "./compute";

export function createInfrastructure(config: EnvConfig) {
    const network = createNetwork(config.name);
    const db = createDatabase(config.name, network.vpc.id, network.privateSubnets.map(s => s.id), config.dbInstanceType);
    const iam = createIamRoles(config.name, db.dbSecret.arn);

    const compute = createCompute(
        config.name,
        config,
        network.vpc.id,
        network.publicSubnets.map(s => s.id),
        network.privateSubnets.map(s => s.id),
        iam.executionRole.arn,
        iam.taskRole.arn,
        db.dbSecret.arn
    );

    return {
        cloudfrontUrl: compute.cf.domainName,
        albDns: compute.alb.dnsName,
        rdsEndpoint: db.db.endpoint,
    };
}