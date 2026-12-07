/* Independently authored SAA-C03 scenarios. Mock 1 uses the original practice bank.
   Each form is fixed and disjoint; answer ordering is randomized per attempt. */
(() => {
  'use strict';
  const docs = {
    iam:'IAM/latest/UserGuide/access_policies.html', kms:'kms/latest/developerguide/overview.html',
    s3:'AmazonS3/latest/userguide/Welcome.html', vpc:'vpc/latest/userguide/what-is-amazon-vpc.html',
    ec2:'AWSEC2/latest/UserGuide/concepts.html', asg:'autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html',
    rds:'AmazonRDS/latest/UserGuide/Welcome.html', aurora:'AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html',
    dynamo:'amazondynamodb/latest/developerguide/Introduction.html', cache:'AmazonElastiCache/latest/dg/WhatIs.html',
    sqs:'AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html', sns:'sns/latest/dg/welcome.html',
    lambda:'lambda/latest/dg/welcome.html', events:'eventbridge/latest/userguide/eb-what-is.html',
    step:'step-functions/latest/dg/welcome.html', cf:'AmazonCloudFront/latest/DeveloperGuide/Introduction.html',
    dns:'Route53/latest/DeveloperGuide/Welcome.html', efs:'efs/latest/ug/whatisefs.html',
    fsx:'fsx/latest/WindowsGuide/what-is.html', lustre:'fsx/latest/LustreGuide/what-is.html',
    ecs:'AmazonECS/latest/developerguide/Welcome.html', api:'apigateway/latest/developerguide/welcome.html',
    org:'organizations/latest/userguide/orgs_introduction.html', secrets:'secretsmanager/latest/userguide/intro.html',
    cognito:'cognito/latest/developerguide/what-is-amazon-cognito.html', waf:'waf/latest/developerguide/what-is-aws-waf.html',
    trail:'awscloudtrail/latest/userguide/cloudtrail-user-guide.html', config:'config/latest/developerguide/WhatIsConfig.html',
    guard:'guardduty/latest/ug/what-is-guardduty.html', macie:'macie/latest/user/what-is-macie.html',
    ssm:'systems-manager/latest/userguide/what-is-systems-manager.html', backup:'aws-backup/latest/devguide/whatisbackup.html',
    drs:'drs/latest/userguide/what-is-drs.html', dms:'dms/latest/userguide/Welcome.html',
    datasync:'datasync/latest/userguide/what-is-datasync.html', gateway:'storagegateway/latest/userguide/WhatIsStorageGateway.html',
    firehose:'firehose/latest/dev/what-is-this-service.html', kinesis:'streams/latest/dev/introduction.html',
    athena:'athena/latest/ug/what-is.html', redshift:'redshift/latest/mgmt/welcome.html',
    costs:'cost-management/latest/userguide/what-is-costmanagement.html', elb:'elasticloadbalancing/latest/userguide/what-is-load-balancing.html',
    ga:'global-accelerator/latest/dg/what-is-global-accelerator.html', vpn:'vpn/latest/s2svpn/VPC_VPN.html',
    dx:'directconnect/latest/UserGuide/Welcome.html', transfer:'transfer/latest/userguide/what-is-aws-transfer-family.html',
    identity:'singlesignon/latest/userguide/what-is.html', cloudhsm:'cloudhsm/latest/userguide/introduction.html',
    hub:'securityhub/latest/userguide/what-is-securityhub.html', inspector:'inspector/latest/user/what-is-inspector.html',
    eks:'eks/latest/userguide/pod-identities.html', acm:'acm/latest/userguide/acm-overview.html'
  };
  let number=2, rows=[];
  const make=(count,topic,domain,stem,doc,options)=>{
    const id=`M${number}-${String(rows.length+1).padStart(3,'0')}`;
    const parsed=options.map((option,i)=>{const [text,why]=option.split('|');return {id:String.fromCharCode(65+i),text,why};});
    const clue=stem.match(/<g>([\s\S]*?)<\/g>/)?.[1];
    rows.push({id,topic,domain,stem,options:parsed,correct:parsed.slice(0,count).map(o=>o.id),
      analysis:{g:clue?`${clue}: ${parsed[0].why}`:parsed[0].why,y:parsed[count].why},
      source:`https://docs.aws.amazon.com/${docs[doc]}`});
  };
  const s=(topic,domain,stem,doc,...options)=>make(1,topic,domain,stem,doc,options);
  const m=(topic,domain,stem,doc,...options)=>make(2,topic,domain,`${stem} Select TWO.`,doc,options);
  const exams=[{id:'saa-mock-1',title:'Mock test 1',description:'Core architecture decisions',minutes:130,questions:window.CloudSprintBank.questions}];
  const end=description=>{exams.push({id:`saa-mock-${number}`,title:`Mock test ${number}`,description,minutes:130,questions:rows});number++;rows=[];};

  // Mock 2: 20 security, 17 resilience, 15 performance, 13 cost.
  s('security','security','A vendor needs to inspect one account for two hours. The company requires <g>temporary cross-account access and protection against the confused deputy problem</g>. What should it provide?','iam',
    'An assumable role requiring the vendor-assigned external ID|STS issues temporary credentials; the external ID distinguishes the customer relationship.',
    'An IAM user with a shared password|A permanent user does not provide the required temporary role session.',
    'The account root access key|Root credentials are unrestricted and cannot scope the vendor inspection.',
    'A public S3 bucket containing credentials|Public credentials expose access rather than authenticating the vendor.');
  s('storage','security','A media service must serve private S3 objects through CloudFront. Users must <g>be unable to bypass the distribution by requesting S3 URLs</g>. Which design fits?','cf',
    'Use origin access control and restrict the bucket policy to the distribution|OAC authorizes CloudFront requests while the bucket remains private.',
    'Enable public-read on every object|Public objects remain accessible through direct S3 requests.',
    'Use an S3 website endpoint with a public bucket|Website hosting requires a public origin and does not support OAC.',
    'Allow S3 reads whenever the Referer header matches the website|A caller can forge a Referer header; it does not establish distribution-only origin access.');
  m('networking','security','Private EC2 workers call an internal database. Security requires <g>database access only from the worker security group on TCP 5432</g>. Neither group currently allows traffic. What rules are needed?','vpc',
    'Allow database ingress on 5432 from the worker security group|A source group reference limits ingress to permitted worker interfaces.',
    'Allow worker egress on 5432 to the database security group|The initial connection needs matching outbound permission from the workers.',
    'Allow database ingress from 0.0.0.0/0|This permits sources beyond the worker security group.',
    'Allow database egress on ephemeral ports as a return-traffic requirement|Security groups are stateful; allowed connections permit return traffic.',
    'Allow worker ingress on 5432 from the database|The workers initiate the connection, so this reverses the required direction.');
  s('security','security','An organization wants to stop member-account administrators from disabling CloudTrail. It needs <g>a centrally enforced permission ceiling</g>. What should it use?','org',
    'An SCP denying the relevant CloudTrail disable and delete actions|SCP explicit denies constrain principals in affected member accounts.',
    'An IAM policy attached only to the audit team|That policy does not constrain other administrators in member accounts.',
    'An identity policy allowing only CloudTrail read operations for the audit role|Restricting the audit role does not constrain other administrators from disabling the trail.',
    'A CloudWatch dashboard showing trail status|Monitoring does not enforce a permission boundary.');
  s('databases','security','An application stores a database password in its image. It needs <g>managed credential rotation with programmatic retrieval</g>. Which service fits?','secrets',
    'AWS Secrets Manager with a supported rotation configuration|Secrets Manager stores secrets and can coordinate automatic database credential rotation.',
    'An unencrypted Systems Manager String parameter|A plain parameter does not protect the secret or rotate the database password.',
    'A password in the EC2 user data|User data is configuration, not a managed secret rotation service.',
    'A private Git repository containing the password|Repository privacy does not implement credential rotation.');
  s('security','security','An insurer must discover <g>personally identifiable information in S3 objects</g> and receive findings. Which service is purpose-built for this task?','macie',
    'Amazon Macie sensitive data discovery|Macie inspects supported S3 objects for sensitive information.',
    'Amazon GuardDuty alone|Threat detection is distinct from classifying sensitive object contents.',
    'AWS Config resource inventory alone|Configuration inventory does not inspect document content for PII.',
    'AWS CloudTrail event history alone|API history records actions rather than classifying stored information.');
  s('security','security','An application must use a KMS key owned by another account. The accounts need <g>authorized cross-account cryptographic operations</g>. Which arrangement is required?','kms',
    'Allow the external account in the key policy and allow its role in an IAM policy|Cross-account key use requires authorization on both sides.',
    'Allow the role only in its IAM policy|An identity policy alone cannot grant access to another account key.',
    'Share the alias while leaving the key policy unchanged|An alias identifies a key but does not authorize its use.',
    'Copy the key ID into an environment variable|Knowing a key identifier does not create KMS permissions.');
  s('networking','security','A fleet in private subnets needs S3 access. The security team forbids <g>internet routing and NAT for these requests</g>. Which option meets the requirement?','vpc',
    'Associate an S3 gateway endpoint with the private route tables|Gateway endpoint routes reach S3 without an internet gateway or NAT.',
    'Route S3 traffic through an internet gateway|Private instances without public addresses cannot use this as requested.',
    'Use an internet-facing load balancer as an outbound proxy|An ALB is not a private S3 endpoint or general egress gateway.',
    'Assign public IP addresses to every worker|This changes the required private internet-free access design.');
  s('security','security','A public API receives SQL injection attempts in HTTP requests. The team needs <g>managed application-layer request filtering</g> before requests reach its ALB. What should it add?','waf',
    'An AWS WAF web ACL with appropriate managed rules on the ALB|WAF evaluates HTTP requests and can block SQL injection patterns.',
    'A security group rule matching SQL keywords|Security groups filter network attributes, not SQL inside HTTP payloads.',
    'An additional NAT gateway|NAT translates outbound connections and does not filter inbound SQL injection.',
    'A Route 53 weighted record|DNS weighting distributes traffic without inspecting request contents.');
  m('security','security','A company is protecting its AWS account root user. It requires <g>strong sign-in protection and removal of programmatic root credentials</g>. Which actions satisfy both goals?','iam',
    'Enable a supported MFA method for the root user|MFA adds a second factor to root authentication.',
    'Delete root access keys after verifying they are unnecessary|Removing root keys eliminates those long-lived programmatic credentials.',
    'Create a second root user with read-only permissions|An account has one root user, which cannot be converted into a read-only identity.',
    'Store root keys in every deployment pipeline|Distributing root keys increases exposure rather than removing them.',
    'Use the root user for everyday application access|Routine root use violates the requested protection approach.');
  s('storage','security','An S3 archive must reject uploads sent over plain HTTP. All clients already support TLS. What is the most direct enforcement?','s3',
    'Deny S3 actions when aws:SecureTransport is false in the bucket policy|An explicit conditional deny rejects insecure transport requests.',
    'Enable default server-side encryption only|Encryption at rest does not enforce HTTPS in transit.',
    'Enable versioning only|Version retention does not require TLS for API requests.',
    'Require SSE-KMS on every object but allow either HTTP or HTTPS|Encryption at rest does not deny requests using an insecure transport protocol.');
  s('security','security','A SaaS portal needs <g>customer registration, sign-in, and JWT tokens</g> for its API. Which managed identity feature is the best fit?','cognito',
    'An Amazon Cognito user pool|User pools manage application users and issue authentication tokens.',
    'An IAM user for each internet customer|IAM users are not the managed customer sign-up and token service requested.',
    'An EC2 instance profile for each browser|Instance profiles provide EC2 role credentials, not customer registration.',
    'A VPC endpoint policy|Endpoint policies restrict service access and do not authenticate application users.');
  s('security','security','A security team needs to identify <g>which principal deleted an RDS instance and when</g>. Which source should it inspect first?','trail',
    'CloudTrail management events for DeleteDBInstance|CloudTrail captures control-plane API identity and event details.',
    'The database slow query log|SQL performance logs do not identify control-plane deletion API callers.',
    'VPC Flow Logs alone|Flow records describe network connections rather than API identities.',
    'The RDS free storage metric|Capacity metrics do not record who issued a deletion request.');
  s('compute','security','A private EC2 fleet needs audited interactive administration without bastion servers. <g>No inbound management ports may be opened</g>. Which design should be selected?','ssm',
    'Session Manager with the agent, instance role, and service connectivity|The agent establishes outbound management channels authorized by IAM.',
    'A public bastion with SSH allowed from every address|This introduces both a bastion and an inbound management port.',
    'A public RDP listener on every instance|Public inbound management access violates the stated requirement.',
    'A Network Load Balancer forwarding port 22|Load balancing SSH does not eliminate inbound management access.');
  s('networking','security','A network ACL allows inbound HTTPS but responses fail. <g>The ACL has no outbound allow rules</g>. Which change enables return traffic for internet clients?','vpc',
    'Allow the required outbound client ephemeral port range|Network ACLs are stateless and require explicit return-traffic permission.',
    'Allow only outbound destination port 443|Responses go to the client source ephemeral port, not its destination service port.',
    'Enable security group state tracking on the ACL|Network ACLs cannot be changed into stateful security groups.',
    'Add another inbound rule for destination port 443|The missing rule is in the outbound response path.');
  s('storage','security','Two partners upload objects to a shared S3 bucket. The bucket owner wants <g>ownership of new objects and access controlled only by policies</g>. Which setting fits?','s3',
    'S3 Object Ownership set to Bucket owner enforced|This disables ACLs and makes the bucket owner own uploaded objects.',
    'Public-read ACLs on every upload|Public ACLs expose data and do not establish the requested policy-only model.',
    'Requester Pays on the bucket|Billing responsibility does not determine object ownership.',
    'S3 Transfer Acceleration|Transfer routing does not configure ownership or permissions.');
  s('security','security','A fleet must be assessed continuously for suspicious API and network activity such as credential misuse. Which managed service fits?','guard',
    'Amazon GuardDuty|GuardDuty analyzes supported telemetry for malicious and unauthorized activity.',
    'AWS Pricing Calculator|Cost estimation does not detect threats.',
    'Amazon Macie alone|Macie focuses on sensitive data discovery in S3 rather than general threat detection.',
    'AWS DataSync|Data transfer automation does not analyze account threats.');
  s('security','security','Employees use a corporate identity provider. The company wants <g>centralized workforce access to many AWS accounts without separate IAM users</g>. What should it implement?','identity',
    'IAM Identity Center connected to the corporate identity source|Federated workforce assignments provide account access without individual IAM users.',
    'One shared IAM administrator user|A shared user removes individual attribution and is not workforce federation.',
    'A Cognito identity for each EC2 instance|Application identities do not provide centralized workforce account assignments.',
    'Separate IAM users with identical passwords in every AWS account|Per-account permanent users do not provide the requested central workforce federation.');
  m('storage','security','A partner role in another account must download an SSE-KMS encrypted S3 object. It already has identity permissions for s3:GetObject and kms:Decrypt. <g>Neither resource policy currently permits the partner</g>. What must the owner configure?','kms',
    'A bucket policy permitting the partner role to read the object|Cross-account S3 access needs permission from the resource owner.',
    'A KMS key policy permitting the partner to decrypt|S3 encryption adds a separate key authorization requirement.',
    'A public object ACL instead of the requested role access|Public exposure is unnecessary and does not grant KMS decryption.',
    'A lifecycle transition to S3 Standard-IA|Storage class changes do not grant object or key permissions.',
    'A security group on the S3 bucket|S3 buckets do not have VPC security groups.');
  s('security','security','A security team needs to track whether EBS volumes become unencrypted and retain configuration history. Which service fits?','config',
    'AWS Config with an appropriate compliance rule|Config records resource configurations and evaluates them against rules.',
    'CloudTrail alone with no rule or evaluation|API history alone does not supply continuous resource compliance evaluation.',
    'An S3 inventory report|S3 object inventory does not evaluate EBS configurations.',
    'A Savings Plan|A billing commitment does not monitor encryption settings.');

  s('databases','resilience','A transactional RDS database must <g>recover automatically from a primary instance or AZ failure</g>. It does not need additional read capacity. What should be enabled?','rds',
    'An RDS Multi-AZ DB instance deployment|A synchronous standby supports managed failover across Availability Zones.',
    'Only a read replica in the same AZ|A read replica is not an equivalent automatic Multi-AZ standby configuration.',
    'Only a weekly manual snapshot|Snapshots require restoration and cannot provide automatic instance failover.',
    'A larger single-AZ instance|More capacity does not remove the AZ failure dependency.');
  m('serverless','resilience','An order API calls a payment worker synchronously. Worker outages cause lost requests. The architecture must <g>buffer orders durably and tolerate duplicate delivery</g>. What should change?','sqs',
    'Place an SQS queue between the API and worker|The queue retains accepted work while workers are unavailable.',
    'Make payment processing idempotent with a durable order identifier|Idempotency prevents a redelivered order from causing duplicate side effects.',
    'Delete messages before charging the customer|Early deletion can permanently lose work when processing fails.',
    'Store the backlog only in worker memory|Memory does not durably survive worker failure.',
    'Retry indefinitely in the HTTP connection only|A client connection is not a durable work buffer.');
  s('serverless','resilience','A worker usually takes six minutes per SQS message, but visibility is 30 seconds. Other workers process the same work. What should the architect do?','sqs',
    'Set suitable visibility and extend it during long processing, while retaining idempotency|Visibility reduces overlapping processing; standard queues still require duplicate-safe consumers.',
    'Reduce visibility to one second|Shorter visibility exposes unfinished messages sooner.',
    'Increase message retention to fourteen days without changing visibility|Retention controls how long messages exist; it does not delay redelivery during processing.',
    'Delete each message immediately on receipt|This risks losing work if the worker fails before completion.');
  s('serverless','resilience','One malformed message repeatedly fails and blocks useful work. Operations needs <g>failed messages isolated after several attempts</g>. Which configuration fits?','sqs',
    'A dead-letter queue with an appropriate maxReceiveCount|A redrive policy isolates messages that repeatedly fail processing.',
    'A visibility timeout of zero for all messages|Immediate visibility does not isolate poison messages.',
    'A retention period of one minute|Short retention can delete valid backlog without targeted failure isolation.',
    'A larger worker instance only|More CPU does not fix malformed input or provide a failure queue.');
  s('networking','resilience','An application has healthy deployments in two Regions. The secondary should receive traffic <g>only when the primary health check fails</g>. Which DNS policy fits?','dns',
    'Route 53 failover routing with health checks|Failover records distinguish primary and secondary endpoints.',
    'Simple routing with no health check|A static answer does not implement health-based standby routing.',
    'Geolocation routing without health checks|User location alone does not determine primary failure.',
    'A longer DNS TTL as the only change|Caching duration does not add health-aware failover.');
  s('storage','resilience','An S3 application needs a copy of <g>new objects in another Region for disaster recovery</g>. What should be configured?','s3',
    'Versioning on both buckets and cross-Region replication with an appropriate role|S3 replication asynchronously copies eligible object versions to another Region.',
    'Transfer Acceleration on the source only|Accelerated client transfers do not create a destination recovery copy.',
    'A second prefix in the same bucket|A prefix is not an independent regional copy.',
    'Enable same-Region replication to a second bucket in the source Region|Same-Region replication does not create the required recovery copy in another Region.');
  s('compute','resilience','A stateless service runs in an Auto Scaling group across two AZs. The ALB marks instances unhealthy, but EC2 status checks pass. <g>The group must replace application-unhealthy targets</g>. What should be changed?','asg',
    'Enable Elastic Load Balancing health checks for the Auto Scaling group|The group can replace instances that fail load balancer health evaluation.',
    'Disable the ALB health check|Removing detection does not repair unhealthy application instances.',
    'Add a static Elastic IP to each target|Stable addresses do not trigger health-based replacement.',
    'Use only EC2 status checks indefinitely|Infrastructure checks may pass despite application failure.');
  s('databases','resilience','A database administrator accidentally drops a production table at 14:05. Automated RDS backups are enabled. The team needs <g>a database state immediately before the error</g>. What should it do?','rds',
    'Perform point-in-time recovery to a new DB instance before 14:05|Backup and transaction-log recovery can reconstruct an earlier database state.',
    'Fail over to the synchronous standby after the deletion|The logical deletion is normally replicated to the standby.',
    'Increase provisioned IOPS|Additional I/O capacity cannot recover deleted rows.',
    'Reboot the existing instance|A reboot does not undo committed transactions.');
  s('serverless','resilience','A workflow coordinates three APIs and must <g>retry transient failures with backoff and handle permanent errors explicitly</g>. Which service minimizes orchestration code?','step',
    'AWS Step Functions with Retry and Catch states|State-machine error handling supports retries and alternate failure paths.',
    'A single cron expression|A schedule alone does not coordinate per-step failures.',
    'A security group|Network permissions do not orchestrate application workflows.',
    'A long sequence of manual console actions|Manual actions do not provide automated workflow recovery.');
  s('databases','resilience','An Aurora cluster has one writer and no reader instances. The team wants <g>a ready compute failover target in another AZ</g>. What should it add?','aurora',
    'An Aurora Replica in a different Availability Zone|A replica provides compute that can be promoted if the writer fails.',
    'An additional writer endpoint DNS alias only|A DNS alias does not provision failover compute.',
    'A larger parameter group|A parameter group configures behavior, not standby instances.',
    'A second schema on the writer|A schema shares the same underlying compute failure domain.');
  s('storage','resilience','EC2 processing jobs write valuable intermediate files to instance store. Files disappear after termination. The team needs <g>data to survive instance termination</g>. Which change meets this requirement?','ec2',
    'Write checkpoints to S3 and restore them when a replacement starts|Durable object storage separates checkpoint lifetime from the EC2 host.',
    'Use a larger instance-store disk|More ephemeral capacity does not change termination durability.',
    'Rely on an AMI created before the processing job began|The earlier AMI does not contain checkpoints produced later by the running job.',
    'Attach an Elastic IP|A network address does not preserve files.');
  m('compute','resilience','An ALB serves two AZs, but all application targets are in one AZ. The service must <g>continue serving after loss of either AZ</g>. Which actions are appropriate?','asg',
    'Run application instances in an Auto Scaling group across both AZs|Compute capacity must exist in independent zone failure domains.',
    'Maintain sufficient surviving-zone capacity for required traffic|Multi-AZ placement alone does not guarantee adequate capacity after a failure.',
    'Pin all targets to the fastest single subnet|A single subnet remains tied to one Availability Zone.',
    'Remove the load balancer health checks|Without health-based routing the ALB may continue sending traffic to failed targets.',
    'Store all session state only in one target memory|Local state creates a dependency on the failed application instance.');
  s('serverless','resilience','Inventory events must reach billing and analytics independently. Each consumer needs <g>its own durable backlog and retry behavior</g>. Which design fits?','sns',
    'Publish to SNS with a separate SQS subscription for each consumer|Fanout gives each service its own durable work queue.',
    'Have both consumers compete on one SQS queue|Competing consumers divide messages instead of each receiving every event.',
    'Send events only to the faster consumer|The other service would not receive its required event stream.',
    'Store events in an EC2 process variable|Process memory does not provide independent durable backlogs.');
  s('resilience','resilience','A legacy application requires regional recovery with <g>continuous block replication and launchable recovery servers</g>. Which service directly supports this?','drs',
    'AWS Elastic Disaster Recovery|DRS replicates source servers into a staging area for recovery launch.',
    'AWS Cost Explorer|Cost analysis does not replicate operating-system volumes.',
    'An S3 static website|Static hosting does not recover server block devices.',
    'AWS Backup with one full server backup each night only|Nightly backup alone does not provide the requested continuous block replication and recovery staging.');
  s('resilience','resilience','A company tolerates hours of recovery and wants <g>the lowest ongoing infrastructure cost for disaster recovery</g>. Which strategy is the best fit?','backup',
    'Backup and restore with tested infrastructure automation|Keeping backups without a running recovery stack minimizes ongoing compute cost.',
    'Active-active deployments at full capacity in two Regions|Full duplicate serving capacity has higher ongoing cost.',
    'A full-sized hot standby with continuous serving capacity|A hot standby keeps substantial infrastructure running.',
    'Three fully provisioned regional copies|Additional always-on stacks exceed the stated recovery-cost objective.');
  s('storage','resilience','A Linux fleet needs shared files across AZs and must tolerate an AZ outage. Which file-system deployment is appropriate?','efs',
    'Regional EFS with mount targets in the application AZs|Regional EFS stores data across AZs and supports shared NFS access.',
    'EFS One Zone as the only data copy|One Zone concentrates storage in one AZ.',
    'One EBS volume mounted across AZ boundaries|EBS volumes are AZ-scoped block devices.',
    'Instance store on the first application server|Local ephemeral storage creates a single-host dependency.');
  s('serverless','resilience','An event-driven consumer may receive the same business event more than once. It must <g>avoid duplicate fulfillment despite retries</g>. Which approach fits?','dynamo',
    'Conditionally record the event ID in DynamoDB and coordinate fulfillment idempotently|A durable conditional operation can detect repeated business events.',
    'Assume network delivery occurs exactly once|Distributed retries can produce repeated delivery.',
    'Remember IDs only in the Lambda execution environment|An execution environment is temporary and not shared across all invocations.',
    'Disable every retry while ignoring failures|Suppressing retries can lose legitimate fulfillment requests.');

  s('databases','performance','A reporting workload saturates an RDS primary with read-only queries. Reads can tolerate replication lag. Which change best isolates this workload?','rds',
    'Create a read replica and direct reports to its endpoint|Read replicas provide separate capacity for asynchronous read scaling.',
    'Direct reports to a Multi-AZ DB instance standby|That standby does not serve application reads.',
    'Run more reports on the primary endpoint|This adds pressure to the already constrained primary.',
    'Enable database deletion protection|Deletion controls do not add read throughput.');
  s('storage','performance','An HPC job reads a large S3 training dataset through POSIX file calls and requires <g>high aggregate parallel file throughput</g>. Which service fits?','lustre',
    'FSx for Lustre linked to the S3 dataset|Lustre provides a parallel file system with S3 integration for compute workloads.',
    'S3 Glacier Deep Archive mounted as a disk|Deep Archive requires restore and is not a POSIX parallel file system.',
    'A single small EBS volume shared across AZs|This is neither a cross-AZ shared file system nor a parallel storage design.',
    'AWS Secrets Manager|Secret storage does not provide high-throughput dataset files.');
  s('networking','performance','Users worldwide repeatedly download identical static assets from one Region. The team needs <g>lower viewer latency and fewer origin reads</g>. What should it use?','cf',
    'CloudFront caching with suitable cache headers|Edge caches serve reusable objects closer to viewers and reduce origin requests.',
    'Only a larger origin security group|Network rules do not cache assets near users.',
    'S3 versioning as the only change|Versioning preserves object history without edge delivery.',
    'Route 53 with a very long TTL only|DNS caching does not cache the downloaded object payloads.');
  s('databases','performance','A DynamoDB application requires <g>microsecond reads for repeatedly requested eventually consistent items</g>. Which managed cache integrates directly?','dynamo',
    'DynamoDB Accelerator with a compatible client|DAX caches DynamoDB data for low-latency eventually consistent access.',
    'An RDS Proxy endpoint|RDS Proxy manages relational database connections, not DynamoDB item caches.',
    'An S3 gateway endpoint only|Private routing does not cache DynamoDB results.',
    'An Aurora reader endpoint|Aurora is a different database engine and does not transparently cache DynamoDB.');
  m('databases','performance','A Lambda API overloads MySQL with short-lived connections during bursts. <g>Connection setup is the bottleneck, while database queries are indexed</g>. Which changes help?','rds',
    'Use RDS Proxy to pool and reuse database connections|The proxy manages connections between transient clients and the database.',
    'Bound Lambda concurrency to a database-safe level|Concurrency control prevents uncontrolled simultaneous demand on the backend.',
    'Create a new database connection for every SQL statement|More connection churn worsens the identified bottleneck.',
    'Disable all database authentication|Authentication removal is not an appropriate connection-management design.',
    'Add an S3 lifecycle transition|Object lifecycle rules do not pool relational connections.');
  s('compute','performance','A stateless web tier must track demand around <g>a target average CPU utilization</g> with little custom scaling logic. Which policy fits?','asg',
    'Target tracking scaling using average CPU utilization|Target tracking adjusts group capacity around the selected metric target.',
    'Manual capacity changes every month|Manual infrequent changes do not track fluctuating CPU demand.',
    'An S3 replication rule|Object replication does not manage EC2 group capacity.',
    'A fixed single instance with scale-out disabled|Fixed capacity cannot expand in response to demand.');
  s('serverless','performance','Multiple analytics consumers need <g>to independently read and replay the same ordered-per-shard stream</g>. Which service is appropriate?','kinesis',
    'Kinesis Data Streams with suitable retention and consumer configuration|Streams retain records and allow independent consumers to read shard order.',
    'One standard SQS queue shared by competing consumers|Messages are divided among consumers rather than independently replayed by each.',
    'An SNS email subscription|Email delivery is not a replayable ordered stream.',
    'A single Lambda environment variable|A configuration variable cannot store and replay a shared stream.');
  s('storage','performance','A large EC2 application needs <g>predictable low-latency block I/O for a critical database</g>. It requires provisioned IOPS beyond general-purpose defaults. Which storage fits?','ec2',
    'An appropriate Provisioned IOPS SSD EBS volume such as io2|Provisioned IOPS volumes target demanding low-latency block workloads.',
    'S3 Glacier Deep Archive|Archive object storage does not provide low-latency database block I/O.',
    'EBS Cold HDD for random transactional I/O|Cold HDD targets infrequent throughput-oriented access, not this random IOPS requirement.',
    'An S3 website endpoint|Website object access is not an attached block device.');
  s('networking','performance','A global multiplayer application uses UDP and needs <g>static anycast IP addresses and routing over the AWS global network</g>. Which service fits?','ga',
    'AWS Global Accelerator with supported regional endpoints|Global Accelerator supports UDP and provides static anycast addresses.',
    'CloudFront as a UDP packet proxy|CloudFront is an HTTP content delivery service, not a generic UDP accelerator.',
    'A single NAT gateway|NAT does not provide global inbound anycast acceleration.',
    'An S3 access point|An S3 access point manages object access, not UDP application routing.');
  s('databases','performance','A DynamoDB table is throttling on one partition key although aggregate capacity is available. Which data-model change addresses the cause?','dynamo',
    'Distribute writes across more partition-key values|Higher key cardinality spreads work rather than concentrating a hot key.',
    'Use the same constant partition key for every item|A single key intensifies the hot-partition pattern.',
    'Increase the item size with unused attributes|Larger items consume more capacity per operation.',
    'Add a GSI using the same hot partition key for all writes|An index does not redistribute base-table writes concentrated on one partition key.');
  s('serverless','performance','A synchronous Lambda API has sporadic bursts and unacceptable cold-start latency. It needs <g>pre-initialized execution environments</g>. Which feature fits?','lambda',
    'Provisioned concurrency on an appropriate version or alias|Provisioned concurrency prepares environments before requests arrive.',
    'Reserved concurrency alone|Reserved concurrency controls capacity limits but does not pre-initialize environments.',
    'A longer function timeout only|Timeout controls maximum duration rather than initialization delay.',
    'An additional SQS dead-letter queue only|Failure isolation does not prewarm synchronous function environments.');
  s('storage','performance','Clients upload multi-gigabyte objects over unreliable links. They need <g>parallel transfer and retries of only failed parts</g>. What should they use?','s3',
    'S3 multipart upload|Independent parts allow parallelism and targeted retry before final completion.',
    'One single PUT that restarts the whole object on failure|This cannot retry only failed object parts.',
    'A single HTTP PUT with a longer client timeout|A longer timeout does not allow retries of individual failed object parts.',
    'A Glacier restore request before uploading|Restoration concerns archived existing objects, not multipart ingestion.');
  s('compute','performance','A distributed compute application requires <g>tight network proximity among EC2 instances in one AZ</g>. Which placement strategy should be selected?','ec2',
    'A cluster placement group|Cluster placement targets high-throughput low-latency communication within one AZ.',
    'A spread placement group across AZs|Spread placement emphasizes hardware isolation rather than proximity.',
    'Separate Regions for each worker|Regional separation adds network distance and latency.',
    'A partition placement group chosen only for isolation|Partitioning targets correlated-failure isolation, not the closest placement.');
  s('storage','performance','A Windows application requires <g>SMB shares with Active Directory integration</g> and a managed file server. Which service fits?','fsx',
    'Amazon FSx for Windows File Server|It provides native SMB file shares and Active Directory integration.',
    'Regional EFS accessed directly as SMB|EFS provides NFS, not a native Windows SMB service.',
    'S3 Glacier Flexible Retrieval|Archive object storage is not a live SMB share.',
    'A DynamoDB global secondary index|A database index does not provide Windows file shares.');
  s('serverless','performance','An application must ingest sensor events and deliver them to S3 with <g>managed buffering and optional format conversion</g>. It does not need custom stream consumers. What fits?','firehose',
    'Amazon Data Firehose|Firehose manages delivery buffering and supported transformations to destinations such as S3.',
    'A manually scaled EC2 FTP server|This adds unnecessary ingestion and capacity administration.',
    'Route 53 Resolver|DNS resolution does not ingest streaming event payloads.',
    'An IAM permissions boundary|Permission limits do not deliver buffered records.');

  s('compute','cost','A batch workload checkpoints frequently and can restart after interruption. It requires <g>the lowest suitable EC2 compute cost</g>. Which purchase model fits?','ec2',
    'Spot Instances with interruption-aware orchestration|Spot discounts suit flexible workloads designed to handle capacity interruption.',
    'Dedicated Hosts solely for lower price|Dedicated host allocation is not the lowest-cost choice for this flexible workload.',
    'On-Demand Capacity Reservations without a discount commitment|Capacity reservation alone does not provide the requested discount.',
    'Always use the largest On-Demand instance|Oversized On-Demand capacity ignores flexibility and utilization.');
  s('storage','cost','An archive retains data for ten years. It is rarely retrieved, and <g>a 48-hour bulk restore is acceptable</g>. Which storage class fits the storage-cost goal?','s3',
    'S3 Glacier Deep Archive|Deep Archive targets long-lived rarely accessed data with hours-long restoration.',
    'S3 Standard for all ten years|Frequent-access pricing is unnecessary for the stated retrieval tolerance.',
    'S3 Express One Zone|This targets high-performance frequent access rather than economical long-term archiving.',
    'EBS io2 volumes|Provisioned high-performance block storage is unnecessary for cold object archives.');
  s('networking','cost','Private workers transfer terabytes each month to S3 through NAT. The team needs <g>to remove NAT processing for S3 traffic</g>. What should it add?','vpc',
    'An S3 gateway endpoint and matching route table associations|Gateway endpoint traffic bypasses NAT processing charges for the S3 path.',
    'A second NAT gateway for the same S3 route|Additional NAT does not remove NAT processing from that traffic.',
    'An internet-facing ALB|An ALB is not an S3 egress-cost optimization.',
    'More public IP addresses on unrelated instances|Public addressing elsewhere does not change the workers route.');
  s('databases','cost','A DynamoDB table has unpredictable spikes and long idle periods. Capacity planning is difficult. Which mode best matches <g>paying for variable requests without provisioning throughput</g>?','dynamo',
    'DynamoDB on-demand capacity|On-demand bills for requests and manages throughput scaling without provisioned capacity settings.',
    'High fixed provisioned capacity with no scaling|Idle provisioned throughput creates unnecessary capacity cost.',
    'A dedicated EC2 cluster sized for the largest spike|Always-on peak capacity ignores the idle periods.',
    'Provisioned capacity set to zero with no changes|This is not a valid strategy for serving unpredictable production traffic.');
  s('storage','cost','An S3 dataset has changing and unpredictable access patterns. The team needs <g>automatic tier selection while avoiding restore-required archive tiers</g>. What fits?','s3',
    'S3 Intelligent-Tiering with optional asynchronous archive tiers disabled|Automatic access tiers adapt to usage while retaining immediate retrieval.',
    'Move everything to Deep Archive immediately|Deep Archive requires restoration and fails the immediate-access constraint.',
    'Keep every object in Standard without tiering|This does not automatically optimize storage tiers.',
    'Delete objects after one day|Deletion does not preserve the required dataset.');
  m('compute','cost','A development fleet is used only on weekdays during office hours. The team needs <g>lower compute spend without losing EBS data</g>. Which actions are appropriate?','ec2',
    'Schedule instance stops outside the working window|Stopped instances avoid running compute charges while preserving attached EBS.',
    'Start the instances before developers need them|A schedule restores availability for the required work period.',
    'Terminate instances and delete every EBS volume nightly|Deleting volumes violates the data-retention requirement.',
    'Hibernate the instances and assume EBS storage becomes free|Hibernation can reduce running compute but does not eliminate EBS storage charges.',
    'Purchase extra idle On-Demand capacity|More unused capacity raises spending.');
  s('storage','cost','Millions of abandoned multipart upload parts accumulate in an S3 bucket. Which configuration most directly reduces their ongoing storage cost?','s3',
    'A lifecycle rule to abort incomplete multipart uploads after a suitable interval|The rule cleans up uploaded parts that never become completed objects.',
    'A lifecycle rule only for current completed object versions|Incomplete multipart parts require their specific cleanup action.',
    'Enable versioning and take no cleanup action|Versioning does not automatically remove incomplete upload parts.',
    'Enable Transfer Acceleration|Acceleration does not clean up stored incomplete uploads.');
  s('compute','cost','An application has stable compute usage for the next year but may move between EC2 families and Fargate. Which commitment provides <g>compute-service flexibility</g>?','costs',
    'Compute Savings Plans sized to the stable baseline|Compute Savings Plans can cover eligible EC2 and Fargate usage within a spend commitment.',
    'A Standard Reserved Instance tied to one EC2 configuration|This does not provide the requested cross-service Fargate flexibility.',
    'An On-Demand Capacity Reservation alone|Reservation of capacity does not itself discount cross-service compute.',
    'S3 Reserved Capacity|This is not a purchase model for EC2 and Fargate compute.');
  s('databases','cost','A cacheable product catalog causes repeated identical database reads. The team wants <g>to reduce backend read demand</g> while accepting short staleness. Which design helps?','cache',
    'Cache popular results in ElastiCache with suitable TTLs|Caching reuses results and reduces repeated database operations.',
    'Increase the database size indefinitely without measuring reads|Oversizing adds cost without addressing repeated queries.',
    'Disable all query indexes|Removing useful indexes usually increases work per query.',
    'Run a full table scan for each catalog view|Repeated scans increase rather than reduce backend consumption.');
  s('costs','cost','A company needs an alert when monthly forecasted AWS spending exceeds a threshold. It does not request automatic shutdowns. Which service fits?','costs',
    'AWS Budgets with forecasted cost notifications|Budgets can notify subscribers when forecasted costs cross configured thresholds.',
    'A Route 53 health check|Endpoint health checks do not forecast account spending.',
    'An IAM password policy|Password controls do not monitor billing forecasts.',
    'An S3 replication metric|Object replication metrics do not forecast total AWS cost.');
  s('storage','cost','An application uses gp2 EBS volumes enlarged only to obtain more IOPS. Storage needs are small. Which change can <g>decouple provisioned performance from capacity</g>?','ec2',
    'Evaluate gp3 with separately configured IOPS and throughput|gp3 allows performance provisioning without increasing storage capacity just for baseline IOPS.',
    'Double every gp2 volume again|More storage may raise cost while preserving the same coupling.',
    'Move the transactional database to Deep Archive|Archive objects cannot replace live low-latency block storage.',
    'Add unused snapshots every minute|Extra snapshots do not change live-volume performance configuration.');
  s('serverless','cost','An SQS worker polls continuously and often receives empty responses. Which setting reduces <g>unnecessary receive requests while waiting for work</g>?','sqs',
    'Enable long polling with an appropriate receive wait time|Long polling waits for messages and reduces empty responses.',
    'Increase short-poll frequency|More empty requests increase API activity.',
    'Set visibility to zero|Visibility controls in-flight messages, not waiting on an empty queue.',
    'Delete the queue between polls|Queue deletion risks losing accepted work and does not provide polling efficiency.');
  s('costs','cost','A company needs cost reports grouped by application owner across accounts. Resources already have an Owner tag. What must be done for <g>tag-based billing analysis</g>?','costs',
    'Activate the user-defined cost allocation tag and analyze eligible costs|Activation makes the tag available for supported billing allocation and reporting.',
    'Group only by AWS service and assume that identifies each application owner|Service-level grouping does not allocate shared-service usage by the Owner tag.',
    'Add an outbound security group rule|Network rules do not activate billing tags.',
    'Enable consolidated billing without activating the Owner allocation tag|Billing aggregation alone does not activate that custom tag as a cost-reporting dimension.');
  end('Production trade-offs and operational recovery');

  // Mock 3.
  s('security','security','An acquired company must access a few production resources using its existing SAML provider. The architect must <g>avoid creating permanent IAM users</g>. Which approach fits?','iam',
    'Federate the provider to IAM roles using STS|Federation exchanges authenticated identity assertions for temporary role credentials.',
    'Create access keys for every employee|Permanent per-person keys violate the requested credential model.',
    'Share one root password with the acquired company|Root sharing removes individual authorization and exposes unrestricted access.',
    'Put employee passwords in an S3 bucket|Password storage does not establish federated AWS authorization.');
  s('storage','security','A legal archive has a fixed seven-year retention period. <g>No administrator or root user may shorten retention or delete protected versions</g>. What should be used?','s3',
    'S3 Object Lock compliance mode|Compliance retention cannot be bypassed or shortened even by root.',
    'Object Lock governance mode with bypass rights|Authorized bypass can defeat the required no-exceptions retention.',
    'A bucket lifecycle expiration rule only|Expiration is deletion scheduling, not immutable retention enforcement.',
    'S3 Versioning without Object Lock|Authorized users can permanently delete unprotected versions.');
  s('networking','security','A vendor exposes an internal service to many customer VPCs. The customers need <g>private service access without full VPC-to-VPC routing</g>. What should the vendor offer?','vpc',
    'A PrivateLink endpoint service backed by an appropriate load balancer|Interface endpoints expose the specific service without general network peering.',
    'Transitive VPC peering through a shared customer VPC|VPC peering is not transitive and exposes a broader routing model.',
    'A public IP address and no authentication|Public exposure does not satisfy private service access.',
    'An internet gateway in every private subnet|Internet gateways do not provide private endpoint service connectivity.');
  m('security','security','A role must access only one S3 prefix. <g>It needs to list that prefix and read its objects, with no write permissions</g>. Which permissions should be granted?','iam',
    's3:ListBucket on the bucket with an s3:prefix condition|Listing is a bucket action and can be narrowed to the permitted prefix.',
    's3:GetObject on object ARNs under the prefix|Object reads require object-resource permission scoped to that path.',
    's3:* on all resources|Wildcard access exceeds both resource scope and read-only requirements.',
    's3:PutObject on the entire bucket|Write permission is unnecessary and explicitly outside the requirement.',
    'AdministratorAccess attached to the role|Administrator access is much broader than prefix-scoped reading.');
  s('security','security','A developer can create roles for a deployment system but must <g>never grant those roles privileges above an approved maximum</g>. Which IAM mechanism supports this ceiling?','iam',
    'Require an appropriate permissions boundary on the created roles|A boundary limits the effective permissions identity policies can grant.',
    'Attach the approved maximum policy but permit unrestricted additional role policies|An ordinary allow policy is not a boundary; extra policies can grant additional permissions.',
    'Allow unrestricted iam:PassRole for all roles|Unrestricted role passing can expand privilege rather than cap it.',
    'Lengthen the account password minimum|Password complexity does not constrain a created role policy.');
  s('databases','security','An application supports IAM authentication for RDS. The company wants <g>short-lived authentication tokens instead of stored database passwords</g>. What should it configure?','rds',
    'Enable IAM database authentication and grant rds-db:connect for the mapped user|Authorized clients generate temporary tokens for the supported database login.',
    'Store the database master password in source code|A stored master password violates the token-based credential requirement.',
    'Make the database publicly accessible without authentication|Public exposure removes security rather than implementing IAM database authentication.',
    'Enable S3 default encryption|An S3 storage setting cannot change database login authentication.');
  s('storage','security','An application generates confidential reports in S3. A recipient without an AWS account needs <g>temporary access to exactly one report</g>. What should the application generate?','s3',
    'A short-lived presigned GetObject URL|A signed URL delegates a time-limited operation for the specific object.',
    'A public-read policy for the entire bucket|Bucket-wide permanent public access exceeds the requested scope.',
    'The application role access key|Sharing broad credentials is unnecessary and exposes other authorized operations.',
    'A CloudFront origin access control identifier sent directly as a download URL|OAC authorizes origin requests; its identifier does not grant a recipient temporary object access.');
  s('security','security','A security team must detect EC2 instances with public IPs and automatically remediate them through a workflow. Which design best supports <g>configuration-based compliance automation</g>?','config',
    'An AWS Config rule with an appropriate remediation action|Config evaluates resource state and supports automated remediation workflows.',
    'A Route 53 health check alone|Endpoint reachability does not evaluate the requested configuration policy.',
    'Only a monthly manual billing review|Billing review cannot continuously assess or remediate public addressing.',
    'A larger Auto Scaling maximum|Capacity limits do not implement configuration compliance.');
  s('networking','security','A company needs network connection metadata for troubleshooting rejected traffic in a VPC. It does not need packet payloads. Which feature fits?','vpc',
    'VPC Flow Logs with suitable capture settings|Flow Logs record connection metadata and ACCEPT or REJECT decisions.',
    'CloudTrail S3 data events|S3 object API logs are not VPC connection flow records.',
    'S3 Versioning|Object history does not describe network connections.',
    'An EC2 key pair|SSH authentication keys do not capture network flow metadata.');
  s('security','security','A regulated application requires <g>dedicated hardware security modules under customer control</g> for cryptographic operations. Which managed AWS service is appropriate?','cloudhsm',
    'AWS CloudHSM|CloudHSM provides dedicated HSMs with customer control over cryptographic users and keys.',
    'A KMS AWS managed key with no customer HSM administration|An AWS managed KMS key does not provide dedicated customer-administered HSM users and hardware control.',
    'A KMS AWS-owned key chosen solely for dedicated customer HSM control|AWS-owned keys do not give the customer dedicated HSM administration.',
    'A CloudFront signed cookie|Content-access signing is not a dedicated HSM service.');
  m('storage','security','A company enables encryption for all newly created EBS volumes. It also has existing unencrypted volumes. <g>Existing data must be moved to encrypted EBS storage</g>. What actions are appropriate?','ec2',
    'Create snapshots and copy them with encryption enabled|An encrypted snapshot copy provides an encrypted basis for replacement volumes.',
    'Create encrypted replacement volumes and plan a validated cutover|Existing unencrypted volumes are replaced rather than encrypted in place.',
    'Assume encryption by default rewrites all existing volumes|Default encryption affects new resources, not existing unencrypted storage.',
    'Enable EBS encryption by default and continue using the existing unencrypted volume|Default encryption does not retroactively encrypt an existing volume in place.',
    'Change only the security group|Network rules do not encrypt stored blocks.');
  s('security','security','A public application needs protection against large network and transport-layer DDoS attacks, with <g>enhanced protections and access to specialized response support</g>. Which option fits?','waf',
    'AWS Shield Advanced for eligible protected resources|Shield Advanced adds enhanced DDoS protections and response support.',
    'AWS Shield Standard assumed to include all Advanced response-support features|Standard protection does not provide the full requested Advanced support and protection capabilities.',
    'A single larger EC2 instance only|Instance size is not a managed DDoS response capability.',
    'An S3 lifecycle policy|Object retention does not mitigate network floods.');
  s('security','security','Containers in the same ECS cluster call different AWS services. Security requires <g>distinct least-privilege application permissions per task</g>. What should be used?','ecs',
    'Separate ECS task IAM roles|Task roles scope runtime application permissions to each task definition.',
    'One administrator instance role shared by all applications|Shared broad host permissions defeat per-task least privilege.',
    'Only the task execution role for all application API calls|The execution role serves ECS launch operations, not the application task role purpose.',
    'Hardcoded IAM user keys in every image|Embedded long-lived keys are unnecessary and difficult to control per task.');
  s('networking','security','An IPv6 private workload must initiate internet connections while <g>blocking internet-initiated connections through the gateway</g>. Which gateway fits?','vpc',
    'An egress-only internet gateway|It provides stateful outbound IPv6 internet access without inbound initiation.',
    'An ordinary internet gateway alone|An internet gateway does not itself enforce egress-only IPv6 initiation.',
    'An S3 gateway endpoint|An S3 endpoint does not provide general IPv6 internet egress.',
    'A virtual private gateway without a VPN|A VPN attachment is not general internet egress.');
  s('security','security','A CloudTrail archive must provide evidence that log files have not been changed after delivery. Which feature supports <g>cryptographic log integrity verification</g>?','trail',
    'CloudTrail log file integrity validation|Digest files support verification that delivered logs remain intact.',
    'S3 Versioning without digest validation|Version history can preserve object copies but is not cryptographic validation of delivered CloudTrail logs.',
    'S3 default encryption without log integrity validation|Encryption at rest protects confidentiality but does not provide CloudTrail signed digest verification.',
    'A Cost Explorer report|Billing analytics do not verify CloudTrail file integrity.');
  s('security','security','A Lambda function only needs to write to a specific DynamoDB table. Which design best implements <g>least privilege without embedded keys</g>?','lambda',
    'A function execution role allowing required writes on that table|Lambda assumes the role and supplies temporary credentials for scoped access.',
    'An administrator user key in the deployment ZIP|Permanent broad credentials exceed the function requirements.',
    'A public table policy allowing every principal|Public permissions are unnecessary and do not enforce least privilege.',
    'An EC2 key pair passed as a password|SSH keys do not authorize DynamoDB API writes.');
  s('storage','security','A bucket is encrypted with a customer managed KMS key. An application has S3 read permission but receives access denied for encrypted objects. Which permission should be checked next?','kms',
    'kms:Decrypt authorization for the object encryption key|Reading SSE-KMS objects also requires authorization to decrypt with KMS.',
    'ec2:StartInstances on every instance|EC2 startup permission is unrelated to object decryption.',
    'route53:ChangeResourceRecordSets|DNS write permission does not authorize KMS use.',
    's3:CreateBucket only|Bucket creation is not the missing decryption operation.');
  s('networking','security','A private VPC has no NAT. Applications need to call Secrets Manager APIs without public connectivity. Which networking component fits?','vpc',
    'A Secrets Manager interface VPC endpoint with suitable DNS and security rules|PrivateLink provides private API connectivity to the supported service.',
    'An S3 gateway endpoint only|S3 gateway endpoints do not carry Secrets Manager API calls.',
    'A Secrets Manager endpoint policy without creating the interface endpoint|Authorization policy alone does not create the private network path to the service.',
    'A NAT instance with no internet route and no private service endpoint|Without a usable egress or endpoint path, the instance cannot connect to the service APIs.');
  m('security','security','A company wants to reduce long-lived employee credentials and limit accidental privileged access. Which TWO measures support this goal?','iam',
    'Use federation with temporary role sessions|Federation avoids separate permanent AWS access keys for each employee.',
    'Require deliberate assumption of a separately scoped administrative role|Separating normal and privileged sessions limits routine administrative exposure.',
    'Give every employee a permanent AdministratorAccess key|Broad permanent keys increase privileged exposure.',
    'Disable MFA for administrators|Removing authentication factors weakens privileged access protection.',
    'Share one privileged identity across the entire team|Shared identities reduce attribution and do not limit privilege exposure.');
  s('security','security','Auditors need a central view of security findings from GuardDuty and other supported services across accounts. Which service is appropriate?','hub',
    'AWS Security Hub CSPM with the relevant integrations|Security Hub aggregates supported security findings for centralized review.',
    'AWS DataSync|DataSync moves datasets rather than aggregating security findings.',
    'Amazon Route 53 Resolver|DNS forwarding does not consolidate security findings.',
    'An EC2 placement group|Instance placement does not provide security finding aggregation.');

  s('resilience','resilience','A recovery environment retains only minimal core database components and starts application capacity after a disaster. Which strategy describes this design?','drs',
    'Pilot light|A minimal always-on core is expanded into a complete recovery environment.',
    'Active-active full production capacity|Active-active serves production from multiple complete environments.',
    'Backup-only recovery with no running components|Pilot light retains live core components rather than backups alone.',
    'Full hot standby|A full hot standby already has a complete provisioned application stack.');
  s('databases','resilience','An application requires low-latency local DynamoDB reads and writes in two Regions and regional disaster resilience. It accepts eventual cross-Region replication. Which design fits?','dynamo',
    'DynamoDB global tables with replicas in both Regions|Global tables support multi-Region replication and local access.',
    'A local secondary index in one Region only|An LSI does not create a regional replica.',
    'A larger single-Region table only|Capacity expansion does not add regional independence.',
    'A manual JSON export once a year|A rare export does not support continuously available regional reads and writes.');
  m('serverless','resilience','A Lambda function asynchronously processes uploaded files. Some invocations fail after retries. Operations needs <g>durable failure capture and actionable alerts</g>. Which measures help?','lambda',
    'Configure an on-failure destination or supported dead-letter queue|Failure routing preserves unsuccessful asynchronous invocation information.',
    'Alarm on relevant invocation failure and destination delivery metrics|Monitoring makes repeated processing or delivery failures visible to operators.',
    'Assume asynchronous delivery cannot fail|Asynchronous invocation includes retry and failure scenarios.',
    'Store failures only in execution environment memory|Temporary environment memory does not provide durable failure capture.',
    'Remove all monitoring because Lambda is managed|Managed infrastructure still requires application failure monitoring.');
  s('networking','resilience','A network connects an on-premises site to AWS through one Direct Connect circuit. The business needs <g>a lower-cost encrypted backup path</g> if the circuit fails. What should be added?','vpn',
    'A Site-to-Site VPN with appropriate route failover|An internet-based VPN can provide an encrypted alternate path.',
    'A second virtual interface on the same physical circuit only|Logical interfaces share the same physical connection failure.',
    'A longer DNS TTL|DNS caching cannot replace a failed hybrid network circuit.',
    'An S3 gateway endpoint at the data center|Gateway endpoints are VPC routing features, not on-premises backup circuits.');
  s('compute','resilience','Auto Scaling scales in a worker while it is processing an important job. The workload needs <g>graceful cleanup before the instance terminates</g>. Which feature fits?','asg',
    'An Auto Scaling termination lifecycle hook|A hook pauses the transition for bounded cleanup or work handoff.',
    'A shorter ALB health-check interval only|Health checks do not provide a scale-in cleanup callback.',
    'A security group with no egress|Blocking traffic cannot coordinate job completion.',
    'Only an Auto Scaling instance refresh with default immediate termination behavior|An instance refresh does not by itself supply the required per-instance cleanup pause.');
  s('storage','resilience','A bucket must protect against accidental overwrites while preserving previous object content. <g>Immediate recovery of earlier versions is needed</g>. What should be enabled?','s3',
    'S3 Versioning|Versioning retains object versions so earlier content can be restored.',
    'S3 Transfer Acceleration|Transfer optimization does not retain earlier object values.',
    'A public-read ACL|Read permissions do not preserve overwrite history.',
    'A shorter object key|Key length has no effect on version recovery.');
  s('serverless','resilience','An event bus forwards billing events to a target that occasionally rejects delivery. The team needs retry attempts followed by <g>retention of undelivered events for investigation</g>. What fits?','events',
    'An EventBridge target retry policy and SQS dead-letter queue|Retries address transient faults and a DLQ retains exhausted deliveries.',
    'Only an EventBridge rule archive without a target dead-letter queue|An archive supports event history and replay but is not the target delivery failure queue requested.',
    'Disable the rule after its first failure|This stops valid future delivery instead of providing controlled recovery.',
    'An SQS dead-letter queue with no EventBridge resource-policy permission|The delivery service must be authorized to send failure records into the queue.');
  s('databases','resilience','A DynamoDB application needs recovery from accidental data changes at a chosen time within the configured recovery window. Which feature fits?','dynamo',
    'DynamoDB point-in-time recovery|PITR restores a table to a selected supported earlier point.',
    'A global secondary index only|An index follows data mutations and is not a historical recovery copy.',
    'A global secondary index built after the accidental data changes|An index built from current data does not recreate the earlier historical table state.',
    'An increased read capacity setting|Read throughput does not provide backup history.');
  s('storage','resilience','A business needs centrally scheduled backups for EBS, RDS, and supported file systems, with policy-based retention. Which service fits?','backup',
    'AWS Backup with backup plans and resource assignments|Backup centralizes supported service backup scheduling and retention.',
    'One CloudFront cache behavior|Edge caching is not a multi-service backup coordinator.',
    'A Route 53 weighted policy|DNS distribution does not create recovery points.',
    'An Auto Scaling launch template alone|Instance launch configuration does not back up every listed resource.');
  s('compute','resilience','A stateless container API must remain available when an underlying host fails. It uses ECS with Fargate. What design best provides <g>service-level availability across AZs</g>?','ecs',
    'An ECS service with multiple tasks in multiple AZs behind a load balancer|The scheduler replaces failed tasks and distributes serving capacity across failure domains.',
    'One standalone task without a service|A single task has no redundant serving copy or service desired count.',
    'Multiple containers inside the same single task only|Containers in one task share its placement and lifecycle.',
    'Disable health checks to prevent replacement|Avoiding replacement leaves failed application tasks in service.');
  s('resilience','resilience','A warm standby environment serves a small amount of traffic. The recovery objective requires confidence that it can support production demand. What should be tested?','drs',
    'Failover routing and scaling the standby to required capacity|A recovery exercise validates both accessibility and sufficient production capacity.',
    'Only verify that a TCP connection reaches the standby database|Reachability alone does not prove application correctness or production-scale throughput.',
    'Only confirm that the standby instances are in the running state|Running instances alone do not validate database readiness, traffic routing, or sufficient capacity.',
    'Only the primary instance CPU at idle|Primary idle metrics do not validate recovery behavior.');
  m('serverless','resilience','An order workflow must preserve ordering for each customer while processing different customers concurrently. It must also suppress producer retries within the supported deduplication interval. What should it use?','sqs',
    'An SQS FIFO queue with a message group ID per customer|FIFO ordering applies within a group while different groups can progress independently.',
    'Stable deduplication IDs for retried logical messages|A repeated ID allows FIFO deduplication within its supported time window.',
    'One shared message group for every customer for maximum concurrency|One group serializes all customers rather than allowing independent group progress.',
    'A standard queue with no consumer ordering logic|Standard queues do not guarantee the requested per-customer strict order.',
    'Random new deduplication IDs on each retry|New IDs prevent recognition of duplicate producer retries.');
  s('databases','resilience','A regional PostgreSQL service needs fast cross-Region disaster recovery and accepts asynchronous replication. Which Aurora feature best supports <g>a ready secondary regional database</g>?','aurora',
    'Aurora Global Database with a secondary cluster|Global Database replicates to secondary Regions for regional recovery and local reads.',
    'Only a reader in the primary AZ|A same-Region reader does not create a secondary regional database.',
    'Only a larger writer instance|Vertical scaling does not protect against regional unavailability.',
    'An RDS parameter group in a second Region|Configuration metadata alone contains no database replica.');
  s('networking','resilience','An internet-facing service must continue accepting connections during planned target replacement. Existing requests need time to finish. Which load-balancing setting helps?','elb',
    'An appropriate target deregistration delay|Draining allows in-flight work time to finish before target removal.',
    'Immediately terminate targets before deregistration|Abrupt termination can cut off active requests.',
    'Set every health check to always succeed|False healthy responses can route users to unavailable targets.',
    'Remove every remaining target at once|Removing all capacity defeats service continuity.');
  s('storage','resilience','A Windows file share must support SMB and automatic recovery from an AZ outage. Which deployment should be chosen?','fsx',
    'FSx for Windows File Server Multi-AZ|Multi-AZ deployment provides a standby and managed failover for the SMB file system.',
    'A single-AZ Windows EC2 instance with one local disk|A single host and AZ do not provide the required zone resilience.',
    'S3 website hosting alone|Website object access does not provide an SMB failover file share.',
    'A single-AZ FSx Windows file system with backups restored manually|Manual backup restoration is not the requested automatic cross-AZ file-system failover.');
  s('resilience','resilience','A recovery plan has an RPO of 15 minutes and an RTO of four hours. Which statement correctly interprets these requirements?','drs',
    'Lose at most 15 minutes of data and restore service within four hours|RPO limits data loss; RTO limits the service recovery duration.',
    'Lose four hours of data and restore within 15 minutes|This reverses the meanings of the two objectives.',
    'Create exactly four backups every 15 hours|The objectives do not prescribe this backup frequency.',
    'Guarantee zero data loss with no recovery delay|Neither specified objective requires zero loss or instant recovery.');
  s('serverless','resilience','A workflow must wait for a human approval for several days before continuing. It needs durable execution state with little custom infrastructure. Which design fits?','step',
    'A Step Functions Standard workflow with an appropriate callback task|Standard workflows support durable long-running orchestration and callbacks.',
    'One Lambda invocation sleeping for several days|A Lambda invocation cannot remain running for days.',
    'A Step Functions Express workflow left waiting for several days|Express workflows have short execution limits and do not fit the multi-day approval workflow.',
    'A single Lambda invocation with its timeout increased beyond a day|Lambda does not support keeping one invocation active through the multi-day approval wait.');

  s('databases','performance','A PostgreSQL application performs many repeated reads that tolerate a one-minute stale view. Database CPU is high. What should be evaluated first?','cache',
    'Cache suitable query results in ElastiCache with a controlled TTL|Result reuse reduces repeated database computation within the allowed staleness window.',
    'Force a full scan for every request|Scanning adds work to the constrained database.',
    'Remove every index|Removing useful indexes typically increases read work.',
    'Use a larger connection pool without addressing queries|More simultaneous identical queries can worsen database pressure.');
  s('networking','performance','A web platform serves several microservices from one domain. Requests must route by URL path. Which managed load balancer fits?','elb',
    'An Application Load Balancer with path-based listener rules|ALB understands HTTP paths and forwards matching requests to target groups.',
    'A Network Load Balancer with URL path rules|NLB routes transport-layer connections and does not evaluate HTTP paths.',
    'A NAT gateway|Outbound address translation does not provide application path routing.',
    'A gateway VPC endpoint|A service endpoint is not a microservice HTTP routing layer.');
  m('storage','performance','Analysts scan a large S3 dataset through Athena. They filter primarily by date and read few columns. Which changes reduce <g>scanned data and query time</g>?','athena',
    'Partition the dataset by a suitable date granularity|Partition pruning skips irrelevant date partitions.',
    'Use compressed columnar files such as Parquet|Columnar storage lets queries read relevant columns with less scanned data.',
    'Combine all years into one uncompressed JSON line file|This prevents effective partition pruning and efficient column reads.',
    'Store the dataset in Deep Archive with no restore plan|Athena cannot directly query archive objects that require restoration.',
    'Include more unused columns in every SELECT|Reading unnecessary columns increases work rather than reducing it.');
  s('compute','performance','A predictable batch of requests arrives at 08:00 daily. Instance warmup takes ten minutes. What is the best way to have <g>capacity ready before demand</g>?','asg',
    'Schedule scale-out before 07:50 with suitable warmup allowance|Scheduled scaling prepares capacity ahead of predictable demand.',
    'Wait until the first latency alarm after 08:00|Reactive scaling starts too late for the known warmup period.',
    'Increase the CPU target to 100 percent|A higher utilization target can delay scale-out.',
    'Disable all scale-out policies|Fixed reduced capacity cannot prepare for known growth.');
  s('databases','performance','A DynamoDB application queries customer orders by customer ID and order timestamp. Which primary key design supports efficient ordered retrieval?','dynamo',
    'Customer ID as partition key and timestamp as sort key|The composite key groups each customer orders in sortable timestamp order.',
    'A constant partition key for all orders and no sort key|This concentrates traffic and does not organize per-customer ranges.',
    'Only a random value with no customer index|Without a customer key or index the application must scan.',
    'The order amount alone as partition key|Amounts do not represent customer grouping or timestamp order.');
  s('storage','performance','A hybrid Linux application needs an on-premises NFS interface backed by S3 with local caching of frequently used files. Which service fits?','gateway',
    'S3 File Gateway|File Gateway exposes file protocols while storing objects in S3 and caching locally.',
    'S3 Glacier Deep Archive alone|Archive objects do not expose a cached local NFS interface.',
    'A DynamoDB secondary index|An index cannot serve NFS file operations.',
    'An AWS KMS key|Key management does not provide hybrid file storage.');
  s('serverless','performance','An API Gateway REST API returns identical reference-data responses for many callers. The team accepts brief staleness. Which feature can <g>reduce repeated backend calls</g>?','api',
    'API Gateway caching with an appropriate cache key and TTL|Cached responses reduce origin invocations for reusable requests.',
    'Only increase backend connection timeouts|Timeout changes do not reuse prior responses.',
    'Send every request twice for reliability|Duplicate calls increase rather than reduce backend work.',
    'Disable all authentication without caching|Authentication removal does not implement response reuse.');
  s('networking','performance','An application requires a dedicated hybrid network connection with predictable throughput, rather than relying solely on the public internet. Which service fits?','dx',
    'AWS Direct Connect|Direct Connect provides dedicated connectivity between on-premises networks and AWS.',
    'Only a public internet Site-to-Site VPN|A VPN encrypts traffic but still relies on internet connectivity.',
    'An S3 presigned URL|A signed object request does not establish a dedicated network connection.',
    'An ALB authentication rule|Authentication rules do not provide hybrid circuits.');
  s('compute','performance','A memory-intensive in-memory analytics engine experiences frequent paging on general-purpose instances. Which instance family category should be evaluated?','ec2',
    'Memory-optimized instances sized to the workload|More appropriate memory capacity addresses the measured memory pressure.',
    'Smaller memory instances solely to reduce RAM|Less memory worsens paging for this workload.',
    'A larger disk with unchanged memory as the primary fix|More swap storage does not remove the underlying RAM shortage.',
    'More identical general-purpose instances without changing the memory available to each process|If the engine needs a larger in-process working set, identical low-memory instances do not remove its paging.');
  s('databases','performance','A high-volume analytics warehouse performs complex joins across large historical datasets. It needs a managed columnar MPP database. Which service fits?','redshift',
    'Amazon Redshift|Redshift is a managed data warehouse designed for large analytical queries.',
    'ElastiCache as the only historical warehouse|An in-memory cache is not the requested managed analytical warehouse.',
    'SQS as a query engine|A message queue does not execute SQL warehouse joins.',
    'An IAM identity store|Identity management does not analyze historical datasets.');
  s('storage','performance','A data migration must synchronize an on-premises NFS dataset to EFS repeatedly, with verification and managed transfer scheduling. Which service fits?','datasync',
    'AWS DataSync|DataSync automates and verifies transfers between supported file and object storage systems.',
    'Only a Route 53 failover record|DNS routing does not copy or verify files.',
    'An EC2 instance metadata request|Instance metadata is not a managed dataset migration mechanism.',
    'CloudTrail lookup events|Audit queries do not transfer file contents.');
  s('serverless','performance','Many clients hold persistent bidirectional connections for a chat application. The team wants <g>managed connection handling without operating WebSocket servers</g>. Which API option fits?','api',
    'An API Gateway WebSocket API with suitable integrations|WebSocket APIs manage persistent client connections and bidirectional messaging.',
    'An S3 static website as the message transport|Static object hosting cannot implement bidirectional WebSocket sessions alone.',
    'An API Gateway REST API assumed to keep a persistent bidirectional socket per client|REST request-response APIs do not provide the requested managed WebSocket connection model.',
    'An SQS queue directly used as a browser WebSocket endpoint|SQS is not a WebSocket connection server.');
  s('networking','performance','Users should reach the AWS application Region with the lowest measured latency among healthy regional endpoints. Which Route 53 policy fits?','dns',
    'Latency-based routing with health checks|The policy selects among eligible endpoints using measured regional latency.',
    'Simple routing to one fixed Region|One fixed answer cannot select among Regions by latency.',
    'Geolocation routing only|Geographic mapping is not the same as measured lowest latency.',
    'Route 53 weighted routing with fixed equal weights and no health checks|Fixed weights do not select healthy regional endpoints based on measured latency.');
  s('databases','performance','An Aurora application has several reader instances but still sends all SELECT traffic to the writer. Which endpoint should <g>new read connections use for reader distribution</g>?','aurora',
    'The Aurora reader endpoint|The reader endpoint distributes eligible new connections among available Aurora readers.',
    'The writer cluster endpoint for every request|This keeps the read workload on the writer.',
    'An S3 website endpoint|An object website endpoint cannot accept Aurora database connections.',
    'One specific reader instance endpoint for every read connection|A single instance endpoint does not distribute new connections across the reader fleet.');
  s('storage','performance','An application needs elastic shared NFS access from many Linux containers. Capacity should grow automatically. Which service fits?','efs',
    'Amazon EFS with suitable throughput and performance settings|EFS provides managed elastic NFS shared by concurrent Linux clients.',
    'An individual instance-store directory per container host|Local directories neither share data nor provide elastic durable file storage.',
    'An ordinary EBS volume mounted across every AZ|EBS is AZ-scoped block storage, not a regional shared NFS service.',
    'An S3 bucket treated as fully native POSIX storage|S3 object APIs do not natively supply complete POSIX filesystem semantics.');

  s('storage','cost','A backup team retains large infrequently read objects for one year. Retrieval must complete in milliseconds. Objects are accessed about once per quarter. Which class should be evaluated?','s3',
    'S3 Glacier Instant Retrieval|It targets rarely accessed archives that still require millisecond retrieval.',
    'S3 Glacier Deep Archive|Deep Archive needs an hours-long restore before normal access.',
    'S3 Glacier Flexible Retrieval|Flexible Retrieval requires restoration rather than immediate millisecond access.',
    'S3 Express One Zone solely for archival savings|Express targets frequent low-latency workloads rather than this archive pattern.');
  s('compute','cost','A production application runs continuously on a predictable EC2 configuration for three years. It cannot tolerate interruptions. Which pricing approach should be evaluated?','ec2',
    'An appropriate Reserved Instance or Savings Plan commitment|Stable noninterruptible baseline usage can benefit from commitment discounts.',
    'Spot Instances as the only capacity with no recovery plan|Spot interruption risk conflicts with the stated tolerance.',
    'On-Demand Capacity Reservations assumed to automatically discount all usage|Capacity reservation alone does not provide a usage discount.',
    'Dedicated Hosts bought only for an unused licensing feature|Unneeded host dedication does not target the workload economics.');
  m('storage','cost','An S3 bucket uses versioning. Current objects expire after 90 days, but bills grow because old versions and delete markers remain. Which lifecycle actions should be evaluated?','s3',
    'Noncurrent version expiration after the approved retention period|Noncurrent objects continue incurring storage until explicitly removed.',
    'Expired object delete marker cleanup where applicable|Cleanup can remove eligible markers after object versions are gone.',
    'Only enable Transfer Acceleration|Transfer routing does not remove retained old versions.',
    'Turn off cost allocation reporting|Hiding reports does not remove stored data charges.',
    'Increase current-version retention indefinitely|Keeping data longer does not address unwanted historical storage.');
  s('costs','cost','Finance wants to investigate daily costs by service and account over the past month. Which tool is the most direct interactive choice?','costs',
    'AWS Cost Explorer|Cost Explorer provides historical cost and usage filtering and grouping.',
    'AWS Pricing Calculator only|The calculator estimates planned architectures rather than analyzing actual historical bills.',
    'A VPC route table|Network routing configuration does not display historical account costs.',
    'An RDS event subscription|Database operational events do not provide full account spending analysis.');
  s('serverless','cost','A team runs a tiny API a few times daily and pays for an idle EC2 instance around the clock. Which redesign best aligns compute cost with requests?','lambda',
    'API Gateway integrated with Lambda|Request-based serverless execution avoids continuously running application instances.',
    'A larger always-on EC2 instance|More idle provisioned compute increases the fixed footprint.',
    'A Dedicated Host for the single API|A dedicated host is excessive for sparse invocations.',
    'Three permanently running regional copies without a resilience requirement|Unneeded duplicate capacity increases spending.');
  s('databases','cost','A provisioned DynamoDB table has predictable daily peaks and troughs. The team wants to keep provisioned pricing while adjusting capacity automatically. Which feature fits?','dynamo',
    'DynamoDB auto scaling with suitable targets and limits|Auto scaling adjusts provisioned throughput as utilization changes.',
    'Maximum provisioned capacity fixed all month|Peak capacity during troughs causes avoidable unused provisioned throughput.',
    'Only an increased table TTL|TTL removes expired items; it does not scale provisioned request capacity.',
    'A manual full export every hour|Exports do not automatically adjust live table throughput.');
  s('networking','cost','An application transfers substantial data between EC2 and S3 in different Regions. No business requirement needs cross-Region placement. Which change should reduce transfer cost?','s3',
    'Place compute and its S3 dataset in the same Region|Colocation removes the unnecessary cross-Region transfer path.',
    'Increase the distance between the Regions|More remote placement does not eliminate cross-Region charges.',
    'Enable versioning without changing data locality|Versioning does not remove the transfer route.',
    'Create an extra NAT gateway in every AZ solely for S3 traffic|More gateways do not fix unnecessary cross-Region data placement.');
  s('storage','cost','An EFS dataset has a small active subset and many files unused for months. The team wants <g>automatic lower-cost storage for inactive files</g>. What should it evaluate?','efs',
    'EFS lifecycle management into appropriate infrequent-access tiers|Lifecycle policies transition eligible inactive files to lower-cost classes.',
    'Keep every file permanently in the hottest tier|This retains frequent-access storage pricing for inactive content.',
    'Delete the entire file system every night|Deletion violates continued dataset availability and retention.',
    'Attach more EBS volumes to NFS clients|Client disks do not change EFS storage-class charges.');
  s('compute','cost','An EC2 fleet runs at low CPU and memory utilization for months. Reliability needs are already met. What should be done before buying a long-term commitment?','ec2',
    'Measure demand and rightsize instances before committing|Rightsizing avoids committing to persistently unnecessary capacity.',
    'Commit immediately to double the current capacity|A larger commitment locks in more excess usage.',
    'Disable metrics to reduce visible idle capacity|Removing observability does not reduce the underlying compute bill.',
    'Move every workload to the largest instance type|Unmeasured oversizing is unlikely to improve cost efficiency.');
  s('databases','cost','An Aurora development database has variable intermittent demand. The team wants automatic compute capacity adjustment within configured limits. Which option fits?','aurora',
    'Aurora Serverless v2 configured for the workload|Serverless v2 adjusts database capacity rather than requiring a fixed peak-sized instance.',
    'A permanently peak-sized provisioned writer with no scaling|Fixed peak compute retains idle capacity during quiet periods.',
    'A read replica that never receives queries|Unused extra compute does not match the intermittent demand.',
    'An S3 bucket instead of the required relational engine|Object storage does not preserve relational database behavior.');
  s('serverless','cost','An event pipeline invokes every consumer for every event, although each consumer needs only one event category. Which feature can reduce unnecessary processing?','sns',
    'SNS subscription filter policies|Filtering routes matching messages to the relevant subscribers.',
    'Have every consumer parse and discard every unwanted event|This still incurs unnecessary delivery and consumer processing.',
    'Increase all Lambda memory settings without measurement|Larger allocations do not eliminate irrelevant invocations.',
    'Use identical unfiltered SQS subscriptions and discard unwanted events after invocation|Filtering after delivery still incurs unnecessary downstream delivery and processing.');
  s('costs','cost','A team wants detailed usage and cost records in S3 for SQL-based allocation analysis. Which billing export approach fits?','costs',
    'AWS Data Exports with an appropriate cost and usage dataset|Detailed billing data can be delivered for analysis with tools such as Athena.',
    'Only CloudTrail Event History|API audit history does not contain detailed allocated billing line items.',
    'Only a Route 53 query log|DNS requests do not describe all resource usage charges.',
    'Only the aggregated monthly invoice PDF|An aggregate invoice does not provide the detailed structured usage records needed for SQL allocation analysis.');
  s('storage','cost','A temporary processing workload can recreate its scratch files after failure. It already runs on EC2 instances with unused instance-store capacity. Which storage choice avoids extra persistent volume cost?','ec2',
    'Use instance store for the disposable scratch files|Existing local ephemeral capacity suits reproducible temporary data.',
    'Provision new io2 volumes solely for disposable scratch without IOPS needs|High-performance persistent storage adds unnecessary cost.',
    'Retain every scratch snapshot forever|Permanent backup retention is unnecessary for reproducible temporary files.',
    'Replicate disposable scratch across every Region|Global replication is excessive without a durability requirement.');
  end('Hybrid systems and failure handling');

  // Mock 4.
  s('networking','security','An internal API runs behind an ALB. Only clients connected through the corporate VPN should reach it. Which deployment provides <g>private load-balancer addresses</g>?','elb',
    'An internal ALB with routes and security rules for the corporate network|An internal load balancer uses private addresses reachable over authorized private connectivity.',
    'An internet-facing ALB with an obscure DNS name|An obscure hostname does not make public addressing private.',
    'An internet-facing ALB allowing all inbound traffic|Public unrestricted access conflicts with corporate-only reachability.',
    'A public S3 website in front of the API|Static hosting does not make the backend a private load balancer.');
  s('security','security','A company grants temporary elevated access only when an engineer authenticates with MFA. Which IAM condition should be evaluated for the role assumption?','iam',
    'A trust policy requiring appropriate MFA context such as aws:MultiFactorAuthPresent|A suitable trust condition enforces MFA for supported role-assumption flows.',
    'An identity policy allowing sts:AssumeRole with no MFA condition anywhere|An unconditional allow does not require MFA in the role-assumption authorization flow.',
    'Only shorten the role session duration to fifteen minutes|A shorter session reduces exposure time but does not require MFA authentication.',
    'An ALB health-check threshold|Load-balancer health does not authorize STS role assumption.');
  m('storage','security','A CloudFront distribution serves SSE-KMS encrypted S3 content through OAC. The bucket blocks public access. <g>CloudFront lacks permission on both resources</g>. Which authorizations are required?','cf',
    'A bucket policy allowing the CloudFront service principal for this distribution|The origin must authorize distribution-scoped object reads.',
    'A KMS key policy allowing the required distribution-scoped decryption|Encrypted origin objects add a KMS authorization requirement.',
    'A public-read ACL on every object|Public access is unnecessary and contradicts the private origin design.',
    'An inbound security group on the S3 bucket|S3 buckets do not expose customer-managed security groups.',
    'Only a longer CloudFront TTL|Caching duration cannot grant missing S3 or KMS access.');
  s('security','security','A security administrator needs an immutable retained copy of audit objects and <g>the ability to prove when API operations occurred</g>. Which source produces the API audit records?','trail',
    'A CloudTrail trail delivering events into the protected archive|CloudTrail records supported API activity for retention in S3.',
    'Only an EC2 CPU utilization graph|CPU metrics do not identify API actors or operations.',
    'Only a monthly cost forecast|Forecasts do not provide API event records.',
    'Only an S3 lifecycle policy|Lifecycle controls retention transitions but do not create API audit events.');
  s('security','security','An application must encrypt data before sending it to S3, and plaintext must <g>never reach the S3 service</g>. Which approach meets this requirement?','kms',
    'Client-side envelope encryption before upload|The client encrypts plaintext locally and uploads only ciphertext.',
    'Only S3 server-side encryption|Server-side encryption protects stored data after S3 receives the request content.',
    'Only require HTTPS and use server-side SSE-KMS|HTTPS protects transport but S3 still receives plaintext content before server-side encryption.',
    'Only S3 Versioning|Retaining versions does not ensure client-side encryption.');
  s('networking','security','Instances in a private subnet need outbound software updates over IPv4 but must not accept unsolicited internet connections. Which standard design fits?','vpc',
    'A route to a public NAT gateway with suitable internet gateway routing|NAT supports outbound-initiated IPv4 connections for private instances.',
    'Only a route to an internet gateway with no public addresses|Private IPv4 instances cannot use that path directly for internet access.',
    'An egress-only internet gateway for IPv4|Egress-only internet gateways serve IPv6, not IPv4 NAT.',
    'A public IP on every instance with all inbound ports allowed|This creates unnecessary unsolicited inbound exposure.');
  s('security','security','Developers need encrypted application configuration values with IAM-controlled retrieval. <g>Automatic database rotation is not needed</g>, and the company already uses Systems Manager. Which feature fits?','ssm',
    'Parameter Store SecureString parameters with appropriate KMS permissions|SecureString protects configuration values and supports controlled retrieval.',
    'Plain String parameters containing the secrets|Plain strings do not provide the requested encrypted parameter storage.',
    'Public environment files in a website bucket|Public files expose rather than protect the values.',
    'A CloudWatch dashboard title containing the secret|Dashboard text is not encrypted secret configuration storage.');
  s('storage','security','A company requires that newly uploaded objects use <g>one specific customer managed KMS key</g>. Which control should it implement in addition to suitable defaults?','s3',
    'An S3 bucket policy enforcing the required encryption headers and key identifier|A correctly scoped deny can reject uploads that do not meet the encryption contract.',
    'A default encryption setting assumed to reject every alternate key|Defaults select encryption when applicable but are not a complete alternate-key deny policy.',
    'Require aws:kms encryption but allow any KMS key identifier|Requiring the encryption method alone does not enforce the one approved key.',
    'An S3 lifecycle expiration rule|Retention timing does not constrain encryption headers or keys.');
  s('security','security','A company has hundreds of member accounts. It needs <g>one centrally managed audit trail for account activity</g>. Which CloudTrail option fits?','trail',
    'An organization trail managed by the authorized organization administrator|Organization trails centrally cover eligible member accounts.',
    'A trail in one standalone member account assumed to cover all others|A normal account trail does not automatically collect every member account activity.',
    'A single EC2 instance log file|An instance file cannot independently capture organization-wide API activity.',
    'An ordinary account trail in the management account without organization coverage|Management-account events alone do not include all member-account API activity.');
  s('security','security','An EC2 application receives role credentials through instance metadata. Security requires <g>session-oriented metadata requests and defenses against simple SSRF credential theft</g>. Which setting helps?','ec2',
    'Require IMDSv2 and configure an appropriate hop limit|IMDSv2 requires a metadata session token and supports hop-limit controls.',
    'Allow only IMDSv1 unauthenticated metadata requests|IMDSv1 does not require the requested session token.',
    'Embed the role credentials in the AMI|Embedding temporary credentials is insecure and does not harden metadata access.',
    'Rotate the application instance-role credentials manually once per year|Instance credentials already rotate; manual rotation does not require session-token metadata access.');
  m('security','security','A production role can read payroll data. Developers must not be able to escalate by assigning that role to their own services. Which TWO controls should be reviewed?','iam',
    'Restrict iam:PassRole to specifically approved roles and services|PassRole scope prevents arbitrary delegation of privileged roles.',
    'Restrict role trust and service-creation permissions that enable unintended assumption|Trust and creation permissions must align with the permitted role delegation paths.',
    'Grant developers unrestricted iam:PassRole|This allows the very privileged role delegation being prevented.',
    'Publish the role ARN publicly as the only defense|A role ARN is an identifier and secrecy is not sufficient authorization.',
    'Allow unrestricted service creation and restrict only interactive SSH access|Preventing SSH does not block a developer from passing a privileged role to a service.');
  s('networking','security','A firewall policy must block one known malicious IPv4 address from reaching a public subnet. Existing security groups allow required application traffic. Which VPC control supports <g>an explicit address-based deny</g>?','vpc',
    'A correctly ordered deny rule in the subnet network ACL|NACLs support ordered allow and deny entries for CIDR ranges.',
    'A deny rule directly in a security group|Security groups support allow rules, not explicit deny entries.',
    'An EC2 key-pair rotation alone|SSH credentials do not block arbitrary application network traffic.',
    'A larger NAT gateway|NAT capacity does not implement this inbound deny rule.');
  s('security','security','A public content subscription includes hundreds of protected CloudFront objects. Subscribers should access the set without signing each individual URL. Which feature fits?','cf',
    'CloudFront signed cookies with an appropriate policy|Signed cookies can authorize access to a group of restricted files.',
    'Public-read on the whole S3 bucket|Public origin access bypasses subscriber authorization.',
    'A shared permanent IAM administrator key in JavaScript|Broad AWS credentials must not be distributed to subscribers.',
    'An S3 lifecycle transition to Standard-IA|Storage tiering does not authenticate content subscribers.');
  s('security','security','A company must log object reads in a sensitive S3 bucket. Its trail currently records management events only. What should it configure?','trail',
    'CloudTrail S3 data events for the required bucket and operations|Object-level API activity is recorded through appropriately selected data events.',
    'Only retain management events longer|Longer retention does not create missing object-level events.',
    'Only enable S3 Versioning|Versioning tracks object versions, not the identity behind every read.',
    'Only add an encryption key alias|A key alias does not enable object access audit events.');
  s('databases','security','An RDS database should accept application connections from one ECS service only. The tasks use a dedicated security group. What is the most maintainable source restriction?','vpc',
    'Reference the ECS task security group in the database ingress rule|A group reference follows permitted task interfaces as their addresses change.',
    'Allow the entire internet CIDR|This grants network access far beyond the application service.',
    'Hardcode one temporary task IP and never update it|Task replacement changes addresses and breaks the intended access model.',
    'Allow every port from the entire VPC|This is broader than the service-specific database requirement.');
  s('security','security','A key administrator needs to manage KMS key rotation and policy settings but must not automatically decrypt application data. Which design principle applies?','kms',
    'Separate key administration permissions from cryptographic usage permissions|KMS policies can distinguish administrative actions from Encrypt and Decrypt access.',
    'Grant kms:* to the administrator and assume decrypt is excluded|A broad wildcard includes cryptographic operations unless otherwise restricted.',
    'Share all plaintext data with the administrator|Plaintext distribution contradicts the requested separation.',
    'Use only a key alias as an access boundary|Aliases identify keys and do not replace action permissions.');
  s('storage','security','An organization must prevent accidental public S3 access even when a developer adds a public policy or ACL. Which guardrail is most direct?','s3',
    'Enable the appropriate S3 Block Public Access settings at account level|Account-level controls can block public policies and ACL-based exposure.',
    'Enable default SSE-KMS while permitting public bucket policies|Encryption does not itself prevent public authorization grants.',
    'Enable multipart upload|Upload transfer mechanics do not block public access grants.',
    'Use S3 Standard instead of Standard-IA|Storage class selection does not determine public accessibility.');
  s('networking','security','Two VPCs in the same Region need private bidirectional connectivity. Their CIDRs do not overlap, and no transitive routing is needed. What is the simplest direct network connection?','vpc',
    'VPC peering with reciprocal routes and appropriate security rules|Peering directly connects the two nonoverlapping VPC networks.',
    'An internet gateway alone on each VPC|Public internet routing is not private bidirectional VPC connectivity.',
    'A Transit Gateway created without any VPC attachments or routes|The gateway alone does not create connectivity until networks are attached and routes configured.',
    'Only an S3 gateway endpoint|A service gateway endpoint does not connect arbitrary VPC address spaces.');
  m('security','security','A container pulls an image from private ECR and sends logs to CloudWatch Logs through ECS. The application separately reads DynamoDB. Which role assignments correctly separate responsibilities?','ecs',
    'Give supported image-pull and logging permissions to the task execution role|The execution role authorizes ECS-managed task startup and log delivery operations.',
    'Give application DynamoDB permissions to the task role|The application obtains its own runtime API permissions through the task role.',
    'Put every permission only in a developer personal user|Personal user policies do not replace task runtime and execution authorization.',
    'Put the database permissions in an EC2 SSH key pair|An SSH key cannot authorize DynamoDB requests.',
    'Make the ECR repository public solely to avoid permissions|Public exposure is unnecessary for the private-image requirement.');
  s('security','security','A company must detect operating-system vulnerabilities in supported EC2 instances and container images in ECR. Which service should it evaluate?','inspector',
    'Amazon Inspector|Inspector performs supported vulnerability assessments for compute workloads and images.',
    'AWS Cost Explorer|Cost analysis does not inspect software vulnerabilities.',
    'Route 53 Resolver query logging|DNS logs do not scan installed software or image packages.',
    'S3 Transfer Acceleration|Transfer optimization does not assess application vulnerabilities.');

  s('networking','resilience','Private subnets in three AZs use a NAT gateway in one AZ. The architecture must avoid <g>a single-AZ outbound dependency</g>. Which change fits?','vpc',
    'Use a NAT gateway in each AZ and route each private subnet to its local gateway|Independent AZ egress paths avoid dependence on one gateway AZ.',
    'Create more private subnets that still use the same NAT gateway|More subnets do not remove the shared failure dependency.',
    'Route every private subnet to a second NAT in the same original AZ|Both gateways would still share the same Availability Zone failure domain.',
    'Use only one larger application instance|Application size does not provide redundant network egress.');
  s('databases','resilience','An Aurora application hardcodes the writer instance hostname. Failover promotes another instance, but writes still target the old host. What should the application use?','aurora',
    'The Aurora cluster writer endpoint with suitable connection retry behavior|The cluster endpoint tracks the current writer after failover.',
    'The old instance endpoint forever|An individual instance endpoint stays associated with that instance.',
    'The reader endpoint for every write|Reader routing is not the correct general write endpoint.',
    'A custom DNS record permanently pointing to the original writer instance endpoint|A fixed record tied to the old writer does not automatically follow Aurora writer promotion.');
  m('serverless','resilience','An SQS worker updates a database and then deletes its message. It may crash between those steps. Which measures make this design safer?','sqs',
    'Use an idempotency key enforced with durable database state|Redelivery can be recognized without repeating committed side effects.',
    'Delete messages only after successful processing|Late deletion preserves retryability when processing fails before completion.',
    'Delete before the database update|Early deletion can lose the request if the update fails.',
    'Assume the queue and database share one automatic transaction|Independent SQS and database operations are not one implicit atomic transaction.',
    'Remember processed IDs only in local memory|A restarted worker loses that duplicate-detection state.');
  s('resilience','resilience','A critical database backup policy must prevent deletion of protected recovery points during required retention, including by administrators. Which feature should be evaluated?','backup',
    'AWS Backup Vault Lock in compliance mode with correctly finalized settings|Compliance locking enforces immutable vault retention after its changeable period.',
    'A backup vault access policy managed by the same unrestricted administrators|Those administrators can alter their own policy; it is not immutable compliance-mode retention.',
    'Only an AWS Backup retention period with no vault lock|A normal retention policy alone is not the requested administrator-resistant immutable vault control.',
    'A Cost Explorer filter|Reporting filters do not deny recovery-point deletion.');
  s('serverless','resilience','A producer needs to retain business events for later replay to newly deployed rules. Which EventBridge capability fits?','events',
    'EventBridge archives and replays|Archives retain matched events for replay to the event bus.',
    'Only an increased target timeout|A timeout does not retain an event history for replay.',
    'Only a new DNS alias|DNS does not preserve application event payloads.',
    'Only an ALB listener certificate|TLS configuration does not archive business events.');
  s('compute','resilience','A deployment replaces every server simultaneously and causes downtime. The team wants <g>parallel old and new environments with controlled traffic cutover</g>. Which strategy fits?','elb',
    'Blue/green deployment with separate target environments|Parallel environments allow validation and switching traffic to the new version.',
    'Terminate the old fleet before building the new fleet|This leaves an avoidable serving gap.',
    'Disable health checks during all deployments|Ignoring health increases the chance of routing to failed targets.',
    'Perform an in-place all-at-once replacement behind the same target set|All-at-once replacement does not create separately validated parallel environments for controlled cutover.');
  s('storage','resilience','A backup bucket is in the same account as production. The company needs recovery copies <g>isolated from compromise of production administrators</g>. Which design helps?','backup',
    'Cross-account copies into a separately controlled backup account with protected retention|Account separation and access control reduce the shared administrative failure domain.',
    'Another prefix managed by the same unrestricted production role|A prefix does not isolate the recovery copy from the same administrator.',
    'A larger bucket in the same account with identical permissions|Capacity changes do not create administrative isolation.',
    'A public recovery bucket|Public exposure does not provide secure independent recovery governance.');
  s('networking','resilience','An application has primary and secondary HTTP origins. It needs CloudFront to switch to the secondary for supported primary-origin failures. Which configuration fits?','cf',
    'A CloudFront origin group with configured failover criteria|Origin groups support failover to the secondary for supported methods and failure conditions.',
    'Two origins listed without an origin group or routing behavior|Defining origins alone does not enable the desired failure switching.',
    'A longer cache key|Cache-key length does not establish an origin failover relationship.',
    'An S3 lifecycle policy|Object lifecycle actions do not route CloudFront origin requests.');
  s('databases','resilience','A system needs a new RDS recovery environment in another Region after a regional outage. It tolerates a recovery point from copied backups. Which preparation is essential?','rds',
    'Copy appropriate snapshots or configure supported backup replication to the recovery Region|Regional recovery needs accessible backup data outside the failed Region.',
    'Keep the only backup in the primary Region|A regional outage may prevent access to the only recovery source.',
    'Create only an empty subnet in the recovery Region|Networking alone cannot restore database contents.',
    'Increase source instance disk size|Source capacity does not create a remote recovery copy.');
  s('compute','resilience','An Auto Scaling group cannot launch its exact preferred instance type during a capacity shortage. The workload supports several equivalent types. Which change improves launch flexibility?','asg',
    'Use a mixed instances policy across suitable types and AZs|Multiple compatible capacity pools reduce dependence on one constrained type.',
    'Restrict the group to one type and one AZ|Fewer capacity pools increase the shortage dependency.',
    'Increase desired count but keep the same unavailable instance type in one AZ|Desired capacity cannot resolve lack of available capacity in the only allowed pool.',
    'Disable all replacement launches|This prevents recovery of desired service capacity.');
  s('serverless','resilience','A Lambda consumer reading a stream repeatedly fails on one record and delays the shard. Which supported event source features should be considered?','lambda',
    'Bounded retries, batch bisection, and failure destinations where supported|These settings help isolate bad records instead of indefinitely blocking progress.',
    'Ignore all errors and silently discard every batch|This loses valid data and removes failure visibility.',
    'Increase stream retention while leaving the same unbounded failing batch retries|Longer retention preserves data but does not isolate the bad record blocking shard progress.',
    'Remove the stream retention period entirely|Removing durable retention is not a supported poison-record recovery design.');
  m('networking','resilience','A business needs highly resilient Direct Connect connectivity for production. A single office router and circuit currently carry all traffic. Which TWO changes reduce shared failure risk?','dx',
    'Provision redundant connections at different Direct Connect locations|Separate locations reduce dependence on one facility or circuit path.',
    'Use redundant customer network devices and appropriate routing|Device redundancy prevents one router from becoming the sole failure point.',
    'Add a second VLAN on the same router and same circuit only|Logical separation does not remove physical shared failures.',
    'Use a second connection that shares the same customer router and physical entry path|Shared customer hardware and path still create correlated network failure points.',
    'Disable all route failover|Disabling alternate routing undermines recovery after connection failure.');
  s('databases','resilience','A workload uses an RDS read replica in a second Region for disaster recovery. The primary Region fails. What action is generally needed to accept independent writes on the replica?','rds',
    'Promote the read replica and update application connection routing|Promotion creates a standalone writable database for the recovery environment.',
    'Assume every read replica is always writable by default|Read replicas generally serve reads until promoted where supported.',
    'Send writes to the old primary endpoint without changes|The failed primary path cannot serve the recovery workload.',
    'Delete the replica before restoring service|Deleting the recovery copy removes the prepared recovery resource.');
  s('storage','resilience','An S3 object was accidentally deleted from a versioned bucket, creating a delete marker. Earlier versions still exist. How can the original object become visible again?','s3',
    'Remove the applicable delete marker or restore a prior version|Versioning retains earlier content behind the marker.',
    'Disable encryption on the entire bucket|Encryption settings do not undo a delete marker.',
    'Wait for Transfer Acceleration to restore it|Transfer Acceleration is unrelated to object recovery.',
    'Create a network ACL rule on the bucket|S3 buckets do not use subnet NACLs for version recovery.');
  s('resilience','resilience','A disaster-recovery team has backup files but has never restored them. Which next step best establishes whether the documented RTO is realistic?','backup',
    'Perform and measure a complete restore exercise including application validation|End-to-end recovery timing verifies usable data and service readiness.',
    'Assume backup completion time equals recovery time|Writing a backup does not measure the restore and application startup path.',
    'Measure only how long it takes to list recovery points|Listing available backups does not measure data restoration and application startup time.',
    'Restore the database only and omit networking and application validation|A partial test misses other components needed to meet the full service RTO.');
  s('serverless','resilience','A service must process each image upload independently. Traffic spikes exceed immediate processing capacity. Which design preserves work while allowing scalable consumption?','sqs',
    'S3 event notifications to SQS and an appropriately scaled consumer|The queue buffers notifications while consumers process at a sustainable rate.',
    'Send events directly to one unbuffered synchronous worker|A direct synchronous dependency cannot durably absorb traffic above immediate processing capacity.',
    'Drop all notifications above the average rate|Dropping requests violates work preservation.',
    'Require every upload to wait for a single EC2 processor|Synchronous dependence does not provide durable burst buffering.');
  s('databases','resilience','A Redis-compatible ElastiCache deployment must recover automatically from primary-node failure. Which configuration fits?','cache',
    'A replication group with replicas and Multi-AZ automatic failover|A replica can be promoted when the primary fails.',
    'One standalone node with a larger cache|A larger single node still has no ready failover replica.',
    'Only a security group change|Network authorization does not provide replica promotion.',
    'A standalone primary with a daily backup and manual restoration|Manual restore is not automatic replica promotion after a primary-node failure.');

  s('storage','performance','An S3 application needs to read only selected byte ranges from large objects. Downloads are slow because it retrieves the entire object for each segment. What should it use?','s3',
    'Range GET requests, with parallel requests where suitable|Range requests retrieve required byte portions instead of every object byte.',
    'Enable Transfer Acceleration but continue downloading the entire object for every segment|A faster route still transfers unnecessary bytes instead of selecting the needed range.',
    'Repeated full downloads followed by local deletion|This retains unnecessary transfer and processing.',
    'A lifecycle expiration policy for all objects|Expiration does not optimize partial reads and may delete needed data.');
  s('networking','performance','A large fleet of VPCs needs scalable hub-and-spoke connectivity and transitive routing. Peering connections have become difficult to manage. Which service fits?','vpc',
    'AWS Transit Gateway|Transit Gateway acts as a scalable routing hub for attached networks.',
    'One VPC peering connection assumed to be transitive|Peering does not provide transitive routing through a middle VPC.',
    'An S3 access point|Object access controls do not route arbitrary VPC networks.',
    'A central VPC with peering connections assumed to forward traffic between all spokes|VPC peering does not permit the required transitive spoke-to-spoke routing.');
  m('databases','performance','A DynamoDB application must query items by email instead of its table partition key. Full scans are too slow. Which changes support <g>efficient indexed lookups</g>?','dynamo',
    'Create a global secondary index using a suitable email key|A GSI supports a different partition-key access pattern.',
    'Update the application to query the index with the key condition|Creating an index does not help queries that continue using full table scans.',
    'Add an unindexed email attribute and keep scanning|An attribute alone does not establish an indexed access path.',
    'Increase the item payload with duplicate fields|Extra payload increases storage and request work.',
    'Use a filter expression as a substitute for key access|Filters are applied after reads and do not avoid the initial scan work.');
  s('compute','performance','A video encoder is CPU-bound and has adequate memory and storage throughput. Which EC2 category should be benchmarked first?','ec2',
    'Compute-optimized instances|Compute-optimized families target demanding CPU processing workloads.',
    'Memory-optimized instances solely for more RAM|The measured bottleneck is compute rather than memory capacity.',
    'Storage-optimized instances solely for unused local disk|More local disk does not directly address the measured CPU shortage.',
    'Only increase EBS IOPS while preserving the CPU-constrained instance|Additional disk IOPS does not directly resolve a measured encoding CPU bottleneck.');
  s('serverless','performance','A standard SQS queue feeds an Auto Scaling worker fleet. CPU usage does not reflect job load. Which metric better represents the scale-out requirement?','asg',
    'Backlog per active worker relative to acceptable processing latency|Work queued per worker connects capacity demand with service time.',
    'Only average worker CPU when jobs spend most of their time waiting on external I/O|Low CPU can coexist with a growing backlog and does not capture the stated queue-processing demand.',
    'The S3 bucket creation timestamp|An unrelated timestamp cannot estimate current backlog.',
    'The age of the company AWS account|Account age does not indicate worker saturation.');
  s('storage','performance','A Linux application requires block storage with high sequential throughput for large log processing. It does not require SSD random IOPS. Which EBS class should be evaluated?','ec2',
    'Throughput Optimized HDD where its limits fit|st1 targets frequently accessed throughput-intensive sequential workloads.',
    'Cold HDD selected for a tiny random-I/O database|That access pattern does not match the given sequential processing workload.',
    'Deep Archive as an attached block volume|S3 archive storage is not an EC2 block device.',
    'An IAM permissions boundary|Access ceilings do not provide sequential storage throughput.');
  s('databases','performance','An RDS application performs full scans because its frequent lookup predicate has no useful index. The team wants to address the cause before buying larger instances. What should it do?','rds',
    'Analyze execution plans and add an appropriate index|A suitable access path reduces scanned rows for the measured query pattern.',
    'Double connection counts without changing queries|More concurrent scans can increase pressure.',
    'Remove query monitoring|Losing evidence does not improve query execution.',
    'Increase the connection pool to execute more unindexed lookups simultaneously|More simultaneous full scans can increase pressure without improving the access path.');
  s('networking','performance','A company needs static inbound IP addresses for a high-throughput TCP service behind a managed load balancer. Which option fits?','elb',
    'A Network Load Balancer with the required static address configuration|NLB supports transport-layer balancing and static per-AZ addresses.',
    'An ALB assumed to provide fixed per-AZ IPs for allowlists|ALB is addressed by DNS rather than guaranteed fixed public IPs.',
    'A NAT gateway as the inbound TCP service balancer|NAT supports outbound initiation and is not an inbound application load balancer.',
    'An S3 gateway endpoint|An S3 endpoint does not balance arbitrary TCP services.');
  s('storage','performance','A team must migrate a large live file dataset from on-premises storage to S3, preserving transfer verification and scheduling recurring incremental runs. What fits?','datasync',
    'A DataSync task with an appropriate agent and supported locations|DataSync supports scheduled verified transfers and copying changed data.',
    'A manual browser upload as the only migration process|Manual uploads lack the managed scheduled verification workflow.',
    'A Route 53 weighted record|DNS distribution does not synchronize file content.',
    'An IAM password reset policy|Password settings do not migrate datasets.');
  s('serverless','performance','A database change feed should invoke a Lambda function only after DynamoDB items change. The team wants an event-driven integration rather than polling the entire table. What fits?','dynamo',
    'DynamoDB Streams with a Lambda event source mapping|Streams expose item-level changes to supported event-driven consumers.',
    'A full table scan every second|Repeated scans add load and are not the requested change feed.',
    'An S3 object lifecycle rule|Object lifecycle does not observe DynamoDB item updates.',
    'DynamoDB TTL expiration as a substitute for an item-change event feed|TTL removes expired items and is not a general event feed for every relevant mutation.');
  s('compute','performance','A GPU-based machine learning inference application is running slowly on CPU-only instances. Which instance category should the team benchmark?','ec2',
    'Accelerated computing instances appropriate to the framework|GPU or other accelerator families support compatible inference computation.',
    'Only larger HDD scratch disks|Extra storage does not supply the missing compute accelerator.',
    'Only a longer HTTP timeout|Waiting longer does not accelerate model execution.',
    'Only an additional subnet|Network placement does not add GPU execution units.');
  s('databases','performance','A relational application needs transactionally consistent joins and an existing MySQL driver. A proposal suggests DynamoDB without application changes. Which choice best preserves compatibility?','rds',
    'RDS for MySQL or compatible Aurora MySQL after validation|A compatible relational engine retains the required SQL model and driver behavior.',
    'DynamoDB as a transparent unchanged MySQL replacement|DynamoDB has a different API and data model.',
    'SQS as a relational query endpoint|Queues cannot execute MySQL joins.',
    'S3 object tags as database tables|Object tags do not implement relational transactions and joins.');
  s('networking','performance','A global website caches static content well, but dynamic requests still traverse long public paths to the ALB. Which CloudFront capability can improve those requests?','cf',
    'Proxy uncached dynamic requests over optimized AWS edge-to-origin paths|CloudFront can accelerate dynamic HTTP delivery even when the response is not cached.',
    'Cache every authenticated response under one shared key|Incorrect cache keys can expose user-specific data.',
    'Change only the S3 storage class|Storage tiering does not change dynamic ALB request paths.',
    'Remove TLS to reduce security processing|Removing encryption is not a suitable global delivery design.');
  s('storage','performance','An EFS workload has small stored size but needs throughput independent of storage growth. Which mode should be evaluated for demand-driven throughput?','efs',
    'EFS Elastic throughput where supported by the workload|Elastic throughput scales throughput based on workload rather than stored size alone.',
    'Store unrelated files solely to grow throughput credits indefinitely|Artificial storage growth is an inefficient substitute for the suitable throughput mode.',
    'Switch to EFS Bursting throughput and rely only on credits from the same small dataset|Bursting depends on size-related baseline and credits, unlike the requested independent demand-driven mode.',
    'Add an S3 bucket policy only|S3 authorization does not change EFS throughput behavior.');
  s('serverless','performance','An application routes events by source and detail attributes to different services, including supported SaaS integrations. Which managed event router fits?','events',
    'Amazon EventBridge with event pattern rules|EventBridge matches structured events and routes them to configured targets.',
    'An EC2 security group|Network packet rules do not inspect business event detail fields.',
    'A Route 53 latency record|DNS routing does not route application event payloads.',
    'An EBS snapshot|A disk recovery point cannot deliver matched events.');

  s('compute','cost','An application uses a steady baseline and short unpredictable bursts. It needs noninterruptible serving capacity. Which pricing design best balances commitment and flexibility?','costs',
    'Commit the measured baseline and use On-Demand for excess demand|A baseline commitment avoids overcommitting to rarely used peak capacity.',
    'Commit three years of peak usage despite short bursts|Peak commitments risk paying for unused capacity most of the time.',
    'Run only Spot with no interruption tolerance|Spot availability does not satisfy the noninterruptible requirement.',
    'Reserve extra Dedicated Hosts without utilization evidence|Unneeded host capacity increases fixed spend.');
  s('storage','cost','A regenerable S3 dataset is read infrequently and can tolerate loss of one AZ. It needs millisecond access. Which class may reduce cost while meeting those constraints?','s3',
    'S3 One Zone-IA after considering minimum duration and retrieval charges|It trades multi-AZ resilience for lower-cost infrequent-access storage.',
    'S3 Glacier Deep Archive|Deep Archive does not provide immediate millisecond retrieval.',
    'S3 Express One Zone solely for infrequent archival economy|Express targets frequent low-latency workloads rather than this cost pattern.',
    'Provisioned IOPS EBS replicated manually|Managed object storage already meets the workload without extra block infrastructure.');
  m('networking','cost','A private worker fleet uses NAT for S3 and DynamoDB in its Region. The company wants to remove unnecessary NAT data processing for both services. Which additions help?','vpc',
    'An S3 gateway endpoint with route table associations|S3 traffic can use a gateway endpoint instead of the NAT path.',
    'A DynamoDB gateway endpoint with route table associations|DynamoDB gateway routing also avoids NAT for supported traffic.',
    'An extra NAT gateway without route changes|This leaves the service traffic on charged NAT paths.',
    'An interface endpoint for an unrelated service such as Secrets Manager|A private endpoint serves its configured service and does not replace S3 and DynamoDB gateway routing.',
    'An S3 lifecycle rule|Object retention does not change database or storage egress routing.');
  s('databases','cost','An RDS development instance is idle during a short holiday. The team wants to reduce instance charges while preserving database storage. What should it evaluate?','rds',
    'Stop the supported DB instance and account for automatic restart limits|A temporary stop reduces compute charges while storage remains billed and retained.',
    'Assume stopping removes all storage and backup charges|Storage and applicable backup billing continue during a stop.',
    'Delete all backups and tables without a recovery plan|This destroys retained data instead of safely reducing idle compute.',
    'Add an unused read replica|Additional compute increases idle spending.');
  s('costs','cost','Finance wants unusual service-level spending increases identified automatically, including changes below a fixed monthly budget. Which service capability fits?','costs',
    'AWS Cost Anomaly Detection|It detects unusual cost patterns and can send alerts.',
    'Only a static high monthly budget threshold|A fixed threshold may miss anomalies below that amount.',
    'An EC2 termination protection setting|Termination controls do not detect spending deviations.',
    'An S3 object checksum|Data integrity hashes do not identify billing anomalies.');
  s('storage','cost','A company retains compressed raw logs in S3 but rarely queries them. It needs occasional SQL investigation without an always-on cluster. Which query approach fits?','athena',
    'Athena over appropriately organized S3 data|Serverless queries avoid maintaining an idle query cluster.',
    'An always-on peak-sized warehouse solely for rare queries|Unused provisioned capacity raises the ongoing infrastructure footprint.',
    'Load every log into high-IOPS EBS indefinitely|Expensive live block storage is unnecessary for occasional object queries.',
    'Send every raw log to an SMS subscription|SMS delivery is not an economical SQL investigation design.');
  s('serverless','cost','A Lambda function has a high memory allocation but short execution time. Engineers propose reducing memory blindly. What is the appropriate cost optimization step?','lambda',
    'Benchmark representative workloads across memory settings and compare total execution cost|Memory affects both resource price and available CPU, so duration can change.',
    'Always choose the smallest memory setting regardless of duration|Lower memory can increase duration or cause failures.',
    'Always choose the largest setting without measurement|More allocation is not automatically the lowest total cost.',
    'Disable error logging to hide expensive failures|Hiding failures does not optimize function efficiency.');
  s('compute','cost','A container workload tolerates interruptions and runs on Fargate. Which capacity option can reduce cost without managing EC2 hosts?','ecs',
    'Fargate Spot with interruption-aware tasks|Fargate Spot provides discounted interruptible capacity for compatible tasks.',
    'Dedicated Hosts while keeping Fargate unchanged|Dedicated Hosts are not the Fargate pricing mechanism.',
    'Only more Fargate On-Demand tasks kept idle|Extra idle capacity increases rather than reduces spend.',
    'An RDS Reserved Instance|Database commitments do not discount Fargate compute.');
  s('storage','cost','CloudFront serves immutable versioned assets, but each request includes unique tracking parameters. The cache includes all query strings, causing poor reuse. What should change?','cf',
    'Exclude irrelevant tracking parameters from the cache key|Requests for equivalent objects can then share cached responses.',
    'Add more irrelevant parameters to the cache key|More unique keys further fragment the cache.',
    'Set every asset TTL to zero|Disabling reuse increases origin requests.',
    'Upload a different identical object for every visitor|Duplicating content wastes storage and prevents efficient reuse.');
  s('costs','cost','A company is evaluating a planned multi-tier architecture before deployment. It needs an estimate based on assumed service usage. Which tool fits?','costs',
    'AWS Pricing Calculator|The calculator estimates costs for modeled service configurations.',
    'Only Cost Explorer history from an unrelated account|Unrelated historical usage does not model the proposed architecture directly.',
    'A current cost report with no modeled service configurations|Historical charges alone do not calculate the expected price of the new planned architecture.',
    'An IAM access analyzer finding|Permission analysis does not calculate expected service charges.');
  s('storage','cost','An EBS volume remains unattached after its application was retired. No policy requires preserving it, and the owner confirms the data is obsolete. What should the team do?','ec2',
    'Delete the confirmed unused volume under the retention process|Unattached volumes continue incurring storage charges until removed.',
    'Stop an unrelated EC2 instance while retaining the unattached volume indefinitely|The volume continues incurring storage charges even when no instance is running.',
    'Attach the volume to an idle instance and keep both forever|This adds compute without a business need.',
    'Create extra full-size copies before confirming any retention requirement|Unneeded duplicate storage increases rather than reduces the obsolete data footprint.');
  s('databases','cost','A steadily used production RDS instance has a known engine and size commitment. Which purchase option can reduce eligible instance cost without changing the database design?','rds',
    'An appropriate RDS Reserved Instance|RDS reservations provide discounts for qualifying committed instance usage.',
    'An EC2 Compute Savings Plan assumed to cover RDS instance hours|Compute Savings Plans do not generally cover RDS database instance usage.',
    'An On-Demand EC2 Capacity Reservation|EC2 capacity reservations do not discount RDS database instances.',
    'An S3 lifecycle transition|Object storage classes do not alter RDS instance pricing.');
  s('storage','cost','An application writes large temporary objects that expire after seven days. The team currently deletes them manually and misses many. What is the best ongoing cleanup mechanism?','s3',
    'An S3 lifecycle expiration rule matching the temporary prefix|Lifecycle policies automate deletion of eligible objects after the retention period.',
    'Only add an Expired tag without lifecycle configuration|A tag alone does not schedule deletion.',
    'Keep every temporary object in Standard forever|Indefinite retention adds unnecessary storage.',
    'Create a new bucket each week and never delete old buckets|New buckets do not remove the old retained data.');
  end('Multi-account design and scaling under load');

  // Mock 5: mixed scenario challenge.
  s('security','security','A contractor role has an Allow for s3:GetObject, but an applicable SCP explicitly denies the action. The bucket policy also allows the role. What is the result?','iam',
    'The request is denied because the applicable explicit deny prevails|An explicit deny overrides otherwise applicable identity and resource allows.',
    'The identity allow overrides the SCP deny|An identity policy cannot override an applicable explicit deny.',
    'The bucket allow always overrides organization controls|A resource allow does not defeat the stated applicable explicit deny.',
    'The newest policy wins regardless of policy type|IAM evaluation is not based on policy creation timestamps.');
  s('networking','security','A SaaS provider and a customer use overlapping VPC CIDRs. The customer needs access only to one TCP service. Which design avoids general routing between overlapping networks?','vpc',
    'Expose the service through PrivateLink and a customer interface endpoint|Service-specific endpoint access avoids needing peered routing between the overlapping CIDRs.',
    'Create a direct VPC peering connection without changing addresses|VPC peering cannot connect overlapping VPC address ranges.',
    'Add identical routes for both CIDRs to a shared route table|Ambiguous overlapping destinations do not provide the requested service connection.',
    'Make every customer subnet public|Public addressing is not required for private service-specific access.');
  m('security','security','A cross-account deployment role should be assumed only by one approved CI role, and its session should have minimal access. Which TWO policy locations are central to the design?','iam',
    'The deployment role trust policy permitting the approved CI principal|The trust relationship controls who may assume the target role.',
    'The deployment role permissions policy limited to required deployment actions|The assumed role session receives its authorized resource operations from scoped permissions.',
    'An S3 lifecycle rule granting sts:AssumeRole|Lifecycle configuration does not authorize role assumption.',
    'A security group rule naming the role ARN|Security groups filter network traffic, not IAM trust relationships.',
    'A billing budget that grants administrator access|Budgets do not define the required role session permissions.');
  s('storage','security','A team uses presigned S3 URLs for confidential downloads. An engineer proposes logging every full URL in a public dashboard. What is the primary issue?','s3',
    'Anyone holding a valid URL may use its delegated access until it expires or becomes invalid|Presigned URLs act as bearer-style delegated access and must be protected.',
    'A presigned URL is harmless because every recipient must separately have an IAM user|Recipients do not need their own AWS credentials to use a valid presigned URL.',
    'Only the object filename could be exposed|The URL includes the information needed to exercise the signed request.',
    'S3 automatically makes every presigned object public forever|The signed request does not change the object into permanent public access.');
  s('security','security','A service encrypts many large objects with envelope encryption. It wants <g>one data key for local bulk encryption and protected storage of that key</g>. Which KMS operation supports the pattern?','kms',
    'GenerateDataKey and store its encrypted data-key copy with the ciphertext|KMS returns plaintext for immediate encryption and an encrypted copy for later decryption.',
    'Use a KMS alias string directly as the AES encryption key|An alias is an identifier, not secret cryptographic key material.',
    'Upload plaintext and store only the object ETag as its key|An integrity identifier cannot replace an encryption key.',
    'Publish the plaintext data key alongside the object|Publishing the data key defeats data confidentiality.');
  s('networking','security','An organization centrally inspects east-west and egress traffic with supported virtual firewall appliances. Which load balancer is designed for transparent scalable appliance insertion?','elb',
    'Gateway Load Balancer with appropriate endpoint routing|GWLB supports virtual appliances using transparent traffic distribution.',
    'Application Load Balancer with a URL rewrite only|HTTP listener processing is not transparent network appliance insertion.',
    'An S3 gateway endpoint|An S3 endpoint does not distribute packets across firewall appliances.',
    'Route 53 simple routing|DNS answers do not insert inline virtual firewalls into network traffic paths.');
  s('security','security','A company needs certificates renewed automatically for HTTPS on an ALB, with minimal private-key handling. Which approach fits?','acm',
    'Use an ACM-managed certificate in the ALB Region and maintain validation requirements|ACM integrates with ALB and can renew eligible validated certificates.',
    'Upload a self-signed certificate and assume ACM renews it automatically|Imported or self-signed certificates do not receive the same managed renewal behavior.',
    'Use a certificate only in an unrelated Region|The ALB needs a certificate available in its own Region.',
    'Disable HTTPS whenever the certificate expires|Removing transport security does not meet the renewal requirement.');
  s('security','security','A company uses CloudFront with a custom domain and needs an ACM certificate for viewer HTTPS. Where must the certificate be requested or imported?','cf',
    'US East (N. Virginia), us-east-1|CloudFront viewer certificates from ACM must be in us-east-1.',
    'Only in whichever Region has the S3 bucket|The origin Region does not determine the ACM Region for viewer certificates.',
    'In every viewer country as a separate AWS Region|A CloudFront distribution does not need a certificate in each viewer location.',
    'Only in the home Region of the billing account|Billing configuration does not control the viewer-certificate requirement.');
  s('storage','security','A company serves an S3 website endpoint through CloudFront and now requires a private OAC origin. What change is necessary?','cf',
    'Use the S3 bucket REST origin rather than the website endpoint|CloudFront OAC supports S3 bucket origins, not S3 website endpoints.',
    'Keep the website endpoint and attach OAC without any origin change|S3 website endpoints do not support this OAC configuration.',
    'Make all objects public and call the origin private|Public object access violates private-origin enforcement.',
    'Disable HTTPS for the viewer|Viewer TLS does not make a website endpoint support OAC.');
  s('databases','security','An application stores payment tokens in DynamoDB. Auditors require resource-specific logging of item reads and writes. Which logging category is relevant?','trail',
    'CloudTrail data events for supported DynamoDB table operations|Data events cover supported item-level activity when configured.',
    'Only CloudTrail management events for CreateTable|Control-plane creation events do not record every item read and write.',
    'Only VPC Flow Logs|Connection metadata does not identify DynamoDB item API operations.',
    'Only a table TTL attribute|TTL schedules item expiration, not API audit logging.');
  m('security','security','An EC2 application uses an instance role. The team wants to reduce credential theft through SSRF and avoid exposing long-lived secrets. Which TWO measures help?','ec2',
    'Require IMDSv2 with an appropriate metadata hop limit|Token-oriented metadata access hardens common SSRF paths.',
    'Keep scoped instance-role credentials instead of embedding permanent IAM user keys|Temporary role credentials avoid permanent application keys and limit authorized actions.',
    'Place permanent root access keys in user data|This creates high-privilege long-lived secret exposure.',
    'Allow the metadata endpoint through an unauthenticated public reverse proxy|Public proxying exposes metadata rather than protecting it.',
    'Replace IAM with a public S3 bucket containing all secrets|Public secrets defeat the credential protection requirement.');
  s('security','security','A workload must access AWS services using credentials tied to its EKS service account instead of a broad node role. Which design should be evaluated?','eks',
    'EKS Pod Identity or IAM roles for service accounts, with scoped permissions|Supported pod identity mechanisms bind application permissions to workload identity.',
    'A shared administrator node role for all pods|A broad shared host identity does not provide service-account-level least privilege.',
    'A permanent IAM key committed into every container image|Embedded keys are long-lived and difficult to manage securely.',
    'A Kubernetes namespace name assumed to automatically grant AWS access|A namespace alone does not establish AWS IAM credentials.');
  s('networking','security','An internal service endpoint permits traffic only from its VPC. A public DNS record resolves the service private IP. What is required for an on-premises client to reach it?','vpc',
    'Private network routing such as VPN or Direct Connect plus appropriate authorization|Knowing a private address does not provide a routable private connection.',
    'Only a public DNS record for the same private address|DNS resolution cannot make an unroutable private address internet-accessible.',
    'Only a lower DNS TTL|Cache lifetime does not create hybrid network connectivity.',
    'Only S3 public access settings|Object permissions do not route the internal service network.');
  s('security','security','An account needs to identify resource policies that grant access outside its intended trust zone. Which IAM capability fits?','iam',
    'IAM Access Analyzer external access findings|Access Analyzer evaluates supported resource policies for external access.',
    'Only IAM password length rules|Password policy does not analyze cross-boundary resource grants.',
    'Only EC2 detailed monitoring|Instance performance metrics do not evaluate resource trust.',
    'Only S3 lifecycle transitions|Storage tiering does not detect external principals in policies.');
  s('storage','security','A company must allow users to upload only beneath a tenant-specific S3 prefix through temporary credentials. What should the session authorization enforce?','iam',
    'Object permissions scoped to that tenant prefix with matching listing restrictions if needed|Scoped resource permissions keep tenant operations within the authorized path.',
    's3:* on every bucket because the credentials expire|Temporary duration does not compensate for excessive resource scope.',
    'Only a tenant prefix displayed in the UI|Client-side display does not prevent API calls to other authorized resources.',
    'Only a random bucket name with no scoped policy|Name obscurity is not tenant isolation.');
  s('security','security','A serverless application uses a third-party API token. Developers should deploy without reading production token values. Which design best separates deployment and secret consumption?','secrets',
    'Store the token in Secrets Manager and grant retrieval to the runtime role only|The runtime retrieves the secret without embedding it in deployment artifacts.',
    'Put the plaintext token in the source repository|Repository readers and build tooling can then access the token.',
    'Print the token in each deployment log|Log readers would gain the protected production value.',
    'Give every developer unrestricted secretsmanager:GetSecretValue|That directly permits the access the company wants to avoid.');
  s('networking','security','A security team wants to allow an application to access only one approved S3 bucket through its gateway endpoint. Which control can narrow endpoint use in addition to IAM and bucket policies?','vpc',
    'A suitably scoped VPC endpoint policy|Endpoint policies can restrict accessible principals, actions, and resources through the endpoint.',
    'A security group attached directly to the gateway endpoint|Gateway endpoints do not use interface-endpoint security groups.',
    'Only restrict DNS resolution to the approved bucket hostname|DNS restrictions are not a substitute for S3 resource authorization on all endpoint requests.',
    'An S3 storage class change|Storage pricing classes do not filter endpoint authorization.');
  s('security','security','A production administrator proposes using the root user because an SCP denies most dangerous actions in the management account. What is the issue?','org',
    'SCPs do not restrict the management account; root should remain protected and rarely used|Organization SCP guardrails apply to member accounts rather than constraining the management account.',
    'SCPs automatically remove all management-account root permissions|Management-account principals are not constrained by SCPs in that way.',
    'Root access is read-only in an organization by default|Root is not automatically converted to a read-only user.',
    'Consolidated billing automatically disables root sign-in|Billing aggregation does not disable the root identity.');
  m('storage','security','A cross-account backup process must copy encrypted snapshots using a customer managed KMS key. The source and destination roles currently lack key access. Which TWO authorizations matter?','kms',
    'Source key policy or appropriate grants permitting the required cross-account use|The source encrypted data must be decryptable by the authorized copy process.',
    'Destination role permissions and destination key authorization for the copy|The destination must be authorized to perform its copy and encryption operations.',
    'Sharing only the source key alias as if it were a secret|An alias identifies a key but cannot replace cryptographic authorization.',
    'A public S3 ACL on the snapshot|EBS snapshots are not S3 objects controlled by public object ACLs.',
    'Only an EC2 inbound SSH rule|Network login rules do not authorize KMS-backed snapshot copying.');
  s('security','security','A login API receives a flood of repeated requests from a small set of source IPs. The company needs HTTP-layer rate controls before its ALB. Which feature fits?','waf',
    'An AWS WAF rate-based rule with an appropriate aggregation scope|Rate-based rules can limit matching high-rate HTTP request sources.',
    'A security group maximum requests-per-minute field|Security groups do not offer HTTP request rate counters.',
    'Only an ALB certificate renewal|TLS certificate lifecycle does not rate-limit login attempts.',
    'Only a subnet route to NAT|Outbound routing does not implement inbound HTTP rate controls.');

  s('storage','resilience','A bucket has ten million existing objects when cross-Region replication is enabled. New objects replicate, but old ones do not. How should the existing objects be copied through replication?','s3',
    'Use S3 Batch Replication with an appropriate manifest and permissions|Live replication does not automatically backfill all preexisting objects.',
    'Wait indefinitely because live replication automatically backfills everything|Existing objects require a supported backfill process.',
    'Disable versioning on both buckets|Replication requires versioning rather than its removal.',
    'Enable Transfer Acceleration only|Accelerated transfer does not backfill replication history.');
  s('databases','resilience','A developer deletes records from an Aurora writer. The deletion appears on every reader. Which recovery path addresses this logical error?','aurora',
    'Restore to a suitable point before the deletion and recover the needed data|Historical recovery addresses committed logical changes replicated to readers.',
    'Promote a fully caught-up reader and assume the rows reappear|A reader that applied the deletion contains the same logical error.',
    'Increase reader capacity|Capacity does not reverse deleted data.',
    'Change only the writer endpoint DNS TTL|Connection caching does not undo committed transactions.');
  m('serverless','resilience','An SQS FIFO consumer makes an external charge and crashes before deleting the message. It may receive the message again. Which TWO statements guide the correct design?','sqs',
    'The external charge operation still needs a durable idempotency strategy|Queue deduplication does not make an external side effect and message deletion atomic.',
    'The visibility timeout and deletion protocol must match processing behavior|An unacknowledged message can become visible again after timeout.',
    'FIFO makes external API calls and message deletion one transaction|FIFO cannot atomically commit arbitrary external systems.',
    'Content-based deduplication guarantees no repeated charge forever|Producer deduplication has a limited interval and is not external side-effect coordination.',
    'Deleting every message before charging is always safe|A crash after deletion but before charging can lose legitimate work.');
  s('networking','resilience','A Route 53 failover policy changes DNS answers after a primary outage. Some clients continue reaching the old address briefly. Why?','dns',
    'Resolvers and clients may retain cached answers until their TTL expires|DNS failover does not instantly invalidate all previously cached records.',
    'Failover routing guarantees every open TCP connection migrates immediately|DNS does not move established connections between endpoints.',
    'Health checks automatically edit every client hosts file|Route 53 cannot rewrite local client configuration.',
    'Secondary endpoints cannot ever receive DNS traffic|A correctly configured failover policy can return the secondary endpoint.');
  s('compute','resilience','An application uses ALB sticky sessions and stores login state only in target memory. Target failure logs users out. What resolves the state dependency?','cache',
    'Move sessions into a suitably available external store and keep web targets stateless|Shared session state can survive replacement of an individual target.',
    'Increase stickiness to a full month|Stickiness cannot retrieve memory from a failed target.',
    'Only increase the load-balancer deregistration delay|Graceful draining helps planned removals but cannot recover memory after a target failure.',
    'Disable unhealthy-target removal|Routing users to failed instances does not restore sessions.');
  s('resilience','resilience','A company needs regional recovery with a complete scaled-down application always running. It can scale up after failover. Which strategy fits?','drs',
    'Warm standby|Warm standby keeps a functional smaller environment ready for capacity expansion.',
    'Backup and restore only|Backup-only recovery does not retain a complete running application.',
    'Pilot light with only a database running|Pilot light is a smaller core rather than the described complete environment.',
    'Active-active at full production scale in both Regions|Full-scale active-active exceeds the scaled-down standby description.');
  s('databases','resilience','An RDS Multi-AZ DB instance primary fails. The application must reconnect to the replacement. Which practice supports recovery?','rds',
    'Use the managed database endpoint with bounded retry and sensible DNS caching|Managed failover updates the endpoint path while clients must reestablish connections.',
    'Hardcode the current underlying instance IP indefinitely|A cached fixed address can continue pointing to the failed host.',
    'Assume every existing connection survives unchanged|Failover can interrupt connections that clients must recreate.',
    'Disable retries permanently|Without retry handling transient failover errors reach users unnecessarily.');
  s('serverless','resilience','A service receives bursts that exceed its database write capacity. Increasing consumers makes failures worse. Which design best absorbs bursts without overwhelming the database?','sqs',
    'Queue writes and bound consumer concurrency to sustainable database throughput|A buffer separates arrival rate from controlled processing rate.',
    'Increase consumer concurrency without a limit|Additional writers can worsen backend contention and failures.',
    'Delete excess requests silently|Dropping accepted work does not meet durable burst handling.',
    'Store pending writes only in client cookies|Cookies are not a durable shared work queue.');
  s('storage','resilience','A storage team uses EBS snapshots to recover data. It needs a volume usable by an EC2 instance in another AZ of the same Region. What should it do?','ec2',
    'Create a new volume from the snapshot in the destination AZ|Snapshots support creation of AZ-specific replacement volumes.',
    'Attach the original source volume directly across AZs|An EBS volume cannot directly attach to an instance in another AZ.',
    'Copy the source launch template without restoring the data snapshot|A template describes launch configuration but does not recreate the required volume contents.',
    'Mount the snapshot ARN directly as a live disk|A snapshot must be restored into a usable volume.');
  s('networking','resilience','A network deployment places two load-balancer subnets in the same AZ and assumes it is multi-AZ. What is required for independent zone resilience?','elb',
    'Use appropriate subnets and healthy targets in different AZs|Multiple subnets inside one AZ share that zone failure domain.',
    'Create a second subnet in another CIDR within the same AZ|Different address ranges inside one AZ still share the same zone failure domain.',
    'Add more IP addresses to the same subnet only|Address capacity does not create another zone.',
    'Increase the load-balancer idle timeout only|Connection timeout does not change failure-domain placement.');
  s('resilience','resilience','A business wants backups to survive accidental account-level deletion and key loss in production. What should its recovery design evaluate?','backup',
    'Independent cross-account recovery copies with separately governed encryption and tested restores|Recovery must account for both backup access and encryption-key availability.',
    'Only production backups encrypted exclusively by a soon-to-be-deleted source key|A recovery point is unusable if its required key is permanently lost.',
    'Only a second folder controlled by the same compromised role|A folder does not create independent account or key governance.',
    'Only a higher backup frequency with no access separation|Frequency alone does not remove administrative and key failure dependencies.');
  m('databases','resilience','An application uses ElastiCache as a cache, and data can be reconstructed from the database. A cache outage should not cause total application failure. Which TWO practices help?','cache',
    'Implement controlled fallback to the system of record|The database remains the authoritative source when the cache is unavailable.',
    'Protect the database with rate limits and backoff during cache recovery|An uncontrolled cache-miss surge can overload the backend.',
    'Treat the only cache copy as the permanent source of record|That contradicts the stated reconstructable cache model.',
    'Retry cache connections endlessly without timeouts|Unbounded retries can tie up application resources and prolong failures.',
    'Delete all database indexes when the cache fails|Removing indexes worsens fallback database pressure.');
  s('serverless','resilience','An orchestration workflow needs compensation when a later business step fails after an earlier step succeeded. Which design best handles this?','step',
    'Model explicit error handling and compensating tasks in Step Functions|Distributed business steps need deliberate failure and compensation logic.',
    'Assume separate service API calls automatically roll back together|Independent services do not share an implicit transaction.',
    'Retry permanent validation failures forever|Unbounded retries do not compensate completed work.',
    'Keep the entire workflow only in a user browser|A browser is not durable server-side orchestration.');
  s('compute','resilience','An Auto Scaling group launches from an AMI but downloads its only configuration from one EC2 instance. That instance fails during recovery. What should change?','asg',
    'Place required bootstrap artifacts in appropriately available durable managed storage|Recovery should not depend on one mutable configuration host.',
    'Increase the group desired count while keeping the same failed source|More instances still cannot retrieve the missing bootstrap configuration.',
    'Disable instance initialization checks|Ignoring errors does not provide the required configuration.',
    'Give the failed source a static public IP only|A stable address does not make the failed host available.');
  s('storage','resilience','A compliance copy must not be removed when an operator deletes a source S3 object. Which replication configuration detail should be reviewed?','s3',
    'Delete-marker replication behavior and protected destination retention|Source deletion propagation and destination immutability must match recovery needs.',
    'Only replicate object tags without configuring destination retention|Metadata replication does not independently prevent source deletion propagation or protect retained versions.',
    'Only Transfer Acceleration|Transfer speed does not enforce destination retention.',
    'Only the destination object content type|MIME metadata does not prevent deletion.');
  s('databases','resilience','A company requires a database recovery point with near-zero data loss within a Region and automatic AZ failover. Which RDS DB instance deployment fits better than asynchronous read-replica-only recovery?','rds',
    'A synchronous Multi-AZ DB instance deployment|The managed standby targets high availability with synchronous replication.',
    'A read replica refreshed manually once a day|Daily asynchronous refresh cannot meet near-zero data loss.',
    'A weekly snapshot only|A weekly recovery point allows substantial data loss.',
    'A larger single-AZ database with backups disabled|More capacity does not add zone failover or recovery protection.');
  s('serverless','resilience','A Lambda function consumes SQS batches. One item fails, and successful items are needlessly retried with the whole batch. Which feature reduces repeated successful processing?','lambda',
    'Report partial batch item failures with the supported response configuration|The integration can retry failed items rather than all successfully processed items.',
    'Always throw after every successful batch|A failed whole-batch response triggers unnecessary retries.',
    'Delete the entire queue whenever one item fails|Queue deletion loses valid pending work.',
    'Increase the batch size but continue returning a whole-batch error|Larger failed batches can increase retries of successful items rather than isolate failures.');

  s('databases','performance','A DynamoDB request needs the latest committed value immediately after a write in the same Region. It reads from the base table. Which option should be selected?','dynamo',
    'A strongly consistent read where supported|Strong reads on the base table return the latest successful prior write.',
    'An eventually consistent DAX cache read|An eventually consistent cache can return a stale value.',
    'A GSI query assumed to support strong reads|Global secondary indexes do not support strongly consistent reads.',
    'A nightly export query|An older export cannot provide the latest committed item.');
  s('networking','performance','A global TCP service must expose a stable pair of public IPs while switching traffic among healthy regional endpoints. Which service fits?','ga',
    'Global Accelerator with appropriate endpoint groups|It supplies static anycast addresses and routes to healthy endpoints.',
    'Only an ALB DNS name assumed to have permanent fixed IPs|ALB addresses are managed dynamically and are not the requested static pair.',
    'Only Route 53 simple routing with one fixed record|A single DNS answer does not provide global anycast endpoint health routing.',
    'Only an S3 bucket access point|An object access endpoint cannot front an arbitrary global TCP service.');
  m('storage','performance','Clients upload large objects from distant locations over unreliable networks. The application needs <g>faster long-distance ingress and retryable object parts</g>. Which TWO features should be evaluated?','s3',
    'S3 Transfer Acceleration after benchmarking the client locations|Acceleration can improve long-distance transfer via edge network entry points.',
    'Multipart upload with appropriately sized parallel parts|Multipart transfer supports parallelism and retrying individual failed parts.',
    'A single full-object PUT retried from the beginning|Full restart does not provide failed-part-only retries.',
    'Immediate transition to Deep Archive before upload completes|Archive tiering does not accelerate client ingestion.',
    'S3 Versioning as the only transfer optimization|Version retention does not parallelize or accelerate transfer paths.');
  s('serverless','performance','A Kinesis stream has one heavily loaded shard because every record uses the same partition key. Adding shards alone does not spread that key. What should change?','kinesis',
    'Use a partition-key strategy that distributes the workload across shards|One constant key hashes to one shard and concentrates traffic.',
    'Keep the constant key and add unrelated metadata attributes|Non-key attributes do not change shard assignment.',
    'Increase record size without changing the key|Larger records increase pressure on the same shard.',
    'Add consumers without changing the producer partition-key distribution|More consumers do not distribute writes concentrated on one hot shard.');
  s('compute','performance','A container workload needs ECS scheduling but requires a specific GPU instance type and host configuration. Which launch approach fits better than Fargate?','ecs',
    'ECS on suitable EC2 capacity with controlled host configuration|EC2 launch capacity allows selection and management of supported GPU hosts.',
    'Fargate assumed to expose arbitrary underlying GPU hosts|Fargate does not provide arbitrary customer-managed host selection.',
    'Lambda as an unchanged long-running GPU container host|Lambda is not a transparent replacement for arbitrary ECS GPU hosts.',
    'An S3 website deployment of the container image|Static hosting cannot execute the required GPU workload.');
  s('networking','performance','A company has many internal domains on-premises. VPC clients must resolve them through corporate DNS servers. Which Route 53 Resolver component fits?','dns',
    'An outbound Resolver endpoint and conditional forwarding rules|Outbound endpoints forward selected VPC DNS queries to external resolvers.',
    'Only an inbound Resolver endpoint|Inbound endpoints allow external queries into the VPC resolver, which is the opposite direction.',
    'An inbound Resolver endpoint with no outbound forwarding rules|An inbound endpoint serves queries entering AWS, not VPC queries forwarded to corporate domains.',
    'Only a longer DHCP lease|Lease duration does not establish the required domain forwarding path.');
  s('storage','performance','A file migration transfers frequently modified data while the source remains online. The team needs minimal cutover downtime. Which plan fits?','datasync',
    'Run an initial DataSync copy, repeat incremental transfers, then quiesce and validate final changes|Precopying most data leaves a smaller final synchronization window.',
    'Wait for cutover before copying the entire dataset|A full copy during cutover lengthens downtime.',
    'Change DNS before creating destination data|Users can reach an incomplete destination.',
    'Copy filenames only and omit contents|Metadata-only copying cannot provide the required migrated data.');
  s('databases','performance','A MySQL migration should keep the source available while replicating ongoing changes until cutover. Which service approach fits?','dms',
    'AWS DMS full load plus change data capture with suitable source configuration|DMS can load existing data and replicate subsequent changes.',
    'Only a one-time CSV export with no later synchronization|A static export misses writes that occur after export.',
    'Only a Route 53 weighted record|Traffic routing does not replicate database changes.',
    'Only an RDS parameter group copy|Configuration copying does not migrate table data.');
  s('serverless','performance','An API must reject excessive client traffic before backend invocation and support per-client usage plans. Which API Gateway option fits?','api',
    'A REST API with configured usage plans and throttling|REST API usage plans support metering and throttling associated with API keys.',
    'A plain Lambda function URL assumed to provide API Gateway usage plans|Function URLs do not expose the same REST API usage-plan feature.',
    'Only a Lambda memory increase|More memory does not impose per-client gateway request quotas.',
    'Only an S3 lifecycle expiration rule|Object expiration does not throttle API callers.');
  s('storage','performance','An application reads frequently updated S3 configuration objects and needs the newest value after a successful overwrite. It accesses S3 directly. Which consistency behavior applies?','s3',
    'S3 provides strong read-after-write consistency for successful object writes|Direct reads reflect completed successful object changes without an eventual-consistency waiting period.',
    'Every overwrite requires a mandatory multi-minute eventual-consistency delay|Current S3 object consistency does not impose that general delay.',
    'Only versioned buckets have read-after-write consistency|Versioning is not the prerequisite for strong object consistency.',
    'A cached CloudFront response must instantly update without cache configuration|Edge cache behavior is separate from S3 origin consistency.');
  s('compute','performance','A Java Lambda API has initialization-heavy cold starts. The runtime and function features support SnapStart. Which feature should be evaluated for <g>reducing initialization latency</g>?','lambda',
    'Lambda SnapStart on a supported published version|SnapStart reuses an initialized execution snapshot to reduce startup work.',
    'Only reserved concurrency with no pre-initialization feature|Reserved concurrency limits allocation but does not by itself remove initialization work.',
    'Only a shorter timeout|A timeout limits execution duration rather than accelerating initialization.',
    'Only a larger log retention setting|Log retention does not optimize execution environment initialization.');
  s('networking','performance','An application needs to route HTTP requests by hostname to different target groups while terminating TLS centrally. Which load balancer fits?','elb',
    'An ALB with HTTPS and host-based listener rules|ALB supports TLS termination and HTTP host-header routing.',
    'An NLB with HTTP host-header inspection rules|NLB does not evaluate HTTP host-header listener rules.',
    'A NAT gateway with one route per hostname|NAT routing does not inspect HTTP host headers.',
    'An S3 gateway endpoint as a TLS proxy|A gateway endpoint is not a general application HTTP proxy.');
  s('databases','performance','An application requests many unrelated DynamoDB items individually, producing unnecessary round trips. Item keys are already known. Which API should be evaluated?','dynamo',
    'BatchGetItem with proper handling of unprocessed keys|Batch retrieval groups known-key requests and requires retrying unprocessed results appropriately.',
    'A full Scan for every known item|Scanning reads unrelated data and is less targeted than key retrieval.',
    'Query each key serially through separate network round trips|Serial single-item requests retain the round-trip overhead the batch design should reduce.',
    'An S3 multipart upload|An object upload API cannot retrieve DynamoDB items.');
  s('storage','performance','A company needs managed SFTP access for external partners while keeping uploaded files in S3. It wants to avoid operating SFTP servers. Which service fits?','transfer',
    'AWS Transfer Family with an S3-backed server|Transfer Family provides managed file-transfer protocols backed by supported storage.',
    'S3 website hosting assumed to speak SFTP|A website endpoint provides HTTP object access, not SFTP.',
    'An S3 gateway endpoint assumed to be an SSH server|A gateway endpoint supplies private service routing, not a file-transfer server.',
    'A CloudFront signed cookie alone|HTTP content authorization does not provide managed SFTP.');
  s('compute','performance','An application experiences CPU spikes only during image processing. The web tier should remain responsive as jobs accumulate. Which architecture supports independent scaling?','sqs',
    'Move image jobs to a queue-backed worker tier separate from web serving|Independent tiers isolate CPU-heavy processing and scale against queued demand.',
    'Run every job synchronously in the same web request process|Long CPU tasks compete directly with interactive request serving.',
    'Increase web session stickiness only|Routing affinity does not isolate job compute from web requests.',
    'Store pending job IDs only in one web instance memory|Local state creates a fragile non-durable processing dependency.');

  s('storage','cost','Millions of small S3 objects are retained for only ten days. A proposal moves them to Standard-IA immediately. What should the architect evaluate before accepting the savings claim?','s3',
    'Minimum billable object size, minimum storage duration, and retrieval charges|Infrequent-access pricing rules can outweigh savings for tiny short-lived objects.',
    'Only the advertised per-GB storage price|Headline storage price omits important minimum and access charges.',
    'Assume every storage transition is free and has no minimums|Transitions and minimum billing rules can affect total cost.',
    'Assume Standard-IA always costs less for every object|Workload size, lifetime, and retrieval patterns determine the actual bill.');
  s('compute','cost','A team plans to reserve capacity for a steady workload but expects major rightsizing next month. What sequence reduces commitment risk?','costs',
    'Rightsize and measure the new baseline before buying commitments|A commitment should reflect sustained expected usage rather than current waste.',
    'Purchase a peak-sized commitment immediately and investigate later|Oversized commitments can leave spending obligations unused.',
    'Buy double the current usage as protection from idle time|More commitment increases idle financial exposure.',
    'Disable utilization metrics until the purchase is complete|Removing evidence makes the sizing decision less reliable.');
  m('storage','cost','A versioned S3 analytics bucket has abandoned multipart uploads and many obsolete noncurrent versions. Retention policy permits cleanup. Which TWO actions reduce avoidable storage?','s3',
    'Add AbortIncompleteMultipartUpload lifecycle cleanup|Unused uploaded parts remain billable until aborted or completed.',
    'Add suitable NoncurrentVersionExpiration rules|Obsolete older versions require explicit eligible cleanup.',
    'Enable Transfer Acceleration for every client|Transfer routing does not remove unused stored versions or parts.',
    'Only expire current versions and assume all old data disappears|Versioned expiration can leave noncurrent data and delete markers.',
    'Increase the default retention period indefinitely|Longer retention preserves more billable data.');
  s('databases','cost','An infrequent reporting workload needs SQL over structured S3 data. It runs for minutes each month and tolerates query startup. Which design avoids an always-on database?','athena',
    'Athena over appropriately cataloged and partitioned data|Serverless querying aligns resource use with occasional investigations.',
    'A continuously running large RDS instance dedicated to the reports|Idle provisioned compute creates a fixed cost for sparse usage.',
    'A permanently running Redshift cluster sized for future maximum load|An unnecessary always-on peak cluster exceeds the current workload need.',
    'A Dedicated Host with one reporting process|Host dedication adds an excessive idle infrastructure footprint.');
  s('networking','cost','Application and database traffic crosses AZs unnecessarily for every request. Availability still requires both AZs. Which optimization should be evaluated without removing resilience?','vpc',
    'Use zone-aware locality where appropriate while retaining cross-AZ failover|Locality can reduce cross-AZ transfer while preserving alternate failure paths.',
    'Delete the secondary AZ entirely regardless of the requirement|Removing the second zone violates availability constraints.',
    'Replicate every request to all AZs without a need|Unnecessary duplication can increase network transfer.',
    'Disable all traffic monitoring|Hiding usage does not remove transfer charges.');
  s('compute','cost','A license requires software on dedicated physical hosts and can use existing server-bound licenses. Which EC2 option should the architect evaluate?','ec2',
    'Dedicated Hosts after validating vendor licensing terms|Host allocation can support applicable socket- or core-based licensing requirements.',
    'Shared-tenancy instances assumed to satisfy any host-bound license|Shared tenancy does not necessarily meet dedicated-host license terms.',
    'Fargate with arbitrary physical-host license assignment|Fargate does not expose customer-controlled dedicated host placement.',
    'A Savings Plan assumed to transfer software licenses automatically|A usage discount does not establish licensing compliance.');
  s('serverless','cost','A recurring batch runs for 40 minutes and has long idle gaps. It is packaged as a container. Which design fits better than leaving an EC2 server idle or forcing one Lambda invocation?','ecs',
    'Scheduled ECS tasks on appropriate Fargate capacity|Run-to-completion container tasks avoid continuous server operation and Lambda duration limits.',
    'One Lambda invocation with a 40-minute timeout|Lambda does not support a single 40-minute invocation.',
    'An always-running Dedicated Host for one small daily task|Idle dedicated infrastructure is unnecessary for the described schedule.',
    'Keep peak-sized EC2 capacity running all month solely for this task|Continuous capacity is mismatched to long idle periods.');
  s('storage','cost','A query engine repeatedly scans uncompressed row-oriented files but selects only a few columns. Which storage change most directly reduces Athena scan charges?','athena',
    'Convert to compressed columnar files with sensible partitioning|Column projection, compression, and partition pruning reduce scanned bytes.',
    'Duplicate every row into five larger text files|More duplicated uncompressed data increases scan work.',
    'Increase the SQL result download size|Result size does not reduce source bytes scanned.',
    'Use longer object keys without changing format|Key length does not provide column pruning or compression.');
  s('databases','cost','An application has a stable database write baseline but a huge number of duplicate reads. A proposal adds many read replicas. Which alternative should be evaluated first for reuse?','cache',
    'Cache suitable frequently reused results with invalidation or controlled TTLs|Reusing results can reduce database demand more efficiently than executing each duplicate query.',
    'Make every client repeat each query twice|Duplicate work increases required backend capacity.',
    'Disable indexes to discourage readers|Slower queries do not provide efficient reuse.',
    'Increase connection limits without addressing duplicate work|Additional connections do not eliminate repeated computation.');
  s('costs','cost','A project owner wants to be warned before crossing a monthly spending limit. They expect a notification, not guaranteed prevention of all additional charges. What fits?','costs',
    'AWS Budgets notifications with appropriate actual and forecast thresholds|Budget alerts report thresholds; they are not an instantaneous universal spending cap.',
    'A budget assumed to make every AWS API call fail at the exact limit|Notifications do not enforce a real-time hard cap across services.',
    'A Route 53 query quota|DNS quota settings do not monitor overall project spending.',
    'An IAM password policy|Authentication rules do not forecast monthly cost.');
  s('storage','cost','A company needs to remove expired temporary data from an S3 bucket, but a subset is subject to mandatory retention. Which lifecycle plan fits?','s3',
    'Scope expiration rules by appropriate prefixes or tags while respecting retention protection|Selective lifecycle policies avoid treating all datasets as temporary.',
    'Expire every object after one day with no retention review|A blanket rule conflicts with the protected subset.',
    'Keep all data forever because one subset is retained|Retaining unrelated temporary data creates avoidable storage cost.',
    'Enable versioning while leaving every temporary object without expiration|Versioning retains history but does not automatically clean up temporary datasets.');
  s('compute','cost','A worker fleet handles checkpointed batch jobs across several compatible EC2 types. It can tolerate interruptions but must preserve progress. Which strategy fits?','asg',
    'Diversified Spot capacity with checkpointing and interruption-aware replacement|Multiple pools improve flexibility while durable checkpoints preserve recoverable work.',
    'One Spot type in one AZ with all progress only in RAM|A narrow pool and volatile state amplify interruption losses.',
    'Full three-year peak commitment despite highly sporadic jobs|Peak commitment risks unnecessary long-term idle spend.',
    'Dedicated Hosts for every job without license or isolation needs|Unneeded host dedication raises the capacity footprint.');
  s('costs','cost','A company has unused committed compute spend after downsizing. It wants to avoid repeating the mistake. Which planning principle is best?','costs',
    'Commit only a conservative measured baseline and revisit coverage as usage changes|Commitment value depends on sustained eligible usage throughout the term.',
    'Always buy commitments equal to the largest historical hour|A rare peak is not the same as a sustained baseline.',
    'Assume a Savings Plan removes charges when resources stop|The spend commitment continues even when eligible usage falls.',
    'Ignore usage forecasts because discounts always guarantee savings|A discounted unused commitment can still waste money.');
  end('Mixed scenarios and architecture trade-offs');

  window.CloudSprintMocks={exams};
})();
