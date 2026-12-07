(() => {
  const F=(id,topic,title,context,doc,options,cases)=>window.CloudSprintCatalog.push({id,topic,domain:'cost',title,context,doc,options,cases});
  F('C01','costs','S3 access and retrieval objectives',
    'A company stores a large S3 dataset containing active files, unpredictable working sets, and archives. Objects meet the proposed classes’ size and retention conditions. The architect must include retrieval fees and restore time in total cost, rather than assuming the lowest advertised storage rate is always the best choice.',
    'AmazonS3/latest/userguide/storage-class-intro.html',[
      ['Use S3 Intelligent-Tiering with archive tiers enabled only when their restore behavior is acceptable.','Unpredictable access with managed tier transitions.','Monitoring fees and optional archive restore behavior must be modeled.','Objects > Access monitoring > Appropriate tier'],
      ['Use S3 Standard-IA for rarely read objects requiring immediate access.','Infrequent reads with millisecond access.','Retrieval fees and minimum billable duration/size affect savings.','Rare-access objects > Standard-IA > Immediate read'],
      ['Use S3 Glacier Flexible Retrieval with a tested restore workflow and retrieval option.','Long-lived archives whose restore deadline fits the selected retrieval option.','Restoration is required; speed and fees vary by retrieval option.','Archive > Restore request > Accessible copy'],
      ['Use S3 Glacier Deep Archive with lifecycle rules and a tested restoration procedure.','Long-retention archives with relaxed restore deadlines.','Longer retrieval times and minimum duration make immediate access unsuitable.','Long-term archive > Restore > Delayed access']
    ],[
      ['Access changes unpredictably and manually classifying prefixes is unreliable. Monitoring fees are acceptable and archive tiers will remain disabled.',0,'Automatic tier movement fits the uncertainty without imposing an archive restore requirement.'],
      ['Reads are infrequent but require millisecond access. A validated retrieval-and-retention cost model favors Standard-IA.',1,'Immediate retrieval and measured total cost distinguish Standard-IA from restore-based archives.'],
      ['The archive must offer a tested hours-level restore option that Deep Archive cannot meet. Long retention justifies archiving.',2,'Flexible Retrieval provides an archive compromise within the measured restoration deadline.'],
      ['Seven-year records are almost never read and may take forty-eight hours to restore. Minimize validated long-term storage cost.',3,'Deep Archive fits long retention and the explicitly relaxed retrieval objective.'],
      ['Cold records must be immediately readable, and the known access model favors Standard-IA. Any restoration workflow is prohibited.',1,'A cheaper archive rate cannot compensate for violating the immediate-access requirement.']
    ]);
  F('C02','costs','Match savings to actual waste',
    'A cost review has measured utilization and interruption tolerance across production, development, and storage. Each request identifies two remaining gaps; other controls already exist. Avoid purchasing a commitment for capacity that should be removed, and distinguish spend monitoring from an action that directly eliminates resource usage.',
    'wellarchitected/latest/cost-optimization-pillar/definition.html',[
      ['Schedule eligible nonproduction instances to stop outside their required operating hours.','Removes unnecessary running compute hours.','Storage and other resources can still incur charges while instances are stopped.','Work calendar > Stop idle compute > Scheduled restart'],
      ['Buy an appropriate Savings Plan for the measured stable retained eligible compute baseline.','Discounts usage expected to remain after optimization.','Hourly commitments remain payable when matching usage falls.','Right-sized baseline > Commitment > Eligible usage'],
      ['Run approved checkpointed batch jobs on diversified Spot capacity with retries.','Lower-cost compute for interruption-tolerant flexible jobs.','Interruptions and capacity shortages require durable checkpoints and retries.','Checkpointed jobs > Spot pools > Durable results'],
      ['Apply lifecycle transition or expiration only where retention and retrieval rules permit.','Reduces unnecessary storage or expensive access tiers.','Restore time, retention policy, and minimum-duration charges need validation.','Retention policy > Lifecycle action > Reduced storage cost'],
      ['Configure budgets and anomaly monitoring with accountable alert recipients.','Detects unusual or approaching spending so owners can act.','Alerts alone do not stop charges or enforce a universal hard cap.','Cost data > Alert > Owner response']
    ],[
      ['Development may stop nightly. A separate right-sized production baseline will run steadily for the proposed commitment term. Select TWO direct savings actions.',[0,1],'Remove avoidable running hours and discount the independently retained stable baseline.'],
      ['The remaining waste is restartable flexible batch compute and expired staging objects. Other compute schedules and commitments are optimized. Select TWO actions.',[2,3],'Interruption-tolerant compute and lifecycle-eligible data need different cost controls.'],
      ['Nightly idle development instances and unexplained spending spikes are unresolved. Existing commitments already match retained usage. Select TWO actions.',[0,4],'Scheduling removes idle hours while monitoring addresses the separate unexplained cost pattern.'],
      ['A retained stable compute baseline is undiscounted. Cold data can transition under an approved retrieval policy. Select TWO direct savings actions.',[1,3],'Match a commitment to retained compute and apply lifecycle rules to eligible storage.'],
      ['Flexible checkpointed jobs still use On-Demand and nobody receives anomaly alerts. All other resources are already optimized. Select TWO changes.',[2,4],'Spot addresses the approved flexible compute path; anomaly monitoring supplies the missing visibility control.']
    ]);
  F('C03','compute','Compute purchase model',
    'A portfolio includes a steady production baseline, uncertain burst demand, and restartable batch jobs. Forecast confidence and platform flexibility differ by workload. Optimize the footprint that remains after right-sizing, while accounting for the financial obligation of a commitment and the operational effect of an interruption.',
    'savingsplans/latest/userguide/what-is-savings-plans.html',[
      ['Use a Compute Savings Plan for the measured stable eligible hourly spend.','Retained eligible spend needing supported cross-platform and configuration flexibility.','The hourly obligation remains even if matching usage disappears.','Stable eligible spend > Compute plan > Matching usage'],
      ['Use diversified Spot capacity with checkpointing and retry-aware scheduling.','Interruptible workloads with flexible completion deadlines.','Capacity is not guaranteed and interruptions require handling.','Retryable queue > Spot pools > Checkpointed work'],
      ['Keep On-Demand capacity for uncertain non-interruptible demand.','Temporary usage without a reliable term baseline.','Unit rates are higher than applicable commitment discounts.','Uncertain demand > On-Demand > Required work'],
      ['Use an EC2 Instance Savings Plan for a stable approved family and Region.','Predictable matching EC2 usage with narrower flexibility.','The plan is less flexible than a Compute Savings Plan.','Stable family and Region > EC2 plan > Matching instances']
    ],[
      ['The stable eligible baseline will move between EC2 families and Fargate. Preserving supported platform flexibility is mandatory.',0,'The broader Compute Savings Plan matches eligible spend despite planned platform changes.'],
      ['Batch jobs checkpoint frequently and accept retries and flexible deadlines. There is no guaranteed-capacity requirement.',1,'The workload can accept interruption in exchange for lower opportunistic compute cost.'],
      ['A two-day event has uncertain demand and cannot tolerate interruption. No reliable baseline exists for a term commitment.',2,'On-Demand avoids interruption and an unjustified long-term obligation.'],
      ['A stable family and Region will remain for the term. A validated comparison favors the narrower EC2 plan.',3,'Known configuration stability justifies the narrower commitment in the measured cost model.'],
      ['The temporary product launch rejects long-term obligations and requires non-interruptible execution.',2,'A short uncertain event does not justify a term commitment solely for its lower rate.']
    ]);
  F('C04','storage','Reduce analytical scan cost',
    'A data lake stores events in S3 for SQL analysis. Users usually filter by date and select only some fields. Metrics identify whether unnecessary bytes, poor partition pruning, tiny files, or inactive retention dominate cost. Preserve the interactive query requirement rather than moving actively queried data into an incompatible archive tier.',
    'athena/latest/ug/performance-tuning-data-optimization-techniques.html',[
      ['Convert eligible row-oriented data to compressed columnar files with a maintained schema.','Reduces scanned bytes when queries need only selected columns.','Conversion pipelines and schema evolution require maintenance.','Raw events > Compressed Parquet > Selected columns'],
      ['Partition on a validated selective key and ensure queries prune partitions.','Avoids reading unrelated data ranges.','Poor keys or excessive partitions can add metadata overhead.','Selective filter > Partition pruning > Relevant data'],
      ['Compact many tiny files into appropriately sized analytical objects.','Reduces file-open and planning overhead.','Compaction needs scheduling and balanced file sizes.','Tiny files > Compaction > Analytical files'],
      ['Archive or expire only data outside the approved interactive retention window.','Reduces storage that no longer needs immediate querying.','Archived data may require restoration and must satisfy retention rules.','Retention boundary > Archive or expire > Smaller active set']
    ],[
      ['Queries read five of two hundred fields in uncompressed text. Date pruning already works.',0,'Columnar compression targets the remaining unnecessary field scan.'],
      ['Queries request one day but scan every date. Data already uses well-sized compressed Parquet.',1,'Partition pruning addresses historical-range waste that format conversion has already solved.'],
      ['Formats and partitions are correct, but millions of tiny files dominate planning overhead.',2,'Compaction addresses the measured file-count bottleneck.'],
      ['Data older than two years is never queried interactively and may restore slowly. Active queries are optimized.',3,'Only the approved inactive segment should leave the immediate-query path.'],
      ['Selective queries scan all customer partitions. A suitable customer key and partition strategy have been validated.',1,'Use the tested selective key to reduce the data scope read by each query.']
    ]);
  F('C05','networking','Private egress cost',
    'Private instances currently send outbound traffic through a NAT gateway in one AZ. Billing separates S3 bytes, cross-AZ traffic, private AWS API calls, and external internet calls. Remove unnecessary processing while preserving private instance placement, required availability, and connectivity to destinations that have no private endpoint.',
    'vpc/latest/userguide/nat-gateway-pricing.html',[
      ['Use an S3 gateway endpoint in the required route tables.','Avoids NAT processing for supported in-VPC S3 access.','It is not general internet egress or a transitive on-premises endpoint.','Private EC2 > Gateway endpoint > S3'],
      ['Use AZ-local NAT paths after comparing extra fixed cost with cross-AZ transfer cost.','Reduces cross-AZ NAT paths and AZ coupling.','More gateways add hourly charges and may cost more for low traffic.','Private AZ > Same-AZ NAT > Internet destination'],
      ['Use a supported interface endpoint when its measured hourly and traffic model is favorable.','Private API access that can avoid the NAT path.','Interface endpoints have hourly/data charges and service-specific coverage.','Private client > Endpoint ENI > Supported API'],
      ['Retain controlled NAT egress for required third-party public IPv4 destinations.','External connectivity where no private service path exists.','Processing cost remains and unrelated avoidable traffic should be removed.','Private client > NAT > External API']
    ],[
      ['Most NAT bytes are same-Region S3 reads from inside the VPC. Minimize incremental endpoint cost.',0,'A gateway endpoint removes this NAT path without interface endpoint hourly charges.'],
      ['Heavy external traffic crosses AZs to one NAT. A validated model favors AZ-local gateways despite additional hourly cost.',1,'The measured transfer cost justifies the extra fixed gateway cost in this case.'],
      ['A supported AWS API dominates usage. A measured comparison favors its required interface endpoint.',2,'The service-specific cost and private-connectivity requirement support the endpoint choice.'],
      ['The remaining traffic is a necessary third-party IPv4 API with no private endpoint. Instances must stay private.',3,'An AWS private endpoint cannot replace the required public external path.'],
      ['S3 exports dominate NAT processing while the low-volume third-party path is unavoidable. Change only the avoidable path.',0,'Move supported S3 traffic off NAT while retaining required external egress.']
    ]);
  F('C06','databases','Database optimization sequence',
    'A team has representative database utilization, query plans, and connection metrics. Some deployments are steady while others have variable demand. The architect must remove avoidable work or excess capacity before buying a discount, and preserve the engine compatibility and availability objectives already agreed with the application owners.',
    'AmazonRDS/latest/UserGuide/CHAP_BestPractices.html',[
      ['Right-size the database using measured CPU, memory, IO, and connection headroom.','Removes sustained excess capacity after peak validation.','A smaller instance must still meet memory, IO, and seasonal peaks.','Representative metrics > Tested smaller instance > Headroom'],
      ['Use an applicable database reservation for the stable retained deployment.','Discounts predictable supported usage after right-sizing.','Term and engine/Region/configuration scope constrain flexibility.','Right-sized baseline > Reservation > Stable database'],
      ['Use a compatible Aurora Serverless configuration after testing scaling range and idle behavior.','Variable relational demand when compatibility and measured scaling fit.','Minimum capacity, pause support, and feature support must be verified.','Variable load > Tested serverless capacity > Database'],
      ['Tune the expensive query and its access path before changing the purchase model.','Eliminates avoidable scans or inefficient SQL work.','Index maintenance and correctness require validation.','Poor plan > SQL or index change > Less work']
    ],[
      ['All measured resources remain underused at representative peaks. A smaller tested instance meets requirements.',0,'Safe right-sizing removes waste before committing to the oversized deployment.'],
      ['The supported database is right-sized and will remain steady for the reservation term with no planned platform move.',1,'A matched reservation discounts retained usage after excess capacity has been removed.'],
      ['A compatible relational workload varies widely. Tested serverless scaling and idle behavior meet objectives at lower modeled cost.',2,'Compatibility and measured behavior justify the variable-capacity choice.'],
      ['An unindexed report dominates CPU and drives the proposed instance upgrade. Other demand is modest.',3,'Fix the unnecessary query work before provisioning or discounting extra capacity.'],
      ['Right-sizing and query tuning are complete. The remaining baseline is a stable supported deployment for the term.',1,'An applicable reservation is now matched to known retained demand.']
    ]);
  F('C07','serverless','Idle polls and worker cost',
    'An asynchronous service already has correct idempotency and message visibility. Remaining costs come from empty polls, request overhead, idle workers, or capacity that can be scaled down. Each optimization must preserve the job duration and accepted completion latency rather than moving every workload into the same execution model.',
    'AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html',[
      ['Enable SQS long polling with a suitable receive wait time.','Reduces empty receive requests when the queue is idle.','It does not reduce the work required to process a real message.','Idle consumer > Long poll > Available message'],
      ['Batch supported operations within the accepted latency and payload limits.','Amortizes per-request overhead.','Partial failures, batch limits, and buffering latency require handling.','Messages > Bounded batch > Supported API'],
      ['Use a supported Lambda event-source mapping with tuned batching for short jobs.','Avoids a continuously provisioned idle worker fleet.','Function limits, downstream capacity, and batch failure behavior still apply.','Queue > Event-source mapping > Lambda job'],
      ['Scale the long-running container fleet using a queue-based capacity policy.','Removes idle capacity while preserving long container jobs.','Scale-up delay and minimum capacity must meet the latency target.','Queue demand > Container capacity > Long job']
    ],[
      ['Workers scale correctly but repeatedly receive from empty queues. Idle API requests dominate this cost component.',0,'Long polling directly targets unnecessary empty receives.'],
      ['Most calls carry one tiny message and a brief wait is acceptable. Supported batch operations preserve failure handling.',1,'Batching reduces request overhead while accepting bounded delay.'],
      ['Jobs run for two seconds within Lambda limits and arrive in rare bursts. Worker instances are almost always idle.',2,'Event-driven invocation removes idle fleet capacity for this compatible workload.'],
      ['Jobs run for forty minutes and need a container process. Overnight demand approaches zero and startup delay is acceptable.',3,'Fleet scaling preserves the long-job model while reducing idle compute.'],
      ['Job batching and compute capacity are appropriate, but the receive loop polls an empty queue many times each second.',0,'The unresolved cost is the idle polling pattern, not job execution.']
    ]);
  F('C08','storage','File lifecycle and interface',
    'A file application has a small active set and substantial cold data. Some datasets require shared file semantics; others can become immutable objects or be reconstructed. The architect must include retrieval and availability behavior in total cost instead of selecting a low capacity rate that violates the actual interface or failure requirement.',
    'efs/latest/ug/lifecycle-management-efs.html',[
      ['Use EFS lifecycle management for eligible cold files under a validated access-cost model.','Preserves a supported file interface while moving eligible data between classes.','Access charges, file size, and supported transitions affect savings.','Active EFS > Lifecycle class > File reads'],
      ['Move eligible immutable data to S3 and adapt the access path to object semantics.','Reduces file-system footprint when object access is acceptable.','The application must change its interface and honor retrieval behavior.','Immutable export > S3 objects > Lifecycle storage'],
      ['Use a suitable One Zone file-system design for approved reconstructible data.','Lower-cost storage when AZ loss and reconstruction are acceptable.','Availability and failure scope differ from a Regional file system.','Reconstructible files > One Zone storage > Rebuild'],
      ['Keep the required active Regional file-system class for frequently accessed data.','Preserves high-access economics and required regional availability.','Nominal capacity cost can be higher than cold classes.','Active files > Regional active class > Frequent reads']
    ],[
      ['Linux clients must keep shared file access. Eligibility and modeled retrieval charges favor automated cold-file transitions.',0,'File lifecycle management preserves the interface while applying validated tier economics.'],
      ['Archived files are immutable and may use object keys. Shared locking and immediate restoration are unnecessary.',1,'Dropping unnecessary file semantics permits an appropriate object lifecycle design.'],
      ['The dataset is a reproducible cache. The business explicitly accepts rebuilding after an AZ failure.',2,'The accepted reconstructible-data failure model permits the single-AZ compromise.'],
      ['Files are constantly read and must span AZs. A tested cold-tier model increases total cost through access charges.',3,'The measured high-access workload favors the active Regional class overall.'],
      ['Cold data must stay on the supported EFS interface, and measured access volume favors a supported lifecycle class.',0,'The interface constraint and validated access costs support file tiering.']
    ]);
  F('C09','storage','Volume waste and retention',
    'An EC2 inventory contains persistent volumes, retained snapshots, and temporary data. Owners have documented recovery requirements and representative performance. The architect must not delete a volume merely because it is unattached or move durable data to ephemeral storage solely to reduce cost; the selected change needs explicit workload evidence.',
    'ebs/latest/userguide/ebs-volume-types.html',[
      ['Move eligible general-purpose SSD volumes to gp3 with measured performance settings.','Decouples provisioned performance from capacity for a compatible workload.','Migration settings must preserve the measured IO envelope.','Existing SSD > Measured gp3 > Persistent data'],
      ['Delete verified retired volumes after owner and recovery-retention approval.','Removes storage with no continuing business requirement.','Unattached status alone does not prove data can be discarded.','Inventory > Owner approval > Required retention or deletion'],
      ['Use instance-store scratch space only for approved reconstructible temporary data.','Avoids persistence cost when data may be safely lost.','Durable input and a tested reconstruction path are essential.','Durable source > Local scratch > Rebuild'],
      ['Expire old snapshots under an approved policy preserving required recovery points.','Reduces unnecessary retained snapshot data.','Shared blocks and retained snapshots affect realized storage savings.','Snapshot inventory > Retention policy > Required recovery points']
    ],[
      ['A gp2 workload was oversized only to obtain performance. Measured requirements fit independently configured gp3.',0,'Separate performance from capacity without abandoning required persistence.'],
      ['Owners confirm detached test volumes belong to a retired project with no required data or recovery point.',1,'Confirmed retirement justifies removing the resource rather than only discounting its storage.'],
      ['Batch workers use persistent volumes only for reproducible sorting scratch. Durable input and output live elsewhere.',2,'Reconstructible scratch does not require persistent block storage.'],
      ['Snapshots are kept indefinitely despite an approved ninety-day recovery policy. Required restore points are identified.',3,'Validated retention removes unnecessary history while preserving required recovery.'],
      ['Only some detached volumes are confirmed retired. Others contain required data for temporarily stopped workloads.',1,'Delete only the confirmed retired subset after ownership and retention review.']
    ]);
  F('C10','networking','Optimize the measured transfer path',
    'A distributed application pays for global downloads, cross-Region calls, cross-AZ paths, and internal S3 access. Reliability and legal placement requirements are documented. The architect must optimize the specific expensive path while retaining necessary failure boundaries; a locality change is inappropriate if it removes an explicitly required recovery property.',
    'wellarchitected/latest/framework/cost04-bp02.html',[
      ['Cache eligible repeated HTTP content through CloudFront with an appropriate cache policy.','Reduces repeated origin downloads for global clients.','Cache keys, edge charges, and cacheability determine savings.','Global browser > Edge cache > Fewer origin reads'],
      ['Co-locate tightly coupled components in one approved Region when separation is unnecessary.','Removes avoidable inter-Region exchanges.','Placement policy and regional recovery must still be satisfied.','Coupled components > Approved Region > Local exchange'],
      ['Use an S3 gateway endpoint for supported in-VPC S3 traffic.','Avoids unnecessary NAT processing for that path.','It does not remove unrelated internet or inter-Region charges.','Private application > Gateway endpoint > S3'],
      ['Use supported AZ-local paths with tested fallback while retaining the required multi-AZ design.','Reduces avoidable cross-AZ transfer without abandoning resilience.','Locality support and failover must be verified for the service.','AZ-local client > Local service path > Failover']
    ],[
      ['Most bytes are repeated immutable HTTPS images for global users. A validated CDN cost model favors caching.',0,'Edge reuse targets repeated content instead of merely relocating the required origin.'],
      ['Two tightly coupled components exchange large volumes across Regions, but neither policy nor recovery requires separation.',1,'Remove unjustified regional distance rather than paying for every internal exchange.'],
      ['Private EC2 reads S3 through NAT in the same Region. Other regional placement is already appropriate.',2,'The gateway endpoint targets avoidable NAT processing on this path.'],
      ['Required multi-AZ workers use unnecessary cross-AZ paths. The service supports local paths and tested fallback.',3,'Use locality where supported while preserving the availability boundary.'],
      ['Immutable static assets are repeatedly downloaded worldwide, but the origin must remain in a legally required Region.',0,'Caching can reduce origin traffic without relocating the constrained origin.']
    ]);
  F('C11','costs','Cost visibility versus enforcement',
    'An organization wants meaningful cost governance across accounts and teams. Billing data can support thresholds, anomaly detection, interactive reports, and custom pipelines. The architect must select the mechanism that answers the stated question and identify the action an owner still needs to take rather than describing a notification as a guaranteed spending limit.',
    'cost-management/latest/userguide/budgets-managing-costs.html',[
      ['Use AWS Budgets with actual or forecast thresholds and named notification recipients.','Alerts on the chosen cost threshold.','Notifications alone do not universally stop spending.','Billing > Budget threshold > Owner notification'],
      ['Use Cost Anomaly Detection with suitable monitors and subscriptions.','Detects unusual cost patterns before a fixed budget is necessarily exceeded.','Billing latency and human investigation still apply.','Cost pattern > Anomaly > Investigation'],
      ['Use Cost Explorer filters and grouping for supported historical dimensions.','Interactive explanation of historical account and service cost.','Data latency and available dimensions limit the analysis.','Historical cost > Filters and grouping > Explanation'],
      ['Export detailed billing data to S3 and query it in a custom analytical pipeline.','Custom line-item joins and repeatable organizational reports.','Data layout, query costs, and report logic require ownership.','Billing export > S3 > Custom SQL report']
    ],[
      ['A manager wants email when monthly spend is forecast above the agreed amount. Automatic shutdown is not requested.',0,'A forecast budget notification directly addresses the threshold requirement.'],
      ['The team needs alerts on unusual spend even while monthly totals remain under the fixed budget.',1,'Anomaly detection targets pattern deviation rather than only threshold crossing.'],
      ['Finance wants an interactive breakdown of which accounts and services drove last month’s increase.',2,'Historical filters and grouping match the investigation.'],
      ['Analysts need repeatable SQL joins between detailed billing line items and internal ownership records.',3,'A detailed export supports the custom analytical pipeline.'],
      ['Named responders need a forecast alert and understand that charges continue until they take action.',0,'Budget alerts supply visibility while response ownership remains explicit.']
    ]);
  F('C12','costs','Discount versus capacity assurance',
    'A team needs to distinguish a billing discount from assurance of matching EC2 capacity in a specific AZ. It has stable usage and an upcoming event with a placement requirement. The architect must match scope, configuration, and term without assuming a spend commitment reserves physical capacity.',
    'AWSEC2/latest/UserGuide/ec2-capacity-reservations.html',[
      ['Create a matching On-Demand Capacity Reservation in the required AZ.','Capacity assurance for matching instance attributes in that AZ.','Unused capacity is billed; the reservation alone supplies no usage discount.','Required AZ > Capacity Reservation > Matching instance'],
      ['Use a Compute Savings Plan for retained eligible spend without claiming capacity assurance.','Billing discount with supported compute flexibility.','A spend commitment does not reserve instance capacity.','Stable usage > Savings Plan > Discount'],
      ['Use a supported matching zonal Reserved Instance for the required term.','Can combine the matching zonal capacity benefit and applicable billing discount.','Scope and term constrain configuration flexibility.','Matching AZ attributes > Zonal reservation > Instance'],
      ['Diversify On-Demand instance types and AZs when exact placement need not be guaranteed.','More practical allocation options without a term commitment.','It does not guarantee one particular capacity pool.','Flexible configurations > Available pool > Application']
    ],[
      ['Next week’s event needs matching capacity in one AZ. No long-term discount commitment is approved.',0,'A Capacity Reservation addresses the AZ requirement without a term purchase.'],
      ['Only a discount for stable eligible spend is required. Placement remains flexible and no AZ guarantee is needed.',1,'A billing commitment meets the discount requirement without reserving unnecessary capacity.'],
      ['Matching zonal capacity and a supported term discount are both required, and the exact configuration will remain for the term.',2,'The matched zonal reservation can provide both benefits within its scope.'],
      ['The application accepts multiple AZs and instance types. Usage duration is uncertain and no pool needs a guarantee.',3,'Diversification fits flexibility without an unjustified financial or capacity obligation.'],
      ['A Savings Plan already covers the baseline, but matching capacity must now be assured in one AZ for an event.',0,'The missing requirement is capacity assurance, which the existing spend commitment does not supply.']
    ]);
  F('C13','compute','Optimize before committing',
    'A portfolio review identifies low utilization, predictable work schedules, uncertain architecture changes, and stable retained demand. Representative peaks and interruption constraints are documented. The architect should sequence actions so savings reflect required resources, rather than applying a discount to waste or creating obligations that survive the workload they were meant to cover.',
    'compute-optimizer/latest/ug/what-is-compute-optimizer.html',[
      ['Validate a smaller or more suitable instance with representative metrics and load tests.','Removes overprovisioning while preserving required peaks.','Seasonal demand and application behavior can escape historical averages.','Metrics > Candidate instance > Load validation'],
      ['Stop eligible environments during known periods with no required users or jobs.','Removes billed running hours that deliver no required service.','Persistent storage and other services can still incur cost.','No-use window > Stop > Restart before use'],
      ['Commit only the stable retained eligible baseline through an appropriate discount plan.','Discounts demand expected to remain after optimization.','Overcommitment remains payable after usage falls.','Optimized baseline > Matched commitment > Savings'],
      ['Keep flexible On-Demand usage until the retained baseline is sufficiently known.','Avoids premature commitments during a short uncertain transition.','Temporary unit rates are higher and should be reassessed after stabilization.','Uncertain architecture > Flexible usage > Reassess']
    ],[
      ['The continuously running fleet remains underused at representative peaks. A smaller tested configuration meets all objectives.',0,'Remove demonstrated excess capacity before committing to the larger footprint.'],
      ['Development is needed only during business hours and can restart before use. Active instance size is already correct.',1,'The remaining waste is unnecessary running time rather than instance size.'],
      ['Right-sizing and schedules are complete. Remaining eligible usage is stable for the proposed term.',2,'Match the commitment only after unnecessary capacity and hours have been removed.'],
      ['A six-week migration may replace most instances. No reliable retained baseline is known.',3,'Temporary flexibility is justified while architecture and future usage are unresolved.'],
      ['A proposed purchase discounts an oversized fleet. Load tests prove a smaller footprint meets peak availability and latency.',0,'Right-sizing first prevents locking in unnecessary usage behind an attractive discount.']
    ]);
})();
