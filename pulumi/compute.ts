import * as aws from "@pulumi/aws";
import { EnvConfig } from "./environment";
import { Output } from "@pulumi/pulumi";

export function createCompute(
    name: string, 
    config: EnvConfig, 
    vpcId: Output<string>, 
    publicSubnets: Output<string>[], 
    privateSubnets: Output<string>[], 
    executionRoleArn: Output<string>, 
    taskRoleArn: Output<string>,
    dbSecretArn: Output<string>
) {
    const repo = new aws.ecr.Repository(`${name}-repo`, { forceDelete: true });

    const albSg = new aws.ec2.SecurityGroup(`${name}-alb-sg`, {
        vpcId,
        ingress: [{ protocol: "tcp", fromPort: 80, toPort: 80, cidrBlocks: ["0.0.0.0/0"] }],
        egress: [{ protocol: "-1", fromPort: 0, toPort: 0, cidrBlocks: ["0.0.0.0/0"] }],
    });

    const alb = new aws.lb.LoadBalancer(`${name}-alb`, {
        securityGroups: [albSg.id],
        subnets: publicSubnets,
    });

    const tg = new aws.lb.TargetGroup(`${name}-tg`, {
        port: 3000,
        protocol: "HTTP",
        targetType: "ip",
        vpcId,
        healthCheck: { path: "/api/posts" },
    });

    new aws.lb.Listener(`${name}-listener`, {
        loadBalancerArn: alb.arn,
        port: 80,
        defaultActions: [{ type: "forward", targetGroupArn: tg.arn }],
    });

    const cluster = new aws.ecs.Cluster(`${name}-cluster`);

    const taskDefinition = new aws.ecs.TaskDefinition(`${name}-task`, {
        family: `${name}-nextjs`,
        cpu: config.cpu.toString(),
        memory: config.memory.toString(),
        networkMode: "awsvpc",
        requiresCompatibilities: ["FARGATE"],
        executionRoleArn,
        taskRoleArn,
        containerDefinitions: JSON.stringify([{
            name: "nextjs",
            image: `${repo.repositoryUrl}:latest`,
            portMappings: [{ containerPort: 3000 }],
            secrets: [{ name: "DB_CREDENTIALS", valueFrom: dbSecretArn }],
        }]),
    });

    const service = new aws.ecs.Service(`${name}-service`, {
        cluster: cluster.arn,
        taskDefinition: taskDefinition.arn,
        desiredCount: config.instanceCount,
        launchType: "FARGATE",
        networkConfiguration: {
            subnets: privateSubnets,
            securityGroups: [albSg.id], // Simplified: in production, use a specific ECS SG
        },
        loadBalancers: [{ targetGroupArn: tg.arn, containerName: "nextjs", containerPort: 3000 }],
    });

    const cf = new aws.cloudfront.Distribution(`${name}-cdn`, {
        origins: [{
            domainName: alb.dnsName,
            originId: alb.name,
            customOriginConfig: {
                httpPort: 80,
                httpsPort: 443,
                originProtocolPolicy: "http-only",
                originSslProtocols: ["TLSv1.2"],
            },
        }],
        enabled: true,
        defaultCacheBehavior: {
            targetOriginId: alb.name,
            viewerProtocolPolicy: "redirect-to-https",
            allowedMethods: ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"],
            cachedMethods: ["GET", "HEAD"],
            forwardedValues: { queryString: true, cookies: { forward: "all" } },
        },
        restrictions: { geoRestriction: { restrictionType: "none" } },
        viewerCertificate: { cloudfrontDefaultCertificate: true },
    });

    return { alb, cf };
}
