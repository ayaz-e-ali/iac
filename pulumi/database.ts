import * as aws from "@pulumi/aws";
import { Output } from "@pulumi/pulumi";
import * as random from "@pulumi/random";

export function createDatabase(name: string, vpcId: Output<string>, subnetIds: Output<string>[], instanceType: string) {
    const password = new random.RandomPassword(`${name}-db-pass`, { length: 16, special: false });

    const dbSecret = new aws.secretsmanager.Secret(`${name}-db-secret`);
    new aws.secretsmanager.SecretVersion(`${name}-db-secret-val`, {
        secretId: dbSecret.id,
        secretString: password.result.apply(p => JSON.stringify({ username: "postgres", password: p })),
    });

    const dbSg = new aws.ec2.SecurityGroup(`${name}-db-sg`, {
        vpcId,
        ingress: [{ protocol: "tcp", fromPort: 5432, toPort: 5432, cidrBlocks: ["10.0.0.0/16"] }],
    });

    const dbSubnetGroup = new aws.rds.SubnetGroup(`${name}-db-sn`, {
        subnetIds: subnetIds,
        tags: { Name: `${name}-db-subnet-group` },
    });

    const db = new aws.rds.Instance(`${name}-db`, {
        engine: "postgres",
        instanceClass: instanceType,
        allocatedStorage: 20,
        dbSubnetGroupName: dbSubnetGroup.name,
        vpcSecurityGroupIds: [dbSg.id],
        username: "postgres",
        password: password.result,
        skipFinalSnapshot: true,
    });

    return { db, dbSecret };
}