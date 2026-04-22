import * as pulumi from "@pulumi/pulumi";
import { getEnvConfig } from "./environment";
import { createInfrastructure } from "./infra";

const stack = pulumi.getStack();
const config = getEnvConfig(stack);

const infra = createInfrastructure(config);