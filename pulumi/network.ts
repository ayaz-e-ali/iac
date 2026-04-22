import * as aws from "@pulumi/aws";

export async function createNetwork(name: string) {
    const vpc = new aws.ec2.Vpc(`${name}-vpc`, {
        cidrBlock: "10.0.0.0/16",
        enableDnsHostnames: true,
        enableDnsSupport: true,
        tags: { Name: `${name}-vpc` },
    });

    const azs = await aws.getAvailabilityZones().then(z => z.names.slice(0, 2));

    const publicSubnets = azs.map((az, i) =>
        new aws.ec2.Subnet(`${name}-pub-${i}`, {
            vpcId: vpc.id,
            cidrBlock: `10.0.${i}.0/24`,
            availabilityZone: az,
            mapPublicIpOnLaunch: true,
            tags: { Name: `${name}-public-${az}` },
        })
    );

    const privateSubnets = azs.map((az, i) =>
        new aws.ec2.Subnet(`${name}-priv-${i}`, {
            vpcId: vpc.id,
            cidrBlock: `10.0.${i + 10}.0/24`,
            availabilityZone: az,
            tags: { Name: `${name}-private-${az}` },
        })
    );

    const igw = new aws.ec2.InternetGateway(`${name}-igw`, { vpcId: vpc.id });

    const pubRouteTable = new aws.ec2.RouteTable(`${name}-pub-rt`, {
        vpcId: vpc.id,
        routes: [{ cidrBlock: "0.0.0.0/0", gatewayId: igw.id }],
        
    });

    publicSubnets.forEach((s, i) =>
        new aws.ec2.RouteTableAssociation(`${name}-pub-rta-${i}`, {
            subnetId: s.id,
            routeTableId: pubRouteTable.id,
        })
    );

    const eip = new aws.ec2.Eip(`${name}-nat-eip`, {
        domain: "vpc",
        tags: { Name: `${name}-nat-eip` },
    });
    
    const natGw = new aws.ec2.NatGateway(`${name}-nat`, {
        subnetId: publicSubnets[0].id,
        allocationId: eip.id,
    });

    const privRouteTable = new aws.ec2.RouteTable(`${name}-priv-rt`, {
        vpcId: vpc.id,
        routes: [{ cidrBlock: "0.0.0.0/0", natGatewayId: natGw.id }],
    });

    privateSubnets.forEach((s, i) =>
        new aws.ec2.RouteTableAssociation(`${name}-priv-rta-${i}`, {
            subnetId: s.id,
            routeTableId: privRouteTable.id,
        })
    );

    return { vpc, publicSubnets, privateSubnets };
}