/* Original practice scenarios. Linked AWS documentation supports the technical concepts. */
(() => {
  const docs = {
    ec2: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/',
    asg: 'https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html',
    s3: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html',
    tiers: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html',
    efs: 'https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html',
    rds: 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html',
    dynamo: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html',
    vpc: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
    sg: 'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html',
    iam: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html',
    kms: 'https://docs.aws.amazon.com/kms/latest/developerguide/overview.html',
    sqs: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html',
    lambda: 'https://docs.aws.amazon.com/lambda/latest/dg/welcome.html',
    route53: 'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html',
    cloudfront: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html',
    costs: 'https://docs.aws.amazon.com/cost-management/latest/userguide/what-is-costmanagement.html'
  };
  function q(id, topic, domain, stem, options, correct, key, trap, doc) {
    return { id, topic, domain, stem, options: options.map(([text, why], i) => ({id:String.fromCharCode(65+i),text,why})), correct:correct.map(i=>String.fromCharCode(65+i)), analysis:{g:key,y:trap,r:'This background detail adds context but does not change the architecture decision.'}, source:docs[doc] || doc };
  }
  const questions = [
    q('CMP01','compute','performance','A media company runs a rendering service. <r>The design team works from a recently renovated office.</r> Jobs are <g>independent, CPU-intensive tasks that can restart from checkpoints</g>. <y>The workload currently uses On-Demand EC2 instances.</y> Which change will reduce compute costs the MOST?',[
      ['Move the workers to Spot Instances with interruption handling.','Spot capacity is discounted and suits restartable work; checkpointing limits lost progress.'],
      ['Purchase Dedicated Hosts for every worker.','Dedicated Hosts address host-level licensing and isolation, not the lowest price for interruptible jobs.'],
      ['Move every worker to a larger On-Demand instance.','A larger instance does not exploit the ability to tolerate interruption.'],
      ['Purchase a Capacity Reservation without a discount plan.','A Capacity Reservation guarantees capacity but does not by itself discount On-Demand usage.']
    ],[0],'Restartable work and minimizing cost point to Spot capacity.','The existing purchasing model is context, not a constraint that requires keeping On-Demand.','ec2'),
    q('CMP02','compute','resilience','A retailer serves a stateless web application. <y>All current instances run in one Availability Zone.</y> The service must <g>remain available if an Availability Zone fails and automatically replace unhealthy instances</g>. <r>The site uses the company’s blue brand palette.</r> Which TWO actions meet these requirements?',[
      ['Place an Application Load Balancer across at least two Availability Zones.','A multi-AZ ALB distributes requests to healthy targets in surviving zones.'],
      ['Use an Auto Scaling group spanning the zones with load balancer health checks.','The group maintains capacity across zones and can replace targets marked unhealthy by the ALB.'],
      ['Assign an Elastic IP address to each instance.','Stable public addresses do not provide automatic replacement or multi-AZ request distribution.'],
      ['Create a larger instance in the existing zone.','Scaling up inside one zone leaves the same zone-failure exposure.'],
      ['Disable health checks to prevent instance termination.','Disabling health evaluation prevents the requested unhealthy-instance replacement.']
    ],[0,1],'Separate failure domains and automatic health-based replacement are both required.','The current single-AZ deployment is a problem to fix, not a restriction.','asg'),
    q('CMP03','compute','performance','A distributed analytics application runs on EC2. <r>Its reports are presented at a monthly meeting.</r> Workers need <g>the lowest possible network latency and high throughput between instances in one Availability Zone</g>. <y>Cross-zone fault tolerance is not required for this job.</y> Which placement strategy is appropriate?',[
      ['A spread placement group across three zones.','Spread placement separates hardware and supports fault isolation rather than close network proximity.'],
      ['A cluster placement group in one zone.','Cluster placement packs instances close together to support low-latency, high-throughput networking.'],
      ['A partition placement group across zones.','Partitions isolate sets of instances for distributed systems; this does not target the lowest inter-instance latency.'],
      ['A Dedicated Host in each Region.','Geographic separation adds latency and does not meet the single-zone proximity objective.']
    ],[1],'The explicit low-latency, single-AZ requirement identifies cluster placement.','Do not choose a multi-zone design when this workload explicitly prioritizes local network performance.','ec2'),
    q('CMP04','compute','security','An EC2 application reads objects from one S3 bucket. <y>A developer proposes storing an IAM user’s access keys in the application configuration.</y> The design must <g>use automatically rotated temporary credentials and grant only the required bucket access</g>. <r>The application is written by a five-person team.</r> What should the architect do?',[
      ['Attach an IAM role through an instance profile with a scoped S3 policy.','The role provides automatically rotated temporary credentials; its policy can restrict bucket and object actions.'],
      ['Store an administrator access key in an environment variable.','These are long-lived, overprivileged credentials and do not satisfy automatic rotation or least privilege.'],
      ['Make the bucket public and remove credentials.','Public access exposes objects instead of granting scoped application access.'],
      ['Embed an access key in the AMI and rotate the AMI yearly.','Embedded long-lived keys do not meet the temporary credential requirement.']
    ],[0],'Temporary credentials and least privilege point to an EC2 instance role.','A proposed solution in a stem can be the insecure design you need to replace.','iam'),
    q('CMP05','compute','performance','A company hosts containerized APIs. <r>Its engineering group holds weekly planning sessions.</r> It needs <g>to run containers without provisioning, patching, or managing EC2 worker nodes</g>. <y>The containers already use standard Docker images.</y> Which option has the least infrastructure management?',[
      ['Amazon ECS services using the Fargate launch type.','Fargate runs containers while AWS manages the underlying compute infrastructure.'],
      ['Amazon ECS with a self-managed EC2 capacity provider.','The team remains responsible for the EC2 capacity and its operating-system lifecycle.'],
      ['Docker installed on a single EC2 instance.','This requires instance management and introduces a single-host dependency.'],
      ['A fleet of Dedicated Hosts running containers.','Host ownership increases infrastructure administration rather than removing it.']
    ],[0],'The decisive constraint is avoiding worker-node management.','Docker image compatibility alone does not imply that EC2 hosts must be managed by the team.','https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html'),
    q('CMP06','compute','resilience','A web application stores user sessions in EC2 instance memory. <y>The load balancer has sticky sessions enabled.</y> The company must <g>preserve active sessions when instances are replaced by Auto Scaling</g>. <r>The login page was redesigned last quarter.</r> Which design best meets this requirement?',[
      ['Increase the load balancer’s stickiness duration.','Stickiness routes to the same healthy target but cannot recover memory from a terminated instance.'],
      ['Use a shared external session store such as ElastiCache with appropriate replication.','Externalizing state allows replacement web instances to retrieve sessions; replication improves store availability.'],
      ['Use only larger instances and disable scale-in.','This does not preserve state during failures or routine replacement.'],
      ['Store sessions on each instance’s instance-store volume.','Instance-store data is tied to the host and does not survive instance termination.']
    ],[1],'Sessions must outlive the individual web instance.','Sticky sessions are routing behavior, not durable shared session storage.','https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html'),
    q('CMP07','compute','performance','An application has a predictable traffic spike every weekday at 09:00. <r>The company’s staff meeting starts at 09:30.</r> <y>Reactive CPU-based scaling starts adding instances only after latency rises.</y> The team needs <g>capacity ready before the known traffic spike</g>. What should it configure?',[
      ['Scheduled scaling to raise desired capacity before 09:00.','Scheduled scaling provisions capacity in advance of a predictable time-based increase.'],
      ['A higher target CPU utilization.','A higher CPU target generally delays scale-out further.'],
      ['A longer instance warmup period as the only change.','Warmup tuning does not schedule capacity before predictable demand.'],
      ['An S3 lifecycle rule.','Storage lifecycle transitions do not scale an EC2 application.']
    ],[0],'Known timing and pre-provisioned capacity favor scheduled scaling.','CPU scaling is valid for variable demand, but its reactive timing is the issue here.','asg'),
    q('CMP08','compute','security','Operators currently connect to EC2 using SSH. <y>The instances do not need public inbound application traffic.</y> Security requires <g>administrative shell access without inbound SSH rules or public IP addresses</g>. <r>The operations team recently changed its on-call rota.</r> What should be implemented?',[
      ['AWS Systems Manager Session Manager with an instance role and required endpoint connectivity.','Session Manager uses agent-initiated connectivity and IAM authorization without opening inbound SSH.'],
      ['Open TCP port 22 to the entire internet.','This creates the inbound exposure the requirement explicitly excludes.'],
      ['Assign public Elastic IPs and use SSH keys.','This still relies on public addressing and inbound SSH.'],
      ['Disable all outbound connectivity and use Session Manager without endpoints.','The agent must reach required Systems Manager services, through endpoints or other supported connectivity.']
    ],[0],'No public IPs and no inbound SSH identify Session Manager with service connectivity.','Private instances can still be administered; the management connection is initiated outbound.','https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html'),
    q('STO01','storage','cost','A laboratory stores experiment records in S3. <r>The lab has operated for 20 years.</r> Records must be retained for seven years, are <g>almost never read, and can take up to 48 hours to retrieve</g>. <y>The records must remain highly durable.</y> Which storage class generally provides the lowest storage cost?',[
      ['S3 Standard.','Standard optimizes frequent access and costs more to store long-lived, rarely accessed archives.'],
      ['S3 Glacier Deep Archive.','Deep Archive is designed for long-term, rarely accessed data with hours-long restoration; its bulk retrieval fits 48 hours.'],
      ['S3 Express One Zone.','This targets frequent low-latency access, not economical long-term archives.'],
      ['S3 Glacier Instant Retrieval.','Instant access has a higher storage cost and is unnecessary when a long restore is acceptable.']
    ],[1],'Rare access plus a 48-hour retrieval allowance makes Deep Archive appropriate.','High durability does not require the S3 Standard access tier.','tiers'),
    q('STO02','storage','performance','A Linux application runs on EC2 instances across two Availability Zones. <y>Each instance currently has its own EBS volume.</y> It needs <g>a shared, concurrently accessible POSIX file system that scales without manual capacity provisioning</g>. <r>The release is named after a mountain.</r> Which service should be used?',[
      ['Regional Amazon EFS mounted by the instances.','Regional EFS provides elastic NFS file storage accessible from multiple AZs.'],
      ['One ordinary EBS volume attached to every instance across both zones.','EBS volumes are AZ-scoped; this does not provide a shared cross-AZ file system.'],
      ['S3 accessed as a native POSIX file system.','S3 is object storage and does not natively provide POSIX file-system semantics.'],
      ['Independent instance-store volumes.','Local ephemeral disks neither share data across instances nor provide persistent cross-AZ storage.']
    ],[0],'Shared POSIX access across zones and elastic capacity identify Regional EFS.','Familiarity with EBS should not override its AZ scope and block-storage model.','efs'),
    q('STO03','storage','security','A financial firm archives compliance records in S3. <r>The records are exported by an overnight process.</r> Auditors require <g>that no user, including the root user, can delete or shorten retention for protected object versions during a fixed retention period</g>. <y>Bucket versioning is already enabled.</y> Which configuration meets the requirement?',[
      ['S3 Object Lock in compliance mode with the required retention period.','Compliance mode prevents deletion and retention reduction for protected versions, including by the account root user.'],
      ['S3 Object Lock in governance mode with bypass permission for administrators.','Authorized users can bypass governance retention, violating the no-user exception requirement.'],
      ['Versioning without Object Lock.','Versioning preserves versions but does not prevent authorized permanent version deletion.'],
      ['A lifecycle rule that expires all objects after one day.','Expiration does not enforce the required immutable retention protection.']
    ],[0],'An immutable period with no administrative bypass requires compliance mode.','Versioning is necessary for Object Lock but does not itself enforce write-once retention.','https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html'),
    q('STO04','storage','cost','A publishing company stores large objects in S3. <y>Different objects become popular at unpredictable times.</y> The team needs <g>automatic cost optimization as access patterns change while retaining millisecond access in the selected tiers</g>. <r>The editorial team publishes a weekly newsletter.</r> What is the best fit?',[
      ['S3 Intelligent-Tiering with optional archive tiers disabled.','Intelligent-Tiering automatically moves objects among access tiers; the standard automatic tiers retain millisecond access.'],
      ['Move every object to Glacier Deep Archive immediately.','Deep Archive requires restoration and does not preserve millisecond access.'],
      ['Move all objects to One Zone-IA after exactly one day.','A fixed transition does not adapt to unpredictable access and changes resilience.'],
      ['Keep all objects in Standard indefinitely without analysis.','This provides access but does not automatically reduce cost for colder objects.']
    ],[0],'Changing access and automatic optimization identify Intelligent-Tiering; disable asynchronous archive tiers.','Unpredictable popularity makes a fixed age-based assumption unreliable.','tiers'),
    q('STO05','storage','resilience','An application overwrites S3 configuration objects. <r>The team uses a green logo.</r> It must <g>recover previous object values after accidental overwrites or delete-marker creation</g>. <y>Replication to another Region is not required.</y> Which feature most directly meets the requirement?',[
      ['Enable S3 Versioning.','Versioning preserves earlier versions and supports recovery from overwrites and ordinary delete markers.'],
      ['Enable Transfer Acceleration.','Transfer Acceleration optimizes transfers, not version recovery.'],
      ['Enable only server-side encryption.','Encryption protects confidentiality but does not retain overwritten values.'],
      ['Use a bucket policy that permits all deletes.','Permissive access does not create recovery copies.']
    ],[0],'Previous values and accidental overwrite recovery point to versioning.','Disaster recovery across Regions is a different requirement and is explicitly unnecessary.','s3'),
    q('STO06','storage','security','A company distributes private S3 documents to customers. <y>Customers do not have IAM users.</y> They need <g>temporary download access to an individual object without making the bucket public</g>. <r>Customer support operates on weekdays.</r> Which solution is simplest?',[
      ['Generate a time-limited S3 presigned URL using an authorized principal.','A presigned URL delegates limited-time access to a specific operation and object without public bucket access.'],
      ['Grant public read access to the bucket.','Public access is not limited to the intended object recipient or temporary window.'],
      ['Send the application’s permanent access key to each customer.','Sharing permanent credentials exposes broader permissions and is unnecessary.'],
      ['Enable S3 static website hosting to bypass authorization.','Website hosting is not a private temporary object authorization mechanism.']
    ],[0],'A temporary, per-object download without IAM accounts identifies a presigned URL.','Customers do not need IAM users to use a URL signed by an authorized principal.','https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html'),
    q('STO07','storage','performance','A Windows application needs shared storage. <r>Its help desk uses a ticketing portal.</r> The application requires <g>SMB access, Windows file permissions, and integration with Microsoft Active Directory</g>. <y>Rewriting the application to use object APIs is not permitted.</y> Which managed storage service is appropriate?',[
      ['Amazon FSx for Windows File Server.','FSx for Windows provides managed SMB storage with Windows features and Active Directory integration.'],
      ['Amazon EFS as a native SMB server.','EFS provides NFS, not native Windows SMB file shares.'],
      ['Amazon S3 with application code rewritten for object access.','This changes the access model and violates the no-rewrite constraint.'],
      ['An EBS volume directly mounted across every Windows instance in different zones.','EBS is AZ-scoped block storage and is not a managed shared SMB service.']
    ],[0],'SMB and Windows directory integration are the decisive service requirements.','The no-rewrite condition rules out treating object storage as an interchangeable file share.','https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html'),
    q('STO08','storage','security','A website serves private S3 content through CloudFront. <y>The bucket was previously accessible through public object URLs.</y> The company must <g>block direct public S3 access while permitting the CloudFront distribution to read the objects</g>. <r>The website has a new landing-page illustration.</r> Which TWO changes should be made?',[
      ['Configure CloudFront Origin Access Control for the S3 origin.','OAC signs origin requests so the distribution can securely access a private S3 origin.'],
      ['Use a bucket policy scoped to the distribution and enable S3 Block Public Access.','The policy permits the intended distribution while public access remains blocked.'],
      ['Make the bucket public and rely on an obscure object prefix.','An obscure key is not access control and leaves direct public access possible.'],
      ['Use the S3 website endpoint as an OAC-enabled origin.','OAC is for supported S3 bucket origins; S3 website endpoints are custom origins and do not support OAC.'],
      ['Give every website visitor an IAM administrator policy.','This is unnecessary and dangerously exceeds the access requirement.']
    ],[0,1],'The origin must be private and authorize the specific distribution.','Previously public object URLs are the exposure to remove, not a requirement to preserve.','https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html'),
    q('DB01','databases','resilience','A company uses an RDS for PostgreSQL database. <y>Its workload is primarily writes and read scaling is not a concern.</y> The requirement is <g>automatic failover if the primary database instance or its Availability Zone fails</g>. <r>The finance team reviews reports every Monday.</r> Which choice meets this with minimal application changes?',[
      ['Use an RDS Multi-AZ DB instance deployment.','A synchronous standby in another AZ supports managed failover without requiring application-managed replication.'],
      ['Create only an asynchronous read replica and leave failover manual.','A manually promoted replica does not provide the requested automatic Multi-AZ failover behavior.'],
      ['Take a snapshot once per month.','Snapshots support restoration, not automatic failover with minimal interruption.'],
      ['Increase the primary instance’s storage capacity.','More storage does not remove the primary instance or zone as a failure point.']
    ],[0],'Automatic database failover across AZs identifies Multi-AZ.','Read replicas are tempting, but read scaling is not the objective.','rds'),
    q('DB02','databases','performance','An RDS for MySQL application has heavy reporting queries. <r>The reports use the company’s standard template.</r> The team must <g>offload read-only queries from the primary database; some replication lag is acceptable</g>. <y>The database already uses a Multi-AZ DB instance deployment with one standby.</y> What should it add?',[
      ['A read replica and route reporting queries to its endpoint.','Read replicas offload read traffic; asynchronous replication is acceptable under the stated lag allowance.'],
      ['Route reports to the existing single Multi-AZ standby.','A standby in a Multi-AZ DB instance deployment does not serve read traffic.'],
      ['Disable automated backups.','This does not provide separate read capacity and reduces recovery protection.'],
      ['Route all reporting writes to an S3 bucket.','Changing storage does not transparently execute the existing relational read queries.']
    ],[0],'Read offloading with acceptable lag identifies a read replica.','The exact deployment matters: a single Multi-AZ standby cannot be used as a read endpoint.','rds'),
    q('DB03','databases','performance','A gaming application stores player profiles by player ID. <y>Traffic can jump from almost zero to thousands of requests per second.</y> It needs <g>a managed key-value database with single-digit millisecond response times and no relational joins</g>. <r>The game features a fictional island.</r> Which option best fits?',[
      ['DynamoDB with on-demand capacity, designed within its scaling and partition limits.','DynamoDB is a managed key-value database; on-demand suits variable request volume without provisioned-capacity planning.'],
      ['A single self-managed MySQL instance without scaling.','This adds instance administration and creates a fixed capacity limit.'],
      ['S3 Glacier Deep Archive.','An archival object tier cannot meet interactive millisecond key-value requests.'],
      ['Amazon Redshift as the transactional profile store.','Redshift targets analytical warehousing rather than low-latency per-key transactional traffic.']
    ],[0],'Key-based access and millisecond latency favor DynamoDB.','Variable traffic favors on-demand, but does not remove service quotas or partition design requirements.','dynamo'),
    q('DB04','databases','resilience','A global application stores shopping carts in DynamoDB. <r>The storefront’s illustrations change seasonally.</r> It needs <g>local reads and writes in multiple AWS Regions with managed multi-Region replication</g>. <y>The application can tolerate eventual convergence between Regions.</y> What should be used?',[
      ['DynamoDB global tables with multi-Region eventual consistency.','Global tables support multi-active regional replicas and managed replication; eventual convergence matches this configuration.'],
      ['One DynamoDB table accessed remotely from every Region.','A single regional table does not provide local regional writes or multi-Region replication.'],
      ['Only DynamoDB point-in-time recovery.','PITR restores a table to an earlier time; it is not active multi-Region replication.'],
      ['An S3 lifecycle policy.','Object lifecycle management does not replicate a DynamoDB transactional data model.']
    ],[0],'Local writes in multiple Regions require a multi-active data solution.','The eventual convergence allowance makes eventual-consistency global tables suitable; do not assume immediate global consistency.','https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html'),
    q('DB05','databases','performance','A product catalog repeatedly executes the same expensive read queries. <y>The catalog tolerates briefly stale results.</y> The team needs <g>lower read latency and fewer database reads with minimal database restructuring</g>. <r>The company sells office supplies.</r> Which architecture is appropriate?',[
      ['An ElastiCache cache-aside layer with an explicit expiration and invalidation strategy.','Caching repeated reads reduces database load and latency; expiry or invalidation bounds staleness.'],
      ['Run every query twice on the primary.','Duplicate queries increase load and do not lower latency.'],
      ['Disable all database indexes.','Removing useful indexes typically increases query cost and latency.'],
      ['Use only additional database snapshots.','Snapshots are recovery artifacts and do not answer live low-latency reads.']
    ],[0],'Repeated reads plus acceptable bounded staleness identify caching.','Stale results are explicitly acceptable, so strong freshness is not a reason to reject a cache.','https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html'),
    q('DB06','databases','resilience','A developer accidentally deletes items in a DynamoDB table. <r>The incident happens during a routine afternoon release.</r> The team wants <g>recovery to a chosen second within the preceding 35 days</g>. <y>A new restored table and application cutover are acceptable.</y> What should have been enabled before the incident?',[
      ['DynamoDB point-in-time recovery.','PITR continuously protects table data and restores to a new table at a selected point within its recovery window.'],
      ['DynamoDB TTL.','TTL automatically expires items; it does not provide historical table recovery.'],
      ['A global secondary index only.','Indexes reflect table changes and do not provide point-in-time backup recovery.'],
      ['A DAX cluster only.','A cache is not a historical backup or a point-in-time restore mechanism.']
    ],[0],'A second-level historical restore within 35 days identifies PITR.','A restored table has a new identity; the scenario explicitly permits the cutover.','https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery.html'),
    q('DB07','databases','security','An application connects to RDS using a password embedded in its source code. <y>The team can update the application to retrieve a secret at runtime.</y> Security requires <g>centralized credential storage and scheduled automatic password rotation</g>. <r>The repository has recently changed its naming convention.</r> Which service is most appropriate?',[
      ['Store the credential in AWS Secrets Manager and configure supported RDS rotation.','Secrets Manager stores credentials and supports automated database credential rotation when configured.'],
      ['Grant the application role scoped permission to retrieve the required secret at runtime.','The application needs authorized runtime access to the current secret so it can use rotated credentials.'],
      ['A plaintext parameter committed beside the source code.','A plaintext repository file is neither secure centralized storage nor automatic rotation.'],
      ['An S3 public object containing the password.','Public storage exposes the credential and provides no rotation workflow.'],
      ['An IAM group named after the database.','A group is a permissions collection for IAM users, not a password storage or rotation service.']
    ],[0,1],'Managed storage, configured rotation, and scoped runtime access work together.','Runtime retrieval is feasible here, so embedded passwords are not a fixed application constraint.','https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html'),
    q('DB08','databases','performance','A Lambda application uses a relational database. <y>Each invocation currently opens its own new database connection.</y> Bursts create <g>too many short-lived connections; the team needs managed connection pooling without replacing the database engine</g>. <r>The application sends invoices with a new logo.</r> Which service should it introduce?',[
      ['Amazon RDS Proxy.','RDS Proxy pools and shares database connections, helping manage connection bursts from applications such as Lambda.'],
      ['Amazon CloudFront.','A content delivery network does not pool relational database connections.'],
      ['An additional S3 bucket.','Object storage is not a connection pool for the existing relational database.'],
      ['A Route 53 geolocation policy.','DNS routing chooses endpoints; it does not reuse database sessions.']
    ],[0],'Connection pooling while preserving the relational engine points to RDS Proxy.','The problem is connection churn, not necessarily a need to replace the database.','https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html'),
    q('NET01','networking','security','EC2 instances in a private subnet read S3 objects. <r>The project is tracked in a quarterly spreadsheet.</r> The design must <g>reach S3 privately without a NAT gateway or internet gateway, using the lowest endpoint infrastructure cost</g>. <y>Both the bucket and the instances are in the same Region.</y> What should be configured?',[
      ['An S3 gateway VPC endpoint associated with the subnet route table.','Gateway endpoints provide private S3 routing without a NAT gateway and have no endpoint hourly charge.'],
      ['A public NAT gateway and an internet gateway.','This uses the components the requirement explicitly excludes.'],
      ['An Elastic IP on each instance.','Public addresses do not provide the required private service path.'],
      ['Only a Route 53 private hosted zone for amazonaws.com.','DNS configuration alone does not establish the required network route to S3.']
    ],[0],'Private S3 access without NAT and minimal endpoint cost identifies a gateway endpoint.','Same-Region access matches the gateway endpoint scope; do not assume cross-Region routing is required.','https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html'),
    q('NET02','networking','resilience','Private EC2 instances in two Availability Zones need outbound internet access. <y>A single NAT gateway currently serves both zones.</y> The team must <g>avoid losing all outbound access when either Availability Zone fails</g>. <r>The company has recently hired a network engineer.</r> What should it do?',[
      ['Deploy a NAT gateway in each zone and route each private subnet to its same-zone NAT gateway.','Per-zone NAT gateways remove the shared single-zone dependency for surviving-zone outbound access.'],
      ['Create a second route to the same existing NAT gateway.','Both routes still depend on the same zonal gateway.'],
      ['Move the single NAT gateway to another zone each week.','Moving the dependency does not make the architecture resilient to a zone failure.'],
      ['Associate a security group with the NAT gateway.','NAT gateways do not support security group association; this would not provide zonal redundancy.']
    ],[0],'Survival of either zone requires independent egress paths in both zones.','A NAT gateway is redundant within its AZ but does not remove a cross-AZ dependency on that AZ.','https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html'),
    q('NET03','networking','security','An application has an ALB and EC2 targets in separate security groups. <r>The team names servers after planets.</r> The instances must <g>accept application-port connections only from the ALB</g>. <y>The ALB’s IP addresses can change.</y> Which inbound rule should be configured on the instance security group?',[
      ['Allow inbound application-port traffic on the targets from the ALB’s security group.','Referencing the ALB security group permits the intended source without tracking changing ALB IPs.'],
      ['Allow outbound application-port traffic from the ALB security group to the targets’ security group.','When the ALB has no existing outbound allows, this permits it to connect to the application targets.'],
      ['Allow the application port from 0.0.0.0/0.','This allows connections from any IPv4 source that has a network path, exceeding the restriction.'],
      ['Allow the application port from a list of current ALB public IPs.','Those addresses can change and are not the correct durable identity for ALB-to-target access.'],
      ['Deny all traffic from the ALB security group.','Security groups contain allow rules, and blocking the ALB would prevent legitimate requests.']
    ],[0,1],'Target inbound and ALB outbound rules must both permit the intended application connection.','Changing IPs are a clue to use security group identity rather than a hand-maintained address list.','sg'),
    q('NET04','networking','performance','A web service uses HTTP requests. <y>Several microservices share the same hostname.</y> The architecture needs <g>routing by URL path, such as /orders and /payments, to different target groups</g>. <r>The product team reviews its roadmap on Fridays.</r> Which load balancer should be used?',[
      ['An Application Load Balancer with listener rules.','ALB supports layer-7 host and path conditions and forwarding to different target groups.'],
      ['A Network Load Balancer with TCP routing only.','TCP-level NLB routing does not inspect HTTP URL paths for listener rule decisions.'],
      ['A Gateway Load Balancer for appliance traffic.','GWLB is designed for network virtual appliances rather than HTTP path routing.'],
      ['A NAT gateway.','A NAT gateway provides address translation, not application request routing.']
    ],[0],'HTTP path decisions require layer-7 routing.','Sharing one hostname does not prevent path-based ALB routing.','https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html'),
    q('NET05','networking','resilience','An application runs in two AWS Regions. <r>The public website was launched in spring.</r> Users should normally reach the primary Region and <g>automatically use the secondary Region when health checks mark the primary unhealthy</g>. <y>Active-active traffic distribution is not required.</y> Which DNS configuration fits?',[
      ['Route 53 failover routing with appropriate health checks.','Failover routing uses primary and secondary records with health evaluation for active-passive endpoint selection.'],
      ['Route 53 simple routing without health evaluation.','Simple routing alone does not provide the requested health-based primary-secondary behavior.'],
      ['A fixed hosts file distributed to users.','Static local entries do not dynamically react to service health.'],
      ['A single private hosted zone visible only inside the VPC.','It does not provide health-based public primary-secondary routing for users.']
    ],[0],'Primary-secondary health-driven DNS behavior identifies failover routing.','The active-passive requirement rules out treating weighted active-active distribution as the goal.','route53'),
    q('NET06','networking','security','A company connects its data center to a VPC. <y>The first release can tolerate variable internet latency.</y> It needs <g>an encrypted network connection established quickly without waiting for a dedicated physical circuit</g>. <r>The data center has new visitor signage.</r> Which option should be used?',[
      ['AWS Site-to-Site VPN.','IPsec VPN tunnels provide encrypted connectivity over existing network paths without provisioning a dedicated circuit.'],
      ['An unencrypted internet connection to public database endpoints.','This does not provide the required encrypted private-network connectivity.'],
      ['Direct Connect as a dedicated circuit with no encryption configuration.','A physical circuit has provisioning lead time and is not inherently encrypted in every configuration.'],
      ['A VPC peering connection to the physical data center.','VPC peering connects VPCs and cannot directly peer with an on-premises network.']
    ],[0],'Quick encrypted on-premises connectivity without a new circuit points to VPN.','Variable latency is acceptable, so a dedicated connection is not necessary for this release.','https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html'),
    q('NET07','networking','security','A network team manages many VPCs. <r>Its architecture diagrams use a standard icon set.</r> It needs <g>a central hub connecting VPCs and on-premises networks with transitive routing</g>. <y>A growing full mesh of VPC peering links is difficult to manage.</y> What should it use?',[
      ['AWS Transit Gateway with the required attachments and route tables.','Transit Gateway provides a hub-and-spoke network with routing between attached networks when configured.'],
      ['More VPC peering links and an assumption of automatic transit.','VPC peering is non-transitive; it does not become a routing hub.'],
      ['One internet gateway shared directly by every VPC.','An internet gateway is attached to a VPC and is not a multi-VPC private transit hub.'],
      ['S3 Transfer Acceleration.','Transfer Acceleration speeds S3 transfers and does not route between VPCs.']
    ],[0],'Centralized transitive routing identifies Transit Gateway.','Peering cannot provide transit through an intermediate VPC, regardless of the number of links.','https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html'),
    q('NET08','networking','performance','A company distributes static images to users worldwide. <y>The S3 origin is in a single AWS Region.</y> It needs <g>lower end-user download latency through caching close to viewers</g>. <r>The images use a newly approved watermark.</r> Which service should be placed in front of S3?',[
      ['Amazon CloudFront.','CloudFront caches content at edge locations near viewers, reducing repeated origin access and network distance.'],
      ['AWS Transit Gateway.','Transit Gateway connects networks; it does not cache public web objects at edge locations.'],
      ['A NAT gateway in the origin Region.','NAT supplies outbound connectivity and is not a global content cache.'],
      ['An RDS read replica.','A database replica does not distribute cached S3 image responses to viewers.']
    ],[0],'Edge caching and viewer latency identify a content delivery network.','A single-Region origin can still serve a global CDN distribution.','cloudfront'),
  ];
  questions.push(
    q('SEC01','security','security','A company uses AWS Organizations. <y>Member-account administrators currently have broad IAM permissions.</y> Governance requires <g>preventing all member accounts from disabling CloudTrail, even when an IAM policy allows it</g>. <r>The security team holds a monthly review.</r> Which control should be applied?',[
      ['An SCP that explicitly denies the relevant CloudTrail stop and delete actions on the member accounts.','An applicable explicit SCP deny limits member-account permissions even when an IAM policy grants an action.'],
      ['An IAM allow policy attached only to the organization management account.','An allow on a different account does not impose the required restriction on member-account administrators.'],
      ['A cost allocation tag on every trail.','Tags can support governance workflows but do not independently deny API calls.'],
      ['A longer CloudWatch Logs retention period.','Log retention does not prevent an administrator from stopping or deleting a trail.']
    ],[0],'A centrally enforced permission boundary with an explicit denial points to an SCP.','An administrator policy does not override an applicable explicit deny; SCPs do not grant permissions themselves.','https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html'),
    q('SEC02','security','security','An application in account A needs to read selected S3 objects in account B. <r>Both teams use the same project-management software.</r> Security requires <g>temporary, auditable cross-account access without sharing long-lived keys</g>. <y>The accounts belong to different business units.</y> Which TWO elements are needed for a cross-account role approach?',[
      ['A role in account B with an appropriate trust policy and scoped S3 permissions.','The trust policy identifies allowed assuming principals and the permissions policy scopes what the role can do.'],
      ['Permission for the calling principal in account A to call sts:AssumeRole on that role.','In this cross-account design, the caller needs authorization to assume the target role.'],
      ['An administrator access key from account B embedded in account A’s code.','This uses shared long-lived credentials rather than temporary role sessions.'],
      ['Public read access on every bucket in account B.','Public access is broader than the selected-object cross-account permission required.'],
      ['A VPC peering connection as the only authorization control.','Network connectivity does not grant S3 API permissions or create STS role sessions.']
    ],[0,1],'Cross-account role access needs both caller authorization and a trusted, appropriately scoped target role.','Business-unit separation does not require sharing IAM user keys.','iam'),
    q('SEC03','security','security','An internet-facing application uses an ALB. <y>Its security group permits HTTPS from customers.</y> The company needs <g>managed HTTP-layer rules to block SQL injection and cross-site scripting attempts</g>. <r>The marketing department plans a seasonal campaign.</r> Which service best addresses this requirement?',[
      ['AWS WAF with suitable managed rule groups associated with the ALB.','WAF can inspect web requests and apply managed rules for common HTTP-layer attack patterns.'],
      ['A security group rule denying the text SELECT.','Security groups filter network protocol, address, and port; they do not inspect SQL text in HTTP payloads.'],
      ['A NAT gateway in every subnet.','Address translation does not inspect web payloads for injection attacks.'],
      ['AWS Shield Standard as the only application input filter.','Shield Standard provides baseline DDoS protection, not the requested managed SQL injection and XSS rules.']
    ],[0],'Inspecting HTTP attack patterns identifies a web application firewall.','Allowing HTTPS at the network layer does not validate the content carried within requests.','https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html'),
    q('SEC04','security','security','A company must investigate changes to AWS infrastructure. <r>Its audit team works in a separate office.</r> It needs <g>a record of API activity showing who called an operation, when, and from where</g>. <y>EC2 CPU utilization dashboards already exist.</y> Which service provides the relevant audit history?',[
      ['AWS CloudTrail with a trail configured for the required management events.','CloudTrail records API activity and principal, time, source, and request details for supported events.'],
      ['Only EC2 detailed monitoring in CloudWatch.','Instance performance metrics do not provide a full principal-attributed API activity audit trail.'],
      ['AWS Cost Explorer.','Cost analysis does not provide the detailed API event record required for this investigation.'],
      ['An ALB access log as the only audit source.','ALB logs describe requests through the load balancer, not general AWS control-plane API calls.']
    ],[0],'The who, when, and source of API calls identify CloudTrail.','Operational metrics and control-plane activity logs answer different questions.','https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html'),
    q('SEC05','security','security','A company stores sensitive S3 objects with SSE-KMS. <y>An application role already has s3:GetObject permission.</y> Reads fail because the role lacks permission on the key. The solution must <g>authorize decryption for this role without opening the key to all principals</g>. <r>The documents use a standard cover page.</r> What should be changed?',[
      ['Grant the role kms:Decrypt through the required IAM and KMS key-policy authorization path.','SSE-KMS reads require key authorization as well as S3 access; scope permission to the intended role and key.'],
      ['Grant only s3:ListBucket on every bucket.','Listing a bucket does not authorize KMS decryption of an encrypted object.'],
      ['Disable S3 versioning.','Versioning is unrelated to permission to use the KMS key.'],
      ['Make the bucket public while retaining the same KMS restrictions.','Public object access does not grant the application the missing KMS key permission.']
    ],[0],'SSE-KMS has an additional key authorization requirement.','An S3 allow alone is insufficient when KMS decryption is not authorized.','kms'),
    q('SEC06','security','security','A company has thousands of S3 objects. <r>Files arrive from several regional offices.</r> Security needs <g>automated discovery of sensitive data such as personally identifiable information in S3</g>. <y>The team already uses GuardDuty for threat detection.</y> Which service is purpose-built for this task?',[
      ['Amazon Macie.','Macie uses managed data discovery to identify sensitive data and potential exposure in S3.'],
      ['Amazon Inspector as an S3 content classifier.','Inspector focuses on supported workload vulnerability assessment, not general sensitive-data classification in S3.'],
      ['AWS Shield Advanced.','DDoS protection does not classify stored object content for personal information.'],
      ['AWS Trusted Advisor alone.','Configuration recommendations are not a replacement for automated sensitive-content discovery.']
    ],[0],'Sensitive-data classification in S3 identifies Macie.','Threat detection already being present does not make GuardDuty the general S3 sensitive-data classifier.','https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html'),
    q('SEC07','security','security','A customer-facing mobile application needs sign-in. <y>Customers should not be created as IAM users.</y> The application requires <g>a managed user directory with registration, sign-in, and token issuance</g>. <r>The launch announcement uses a new slogan.</r> Which service feature should be used?',[
      ['Amazon Cognito user pools.','User pools provide managed customer user directories, authentication flows, and tokens for applications.'],
      ['An IAM group for every customer.','IAM groups organize AWS account user permissions; they are not a customer application registration and token service.'],
      ['A Cognito identity pool alone as the full customer user directory.','Identity pools exchange authenticated or guest identities for AWS credentials; they are distinct from a user-pool directory.'],
      ['An AWS Organizations organizational unit for every customer.','Organizational units group AWS accounts and do not authenticate mobile application users.']
    ],[0],'Registration, a user directory, and tokens identify Cognito user pools.','IAM account users and Cognito user-pool users serve different identity needs.','https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools.html'),
    q('SEC08','security','security','A company manages customer encryption keys in AWS KMS. <r>The compliance report has a new title.</r> It needs <g>an audit trail of key usage and control over key permissions</g>. <y>The company does not need to operate dedicated single-tenant HSM appliances.</y> Which approach is most appropriate?',[
      ['Use customer managed KMS keys with scoped key policies and CloudTrail monitoring.','Customer managed keys provide policy control, and CloudTrail records supported KMS API activity.'],
      ['Store plaintext keys in a public S3 bucket.','This exposes key material and removes the managed authorization boundary.'],
      ['Use only AWS owned keys and expect direct customer policy control over them.','Customers do not have the same direct policy management for AWS owned keys.'],
      ['Deploy CloudHSM solely because every key requirement needs a dedicated cluster.','Dedicated HSM administration is unnecessary under the stated requirements and adds management work.']
    ],[0],'Customer policy control and auditability fit customer managed KMS keys.','Dedicated HSM ownership is explicitly unnecessary; avoid adding that operational burden.','kms'),
    q('SEC09','security','security','A company wants to restrict object uploads to an S3 bucket. <y>Existing application roles have broad S3 allow policies.</y> It must <g>reject requests that use insecure transport, regardless of those identity-policy allows</g>. <r>The bucket name follows the company’s naming standard.</r> What should be added?',[
      ['A bucket policy with an explicit deny when aws:SecureTransport is false.','An applicable explicit deny overrides allows and enforces HTTPS transport for matching requests.'],
      ['An additional allow for HTTPS without any deny.','An extra allow does not negate existing permissions that could authorize insecure requests.'],
      ['A lifecycle transition to Standard-IA.','Storage class transitions do not enforce request transport security.'],
      ['A wider ACL granting all authenticated users access.','Widening access does not require TLS and creates unnecessary exposure.']
    ],[0],'Rejecting insecure transport despite existing allows calls for an explicit conditional deny.','An existing allow is not a guarantee of access when an applicable explicit deny exists.','https://docs.aws.amazon.com/AmazonS3/latest/userguide/example-bucket-policies.html'),
    q('RES01','resilience','resilience','A service accepts orders and a separate worker processes them. <r>The receipt uses a new font.</r> The system must <g>buffer incoming work during worker outages and process it after recovery</g>. <y>Request acceptance must not wait for processing to complete.</y> Which architecture should be used?',[
      ['Write accepted orders to SQS and have workers poll the queue.','A durable queue decouples acceptance from processing and retains work while workers are unavailable, within retention settings.'],
      ['Make only a synchronous HTTP call to a worker and discard failures.','This couples acceptance to worker availability and loses work when the worker fails.'],
      ['Write orders only to an in-memory list in the web process.','Process-local memory is not a durable queue and can lose pending work.'],
      ['Use Route 53 simple routing as a work buffer.','DNS routing cannot persist and buffer application messages.']
    ],[0],'Durable buffering and asynchronous processing identify SQS decoupling.','The request does not need the processing result, so synchronous worker calls are unnecessary.','sqs'),
    q('RES02','resilience','resilience','An SQS Standard queue delivers payment-work messages. <y>The application occasionally receives the same message more than once.</y> The system must <g>avoid charging a customer twice even when a message is retried</g>. <r>The payment dashboard uses dark mode.</r> Which application change is essential?',[
      ['Implement idempotent processing using a durable transaction or deduplication key.','Durable idempotency lets duplicate deliveries resolve to the same completed business action instead of repeating a charge.'],
      ['Assume a Standard queue guarantees exactly-once delivery.','Standard queues provide at-least-once delivery, so duplicates must be handled.'],
      ['Set message retention to the smallest value as the only change.','Short retention may drop valid work and does not make processing idempotent.'],
      ['Delete the message before attempting the payment.','Deleting first can lose work if the charge fails and does not safely solve all duplicate-charge cases.']
    ],[0],'The business operation must be safe to repeat after retries.','A duplicate delivery is allowed by Standard queue semantics; it is not proof that SQS is broken.','sqs'),
    q('RES03','resilience','resilience','A worker processes SQS messages in about eight minutes. <r>The batch file has a descriptive project name.</r> <y>The queue’s visibility timeout is currently 30 seconds.</y> The team must <g>prevent healthy in-progress work from becoming visible to other consumers too early</g>. What should it do?',[
      ['Set an appropriate visibility timeout above normal processing duration and extend it when needed.','Visibility hides a received message while it is processed; extension handles longer tasks within service limits.'],
      ['Increase only the queue’s retention period.','Retention controls how long messages remain stored, not when received messages reappear for other workers.'],
      ['Reduce visibility timeout to zero.','The message would become immediately available again and increase concurrent duplicate work.'],
      ['Replace long polling with short polling as the only change.','Polling mode changes empty response behavior, not the in-flight processing visibility window.']
    ],[0],'In-flight reappearance is governed by visibility timeout.','A 30-second setting is too short for eight-minute processing; retention is a different timer.','sqs'),
    q('RES04','resilience','resilience','A queue consumer repeatedly fails on a small set of malformed messages. <y>Most messages are processed successfully.</y> Operations needs <g>to isolate messages after a configured number of failed receives and inspect them later</g>. <r>The team’s incident template changed this month.</r> Which configuration fits?',[
      ['An SQS dead-letter queue with an appropriate redrive policy.','The redrive policy moves repeatedly received unsuccessful messages to the DLQ for investigation.'],
      ['A shorter polling wait time only.','Polling wait time does not isolate repeatedly failing messages.'],
      ['An S3 lifecycle rule on the source queue.','S3 lifecycle rules do not apply to SQS messages.'],
      ['Delete every message immediately after receiving it.','Immediate deletion hides failures and loses work rather than preserving failed messages for inspection.']
    ],[0],'Isolation after a receive threshold identifies a DLQ and redrive policy.','Successful traffic should continue; the failing minority needs its own investigation path.','sqs'),
    q('RES05','resilience','resilience','A company maintains a disaster recovery environment. <r>The recovery plan is reviewed by a committee.</r> It requires <g>a continuously running, scaled-down copy of the application in another Region that can be scaled up after a disaster</g>. <y>A full-capacity duplicate is too expensive.</y> Which DR strategy is described?',[
      ['Warm standby.','Warm standby keeps a functional but reduced-capacity environment running and scales it up for recovery.'],
      ['Backup and restore.','Backup and restore does not keep the complete application environment running.'],
      ['Pilot light with only essential data infrastructure active.','Pilot light keeps core components active but differs from a running scaled-down full application.'],
      ['Full-capacity active-active operation.','Active-active runs live capacity in multiple locations and exceeds the stated reduced-capacity strategy.']
    ],[0],'A running, functional, reduced-capacity application is warm standby.','Cost excludes a full duplicate, but the application must still already be running.','https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html'),
    q('RES06','resilience','resilience','A company defines disaster recovery targets. <y>Its business can tolerate losing at most five minutes of committed data.</y> It also requires <g>service restoration within one hour of an outage</g>. <r>The operations handbook is stored in a shared folder.</r> Which statement correctly maps these targets?',[
      ['The RPO is five minutes and the RTO is one hour.','RPO expresses acceptable data loss in time; RTO expresses the target time to restore service.'],
      ['The RTO is five minutes and the RPO is one hour.','This reverses the data-loss and restoration-time definitions.'],
      ['Both values are RPO because they are measured in time.','RPO and RTO are both time-based but measure different business tolerances.'],
      ['RPO and RTO are both zero because backups exist.','Backups do not imply zero data loss or instantaneous restoration.']
    ],[0],'Time to restore is RTO; acceptable lost data is RPO.','The five-minute figure describes data loss, not how fast the service must return.','https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/recovery-objectives.html'),
    q('RES07','resilience','resilience','A service writes important objects to S3 in one Region. <r>The project sponsor receives a monthly status email.</r> It needs <g>asynchronous replication of new object versions to a bucket in another Region for disaster recovery</g>. <y>Existing historical objects can be handled separately.</y> Which TWO setup elements are required?',[
      ['Enable versioning on both source and destination buckets.','S3 replication requires versioning on both buckets.'],
      ['Configure a cross-Region replication rule and an IAM role with the required permissions.','A replication rule and authorized role define what is copied and permit S3 to perform replication.'],
      ['Disable versioning on the destination to avoid duplicates.','Disabling destination versioning conflicts with replication prerequisites.'],
      ['Enable Transfer Acceleration as the only replication setting.','Transfer Acceleration does not automatically replicate object versions between buckets.'],
      ['Assume every historical object is automatically copied by a newly added live rule.','Live replication does not automatically backfill all existing objects; S3 Batch Replication can address existing data.']
    ],[0,1],'Versioned buckets plus a correctly authorized cross-Region rule are required.','The historical-data allowance avoids mistaking live replication for automatic backfill.','https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html'),
    q('RES08','resilience','security','A company creates database backups for recovery. <y>Production administrators can currently delete both primary data and backups.</y> Security requires <g>backup isolation in a separate AWS account and protection against deletion during retention</g>. <r>The team publishes an annual recovery calendar.</r> Which TWO design elements address this?',[
      ['Use supported AWS Backup cross-account copy into a destination backup vault with required trust and permissions.','Cross-account copies separate the recovery artifacts from the production account when supported and properly configured.'],
      ['Configure AWS Backup Vault Lock in compliance mode and complete its grace period.','After the grace period, compliance-mode Vault Lock enforces immutable retention controls, including against administrators.'],
      ['Keep every backup only on the production instance’s local disk.','Local copies share the production failure and administrative boundary.'],
      ['Allow every production administrator unrestricted deletion of the destination vault’s recovery points.','Unrestricted backup deletion defeats the required protection and isolation intent.'],
      ['Replace backup copies with a CloudWatch CPU alarm.','An alarm does not retain recovery data or enforce backup immutability.']
    ],[0,1],'Account isolation and immutable retention solve different parts of the requirement.','A backup that shares all production deletion permissions is not sufficiently isolated for this threat model.','https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html'),
    q('SRV01','serverless','resilience','An order event must reach three independent downstream systems. <r>The order confirmation has a custom footer.</r> The systems need <g>their own durable buffers so that one consumer’s outage does not block the others</g>. <y>Every downstream system needs a copy of each event.</y> Which design fits?',[
      ['Publish to an SNS topic with a separate SQS queue subscription for each consumer.','SNS fans out each event, and separate SQS queues provide independent durable consumption and retry paths.'],
      ['Use one SQS queue with all three systems as competing consumers.','Competing consumers share work; each system is not guaranteed its own copy of every message.'],
      ['Call each system synchronously and stop at the first error.','This couples all delivery to consumer availability and lacks independent durable buffers.'],
      ['Use one in-memory array in the publisher.','Publisher memory is not independent durable storage for each consumer.']
    ],[0],'Fan-out plus independent buffering identifies SNS with one SQS queue per consumer.','Every system needing every event rules out a single competing-consumer queue.','https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html'),
    q('SRV02','serverless','resilience','A payment workflow runs several steps across services. <y>Some steps fail transiently and others require compensation.</y> The team needs <g>a managed state machine with explicit retries, error handling, and observable execution history</g>. <r>The release notes follow a new format.</r> Which service should coordinate the workflow?',[
      ['AWS Step Functions using an appropriate workflow type.','Step Functions models stateful orchestration with retry and catch behavior and execution visibility.'],
      ['Only an SNS topic with no workflow state.','Pub/sub delivery alone does not model ordered state transitions and explicit workflow error handling.'],
      ['A Route 53 weighted record.','DNS traffic weights do not coordinate application steps or compensating actions.'],
      ['A series of manual console operations for every payment.','Manual execution does not provide a managed repeatable state-machine workflow.']
    ],[0],'Explicit state, retries, and workflow history identify orchestration with Step Functions.','Transient failures and compensation are workflow behavior to model, not reasons to hide state in message delivery.','https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html'),
    q('SRV03','serverless','performance','A company processes newly uploaded images. <r>The photographers use a shared naming convention.</r> It needs <g>short event-triggered processing without managing servers</g>. <y>Each image finishes processing within two minutes.</y> Which architecture is appropriate?',[
      ['S3 object-created events invoking a Lambda function, with idempotent handling and a separate output prefix or bucket.','This is serverless event-driven processing; idempotency handles retries and separate outputs avoid recursive triggers.'],
      ['A manually managed EC2 server polled once per week.','This introduces server management and unnecessarily delays new-image processing.'],
      ['A Lambda function that runs continuously for several days.','Lambda invocations have bounded execution duration and are not continuous multi-day processes.'],
      ['CloudTrail as the image transformation engine.','CloudTrail records activity; it does not execute image transformation code.']
    ],[0],'Short processing triggered by object creation is a good Lambda fit.','The two-minute duration fits Lambda; a long-running compute service is not required.','lambda'),
    q('SRV04','serverless','performance','An API has a strict response-latency objective. <y>Its Lambda function is rarely invoked overnight and cold starts affect the first morning requests.</y> The company needs <g>pre-initialized execution environments ready for a predictable busy period</g>. <r>The API’s name is changing next month.</r> What should be configured?',[
      ['Lambda provisioned concurrency for the relevant function version or alias.','Provisioned concurrency prepares execution environments in advance to reduce initialization latency for requests it serves.'],
      ['Reserved concurrency alone.','Reserved concurrency reserves and caps concurrency but does not itself pre-initialize execution environments.'],
      ['A smaller API Gateway access-log retention period.','Log retention does not control Lambda initialization.'],
      ['A longer function timeout as the only change.','A longer timeout permits more execution time but does not keep environments initialized.']
    ],[0],'Pre-initialized environments identify provisioned concurrency.','Reserved concurrency sounds similar but controls concurrency allocation rather than prewarming.','https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html'),
    q('SRV05','serverless','performance','A company ingests clickstream events. <r>The analytics team publishes colorful weekly charts.</r> Several applications must <g>consume the same ordered partitioned stream independently and replay retained events</g>. <y>The company needs stream semantics rather than a work queue that removes processed messages.</y> Which service best fits?',[
      ['Amazon Kinesis Data Streams with an appropriate partition-key design and retention.','Kinesis supports retained partitioned streams, independent consumers, and replay within retention; ordering is per shard.'],
      ['A single SQS Standard queue consumed by all applications.','Competing queue consumers do not each receive the complete replayable ordered stream.'],
      ['SNS email subscriptions only.','Email delivery is not a partitioned stream with managed consumer replay.'],
      ['An ALB target group.','A target group routes requests to targets and does not retain a replayable event log.']
    ],[0],'Independent consumption and replay of a partitioned stream identify Kinesis Data Streams.','Do not substitute a deleting work queue for a retained event stream.','https://docs.aws.amazon.com/streams/latest/dev/introduction.html'),
    q('SRV06','serverless','performance','A company receives application events from several AWS services. <y>Different consumers need only events matching particular fields.</y> It needs <g>a serverless event bus that routes events to targets using content-based rules</g>. <r>The team’s project code starts with the letter M.</r> Which service should be selected?',[
      ['Amazon EventBridge.','EventBridge event buses use event patterns and rules to route matching events to configured targets.'],
      ['An EC2 placement group.','Placement groups control physical instance placement, not application event matching.'],
      ['An S3 gateway endpoint.','A gateway endpoint supplies network access to S3 and is not an event bus.'],
      ['An RDS parameter group.','Database parameters do not provide cross-service event routing.']
    ],[0],'Content-based event-bus routing identifies EventBridge.','Not every consumer needs every event, so matching event fields is the central capability.','https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html'),
    q('SRV07','serverless','cost','A company queries JSON logs stored in S3 only a few times a month. <r>The reports use landscape page orientation.</r> It needs <g>SQL queries without a continuously running warehouse or server fleet</g>. <y>Interactive transactional updates are not required.</y> Which service best fits?',[
      ['Amazon Athena with a suitable table definition over the S3 data.','Athena provides serverless SQL analysis over S3 without managing a continuously running warehouse.'],
      ['A large always-on Redshift provisioned cluster for these occasional queries.','A continuously provisioned cluster adds idle capacity contrary to the stated operational requirement.'],
      ['An RDS instance used only as an S3 URL list.','It does not directly provide the requested serverless SQL analysis over the log objects.'],
      ['An EC2 cluster that remains running between monthly queries.','This introduces managed servers and idle compute cost.']
    ],[0],'Occasional SQL on S3 without an always-running cluster identifies Athena.','The lack of transactional updates makes an analytical query service suitable.','https://docs.aws.amazon.com/athena/latest/ug/what-is.html'),
    q('SRV08','serverless','cost','An Athena workload scans years of S3 logs for each query. <y>Most queries filter a small date range and select only a few columns.</y> The team must <g>reduce bytes scanned and query cost while preserving the data for analysis</g>. <r>The dashboards have a revised color palette.</r> Which TWO changes help most?',[
      ['Partition the dataset by date and include partition filters in queries.','Partition pruning avoids reading unrelated dates when filters match the partition layout.'],
      ['Convert suitable data to a compressed columnar format such as Parquet.','Columnar formats allow reading needed columns, and compression reduces stored and scanned data.'],
      ['Convert compressed Parquet to uncompressed single-column text blobs.','This removes efficient column selection and compression and typically increases scan volume.'],
      ['Run SELECT * for every query even when fewer columns are needed.','Selecting all columns prevents the full benefit of column pruning.'],
      ['Increase S3 object ACL permissions to public read.','Public authorization does not reduce the amount of data a query scans.']
    ],[0,1],'Date pruning and columnar compressed storage directly reduce scan work.','Date and column selectivity are optimization clues, not incidental query details.','https://docs.aws.amazon.com/athena/latest/ug/performance-tuning-data-optimization-techniques.html'),
    q('CST01','costs','cost','A company runs a steady compute baseline every day. <r>The procurement team reviews contracts on Thursdays.</r> It can <g>commit to a consistent hourly compute spend for one or three years</g>, but <y>expects to move among EC2 families, Fargate, and Lambda</y>. Which discount option offers the relevant flexibility?',[
      ['Compute Savings Plans.','Compute Savings Plans apply eligible committed-spend discounts across EC2, Fargate, and Lambda with broad compute flexibility.'],
      ['A zonal Capacity Reservation with no discount plan.','Capacity reservation alone does not provide committed-use pricing discounts or cover Fargate and Lambda.'],
      ['Only EC2 Spot Instances for all baseline production work.','Spot can be interrupted and does not represent the specified cross-service committed-spend model.'],
      ['Dedicated Hosts as a universal Lambda discount.','Dedicated Hosts do not provide this flexible cross-service compute-spend discount.']
    ],[0],'Hourly spend commitment with cross-service flexibility identifies Compute Savings Plans.','Expected service changes make flexibility essential; do not assume a fixed EC2 shape.','https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html'),
    q('CST02','costs','cost','A development team runs EC2 test environments. <y>No overnight jobs or uptime commitments depend on them.</y> The company needs <g>to reduce compute charges during nights and weekends without rebuilding environments daily</g>. <r>The team names environments after trees.</r> Which change is most direct?',[
      ['Schedule supported instances to stop outside working hours and start before work resumes.','Stopped instances avoid instance compute charges while retained EBS volumes and other resources may still incur costs.'],
      ['Leave all instances running and remove cost tags.','Removing tags does not reduce resource usage or charges.'],
      ['Purchase more On-Demand instances for evenings.','Additional running compute increases usage rather than removing idle cost.'],
      ['Assume stopping instances also deletes all storage charges.','EBS volumes persist and continue to incur applicable charges unless separately removed.']
    ],[0],'A known idle period and no off-hours dependency support scheduled stopping.','There is no uptime constraint requiring these development machines to remain running overnight.','ec2'),
    q('CST03','costs','cost','A company sees high NAT gateway data-processing costs. <r>Its finance team exports a monthly spreadsheet.</r> Most traffic is <g>from private EC2 instances to same-Region S3 buckets</g>. <y>General outbound internet access is still needed for other destinations.</y> Which change reduces this cost without removing that access?',[
      ['Add an S3 gateway endpoint and route S3 traffic through it while retaining NAT for other destinations.','The endpoint removes matching S3 data from the NAT path without removing NAT access for other traffic.'],
      ['Delete every route to the NAT gateway without adding an S3 route.','This can break required connectivity and does not preserve general internet access.'],
      ['Send all S3 traffic through an additional NAT gateway in a different zone.','This retains NAT processing and can add cross-AZ transfer rather than eliminate the main cost.'],
      ['Assign a public IP to the private RDS database.','This does not optimize the EC2-to-S3 data path.']
    ],[0],'The largest avoidable cost comes from same-Region S3 traffic using NAT.','Other internet access is still required, so retain NAT for destinations that need it.','https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html'),
    q('CST04','costs','cost','A storage audit finds many unattached EBS volumes. <y>Some contain required recovery data, while others are obsolete.</y> The company wants <g>to eliminate unnecessary ongoing volume charges while retaining required data economically</g>. <r>The audit document has a new cover image.</r> Which approach is best?',[
      ['Classify the volumes, snapshot required recovery data where appropriate, and verify that it can be restored.','Appropriate verified snapshots preserve required recovery data before source volumes are removed.'],
      ['Delete obsolete volumes and source volumes whose retention requirements are satisfied by verified snapshots.','Deleting unnecessary provisioned volumes removes ongoing volume charges; retained snapshots still incur applicable storage costs.'],
      ['Assume unattached volumes are automatically free.','EBS storage charges continue for provisioned volumes even when they are unattached.'],
      ['Delete every volume immediately without checking retention requirements.','This risks losing required recovery data and violates the retention condition.'],
      ['Attach every obsolete volume to a new running EC2 instance.','Adding compute does not eliminate the unnecessary storage and increases cost.']
    ],[0,1],'Remove unnecessary provisioned storage after preserving and verifying required recovery data.','Unattached does not mean unneeded; the retention distinction matters.','https://docs.aws.amazon.com/ebs/latest/userguide/ebs-deleting-volume.html'),
    q('CST05','costs','cost','A company’s engineering teams need cost accountability. <r>They use different names for their weekly meetings.</r> Finance needs <g>AWS cost breakdowns by team and application using resource metadata</g>. <y>Tags already exist but are not activated for billing analysis.</y> What should be done?',[
      ['Activate appropriate user-defined cost allocation tags and use them in supported cost reports.','Activated cost allocation tags enable supported billing reports and Cost Explorer groupings by tagged resource categories.'],
      ['Only rename the AWS account display name every day.','An account name does not provide resource-level team and application allocation.'],
      ['Replace all tags with security group descriptions.','Security group descriptions are not a general billing allocation dimension.'],
      ['Expect any arbitrary resource tag to appear immediately in all historical billing data.','Activation, processing delays, service support, and available backfill behavior must be considered.']
    ],[0],'Resource-level business categories in billing analysis require activated cost allocation tags.','Existing resource tags are not automatically active billing dimensions.','https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html'),
    q('CST06','costs','cost','A small team wants to monitor AWS spending. <y>It understands that a notification will not automatically stop every resource.</y> It needs <g>an email alert when actual or forecasted monthly cost exceeds a defined threshold</g>. <r>The team’s monthly review is on the last Friday.</r> Which service feature should be configured?',[
      ['An AWS Budgets cost budget with the appropriate alert subscribers and thresholds.','Cost budgets support actual and forecasted cost notifications; configured budget actions are separate from alerts.'],
      ['An EC2 CPU utilization alarm only.','CPU alarms measure instance metrics, not total actual or forecasted monthly account cost.'],
      ['A Route 53 health check.','Endpoint health is unrelated to monthly spend thresholds.'],
      ['Only a resource naming convention.','Names do not evaluate cost or deliver threshold notifications.']
    ],[0],'Actual and forecasted spending thresholds identify an AWS cost budget.','A budget notification is not an automatic hard spending cap.','https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html'),
    q('CST07','costs','cost','A service retains infrequently read S3 data. <r>The records are named using a departmental abbreviation.</r> It needs <g>millisecond reads, multi-AZ resilience, and lower storage cost than Standard for objects retained well beyond 30 days</g>. <y>Retrieval charges are acceptable and access is reliably infrequent.</y> Which class best matches?',[
      ['S3 Standard-IA.','Standard-IA provides millisecond access across multiple AZs with lower storage pricing and retrieval/minimum-duration considerations.'],
      ['S3 One Zone-IA.','One Zone-IA stores data in one AZ and does not meet the explicit multi-AZ resilience requirement.'],
      ['S3 Glacier Deep Archive.','Deep Archive requires restoration rather than immediate millisecond reads.'],
      ['S3 Express One Zone.','This single-zone high-performance class does not match the multi-AZ infrequent-access cost requirement.']
    ],[0],'Infrequent reads plus instant access and multiple AZs identify Standard-IA.','Retrieval costs are acceptable, so focus on access latency and resilience rather than storage price alone.','tiers'),
    q('CST08','costs','cost','An S3 bucket receives large multipart uploads. <y>Some clients fail before completing the uploads.</y> The company needs <g>to stop paying for old incomplete multipart-upload parts without deleting completed objects</g>. <r>The upload page includes a new progress animation.</r> What should it configure?',[
      ['An S3 lifecycle rule with AbortIncompleteMultipartUpload after an appropriate number of days.','This action removes incomplete multipart-upload parts after the configured interval while leaving completed objects unaffected.'],
      ['Expire every completed object after one day.','This deletes valid completed data rather than specifically removing incomplete upload parts.'],
      ['Enable only S3 Versioning.','Versioning does not automatically clean up incomplete multipart-upload parts.'],
      ['Set an SQS visibility timeout on the bucket.','SQS visibility settings do not apply to S3 multipart uploads.']
    ],[0],'Incomplete parts need the dedicated lifecycle abort action.','A failed upload is not necessarily a completed S3 object, so ordinary object expiration is not the targeted cleanup.','https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpu-abort-incomplete-mpu-lifecycle-config.html')
  );
  // Assign the cost-driven Spot scenario to the cost domain.
  questions.find(item => item.id === 'CMP01').domain = 'cost';
  questions.find(item => item.id === 'DB07').stem = questions.find(item => item.id === 'DB07').stem.replace('Which service is most appropriate?', 'Which TWO actions should the architect take?');
  questions.find(item => item.id === 'NET03').stem = questions.find(item => item.id === 'NET03').stem.replace('Which inbound rule should be configured on the instance security group?', 'The ALB currently has no outbound allow rules. Which TWO rules should be configured?');
  questions.find(item => item.id === 'CST04').stem = questions.find(item => item.id === 'CST04').stem.replace('Which approach is best?', 'Which TWO actions together meet these requirements?');
  window.CloudSprintBank = { questions, docs };
})();
