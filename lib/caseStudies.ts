export interface CaseBlock {
  num: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface CaseStudy {
  slug: string;
  num: string;
  title: string;
  titleOut: string;
  category: string;
  lede: string;
  meta: { k: string; v: string }[];
  blocks: CaseBlock[];
  stack: string[];
  repo: string;
  /** Terminal-styled run receipt: what was provisioned, proven, and torn down */
  receipt?: { rows: { k: string; v: string }[]; total: { k: string; v: string } };
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "k8s-self-healing-platform",
    num: "44",
    title: "Self-Healing Kubernetes Platform",
    titleOut: "(EKS + AKS + GKE + kind)",
    category: "AWS · Azure · GCP · Kubernetes · Reliability",
    lede: "Most clusters claim to self-heal because probes, autoscalers and GitOps are installed. This platform proves it: every failure mode is injected on purpose, once against a baseline profile and once against a hardened profile, and user impact is measured by an independent prober outside the app. Only manifests and policy change between the two runs. What started as three matrices covering availability, security drift and an active runtime threat, proven on live EKS then live AKS, grew to seven more rows, queue autoscaling, vertical sizing, node encryption, signed-image admission, backup and restore, and an evidence-gated release check, with all twenty rows run on EKS and the eighteen that apply to AKS run there, destroyed every time. The in-cluster rows then ran on live GKE, with the misses reported as misses.",
    meta: [
      { k: "Role", v: "Platform / SRE" },
      { k: "Cloud", v: "AWS (EKS), Azure (AKS), Google Cloud (GKE), kind" },
      { k: "Rows", v: "22 on EKS, 20 on AKS, 8 on GKE (50 hardened, 45 healed)" },
      { k: "Evidence", v: "Baseline vs hardened" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "\"Kubernetes heals itself\" is usually a claim about installed components, not measured behavior. A readiness probe that never failed, a canary that never saw a bad release, and a rotation that never ran under load prove nothing. Worse, a heal is easy to fake: if the baseline never broke, the hardened run looks perfect for free.",
          "This is the third lab in an arc after the EKS Attack Range (gain access, detect) and the Network Segmentation Lab (contain). This one responds and recovers, and it reports every row that did not heal as exactly that.",
        ],
      },
      {
        num: "/02",
        heading: "The matrices (live EKS)",
        bullets: [
          "Availability: a deadlocked pod served again at 35s with 0.00% errors after detection; a bad release (30% 5xx) was aborted by Argo Rollouts at 67s on measured canary errors; a 4x k6 spike held p95 at 267 ms against a 300 ms bar with 0.00% errors as the HPA scaled 3 to 8; a memory leak was OOMKilled at 10s and serving and paged at 14s.",
          "Drift: an API key rotated with 0 failed of 1856 requests (External Secrets plus Reloader); an RDS password rotated twice with alternating users, 0 failed queries and the original password rejected; a certificate renewed with 0 TLS errors; a deleted network policy restored at 2s and a hand edit reverted at 4s by Argo CD; a security group opened to 0.0.0.0/0 flagged by AWS Config at 108s and revoked by a custom SSM document at 132s; every workload node replaced for a new AMI in 256s with 0 failed and never more than one disrupted.",
          "Runtime threat: a GuardDuty Runtime Monitoring finding at 144s drove a Step Functions responder that cordoned the node and isolated the pod and node by 155s and stored a snapshot, a Run Command capture and a manifest in SSE-KMS S3 by 172s, with 0.00% errors to users. A shell in a web pod is caught by Falco and quarantined by Talon and a Cilium identity.",
          "Not healed, and reported that way: R1 isolated the pod in 34.6s against a 30s bar (16.1s on a rerun), so it is a miss. A4 (the node hosting the most web pods dies) passed every hardened criterion twice, but neither same-run baseline showed impact, so it is inconclusive, not healed.",
        ],
      },
      {
        num: "/03",
        heading: "The same rows on live AKS",
        bullets: [
          "Healed: a deadlocked pod serving again at 31s and a bad release aborted at 80s, both with 0.00% errors; a stopped scale set instance with 0.00% errors from NotReady and every replica serving at 172s on a new node, while the same run's baseline hit 100% errors; a memory leak OOMKilled at 9s and paged at 21s; a key rotation with 0 failed of 450; a certificate renewal with 0 TLS errors; a deleted policy restored at 2s; a shell in a web pod isolated at 8s with evidence at 24s.",
          "An NSG rule opened to 0.0.0.0/0 was rewritten to Deny at 121s by an Azure Policy deployIfNotExists deployment, and the row only counts it when the policy's own deployment did the closing.",
          "The latency row missed on the first pass, 320 ms against the 300 ms bar, because AKS's managed metrics-server only signals every 60s; a rerun through the managed KEDA add-on resolved it at 281 ms, 0.00% errors, same-run baseline at 2142 ms. The runtime-threat row stayed a miss on every attempt: Microsoft's own threat-intelligence test ran three times and Defender for Containers never raised the alert, so the Logic App responder never had anything to act on, kept as a permanent, honest result rather than rerun again hoping for a different answer.",
        ],
      },
      {
        num: "/04",
        heading: "Seven more rows, proven at zero spend before any cloud",
        paragraphs: [
          "A second local phase added queue-driven autoscaling with KEDA, a recommender for vertical sizing with the Vertical Pod Autoscaler, Cilium's own WireGuard encryption between nodes, signed-image admission enforced by Kyverno against cosign signatures, backup and restore against deletion-resistant object storage, and an operational-readiness row that gates a release on evidence instead of a human checking boxes. All seven ran their baseline and hardened profiles on kind first, the same discipline as the original thirteen, so none of it depended on a live cloud account before the logic was already proven.",
        ],
      },
      {
        num: "/05",
        heading: "Built so it cannot lie",
        paragraphs: [
          "Every row states a steady-state hypothesis and an abort condition before the fault. The judge credits a hardened heal only if the same run's baseline showed user impact, rejects a baseline that was already failing before T0, and treats a row it cannot measure as an error, never a skip. Those rules are unit tested, and the runner exits non-zero unless every hardened row healed.",
          "Thresholds are set per target before the first run and written down. Every fix made after a run was observed is listed in a decision record with the run that prompted it, and no threshold was changed to turn a miss into a pass.",
        ],
      },
      {
        num: "/06",
        heading: "What broke, and what it taught",
        paragraphs: [
          "The best defect was a race. The responder relabeled the compromised pod out of its Service, the Rollout created a replacement at once, and the scheduler bound it to the same node 0.2s before the cordon landed. The security group swap then cut it off while it still reported Ready, because security groups are stateful and the kubelet's connection survived, and a third of requests failed for 100s. The audit log showed the timing; the fix was to cordon first, then relabel.",
          "Topology spread without minDomains spread nothing: with one workload node, DoNotSchedule saw one domain and a skew of zero, so all three replicas sat on the node a fault then killed. Others: the EKS Terraform module's v21 default installs no CNI, so nodes never went Ready; Managed Prometheus on a customer-managed key needs the caller's KMS permission and served a cached denial for minutes after the fix; GuardDuty's ListFindings lags the EventBridge event; and the organization's SCP refuses to let a member account delete AWS Config, so teardown keeps four Config items on purpose and the verify-gone check names them.",
          "On Azure the policy fired and its own template failed. Azure Policy started the remediation 100 seconds after the rule opened, and ARM rejected the deployment because an empty port list reached an array parameter as a string. A deployment that fails validation never appears in the resource group, so the row saw nothing; the Activity Log held the reason. AKS's managed metrics-server also turned out to be a fixed 60s signal, so the HPA scaled at 69s against 32s on EKS and p95 hit 821 ms; driving the same HPA through the managed KEDA add-on from Prometheus's 10s scrape brought it to 320 ms on the first pass and to a passing 281 ms on the rerun.",
        ],
      },
      {
        num: "/07",
        heading: "The bug both clouds shared",
        paragraphs: [
          "The twenty-row set, the original thirteen plus the seven new ones, ran live on EKS, and the eighteen that apply to AKS ran there, same baseline-then-hardened discipline, same independent prober, each row run alone where the platform requires it (a node-labeling step and the node-encryption row both only take effect on a focused run, never a batch). Most rows healed on both clouds on the first or second try. The node-encryption row is the clearest example of a bug a single cloud could not have surfaced on its own. On EKS, the baseline profile kept reaching a pod it should have been denied from, across four separate live runs, with no obvious cause. The AKS run hit the identical symptom and, because the two clouds share the same policy profile, the comparison pointed straight at it: a cluster-wide allow-all policy from an earlier row was still in effect and, because Cilium policies are additive rather than replacing each other, it silently overrode the one row's specific deny on both clouds at once. Scoping the allow-all away from that row's pods fixed it, and the fix explains the EKS result that four runs had not.",
          "Backup and restore surfaced its own cloud-specific gaps before it passed: an upload path needed to read the blob's version id from a different field than expected, and the Azure CLI has no equivalent of deleting a specific object version by id the way the AWS CLI does, so the restore-resistance check had to become a plain delete on that cloud. Both are kept as recorded misses beside the runs that fixed them, not edited out of the history.",
          "An integrated adversarial proof is designed and accepted next: one cluster running this platform's containment and recovery against a live attack simulation and the network segmentation lab's own controls together, to catch the class of bug a single-control test cannot, exactly the kind the allow-all policy turned out to be. It needs the attack simulation's own AKS port finished first and has not been built yet.",
        ],
      },
      {
        num: "/08",
        heading: "Portable core, thin cloud modules",
        paragraphs: [
          "The same rows run unchanged on kind, EKS and AKS; each cloud module adds only what needs that cloud. On AWS: a node kill through FIS with a CloudWatch stop condition, database rotation, the Config remediation, the AMI roll and the GuardDuty responder. On Azure: a scale set instance stop, Key Vault through workload identity, the Azure Policy rewrite, and Defender to a Logic App that checks ARM's own copy of the alert before an in-cluster worker cordons and relabels. Kind proved the logic at zero spend but could not prove every bar, the 300 ms p95 target needed a cloud with its own CPUs to mean anything, so that bar waited for EKS and was confirmed again on AKS.",
        ],
      },
      {
        num: "/09",
        heading: "Two more rows, on kind, EKS and AKS",
        paragraphs: [
          "Comparing the platform to a plain Kubernetes ecosystem checklist showed two ideas it had not proven, a north-south entrance and an operator the lab wrote itself. G1 is a Gateway API front door. The first choice, Cilium's own Gateway API, was ruled out by reading its documentation, because it requires kube-proxy replacement, which none of the three targets run, and turning it on would have changed the data plane under every proven row. G1 uses Envoy Gateway instead. The platform namespace owns one listener bound to one hostname and to labelled namespaces, and the app team owns its route. Against a baseline listener that admits any namespace and host, the stray hostname and the route from another namespace were served in the baseline and got a 404 in the hardened run, and the legitimate route stayed up throughout. A route to a deleted backend failed closed and an unrouted path got a 404 in both profiles, because Gateway API isolates a broken route by itself, so only the role split counts as the hardening.",
          "X1 is a Quarantine custom resource and a controller written for this lab. The controller isolates the named pod without restarting it, waits for evidence bound to that pod's UID, refuses a release asked for too early, and resumes from the resource's status after being killed. It was written with the standard library only, matching the other controllers in the lab, after reading showed a framework would add an unpinned dependency tree to the image. Two consecutive kind runs, then one run on each cloud, healed against a baseline where the manual flow released the pod with no evidence and no record. The pod was isolated in under 1.3s, a replacement controller resumed in under 2.5s with exactly one label patch, the controller refused to isolate its own pod, and its role could patch pods but not delete them or read Secrets. On EKS the pod was isolated in 4.6s, unreachable at 9.2s and resumed in 7.0s. On AKS the same figures were 2.6s, 13.7s and 5.6s.",
          "Both rows then ran once on each cloud and healed, G1 behind an internal load balancer with a parity network policy and a hardened-only HTTPS listener from the lab's own certificate authority, ready in about a second. The cloud runs found what kind could not. The first AKS G1 run missed because the load balancer clock read a Gateway condition that resets on every profile switch, 759s against a 300s bar when the real provisioning took 77s, so the clock was fixed, the miss was kept beside the passing rerun, and the bar was left unchanged. The AWS in-tree provider reports a load balancer as ensured while the NLB is still provisioning, so the EKS figure of 4.0s measures the API accepting it, not a served request, and a cold first request was never measured. That provider also creates no security group of its own and opens a NodePort rule to the world, which is noted as a later tightening. Teardown rebuilt a second NLB, because the child Argo CD apps self-heal while their controller was still running, so both teardown scripts now stop the controller first. That fix has not yet run against a cluster. The defects on kind were instructive too. Argo CD's inclusion list hid the Gateway kinds while reporting the app healthy, and the controller ignored SIGTERM as PID 1, so the first controller kill kept the old pod acting for 30 seconds. On Cilium, the pod stayed reachable for 11.9 to 33.2 seconds after the controller had isolated it. Reading the Cilium source found the cause, an identity change grace period of 5s plus a random jitter of up to 30s, confirmed by setting both to 1s. The same jitter explains the spread in the runtime quarantine row's isolation times, and the defaults stay so the delay is reported, not hidden.",
        ],
      },
      {
        num: "/10",
        heading: "The in-cluster rows on live GKE",
        paragraphs: [
          "Google Cloud got the same docs-first pass as Azure, one row per AWS misstep, each answered from Google's own documentation before any code. Two findings shaped the module. GKE's managed Cilium, Dataplane V2, documents cluster-wide policies with selectors, ports and CIDRs but not the deny rules and host entity the quarantine policy relies on, so GKE runs the same pinned Cilium on its legacy datapath and the quarantine file stays identical on all four targets. And the GKE cluster autoscaler does not support strict topology spread, the hardened placement for the node-loss row, so the workload pool is four fixed nodes and no autoscaler decision sits in the measured path. GKE runs the eight in-cluster rows; the Google-native responses (secret rotation, an open firewall rule reverted from an org asset feed, a Pub/Sub incident handler) were proven in the GCP landing zone on a different cluster and are not claimed here.",
          "One live session on GKE 1.36.5, private nodes behind an IAM-only control plane endpoint. Every baseline showed impact. Five hardened rows healed: a deadlocked pod serving again at 36s, a bad release aborted at 70s, a stopped node with 0.07% errors from NotReady and every replica serving at 98s, a certificate renewal with 0 TLS errors, and drift reverted in 2s and 4s. Three missed narrowly and are reported that way: latency at 319 ms against 300, a memory leak at 1.17% errors against 1% although the kill, restart and page all passed, and the shell quarantine at 32s against 30s, the same Cilium identity delay as EKS. The run also showed that GKE's managed instance group starts a stopped node VM again by itself, at 134s, after the replicas had already moved.",
          "The session found its own tooling bugs before the first row ran: a new project carries three separate CPU limits and counts pd-balanced disks as SSD, a gcloud prompt can wait forever inside a script, and aggregated compute list calls exit 0 when they fail, which made the teardown check print gone for a query that never answered. Each is fixed and recorded. Destroyed in the same sitting, 17 of 17 resources, verified gone.",
        ],
      },
      {
        num: "/11",
        heading: "A page that reaches a person, on kind",
        paragraphs: [
          "Every row judged an alert by asking the Prometheus API whether it fired. On kind, Grafana and Alertmanager were switched off to fit a laptop, so no dashboard lived in Git and nothing showed that an alert ever reached a human. M1 closes that gap on its own kind cluster at no cost. One of two web replicas goes unready while the Deployment still wants two, so it is a real availability loss and Argo CD has nothing in Git to revert. The alert compares available replicas to the Deployment's own desired count, so a deliberate scale-down never pages, and promtool proves that offline before any cluster exists.",
          "In the baseline the alert fired at 69.4s, reached Alertmanager, and paged nobody in 150s, because no route existed. In the hardened run an AlertmanagerConfig delivered the page to a receiver in 73.2s against a 120s bar, Grafana had loaded the availability dashboard from Git with all five panels returning data through its own query API, and the resolved notice came 21.2s after recovery. With Alertmanager scaled to zero, both profiles reported an error instead of a result, so a broken pipeline can never read as a pass. Two defects came up while building it. Argo CD only watches the kinds on its inclusion list, and AlertmanagerConfig was not on it, so the hardened route would have shown synced and never applied. And a synced app does not mean Alertmanager has the route, because the operator's config reaches the pod on the kubelet's volume sync, so the profile switch now waits for the receiver in Alertmanager's own loaded config. The receiver stands in for a pager, so the proof ends at a delivered webhook, and it ran on kind only.",
        ],
      },
    ],
    stack: [
      "Amazon EKS",
      "Azure Kubernetes Service",
      "Google Kubernetes Engine",
      "Karpenter",
      "KEDA",
      "Vertical Pod Autoscaler",
      "Cilium",
      "Hubble",
      "Falco",
      "Falco Talon",
      "Kyverno",
      "cosign",
      "Argo CD",
      "Argo Rollouts",
      "External Secrets",
      "Reloader",
      "cert-manager",
      "Chaos Mesh",
      "k6",
      "Prometheus",
      "Alertmanager",
      "Grafana",
      "Amazon Managed Prometheus",
      "Azure Monitor",
      "Sloth",
      "GuardDuty",
      "Microsoft Defender for Containers",
      "EventBridge",
      "Step Functions",
      "Azure Logic Apps",
      "Systems Manager",
      "AWS Config",
      "Azure Policy",
      "AWS FIS",
      "RDS",
      "Secrets Manager",
      "Azure Key Vault",
      "Terraform",
      "Python",
      "Envoy Gateway",
      "Gateway API",
      "kind",
    ],
    repo: "https://github.com/jordann6/k8s-self-healing-platform",
    receipt: {
      rows: [
        {
          k: "Local, phase 1",
          v: "Thirteen-row set on kind, zero cloud spend: two reference runs, every baseline showed impact, hardened A1, A2, A5, S1, S2, S3 and R1 healed in both; A3 latency missed on one shared node and was reported as a FAIL",
        },
        {
          k: "EKS, phase 2",
          v: "EKS 1.36, Cilium in ENI mode, Karpenter with NodeRepair, GuardDuty Runtime Monitoring, Managed Prometheus over SigV4; 11 of 13 hardened rows healed against same-run baseline impact, R1 a miss (34.6s vs 30s), A4 inconclusive; a rerun then healed A4 conclusively and R1 in 11s, and the miss stays in the evidence",
        },
        {
          k: "AKS run, first pass",
          v: "AKS 1.34 with Cilium on bring-your-own CNI: 9 of 11 hardened rows healed; a latency row missed at 320 ms against 300, resolved to 281 ms on a rerun through managed KEDA; the runtime-threat row stayed blocked because Defender never alerted",
        },
        {
          k: "AKS destroy, first pass",
          v: "Three-step teardown, 51 of 51 resources destroyed, and a verify-gone check that compares Defender's footprint with the before-picture: nothing left",
        },
        {
          k: "Local, phase 2",
          v: "Seven more rows added on kind at zero spend, queue autoscaling, vertical sizing, node encryption, signed-image admission, backup and restore, operational readiness, same baseline-then-hardened discipline as the original thirteen",
        },
        {
          k: "EKS, phase 3",
          v: "Full twenty-row set live on EKS 1.36; O1, Q3, P1 and D1 passed, the node-encryption row read inconclusive across four separate runs because its baseline never showed impact",
        },
        {
          k: "AKS, phase 3",
          v: "The eighteen rows that apply to AKS, live on 1.36.5; O1, Q3, P1, D1 and the node-encryption row all passed, with the node-encryption cause (a shared allow-all policy overriding one row's deny) found here and the likely explanation for the EKS result, which was not rerun",
        },
        {
          k: "Local, G1 and X1",
          v: "Gateway API front door and a Quarantine operator, healed on kind, EKS and AKS (G1 twice on kind, X1 twice on kind, once on each cloud); the 11.9 to 33.2s Cilium enforcement delay traced to its identity grace period plus jitter",
        },
        {
          k: "GKE, phase 5",
          v: "GKE 1.36.5 with Cilium on bring-your-own CNI over the legacy datapath, a fixed four-node workload pool, KEDA from the chart: 5 of 8 hardened rows healed against same-run baseline impact; A3 (319 ms vs 300), A5 (1.17% vs 1%) and R1 (32s vs 30s) reported as misses",
        },
        {
          k: "All three clouds",
          v: "50 hardened rows, 45 healed against same-run baseline impact; 3 missed (A3, A5 and R1 on GKE), 1 inconclusive (N1 on EKS, its baseline never showed impact), 1 blocked (R2 on AKS, Defender never alerted)",
        },
        {
          k: "Destroy",
          v: "Every cloud session torn down with a verify-gone check; the organization's SCP keeps four AWS Config items on purpose (about $1 a month), the rest reports clean on all three clouds",
        },
      ],
      total: { k: "Session cost", v: "About $6 on the first EKS session and $8 on the first AKS session; each later session a few dollars to roughly ten, and about $1 for the GKE session, destroyed every time" },
    },
  },
  {
    slug: "eks-network-segmentation",
    num: "43",
    title: "Network Segmentation Lab",
    titleOut: "(EKS + AKS + Cilium)",
    category: "AWS · Azure · Security · Kubernetes",
    lede: "Assume a pod is already compromised. How far can it talk, and how much does identity-based segmentation shrink that reach? A before/after connectivity matrix answers it on live Amazon EKS with Cilium, where the only thing that changes between the two runs is network policy, and every denial carries a matching Hubble flow as its receipt. The attacker still runs commands after hardening; what changes is what those commands can reach. Proven on EKS, then ported to Azure Kubernetes Service and proven there too, destroyed in the same sitting each time.",
    meta: [
      { k: "Role", v: "Security / Platform Eng" },
      { k: "Cloud", v: "AWS (EKS), Azure (AKS)" },
      { k: "CNI", v: "Cilium 1.20, bring your own on both clouds" },
      { k: "Evidence", v: "Hubble flows" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "\"We have network policies\" usually means a default deny somewhere and no proof of what it stops. Nobody measures the before, so a denied connection proves nothing if it was never possible. Denials are inferred from timeouts, which look the same whether policy dropped the packet, the destination was down, or DNS failed. And DNS egress gets missed: an FQDN allowlist controls where a pod connects, not what it puts in a DNS question, and a lookup for data.attacker.example delivers the data even when the answer is NXDOMAIN.",
          "This is a deliberate sibling to the EKS Attack Range, and the two do not overlap. Attack Range is about gaining privilege. This lab hands the attacker a working foothold on purpose and measures one control only: network separation and egress control.",
        ],
      },
      {
        num: "/02",
        heading: "The matrix (live EKS)",
        bullets: [
          "Frontend to the permitted backend route (GET /api/orders): Allowed before, Allowed after. Backend to database: Allowed before, Allowed after. Segmentation that breaks the app is not a win, so the legitimate flows are rows too.",
          "Frontend to the sensitive service: Allowed, then Denied. Hubble shows a DROPPED, POLICY_DENIED flow from the frontend's security identity to the sensitive service's identity.",
          "Frontend to a controlled HTTP exfil receiver: Received, then Denied. Exfil is judged at the receiver, so a marker that never arrives is the proof, not the client's exit code.",
          "A synthetic marker hidden in a DNS query to a controlled authoritative server: Received, then Denied. The Cilium DNS proxy answers REFUSED, so the marker never reaches CoreDNS to be forwarded, and a direct query to the receiver is dropped separately.",
          "A forbidden POST /api/admin/export on the same backend port the GET uses: Allowed, then Denied with an HTTP 403 from the L7 proxy and a matching Hubble L7 drop.",
          "Supplemental, both measured live: the pod reaching the node's instance metadata service went from Allowed to Denied by an explicit egressDeny, and reaching the public internet went from Allowed to Denied.",
        ],
      },
      {
        num: "/03",
        heading: "Built so it cannot lie",
        paragraphs: [
          "Only policy objects change between runs: same cluster, image, foothold, RBAC, metadata settings and security groups. The baseline is an explicit allow-all policy rather than no policy, so the engine is provably enforcing in both columns. The foothold has no RBAC and no token, and the runner proves with kubectl auth can-i that it cannot edit policy or relabel itself before trusting any result.",
          "A hardened row only counts as blocked if the same run's baseline reached the target, the destination passed a health check from inside itself, and the denial carries evidence from the layer that enforced it: a policy drop for L3/L4, a 403 plus an L7 drop for HTTP, REFUSED plus a DNS-proxy drop for DNS. A timeout with no evidence is an error, never a defense. Those rules are unit tested.",
          "The identity claim gets its own receipt. After the hardened run, every workload moves to the other node and gets a new IP, keeps the same Cilium security identity, and every row produces the same result.",
        ],
      },
      {
        num: "/04",
        heading: "What broke, and why it is the best part",
        paragraphs: [
          "The first live run on EKS reported FAIL. The DNS marker never reached the receiver in the baseline, so the runner refused to call the hardened DNS row a defense and marked it skipped. Hubble showed the query leaving one node and never arriving on the other. Under Cilium ENI IPAM, pod addresses sit on ENIs that carry the node security group, and the EKS module only opens selected node-to-node ports, so the VPC dropped UDP 5353 before Cilium ever saw it. A naive harness would have printed Denied in both columns. The fix was a self-referencing node security group rule, identical in both runs, so pod-to-pod filtering is left to the policy under test.",
          "Two more were caught locally first. A strict DNS allowlist broke the legitimate app, because the resolver tried search-domain expansions first, the proxy correctly refused them, and the resolver gave up at the first refusal; the fix was ndots, not a wider allowlist. And the first reschedule receipt proved nothing, because the new pod got the exact IP its predecessor had just released, so the reschedule now forces a move to the other node.",
        ],
      },
      {
        num: "/05",
        heading: "Ported to AKS, same matrix plus one more row",
        paragraphs: [
          "Azure offers a managed Cilium through its own CNI add-on, and this lab does not use it. The managed path picks its own Cilium version and locks most of the configuration, which would silence the exact knobs this lab's evidence depends on, the DNS proxy's refusal code and the Hubble buffer size among them. Bringing Cilium 1.20.4 to AKS the same way it runs on EKS keeps the policy engine identical across both clouds, so a result proven on one means the same thing on the other.",
          "AKS gave the metadata probe a second half. A pod can reach Azure's own instance metadata endpoint by default, the same finding as on EKS, but it can also reach a second platform endpoint, the Azure wire server, that has no equivalent on AWS. The hardened policy denies both, and both denials carry their own Hubble drop as evidence, kept as two separate rows rather than folded into one so neither result could hide the other.",
          "The one miss along the way was not in the policy. A run came back FAIL on a precondition check that confirms the attacker's foothold cannot edit its own RBAC, because Azure's role-based access control answers a permission check with a longer denial string than Kubernetes' own RBAC does, and the runner was only looking for the short form. The policy itself had already denied everything correctly; the runner's own precondition check was reading a real denial as a failure. Fixed, and the rerun on the same cluster passed clean.",
        ],
      },
      {
        num: "/06",
        heading: "Honest about Cilium vs the VPC CNI",
        paragraphs: [
          "The VPC CNI has enforced Kubernetes NetworkPolicy since August 2023 and logs its policy decisions, so this lab does not claim it cannot. The default deny is written as plain NetworkPolicy to make that visible. The only Cilium claims are the ones with a row or receipt behind them: L7 HTTP rules, DNS-aware egress, identity that survives rescheduling, and the Hubble flow workflow. Cilium runs as the only CNI with AWS ENI IPAM, not chained on the VPC CNI, because Cilium documents L7 limitations under chaining.",
        ],
      },
    ],
    stack: ["Amazon EKS", "Azure Kubernetes Service", "Cilium", "Hubble", "eBPF", "CiliumNetworkPolicy", "Kubernetes NetworkPolicy", "Envoy", "Terraform", "Python", "kind", "OPA / Rego", "Trivy", "Checkov", "MITRE ATT&CK"],
    repo: "https://github.com/jordann6/eks-network-segmentation",
    receipt: {
      rows: [
        { k: "Local", v: "Full matrix proven on kind with Cilium first, zero cloud spend, including the error and skipped handling" },
        { k: "EKS deploy", v: "EKS 1.36 with Cilium 1.20.4 in ENI mode, VPC CNI switched off, readiness gate on every step" },
        { k: "EKS run 1", v: "FAIL: the node security group dropped cross-node UDP in the VPC; runner marked the DNS row skipped, not Denied" },
        { k: "EKS run 2", v: "PASS: six rows plus metadata and internet egress, every workload rescheduled to the other node with the same identity, 0 lost Hubble events" },
        { k: "AKS deploy", v: "AKS 1.36 with the same Cilium 1.20.4, bring your own CNI, plus the new Azure wire server row" },
        { k: "AKS run 1", v: "FAIL: the runner's own RBAC check did not recognize Azure's longer denial string as a denial; the policy under test had already passed" },
        { k: "AKS run 2", v: "PASS: all six rows plus both metadata rows, 0 lost Hubble events, identity unchanged after reschedule" },
        { k: "Destroy", v: "Both clusters destroyed and independently verified gone, no cluster, load balancer, registry, NAT gateway, or ENIs left on either cloud" },
      ],
      total: { k: "Session cost", v: "Each cloud session under an hour and under a dollar (small nodes, no load balancer left running)" },
    },
  },
  {
    slug: "eks-attack-range",
    num: "42",
    title: "EKS Attack Range",
    titleOut: "(red + blue)",
    category: "AWS · Security · Kubernetes",
    lede: "A deliberately-vulnerable Amazon EKS cluster and the scripted attack that chains five ordinary misconfigurations into a full compromise, from one unauthenticated HTTP request to cluster-admin and a planted canary credential, then the blue-team work that reverses every step and a verify step that proves each control holds. Built by inverting a hardened paved-road cluster, so each fix is a concrete one-line diff. Rerun live on EKS 1.36, where the rerun caught a bug in the lab's own stage 3 and recorded two detection misses. A second session then closed the detection gap with a deception layer of three planted credentials, each caught and the pod quarantined in seconds, and reported honestly that the decoy is a tripwire, not a shield. Deployed, attacked, hardened, and destroyed in one session.",
    meta: [
      { k: "Role", v: "Security / Platform Eng" },
      { k: "Cloud", v: "AWS (EKS)" },
      { k: "Framework", v: "MITRE ATT&CK for Containers" },
      { k: "Detection", v: "EKS audit, CloudTrail decoys, GuardDuty, Falco" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Kubernetes security advice is usually a list of settings with no attacker attached, so the individually-small defaults feel safe to wave away: IMDS reachable from a pod, a ServiceAccount token auto-mounted, a slightly-broad node role, an API key in a Secret. Each one is easy to rationalize on its own.",
          "The lab chains them. It shows that those five minor choices compose into a path from one unauthenticated HTTP request to cluster-admin and a stolen production credential, and that removing any single one of them breaks the chain. The argument is the composition, not any one flaw.",
        ],
      },
      {
        num: "/02",
        heading: "The attack (red)",
        bullets: [
          "Stage 1, foothold: command injection in the app's diagnostic endpoint gives remote code execution inside the pod, as root.",
          "Stage 2, cloud credentials: a server-side request forgery in the app reaches the EC2 node's instance metadata service. The account enforces IMDSv2, so the attack completes the IMDSv2 token handshake through the SSRF and reads the node's IAM role credentials. It works only because the node metadata hop limit is 2.",
          "Stage 3, lateral movement: the stolen node role, far broader than a web app should hold, reads a decoy production database secret out of Secrets Manager. The runner performs that real read with the stolen credentials.",
          "Stage 4, privilege escalation: the pod's auto-mounted ServiceAccount token is bound to cluster-admin, so it drives the Kubernetes API directly and lists secrets in every namespace.",
          "Stage 5, the trophy: it reads a synthetic canary credential out of the Secret, unencrypted in etcd, and an in-cluster receiver confirms it. One unauthenticated request ended in a stolen credential. The whole chain is one scripted runner mapped to MITRE ATT&CK for Containers.",
        ],
      },
      {
        num: "/03",
        heading: "The defense (blue)",
        paragraphs: [
          "Control-plane audit logging stays on in the vulnerable build on purpose, because the blue-team half depends on the attack being visible. A CloudWatch Logs Insights query over the EKS audit log shows the escalation when the stolen token is really used: the app's ServiceAccount doing list then get on secrets, which a web app's identity has no business doing. The rerun recorded two honest misses. The demo checks stages 4 and 5 with kubectl auth can-i, which EKS's default audit policy does not log, so those queries matched nothing, and GuardDuty's credential-exfiltration finding did not fire inside the session. GuardDuty EKS Protection and a set of Falco rules cover the runtime side.",
          "A kustomize overlay then reverses the five weaknesses: it deletes the cluster-admin binding, stops auto-mounting the token, enforces the restricted PodSecurity standard, runs the pod non-root, and removes the key from the pod entirely. A separate hardened image validates input and fetches one fixed upstream. Re-run against the hardened cluster, the same kill chain can no longer escalate, and a verify step prints that all five controls hold. Stage 3 reads error rather than blocked on the hardened run, because it needs credentials stage 2 no longer yields. The fix for the stolen key is the keyless path, Bedrock through IRSA with short-lived STS credentials, so stage 5 has nothing left to exfiltrate.",
        ],
      },
      {
        num: "/04",
        heading: "Built by inverting the paved road",
        paragraphs: [
          "Every weakness is the negative of a control in a hardened cluster I also run, so each fix is a one-line diff rather than an abstract tip. That framing surfaced the sharpest finding of the build. The account enforces IMDSv2 at the account level, and the first node group apply was rejected outright because it tried to launch nodes with IMDSv1. Rather than weaken the account default, the lab keeps IMDSv2 required and makes the real weakness the metadata hop limit. The lesson is better for it: IMDSv2 does not protect you if a pod is one hop away and gets code execution. The control that actually matters is the hop limit.",
          "The rerun found a bug in the lab itself. Stage 3 was wired to classify with no credentials unconditionally, so it could only ever report an error and looked like a correct hardened result. It now steals the node credentials through the SSRF and performs the real secret read. A second honest catch: once the hardened pod had no token to steal, kubectl silently fell back to the operator's own admin context and returned an empty result that looked like success. The real proof of the fix is kubectl auth can-i returning no for the ServiceAccount, plus showing the token file is gone, not the attack script going quiet.",
        ],
      },
      {
        num: "/05",
        heading: "Proven live, then destroyed",
        paragraphs: [
          "The lab runs in an isolated account with the control-plane endpoint scoped to a single address, and the trophy is a synthetic canary token accepted only by an in-cluster receiver, so there is nothing real to revoke. The whole cycle, deploy, attack, harden, verify, destroy, ran in one session on EKS 1.36.5. An AKS port is designed, with the metadata control becoming an egress policy and Defender recorded beside Falco, but has not run. Teardown left nothing: 64 resources destroyed, state empty, no cluster, nodes, NAT gateway, load balancer, or secrets remaining.",
          "The repository wires into the same shared guardrails as the rest of the fleet: Terraform static analysis, OPA policy, a Checkov baseline and a documented Trivy ignore that accept exactly the intentional findings and nothing else, and a destroy guard that counts the control plane as an hourly resource.",
        ],
      },
      {
        num: "/06",
        heading: "Deception layer, from misses to catches",
        paragraphs: [
          "A second session turned the two detection misses into measured catches. First it fixed the cause of one miss by rewriting the escalation stages to make real Kubernetes API calls with the stolen ServiceAccount token, so the caller is the ServiceAccount and the documented audit queries finally match, rather than the kubectl auth can-i simulation that EKS never logs. Then it planted three credentials that nothing legitimate ever uses, so any use is an intruder.",
          "A decoy AWS access key sits in the pod at /root/.aws/credentials, caught from CloudTrail through an EventBridge rule in the all-management-events state, because a plain rule never sees a read-only call like sts:GetCallerIdentity, the first thing anyone does with a found key. A decoy Secret and an unbound ServiceAccount token are caught from the EKS audit log through a CloudWatch Logs subscription filter. One alert function attributes each use to the summarizer pod, by a key-to-Secret map for the AWS key, and by the audit source IP for the Kubernetes decoys, which is the pod's own address because in-VPC traffic to the API server is not source-NATed, verified as the first live check. An in-cluster responder then quarantines the attributed pod with a deny-all NetworkPolicy enforced by the VPC CNI, so the whole response stays inside the cluster with no Lambda reaching the API. Live, each decoy was detected in about two seconds and the pod contained in about four.",
          "The honest finding is that the decoy is a tripwire, not a shield, and the run proves it both ways. In the realistic order the node role, the token, and the trophy are already stolen by the time the first alarm fires, recorded in a held-before-alert column. Even in the order the original advice assumes, where the attacker tests the planted key first, the quarantine label lands in about three seconds but the VPC CNI dataplane takes a few more seconds to actually deny traffic, so a fast pivot still reaches the metadata service before isolation bites. Revoking the already-stolen node session is the node-level response, left to the incident-forensics project rather than claimed here.",
        ],
      },
    ],
    stack: ["Amazon EKS", "Kubernetes", "Terraform", "IRSA", "Kustomize", "VPC CNI NetworkPolicy", "EventBridge", "CloudTrail", "AWS Lambda", "Falco", "GuardDuty", "CloudWatch Logs Insights", "OPA / Rego", "Trivy", "Checkov", "Python / FastAPI", "MITRE ATT&CK", "GitHub Actions OIDC"],
    repo: "https://github.com/jordann6/eks-attack-range",
    receipt: {
      rows: [
        { k: "Deploy", v: "Vulnerable EKS cluster and two EC2 nodes in an isolated account, control-plane endpoint scoped to one /32" },
        { k: "Attack", v: "All five stages landed live: RCE as root, node credentials via the IMDSv2 SSRF handshake, a real Secrets Manager read with them, cluster-admin secret listing, and the canary credential exfiltrated" },
        { k: "Detect", v: "Real-call stages now land in the audit log; the three decoys each detected, D1 from CloudTrail, D3 and D4 from the audit log, about two seconds to alert" },
        { k: "Contain", v: "Each decoy attributed to the summarizer pod and quarantined with a deny-all NetworkPolicy in about four seconds; honest note that CNI enforcement lags the label by seconds" },
        { k: "Harden", v: "Overlay removed the cluster-admin binding, token automount, root, and the key; re-run kill chain could not escalate, all five controls verified, decoys unreachable" },
        { k: "Destroy", v: "Every resource destroyed, the minted decoy key deleted first, verify-gone and an out-of-band sweep clean, nothing to revoke" },
      ],
      total: { k: "Session cost", v: "About $2 (a few hours on an EKS control plane plus two small nodes)" },
    },
  },
  {
    slug: "golden-path-finops-copilot",
    num: "36",
    title: "Golden-Path FinOps",
    titleOut: "Copilot (AWS + Bedrock)",
    category: "AWS · AI · Platform",
    lede: "A self-service provisioning copilot where a plain-language request becomes a right-sized, budget-checked, policy-gated pull request, and idle spend becomes a reviewed cleanup PR. The language model translates intent onto vetted modules; every consequential decision stays in code, and the output is a diff a human reviews, never a direct apply.",
    meta: [
      { k: "Role", v: "Platform Eng / FinOps" },
      { k: "Cloud", v: "AWS" },
      { k: "Model", v: "Claude on Bedrock" },
      { k: "Gate", v: "OPA / Rego" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Self-service infrastructure has two failure modes. A Backstage-style form makes the developer already know which module and which instance family they need before they can fill it out. An LLM that freeform-generates and applies Terraform is a gimmick no platform team would ship, because the moment a model invents HCL and runs it, nothing is reviewable and nothing is bounded.",
          "The goal was the version that is actually defensible: let a model turn fuzzy human intent into a selection against vetted modules, keep every real decision deterministic and in code, and make the output a pull request a human reviews rather than a live change.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "The model is a translation and advisory layer only. Claude on Bedrock calls a fixed set of deterministic tools (list_golden_paths, right_size, estimate_cost, check_budget, submit_for_review); it never authors Terraform or invents an instance type or a price.",
          "A right-sizing engine picks the cheapest option that still fits the stated workload: Graviton over x86, burstable for bursty non-latency-critical workloads, Fargate Spot for non-prod stateless services, nightly auto-stop for non-prod, gp3 and KMS encryption always.",
          "A fourth golden path provisions a hardened EC2 host: a CIS-hardened AMI baked by an in-repo EC2 Image Builder pipeline, IMDSv2 required, no public IP, SSM Session Manager access instead of SSH, an encrypted gp3 root, and all egress routed through the shared Palo Alto VM-Series firewall for inspection. The firewall is referenced, not provisioned, so the host stays in budget.",
          "A cost tool prices the plan from Infracost when the binary is present and a static price table otherwise, so an estimate is produced with no network call and no credentials. Pricing is region-aware through a per-region multiplier, so the same host reads about 10% higher in eu-central-1 than in us-east-1. A budget gate checks that estimate against the team's monthly envelope and returns ok, warn, or over.",
          "An OPA/Rego policy denies missing tags, unencrypted storage, un-approved GPUs, over-budget requests, un-hardened production databases, and any compute host that would launch with a public IP, without IMDSv2, without firewall-inspected egress, or from a non-hardened AMI. Over-budget and GPU requests are flagged, not silently approved, and clear only with an explicit approval label.",
          "The output is a pull request carrying the rendered tfvars, the cost delta, the right-sizing rationale, and the policy result. It is never a direct apply; a human merges, then Terraform runs.",
        ],
      },
      {
        num: "/03",
        heading: "Why it holds up",
        paragraphs: [
          "The obvious challenge is why an LLM instead of a form. The answer is that the form is still there underneath, as the module catalog and the tool schemas; the model just removes the requirement that the developer already knows the answer. The determinism lives in the modules and the policy, and the model's output is always reviewable as a diff before anything is created. That is the line between a demo toy and something you would run in production.",
          "The policy is written to avoid the usual trap where a Rego suite passes because no rule ever fires. Every deny rule has a fixture that breaks exactly one thing, plus a base-passes case that proves the rules do not fire spuriously, so the gate is verified to actually gate.",
        ],
      },
      {
        num: "/04",
        heading: "Bedrock, without a key",
        paragraphs: [
          "The model call goes through the Messages-API Bedrock client and authenticates with IAM and SigV4, so there is no Anthropic API key to store, rotate, or leak. For a tool whose entire thesis is FinOps and guardrails, the integration uses a role, not a secret, which is the same posture it enforces on everything it provisions.",
          "Model access was enabled entirely from the CLI through the Bedrock model-agreement API (use-case form and EULA acceptance), not the console, so the whole enablement path is scriptable and auditable.",
        ],
      },
      {
        num: "/05",
        heading: "Testing",
        paragraphs: [
          "The deterministic pipeline runs and is verifiable with no AWS credentials at all. Unit tests cover the right-sizing engine and the budget gate, the Rego suite proves every deny rule fires, and an offline scenario sweep exercises the burstable, production-hardened, spot, storage, and over-budget paths end to end, each producing a rendered pull request.",
          "The headline request, a Postgres for staging at about 50GB with bursty daytime traffic and no latency sensitivity, resolves to a t4g.micro burstable Graviton instance on gp3 with a nightly auto-stop schedule at about $7.53 a month, and an over-budget production request is blocked by the policy gate until an approval label is attached.",
          "Run live against Bedrock, the same request is driven by the model itself: it calls list_golden_paths, right_size, estimate_cost, check_budget, and submit_for_review in that order, lands on the same t4g.micro plan, and opens the pull request. The tools stay deterministic, so the live path and the offline sweep produce the same artifact.",
          "To close the loop, one rendered request was applied against real AWS through a throwaway harness that supplies only the networking the module needs. The db.t4g.micro Postgres reached available as the copilot specified it, encrypted, single-AZ, not publicly accessible, with its master password in Secrets Manager, and terraform destroy tore all six resources down clean. The vetted module was unchanged; the harness proves the rendered output is real infrastructure, not just a plausible diff.",
          "The hardened-compute path was proven the same way. A rendered EC2 request was applied against real AWS, and the running host was verified through the EC2 API to match the posture the copilot promised: a t4g.micro Graviton instance with IMDSv2 required, no public IP, an encrypted gp3 root, every golden-path tag, and a private-subnet default route pointing at the shared firewall's interface. The Image Builder pipeline stood up for real alongside it, and terraform destroy removed all twenty-three resources clean, with a post-destroy sweep confirming nothing lingered.",
        ],
      },
      {
        num: "/06",
        heading: "Closing the loop: waste reclamation",
        paragraphs: [
          "Provisioning is the inform-and-prevent half. The other half is acting on spend that already exists. The Cost Intelligence dashboard detects idle spend (unattached EBS, gp2 volumes, stray Elastic IPs); this copilot acts on it through the same determinism boundary, via two new tools, list_waste_findings and remediate_waste, or a make reclaim run offline. Findings come from a local fixture or, pointed at the dashboard's /waste endpoint, straight from the live cloud.",
          "The output is a cleanup pull request with a reviewable remediation script, never an apply, held behind two deterministic gates. Unattributed waste (no CostCenter tag) is listed but held, so a human decides, the same tagging discipline the guardrails enforce at provision time, applied at the point of action. Destructive actions (delete a volume, release an address) need an approval label; the safe, reversible action (gp2 to gp3) ships immediately.",
          "Run live through Bedrock, the model surfaced what was reclaimable now versus held and why, opened the cleanup PR, and correctly refused to set the approval label itself. That connects two repos into one FinOps lifecycle: the dashboard says what is being wasted, and the copilot opens the reviewed PR that reclaims it.",
        ],
      },
    ],
    stack: ["Claude on Bedrock", "OPA / Rego", "EC2 Image Builder", "Infracost", "Terraform", "Python", "FastAPI", "GitHub PRs"],
    repo: "https://github.com/jordann6/aws-golden-path-copilot",
    receipt: {
      rows: [
        { k: "Right-size", v: "Bursty non-latency staging Postgres resolved to a t4g.micro burstable Graviton on gp3 with nightly auto-stop, ~$7.53/mo" },
        { k: "Policy", v: "13 Rego tests: every deny rule fires against a fixture, a base-passes case rules out a vacuous gate" },
        { k: "Budget", v: "Over-budget production request BLOCKED; clears only with an explicit approval label" },
        { k: "Bedrock", v: "Live run on Claude Sonnet over Bedrock: the model drove the loop list_golden_paths → right_size → estimate_cost → check_budget → submit_for_review, authenticated over IAM/SigV4 with no API key" },
        { k: "Deploy (RDS)", v: "One rendered request applied for real: db.t4g.micro Postgres 18.3, 50GB gp3, encrypted, private, Secrets Manager password; terraform destroy tore down all 6 resources clean" },
        { k: "Deploy (compute)", v: "Hardened EC2 request applied for real: t4g.micro verified via the EC2 API with IMDSv2 required, no public IP, encrypted gp3 root, and a private-subnet egress route to the shared firewall; Image Builder pipeline live alongside; all 23 resources destroyed clean" },
        { k: "Reclaim", v: "Waste findings turned into a cleanup PR: untagged waste and destructive deletes held for approval, safe gp2→gp3 ships; validated offline and driven live by the model over Bedrock" },
      ],
      total: { k: "Output", v: "A reviewed pull request, never a direct apply" },
    },
  },
  {
    slug: "multi-region-failover",
    num: "03",
    title: "Multi-Region",
    titleOut: "Failover Manager (AWS)",
    category: "AWS · Platform · SRE",
    lede: "Automated regional disaster recovery that treats failover as two problems on two clocks: DNS shifts traffic in about a minute while orchestration promotes the database behind it, demonstrated live against real AWS and torn down the same night.",
    meta: [
      { k: "Role", v: "Cloud / SRE" },
      { k: "Cloud", v: "AWS" },
      { k: "Regions", v: "us-east-1 + us-west-2" },
      { k: "Resources", v: "70 (Terraform)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Stateless failover is a DNS feature. Stateful failover is not: a cross-region read replica keeps the data close, but something still has to decide the primary is gone and promote the standby to writable. Those two mechanisms run on different clocks, and gating traffic on the slower one extends the outage for no reason.",
          "The goal was a system where traffic shifts in seconds, the database promotes itself in minutes, and the window in between is honest and observable rather than hidden.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "An identical serverless order API (API Gateway v2 and Lambda in private-subnet-only VPCs, no IGW or NAT) runs in us-east-1 and us-west-2 over an RDS PostgreSQL primary with an encrypted cross-region read replica.",
          "A Route 53 health check probes the primary /health endpoint every 10 seconds, and failover routing answers with the standby endpoint the moment it fails, with no automation in the traffic path.",
          "A CloudWatch alarm on the health check metric emits a state change that EventBridge forwards cross-region to the standby bus, where a failover Lambda verifies the replica is promotable, calls PromoteReadReplica idempotently, and publishes what it did to SNS.",
          "Until promotion completes, the standby serves reads and returns an honest 409 on writes, which makes the promotion itself observable as a behavior change rather than a log line.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "Every response component lives in the standby region on purpose: the machinery that answers a regional failure must not depend on the failing region. The health check metric only exists in us-east-1, which is exactly why the alarm's consequences are shipped out of that region immediately.",
          "Credentials live in Secrets Manager with cross-region replication reached through interface endpoints, TLS to PostgreSQL is verified against the RDS CA bundle, and the failover role can promote exactly one ARN. CI gates on Bandit, Checkov, and Trivy, with an OIDC-authenticated plan job and zero static keys.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "Demonstrated live: the primary was broken deliberately, DNS answered with the standby region in about 60 seconds, and the alarm-to-promotion automation fired about 100 seconds after the failure began. The promoted standby then accepted the same write it had correctly refused minutes earlier.",
          "All 70 resources were destroyed the same night, with every leftover check across both regions coming back empty. Total session cost was about a quarter.",
        ],
      },
    ],
    stack: ["Route 53", "RDS PostgreSQL", "Lambda", "EventBridge", "API Gateway v2", "Secrets Manager", "SNS", "Terraform"],
    repo: "https://github.com/jordann6/multi-region-failover-manager",
    receipt: {
      rows: [
        { k: "Provision", v: "70 resources across two regions, RDS primary plus encrypted cross-region replica, all Terraform" },
        { k: "Demo", v: "Primary broken live: DNS flipped in ~60s, alarm-to-promotion automation fired in ~100s" },
        { k: "Proof", v: "Standby returned 409 on writes as a replica, then 201 once promoted" },
        { k: "Destroy", v: "Torn down the same night, all leftover checks empty, zero residual billing" },
      ],
      total: { k: "Session cost", v: "About $0.25" },
    },
  },
  {
    slug: "aws-developer-platform",
    num: "13",
    title: "AWS Developer",
    titleOut: "Platform",
    category: "AWS · Platform",
    lede: "An internal developer platform on EKS that gives application teams a paved road: a one-line claim provisions hardened, cost-attributed, policy-compliant AWS infrastructure with no static credentials anywhere, enforcing the same controls as the governed data pipeline through a Kubernetes API instead of a CI gate.",
    meta: [
      { k: "Role", v: "Platform Eng" },
      { k: "Cloud", v: "AWS" },
      { k: "Control plane", v: "EKS" },
      { k: "IaC", v: "Terraform" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Application teams should not have to hand-write S3 buckets, wire IAM, and remember every hardening checkbox to ship a service. Doing so spreads inconsistent, often insecure infrastructure across an org and makes every new service a bespoke review.",
          "The goal was a paved road: a self-service interface where a developer declares what they need, and the platform returns a real, hardened, policy-compliant resource without ever touching cloud credentials.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "ArgoCD app-of-apps GitOps reconciles every platform component from Git, so the cluster's desired state is version-controlled and auditable.",
          "Crossplane with an IRSA-authenticated AWS provider exposes a self-service Bucket API: a developer's one-line claim provisions a real S3 bucket, no static credentials in the path.",
          "Buckets are hardened by default to the same control set as the governed data pipeline: a customer-managed KMS key with rotation, a TLS-only bucket policy, all four public-access-block settings, and mandatory owning-team and cost-center tags.",
          "Kyverno enforces attribution and baseline hardening at admission (owning-team and cost-center labels, non-root, resource limits, no :latest) and audits image signatures with cosign, so non-compliant workloads are caught at the API server.",
          "FinOps is enforced, not just observed: a CI gate fails a Terraform plan missing a CostCenter tag or exceeding a per-PR cost threshold, and OpenCost attributes running cluster spend by the same key.",
          "External Secrets Operator syncs secrets from AWS Secrets Manager over IRSA, so a developer references a secret by name and nothing plaintext lives in Git.",
          "A Backstage golden-path template scaffolds a service born compliant (cost-center label, resource limits, a burn-rate SLO, and a runbook) and GitOps-deployable the moment it exists.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "EKS, the VPC, the OIDC provider, and two scoped IRSA roles (one for Crossplane, one for External Secrets) are provisioned in Terraform with an S3 remote state backend. Both operators assume their IRSA role to act on AWS, which keeps credential material out of pods entirely.",
          "The platform layer (ArgoCD, Crossplane with the S3 and KMS providers, Kyverno, External Secrets, OpenCost, and the Prometheus SLO stack) is itself reconciled by GitOps, so the boundary between cluster bootstrap (Terraform) and platform configuration (Git) is explicit.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "A developer's one-line claim yields a production-grade S3 bucket encrypted with a customer-managed KMS key, TLS-only, public-access-blocked, and tagged for cost attribution and ownership, with zero credential handling.",
          "Verified end to end against real AWS: the claimed bucket came up SSE-KMS and TLS-only with public access blocked, Kyverno denied a non-compliant pod and admitted the compliant one, External Secrets synced a Secrets Manager secret into the cluster, and OpenCost reported spend, all before a clean teardown, demonstrating the full provision-and-destroy lifecycle rather than a screenshot.",
        ],
      },
    ],
    stack: ["EKS", "ArgoCD", "Crossplane", "Kyverno", "IRSA", "External Secrets", "KMS", "OpenCost", "FinOps", "Backstage", "Terraform", "GitOps"],
    repo: "https://github.com/jordann6/aws-developer-platform",
    receipt: {
      rows: [
        { k: "Provision", v: "EKS, VPC, OIDC provider, two scoped IRSA roles, a demo Secrets Manager secret, Terraform with S3 remote state" },
        { k: "Demo", v: "One-line Crossplane claim returned an SSE-KMS, TLS-only, public-blocked S3 bucket; External Secrets synced a Secrets Manager secret over IRSA" },
        { k: "Policy", v: "Kyverno admission denied an unlabeled pod (team + cost-center) and admitted the compliant one; CI FinOps gate blocks untagged or over-budget plans" },
        { k: "Destroy", v: "Crossplane claims deleted first (bucket + KMS key), then Terraform destroy; confirmed no orphaned resources" },
      ],
      total: { k: "Lifecycle", v: "Deploy · Demo · Destroy" },
    },
  },
  {
    slug: "azure-developer-platform",
    num: "14",
    title: "Azure Developer",
    titleOut: "Platform",
    category: "Azure · Platform",
    lede: "The Azure counterpart to the AWS platform, built on a deliberately different toolchain to prove the paved-road pattern is not cloud or tool specific.",
    meta: [
      { k: "Role", v: "Platform Eng" },
      { k: "Cloud", v: "Azure" },
      { k: "Control plane", v: "AKS" },
      { k: "IaC", v: "Terraform" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "A paved-road platform is only convincing if it generalizes. Building one on AWS proves it works once; rebuilding the same developer experience on Azure with a different GitOps and identity stack proves the pattern, not the tooling.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "Flux reconciles the platform from Git via GitRepository, Kustomization, and HelmRelease, the Azure-native counterpart to the AWS app-of-apps model.",
          "Crossplane with an Azure provider, authenticated through Azure Workload Identity, exposes a self-service StorageAccount API.",
          "A claim provisions a real storage account hardened by default: TLS1_2 minimum, HTTPS-only traffic, public blob access disabled, and infrastructure encryption, with no client secrets.",
          "Kyverno enforces owning-team labels as admission policy, identical governance intent to the AWS build.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "AKS with the OIDC issuer and workload identity enabled, plus a federated user-assigned managed identity, is provisioned in Terraform with an Azure Storage state backend.",
          "Workload Identity replaces IRSA as the credential-free bridge between the cluster and the cloud control plane, the key substitution that makes the pattern portable.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "Same developer experience as the AWS platform (one claim, one hardened resource, no secrets) delivered on an entirely different toolchain.",
          "Verified end to end against real Azure, then torn down clean.",
        ],
      },
    ],
    stack: ["AKS", "Flux", "Crossplane", "Workload Identity", "Kyverno", "Terraform", "GitOps"],
    repo: "https://github.com/jordann6/azure-developer-platform",
    receipt: {
      rows: [
        { k: "Provision", v: "AKS with OIDC issuer, workload identity, federated managed identity, Terraform with Azure Storage state" },
        { k: "Demo", v: "StorageAccount claim provisioned hardened storage, TLS 1.2 minimum, no client secrets anywhere" },
        { k: "Policy", v: "Kyverno enforced owning-team labels as admission policy" },
        { k: "Destroy", v: "Torn down clean after end-to-end verification against real Azure" },
      ],
      total: { k: "Lifecycle", v: "Deploy · Demo · Destroy" },
    },
  },
  {
    slug: "aws-incident-responder",
    num: "16",
    title: "Incident",
    titleOut: "Responder (AWS)",
    category: "AWS · Platform · AI",
    lede: "Automated incident response where the runbook is a visual, version-controlled n8n workflow rather than glue code, with an LLM summarizing the incident in plain English.",
    meta: [
      { k: "Role", v: "Cloud / SRE" },
      { k: "Cloud", v: "AWS" },
      { k: "Runtime", v: "ECS Fargate" },
      { k: "Cost", v: "~$1/day" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Incident remediation logic buried in Lambda code is hard to read, hard to change, and invisible to anyone who is not the author. The aim was a runbook that is both automated and legible: a workflow a responder can read, reason about, and version-control.",
          "It is the deliberate counterpart to an earlier Lambda-glued remediation project: same incident class, a visual runbook instead of code.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "A CloudWatch alarm on a target EC2 instance (CPU at or above 80% for two 5-minute periods) publishes to an SNS topic, delivered over HTTPS to n8n.",
          "The workflow confirms its own SNS subscription programmatically, then asks Claude Haiku for a plain-English incident summary and a recommended next step.",
          "It posts an incident card to Slack, reboots the instance via the EC2 API signed with SigV4, then waits and re-checks the alarm with DescribeAlarms to either resolve or escalate.",
          "Remediation runs under a least-privilege IAM user scoped to RebootInstances on the single target ARN plus read-only enrichment.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "n8n runs on ECS Fargate behind an ALB with an ACM certificate on a Route 53 subdomain. Secrets are pulled from SSM SecureString parameters at task start, so nothing sensitive lives in Terraform state.",
          "The whole stack is provisioned in Terraform and built to deploy, demo, and destroy for about a dollar a day.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "A self-healing incident loop that detects, explains, notifies, remediates, and verifies, with the entire decision path visible as a workflow diagram rather than opaque code.",
          "Paired with an Azure counterpart built on Container Apps and Entra service principals to demonstrate the same pattern across clouds.",
        ],
      },
    ],
    stack: ["ECS Fargate", "n8n", "CloudWatch", "SNS", "Claude Haiku", "ALB", "ACM", "Terraform"],
    repo: "https://github.com/jordann6/aws-incident-responder",
    receipt: {
      rows: [
        { k: "Provision", v: "n8n on ECS Fargate behind an ALB with ACM and Route 53, CloudWatch alarm, SNS, all Terraform" },
        { k: "Demo", v: "CPU alarm fired, Claude summarized the incident, Slack card posted, EC2 rebooted via SigV4, alarm re-checked to resolution" },
        { k: "IAM", v: "Remediation scoped to RebootInstances on a single instance ARN" },
        { k: "Destroy", v: "Torn down clean" },
      ],
      total: { k: "Run cost", v: "About a dollar a day" },
    },
  },
  {
    slug: "aws-incident-forensics",
    num: "21",
    title: "Incident Forensics",
    titleOut: "& Decoy Tripwire",
    category: "AWS · Security · Reliability",
    lede: "A Step Functions runbook that contains a compromised EC2 instance, captures encrypted evidence, and revokes stolen sessions with no human in the hot path, started by a GuardDuty finding or by the first use of a decoy key planted on the box.",
    meta: [
      { k: "Role", v: "Cloud Security / SRE" },
      { k: "Cloud", v: "AWS" },
      { k: "Runtime", v: "Step Functions · Lambda" },
      { k: "Cost", v: "Under $0.25 a run" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "When an instance is compromised, the first minutes decide how much damage is done and whether there is evidence left to investigate. Done by hand, containment waits on whoever is on call, the steps run in a different order every time, and nothing records what was changed.",
          "GuardDuty also only fires on behavior it recognizes. An intruder who quietly reads a credentials file off the box may never trip it.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "A High GuardDuty finding against an EC2 instance starts a Step Functions runbook that works in the order a responder would by hand, encoded as state so it runs the same way every time.",
          "Isolate first. Every network interface moves to a quarantine security group with no ingress and no egress, because stopping active damage outranks a few seconds of forensic completeness.",
          "Snapshot every EBS volume, then copy each one re-encrypted under a dedicated forensics KMS key, so evidence moves into a custody domain only the pipeline controls.",
          "Attach a deny-all policy conditioned on aws:TokenIssueTime to the instance role, which kills credentials an attacker already pulled from the metadata service. Isolating the host alone does not do that.",
          "Write a JSON evidence manifest to an SSE-KMS bucket and delete the unencrypted source snapshots, so only encrypted evidence survives.",
        ],
      },
      {
        num: "/03",
        heading: "Decoy credential tripwire",
        paragraphs: [
          "A second trigger catches what GuardDuty cannot. Each server gets its own decoy access key in .aws/credentials, owned by an IAM user with zero policies and a believable name, because AccessDenied errors and GetCallerIdentity echo the user ARN back to the caller.",
          "An EventBridge rule set to receive read-only CloudTrail management events matches any call signed with that key, so even an attacker's first sts:GetCallerIdentity counts. A plain enabled rule never sees read-only calls. A tripwire Lambda looks up which instance the key was planted on and starts the same runbook, once per instance per day however many calls the attacker makes.",
          "It is a tripwire, not a lock. It works because the decoy is the only static key on the box and real access comes from the instance role, whose sessions the runbook revokes the moment the decoy fires.",
        ],
      },
      {
        num: "/04",
        heading: "What broke",
        bullets: [
          "Step Functions refused to create the state machine with \"not authorized to access the Log Destination.\" The runbook turns on logging and X-Ray tracing, and only the landing zone version of the role granted them, so standalone mode had been broken since the first commit.",
          "The landing zone had deleted every default subnet, so the victim had nowhere to launch. The first fix then found its own subnet on the next plan and tried to destroy it, until the lookup was filtered to true default subnets.",
          "In the earlier landing zone drill, the encrypt step ran while its source snapshot was still pending. A bounded retry fixed it, and because containment runs first, the host was already isolated when capture failed.",
        ],
      },
      {
        num: "/05",
        heading: "Outcome",
        paragraphs: [
          "Eight single-purpose Lambdas each carry their own least-privilege role, and the one destructive capability, credential revocation, is fenced to a single IAM path both in policy and at runtime. The same runbook also runs as a standing control in the AWS landing zone's security account, acting across accounts on GuardDuty findings.",
        ],
      },
    ],
    stack: ["GuardDuty", "CloudTrail", "EventBridge", "Step Functions", "Lambda", "KMS", "S3", "IAM", "SSM", "Terraform"],
    repo: "https://github.com/jordann6/aws-incident-forensics",
    receipt: {
      rows: [
        { k: "Provision", v: "69 resources in Terraform, runbook, eight Lambdas, two EventBridge rules, decoy user and key, forensics KMS key, victim t3.micro" },
        { k: "Attack", v: "Decoy key used from outside the box, GetCallerIdentity succeeded, ListBuckets denied" },
        { k: "Detect", v: "Runbook started 4 seconds after the first decoy call, the second call deduplicated into the same run" },
        { k: "Contain", v: "Isolated, snapshotted, re-encrypted, sessions revoked, manifest written at 155 seconds, 8 of 8 checks passed" },
        { k: "Destroy", v: "All 69 resources destroyed, evidence snapshot deleted by hand" },
      ],
      total: { k: "Run cost", v: "Under a quarter (estimated)" },
    },
  },
  {
    slug: "cost-intelligence-dashboard",
    num: "01",
    title: "Cost Intelligence",
    titleOut: "Dashboard",
    category: "AWS · FinOps",
    lede: "A serverless FinOps platform that answers who owns the spend, where it is wasted, what it costs per unit, and what it will be next month, not just what each service cost. Cost allocation by tag, unit economics, a waste scan, reservation coverage, budgets, anomaly detection, and FOCUS normalization for multi-cloud chargeback, with least-privilege isolation at every layer.",
    meta: [
      { k: "Role", v: "Cloud / FinOps" },
      { k: "Cloud", v: "AWS" },
      { k: "Resources", v: "43 (Terraform)" },
      { k: "Pattern", v: "Serverless" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Cost tools answer what you spent by service. A FinOps practice needs the harder questions: who owns this spend, where is it being wasted, and what will it be next month. Tag-based allocation is the mechanism for the first, but it fails quietly, a tag applied with the wrong casing, a tag never activated in Cost Explorer, or resources that escape tagging entirely.",
          "The goal was a platform that ingests cost data and layers on the controls that make it actionable: allocation by owner, waste detection, reservation coverage, budgets, and anomalies surfaced before the billing period closes.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "A Lambda ingester pulls 90 days of Cost Explorer data into a DynamoDB single-table store daily, grouped by service and, in a second query, by the Project cost allocation tag so spend maps to an owner. Untagged spend is surfaced explicitly rather than hidden.",
          "The same ingester pulls RI and Savings Plans coverage and scans EC2 for waste: unattached EBS volumes, unassociated Elastic IPs, and gp2 volumes that should be gp3, each with an estimated monthly dollar cost.",
          "A z-score analyzer flags per-service spend beyond 2.5σ of a 30-day rolling baseline and forecasts 14 days out by linear regression. An AWS Budget (80% actual / 100% forecast) and an optional AWS-managed anomaly monitor run alongside it, so detection never rides on a single detector.",
          "Unit economics: the LLM ingester aggregates request counts, input/output tokens, and cache hits per provider and writes cost per inference, cost per 1k tokens, and cache hit rate. This is the FinOps Run metric, cost per thing that scales with the business rather than cost per calendar day.",
          "FOCUS normalization: a /focus endpoint maps daily records to the FOCUS open cost-and-usage schema (ProviderName, ServiceCategory, BilledCost, EffectiveCost, and so on). The Azure sibling emits the same columns, so the two clouds join on one schema for cross-provider chargeback.",
          "EventBridge Scheduler triggers ingestion at 01:00 UTC and analysis at 02:00 UTC; SNS carries both anomaly and budget alerts.",
        ],
      },
      {
        num: "/03",
        heading: "The tagging bug worth telling",
        paragraphs: [
          "The original design applied tags in lowercase but the compliance scanner checked for TitleCase with an exact match, so every resource reported as non-compliant even though everything was tagged. The fix made TitleCase the single canonical casing, moved it into provider default_tags so nothing is created untagged, and aligned the required list to match. A governance check is only as good as its agreement with what actually gets applied.",
          "Deploying surfaced two real AWS limits: a cost allocation tag can only be activated once Cost Explorer has seen it in billing data, and an account allows only one dimensional anomaly monitor. Both are gated behind default-off variables rather than left to break a fresh apply.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "Deployed 44 resources, invoked the pipeline live, and verified the endpoints: coverage returned real RI and Savings Plans data, cost-by-tag correctly surfaced untagged spend, the waste scan ran clean, unit economics computed exactly ($0.40 per inference and $0.20 per 1k tokens against seeded traffic), and /focus returned FOCUS-conformant rows (EC2 to Compute, S3 to Storage, LLM to AI and Machine Learning). Then torn down to keep spend near zero.",
          "Results are served through an API Gateway HTTP API to a React frontend on S3 behind CloudFront with Origin Access Control. Four separate IAM execution roles enforce least privilege at each layer; Terraform runs on an S3 backend with native state locking, deployed via GitHub Actions OIDC.",
        ],
      },
    ],
    stack: ["Lambda", "Cost Explorer", "DynamoDB", "FOCUS", "AWS Budgets", "API Gateway", "CloudFront", "React", "EventBridge Scheduler", "Terraform"],
    repo: "https://github.com/jordann6/aws-cost-intelligence-dashboard",
    receipt: {
      rows: [
        { k: "Provision", v: "44 resources in Terraform with S3 remote backend and native state locking" },
        { k: "Demo", v: "Live cost-by-tag, RI/SP coverage, waste scan, 14-day forecast, unit economics, and FOCUS rows" },
        { k: "Unit economics", v: "$0.40/inference and $0.20/1k tokens computed exactly against seeded traffic" },
        { k: "IAM", v: "Four execution roles, least privilege at each layer" },
        { k: "Teardown", v: "Destroyed clean, spend near zero" },
      ],
      total: { k: "Stack", v: "Serverless end to end" },
    },
  },
  {
    slug: "cloud-security-lab",
    num: "07",
    title: "Cloud Security",
    titleOut: "Lab",
    category: "AWS · Platform · Security",
    lede: "An end-to-end attack, detect, and respond lab across AWS and Kubernetes, executing a full MITRE ATT&CK kill chain and the detection and response controls that catch it.",
    meta: [
      { k: "Role", v: "Cloud Security" },
      { k: "Cloud", v: "AWS + K8s" },
      { k: "Resources", v: "62 (Terraform)" },
      { k: "Framework", v: "MITRE ATT&CK" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Detection rules are only trustworthy if you have seen them fire against a real attack. This lab builds both sides: an offensive kill chain and the defensive controls that should catch it, so detection efficacy is demonstrated rather than assumed.",
        ],
      },
      {
        num: "/02",
        heading: "Attack",
        bullets: [
          "The full MITRE ATT&CK kill chain is scripted under attack/ so it runs identically every time and always under the leaked credential rather than an admin identity: initial access, permission enumeration, then privilege escalation from 1,039 to 15,319 permissions via policy attachment.",
          "Then S3 exfiltration of staged PII and lateral movement via STS role assumption, with Pacu and ScoutSuite available for deeper manual exploration.",
        ],
      },
      {
        num: "/03",
        heading: "Detect & Respond",
        bullets: [
          "CloudTrail and VPC Flow Logs feed an OpenSearch SIEM with a kill-chain correlation dashboard.",
          "GuardDuty findings on IAM threats trigger an EventBridge rule that fires a Lambda to automatically disable compromised access keys.",
          "On Kubernetes, Falco runs as a DaemonSet catching runtime attacks: shell spawning, sensitive file reads, unauthorized binary execution, and container escape via host mount.",
          "OPA Gatekeeper blocks privileged containers, host namespace access, and root execution across all non-system namespaces.",
        ],
      },
      {
        num: "/04",
        heading: "Detection as Code",
        bullets: [
          "The Gatekeeper admission policies are unit-tested with gator against known-good and known-bad pods, so a broken policy fails CI before it ever reaches a cluster.",
          "CI gates selectively against a codebase that is vulnerable on purpose: the defensive modules are held to a Checkov baseline that blocks new misconfigurations, the intentionally-vulnerable surface is scanned informationally, and secret scanning blocks everywhere.",
          "The exercised techniques are captured as an importable MITRE ATT&CK Navigator layer.",
        ],
      },
      {
        num: "/05",
        heading: "Outcome",
        paragraphs: [
          "A closed loop from exploitation to automated containment, with every control demonstrated against a live, reproducible attack rather than described in the abstract.",
          "62 Terraform resources across 7 modules, deployable and destroyable on demand.",
        ],
      },
    ],
    stack: ["GuardDuty", "OpenSearch", "Falco", "OPA Gatekeeper", "gator", "EventBridge", "Lambda", "Pacu", "Checkov", "Terraform"],
    repo: "https://github.com/jordann6/cloud-security-lab",
    receipt: {
      rows: [
        { k: "Provision", v: "62 Terraform resources across 7 modules, AWS plus Kubernetes" },
        { k: "Attack", v: "Pacu kill chain escalated 1,039 to 15,319 permissions and exfiltrated staged PII" },
        { k: "Detect", v: "Falco caught 100% of simulated runtime attacks, OpenSearch correlated the kill chain" },
        { k: "Respond", v: "GuardDuty finding fired EventBridge, Lambda disabled the compromised key" },
      ],
      total: { k: "Coverage", v: "Attack · Detect · Respond" },
    },
  },
  {
    slug: "multi-agent-coding-orchestrator",
    num: "02",
    title: "Multi-Agent AI",
    titleOut: "Coding Orchestrator",
    category: "AWS · AI",
    lede: "A fully asynchronous multi-agent system that routes natural-language coding tasks to specialist agents, designed around API Gateway's timeout instead of against it.",
    meta: [
      { k: "Role", v: "AI Infra" },
      { k: "Cloud", v: "AWS" },
      { k: "Pattern", v: "Async agents" },
      { k: "Model", v: "Anthropic" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Agentic loops that make sequential model tool-use calls routinely run longer than API Gateway's hard 29-second integration timeout, which breaks any synchronous request/response design.",
          "The system had to return fast, run the loop reliably in the background, and keep blast radius contained between agents.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "The orchestrator returns 202 with a job ID in under two seconds, then the coder Lambda processes the agentic loop independently, writing results to DynamoDB with a 24-hour TTL.",
          "ARN-scoped least-privilege IAM isolates blast radius: the orchestrator can invoke only the coder Lambda, status can only read DynamoDB, and the coder cannot invoke any Lambda at all.",
          "The write_code, explain_code, and debug_code tools are deterministic Python functions returning structured scaffolds and AST metadata, grounding the loop in real code analysis instead of recursive LLM self-talk.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "Three separately sized Lambda packages, Secrets Manager for the Anthropic key, and CloudWatch log groups with 14-day retention, all provisioned in Terraform.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "A resilient async pattern that turns a platform constraint (the 29-second timeout) into the architecture, with grounded tools and tightly scoped permissions per agent.",
        ],
      },
    ],
    stack: ["Lambda", "API Gateway", "DynamoDB", "Anthropic SDK", "Terraform", "Python", "IAM", "Secrets Manager"],
    repo: "https://github.com/jordann6/multi-agent-coding-orchestrator",
    receipt: {
      rows: [
        { k: "Submit", v: "202 and a job ID returned in under two seconds" },
        { k: "Run", v: "Coder Lambda executes the agentic tool-use loop asynchronously" },
        { k: "Store", v: "Results land in DynamoDB with a 24-hour TTL" },
        { k: "IAM", v: "Orchestrator can invoke only the coder, the coder can invoke nothing" },
      ],
      total: { k: "Pattern", v: "Async agentic pipeline" },
    },
  },
  {
    slug: "azure-aks-runtime-security",
    num: "20",
    title: "Azure AKS",
    titleOut: "Runtime Security",
    category: "Azure · Platform · Security",
    lede: "Defense in depth for a running AKS cluster: admission control, runtime detection, and cloud-native container security layered so an attack that evades one is caught by the next, proven end to end against real Azure and torn down the same session.",
    meta: [
      { k: "Role", v: "Cloud Security" },
      { k: "Cloud", v: "Azure + AKS" },
      { k: "Layers", v: "Admission · Runtime · Cloud" },
      { k: "Framework", v: "MITRE ATT&CK" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Kubernetes security is usually pitched as a single control: an admission policy, or a runtime agent, or a cloud scanner. Each one has a gap. Admission control stops a bad pod from being created but sees nothing once a workload is running. A runtime agent watches behavior but cannot prevent the deploy. A cloud scanner knows the control plane and the image supply chain but not the syscalls on the node.",
          "The goal was to run all three on one cluster and show, against live attacks, that the layers overlap: what one misses, the next catches.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "Admission (Kyverno): four Enforce-mode ClusterPolicies reject unsafe pods before they run, blocking privileged containers, host namespaces, hostPath volumes, and containers that do not set runAsNonRoot.",
          "Runtime (Falco): a modern-eBPF DaemonSet with five custom rules, each tagged with a MITRE ATT&CK technique, covering shell spawning, sensitive file reads, container escape via mount, dropped-binary execution, and Azure IMDS credential theft.",
          "Cloud (Defender for Containers): a subscription-level plan wired to the same Log Analytics workspace as AKS diagnostics, adding agentless image CVE scanning and control-plane threat alerts.",
          "Kyverno was chosen over OPA Gatekeeper, used in the AWS cloud-security-lab, specifically to demonstrate range across both dominant Kubernetes policy engines.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "One Terraform stack provisions the resource group, a Log Analytics workspace, and an AKS cluster with the OIDC issuer and workload identity enabled, the Azure Monitor and Defender add-ons attached, and a system-assigned managed identity so no credentials are stored anywhere.",
          "Every Kyverno policy is unit-tested offline with the Kyverno CLI against known-good and known-bad pods, and that test gates CI before any policy is enforced on a cluster. The exercised techniques are also captured as an importable MITRE ATT&CK Navigator layer.",
        ],
      },
      {
        num: "/04",
        heading: "Proving It Live",
        bullets: [
          "A scripted attack driver first applies the vulnerable pod to a policed namespace, where Kyverno denies it with all four policies firing. That is the admission proof.",
          "The same pod then runs in a deliberately exempt break-glass namespace, and the driver executes each attack technique in turn while Falco is tailed.",
          "Against the live cluster Falco caught all five techniques, including the CRITICAL container escape via host mount and the Azure IMDS credential-access rule, confirming the runtime layer catches what the exemption let through.",
          "The deploy surfaced and fixed four real defects (Kubernetes versions aged into LTS-only, a missing namespace exemption, an admission check defeated by shell pipefail, and attack commands that did not match their detection rules), so the repository is reproducible rather than merely plausible.",
        ],
      },
      {
        num: "/05",
        heading: "Outcome",
        paragraphs: [
          "A working defense-in-depth model where prevention and detection are demonstrated against the same attack rather than described in the abstract, on a cluster that was stood up, proven, and destroyed clean with zero residual billing.",
          "The Azure counterpart to the AWS cloud-security-lab, built on a different policy engine and detection stack to show the pattern is not tool specific.",
        ],
      },
    ],
    stack: ["AKS", "Kyverno", "Falco", "Defender for Containers", "Log Analytics", "Workload Identity", "Terraform", "MITRE ATT&CK"],
    repo: "https://github.com/jordann6/azure-aks-runtime-security",
    receipt: {
      rows: [
        { k: "Provision", v: "AKS cluster, Log Analytics, and Defender for Containers via 5 Terraform resources" },
        { k: "Prevent", v: "Kyverno blocked the privileged/hostPath/hostPID pod with all 4 policies firing" },
        { k: "Detect", v: "Falco caught all 5 runtime techniques, including CRITICAL container escape" },
        { k: "Destroy", v: "Torn down clean, Defender plan reverted to Free, zero residual billing" },
      ],
      total: { k: "Model", v: "Prevent · Detect · Verify" },
    },
  },
  {
    slug: "gpu-index-api",
    num: "26",
    title: "GPU Index",
    titleOut: "API (FastAPI)",
    category: "AWS · Backend · Performance",
    lede: "An async FastAPI service where the query plan is the product: two million price observations, a hot path cut 85 percent by making an index match the sort it feeds, and every claim backed by an EXPLAIN plan rather than an assertion.",
    meta: [
      { k: "Role", v: "Backend / Platform" },
      { k: "Cloud", v: "AWS" },
      { k: "Dataset", v: "2M rows, 385 MB" },
      { k: "Coverage", v: "41 tests, 95%" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "GPU capacity is priced differently by every provider, in every region, and changes hourly. Answering the only question that matters, which is where a given accelerator is cheapest right now and how that compares to its recent trend, means reading the latest observation per provider and region out of a table where most rows are history.",
          "That is a query-planning problem, not an endpoint problem. At a few thousand rows every plan looks fine and proves nothing, so the dataset was built to two million observations across twenty-six accelerators, ten providers, and twenty regions specifically so the indexing decisions would have consequences worth measuring.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "FastAPI with Pydantic v2 and SQLAlchemy 2.0 async over asyncpg, with the session, cache client, and authenticated principal all provided as dependencies so tests can swap them through dependency_overrides.",
          "The hot path uses DISTINCT ON rather than a ROW_NUMBER window function: the window version sorts the full filtered set before discarding rows, while DISTINCT ON consumes index order and stops at the first row per group.",
          "Redis serves both a read-through cache and a per-key token bucket, and both fail open. A Redis outage degrades to a direct database read rather than taking the API down, because availability is worth more than hit ratio or perfect throttling.",
          "Ingestion fans out across provider feeds under a bounded semaphore with return_exceptions, so one feed returning garbage cannot sink the run and a wide provider list cannot exhaust the connection pool.",
        ],
      },
      {
        num: "/03",
        heading: "The Tuning",
        paragraphs: [
          "The baseline hot query ran 166.6ms and read 43,215 heap blocks. The first attempt at an index barely moved it, 4 percent, and the plan explained why: the index led with region while the DISTINCT ON ordered by provider_id, so Postgres sorted 54,000 rows to disk anyway, and neither branch of the plan carried its selected columns so both fell back to heap fetches.",
          "Fixing both took the query to 23.8ms, an 85.5 percent cut, with heap blocks down to 1,198 and Heap Fetches at zero on both branches. Matching the index column order to the sort it feeds removed the sort entirely; carrying the selected columns in INCLUDE made the scans index-only.",
          "The most useful finding was a negative one. A partial index on availability measured worse than a covering index, because the API passes availability as a bind parameter and the planner cannot prove a partial predicate holds for a value it does not yet know. The index-ranking endpoint does use a partial index, since there the filter is a literal. Same technique, opposite verdict, decided by measurement.",
        ],
      },
      {
        num: "/04",
        heading: "Measuring Honestly",
        bullets: [
          "Planner cost settings are applied to both the before and after runs, so the reported delta isolates the indexes rather than mixing in the cost-model change. Left at the default random_page_cost of 4.0, Postgres assumes spinning-disk seeks and rejects the index-only scan even once the index exists.",
          "Keyset pagination replaces OFFSET, measured at depth fifty thousand: 3.4ms versus 0.7ms. OFFSET walks and discards every preceding row no matter what indexes exist, so its cost grows with depth by construction.",
          "The first load test reported a healthy-looking p95 computed over 13,461 rate-limited errors. The harness now fails its own run above a one percent error rate, because a flattering percentile measured on rejected requests is worse than no number at all.",
          "Corrected, the service sustains 1,114 requests per second at a p50 of 6.8ms and a p95 of 8.3ms with zero errors and a 99.7 percent cache hit ratio. At concurrency 20 against two workers the p95 rises to 126ms, which is queue time, not query time, and is reported alongside rather than omitted.",
        ],
      },
      {
        num: "/05",
        heading: "What Deploying Caught",
        bullets: [
          "RDS no longer offers PostgreSQL 16.4, so the first apply failed outright and the version was pinned forward.",
          "The seed script crashed in the container with ModuleNotFoundError. Python puts the script's directory on sys.path, not the working directory, and the API never hit it because uvicorn adds cwd. Only a real deployment surfaces that class of bug.",
          "The tuning indexes lived in the tuning script rather than the schema, so the cloud hot path sat at 170ms until they were applied out of band. They now live in an Alembic migration with the DDL defined once and imported by both the migration and the tuning script, so a measured index can never be missing from a deployment.",
          "Coverage read 77 percent until the report was corrected: SQLAlchemy runs async code inside greenlets that coverage does not trace by default, so every line after an await on the session appeared unhit.",
        ],
      },
      {
        num: "/06",
        heading: "Outcome",
        paragraphs: [
          "A service whose performance claims are reproducible rather than asserted: one command regenerates the tuning document with full EXPLAIN plans, and the numbers in the README are the numbers that command produces.",
          "Deployed to ECS Fargate behind an ALB with RDS and ElastiCache, verified live with ten smoke tests including that an unauthenticated request is refused, then destroyed clean. Deliberately no NAT Gateway, which would have been the largest line item and the resource most likely to survive a partial teardown.",
        ],
      },
    ],
    stack: ["FastAPI", "Pydantic v2", "SQLAlchemy async", "asyncpg", "PostgreSQL", "Redis", "ECS Fargate", "Alembic", "Terraform"],
    repo: "https://github.com/jordann6/gpu-index-api",
    receipt: {
      rows: [
        { k: "Provision", v: "31 Terraform resources: ECS Fargate, RDS, ElastiCache, ALB, ECR, $10 budget" },
        { k: "Tune", v: "Hot query 166.6ms to 23.8ms (85.5%), heap blocks 43,215 to 1,198" },
        { k: "Prove", v: "1,114 req/s at p95 8.3ms, zero errors, 10/10 live smoke tests passed" },
        { k: "Destroy", v: "All 31 destroyed, no orphans, no final snapshot, zero residual billing" },
      ],
      total: { k: "Cost", v: "~$0.20 for the demo window" },
    },
  },
  {
    slug: "secrets-lifecycle",
    num: "27",
    title: "Secrets Lifecycle",
    titleOut: "& Rotation Readiness",
    category: "AWS · Security · Platform",
    lede: "Governance tooling that answers the question AWS Config cannot: not whether a secret is stale, but why nobody rotated it. Dependency analysis over CloudTrail turns rotation from an outage gamble into an ordered runbook, with auditor-ready evidence produced on the way out, then a separately-permissioned executor closes the loop and performs the rotation an operator approves.",
    meta: [
      { k: "Role", v: "Cloud Security / Platform" },
      { k: "Cloud", v: "AWS" },
      { k: "Languages", v: "Go + Python" },
      { k: "Resources", v: "40 (Terraform)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Staleness detection is a solved problem: AWS Config will happily tell you a secret is 400 days old. What it cannot tell you is which workloads read that secret, which is the only question that matters when someone proposes rotating it. Without a consumer map, every rotation is an outage gamble, so the rational move for every individual team is to not rotate, and the fleet ages indefinitely.",
          "The goal was a platform that identifies the consumers of every secret from observed access rather than assumptions, scores how safely each secret could be rotated today, and hands the operator an ordered runbook instead of a finding.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "A Go scanner Lambda sweeps Secrets Manager, SSM SecureString parameters, and IAM access keys through a bounded goroutine worker pool, multi-account capable via assumed roles, writing normalized records to DynamoDB.",
          "A Python analyzer queries 90 days of CloudTrail through Athena (partition projection, no MSCK repair) for GetSecretValue and GetParameter events, building a consumer map per secret: which principals read it, how often, and how recently.",
          "The consumer map drives a rotation readiness score combining age, consumer count, consumer identifiability, and rotation configuration, and Claude on Bedrock synthesizes an ordered runbook with rollback path and confidence level for the highest-risk secrets, prompted for strict JSON and validated on parse, with a deterministic rule-based fallback when the model is unavailable.",
          "Every finding maps to HIPAA 164.308(a)(5)(ii)(D), SOC 2 CC6.1, NIST 800-53 IA-5, and CIS 1.14 from a versioned config file, lands in a versioned S3 bucket with Object Lock in governance mode, and imports to Security Hub as ASFF findings.",
          "A separate executor Lambda closes the loop. It implements the standard AWS four-step rotation contract (createSecret, setSecret, testSecret, finishSecret) with AWSPENDING/AWSCURRENT/AWSPREVIOUS staging, and the service-specific set and test steps are a pluggable Strategy so rotating an RDS password later is a new Strategy, not a rewrite of the contract.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "The defining constraint is that a tool inspecting every secret in the account must be provably unable to read any of them. The scanner and analyzer roles carry an explicit IAM deny on GetSecretValue and GetParameter, so metadata access cannot escalate even if a broader policy is ever attached. The first version denied kms:Decrypt outright, which broke Lambda's own environment variable decryption at cold start; the fix scopes the deny with kms:ViaService to Secrets Manager and SSM, keeping the guarantee without breaking the runtime. A redaction layer scrubs anything resembling key material before data reaches logs, DynamoDB, or Bedrock, as defense in depth on top of never fetching values.",
          "The pipeline is chained with Lambda on-success destinations rather than Step Functions: EventBridge fires the scanner asynchronously, and scanner, analyzer, and reporter pass the scan ID through their response payloads. Each function gets its own least-privilege role, and the evidence bucket accepts writes only from the analyzer.",
          "The rotation executor is deliberately the one exception to the read-only posture, and it is fenced on both sides. Its IAM role is the only one without the secret-material deny, and its GetSecretValue, PutSecretValue, UpdateSecretVersionStage, and RotateSecret grants are scoped by an IAM condition to secrets tagged secops:rotation-approved, so an untagged secret cannot be touched even by a direct invoke. On top of that, application guardrails re-check that tag, an explicit approve flag, and the analyzer runbook, refusing low-confidence and rule-based fallback runbooks unless forced, because those are exactly the secrets whose consumers could not be identified. Governance decides, a separately-permissioned executor acts.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "Verified live end to end against a seeded environment of 15 test secrets with real consumer Lambdas and a working rotation function: 17 resources scanned in about a second, consumers identified for 53 percent of secrets down to the exact Lambda execution roles and read counts, 5 rotation runbooks generated, and 31 control-mapped findings imported to Security Hub with evidence artifacts locked in S3.",
          "All 40 Terraform resources were destroyed the same day, including a governance-retention bypass sweep of the evidence bucket, with the account verified clean of every secops-prefixed resource and Security Hub returned to its unsubscribed state.",
          "The rotation executor ships with a 14-test suite over the four-step contract and the approval guardrail matrix, verified locally. Live rotation is left opt-in behind the approval tag rather than fired against the seeded environment, so the governance receipt above stays exactly what was deployed and verified.",
        ],
      },
    ],
    stack: ["Go", "Python", "Lambda", "CloudTrail", "Athena", "DynamoDB", "Amazon Bedrock", "Security Hub", "S3 Object Lock", "EventBridge", "Terraform"],
    repo: "https://github.com/jordann6/aws-secrets-lifecycle",
    receipt: {
      rows: [
        { k: "Provision", v: "40 Terraform resources across 8 modules, plus a seeded test environment of 15 secrets with live consumers" },
        { k: "Demo", v: "17 resources scanned in ~1s; consumer maps resolved from CloudTrail to exact execution roles and read counts" },
        { k: "Proof", v: "5 runbooks generated, 31 ASFF findings in Security Hub, evidence artifact under governance-mode Object Lock" },
        { k: "Destroy", v: "Governance bypass sweep, then full teardown same day; account verified clean, Security Hub unsubscribed" },
      ],
      total: { k: "Cost", v: "under $1 for the full build-demo-destroy session" },
    },
  },
  {
    slug: "azure-finops-dashboard",
    num: "04",
    title: "Azure FinOps",
    titleOut: "Dashboard",
    category: "Azure · FinOps",
    lede: "Cost visibility that answers what a bill cannot: which resource changed behavior, who owns the spend, where Advisor says it is wasted, and whether tags are governed at the control plane. Statistical anomaly detection, cost allocation by tag, Azure Advisor optimization, Azure Policy tag governance, and FOCUS normalization so Azure and AWS spend join on one schema, over the Cost Management API, written in C# and running credential-free.",
    meta: [
      { k: "Role", v: "Cloud / FinOps" },
      { k: "Cloud", v: "Azure" },
      { k: "Language", v: "C# .NET 8" },
      { k: "Governance", v: "Azure Policy" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "A cloud bill tells you what you spent after you have already spent it, aggregated to a level where nothing is actionable. By the time a runaway resource shows up as a line item, it has been running for most of a billing cycle, and the person who could have caught it has no signal that anything changed.",
          "The three questions worth answering are earlier and more specific: which resources are behaving differently than they did last month, where is spend heading if nothing changes, and which resources cannot even be attributed to an owner because nobody tagged them.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "A timer-triggered Function ingests the previous seven days of actual cost from the Cost Management REST API each morning, grouped by resource, resource type, and resource group, upserting into Cosmos DB keyed by resource ID so re-runs are idempotent.",
          "Anomaly detection runs half an hour later against the stored history: a rolling 30-day mean and standard deviation per resource, flagging any resource whose latest daily cost exceeds two sigma, tiered Low at 2.0, Medium at 2.5, and High at 3.0.",
          "Forecasting runs after that, projecting 14 days on a linear trend over the trailing 30-day window with confidence intervals derived from historical variance, and refuses to project at all on fewer than seven days of data rather than emitting a number nobody should trust.",
          "A tag hygiene pass evaluates every subscription resource against a required-tag policy and reports both a compliance percentage and the specific resources missing specific tags, because a percentage alone is not something anyone can act on.",
          "Cost allocation runs as a live query grouped by a cost allocation tag, so the dashboard answers what each project or owner costs, not just what each resource costs, and surfaces untagged spend as its own bucket. Optimization reads Azure Advisor cost recommendations, idle resources, right-sizing, and reservation purchases, each with an estimated monthly saving.",
          "A /api/focus endpoint, backed by a pure, unit-testable C# FocusMapper, maps Azure cost records to the FOCUS open cost-and-usage schema (ProviderName, ServiceCategory, BilledCost, EffectiveCost, plus ResourceId, SubAccountId, and Tags). The AWS sibling emits the same core columns, so the two clouds join on one schema for cross-provider chargeback.",
        ],
      },
      {
        num: "/03",
        heading: "Governance: audit, not deny",
        paragraphs: [
          "The reporting layer flags untagged resources after the fact. The governance layer governs them at the control plane: a custom Azure Policy definition audits every taggable resource for the cost_center chargeback tag, assigned at resource-group scope. The effect is a deliberate design choice. The sample workload includes a purposely untagged storage account so the hygiene view has something to find; Deny would have blocked it at apply time and Modify would have auto-tagged it and erased the demo, so Audit flags non-compliance while leaving the resource exactly as it is.",
          "Showing both layers, and knowing why they differ, is the point: the Function scanner reports, Azure Policy governs continuously.",
        ],
      },
      {
        num: "/04",
        heading: "Architecture and credential-free posture",
        paragraphs: [
          "Eight HTTP-triggered Functions expose the results as a REST API to a React single-page app on Static Web Apps. The read path never touches the Cost Management API for stored data, and cost-by-tag, Advisor, and FOCUS queries run live on demand. The whole thing runs without a stored credential: a system-assigned managed identity holds Cost Management Reader and Reader at subscription scope (covering Advisor too) and Cosmos DB Built-in Data Contributor at database scope. Key-based Cosmos access is disabled at the account level, so even a leaked connection string would be inert.",
          "The AWS counterpart, the Cost Intelligence Dashboard, applies the same allocation, waste, and forecasting approach to Cost Explorer and emits the identical FOCUS schema at its own /focus endpoint; running it across both clouds on one schema is what makes the practice portable. The governance layer here deployed and was demoed live, the policy assignment created, resources carrying the new cost_center and team tags, the untagged resource flagged. The Consumption Function App could not deploy in this subscription because its App Service VM quota is zero, a subscription-wide limit that needs an Azure support quota increase; the FOCUS mapper and the two Function-hosted features build clean (dotnet build) and are proven end to end on the AWS side.",
        ],
      },
    ],
    stack: ["Azure Functions", "C# .NET 8", "Cosmos DB", "Cost Management API", "Azure Advisor", "Azure Policy", "FOCUS", "Static Web Apps", "React", "Terraform"],
    repo: "https://github.com/jordann6/azure-finops-dashboard",
    receipt: {
      rows: [
        { k: "Governance", v: "Azure Policy Audit for cost_center deployed and demoed, untagged resource flagged" },
        { k: "Allocation", v: "Cost-by-tag and Advisor optimization endpoints, credential-free via managed identity" },
        { k: "FOCUS", v: "/api/focus emits the same open cost-and-usage schema as the AWS sibling; pure C# mapper, dotnet build clean" },
        { k: "Auth", v: "Managed identity throughout, key-based Cosmos access disabled" },
        { k: "Constraint", v: "Function App blocked by a zero App Service VM quota, code proven on the AWS sibling" },
      ],
      total: { k: "Posture", v: "Keyless, governed at the control plane" },
    },
  },
  {
    slug: "azure-landing-zone",
    num: "15",
    title: "Azure Landing",
    titleOut: "Zone",
    category: "Azure · Platform · Governance",
    lede: "The governance foundation a workload subscription inherits before anyone deploys into it, and two workloads that land on top of it: a private AKS plus zone-redundant HA PostgreSQL paved road that leaves only through the hub firewall, and a two-region member portal whose failover was drilled live at 7.3 seconds with zero writes lost. CI now applies and tears down through reviewer gates on federated identities, with no secret stored anywhere. On top of the paved road sits an SRE layer, run live: GitOps that reverts hand edits, an SLO that pages on burn rate, and a stateful namespace deleted and restored from backup with the data loss counted.",
    meta: [
      { k: "Role", v: "Cloud / Platform" },
      { k: "Cloud", v: "Azure, 3 regions" },
      { k: "Layers", v: "Base LZ + 2 workloads" },
      { k: "SQL failover", v: "7.3 s, 0 writes lost" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Governance applied after workloads exist is negotiation. Governance applied to a management group before the first subscription lands there is just the environment. The distinction decides whether a policy is a guardrail or a ticket.",
          "But a governed foundation is only half the story. A paved road is only real if a workload can actually land on it and inherit the controls without hand-wiring them, so this project is both: the base landing zone, and a prod workload (private AKS plus a managed database) that deploys onto it as the reference paved road.",
        ],
      },
      {
        num: "/02",
        heading: "Approach: the base",
        bullets: [
          "A management group tree under the tenant root splitting Platform, Workloads, and Sandbox, with dev, test, and prod beneath Workloads and the subscription moved into Workloads so every assignment applies automatically.",
          "Deny-effect Azure Policy at the hierarchy: no public IPs, allowed locations (a stricter prod assignment is wired but binds nothing until prod has its own subscription), and required owner, cost-center, environment, and data-classification tags, plus the built-in CIS Azure Foundations initiative and HITRUST/HIPAA scoring in Defender for Cloud.",
          "data_classification is limited to public, internal, confidential, or phi, and a resource group tagged phi cannot hold a Key Vault, storage account, SQL server, or PostgreSQL server with public network access, so the classification enforces the control rather than describing it.",
          "A hub VNet at 10.0.0.0/16 with Azure Firewall (threat intelligence in Deny mode) and Bastion as the only admin path, flag-gated as the hourly layer, and dev, test, and sandbox spokes peered through a reusable module, each with a default-deny NSG. One action group alerts on Deny policy events, Key Vault 403s, and firewall deny spikes.",
        ],
      },
      {
        num: "/03",
        heading: "Approach: the workload paved road",
        bullets: [
          "A separate Terraform root vends a prod VNet (10.3.0.0/16) peered to the hub and a private AKS cluster with no public API, OIDC workload identity, and outbound_type=userDefinedRouting so all egress leaves only through the hub Azure Firewall.",
          "etcd secrets are envelope-encrypted with a customer-managed key reached over a Key Vault private endpoint; the vault stays default-Deny and AKS API Server VNet Integration projects the control plane into a delegated subnet so it can reach the key privately. Node OS disks use a separate CMK via a disk encryption set.",
          "The data tier is a zone-redundant HA PostgreSQL Flexible Server, VNet-injected into a delegated subnet, CMK-encrypted, Entra-auth enabled, with a geo-redundant Data Protection backup vault protecting it.",
          "ACR sits behind a private endpoint with a cache rule; External Secrets gets a federated workload identity; the AKS control-plane identity carries a least-privilege custom role scoped to just the Key Vault private-endpoint approval actions it needs.",
        ],
      },
      {
        num: "/04",
        heading: "Architecture: the load-bearing decisions",
        paragraphs: [
          "Reserved subnets are the cheap detail that matters most. Azure Firewall, Gateway, and Bastion each require an exactly-named subnet at a minimum prefix, so those are carved and named up front; activating any later is a resource addition rather than a re-addressing exercise across every peered network.",
          "A private Key Vault for etcd KMS forces a chain of non-obvious requirements the platform enforces rather than documents. Private KMS is rejected outright unless API Server VNet Integration is enabled, and once enabled, AKS stands up its own managed private endpoint to the vault, which fails unless the cluster identity can approve that connection, a permission no built-in Crypto or Network role grants. The answer is a custom role with exactly the private-endpoint proxy and approval actions, not weakening the vault to public.",
          "Zone-redundant Postgres HA replicates between a primary and a standby inside one delegated subnet, so a data NSG that denies everything but the app and AKS tiers silently blocks the standby from reaching the primary on 5432. The fix is an explicit intra-subnet allow, and the region itself was moved to centralus because Postgres Flexible Server is capacity-restricted in the original region.",
        ],
      },
      {
        num: "/05",
        heading: "A second workload: the member portal",
        bullets: [
          "Front Door Premium with WAF (Default Rule Set 2.1, Bot Manager, a per-IP rate limit) in front of Container Apps in two regions. The apps are internal with public access disabled and reached only over Private Link, so the base deny-public-IP policy holds with no exception.",
          "Azure SQL in a failover group with private endpoints and Entra-only auth, in a resource group tagged phi so the base policy denies it public network access. Both regions connect to the failover group listener, so the app never needs to know which database is primary.",
          "API Management for partners, Entra External ID in its own tenant for member sign-in, a Logic App integration, and Application Insights with an availability test and a 99.9% SLO fast-burn alert, all landing in the base Log Analytics workspace.",
          "Failover runs on two clocks: Front Door shifts stateless traffic on its health probes, and the SQL failover group moves the data on its own. Neither depends on the other.",
        ],
      },
      {
        num: "/06",
        heading: "Measured, not claimed",
        paragraphs: [
          "A smoke test passed 7 of 7 through Front Door, including a SQL injection probe the WAF blocked with a 403 and a partner call refused without a key. With the primary region's ingress disabled, Front Door served every request from the second region 83.9 seconds later, a number that includes the disable command's own run time. A planned SQL failover, writing every second throughout, had a longest gap of 7.3 seconds and lost zero acknowledged writes, and the failback measured 7.4 seconds with 0 of 36 lost. Planned failovers are lossless by design, which the write-up says plainly.",
          "The first deploy taught as much as the drills. The landing zone's own allowed-locations policy denied the portal's second region until a reviewed one-line change added it. Container Apps had no capacity in centralus and Azure SQL was restricted in three eastern regions, so regions are now chosen per tier. The app created its table before listening and the liveness probe killed it, so schema setup moved to a background thread. One honest gap remains: the portal VNets do not yet route egress through the hub firewall.",
        ],
      },
      {
        num: "/07",
        heading: "Outcome",
        paragraphs: [
          "Deployed against a real Azure tenant across two Terraform roots and verified through the control plane, not the plan file: the management group hierarchy and policy assignments, private AKS nodes Ready with etcd KMS active over the Key Vault private endpoint, PostgreSQL zone-redundant HA reporting Healthy, and the Postgres backup instance ProtectionConfigured.",
          "The demo workloads were removed, with the External ID tenant emptied first. A backup vault remains during its protected recovery window, alongside soft-deleted Key Vaults. Deploy-demo-destroy discipline keeps the whole reference reproducible for roughly the price of a couple of hours of runtime rather than a standing bill.",
        ],
      },
      {
        num: "/08",
        heading: "Compute baseline proven live",
        paragraphs: [
          "Locally implemented controls restrict standalone VMs to the landing-zone Compute Gallery, approved sizes, and encryption at host, with guest configuration and periodic update assessment. AKS retains its managed Ubuntu node image with SecurityPatch and weekly maintenance settings validated statically.",
          "Packer publishes a gallery image using the shared cis_baseline Ansible role, with narrow, expiring build exemptions. On 2026-10-05, the image passed 28 hardening checks after reboot and a new private management VM passed the same checks through Azure Run Command. All 16 guardrail checks passed, including isolated denials for an unapproved image, forbidden size, and missing host encryption. The first VM exposed an Apport boot override, which the corrected role removes. A retained backup vault remains during its recovery window; teardown is not a zero-invoice guarantee.",
        ],
      },
      {
        num: "/09",
        heading: "Parity gap-close proven live",
        paragraphs: [
          "On 2026-10-06 the zone moved to azurerm 4.x and gained VNet flow logs, an observability root of change alerts, and a secrets root, then ran all of it against real Azure and was destroyed. Flow logs passed 9 of 9, with hub and prod logs written to a CMK-encrypted, default-Deny storage account through the trusted-service bypass and 190 Traffic Analytics rows returned. The observability alerts passed 4 of 4.",
          "The secrets root passed 11 of 11: a metadata-only Key Vault Reader identity whose effective access shows readMetadata allowed and getSecret not allowed, a real secret value read that returns 403, a seeded no-expiry secret that meets the finding criterion, and a NearExpiry audit event that reached the workspace and fired its alert. The 403 also fired the forbidden-read alert, and that email reached a phone, which proves the detection path end to end. The Postgres backup instance moved to azapi after the azurerm resource returned 406 on create and delete.",
          "AKS and ACR on azurerm 4.x were proven the same day, but not where the zone usually runs. centralus refused every new AKS cluster with AKSCapacityHeavyUsage, private or public, Free or Standard tier, with or without API Server VNet Integration. Private KMS needs VNet integration, so the config stayed and the region moved: one-node probes passed in six other US regions, and the base and workload redeployed in eastus2. Checked through the control plane: private cluster with both nodes Ready, VNet integration on its delegated subnet, etcd KMS over the private Key Vault path, ACR behind an approved private endpoint with CMK and its cache rule, and a post-apply plan with no changes on either root, which is the rename proof.",
          "Not proven: warm standby as an LZ-wide capability. The portal's two-region setup was drilled with planned failovers only, and the prod tier has in-region zone HA plus a geo-redundant backup vault.",
        ],
      },
      {
        num: "/10",
        heading: "Gated CI on federated identities",
        paragraphs: [
          "Until 2026-10-26 every Azure apply ran from an operator laptop, because the shared pipeline only knew how to sign in to AWS. It now signs in to Azure through GitHub OIDC with two user-assigned identities, and no client secret exists anywhere. The plan identity trusts pull requests and main and holds Reader on the subscription. The apply identity trusts only the prod-apply and destroy environments, so a run has to clear a required reviewer before it can get a token, and it holds Contributor on one resource group and nothing else. It cannot create a role assignment, and both identities live in the operator-applied bootstrap root, so CI can never rewrite its own trust.",
          "State got the same treatment. Both identities can read every root's state, which plans and the TTL guard need, but an ABAC condition on the storage role limits writes, deletes, and leases to the one state blob CI owns. A pull request that plans hostile Terraform cannot overwrite another root's state.",
          "The first run failed at sign-in with AADSTS700213. GitHub issues this repo's tokens with the immutable subject, which carries the owner and repo IDs, and Entra matches a federated credential's subject exactly. It is the same mismatch the AWS pipeline found, repeated because the Azure credentials were written from the old name-based pattern. With the subjects corrected, a gated apply built four resources after approval, a gated destroy removed all four and found no hourly resources left, and the TTL guard read all four roots green.",
          "Scope, stated plainly: CI applies only a small proof root in that resource group. Governance, the workload, and compute stay operator-applied. Moving the workload behind CI needs runner access through its Key Vault firewall and a constrained way to create role assignments, and neither is built.",
          "The same root now has drift detection. A daily refresh-only plan runs as the read-only identity and opens one issue naming the changed resource and attributes, never their values, and the next clean run closes it. Its first live run found a bug in the shared check rather than in Azure: on azurerm, Terraform's refresh-only exit code says changes exist when nothing drifted, so every clean run opened an issue listing zero resources. The shared workflow now decides from the drift list itself. On 2026-10-29 a clean run stayed quiet, a tag changed from the CLI opened an issue naming the VNet, and reverting it closed the issue.",
        ],
      },
      {
        num: "/11",
        heading: "SRE on the paved road",
        paragraphs: [
          "Two flags turn the prod workload into something an on-call engineer would recognise. Flux reconciles a .NET 10 service, its load generator, Grafana, and a Postgres StatefulSet on CMK disks from Git, with every image pinned by digest. Managed Prometheus writes to an Azure Monitor workspace, where recording rules compute the error ratio over four windows and multiwindow burn-rate rules page through the landing zone's action group. Secrets come from Key Vault through the CSI driver, one workload identity per consumer, and none of them enter Git.",
          "Run live on 2026-10-29 in eastus2. A hand scale from 3 replicas to 1 was reverted by Flux in 29 seconds, and a commit changing the load generator's rate was live in 63 seconds with no kubectl. A 50% fault fired the fast-burn alert 5 minutes 28 seconds later, the page email arrived, and the alert resolved after the fault was removed. Then the Postgres namespace was deleted outright and restored from AKS Backup: the restore job took 219 seconds and writes resumed 405 seconds after the delete. The last durable write before the loss was 3301 and the restore came back at 3007 with no gaps, so 294 writes were lost, counted from the data rather than the backup's timestamp, which turned out to be 2.5 minutes later than the data it held.",
          "The session found twelve things a plan never shows, and the most useful came at the end. Terraform deleted the hub peerings and the Key Vault private endpoint before the cluster, because nothing said they were related. The nodes lost their route out, went NotReady, and the GitOps and backup deletes hung for 30 minutes. The cluster now depends on its whole network path, and a check over Terraform's dependency graph, run in CI with no credentials, fails if any of 52 ordering rules goes missing. The firewall logs also showed a broad AzureCloud rule carrying 2,874 connections ahead of every domain rule, so it was cut to the one Azure Monitor rule the docs require.",
          "A second, shorter session that evening proved both fixes. The workload's 98 resources were destroyed in 23 minutes in the designed order, the GitOps and backup deletes taking one and two minutes instead of hanging, and the narrowed Azure Monitor rule carried 2,025 connections with every add-on and an on-demand backup healthy. It also found two more: three nodes still left the backup agent short of CPU, so the default is now four, and the backup instance checks its role once at creation and never retries, so it now waits five minutes for the role to propagate. The session costs are estimates, about $7 to $9.50 and $6 to $7.50, until Cost Management posts.",
        ],
      },
    ],
    stack: ["AKS", "Azure Management Groups", "Azure Policy", "PostgreSQL Flexible Server", "Key Vault CMK", "Workload Identity", "Azure Firewall", "Private Endpoints", "Front Door", "Container Apps", "Azure SQL", "API Management", "Entra External ID", "Application Insights", "Terraform", "GitHub Actions", "Flux", "Managed Prometheus", "Grafana", "AKS Backup"],
    repo: "https://github.com/jordann6/azure-landing-zone/tree/main",
    receipt: {
      rows: [
        { k: "Provision", v: "~145 Terraform resources across two roots: base management-group tree, policy definitions and assignments, CIS initiative, hub-spoke with firewall; plus a private AKS and zone-redundant HA PostgreSQL workload peered to the hub" },
        { k: "Verify", v: "Private AKS nodes Ready with etcd KMS active over the KV private endpoint, PostgreSQL HA Healthy, backup ProtectionConfigured, all confirmed via the Azure control plane" },
        { k: "Compute baseline", v: "Packer image and new private management VM each passed 28 guest checks; 16 guardrail checks passed, including three independent policy denials. AKS node changes checked statically." },
        { k: "Portal smoke", v: "7 of 7 through Front Door: WAF blocked a SQL injection probe (403), partner API 200 with a key and 401 without" },
        { k: "App drill", v: "primary region ingress disabled, Front Door serving entirely from the second region 83.9 s later" },
        { k: "Data drill", v: "planned SQL failover: longest write gap 7.3 s, 0 acknowledged writes lost; failback 7.4 s, 0 of 36 lost" },
        { k: "GitOps", v: "Flux Compliant on three kustomizations; a hand scale reverted in 29 s, a commit live in 63 s with no kubectl, 2026-10-29" },
        { k: "SLO", v: "50% fault fired the fast-burn page 5 min 28 s later; resolved after the fault was removed" },
        { k: "Restore", v: "Namespace deleted and restored from AKS Backup: job 219 s, writes resumed at 405 s, 294 writes lost with no gaps" },
        { k: "Drift", v: "Daily refresh-only check: clean run quiet, a CLI tag change opened an issue naming the VNet, the revert closed it, 2026-10-29" },
        { k: "Teardown", v: "Second session: 98 workload resources destroyed in 23 min in dependency order, no manual step; narrowed Azure Monitor egress rule carried 2,025 connections" },
        { k: "CI", v: "Gated apply through GitHub OIDC (4 resources, reviewer-approved), gated destroy to empty with the hourly check clean, TTL guard green on all four roots, 2026-10-26" },
        { k: "Parity session", v: "Flow logs 9/9, observability 4/4, secrets 11/11 on 2026-10-06, then destroyed and teardown-verified. AKS and ACR on azurerm 4.x proven in eastus2 (centralus out of AKS capacity), clean post-apply plan" },
        { k: "Destroy", v: "Demo compute and network removed; backup vault retained during its recovery window, plus soft-deleted Key Vaults" },
      ],
      total: { k: "Cost", v: "~$2/hr while up, deploy-demo-destroy" },
    },
  },
  {
    slug: "aws-serverless-lakehouse",
    num: "23",
    title: "Serverless",
    titleOut: "Lakehouse",
    category: "AWS · Data Platform",
    lede: "A CSV lands in a raw zone, a crawler infers its schema, and Athena rewrites it as columnar Parquet in a curated zone. The interesting part is not the pipeline, it is the measurement: the same query against curated data scans 156 bytes where the raw version scans 2.09 megabytes.",
    meta: [
      { k: "Role", v: "Data Platform" },
      { k: "Cloud", v: "AWS" },
      { k: "Dataset", v: "50k rows" },
      { k: "Resources", v: "12 (Terraform)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "The argument for a curated zone is usually made in the abstract. Columnar storage is cheaper to scan, compression helps, everyone agrees, and nobody measures it on their own data, so the curated layer gets justified as a best practice rather than as a number.",
          "The goal here was to build the smallest honest version of the pattern and then instrument the claim, so the economic case for the curated zone is a measurement the validator reproduces rather than an assertion in a README.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "One S3 bucket split by prefix into three zones: raw for CSV exactly as produced upstream, curated for Snappy-compressed Parquet, and a scratch prefix for Athena query output expired after seven days by a lifecycle rule so it cannot quietly accumulate cost.",
          "A Glue crawler infers the raw schema into the Data Catalog, so there is no hand-written DDL tracking a shape the crawler can discover.",
          "Athena reads the raw table and writes the curated table with a CTAS statement, which makes the curated schema an explicit contract rather than an inferred one.",
          "A deterministic 50,000-row synthetic orders generator seeded at 42, so the demo produces the same dataset and therefore the same measured numbers on every run.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "The design rule is crawl what you do not control, declare what you do. The raw zone changes shape whenever an upstream system changes, so letting a crawler own its schema means the catalog tracks reality instead of drifting from a hand-maintained definition. The curated zone is the opposite case: its schema is a contract the transform defines, so CTAS states it explicitly.",
          "Splitting the zones by prefix rather than by bucket is a deliberate call for demo infrastructure: one lifecycle policy, one thing to empty at teardown, and a destroy that actually completes because the bucket empties itself.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "The validator runs five checks covering catalog registration, Parquet output, row reconciliation between zones, and the scan-cost claim itself. The same count and sum query scans 156 bytes against curated Parquet versus 2.09 megabytes against raw CSV, which is the entire economic argument for the curated zone expressed as a measurement rather than a principle.",
          "Nothing runs between demos. There is no NAT gateway, no cluster, and no warehouse endpoint, so the idle cost is storage for a small dataset and the full deploy-demo-destroy session lands well under a quarter.",
        ],
      },
    ],
    stack: ["S3", "Glue Data Catalog", "Glue Crawler", "Athena CTAS", "Parquet", "IAM", "Terraform"],
    repo: "https://github.com/jordann6/aws-serverless-lakehouse",
    receipt: {
      rows: [
        { k: "Provision", v: "12 Terraform resources: 3-zone S3 lake, Glue catalog and crawler, Athena workgroup, scoped IAM" },
        { k: "Demo", v: "50,000-row deterministic CSV landed, crawled, and rewritten to Snappy Parquet via CTAS" },
        { k: "Prove", v: "Same query scans 156 B curated vs 2.09 MB raw; 5 of 5 validator checks passed" },
        { k: "Destroy", v: "Bucket force-emptied, catalog, crawler, and workgroup removed, nothing left running" },
      ],
      total: { k: "Cost", v: "well under $0.25 for the full session" },
    },
  },
  {
    slug: "dbt-analytics-athena",
    num: "24",
    title: "dbt Analytics",
    titleOut: "Engineering",
    category: "AWS · Data Platform",
    lede: "The analytics engineering layer on top of a serverless lake: transformations are versioned code, twelve tests gate every build, and one command reconciles the warehouse to them. Including a test that fails the build if gold revenue stops matching silver to the cent.",
    meta: [
      { k: "Role", v: "Analytics Engineering" },
      { k: "Cloud", v: "AWS" },
      { k: "Tests", v: "12, gating every build" },
      { k: "Resources", v: "7 (Terraform)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Ad-hoc SQL against a lake produces numbers nobody can reproduce and nobody can defend. The transformation lives in someone's query history, its correctness is assumed, and a change that silently drops or double-counts rows surfaces as a dashboard that looks plausible and is wrong.",
          "The alternative worth demonstrating is that both the transformations and their correctness checks are versioned code, and that a single command brings the warehouse to that state or fails loudly.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "A dbt project on the dbt-athena adapter over bronze, silver, and gold layers, with Terraform provisioning the S3 lake, the Glue schema dbt materializes into, and the Athena workgroup.",
          "Bronze is a raw orders seed loaded into the catalog as-is. Silver is a view that types and cleans it: order dates cast to real dates, rows with non-positive quantity or price dropped, and a computed line total the marts can rely on.",
          "Gold is two Parquet marts a dashboard reads directly, revenue and counts by category and country, and one row per day with average order value.",
          "Twelve tests run on every build: uniqueness and not-null on the keys, accepted values on category and country, not-null on the gold revenue and count columns, and a singular reconciliation test.",
        ],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: [
          "Staging is a cheap view over raw while the marts are materialized as Snappy Parquet, so downstream queries scan compressed columnar data instead of re-reading the seed on every dashboard load. That split is the whole reason to have a silver layer that is not itself materialized.",
          "The test that earns its place is the singular one: it asserts that total revenue in the gold category mart reconciles to total line total in silver to the cent. Schema tests catch a column going null; only a reconciliation test catches a join that silently duplicates rows, which is the failure mode that actually reaches dashboards. CI compiles the model DAG on every push, so a broken reference fails before it reaches a warehouse.",
        ],
      },
      {
        num: "/04",
        heading: "Outcome",
        paragraphs: [
          "A warehouse where the transformations are reviewable in a pull request and the correctness checks run as a gate rather than as a follow-up. A transform that drops or double-counts rows fails the build instead of shipping bad numbers.",
          "Deployed and demoed against real AWS on a deterministic seed, validated straight against Athena without dbt in the loop as an independent check, then destroyed. No warehouse endpoint, no cluster, no NAT, so nothing accrues while idle.",
        ],
      },
    ],
    stack: ["dbt", "dbt-athena", "Athena", "Glue Data Catalog", "S3", "Parquet", "GitHub Actions", "Terraform"],
    repo: "https://github.com/jordann6/aws-lakehouse-dbt",
    receipt: {
      rows: [
        { k: "Provision", v: "7 Terraform resources: S3 lake, Glue database, Athena workgroup" },
        { k: "Build", v: "Deterministic 5,000-row seed through bronze, silver view, and two Parquet gold marts" },
        { k: "Prove", v: "12 of 12 data tests passed, including silver-to-gold revenue reconciliation to the cent" },
        { k: "Destroy", v: "Bucket force-emptied, Glue schema and workgroup removed, nothing left running" },
      ],
      total: { k: "Cost", v: "well under $0.25 for the full session" },
    },
  },
  {
    slug: "azure-secrets-lifecycle",
    num: "28",
    title: "Azure Secrets",
    titleOut: "Lifecycle & Rotation",
    category: "Azure \u00b7 Security \u00b7 Platform",
    lede: "The same problem solved a second time on a different cloud, in Ruby on Rails, where the interesting part is not the port but the places Azure refuses to work the way AWS does. The platform proves its own least-privilege claim against the live cloud instead of asserting it in a README.",
    meta: [
      { k: "Role", v: "Cloud Security / Platform" },
      { k: "Cloud", v: "Azure" },
      { k: "Language", v: "Ruby on Rails 8" },
      { k: "Resources", v: "45 (Terraform)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Azure Policy and Defender for Cloud will both tell you a Key Vault secret has no expiry date. Neither tells you which workloads read it, which is the only question that matters when someone proposes rotating it. Without a consumer map the rational move for every individual team is to not rotate, and the fleet ages indefinitely.",
          "The second goal was harder than the first: port the idea, not the code, and refuse to paper over the places the two clouds genuinely differ. A find-and-replace of Secrets Manager for Key Vault would have produced something that looked finished and taught nothing.",
        ],
      },
      {
        num: "/02",
        heading: "Where Azure is better, and where it is worse",
        paragraphs: [
          "The consumer map is the clear win. On AWS the same question needs CloudTrail delivering to S3, a Glue table with partition projection, and an Athena workgroup before a single row is readable. Azure diagnostic settings put Key Vault audit events into a workspace that is already queryable, so the entire dependency analysis collapses to one KQL query against a typed table.",
          "The security model is the clear loss. AWS can express an explicit IAM deny on GetSecretValue; Azure has no equivalent outside deny assignments, which are only creatable through managed applications and Blueprints. The honest Azure answer is a role that never granted the permission: Key Vault Reader carries secrets/readMetadata/action and vaults/*/read but not getSecret/action. A custom Azure Policy then audits any role assignment that would widen it, because the control is now the absence of a grant rather than the presence of a deny.",
          "App Configuration is the weak spot and it is stated as one. App Configuration Data Reader is the narrowest built-in role and it does return values, so the guarantee there downgrades from the role making it impossible to the request never asking, enforced with $select and a redaction layer. The structural fix is the Key Vault reference pattern, and the seeded estate includes one so the difference is visible on the dashboard rather than buried in a README.",
        ],
      },
      {
        num: "/03",
        heading: "Readiness is not risk",
        paragraphs: [
          "A secret that is nine months old and read by nothing is dangerous to keep and trivial to rotate. A secret that is thirty days old and read by eleven principals nobody can name is the opposite. Collapsing both into one risk number is what produces backlogs nobody works, so readiness answers a single question: how safely could this be rotated today.",
          "The Azure scoring adds two dimensions the AWS version had no analogue for. Expiry state, because Key Vault objects carry an exp attribute that near-expiry automation keys off and CIS requires. And the vault authorization model, because on an access policy vault the resource names its own readers, while on an RBAC vault it does not, so if the audit log is silent too there is no evidence of the consumer set from either direction. That case is scored down explicitly rather than being allowed to look safe.",
        ],
      },
      {
        num: "/04",
        heading: "No stored credential, anywhere",
        paragraphs: [
          "A platform that reports on static credentials should not be holding one. Azure OpenAI runs with local authentication disabled, the storage account with shared key access disabled, and the container registry with the admin account off, so no API key exists in the deployment at all.",
          "The database was the interesting case. Keeping a Postgres password in Key Vault would have meant granting the application the exact data plane read permission the rest of the design spends its effort avoiding. Instead password authentication is disabled outright and the app authenticates with an Entra access token minted per connection, hooked into the adapter's client construction so a reconnect after a pool reap gets a fresh one.",
        ],
      },
      {
        num: "/05",
        heading: "Proving it instead of claiming it",
        paragraphs: [
          "A role definition in Terraform is evidence of intent, not of outcome. Roles get widened by someone debugging at 2am, inherited from a management group, or shadowed by a second assignment, and the README goes on claiming a guarantee that stopped being true.",
          "So the platform verifies itself. A dedicated job runs ten checks against the live cloud from inside the platform identity and asserts both directions: that metadata reads work, and that the things that must fail actually fail. It exits non-zero on any regression, so a widened role assignment fails the build rather than quietly invalidating the security story.",
        ],
        bullets: [
          "key_vault.list_secrets \u2014 PASS, 13 secrets listed, values absent from the payload",
          "key_vault.certificate_policy \u2014 PASS, the read that certificate auto-renew detection depends on",
          "key_vault.get_secret_value \u2014 PASS, DENIED with 403: Key Vault Reader carries no getSecret action",
          "app_config.list_no_value \u2014 PASS, 5 key values listed with the value field withheld by $select",
          "evidence.overwrite_denied \u2014 PASS, blocked with 409 by the time based immutability policy",
        ],
      },
      {
        num: "/06",
        heading: "What broke on contact with the cloud",
        paragraphs: [
          "Roughly a dozen things worked locally and failed in Azure, which is the point of deploying rather than declaring done. Listing an OpenAI model does not mean it can be deployed: the API returns models in a Deprecating lifecycle state that the deployment endpoint refuses, and quota can be batch-only, so the check is lifecycle status and GlobalStandard quota together.",
          "An IP allow list cannot gate a Container Apps consumption workload at all. The environment static IP is not the address Key Vault sees, and real egress comes from a shared regional pool that is neither exposed nor stable, so RBAC is the only control that holds without a VNet and a NAT gateway. The platform consequently reports its own vault as failing CIS Azure 8.7 on every scan, which is left visible rather than suppressed.",
          "The rest were the kind of thing no amount of local testing finds: the Logs Ingestion API authorizes against the data collection rule rather than the workspace and needs Monitoring Metrics Publisher scoped to it; bulk insert writes NULL rather than applying column defaults when a row omits a key, which took down a whole scan; diagnostic settings take minutes to become effective and audit events generated before that are lost permanently; and a bare if key inside jsonencode breaks the HCL2 parser so Checkov silently skipped an entire module rather than reporting anything.",
        ],
      },
      {
        num: "/07",
        heading: "Verified, then destroyed",
        paragraphs: [
          "Two full deploy, demo, destroy cycles against a live subscription. The scan swept 25 resources in 4.4 seconds with zero sweep errors across all four kinds, built consumer maps from real Key Vault audit rows, produced 71 findings across 8 control frameworks, and generated 5 rotation runbooks from the model rather than the deterministic fallback.",
          "Deleting an evidence artifact fails with BlobImmutableDueToPolicy, and all 71 findings are queryable in the Sentinel custom table by control. Everything was then torn down, with the subscription verified clean of every secops-prefixed resource, the Entra app registration removed, and the policy definition and assignment gone. The only survivor is the soft-deleted Key Vault that purge protection keeps by design, which bills nothing and expires on its own.",
        ],
      },
    ],
    stack: ["Ruby on Rails 8", "Container Apps", "Key Vault", "App Configuration", "Entra ID", "Log Analytics KQL", "Azure OpenAI", "Microsoft Sentinel", "PostgreSQL Flexible Server", "Blob immutability", "Terraform"],
    repo: "https://github.com/jordann6/azure-secrets-lifecycle",
    receipt: {
      rows: [
        { k: "Provision", v: "45 Terraform resources across 8 modules, plus a seeded estate of 13 secrets, 3 certificates, 5 App Configuration keys, and an Entra app credential" },
        { k: "Demo", v: "25 resources swept in 4.4s with zero sweep errors; consumer maps built from real Key Vault audit rows" },
        { k: "Proof", v: "10/10 posture checks including secret read DENIED 403 and evidence overwrite DENIED 409; 71 findings across 8 controls; 5 model-generated runbooks; 71 rows in Sentinel" },
        { k: "Destroy", v: "Full teardown across two cycles; subscription verified clean, Entra app and policy definition removed" },
      ],
      total: { k: "Cost", v: "about $3 for the full build-demo-destroy session" },
    },
  },
  {
    slug: "gcp-workload-identity-federation",
    num: "29",
    title: "Workload Identity",
    titleOut: "Federation (GCP)",
    category: "GCP · Platform · Security",
    lede: "CI that authenticates to Google Cloud with no service account key anywhere, and an org policy that makes creating one impossible even for a project owner. Four federation paths built side by side so the trade-offs are visible rather than asserted, deployed against a live organization and destroyed the same day.",
    meta: [
      { k: "Role", v: "Cloud / Platform Security" },
      { k: "Cloud", v: "GCP" },
      { k: "Paths", v: "4 (GitHub ×2, AWS ↔ GCP)" },
      { k: "Resources", v: "41 (Terraform)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "A service account key is a JSON file holding a private key that does not expire. It authenticates as its service account from anywhere on the internet, forever, until someone notices and revokes it. Leaked keys are found in public repositories within minutes and are a routine root cause of cloud incidents.",
          "The usual mitigations are procedural: do not commit keys, rotate them, scan for them. Every one of them depends on nobody making a mistake. Federation removes the key entirely, but it introduces a subtler failure: a federation pool configured without constraints is worse than a key, because it trusts every token its issuer signs, and GitHub's issuer signs one for every workflow run in every repository on GitHub.",
        ],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: [
          "GitHub Actions to GCP through direct resource access, where a principalSet holds IAM roles on the bucket, registry, and secret and no service account exists at all.",
          "The same token exchanged for a service account through roles/iam.workloadIdentityUser, built only so the two can be compared and the choice defended.",
          "AWS to GCP through a pool that verifies a signed GetCallerIdentity request against AWS STS, which is why that provider takes an account ID rather than an issuer URL.",
          "GCP to AWS through web identity federation, where AWS treats accounts.google.com as a built-in provider, so trust pins to the service account's numeric unique ID rather than its email.",
        ],
      },
      {
        num: "/03",
        heading: "The control is the attribute condition",
        paragraphs: [
          "Attribute mapping renames claims. It does not decide who gets in. The provider pins both repository and owner, so a token from any other repository is refused at the pool before any IAM binding is evaluated. Deny at the door, then scope inside it.",
          "Authority then splits across two attributes of the same pool: read binds on attribute.repository, write binds on attribute.ref. That is what lets a pull request from a fork read without being able to write, and it is why pinning the sub claim to a single value, which is what one Checkov rule wants, would have been a downgrade rather than a hardening. The waiver is written into both the code and the README with that reasoning.",
        ],
      },
      {
        num: "/04",
        heading: "Making the claim enforceable",
        paragraphs: [
          "Two org policy constraints, disableServiceAccountKeyCreation and disableServiceAccountKeyUpload, are applied to the workload project. With both enforced, nobody can create or upload a key there, including a project owner. That is the difference between \"we do not use keys\" and \"keys cannot exist here.\"",
          "Secret Manager and Artifact Registry share one customer-managed key, so disabling a single key version revokes both at once with no IAM edit and nothing deleted. State lives in a separate project no federated identity can reach, because state describes the shape of everything and CI never needs to read it.",
        ],
      },
      {
        num: "/05",
        heading: "What the first apply taught",
        bullets: [
          "resourcemanager.organizationAdmin does not include folders.create. It administers IAM policy; it does not create hierarchy.",
          "Org policy administration is a separate role again, orgpolicy.policyAdmin, and is also absent from organizationAdmin.",
          "User credentials with no quota project bill orgpolicy calls to Google's shared OAuth client project, failing with SERVICE_DISABLED on a project ID that looks alarming and is not yours. Fixed with billing_project and user_project_override on the provider.",
          "The Secret Manager service agent does not exist at the moment the KMS grant references it. It resolves on retry; the lag is real and undocumented in the obvious places.",
        ],
      },
      {
        num: "/06",
        heading: "Verified, then destroyed",
        paragraphs: [
          "The deployed provider's attribute condition was read back from the API and matched what was written. Both constraints reported enforce = True. Both projects had zero default networks. The secret was confirmed bound to the customer-managed key.",
          "The check that matters ran last: creating a service account key as project owner was refused with constraints/iam.disableServiceAccountKeyCreation named in the violation. Everything was then destroyed, leaving both projects in DELETE_REQUESTED with billing unlinked, the folder gone, and no residual buckets.",
        ],
      },
    ],
    stack: ["Workload Identity Federation", "Org Policy", "Secret Manager", "Cloud KMS", "Artifact Registry", "GitHub OIDC", "AWS STS", "Terraform"],
    repo: "https://github.com/jordann6/gcp-workload-identity-federation",
    receipt: {
      rows: [
        { k: "Provision", v: "19 bootstrap resources (folder, two projects, state and log buckets, audit configs), then 22 federation resources" },
        { k: "Proof", v: "Attribute condition confirmed on the live provider; both org policy constraints enforcing; zero default networks; CMEK binding confirmed via API" },
        { k: "Denied", v: "Service account key creation refused as project owner, constraint named in the violation" },
        { k: "Destroy", v: "22 then 20 resources destroyed; folder and buckets gone, both projects DELETE_REQUESTED with billing unlinked" },
      ],
      total: { k: "Cost", v: "under $0.05 for the full deploy-demo-destroy cycle" },
    },
  },
  {
    slug: "gcp-landing-zone",
    num: "19",
    title: "GCP",
    titleOut: "Landing Zone",
    category: "GCP · Platform · Governance",
    lede: "An organization built as code to parity with the AWS and Azure landing zones: org-root constraints, no standing prod access, a VPC Service Controls perimeter, a private GKE plus HA Cloud SQL paved road, a hardened golden-image management VM, and an incident handler that quarantines it. Deployed live in seven roots, proven suite by suite, and destroyed. CI now applies and tears down through reviewer gates on Workload Identity Federation, with no key anywhere and no path to the org admin identity. A second session added secret rotation, a failover write probe, a Cloud Armor edge, self-heal, event-driven remediation and a burn-rate SLO, each proven live and destroyed.",
    meta: [
      { k: "Role", v: "Cloud / Platform" },
      { k: "Cloud", v: "GCP" },
      { k: "Roots", v: "7, applied in order" },
      { k: "Resources", v: "380 destroyed (Terraform)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "A cloud organization decays in a predictable direction. Projects get created outside any hierarchy, each with a default VPC nobody chose. Service account keys accumulate. Someone holds owner in prod because they needed it once. Audit logs exist per project and nowhere centrally, and data can leave through any API a stolen credential can call.",
          "None of this is caused by bad engineers. It is caused by the defaults being wrong and by every correct decision needing to be remade by each person who creates a project. A landing zone moves those decisions into the hierarchy, where inheritance does the enforcing, and a paved road proves a workload can land on it without hand-wiring the controls back in.",
        ],
      },
      {
        num: "/02",
        heading: "Four roots, one identity",
        bullets: [
          "bootstrap creates the seed project, the state bucket, sa-terraform, and a GitHub Workload Identity Federation pool. It is the only layer that runs as a human, because it creates the identity everything else runs as, and it sits outside the hierarchy it manages.",
          "governance, network, and workload each apply by impersonating sa-terraform. A person holds exactly one grant that matters, token creation on that account, which is short-lived, logged per token, and revoked by removing one binding.",
          "network and workload are the hourly layers and apply separately, so the governance layer can stay up for nearly nothing while the expensive tiers come and go.",
        ],
      },
      {
        num: "/03",
        heading: "Governance: the API refuses, nobody reviews",
        bullets: [
          "15 constraints at the organization root, not a folder, because a folder policy is bypassed by creating a project somewhere else. Three are custom CEL rules: GKE clusters must use private nodes and carry a cost_center label, and Cloud SQL instances must not have a public IP. Prod additionally rejects anything without a customer-managed key.",
          "No standing write in prod. A platform engineer requests a Privileged Access Manager entitlement with a justification, a security approver grants it, and the roles exist on the prod folder for at most an hour. Humans federate in through a workforce identity pool, so the external IdP stays authoritative and removing someone from a group removes their access on the next token.",
          "Two org sinks with include_children feed a CMEK BigQuery dataset and a Log Analytics bucket. 13 alert policies count against the bucket: org IAM, org policy, VPC-SC, firewall policy, break-glass use, and CIS 2.4 to 2.11.",
          "Google pre-applies six secure-by-default policies to a new organization. They are left unmanaged on purpose; the first version imported them, and destroy deleted them.",
        ],
      },
      {
        num: "/04",
        heading: "Network: a perimeter, not just a firewall",
        paragraphs: [
          "IAM answers whether an identity may call an API. A VPC Service Controls perimeter answers a question IAM cannot: whether the call may cross this boundary. The restricted Shared VPC and its service project sit inside one, so a stolen credential with storage read cannot read a bucket in the perimeter from a laptop. The operator's own identity is deliberately left out, and the test suite proves the denial.",
          "Egress is default-deny with an FQDN allowlist in a Cloud NGFW network firewall policy, beneath a hierarchical org policy that drops traffic to known-malicious addresses in both directions. It is distributed rather than an AWS-style inspection hub, which is the deliberate difference. Google APIs resolve to a Private Service Connect endpoint through private DNS, so storage.googleapis.com answers on 10.3.255.254 instead of the internet.",
        ],
      },
      {
        num: "/05",
        heading: "The paved road on top",
        bullets: [
          "A private GKE Standard cluster with private nodes and a private endpoint, reached only through its IAM-authenticated DNS endpoint, so there is no IP allowlist to maintain. Dataplane V2 enforces NetworkPolicy natively and etcd secrets are envelope-encrypted with Cloud KMS.",
          "Binary Authorization admits only digests signed by a KMS-backed attestor, and images pull through an Artifact Registry virtual repository over a Docker Hub remote, so nothing is fetched from the internet at runtime.",
          "Pods read their database password from Secret Manager through Workload Identity, granted directly to the Kubernetes service account's principal with no Google service account and no key in between.",
          "Cloud SQL PostgreSQL is regional HA on private IP with CMEK, replicating to a CMEK-encrypted replica in a second region, and a Backup and DR vault with enforced retention is the isolation layer that even the project owner cannot purge early.",
        ],
      },
      {
        num: "/06",
        heading: "What the first live apply found",
        bullets: [
          "The perimeter denied Terraform's own calls. Every root bills quota to the seed project, which sits outside the perimeter, so VPC-SC read each call as leaving it. The denial log named serviceusage.services.use against the seed, and the fix was an egress rule scoped to sa-terraform and the seed project alone.",
          "Privileged Access Manager's org agent needs a folder role as well as an org role. The org-scoped entitlement created and the folder-scoped one kept failing until the agent could edit folder IAM.",
          "Cloud SQL does not expose its labels to custom constraints at all, so the cost_center rule moved one step earlier into a conftest policy, and the API-level constraint became the private-IP rule it can actually enforce.",
          "Firewall policy priorities are unique across both directions, log metrics scoped to a bucket report against the bucket's own resource type, and the Workload Identity pool does not exist until the first cluster creates it. 15 defects in all, none visible to a static gate, each fixed in code rather than by hand.",
        ],
      },
      {
        num: "/07",
        heading: "Verified, then destroyed",
        paragraphs: [
          "Two suites ran against the live org. The guardrail suite proved controls deny, and requires each denial to name the control, so a refusal for an unrelated reason cannot pass: a service account key, an out-of-region bucket, and an unencrypted prod bucket refused; a non-allowlisted site unreachable from inside the VPC while an allowlisted one answered; the operator blocked by the perimeter while sa-terraform was admitted; and the org sink delivering over 13,000 audit rows to BigQuery.",
          "The workload suite proved the paved road end to end: an unsigned image rejected at admission, a signed one admitted, an app pod reading its secret with no key and connecting over TLS, an unlabelled pod and a VM in the same VPC both unable to reach the database, and a zonal failover from us-central1-f to us-central1-c in 37 seconds on the same private IP. Then all four roots were destroyed and a teardown check confirmed nothing hourly survived and Google's defaults were intact.",
        ],
      },
      {
        num: "/08",
        heading: "Compute baseline, detection and response",
        paragraphs: [
          "The private bake reads Ubuntu through Artifact Registry remote repositories, because the bake VPC has no internet route. A golden image carrying the shared cis_baseline role boots the management VM, which is reached only through IAP and OS Login and has no external IP. compute.trustedImageProjects rejects stock images everywhere else. make test-compute passed 20 of 20, including the live hardening check and a SUCCEEDED OS Config patch job through the restricted Private Service Connect path.",
          "On top sit Cloud Asset Inventory feeds with a BigQuery export (an IAM change was found in both, then reverted: 9 of 9), 11 ops alert policies (a forced egress-deny alert opened in about three minutes: 15 of 15), and a private Cloud Run handler. The handler quarantined the management VM from a sample Security Command Center finding: tagged, snapshotted, stopped and its service account detached, then restored. It also resized the GKE pool from 2 to 3 and back (24 of 24 live). The database password was moved out of Terraform, and no secret value appears in any of 7 state objects (30 of 30).",
        ],
      },
      {
        num: "/09",
        heading: "Gated CI on federated identities",
        paragraphs: [
          "The federation pool existed from the first build, but its environment bindings pointed at sa-terraform, which holds organizationAdmin and can rewrite the pool's own trust. On 2026-10-26 those bindings moved to a new sa-gha-apply that holds networking roles in the seed project and nothing at the org. It is reachable only from a job bound to the prod-apply or destroy environment, because its binding matches the token's environment claim, and both environments carry a required reviewer and accept main only. sa-terraform is no longer reachable from CI at all.",
          "State got the same treatment. The plan identity had object admin on the whole state bucket, so a plan could have edited state. It now reads every root's state but writes only .tflock objects, and the apply identity reads and writes only the ci-proof prefix, both through IAM conditions. The pool also checks the repository's numeric ID and owner ID alongside its name, because a name can be freed and claimed by someone else. The AWS and Azure pipelines each failed a first run on a name-based OIDC subject, so this one pinned IDs from the start.",
          "The first run failed anyway, at init: a 403 writing the ci-proof root's state. The GCS backend writes an empty state object the first time a root is initialized, and the plan identity may now write only lock files. That was the new condition working on CI itself, and a one-time operator init seeds a new root. After that, a gated apply built three resources after approval, a gated destroy removed all three with the hourly check clean, and the TTL guard read network, workload, compute, and ci-proof green.",
          "Scope, stated plainly: CI applies only a free proof root, a VPC, subnet, and deny-all firewall rule in the seed project. Governance, network, workload, and compute stay operator-applied through impersonation, because they need org roles CI should never hold.",
        ],
      },
      {
        num: "/10",
        heading: "Rotation, failover, edge and remediation, proven live",
        paragraphs: [
          "A rotator on Cloud Run, inside the perimeter on Direct VPC egress, receives the secret's own SECRET_ROTATE notification through Pub/Sub and mints a new database password version. It rotated 1 second after the scheduled time, left exactly one enabled version, the app reconnected over TLS with it, and the new value appears in none of 11 state objects (10 of 10). A failover drill kept writing to Cloud SQL through an HA failover from us-central1-c to us-central1-f and measured what a client sees, not what the control plane reports. The operation took 36 seconds, the longest client write outage was 14.5 seconds, and 0 of 723 acknowledged writes were lost (7 of 7).",
          "A Cloud Armor policy fronts the private GKE workload through a GKE Ingress. SQL injection, cross-site scripting and local file inclusion probes got 403, a benign request got 200, and a 180-request burst against a 60 per minute limit was served 59 times and throttled 121 times (11 of 11). When the edge was broken on purpose, the uptime check alerted at 163 seconds and the handler scaled the app from 0 back to 2, serving 200 again at 173 seconds (8 of 8).",
          "Event-driven remediation runs on the Cloud Asset feed through Pub/Sub to the private handler. A firewall rule opened to 0.0.0.0/0 was disabled 22 seconds after it was created, and a standing human editor grant was removed after 15 seconds while a viewer grant was left alone (9 of 9). The first disable attempts hit resource not ready while the rule was still being created, returned 500, and Pub/Sub redelivered until the disable succeeded. A Cloud Monitoring SLO on a Cloud Run service paged on fast burn 6 minutes 44 seconds into a 50% fault and closed 447 seconds after the fault was removed, and FinOps views now run over the live billing export.",
        ],
      },
      {
        num: "/11",
        heading: "What the second session found",
        bullets: [
          "A write in flight during the failover hung for over 10 minutes. connect_timeout only bounds opening a connection, so an INSERT on a connection whose server had gone away waited on TCP. Every write now has a 3 second ceiling, and an application with no statement or socket timeout would hang the same way.",
          "The GKE DNS endpoint needs container.clusters.connect. Without it every call from the handler was refused with a 403 before the API server saw it, so the first self-heal took 388 seconds. The rerun with the permission in place healed at 173.",
          "Cloud Run's Direct VPC egress reserves an internal address on the Shared VPC subnet that nobody can delete and that outlives the service, so the subnet delete waited 42 minutes for Google to release it. The teardown then verified 14 of 14 with every root's state empty.",
          "IAM stores a user in the account's canonical casing, so a case-sensitive match reported a grant as removed while it was still there. Matches are case-insensitive now. 11 issues in all, each fixed or documented in the repo.",
        ],
      },
      {
        num: "/12",
        heading: "Honest limits",
        paragraphs: [
          "Security Command Center is not activated for the organization (console-only), so that path was proven by publishing a sample finding to the topic it would publish to. The failover drill calls Cloud SQL directly. Failing over through the incident handler is still not proven, because the first live incident run failed the primary over by mistake and that runbook has stayed behind an off-by-default switch since. Deleting a backup vault that holds backups is not proven. The SLO script was stopped by a quoting bug, so its page times come from the Monitoring alerts API and the revision timestamps, and the fixed script has not been re-run end to end. The edge container's read-only root filesystem was verified locally, not in a second live session.",
        ],
      },
    ],
    stack: ["Org Policy", "VPC Service Controls", "Privileged Access Manager", "Workforce Identity Federation", "Shared VPC", "Cloud NGFW", "Private Service Connect", "GKE", "Binary Authorization", "Cloud SQL", "Backup and DR", "Cloud KMS", "Packer", "Artifact Registry", "OS Config", "Cloud Asset Inventory", "Cloud Run", "Pub/Sub", "Secret Manager", "Cloud Armor", "Cloud Monitoring SLOs", "BigQuery", "Terraform", "GitHub Actions"],
    repo: "https://github.com/jordann6/gcp-landing-zone/tree/main",
    receipt: {
      rows: [
        { k: "Provision", v: "7 roots; 380 resources destroyed (observability 22, incident 26, compute 14, workload 58, network 48, image 29, governance 183)" },
        { k: "Guardrails", v: "23 passed, 0 failed, 2 skipped: every denial names its control" },
        { k: "Paved road", v: "15 passed, 0 failed with the failover step skipped; an earlier run measured failover in 37s on the same private IP" },
        { k: "Compute", v: "20 passed, 0 failed: image policy, golden boot, live hardening, mirror-only apt, patch job SUCCEEDED" },
        { k: "Detect and respond", v: "observability 15/0, asset history 9/0, incident 15/0 dry-run and 24/0 live, secrets 30/0, handler 22 unit tests" },
        { k: "2026-11-18 additions", v: "rotation 10/0, failover 7/0 (0 of 723 acknowledged writes lost), edge 11/0, self-heal 8/0 (healed at 173s), remediation 9/0 (open rule disabled in 22s), SLO fast-burn page at 6m44s" },
        { k: "CI", v: "Gated apply through Workload Identity Federation (3 resources, reviewer-approved), gated destroy to empty with the hourly check clean, TTL guard green on four roots, 2026-10-26" },
        { k: "Not proven", v: "Cloud SQL failover through the handler, a populated backup vault delete, an end-to-end rerun of the fixed SLO script; SCC activation is console-only" },
        { k: "Destroy", v: "every root's state empty after both sessions, the 2026-11-18 teardown verified 14 of 14; only the seed project remains ACTIVE" },
      ],
      total: { k: "Standing cost", v: "about $0, the seed project with its state bucket and FinOps datasets" },
    },
  },
  {
    slug: "gcp-supply-chain-security",
    num: "31",
    title: "Supply Chain",
    titleOut: "Security (GCP)",
    category: "GCP · Platform · Security",
    lede: "A signature over a digest, not a check on where an image came from. Binary Authorization refuses any container Cloud Build did not sign after a clean scan, an org policy makes one project's images the only bootable ones, and both refusals were demonstrated live before the whole thing was destroyed.",
    meta: [
      { k: "Role", v: "Cloud / Platform Security" },
      { k: "Cloud", v: "GCP" },
      { k: "Projects", v: "2, split on the trust boundary" },
      { k: "Resources", v: "56 (Terraform)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Most artifact controls check the wrong thing. They check where an image came from: this registry, that repository path, a tag matching a pattern. Every one of those is a string, and every one of them is satisfied by an attacker who can push to the registry, which is a much lower bar than compromising a build.",
          "The question worth answering is not whether an image came from the right place but whether the checks actually ran on these exact bytes. That is a question about a specific digest, and the only durable answer is a signature over it, made by something that could not have signed unless the checks passed.",
          "The same argument runs one layer down. A golden VM image is not a control. Baking a hardened image and leaving stock images bootable next to it means the hardening applies to the instances that opted into it, which is the instances that were never the problem.",
        ],
      },
      {
        num: "/02",
        heading: "The split is the control",
        paragraphs: [
          "Two projects, divided on the boundary the control actually runs across. The build project owns everything that produces evidence: the registry, the scanner, the Cloud KMS signing key, the attestor. The runtime project owns the thing that consumes it: the Binary Authorization policy and Cloud Run.",
          "If the signing key lived in the same project as the deployment policy, anyone who could edit the policy could also mint the signature that satisfies it, and the control would degrade into a label. Split, the runtime project's Binary Authorization service agent holds attestorsVerifier on the attestor and nothing more. Verifying and signing are different permissions, on different resources, in different projects, so bypassing the gate means compromising both.",
          "The key is asymmetric for the same reason. The private half never leaves KMS and the verifier only ever holds the public half, so the thing checking a signature cannot produce one. A symmetric secret would mean the verifier could forge exactly what it verifies.",
        ],
      },
      {
        num: "/03",
        heading: "Build, scan, sign, admit",
        bullets: [
          "Cloud Build builds the container, pushes it, resolves the tag to a digest, and works only on the digest from then on. A tag can be moved after a signature is made, so an attestation over a tag says nothing about what runs.",
          "The scan is on-demand rather than the automatic registry scan, because automatic scanning is asynchronous: a pipeline gating on it has to poll and guess how long \"not found yet\" means clean. On-demand is synchronous, so a clean result is a result rather than the absence of one.",
          "Signing happens only if nothing blocking came back. The gate is the step ordering, not a conditional: Cloud Build stops on the first failing step, so the signing step is unreachable when the scan fails and there is nothing inside it to bypass.",
          "Binary Authorization on Cloud Run then refuses any digest that signature does not cover. Enforcement sits in the platform's admission path, not in the pipeline, so it also refuses a deploy typed by hand at a terminal.",
          "Cloud Build runs as a dedicated service account rather than the legacy default, which carries roles/editor on its own project and would let a compromised build step rewrite the policy meant to constrain it.",
        ],
      },
      {
        num: "/04",
        heading: "Image trust as a project, not a name",
        paragraphs: [
          "Packer bakes a CIS-informed Ubuntu 22.04 image into an image family, and a second provisioner verifies the hardening separately from applying it, because a script that both applies and checks its own work tends to check the variable it just set. The bake also strips the SSH host keys and machine ID so every instance generates its own, since an image that ships one host key to a fleet defeats host verification for the entire fleet.",
          "Enforcement is compute.trustedImageProjects, which takes a list of projects whose images may be booted. AWS has no direct equivalent: restricting AMIs means an IAM condition on ec2:RunInstances matching owner or tags, a policy you write and can get wrong. On GCP the unit of trust is the container the images live in, so there is no naming rule to work around and nothing to tag correctly.",
          "The constraint is scoped to the runtime project rather than the organization, and that placement is a design decision rather than caution. At the org it would also cover the build project, where Packer has to boot a stock Canonical image in order to harden it, and the bake would deadlock on the policy it exists to satisfy.",
        ],
      },
      {
        num: "/05",
        heading: "Four acts, two of them refusals",
        paragraphs: [
          "An unsigned image was pushed to the trusted registry, by the same Cloud Build, in the same project, under a plausible tag. Every registry-name or repository-path check would have let it through. The deploy was refused: denied by attestor vulnerability-scan-passed, no attestations found that were valid and signed by a key trusted by the attestor.",
          "The same source then went through the pipeline, was scanned, signed, deployed, and answered on its URL. An instance created from debian-cloud was refused with the constraint named in the violation, and an instance from the hardened family booted.",
          "Two of the four acts expect a non-zero exit, so the demo script checks that the failure was the predicted one. A broken image, a missing permission, and an enforced policy all produce a failed deploy, and only one of them is the thing being demonstrated. Reporting the other two as a passing control would be the easiest possible way to ship a demo that proves nothing.",
        ],
      },
      {
        num: "/06",
        heading: "What the live run found",
        paragraphs: [
          "The scan gate blocked the project's own container on its first run. Two CRITICALs, both in the Go toolchain rather than in the application or the base image, fixed upstream in 1.24.13 and 1.25.9 while the build was on 1.23.12. Bumping the compiler was the correct response and lowering the threshold was the tempting one. That is also the argument for starting at CRITICAL only: the gate fired once, on something real, and was actionable in one line.",
          "One design intent did not survive contact. Requiring Google's built-by-cloud-build provenance attestor cannot work in a pipeline that deploys its own image, because Cloud Build writes that attestation when the build completes, so at the moment the deploy step runs it does not exist yet. That is an ordering property, not a misconfiguration, and closing it means splitting build and deploy into separate pipelines. The option is left wired up and switched off with the reason written down, rather than quietly deleted.",
          "Several failures were permission errors wearing a disguise. The build could attach an attestation to its note but not read one back, so its own verification poll returned an empty list forever and looked like a propagation delay that never resolved. A cross-project image read that lacks compute.imageUser reports the image as not found rather than forbidden, because the API will not confirm the existence of something the caller cannot see. And a Terraform init failed with \"bucket doesn't exist\" for a bucket that plainly existed, because application default credentials still billed the call to a project deleted by an earlier build.",
          "The image verification gate also caught a conflict between two of its own steps: the first bake failed because sshd -t needs a host key and the cleanup had already removed them. It refused to publish an image whose config had not been parsed, which is precisely the behavior the gate exists for.",
        ],
      },
      {
        num: "/07",
        heading: "Verified, then destroyed",
        paragraphs: [
          "terraform destroy does not fully clean this build, and each gap is a property of GCP rather than a bug in the config. Packer publishes images through the Compute API, so destroy has never heard of them. A KMS key cannot be deleted, only scheduled for destruction with a 24 hour minimum, so destroy drops it from state and leaves it standing. The Binary Authorization policy is a per-project singleton with no delete, only a reset to a permissive default, so a surviving project is left accepting anything. Cloud Run services created by the pipeline are not in state either.",
          "The teardown script handles all four in order and then deletes the projects, which resolves them together. All three projects finished in DELETE_REQUESTED with nothing billable left, for under a dollar across the whole deploy, demonstrate, and destroy cycle.",
        ],
      },
    ],
    stack: ["Binary Authorization", "Cloud Build", "Artifact Analysis", "Cloud KMS", "Artifact Registry", "Cloud Run", "Packer", "Org Policy", "Terraform"],
    repo: "https://github.com/jordann6/gcp-supply-chain-security",
    receipt: {
      rows: [
        { k: "Provision", v: "56 resources across 2 projects: Artifact Registry, KMS asymmetric signing key, Container Analysis note, attestor, Binary Authorization policy, dedicated build identity, 2 VPCs, hardened image family" },
        { k: "Proof", v: "Attested image scanned clean, signed, deployed to Cloud Run, and answering; hardened image booted from the trusted family" },
        { k: "Denied", v: "Unsigned image in the trusted registry refused at deploy with the attestor named; debian-cloud instance refused by compute.trustedImageProjects" },
        { k: "Gate fired", v: "Pipeline blocked its own container on 2 CRITICALs in the Go toolchain; fixed by bumping the compiler, not the threshold" },
        { k: "Not enabled", v: "built-by-cloud-build provenance attestor, which a self-deploying build cannot satisfy by construction" },
        { k: "Destroy", v: "Pipeline services, demo instances, Packer images, and container images removed, KMS versions scheduled for destruction, all 3 projects DELETE_REQUESTED" },
      ],
      total: { k: "Cost", v: "under $1 for the full deploy-demo-destroy cycle" },
    },
  },
  {
    slug: "gcp-zero-trust-access",
    num: "32",
    title: "Zero Trust",
    titleOut: "Access (GCP)",
    category: "GCP · Platform · Security",
    lede: "A valid credential is not access. A service account holding a real roles/storage.objectViewer on exactly one bucket reads the object from inside the perimeter and is refused from outside it, with IAM identical in both cases, demonstrated live before the whole thing was destroyed.",
    meta: [
      { k: "Role", v: "Cloud / Platform Security" },
      { k: "Cloud", v: "GCP" },
      { k: "Perimeter", v: "1 project in, state deliberately out" },
      { k: "Mode", v: "Dry run first, then enforced" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "IAM answers one question: may this principal perform this action on this resource. It answers it well, and it is not sufficient, because the question it cannot ask is whether the request should be happening at all.",
          "A stolen credential is a valid credential. That is the whole difficulty. Every control reasoning only about who is asking will approve it, because by construction the answer to who is asking is someone entitled to ask. The credential was scoped correctly and the role was granted deliberately, and none of that helps.",
          "The network perimeter used to be the second question. It stopped working when the resources became APIs on the public internet, because the boundary no longer corresponds to anything: a Cloud Storage bucket has no inside. So the second question has to be rebuilt at the API.",
        ],
      },
      {
        num: "/02",
        heading: "Three controls, three layers",
        bullets: [
          "Access Context Manager defines what a trusted request looks like, as a named object rather than as policy text. An IAM condition references the access level by name, so changing the definition of trusted is one edit instead of an audit of every policy that inlined the equivalent condition.",
          "Identity-Aware Proxy evaluates it at the front door, per request, before the application is reached. It is enabled directly on the Cloud Run service, which protects the run.app endpoint without provisioning a load balancer, a certificate, and a domain in front of a container that scales to zero.",
          "VPC Service Controls evaluates it at the data, and refuses to let bytes cross the boundary regardless of what IAM says. The perimeter is an object that contains projects, so a resource created inside one is protected from the moment it exists.",
          "The instance inside the perimeter has no external IP, no NAT, and no SSH key. The only inbound path is the IAP TCP tunnel, gated on a separate role, with OS Login binding SSH to IAM and project-wide keys blocked so there is no alternate path.",
        ],
      },
      {
        num: "/03",
        heading: "Why the perimeter is the part worth building on GCP",
        paragraphs: [
          "AWS has pieces that overlap: aws:SourceIp and aws:SourceVpce conditions on a bucket policy, VPC endpoint policies, and SCPs with a data perimeter condition set. Assembled carefully they approximate it. The difference is where the rule lives and what it defaults to. On AWS the boundary is conditions written into each resource's policy, so a bucket created without them sits outside the perimeter and nothing announces that. On GCP the default for a new resource is protected rather than exposed, and that inversion is most of the value.",
          "Azure has no comparable construct. Private Link and service endpoints restrict network paths to a resource, which is a different and weaker claim than restricting data movement across a boundary.",
          "Worth stating plainly: VPC Service Controls is hard to operate at scale, and the parts this does not exercise are the parts that make it hard, including perimeter bridges, ingress and egress rules for real cross-project traffic, and the long dry-run period a large organization needs. What is here is correct and it is small.",
        ],
      },
      {
        num: "/04",
        heading: "Two access levels, because they fail differently",
        paragraphs: [
          "The trusted level combines identity AND network and gates the application. The demo revokes it deliberately by pointing the trusted range at TEST-NET-1, which produces a refusal without touching the IAM binding: the role is still held, the condition on it simply stops being satisfied.",
          "A second management level, identity only with no network condition, gates perimeter ingress. That is a deliberate weakening and it is documented as one. If perimeter ingress depended on the trusted level too, revoking it mid-demo would cut Terraform off from the state describing the perimeter, and the apply meant to restore it could not run. It is the standard break-glass shape, on the reasoning that the ability to remove a control has to survive that control being wrong.",
          "State lives in a seed project outside the perimeter for the same reason. The general rule: the control plane that can remove a control must never sit inside it.",
          "The honest limitation is the device policy. The half of an access level that matters most in production depends on endpoint verification reporting posture from enrolled managed devices, which needs Cloud Identity Premium. It is written out and commented rather than deleted, because an IP range standing in for a trusted device is the weakest link here and naming it beats letting the config imply otherwise.",
        ],
      },
      {
        num: "/05",
        heading: "What the live run found",
        paragraphs: [
          "Dry run first, and it paid immediately. Within minutes of the instance booting it logged the VM guest agent calling an API absent from the VPC allowlist, something nothing in the design suggested existed. Enforcing straight away would have half-broken the guest environment, and the symptom would have surfaced later, somewhere else, looking nothing like a perimeter problem.",
          "Enforcement is not atomic, and the deny path lands first. The exfiltration attempt was correctly refused within a minute, while the read from inside, which should have been allowed, failed for another four with VPC network mapping unavailable. Nothing was misconfigured: the association between the perimeter and the VPC network propagates behind the restriction itself.",
          "The subtler one took a while to read correctly. Under enforcement Terraform could not manage the bucket while plain gcloud as the same user could, which points straight at the ingress rule. It was not the ingress rule. The violation reason was RESOURCES_NOT_IN_SAME_SERVICE_PERIMETER rather than NO_MATCHING_ACCESS_LEVEL, and those are different refusals. user_project_override attaches a quota project to every provider call, that project was the seed, and the seed sits outside the perimeter by design. A call naming a resource inside and a project outside is refused no matter who is asking, and no ingress rule can admit it. The fix is a second provider whose quota project is inside the perimeter, used only by the restricted resources.",
          "Two refusals that look identical from outside, both a 403 reading Request is prohibited by organization's policy, distinguished only by one line in the audit log. Debugging a perimeter by guessing at the policy is slower than reading the violation reason.",
        ],
      },
      {
        num: "/06",
        heading: "Outcome",
        paragraphs: [
          "Demonstrated live. An anonymous request to the Cloud Run URL was terminated at IAP with a redirect to Google sign-in, so the container was never invoked. The analyst service account, impersonated rather than keyed, was refused on both Cloud Storage and BigQuery with VPC Service Controls violation identifiers that correlate to the audit log. The same identity then read the same object cleanly from the in-perimeter instance over the IAP tunnel. IAM was identical in both directions; only the origin differed.",
          "Torn down the same night. The organization-scoped objects are the trap: a perimeter survives the deletion of every project inside it, access levels survive the perimeter, and an access policy cannot be deleted while it holds either, so the teardown removes them in that order and verifies each is gone. Both projects reached DELETE_REQUESTED, the access policy was deleted, and the temporary organization role the build required was revoked.",
        ],
      },
    ],
    stack: ["VPC Service Controls", "Access Context Manager", "Identity-Aware Proxy", "Cloud Run", "Compute Engine", "OS Login", "Private Google Access", "IAM Conditions", "Cloud DNS", "Terraform"],
    repo: "https://github.com/jordann6/gcp-zero-trust-access",
    receipt: {
      rows: [
        { k: "Provision", v: "2 projects: service perimeter over Cloud Storage and BigQuery, 2 access levels, IAP on Cloud Run, VPC with no external IP and no NAT, restricted VIP DNS, instance reachable only by IAP tunnel" },
        { k: "Proof", v: "Analyst service account read the protected object from inside the perimeter over the IAP tunnel, with OS Login and no SSH key on the instance" },
        { k: "Denied", v: "Same service account, same roles/storage.objectViewer, refused from outside on both Cloud Storage and BigQuery with VPC-SC violation IDs; anonymous request terminated at IAP before the container" },
        { k: "Dry run caught", v: "VM guest agent calling an API missing from the VPC allowlist, which enforcement would have broken silently" },
        { k: "Live fix", v: "Quota project outside the perimeter refused calls to resources inside it; resolved with a second provider, not a looser policy" },
        { k: "Destroy", v: "Perimeter, then access levels, then projects, then the access policy; both projects DELETE_REQUESTED and the temporary org role revoked" },
      ],
      total: { k: "Cost", v: "under $1 for the full deploy-demo-destroy cycle" },
    },
  },
  {
    slug: "gcp-gke-config-sync",
    num: "33",
    title: "GKE with",
    titleOut: "Config Sync (GCP)",
    category: "GCP · Platform · Kubernetes",
    lede: "A GitOps reconciler and an admission controller both claim to enforce configuration, and they promise different things. The same deletion of the same object is corrected after the fact by one and refused outright by the other, and the difference between them is a single boolean.",
    meta: [
      { k: "Role", v: "Platform / Kubernetes" },
      { k: "Cloud", v: "GCP" },
      { k: "Cluster", v: "Zonal GKE, private nodes, 2 x e2-standard-2" },
      { k: "Resources", v: "33 (Terraform)" },
      { k: "Cost", v: "About $1 for build, demo, and teardown" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Every cluster accumulates configuration nobody can account for. Not through carelessness, but because kubectl apply is how a cluster is operated, and a command run at 6pm to unblock a deploy leaves nothing behind that says it happened. Six months later there is a RoleBinding matching no file, and the only way to learn whether it is load bearing is to delete it and see who complains.",
          "Putting the manifests in Git is necessary and not sufficient. Git being the intended source of truth does nothing to stop the API server accepting writes from somewhere else. A repository describing what the cluster should look like, sitting next to a cluster that does not look like it, is worse than no repository, because now there is a document people trust.",
        ],
      },
      {
        num: "/02",
        heading: "Two guarantees, not one",
        paragraphs: [
          "Two mechanisms close that gap and they are not the same mechanism. Reconciliation runs a controller that polls the repository, diffs it against live state, and corrects the difference: drift is possible and temporary, the guarantee is eventual, and there is a window. Admission control runs a webhook in front of the API server that refuses writes: drift is not corrected because it never happens, and the cost is that the webhook now sits in the path of every write, including the ones needed during an incident.",
          "The demonstration is the same kubectl delete run twice. With drift prevention off, the ResourceQuota is genuinely gone and returns about five seconds later. With it on, the identical command from the identical account is rejected by the Config Sync admission webhook and never reaches etcd. Nothing changed but one boolean.",
          "The five seconds is the honest part. For that interval the quota did not exist, and any pod admitted in the gap was admitted without it. That is acceptable for a quota and unacceptable for some other things, and knowing which guarantee is in force is the point.",
        ],
      },
      {
        num: "/03",
        heading: "What Terraform owns, and what it does not",
        bullets: [
          "Terraform builds the project, network, cluster, node pool, and registry, and enables Config Sync and Policy Controller as fleet features. It manages no object inside the cluster.",
          "Everything under config/ is reconciled from Git: namespaces with Pod Security labels, tenant RBAC scoped with a Role rather than a ClusterRole, a ResourceQuota paired with the LimitRange that keeps it from breaking the namespace, and default-deny NetworkPolicies with DNS allowed back immediately.",
          "That split is the reason a bad namespace change is a git revert and one sync interval rather than a terraform apply. Two lifecycles, two blast radii.",
          "There is no credential anywhere. The repository is public over HTTPS with secret_type set to none, so the reconciler holds nothing and rotates nothing, and Workload Identity covers the other direction so pods reach Google APIs by token exchange rather than a mounted key.",
          "Cloud NAT is the one resource that looks removable and is not. Private nodes reach Google APIs through Private Google Access, but they cannot reach github.com, and the whole build is a reconciler polling github.com. Removing it does not slow the sync, it stops it.",
        ],
      },
      {
        num: "/04",
        heading: "Constraints, and the ratchet that makes them safe",
        paragraphs: [
          "Policy Controller installs roughly seventy maintained ConstraintTemplates. Installing the library enforces nothing: a template is a CRD definition plus Rego, and nothing applies until a constraint instantiates it. Three do here, and one of them is deliberately not enforcing.",
          "Two are set to deny. The third, a hand-written ConstraintTemplate requiring image digests rather than tags, is set to dryrun so it admits everything and records violations. Reading those violations answers the question that cannot be answered any other way, which is what turning the rule on would actually break. It finds the sample app, which is running right now on a tagged image and would stop being schedulable the moment the rule moved to deny.",
          "Every constraint scopes by an explicit include list rather than by excluding system namespaces. Exclusion looks like the safe direction and is not: a namespace appearing next month is silently in scope, and a constraint that blocks a GKE-managed system pod on a cluster where the webhook is what prevents you from fixing it is a bad afternoon.",
        ],
      },
      {
        num: "/05",
        heading: "What the live run found",
        bullets: [
          "The privileged-pod test was refused by Pod Security Admission, not by the constraint it named. PSA is built into the API server and runs ahead of every validating webhook, so the namespace label answered and Gatekeeper was never consulted. The consequence matters more than the fix: deleting that constraint entirely would not change the output, so that test could never have proven Policy Controller works. A separate test on image registries does, because PSA has no vocabulary for registries.",
          "Reconciliation took about five seconds rather than the fifteen-second poll interval. Config Sync holds a watch on the objects it manages, so a deletion is observed rather than waited for, and the poll interval bounds noticing a change in Git rather than a change in the cluster.",
          "The apply failed fifteen minutes in, after the cluster was already built, because anthosconfigmanagement and anthospolicycontroller are separate APIs from gkehub and were missing from the enable list. They still carry the anthos name even though the tier they were named for no longer exists.",
          "A missing gke-gcloud-auth-plugin presented as a broken cluster. Every kubectl call failed with an exec error that a deliberately tolerant wait loop swallowed, producing ten minutes of waiting and then a report that Config Sync never synced, against a cluster that was entirely healthy.",
          "terraform init reported that the state bucket did not exist. The bucket was fine; Application Default Credentials were still pointing their quota project at a project deleted in an earlier build, so the call 404d on the wrong object. gcloud storage ls succeeded throughout, because the CLI uses different credentials than ADC.",
        ],
      },
      {
        num: "/06",
        heading: "Outcome",
        paragraphs: [
          "Six acts passed live against a real cluster: the reported commit matching the branch head exactly, drift reverted, the same drift refused, the admission ordering made explicit, an unapproved registry rejected at write time rather than as an ImagePullBackOff two minutes later, and the dry-run constraint reporting what enforcing it would break. Then thirty-three resources destroyed with billing detached and no orphaned fleet membership.",
          "Both features are included in base GKE at no cost since September 2025, when Google dissolved the GKE Enterprise tier. That inverted the usual advice: the open source install is now the worse option rather than the cheaper one, because kpt-config-sync publishes no release assets and the manifest bucket its own documentation points at no longer serves ordinary callers.",
        ],
      },
    ],
    stack: [
      "GKE",
      "Config Sync",
      "Policy Controller",
      "Gatekeeper",
      "OPA Rego",
      "Workload Identity",
      "Cloud NAT",
      "NetworkPolicy",
      "Pod Security Admission",
      "Artifact Registry",
      "Terraform",
    ],
    repo: "https://github.com/jordann6/gcp-gke-config-sync",
    receipt: {
      rows: [
        { k: "Provision", v: "33 resources: zonal GKE with private nodes and Workload Identity, 2 x e2-standard-2 node pool, VPC with Cloud NAT, Artifact Registry, fleet membership with Config Sync and Policy Controller enabled" },
        { k: "Reconciled", v: "14 objects applied from Git, with the cluster reporting the exact commit SHA of the branch head" },
        { k: "Corrected", v: "ResourceQuota deleted by hand and restored in about 5 seconds with drift prevention off" },
        { k: "Refused", v: "The identical delete rejected by the Config Sync admission webhook with drift prevention on, and a Docker Hub image rejected at write time by the registry constraint" },
        { k: "Dry run caught", v: "The running sample app pulling an image by tag, which promoting the digest constraint to deny would have made unschedulable" },
        { k: "Live fix", v: "anthosconfigmanagement and anthospolicycontroller missing from the API list, failing the apply 15 minutes in after the cluster was already built" },
        { k: "Corrected claim", v: "The privileged-pod test is answered by Pod Security Admission, not by the constraint it named, so it could never have proven Policy Controller works" },
        { k: "Teardown", v: "33 destroyed, project DELETE_REQUESTED with billing detached, no orphaned fleet membership" },
      ],
      total: { k: "Total cost", v: "About $1" },
    },
  },
  {
    slug: "hpc-slurm-cluster",
    num: "34",
    title: "HPC Slurm",
    titleOut: "Cluster (AWS)",
    category: "AWS · HPC · Platform",
    lede: "The same binary, the same grid, the same rank count, run over two interconnects. Time blocked on halo exchange fell from 17.5 percent to 0.8 percent while wall clock got worse, and the checksums matched bit for bit, which is what makes the comparison a measurement rather than a claim.",
    meta: [
      { k: "Role", v: "Platform / HPC" },
      { k: "Cloud", v: "AWS" },
      { k: "Cluster", v: "ParallelCluster 3.15.1, two queues, MinCount 0" },
      { k: "Resources", v: "40 (Terraform) + cluster stack" },
      { k: "Cost", v: "About $5 for build, demo, and teardown" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Every HPC vendor page asserts that a low-latency fabric is faster, and almost none of them show the comparison in a form that survives inspection. The usual demonstration times a bandwidth benchmark on the fast hardware and reports the number, which measures the hardware rather than the effect of the fabric on work anyone would run.",
          "A comparison that means something has to hold everything else still. Same source, same compiler flags, same grid, same iteration count, same number of ranks and the same layout of ranks across nodes, with the only difference being the transport underneath. Anything else and the result is a statement about instance types.",
        ],
      },
      {
        num: "/02",
        heading: "Why a stencil, and why the checksum matters",
        paragraphs: [
          "The workload solves the 2D heat equation by Jacobi iteration with a 1D row decomposition. Every iteration, each rank exchanges boundary rows with its neighbours before it can compute the next step, and that halo exchange is what puts interconnect latency into wall clock time. An MPI_Bcast benchmark never touches it, which is why hello-world MPI proves nothing about a fabric.",
          "It uses MPI_Sendrecv rather than a send followed by a receive. With blocking sends in lockstep, every rank posts its send at the same moment and the program deadlocks as soon as the message exceeds the eager threshold and the transport stops buffering it for you. That is a real bug this shape of code invites, and it only appears at scale or at size.",
          "The gate that guards all of it runs on a laptop with no cluster: a domain-decomposed stencil must produce the same checksum regardless of rank count. If the halo exchange is wrong, ranks compute against stale boundary rows and the answer drifts with rank count while every job still exits zero. Verified identical at 1, 2, 4, and 8 ranks, compiled with -Werror.",
        ],
      },
      {
        num: "/03",
        heading: "What Terraform owns, and what it does not",
        bullets: [
          "Terraform owns the VPC, FSx for Lustre and its S3 data repository associations, IAM, the slurmdbd accounting database, and flow logs. ParallelCluster owns only the cluster.",
          "Letting ParallelCluster create its own network and filesystem would put them outside Terraform state, which is exactly how an orphaned NAT gateway and 1.2 TiB of Lustre survive a teardown and keep billing.",
          "Teardown therefore has a strict order. The cluster owns compute instances and ENIs inside the VPC that Terraform created, so destroying the VPC first strands them and the destroy hangs on dependencies Terraform cannot see. The Makefile deletes the cluster, waits for it to actually be gone, and only then destroys the substrate.",
          "Both queues sit at MinCount 0. An idle cluster is a head node and nothing else, and the EFA nodes bill only while a job holds them.",
          "Nothing has a public IP or an open port 22. The head node is private and reached over SSM, and the demo drives it with send-command rather than an interactive session, so it needs no TTY, no key material, and no separately installed session-manager-plugin.",
        ],
      },
      {
        num: "/04",
        heading: "The measurement",
        paragraphs: [
          "Over ordinary ENA on c6i.large, the job spent 3.290 seconds of an 18.768 second run blocked on halo exchange, a communication fraction of 17.5 percent. Over EFA on c5n.9xlarge, the same binary spent 0.176 seconds of a 21.023 second run, a communication fraction of 0.8 percent. Communication time fell by roughly nineteen times.",
          "Wall clock got worse, from 18.8 to 21.0 seconds, because a c5n core is older and slower than a c6i core. Reporting a speedup on wall time here would have reported the CPU and called it the fabric, and reporting it as a slowdown would be just as wrong. The share of time spent waiting on the network is the only figure that isolates what changed.",
          "Both runs returned a checksum of 1.073498e+07, identical to the digit, so the two are demonstrably the same computation rather than two different jobs that happen to be named the same thing. The EFA job also refuses to start if fi_info finds no EFA device, because libfabric will otherwise fall back to TCP silently and the run merely looks disappointing instead of broken.",
        ],
      },
      {
        num: "/05",
        heading: "What the first real run found",
        paragraphs: [
          "Nothing in the repository had ever run against AWS. The first deploy found eleven defects, and the useful ones are the defects that a review pass cannot produce, because they only exist where the code meets the service.",
        ],
        bullets: [
          "Jobs died with WTERMSIG 53 before executing a single line. Slurm could not create the batch output file: the submit directory inherited from the SSM agent is not writable by ec2-user, and /scratch/results arrives root-owned 0755 from the data repository association while jobs run as ec2-user. The signal number says nothing about either.",
          "FI_EFA_USE_DEVICE_RDMA=1 is widely repeated advice and it aborts the process on c5n, whose first-generation EFA has no rdma-read capability. Only p4d and later support it. Left unset, libfabric picks the best protocol the hardware actually has.",
          "AccountingStorageEnforce defaults to none. Accounting still records everything and sacct returns full history, so a QoS ceiling configured under that default looks correct and enforces nothing. The oversized job ran.",
          "Enforcement alone still is not refusal. With limits on but no DenyOnLimit flag, Slurm accepts a job that violates the ceiling and parks it PENDING on QOSMaxWallDurationPerJobLimit indefinitely, which is worse than rejecting it because the submitter gets no error and waits on a job that can never start.",
          "The accounting hierarchy the demo narrated was never created by anything. The script existed, said run once after the cluster is up, and was referenced by no Makefile target, no script, and no config, so every job landed in pcdefault and the fair-share split did not exist.",
          "FSx creates data repository associations one at a time per filesystem, so the second one does not start its clock until the first finishes. The pair took 19 minutes against a provider default timeout of 10, which failed the apply after the filesystem was already built.",
          "The association path was written without the trailing slash that FSx normalizes to and returns, so every single apply saw drift and force-replaced both associations.",
          "demo.sh was committed non-executable, so make demo failed on a clean clone with Permission denied before any of the above could be discovered.",
        ],
      },
      {
        num: "/06",
        heading: "Outcome",
        paragraphs: [
          "All six acts passed live: an idle cluster holding only a head node, a queued job provisioning real EC2 capacity and giving it back, the Lustre association making S3 a POSIX directory whose HSM state flips from released to exists on first read, the fabric comparison, accounting with a fair-share split and a ceiling that now refuses rather than parks, and idle compute reclaimed automatically five minutes after the queue drained.",
          "Then 40 resources destroyed, verified empty rather than assumed: no Terraform state, no instances, no filesystem, no database, no CloudFormation stack, no leftover elastic IP. The eleven fixes are one commit, and the README, the Makefile timings, and the architecture diagram were corrected afterward from what the run actually did rather than from what the design intended.",
        ],
      },
    ],
    stack: [
      "AWS ParallelCluster",
      "Slurm",
      "EFA",
      "FSx for Lustre",
      "Open MPI",
      "libfabric",
      "Systems Manager",
      "RDS",
      "S3",
      "Terraform",
    ],
    repo: "https://github.com/jordann6/hpc-slurm-cluster",
    receipt: {
      rows: [
        { k: "Provision", v: "40 Terraform resources plus the cluster stack: VPC, 1.2 TiB FSx Lustre with two S3 data repository associations, slurmdbd on RDS, private head node reached over SSM" },
        { k: "Scaled", v: "Both queues at MinCount 0, compute provisioned on demand and reclaimed 5 minutes after the queue drained" },
        { k: "Measured", v: "Communication fraction 17.5% over ENA against 0.8% over EFA, same binary and grid and rank count, checksum 1.073498e+07 on both" },
        { k: "Honest result", v: "Wall clock got worse, 18.8s to 21.0s, because c5n cores are slower than c6i, which is why the comparison is reported on communication fraction" },
        { k: "Refused", v: "An oversized job rejected at submit with QOSMaxWallDurationPerJobLimit, after the QoS was given DenyOnLimit" },
        { k: "Live fixes", v: "11 defects found on first contact with AWS, including jobs dying on WTERMSIG 53 from an unwritable output path and EFA aborting on FI_EFA_USE_DEVICE_RDMA" },
        { k: "Corrected claim", v: "AccountingStorageEnforce defaults to none, so the QoS ceiling was decoration and the demo's own narration was wrong until it was enforced" },
        { k: "Teardown", v: "40 destroyed, then state, instances, FSx, RDS, CloudFormation, and EIPs each verified empty" },
      ],
      total: { k: "Total cost", v: "About $5" },
    },
  },
  {
    slug: "gpu-platform",
    num: "35",
    title: "GPU Scheduling",
    titleOut: "and FinOps (AWS)",
    category: "AWS \u00b7 GPU \u00b7 Platform \u00b7 FinOps",
    lede: "The gauge on every GPU dashboard reported a card 100 percent utilized. Occupancy on the same card at the same moment was 45.82 percent, and of the $0.031017 that interval cost, $0.016805 bought no computation. Measuring that gap is the whole point of the project, and it had never once worked, because the metric it depends on is not one the exporter ships by default.",
    meta: [
      { k: "Role", v: "Platform / FinOps" },
      { k: "Cloud", v: "AWS" },
      { k: "Cluster", v: "EKS 1.31, Karpenter GPU NodePool, spot" },
      { k: "Resources", v: "111 across three apply stages" },
      { k: "Cost", v: "About $8 for build, demo, and teardown" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "GPU fleets are the most expensive compute most organizations rent, and the standard measure of whether that money is working is a utilization percentage that does not mean what its name suggests. DCGM_FI_DEV_GPU_UTIL reports the fraction of time at least one kernel was resident on the device. It says nothing about how much of the device was working.",
          "A single small kernel looping on one streaming multiprocessor pins that gauge at 100 percent while the rest of the card sits idle. Fleets therefore look saturated and are mostly wasted, and every dashboard built on that number agrees with itself. The question worth answering is not whether the cards are busy, it is whether the spend bought any computation.",
        ],
      },
      {
        num: "/02",
        heading: "Why the scheduling half has to exist first",
        paragraphs: [
          "Cost attribution on an idle cluster is arithmetic. To measure anything you need real multi-tenant contention, so Karpenter provisions GPU nodes from zero on demand and gives them back, and Kueue admits work against a per-tenant nominal quota rather than letting the scheduler oversubscribe hardware that cannot be oversubscribed.",
          "The quota has to agree with the hardware or the whole thing is theatre. G and VT service quotas are counted in vCPUs and are zero by default on a fresh account in every region. The granted eight vCPUs buy either two g4dn.xlarge at one card each or one g4dn.2xlarge at one card, so the NodePool pins vCPU size as well as GPU count. Without that pin Karpenter is free to take the larger instance on price, spend the entire budget on a single GPU, and leave Kueue admitting two workloads for hardware that can only ever run one.",
          "Preemption is the part that separates a queue from a list. A high-priority job evicts a low-priority one and the victim returns to the queue rather than dying, which is only observable against a queue that is actually full, and is the reason the demo refills the queue itself rather than assuming the previous act left work running.",
        ],
      },
      {
        num: "/03",
        heading: "The metric that was never there",
        paragraphs: [
          "The collector queries DCGM_FI_PROF_SM_ACTIVE, the profiling counter for the fraction of streaming multiprocessors with at least one warp resident. That is the number that distinguishes a genuinely loaded card from one holding a single trivial kernel, and choosing it over the driver gauge is the central design decision of the project.",
          "It is not in dcgm-exporter's default metric set. The exporter ships GR_ENGINE_ACTIVE, DRAM_ACTIVE and PIPE_TENSOR_ACTIVE, and not SM_ACTIVE. So the collector queried a series that did not exist, logged that it had no samples yet once a minute, wrote no cost records, and left the reaper with nothing to decide on. Nothing errored. The log line reads exactly like a node that has not finished starting, which is what makes it survive a casual look at a running cluster.",
          "The fix is a metrics ConfigMap supplied by Terraform rather than a change to what the collector measures, because the collector was right. The first attempt at that file failed loudly on a comma inside a description field, which is the failure mode you want: the original defect was invisible for as long as anyone cared to watch, and the replacement crashed the pod in seconds.",
        ],
      },
      {
        num: "/04",
        heading: "The measurement",
        paragraphs: [
          "One sample of a g6e.xlarge spot node running a real CUDA load, taken from the cost table rather than from a dashboard: DCGM_FI_DEV_GPU_UTIL 100 percent, DCGM_FI_PROF_SM_ACTIVE 45.82 percent, interval cost $0.031017, of which $0.016805 is attributed to idle silicon. Both numbers are recorded on every sample so the gap is visible in the data rather than asserted here.",
          "Rates come from the Pricing API for on-demand and spot price history for spot, and quantity from observed instance-seconds. Cost Explorer cannot do this job: it reports at daily granularity and lags 8 to 24 hours, so a three-hour GPU demo never appears in it while the demo is running, and accelerators go idle for minutes at a time, which is far below the smallest unit it can see.",
          "The wasted figure is deliberately a linear function of occupancy, and it is a ranking, not an accounting figure. You rent the whole card either way; fractional occupancy does not map to fractional dollars in any rigorous sense. It orders nodes by how much of their cost is not doing work, which is the decision the reaper needs and the one a finance report cannot make.",
        ],
      },
      {
        num: "/05",
        heading: "Twenty defects, and the half that mattered more",
        paragraphs: [
          "Nothing in the repository had ever run against AWS. Ten defects made deployment outright impossible: the kubectl provider validates its configuration at plan time rather than deferring like the kubernetes and helm providers, so a fresh apply died before creating anything; a for_each iterated one resource to build another, which requires keys that cannot be known until apply; the Kueue chart pinned a version registry.k8s.io has since pruned; and every GPU workload ran a profiling tool that refuses to start unless its build CUDA version matches the driver's, exiting 253 on the current NVIDIA AMI without doing any work.",
          "Two were quiet in a way worth naming. Targeting the EKS module in a staged apply does not pull in the NAT gateway or the private route tables, because the cluster does not depend on them, so nodes booted with no egress, never registered, and the node group sat in CREATING for the full timeout with an empty health issues list. And AWSServiceRoleForEC2Spot does not exist on a fresh account, where Karpenter does not raise an error but silently launches on-demand instead, which voids both the spot savings the project measures and the interruption demo entirely.",
          "The other half were worse, because they were the tests. Every demo act asserted something adjacent to its claim rather than the claim itself. Act one waited for a node to reach Ready and never looked at the workload, so it passed against a cluster where the node came up, advertised its card, and every job on it died instantly. Act three filtered events for a reason string Kueue no longer emits, so its table was always empty. Act four compared a node that had no GPU and passed in one second with an after state identical to its before. Act six printed twenty lines of a collector saying it had no data and called that a demonstration.",
          "The last one is the one that would have cost money. make destroy never passed a required variable, so it deleted the GPU node claims, died, and left an EKS cluster and its GPU nodes running while printing what looks like an ordinary teardown hiccup.",
        ],
      },
      {
        num: "/06",
        heading: "Outcome",
        paragraphs: [
          "All six acts pass against real hardware, and each now fails if the thing it claims is not happening. Cold start to a Ready spot GPU node in 47 seconds with the workload running 41 seconds later, quota admitting two of twelve with both running concurrently across tenants and the rest queued, a real preemption with the victim requeued, time-slicing taking one physical card to four schedulable replicas, and a FIS-driven spot interruption that Karpenter cordoned in 14 seconds through the interruption queue rather than a hard kill.",
          "Then destroyed and verified empty rather than assumed: no clusters, instances, VPCs, NAT gateways, elastic IPs, queues or experiment templates. A leaked VPC-CNI interface from a terminated node held the subnet and had to be removed by hand, which is now documented along with a resume path for a teardown that dies partway, since the Kubernetes providers cannot configure themselves once the cluster has left state.",
        ],
      },
    ],
    stack: [
      "Amazon EKS",
      "Karpenter",
      "Kueue",
      "NVIDIA GPU Operator",
      "DCGM",
      "Prometheus",
      "EC2 Spot",
      "Fault Injection Simulator",
      "DynamoDB",
      "Terraform",
    ],
    repo: "https://github.com/jordann6/gpu-platform",
    receipt: {
      rows: [
        { k: "Provisioned", v: "111 resources across three apply stages: VPC with NAT, EKS 1.31, Karpenter GPU NodePool on spot, GPU Operator, Kueue, Prometheus, FinOps collector on DynamoDB" },
        { k: "Scaled", v: "Spot GPU node from zero to Ready in 47s, workload running 41s later, reclaimed automatically when the queue drained" },
        { k: "Measured", v: "GPU_UTIL 100% against SM_ACTIVE 45.82% on the same card at the same moment, $0.016805 of $0.031017 attributed to idle silicon" },
        { k: "Queued", v: "2 of 12 admitted to quota with both running concurrently across two tenants, the rest queued rather than oversubscribed" },
        { k: "Preempted", v: "A high-priority job evicted a low-priority one, which requeued rather than dying" },
        { k: "Interrupted", v: "A real FIS spot interruption cordoned in 14s via CordonAndDrain through Karpenter's interruption queue, not a TerminateInstances call" },
        { k: "Live fixes", v: "20 defects on first contact with AWS: 10 blocked deployment, 10 were demo acts passing while proving nothing" },
        { k: "Corrected claim", v: "SM_ACTIVE is not in dcgm-exporter's default metric set, so the cost attribution this project is built on had never recorded a single sample" },
        { k: "Teardown", v: "Destroyed and verified empty; a leaked VPC-CNI ENI held the subnet and is now documented with a resume path" },
      ],
      total: { k: "Total cost", v: "About $8" },
    },
  },
  {
    slug: "multi-vendor-firewalls",
    num: "37",
    title: "Multi-Vendor",
    titleOut: "Firewalls as Code (Cisco · Palo Alto · Fortinet)",
    category: "Azure · Platform",
    lede: "Network security vendors keep showing up in cloud and platform roles because most enterprises are hybrid, and the firewall layer is where cloud meets the corporate network. So rather than clicked-through labs, Cisco, Palo Alto, and Fortinet got folded into three existing portfolio projects as code. The Palo Alto and FortiGate perimeters were deployed against real Azure, and the first live deploy is the part worth reading: six distinct defects and a hard ten-vCPU regional cap that means an eight-vCPU VM-Series and a FortiGate can never be powered on at once.",
    meta: [
      { k: "Role", v: "Cloud / Platform Eng" },
      { k: "Cloud", v: "Azure" },
      { k: "Vendors", v: "Cisco Meraki, Palo Alto, Fortinet" },
      { k: "IaC", v: "Terraform, panos provider, Packer" },
      { k: "Cost", v: "A few dollars, deployed and destroyed same day" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Why these vendors, and why as code",
        paragraphs: [
          "Cisco, Palo Alto, and Fortinet show up constantly in cloud and platform roles because most enterprises run hybrid, and the SD-WAN, next-generation firewall, and network-virtual-appliance layer is exactly where the cloud meets the existing corporate network. The valuable positioning is not knowing a vendor console, it is being able to deploy and manage network security appliances as code across clouds, and to say where a vendor firewall sits next to native controls like NSGs and Security Groups.",
          "So each vendor was folded into a project that already existed rather than built as a standalone toy. Cisco went into a Python CLI as a Meraki client, Palo Alto went in front of a hardened jump host, and Fortinet went into a landing-zone hub. Each is opt-in, so the base projects still deploy cheaply, and each treats the appliance the same way as any other cloud resource: declared in Terraform, reviewed as a diff, torn down clean.",
        ],
      },
      {
        num: "/02",
        heading: "Cisco: Meraki as an API you version",
        paragraphs: [
          "The Cisco slice is a read-only Meraki Dashboard client added to the DevOps automation CLI as a meraki subcommand. It lists organizations, networks, and the device inventory, and exports that inventory to JSON or CSV so two snapshots can be diffed over time as a drift-detection starting point. It uses only the Python standard library, no third-party HTTP dependency, matching the rest of the suite, and reads its key from the environment so nothing is committed.",
          "It is meant to run against the Cisco DevNet always-on read-only sandbox, which is free and needs no hardware. Worth an honest note: the API key Cisco publishes for that sandbox has been rotated and now returns an invalid-key error, so the live run needs a current DevNet sandbox key. The client itself is covered by offline unit tests that monkeypatch urllib, so it is verified without a network or a key at all.",
        ],
      },
      {
        num: "/03",
        heading: "Palo Alto: a VM-Series in front of the jump host",
        paragraphs: [
          "The hardened jump host in azure-vm-hardening sat behind an internet-deny NSG. The Palo Alto layer puts a VM-Series next-generation firewall in front of it with three interfaces, management, untrust, and trust, and a user-defined route that forces the jump host's default route through the firewall trust IP, with the NSG kept underneath as defense in depth. The appliance is not up during the infrastructure apply, so its security posture lives in a separate Terraform root module that runs against the booted firewall through the official panos provider and sets trust and untrust zones plus a least-privilege egress policy: permit DNS and updates, deny the rest, log both.",
          "Deployed live, the VM-Series came up with all three interfaces and the jump host's route table confirmed the default route 0.0.0.0/0 pointing at the firewall trust IP as a VirtualAppliance next hop, so egress is genuinely forced through the firewall rather than merely asserted.",
        ],
      },
      {
        num: "/04",
        heading: "Fortinet: a FortiGate NVA in the landing-zone hub",
        paragraphs: [
          "Enterprises route spoke egress through a network virtual appliance in the hub, so the Fortinet layer adds a FortiGate-VM to the azure-landing-zone hub in its own untrust and trust subnets, then attaches route tables to both spoke workload subnets forcing their default egress through the FortiGate trust interface. All north-south traffic from either spoke passes one inspected chokepoint.",
          "The placement carries a real constraint that is easy to get wrong: a third-party NVA cannot live in AzureFirewallSubnet, which is reserved for the Azure Firewall managed service, so the FortiGate gets dedicated subnets, the same reserved-subnet discipline this portfolio already applies to Bastion. Deployed live, the FortiGate drew a public IP on untrust and both spoke route tables confirmed the 0.0.0.0/0 route to the FortiGate trust IP.",
        ],
      },
      {
        num: "/05",
        heading: "What the first live deploy actually cost",
        paragraphs: [
          "Nothing in the firewall paths had run against Azure before. Six distinct defects surfaced on first contact and are now baked into the defaults. The jump host's managed-image path rejects ed25519 keys and only accepts RSA. The Palo Alto-listed Dv2 size had a quota of two cores; the next size was capacity-restricted in the region; the Gen1 byol image would not boot the only available Gen2 sizes, which needed the byol-gen2 image; and a four-vCPU size allows only two NICs while the VM-Series needs three, forcing an eight-vCPU size. On the landing zone, two policy assignments returned a 403 on a mid-flight RBAC read at the new management-group scope, so they were created in Azure but missing from state and had to be imported to reconcile.",
          "The last wall is the interesting one. The subscription has a hard ten-vCPU regional cap, and an eight-vCPU VM-Series plus a two-vCPU FortiGate plus the one-vCPU jump host is eleven. The two firewalls physically cannot be powered on at once here, so they were proven sequentially: the FortiGate verified live and its evidence captured, then removed to free the cores, then the VM-Series brought fully up and verified, which is honest about the constraint rather than pretending both ran together.",
        ],
      },
      {
        num: "/06",
        heading: "Outcome",
        paragraphs: [
          "Both Azure firewalls deployed against real Azure and verified live, with the route tables proving egress is forced through each appliance, then torn down clean with regional vCPU usage back to zero and every resource group removed. The Cisco client ships tested offline. All three integrations are committed and public, and the deploy-time corrections, RSA over ed25519, the Gen2 image, the eight-vCPU three-NIC sizing, live in the Terraform defaults and the READMEs so the next run succeeds first try.",
        ],
      },
    ],
    stack: [
      "Palo Alto VM-Series",
      "FortiGate-VM",
      "Cisco Meraki API",
      "panos provider",
      "Azure NVA / UDR",
      "Terraform",
      "Packer",
      "Python",
    ],
    repo: "https://github.com/jordann6/azure-vm-hardening",
    receipt: {
      rows: [
        { k: "Cisco", v: "Read-only Meraki Dashboard client (stdlib only): orgs, networks, inventory, JSON/CSV export; 6 offline unit tests passing" },
        { k: "Palo Alto", v: "VM-Series NGFW deployed live in front of the jump host with mgmt/untrust/trust NICs; least-privilege egress policy as code via the panos provider" },
        { k: "Fortinet", v: "FortiGate-VM deployed live as a hub NVA; both spoke workload subnets routed 0.0.0.0/0 through the FortiGate trust IP" },
        { k: "Proven", v: "Both firewalls' route tables confirmed default egress forced through the appliance as a VirtualAppliance next hop, not asserted" },
        { k: "Live fixes", v: "6 defects on first Azure contact: ed25519 vs RSA key, Dv2 quota, capacity-restricted size, Gen1 vs Gen2 image, 2 vs 4 NIC ceiling, plus a 403 policy-assignment import" },
        { k: "Quota wall", v: "10-vCPU regional cap cannot hold an 8-vCPU VM-Series and the FortiGate together, so the two were proven sequentially" },
        { k: "Teardown", v: "Both destroyed clean; regional vCPU back to 0/10, all project resource groups removed" },
      ],
      total: { k: "Total cost", v: "A few dollars" },
    },
  },
  {
    slug: "multi-cloud-developer-platform",
    num: "39",
    title: "Multi-Cloud Developer",
    titleOut: "Platform",
    category: "AWS · Azure · GCP · Platform",
    lede: "One internal developer platform over three clouds: a developer runs a Backstage template and gets a repository, a pipeline, cloud infrastructure, and a catalog entry through reviewed pull requests, on whichever cloud their team runs, with no long-lived credential anywhere in the platform.",
    meta: [
      {
        k: "Role",
        v: "Platform Eng",
      },
      {
        k: "Clouds",
        v: "AWS · Azure · GCP",
      },
      {
        k: "Control plane",
        v: "K3s + Crossplane v2",
      },
      {
        k: "Decisions",
        v: "24 ADRs",
      },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: ["Teams that live on different clouds usually get three different platforms, three request processes, and three sets of controls. The goal was one paved road: the same request, the same review, and the same guarantees whether the team runs on AWS, Azure, or GCP.", "A multi-cloud API is only honest if it records where the clouds refuse to look alike, so every leak in the abstraction was written down as it was found rather than hidden in a Composition."],
      },
      {
        num: "/02",
        heading: "Approach",
        bullets: ["Two cloud-agnostic APIs, Database and WebService, exposing intent only: t-shirt sizes, a platform region, visibility, a digest-pinned image, and cost attribution. SKUs, subnets, and load balancers never appear in the API.", "One Crossplane Composition per cloud per type. The cloud comes from the team's catalog Group, not a form field, so the developer's request reads the same everywhere.", "Change only through Git: templates open pull requests, Argo CD syncs main, and a Kyverno policy admits claims only from Argo and Crossplane, so nobody applies infrastructure by hand.", "Ten Kyverno ValidatingPolicies, each annotated with the SOC 2 and CIS controls it implements and each with a CLI test suite in CI, check composed resources as well as requests, so a Composition bug cannot produce a public database either.", "Keyless identity end to end: K3s publishes its own OIDC discovery document and keys through private S3 and CloudFront, and AWS IAM, an Azure managed identity, and a GCP Workload Identity pool all trust it.", "Repository and pipeline scaffolding on two GitHub Apps in a dedicated organization: the service template creates a branch-protected repository whose CI publishes a two-architecture image to ECR Public through GitHub OIDC, and a deploy template promotes each built digest by pull request.", "Hourly-billed pieces (the AWS ALB and endpoints, the Azure Container Apps environment) are per-session modules, applied for a demo and destroyed after."],
      },
      {
        num: "/03",
        heading: "Architecture",
        paragraphs: ["The control plane is K3s in a small VM running Backstage, Argo CD, Crossplane v2, and Kyverno. Each cloud has one private network created once in Terraform; claims attach to it and never create their own VPC or NAT.", "A Database claim becomes RDS PostgreSQL, Cloud SQL, or Postgres Flexible Server and always returns the same six-key connection Secret. A WebService claim becomes ECS Fargate on ARM64 behind a shared HTTPS ALB, Cloud Run, or Container Apps, and always reports its HTTPS URL. Images come from ECR Public by digest through an ECR pull-through cache, an Artifact Registry remote repository, or an ACR cache rule, with no registry credential anywhere."],
      },
      {
        num: "/04",
        heading: "What the live runs broke",
        bullets: ["A service switched to internal on AWS stayed reachable from the internet while reporting Ready, because a refused update keeps the old state. The Composition now fails closed and admission refuses the request.", "An ECS task definition revision cannot be edited, so a new image never reached AWS while the XR said Ready. The task definition is now named by a hash of its contents, and the XR stays not Ready until ECS runs the new revision.", "Reference selectors failed three ways on AWS: across providers, after a deploy, and inside a list that was replaced at deletion. Every reference in the AWS Composition is now an ARN read from the observed resource.", "Policies on composed resources denied correctly but produced no PolicyReports, because the reports controller could not resolve a wildcard API version.", "Cloud Run sends empty resource attributes to IAM, so a name-scoped condition could never match; Azure RBAC cannot scope by name at all. Scope moved to the project, the resource group, and admission.", "The IAM simulator allowed a bearer-token condition the real ECR Public login does not satisfy, a reminder that the simulator evaluates only the keys it is handed."],
      },
      {
        num: "/05",
        heading: "Outcome",
        paragraphs: ["Every path was proven live through GitOps on all three clouds: databases and web services from the portal, the repository and pipeline scaffolding with a first CI run that published a two-architecture image, and deploys by digest. On AWS one service took three image changes and a size change in a row, each rolling out with the managed resources in sync throughout, and deleting a claim by git removed every cloud resource with no manual step.", "Everything was then torn down. Between demos the platform costs about fifty cents a month, and the 24 ADRs record each decision, each leak, and what was traded off."],
      },
    ],
    stack: ["Crossplane v2", "Argo CD", "Kyverno", "Backstage", "K3s", "GitHub Apps", "OIDC federation", "ECR Public", "ECS Fargate", "Cloud Run", "Container Apps", "RDS", "Cloud SQL", "Postgres Flexible Server", "Terraform", "GitOps"],
    repo: "https://github.com/jordann6/idp-platform",
    receipt: {
      rows: [
        {
          k: "Provision",
          v: "K3s control plane; per-cloud Terraform bootstrap: OIDC issuer, federated identities, private networks, budgets; per-session ALB and Container Apps environment",
        },
        {
          k: "Demo",
          v: "Database and WebService claims Ready on AWS, GCP, and Azure from Backstage pull requests; scaffolded repositories published amd64 and arm64 images to ECR Public by OIDC",
        },
        {
          k: "Deploys",
          v: "AWS service moved through task definition revisions 1 to 4 (three images, one size change), managed resources Synced throughout",
        },
        {
          k: "Policy",
          v: "10 Kyverno ValidatingPolicies with CLI suites in CI; live denials for public databases, untagged resources, manual applies, and internal visibility on AWS",
        },
        {
          k: "Destroy",
          v: "Claims removed by git with one prune sync; per-session modules destroyed; all three clouds verified back to the standing footprint",
        },
      ],
      total: {
        k: "Lifecycle",
        v: "Deploy · Demo · Destroy",
      },
    },
  },
  {
    slug: "aws-landing-zone",
    num: "40",
    title: "AWS",
    titleOut: "Landing Zone",
    category: "AWS · Platform · Governance",
    lede: "A multi-account AWS organization built as code to parity with the Azure and GCP zones: inherited SCP guardrails, an immutable org audit trail, one inspected path to the internet, a central monitoring account, and a private EKS plus Multi-AZ PostgreSQL paved road. Deployed live, verified, and the hourly layers destroyed with the foundation kept. A compute baseline then baked a STIG plus CIS golden AMI and proved a private, SSM-only management instance live. The hourly layers now build and tear down through a gated CI pipeline, proven live on the full stack, and the organization is checked daily for drift. Standing uptime, backup, and remediation controls were proven by breaking them, real CPU load included. A review against an enterprise reference architecture then closed the gaps it found, with SCPs moved to the root, Suspended and Deployments OUs, a WAF-protected ingress edge, and AWS Config in every account, each proven live. A FinOps and detection pass then added a cost account with a CUR 2.0 export, a Sandbox budget action that attaches a deny SCP, and an IAM-authenticated cost dashboard, moved forensics into its own account, put Security Hub under one central policy, and added a locked backup vault with an organization backup policy, each proven live except the first cost reconciliation, which is still open.",
    meta: [
      { k: "Role", v: "Cloud / Platform" },
      { k: "Cloud", v: "AWS" },
      { k: "Roots", v: "15, split by lifecycle" },
      { k: "Accounts", v: "10 members, 11 OUs" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "A landing zone has to settle two things before any workload arrives: what every account inherits, and how anything leaves the network. This one settles them with a persistent multi-account organization whose guardrails are inherited from the OUs, audit and security controls centralized outside the accounts they watch, and an inspected private network that is the only way a workload reaches the internet.",
          "The reference workload on top is private EKS and Multi-AZ PostgreSQL. Its job is to prove the zone can host a real workload tier, not to run an application. Application integration is outside the completion scope, and the write-up keeps that line visible.",
        ],
      },
      {
        num: "/02",
        heading: "Roots split by how long they live",
        bullets: [
          "accounts is permanent: the organization, OUs, ten member accounts, SCPs, the tag policy, and RAM sharing. Every account carries close_on_deletion false and prevent_destroy, because a closed account sits SUSPENDED for 90 days holding org quota and its email alias, and the next deploy collides with it. Idle accounts cost nothing.",
          "governance and observability are nearly free and stay up: the audit trail, detective services, identity, budgets, and the monitoring plane.",
          "network, workload, and delivery are the hourly layers. They apply and destroy on their own, delivery and workload before network, so the expensive tiers exist only for a demo. compute, the incident responder, and the us-west-2 standby ride with them.",
          "uptime, backup-verify, and remediation are small standing controls that stay up, and incident holds the forensics roles, the alarm reader, and the n8n image mirror.",
          "bootstrap holds the CI OIDC roles and the dedicated state backend, and secrets holds the scanner's metadata-only roles at no cost; both stay up.",
          "Moving the org into its own root was done live with import and removed blocks: 28 resources adopted, zero added, zero destroyed, and both roots re-planned to no changes.",
        ],
      },
      {
        num: "/03",
        heading: "Guardrails a workload cannot turn off",
        bullets: [
          "SCPs deny root use, leaving the organization, unapproved regions, public or unencrypted S3, and disabling GuardDuty, Config, or CloudTrail. The organization-wide ones sit at the root and the region and encryption rules on the OUs. The management account is SCP-exempt by design, so its root hardening is a separate step: a strict password policy and an EventBridge alarm on any root sign-in.",
          "An organization CloudTrail writes to a KMS-encrypted, GOVERNANCE-mode Object Lock bucket in log-archive, with log-file validation, so the record of what happened is safe from the account that did it.",
          "GuardDuty, Macie, Detective, Inspector, AWS Config, and Security Hub are delegated to the security account, with Security Hub under one central configuration policy covering CIS 3.0, CIS 1.4.0 and the Foundational standard, so security operations run outside the account that can change the org.",
          "People sign in through IAM Identity Center personas (admin, platform engineer, junior engineer, manager, FinOps, security, break-glass) with permission boundaries and short sessions. No persona has standing write in prod; a prod change is a one-hour admin elevation, backed in CI by the reviewer-gated apply.",
          "The SCPs are checked before they reach the API too. On every pull request, OPA reads the accounts root and the SCP documents and fails a change that would put a sixth SCP on a root or OU, drop a required SCP from the root, take IAM, STS, Organizations or Support out of the region lockdown's exemptions, vend an account into the Suspended OU, or remove the CloudTrail tamper statement. Terraform would plan every one of those cleanly. A self-test breaks a copy of the real organization seven ways and requires the exact rule that catches each.",
        ],
      },
      {
        num: "/04",
        heading: "One inspected path out, one place to look",
        paragraphs: [
          "The network account shares a Transit Gateway to the org over RAM with explicit attachment acceptance. Separate spoke and inspection route tables force egress and its return through AWS Network Firewall with a default-deny domain allowlist, then NAT, and the allowlist defaults to AWS and Cognito domains. The demo inspection path runs in one availability zone, which is a cost choice and not a production availability design. Admin access is SSM over interface endpoints rather than a bastion.",
          "Shared-services is a CloudWatch OAM monitoring account with prod and network linked into it, so alarms live where no workload team can change them while the data stays in the account that produced it. GuardDuty severity 7 and above and Security Hub HIGH and CRITICAL findings route to one topic, and five cross-account alarms (RDS CPU and storage, EKS failed nodes, firewall drops, failed backups) route to another.",
        ],
      },
      {
        num: "/05",
        heading: "The paved road on top",
        bullets: [
          "A private prod VPC with no internet gateway or NAT of its own. Its only way out is the Transit Gateway to the hub firewall.",
          "EKS with a private API endpoint, KMS-encrypted secrets, IRSA, and two AL2023 managed nodes, plus the account's own interface endpoints, including ECR, STS, EKS, Logs, SSM, and Secrets Manager, and S3 and DynamoDB gateway endpoints.",
          "PostgreSQL on RDS, Multi-AZ, encrypted, private, with an RDS-managed secret so no password lands in state. Only the app tier security group reaches 5432, backed by a data-subnet NACL.",
          "Daily AWS Backup into a Vault Lock vault, with cross-region copy held off until a destination region is approved. An ECR supply chain with immutable tags, scan on push, a pull-through cache, and Inspector, plus an on-demand Image Builder pipeline; the demo nodes ran the standard AL2023 EKS image.",
        ],
      },
      {
        num: "/06",
        heading: "What the live apply found",
        bullets: [
          "CreateTrail failed with InsufficientEncryptionPolicyException. kms:DescribeKey sat under a kms:EncryptionContext condition, and DescribeKey carries no context, so it moved into its own statement.",
          "Root-activity alerts were not arriving. EventBridge and CloudWatch cannot publish to a topic under the AWS-managed aws/sns key, so every alert topic now has its own customer-managed key granting only the service that publishes to it.",
          "The tag policy was rejected as malformed because rds:db does not support enforcement. CostCenter is enforced on the types that do and still evaluated for compliance on RDS.",
          "New OAM links return Forbidden for about 3.7 minutes, so the alarms wait on them. On teardown, disabling Inspector timed out after 84 of 85 workload resources were gone, and a reviewed Inspector-only recovery removed the last one.",
        ],
      },
      {
        num: "/07",
        heading: "Verified, then torn down",
        paragraphs: [
          "Before teardown, live checks confirmed Network Firewall READY and IN_SYNC, both RAM associations ASSOCIATED, prod seeing the shared Transit Gateway with egress routed through inspection, EKS 1.35 with both nodes ACTIVE, and PostgreSQL 16.14 private, encrypted, and Multi-AZ. The observability suite raised a GuardDuty sample finding and confirmed its publish, saw 15 prod and 9 network metrics from the monitoring account, and forced an alarm to confirm its action fired.",
          "Those checks prove infrastructure state and routing, not application traffic, and the write-up says so: a forced RDS failover and an end-to-end firewall traffic test were not run in that first session (the failover was proven later, below). Workload and network were then destroyed, and live API checks confirmed zero EKS, RDS, endpoints, NAT gateways, Transit Gateways, and firewalls, with every account still ACTIVE, the trail logging, and the monitoring plane in place.",
        ],
      },
      {
        num: "/08",
        heading: "Compute baseline, proven live",
        paragraphs: [
          "Preventive guardrails went to the Sandbox OU first: SCPs that require IMDSv2 and encrypted EBS, plus an EC2 declarative policy that enforces IMDS defaults, blocks public AMI sharing, and allows only Amazon AL2023 and the prod account's golden AMIs. Promotion to the Workloads OU was its own reviewed change. The EKS node image is Amazon-owned but named outside the AL2023 pattern, so the sandbox rule would have hidden it and stalled the node group; the Workloads policy adds that pattern and ran in audit mode until prod reported the node image allowed and an Ubuntu control blocked. Twenty live dry-run checks across sandbox and prod prove each control denies. Prod gets a dedicated EBS CMK as the account default, an IMDSv2 hop-1 default, and SSM patching with a custom AL2023 baseline.",
          "An Image Builder pipeline in a private subnet layers Amazon's STIG medium component and the same cis_baseline Ansible role the Azure and GCP zones bake, staged offline in S3, then boots a second instance from the new AMI and runs the role's check script after a reboot. The first bakes found what no static gate could: STIG's sysctl file sorted after the role's and won at boot, and STIG re-added audit rules the role already loads, so the kernel rejected the duplicates and the rules never went immutable, an error STIG's own reload discards. A reconcile step now lets the role win both overlaps and fails the build on any rule it cannot explain.",
          "The golden AMI passed every hardening check after a reboot. A t3.micro management instance with no public IP, no key pair, and no inbound rules then passed 17 of 17 live checks, including the guest checks fetched from the pinned role tag over SSM Run Command and a patch scan against the prod baseline. Everything was destroyed the same session, golden AMIs and snapshots included, for about three dollars.",
        ],
      },
      {
        num: "/09",
        heading: "A secrets scanner that cannot read a secret",
        paragraphs: [
          "The secrets-lifecycle scanner runs in the security account, not management, because management is SCP-exempt and should hold only org-level resources. A secrets root gives it one role in every member account that trusts only the exact scanner role inside the organization, allows inventory and version metadata, and explicitly denies GetSecretValue, BatchGetSecretValue, every parameter read, and kms:Decrypt. Age comes from the current version's creation date, so a renewed key is not flagged, and a second alarm fires when no scan completes, so an AccessDenied can never look healthy. Its dashboard lists secret names and their readers, so it stays private; the demo build served it publicly and that became opt-in.",
          "The first live scan returned zero, which proves nothing on its own. CloudTrail showed the scanner's AssumeRole into all seven target accounts, and a positive control closed the gap: an empty secret created in sandbox was inventoried on the next scan, SecretsNeedingAttention went to 1, and the age alarm moved to ALARM and published to its encrypted topic a minute later. The policy simulator confirms the value reads are explicit denies on the deployed roles.",
        ],
      },
      {
        num: "/10",
        heading: "Incident response, with the bugs it found",
        paragraphs: [
          "Two earlier projects run here as landing-zone controls. The forensics runbook sits in its own forensics account as a standing control: a GuardDuty finding crosses an account bus, isolates the instance, captures an encrypted snapshot under the evidence key, writes a manifest, and revokes old sessions. The n8n responder is an hourly layer in the prod VPC with no internet route; a forced alarm went through SQS to n8n, remediated three times, and failed RDS over in about 35 seconds with an empty dead-letter queue. A control run with the alarm forced to OK triggered nothing.",
          "The live run found two real bugs. The evidence step ran before the source snapshot finished, so the first drill contained the instance and then failed at evidence; a retry on SnapshotNotReady fixed it. And the SCP that requires encrypted EBS also denies turning default encryption off, so one resource could never be destroyed; it was dropped because the declarative policy already owns that setting. The incident summary moved to Amazon Nova Lite on the in-region Bedrock endpoint, because Claude was refused on one endpoint and needed a cross-region profile the region SCP denies on the other. A later run proved it live: a forced standing uptime alarm got a Nova summary and one notice, and the runbook took no action.",
        ],
      },
      {
        num: "/11",
        heading: "A warm standby in us-west-2",
        paragraphs: [
          "The region-lockdown SCP allows only us-east-1, so opening a second region took two statements: allow us-west-2, then deny it to every account except prod. A multi-region KMS key encrypts a cross-region RDS replica and the replicated secret. Route 53 health checks shift traffic first; a separate Lambda in the standby region promotes the replica when the alarm crosses regions, because DNS failover and database promotion run on different clocks.",
          "Eight of eight live checks passed, including replication, a 409 on writes while the standby was a replica, the DNS flip, promotion, and a write accepted afterward. All 75 resources were destroyed. Closing the region again blocked the verification calls, so the us-west-2 teardown rests on Terraform's own destroy rather than a live listing, and the write-up says so. The full second hub was designed and priced at about eight to ten dollars a run, and not built.",
        ],
      },
      {
        num: "/12",
        heading: "The infrastructure gets a pipeline too",
        paragraphs: [
          "Until now every apply and destroy of the hourly layers ran from an operator laptop. Now network, workload, and delivery plan on every pull request with a read-only role, apply on merge behind a reviewer-gated environment, and destroy only from a gated dispatch. Plan and apply are separate identities in every account: management gha-plan and gha-apply each chain into exactly one matching role in the network and prod accounts, so a pull request can never reach a write role. The OIDC trust had matched the plain repository subject while GitHub now issues an immutable one, so the CI roles could never have been assumed; nothing noticed because nothing credentialed had run.",
          "The gated job replays the exact plan the reviewer approved. Saved plans freeze variables and provider settings, which would replay the read-only role, so an ephemeral ci_stage variable picks the member role per job without entering the plan. Inputs come from upstream state instead of private var files, and a removed block replaces the manual state rm that kept the EBS encryption default alive through every destroy.",
          "The full stack went through it live: 196 resources in about 35 minutes across three gates, then every root planned again, and the run fails unless the second plan is empty, which catches a perpetual diff the day it appears. The gated destroy ran about 20 minutes and checked each root for surviving hourly resources. The first live runs caught two real defects, and both failed safe. The setup-terraform wrapper reports plan exit code 2 as 0, so every apply was skipped and nothing was built. And the hub flow-log role had re-created its own log group after an earlier teardown, so an apply stopped at 47 of 50; the role lost logs:CreateLogGroup, and the group did not come back after the CI destroy.",
          "One control did not hold up: the hourly TTL alarm never fired on schedule while the stack was up, because GitHub delays or drops scheduled runs. It is written down as a best-effort backstop, and the gated destroy is the control that protected the spend.",
          "A gated apply proves the code and the cloud agreed at merge time. It says nothing about a console change made afterward, so the permanent accounts root now gets a daily refresh-only plan with the read-only role. Drift opens one issue naming each changed resource and attribute, never the values, and the next clean run closes it. The proof was a hand edit: the Sandbox OU's Owner tag set to drift-test failed the run and opened an issue listing that OU's tags, and reverting the tag closed it on the next run, about three minutes end to end.",
          "Getting there took two fixes. The first run stopped on a required variable that lives in a gitignored var file, so the shared workflow gained an optional secret, written to the runner's temp directory and passed as a var file. Then the read role could refresh all forty Organizations resources but not the RAM share, whose refresh reads a service-linked role, so it gained iam:GetRole on that one role. Only accounts is checked. The other retained roots reach member accounts through a role the read identity cannot assume, and covering them needs a read role in each account.",
        ],
      },
      {
        num: "/13",
        heading: "Standing controls, proven by breaking them",
        paragraphs: [
          "Three small roots stay up for about five dollars a month. An uptime Lambda in shared-services checks the portfolio site every five minutes and alarms on failure, latency, certificate expiry, or a checker that stops reporting. A retained landing bucket, versioned, KMS-encrypted, and protected by prevent_destroy, has a daily freshness check. In prod, a remediation Lambda reboots an instance whose CPU alarm fires, but only one tagged Monitored, behind a 15-minute cooldown, a three-strikes circuit breaker that pages on-call once, and a conditional write so two invocations cannot both act. It ships in dry run with nothing monitored.",
          "Each claim was proven on its own. The uptime check was pointed at a 404 path, so the site itself never went down, and two failing datapoints raised the alarm and notified the ops topic. An empty bucket raised the freshness alarm. On a disposable prod instance, forced alarms proved the dry run, a real reboot recorded in CloudTrail, the cooldown skip, the untagged skip, and the circuit breaker: three reboots, one page, then silence.",
          "A forced alarm proves the response path, not the trigger, so a second instance burned real CPU through SSM send-command, reached over a public IP behind a security group with no inbound rules. Nothing was forced. Eight minutes later the alarm moved to ALARM on its own from two datapoints at 99.99 percent, and the Lambda answered in dry run in about three seconds: one notice delivered, nothing paged, no state written, no reboot in CloudTrail. The same run showed the success metric counted drills and reboots together, so it now carries a DryRun dimension.",
          "The uptime alarms are notify-only by design, and that was proven too: with the responder up, a forced site-down alarm reached n8n, got a short Amazon Nova Lite summary and one notice, and nothing acted on it. A synthetic heartbeat now writes to the landing bucket every six hours. Its first write was refused by the org's require-encryption SCP because it leaned on the bucket default, so the producer now sends the header explicitly.",
          "Not proven: a real reboot caused by real load, since dry run stayed on. The stale backup alarm was proven last: with the alarm on, the heartbeat was paused for about 41 hours, the daily check read 41.1 against a 30 hour limit, and the alarm raised and notified the ops topic. The prod EC2 policy also refused the first, arm64, proof instance as an unapproved image, which is the guardrail doing its job.",
        ],
      },
      {
        num: "/14",
        heading: "Closing the gaps against a reference architecture",
        paragraphs: [
          "Held against an enterprise AWS reference diagram, the zone matched it on the core and fell short in a few places. The first was the zone's own claim. A code comment said nothing in the org could tamper with the trail, but the CloudTrail deny was attached to Prod alone, and so was the public S3 deny. AWS allows five SCPs on a target and the root already held four, so the trail statements joined the existing detective-services policy instead of becoming a sixth. The S3 policy also denied every change to the account-level public access block, which would have stopped any account from turning it on, so that call is now denied to everyone but the break-glass role. The IAM policy simulator on a dev Identity Center role shows the before and after, with every trail action and the block change moving from allowed to an explicit organization deny while break-glass stays allowed.",
          "The organization and governance roots, where all of that lives, had been applied from a laptop. They now plan on every pull request and apply only behind their own reviewer-gated environment, and the run fails unless a second plan comes back empty. Two lifecycle OUs followed. Suspended carries a deny-all SCP, proven by moving sandbox into it, watching an S3 list fail, and moving it back sixteen seconds later. Deployments is ready for a CI/CD account kept off by quota. The eight accounts became one map with moved blocks, and the gated apply changed nothing, zero added, zero changed, zero destroyed.",
          "An internet-facing edge now sits in two DMZ subnets of the hub. A load balancer answers HTTPS at a jordandesigns.io subdomain with a fixed response and no backend, behind a WAF web ACL with Amazon's IP reputation list, a per-IP rate limit, and the Common and known-bad-input rule groups. Live, a clean request returned 200, while a path traversal, a Log4Shell header, and an empty User-Agent each returned 403, and a burst was cut off by the rate rule after about 180 requests. All 237 log records reached the log-archive bucket from the network account, including real scanners probing for .env files and sources on the IP reputation list, blocked within minutes of the edge going live.",
          "AWS Config had recorded only in the security account, so an aggregator would have listed eight empty accounts. A service-managed StackSet now puts a narrow recorder in every member account, including new ones, and the security account's organization aggregator reports all nine. Our own root SCP protected the old lab recorders the StackSet had to replace, since an account holds one, so the Config statement gained the same break-glass exemption. Firewall Manager is administered from the security account with its org-wide WAF policy written and switched off, because it bills about a hundred dollars per policy per region per month.",
          "The proof session found one more defect. The first gated bring-up with the secret-rotation functions applied 223 resources, then failed the empty second plan. The read-only plan role denied kms:Decrypt everywhere, and Lambda decrypts a function's environment with the caller's permissions, so every plan saw the variables as missing. Decrypt is now allowed only through Lambda, the rerun planned all three roots empty, and the gated destroy plus a sweep of all eight accounts found nothing billable left. Hybrid connectivity and an external identity provider are designed and not built, with Direct Connect primary, VPN failover and on-premises traffic through the same firewall in one ADR, and Entra ID over SAML and SCIM, with break-glass kept outside it, in the access model.",
        ],
      },
      {
        num: "/15",
        heading: "Cost data in its own account",
        paragraphs: [
          "Cost data lands in a dedicated finops account, so reading spend never needs access to anything that runs. The organization's CUR 2.0 export in the management account delivers daily Parquet into a versioned bucket there, and a Glue table with partition projection lets an Athena workgroup query it under a 10 GiB scan cutoff with KMS-encrypted results. The bucket uses SSE-S3 because the Data Exports documentation supports SSE-KMS only after delivery, and the exception is recorded in an ADR. A cost category assigns every dollar to a cost center, using the resource's own CostCenter tag first, then the account's cost center, then an unallocated bucket, and Compute Optimizer and Cost Optimization Hub are delegated to the account.",
          "A Sandbox budget carries an APPLY_SCP_POLICY action that attaches a deny for new spend such as ec2:RunInstances. It targets the Sandbox account. To test it, the limit was lowered to 0.0001 by CLI so the budget was already breached. The action fired in about one second, the SCP attached, and a RunInstances dry run was refused with an explicit deny in that policy. Reversing the action detached it, and the limit went back to 5.",
          "The export is healthy and its first delivery is pending, so the reconciliation of Athena against Cost Explorer has not run and the dashboard shows empty lists until data lands.",
        ],
      },
      {
        num: "/16",
        heading: "A dashboard that was open, and a deploy role that kept saying no",
        paragraphs: [
          "The cost dashboard runs in the finops account as three Lambdas behind an HTTP API, with a DynamoDB table and the Athena queries behind them. Reading its Terraform before the first deploy showed ten routes with no authorizer, which on a public endpoint means anyone could read the spend. Every route now requires AWS_IAM and a guard test fails if one does not. After deploy, an unsigned request returned 403 and a SigV4-signed one returned 200.",
          "The deploy role is least privilege and trusted only through one GitHub environment, which made its permissions the bug. The first dispatch failed at plan on kms:ListAliases. Checking the whole stack with the IAM policy simulator then found 13 gaps, mostly names, since the table, the scheduler group and the API log group are named exactly the prefix and the policy only matched the prefix followed by a dash. The second dispatch failed on kms:DescribeKey, which a pass that tested ListAliases alone had missed. The third got through plan and failed at apply on logs:TagResource, because tagging at creation is checked against the wildcard form of the log group ARN, and on a Lambda concurrency limit of 10 that leaves no room to reserve any. A later dispatch succeeded, and reserved concurrency became an opt-in variable that stays off until the limit is raised.",
          "Each denial cost a pull request and a CI run, so the next check ran a real plan under a session policy built from the deploy policy itself. Against the live policy it failed the way CI had, and against the fix it passed, which is what made it worth trusting. The simulator is blind to tagging on create and denies some calls that work, so it was used to find gaps and not to certify the result.",
        ],
      },
      {
        num: "/17",
        heading: "Forensics in its own account, and detection under one policy",
        paragraphs: [
          "Evidence now lives in a dedicated forensics account (ADR-0011). Findings cross one way, from the security account's SNS topic to a starter Lambda that begins the runbook, and the evidence key and bucket belong to the account that investigates and not to the accounts being investigated. The cutover destroyed the old runbook in the security account, so its evidence bucket was listed first. It held three manifests from earlier drills, and they were archived locally before the bucket was emptied. The live proof started an execution 7 seconds after the finding and finished in about 4 minutes. The victim moved into a quarantine group, a snapshot copy landed under the forensics key, and a manifest was written to the new bucket.",
          "Attack scenarios from the security lab then exposed a gap. A leaked instance credential raises a finding with resource type AccessKey, which carries the instance id inside its instance details, and the starter accepted only Instance, so it skipped the finding. A test now fails on the old code and the starter accepts access-key findings that name an instance. The detection times matter as much as the runbook's. GuardDuty took 247 seconds to flag cryptocurrency DNS activity and 1,319 seconds to flag the credential exfiltration, while the runbook started 6 seconds after the cryptocurrency finding, so the clock that counts is the service's and not ours. An unencrypted volume was refused by the encryption SCP before anything could detect it.",
          "Security Hub had been set to auto-enroll, which only covers accounts created afterward, so its member list held two accounts and eight of the ten existing ones, sandbox included, were never enrolled. CIS 3.0 and the Foundational standard scored the security account and almost nothing else. Central configuration (ADR-0012) fixed that with one baseline policy on the organization root and all-region finding aggregation. The three old per-account standards subscriptions left Terraform state with destroy set to false, so the standards stayed on while ownership passed to the policy.",
        ],
      },
      {
        num: "/18",
        heading: "Cost hygiene and a locked backup vault",
        paragraphs: [
          "A weekly Lambda in prod reports unattached volumes, idle Elastic IPs, old snapshots and long-stopped instances with a monthly estimate. It is report only by construction. Its role holds Describe calls, a publish and key use, with no delete, release, stop or modify action, and a test fails if the source ever contains one. Its first run reported two volumes 32 days old and a temporary Elastic IP, about $3.81 a month, and correctly skipped two younger volumes inside the seven day grace period. The volumes were leftovers from an earlier cluster run. A Config rule now flags log groups kept less than 30 days, and log groups became a recorded type in every account. The pack is single-account today, so only the security account is evaluated until it becomes an organization pack.",
          "An organization backup policy backs up anything in the Prod OU tagged Backup=daily into a locked vault, kept up to 30 days. The vault and its role live in their own small root, because the workload root cannot apply without building the prod VPC. The lock turns permanent after a three day grace period, so the proof had to finish inside it. The organization created its plan and selection in prod, and the scheduled job then ran by itself at 05:00 UTC on two nights, taking a recovery point of a tagged DynamoDB table each time. The newest one was restored to a new table, and all 25 items matched the source exactly. One thing stayed unexplained. A manual StartBackupJob was refused for every caller tried, including an administrator in the management account, with no cause found, so the proof rests on the scheduled jobs and not on a job started by hand.",
        ],
      },
    ],
    stack: ["AWS Organizations", "SCPs", "IAM Identity Center", "CloudTrail", "S3 Object Lock", "GuardDuty", "Security Hub", "AWS Config", "CloudFormation StackSets", "AWS WAF", "Elastic Load Balancing", "Firewall Manager", "Transit Gateway", "Network Firewall", "CloudWatch OAM", "EKS", "RDS PostgreSQL", "AWS Backup", "Athena", "Glue", "AWS Budgets", "API Gateway", "CUR 2.0", "ECR", "EC2 Image Builder", "Systems Manager", "Lambda", "EventBridge", "DynamoDB", "SNS", "SQS", "Amazon Bedrock", "n8n", "Secrets Manager", "Ansible", "Terraform", "GitHub Actions", "Infracost"],
    repo: "https://github.com/jordann6/aws-landing-zone",
    receipt: {
      rows: [
        { k: "Foundation", v: "10 member accounts in 11 OUs, organization-wide SCPs at the root, accounts as one map; 28 resources moved into the root live with zero changes" },
        { k: "Provision", v: "50 network + 85 workload resources in us-east-1: TGW, inspection VPC, Network Firewall, private EKS 1.35, Multi-AZ PostgreSQL 16.14, Vault Lock, ECR" },
        { k: "Verified", v: "Firewall READY and IN_SYNC, RAM ASSOCIATED, TGW egress through inspection, both EKS nodes ACTIVE, RDS private and encrypted" },
        { k: "Observability", v: "GuardDuty sample finding published, 15 prod and 9 network metrics visible centrally, forced alarm action succeeded" },
        { k: "Compute", v: "Sandbox + Workloads guardrails 20/20 live checks; STIG + CIS golden AMI passed after reboot; private SSM-only management instance 17/17" },
        { k: "Secrets", v: "scanner in the security account assumed into all 7 targets; sandbox positive control flagged, age alarm OK to ALARM, value reads explicitly denied" },
        { k: "Incident", v: "forensics drill isolated a prod instance and wrote encrypted evidence; forced alarm remediated and failed RDS over in about 35 seconds, DLQ 0; standing uptime alarm handled notify-only with an Amazon Nova Lite summary" },
        { k: "Standby", v: "us-west-2 warm standby 8/8: encrypted cross-region replica, DNS flip, automated promotion, write accepted after failover" },
        { k: "Pipeline", v: "223 resources applied through CI behind 3 reviewer gates on 2026-11-20, second plan empty after one fix, gated destroy and an 8-account sweep to zero; organization and governance roots gated too" },
        { k: "Edge", v: "WAF in front of the ingress ALB returned 403 to path traversal, Log4Shell and a burst over the rate limit; 237 records logged cross-account, real scanners blocked" },
        { k: "Governance", v: "trail and S3 denies moved to the root and proven in the policy simulator; Suspended deny-all proven; Config aggregator reports all 9 accounts" },
        { k: "Drift", v: "daily refresh-only plan on the accounts root; a hand-edited OU tag opened an issue naming the resource and attributes, and reverting it auto-closed the issue, about 3 minutes" },
        { k: "Standing", v: "uptime and empty-bucket alarms fired; heartbeat producer writes to the landing bucket; paused heartbeat raised the stale backup alarm at 41.1 hours; remediation dry run, reboot, cooldown, untagged skip and circuit breaker on forced alarms; real CPU load raised the alarm on its own, answered in dry run" },
        { k: "FinOps", v: "CUR 2.0 export healthy into the finops account with Athena and Glue ready and first delivery pending; the Sandbox budget action attached a deny SCP in about 1 second, RunInstances was refused, then reversed and restored" },
        { k: "Dashboard", v: "10 routes on AWS_IAM, unsigned request 403 and signed request 200; deployed after earlier dispatches failed, each on a different missing permission or quota" },
        { k: "Forensics", v: "dedicated account with a one-way SNS subscription; execution started 7 seconds after a finding and finished in about 4 minutes with a snapshot under the forensics key; starter fixed for access-key findings" },
        { k: "Detection", v: "Security Hub centrally configured for the organization after only 2 accounts were enrolled; GuardDuty took 247 and 1,319 seconds to raise two lab findings" },
        { k: "Backup", v: "org backup policy on the Prod OU ran by itself two nights running; newest recovery point restored to a new table and 25 of 25 items matched; manual StartBackupJob denied for every caller, cause unknown" },
        { k: "Hygiene", v: "report-only waste finder flagged 3 findings, about $3.81 a month; log retention rule added and log groups recorded org-wide" },
        { k: "Not demonstrated", v: "end-to-end firewall traffic; a reboot from real load; hybrid connectivity and IdP federation are designed only" },
        { k: "Destroy", v: "85 workload + 50 network resources destroyed; live checks show zero hourly resources, all accounts ACTIVE" },
      ],
      total: { k: "Retained", v: "accounts, audit trail, monitoring plane, Config aggregator, WAF logs, secrets scanner, standing controls" },
    },
  },
  {
    slug: "release-guard",
    num: "41",
    title: "Release",
    titleOut: "Guard (.NET on EKS)",
    category: "AWS · Platform · .NET",
    lede: "An order API in C# on .NET 10 and the delivery system behind it, built on one rule: the pipeline is not allowed to say a release worked. GitHub ships an artifact, Flux pulls it into a private EKS cluster, and only an in-cluster verifier can record the verdict. A failed release blocks the next one until it is rolled back or overridden on the record. Deployed live onto the AWS landing zone, where the first two releases failed for real and were caught, then destroyed the same day.",
    meta: [
      { k: "Role", v: "Platform / Software Engineering" },
      { k: "Cloud", v: "AWS (EKS, private API)" },
      { k: "Language", v: "C# on .NET 10" },
      { k: "Resources", v: "195 (3 Terraform roots)" },
    ],
    blocks: [
      {
        num: "/01",
        heading: "Problem",
        paragraphs: [
          "Most delivery pipelines end with a green check that means the deploy command returned zero. That says the cluster accepted some YAML. It does not say the new pods came up, that they can reach their database, or that the release now serving traffic is the one that was tested, and the next merge will happily stack another release on top of one that never became healthy.",
          "The fix is not a better check at the end of the pipeline. It is moving the verdict out of the pipeline entirely, to something that runs where the release runs and is the only thing allowed to write the answer down.",
        ],
      },
      {
        num: "/02",
        heading: "A service worth delivering",
        paragraphs: [
          "The application is a real one rather than a hello-world, because a delivery system is only tested by a service that can break in interesting ways. Orders are created with an Idempotency-Key, so a retried request returns the original order and concurrent duplicates create exactly one, decided by a primary key inside the same transaction rather than by a check-then-insert. Updates require If-Match with a strong ETag taken from PostgreSQL's xmin row version, so a stale writer gets a 412 instead of silently overwriting someone else.",
          "Migrations are expand-only and run as a separate process under a separate database role. The schema-owning migrator and the select-insert-update application role both sign in with short-lived RDS IAM tokens, so the service holds no database password. Because nothing destructive ever ships in a migration, the previous release always runs against the current schema, and an application rollback never needs a database rollback. CI proves that rather than assuming it by running the previous release's integration tests against the new schema.",
        ],
      },
      {
        num: "/03",
        heading: "Gates proven by refusals",
        bullets: [
          "Ten required checks run on every pull request with no AWS credentials at all: format, analyzers as errors, unit and Testcontainers integration tests, CodeQL with a gate that fails on any security result, Trivy on the built image, gitleaks, destructive-migration detection, and the N-1 schema test.",
          "Each gate was proven by a pull request it had to block: a cancellable shipped order failed the tests, SQL built from a query parameter failed CodeQL at severity 8.8, a runtime image pinned back to 10.0.0 failed Trivy, and a column rename failed both migration safety and N-1.",
          "Main accepts squash merges only, with an empty bypass list, so a direct push from the owner account was rejected too. The release pipeline then checks that the merged commit's tree is byte-identical to the tree the checks ran on, so nothing untested can ride in on the merge.",
          "On main, the image is rebuilt, scanned again, and published with a CycloneDX SBOM and build provenance attestations bound to its digest, verifiable by anyone with gh attestation verify.",
        ],
      },
      {
        num: "/04",
        heading: "The pipeline cannot declare success",
        paragraphs: [
          "Delivery is pull-based. A C# CLI, releasectl, renders the manifests with the image pinned by digest and pushes them as an OCI artifact to ECR. Flux inside the cluster pulls that artifact over VPC endpoints and applies it as a restricted service account. GitHub runners never hold Kubernetes credentials and never touch the EKS API, which stays private.",
          "Deployment state lives in DynamoDB, and IAM enforces who may write what with dynamodb:LeadingKeys on composite partition keys. The promote role can take the lock and write a DEPLOY record but cannot write a VERIFY record. The verifier, a .NET worker running in the cluster under its own IRSA role, can write only VERIFY records. It watches the rollout, runs smoke checks, and records pass, fail, or timeout. The pipeline waits for that record and has no way to forge it.",
          "One release is in flight at a time, held by a conditional-write lease. A failure or a timeout blocks the next promotion. The ways forward are a rollback, which republishes the last verified release as a new, higher version so the history only ever moves forward, or an override: a specific image digest, a written reason, an expiry, and an approval on a protected environment, all kept with the release record.",
        ],
      },
      {
        num: "/05",
        heading: "What AWS found",
        paragraphs: [
          "All eleven release and recovery scenarios passed on a local k3d cluster before anything touched AWS, including concurrent promotions, an interrupted promotion resuming without publishing twice, and an abandoned one timing out at its lease. The live run onto the landing zone still found five problems, and none of them were visible locally.",
          "The first release run failed its scan because Trivy will not read an OCI image tarball, so the layout is now extracted first. Pods could not reach PostgreSQL even with the right security group rule, because the VPC CNI gives pods addresses from the node subnets and the data subnet's network ACL admitted only the app subnets. And the RDS IAM token generator loads the AWS STS assembly by reflection at runtime, which nothing referenced at build time, so the deployed image could not sign in to its database until the package was added explicitly.",
          "Then the first two releases on EKS failed, and the verifier caught both. Seq 1: releasectl adds a name suffix to the migration release, which renamed its ServiceAccount, and the IRSA trust policy accepts only the exact name, so STS refused it. Seq 2: the CloudWatch observability add-on annotated the API's pod template and injected OpenTelemetry init containers that the restricted PodSecurity profile rejects. Each one got a fix and a regression test.",
          "With a failed release and no healthy one before it, both normal promotion and first-time initialization were blocked, which is the design doing its job. The way out was the audited override for the fixed image digest. Seq 3 rolled out at 2 of 2 pods running, and the verifier recorded Pass.",
        ],
      },
      {
        num: "/06",
        heading: "Verified, then destroyed",
        paragraphs: [
          "The stack ran on the landing zone's inspected hub network: a Network Firewall egress allowlist, a transit gateway, a private EKS cluster, and Multi-AZ PostgreSQL. Teardown went in reverse dependency order from reviewed destroy plans: delivery switched off and the deployment contract deleted, then the delivery, workload, and network roots. The account's EBS encryption default was taken out of Terraform state first, so the destroy could not turn it off.",
          "Afterward every root's state was empty, the hourly-resource guard passed on all three, and both member accounts were checked live for firewalls, NAT gateways, transit gateways, clusters, databases, and instances, with none found.",
          "Not everything was exercised on AWS. A normal release after the recovery, a rollback, and the staged failed-rollout and blocked-promotion demos were skipped to keep the run short. Those paths rest on the local scenarios, and the write-up says so rather than claiming them.",
        ],
      },
    ],
    stack: ["C# / .NET 10", "ASP.NET Core", "EF Core", "PostgreSQL", "Amazon EKS", "Flux (OCI)", "ECR", "DynamoDB", "IRSA", "GitHub Actions OIDC", "CodeQL", "Trivy", "Terraform"],
    repo: "https://github.com/jordann6/release-guard",
    receipt: {
      rows: [
        { k: "Gates", v: "10 required PR checks, each proven by a PR it blocked (#2 to #5); direct push to main rejected" },
        { k: "Local", v: "11 of 11 release and recovery scenarios passed on k3d" },
        { k: "Provision", v: "195 resources across the network, workload, and delivery roots on the AWS landing zone" },
        { k: "Releases", v: "Seq 1 and 2 failed for real and were caught by the verifier; seq 3 Healthy through an audited override, verifier Pass" },
        { k: "Destroy", v: "Same day, all three states empty, hourly guard clean, both accounts checked live" },
      ],
      total: { k: "Session cost", v: "About $2.60 (estimated from the hourly rate)" },
    },
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
