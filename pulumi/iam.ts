import * as aws from "@pulumi/aws";
import { Output } from "@pulumi/pulumi";

export function createIamRoles(name: string, secretArn: Output<string>) {
    const executionRole = new aws.iam.Role(`${name}-exec-role`, {
        assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({ Service: "ecs-tasks.amazonaws.com" }),
    });

    new aws.iam.RolePolicyAttachment(`${name}-exec-policy`, {
        role: executionRole.name,
        policyArn: "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy",
    });

    const taskRole = new aws.iam.Role(`${name}-task-role`, {
        assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({ Service: "ecs-tasks.amazonaws.com" }),
    });

    new aws.iam.RolePolicy(`${name}-task-permissions`, {
        role: taskRole.name,
        policy: {
            Version: "2012-10-17",
            Statement: [
                { Action: ["secretsmanager:GetSecretValue"], Effect: "Allow", Resource: [secretArn] },
            ],
        },
    });

    return { executionRole, taskRole };
}
