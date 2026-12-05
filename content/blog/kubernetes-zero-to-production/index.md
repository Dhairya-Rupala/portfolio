---
title: "Kubernetes, from Zero to Production"
date: 2026-12-05
description: "Every concept, edge case, YAML field and diagram you need, from theory to a real deployment of Next.js and Java on AWS EKS."
tags: [kubernetes, devops, aws]
---

## 1. Why is Kubernetes Needed?

### The problem before Kubernetes

You've built your app and containerised it with Docker. On a single server, `docker run` works fine. But production brings problems Docker alone cannot solve:

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 320" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="24" text-anchor="middle" font-size="14" font-weight="700" fill="var(--tb)">Without Kubernetes — Manual Container Management</text>
<rect x="30" y="50" width="220" height="110" rx="10" fill="var(--card)" stroke="var(--r)" stroke-opacity=".4"/>
<text x="140" y="72" text-anchor="middle" font-size="12" font-weight="600" fill="var(--r)">Server 1 — OVERLOADED</text>
<rect x="44" y="84" width="90" height="28" rx="5" fill="var(--code)" stroke="var(--border)"/><text x="89" y="103" text-anchor="middle" font-size="10" fill="var(--t)">App ×3</text>
<rect x="144" y="84" width="90" height="28" rx="5" fill="var(--code)" stroke="var(--border)"/><text x="189" y="103" text-anchor="middle" font-size="10" fill="var(--t)">DB</text>
<rect x="44" y="118" width="90" height="28" rx="5" fill="var(--code)" stroke="var(--border)"/><text x="89" y="137" text-anchor="middle" font-size="10" fill="var(--t)">Redis</text>
<text x="140" y="150" text-anchor="middle" font-size="9" fill="var(--r)">CPU 98% · Memory 95%</text>
<rect x="280" y="50" width="220" height="110" rx="10" fill="var(--card)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="390" y="72" text-anchor="middle" font-size="12" font-weight="600" fill="var(--g)">Server 2 — IDLE</text>
<rect x="294" y="84" width="90" height="28" rx="5" fill="var(--code)" stroke="var(--border)"/><text x="339" y="103" text-anchor="middle" font-size="10" fill="var(--t)">App ×1</text>
<text x="390" y="150" text-anchor="middle" font-size="9" fill="var(--g)">CPU 12% · Memory 20%</text>
<rect x="530" y="50" width="220" height="110" rx="10" fill="var(--card)" stroke="var(--o)" stroke-opacity=".4"/>
<text x="640" y="72" text-anchor="middle" font-size="12" font-weight="600" fill="var(--o)">Server 3 — DEAD</text>
<rect x="544" y="84" width="90" height="28" rx="5" fill="var(--rs)" stroke="var(--r)" stroke-dasharray="4 3"/><text x="589" y="103" text-anchor="middle" font-size="10" fill="var(--r)">App ✗ crashed</text>
<text x="640" y="150" text-anchor="middle" font-size="9" fill="var(--o)">No one knows it's down until users complain</text>
<rect x="30" y="185" width="720" height="120" rx="10" fill="var(--rs)" stroke="var(--r)" stroke-opacity=".2"/>
<text x="50" y="210" font-size="13" font-weight="700" fill="var(--r)">Problems you must solve manually:</text>
<text x="50" y="232" font-size="12" fill="var(--t)">❌ Which server should a new container run on? (you SSH in and decide)</text>
<text x="50" y="252" font-size="12" fill="var(--t)">❌ Container crashed at 3 AM? Nobody restarts it until morning.</text>
<text x="50" y="272" font-size="12" fill="var(--t)">❌ Traffic spike? You manually docker run more copies and manually set up a load balancer.</text>
<text x="50" y="292" font-size="12" fill="var(--t)">❌ Deploying a new version? Stop old containers → users get errors → start new containers.</text>
</svg>
</div>
</figure>

### What Kubernetes gives you

- **🔄 Self-healing**: Container crashes → K8s detects within seconds → restarts it automatically. Node dies → all its pods get rescheduled to healthy nodes. No human intervention needed.
- **📈 Auto-scaling**: HorizontalPodAutoscaler watches CPU/memory/custom metrics. Traffic doubles → K8s spins up more pods. Traffic drops → K8s removes excess pods. You can even auto-scale the nodes themselves.
- **🚀 Rolling updates**: Deploy v2 while v1 is running. K8s creates new pods one by one, health-checks them, then kills old pods. Zero user-facing downtime. If v2 is broken, K8s stops the rollout.
- **🔍 Service discovery & DNS**: Every Service gets a DNS name. Your Next.js app finds the Java backend at `java-api-svc:8080` — no hardcoded IPs, no config changes when pods move.
- **🔐 Secret management**: DB passwords and API keys stored as encrypted Secrets, injected into pods as environment variables or mounted files. Never hardcoded in images.
- **📦 Bin-packing**: The Scheduler fits pods onto nodes like Tetris — maximising resource usage. A cluster of 10 nodes can run hundreds of pods efficiently.
- **↩️ Rollback**: Deployed a bug? One command: `kubectl rollout undo`. K8s reverts to the previous version instantly. It keeps revision history.
- **🌐 Multi-cloud / Hybrid**: Same YAML files work on AWS, GCP, Azure, bare metal. Vendor-neutral. Your team learns one system, deploys anywhere.

> [!TIP]
> **The core principle — Declarative infrastructure:** You write a YAML file saying "I want 3 replicas of my API, each with 512MB RAM." You `kubectl apply` it. Kubernetes continuously ensures reality matches your declaration. You describe the *what*. K8s handles the *how*.

- **Imperative**: "Create a pod, then create another pod, then create a third pod." You give step-by-step commands. If something fails mid-way, you're left in an unknown state.
- **Declarative**: "There should be 3 pods." K8s figures out the current state, diffs it against desired state, and takes whatever action is needed. Always converges to the right state.

## 2. Complete K8s Architecture

A Kubernetes cluster has two halves: the **Control Plane** (the brain that makes decisions) and **Worker Nodes** (the machines that run your containers). Every single interaction goes through the API Server — it's the only component that talks to etcd.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 860 700" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<rect x="330" y="8" width="200" height="42" rx="8" fill="var(--code)" stroke="var(--border)"/>
<text x="430" y="34" text-anchor="middle" font-size="12" font-weight="600" fill="var(--t)">$ kubectl / CI Pipeline / Dashboard</text>
<line x1="430" y1="50" x2="430" y2="82" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<text x="448" y="72" font-size="9" fill="var(--td)">HTTPS (REST)</text>
<rect x="20" y="82" width="820" height="270" rx="14" fill="var(--accent)" fill-opacity=".05" stroke="var(--accent)" stroke-opacity=".25" stroke-width="1.5"/>
<text x="42" y="106" font-size="13" font-weight="800" fill="var(--accent)">CONTROL PLANE (Master Nodes)</text>
<rect x="310" y="118" width="240" height="72" rx="10" fill="var(--accent)" fill-opacity=".12" stroke="var(--accent)" stroke-width="2"/>
<text x="430" y="144" text-anchor="middle" font-size="14" font-weight="700" fill="var(--accent)">kube-apiserver</text>
<text x="430" y="162" text-anchor="middle" font-size="10" fill="var(--td)">REST gateway · AuthN · AuthZ · Admission</text>
<text x="430" y="178" text-anchor="middle" font-size="10" fill="var(--td)">The ONLY component that writes to etcd</text>
<rect x="640" y="118" width="180" height="72" rx="10" fill="var(--card)" stroke="var(--y)" stroke-opacity=".5"/>
<text x="730" y="144" text-anchor="middle" font-size="13" font-weight="700" fill="var(--y)">etcd</text>
<text x="730" y="162" text-anchor="middle" font-size="10" fill="var(--td)">Distributed key-value store</text>
<text x="730" y="178" text-anchor="middle" font-size="10" fill="var(--td)">Raft consensus · 3 or 5 nodes</text>
<line x1="550" y1="154" x2="640" y2="154" stroke="var(--y)" stroke-width="1.5" stroke-dasharray="5 3"/>
<text x="595" y="146" font-size="8" fill="var(--td)">read/write</text>
<rect x="40" y="118" width="200" height="72" rx="10" fill="var(--card)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="140" y="142" text-anchor="middle" font-size="13" font-weight="700" fill="var(--g)">kube-scheduler</text>
<text x="140" y="160" text-anchor="middle" font-size="10" fill="var(--td)">Watches unscheduled pods</text>
<text x="140" y="176" text-anchor="middle" font-size="10" fill="var(--td)">Filter → Score → Bind to node</text>
<line x1="240" y1="154" x2="310" y2="154" stroke="var(--g)" stroke-width="1" stroke-dasharray="4 3"/>
<rect x="40" y="218" width="200" height="80" rx="10" fill="var(--card)" stroke="var(--p)" stroke-opacity=".4"/>
<text x="140" y="242" text-anchor="middle" font-size="13" font-weight="700" fill="var(--p)">kube-controller-manager</text>
<text x="140" y="260" text-anchor="middle" font-size="9" fill="var(--td)">ReplicaSet controller</text>
<text x="140" y="274" text-anchor="middle" font-size="9" fill="var(--td)">Node controller · Job controller</text>
<text x="140" y="288" text-anchor="middle" font-size="9" fill="var(--td)">ServiceAccount controller · Endpoints ctrl</text>
<line x1="240" y1="258" x2="370" y2="190" stroke="var(--p)" stroke-width="1" stroke-dasharray="4 3" opacity=".5"/>
<rect x="310" y="218" width="240" height="80" rx="10" fill="var(--card)" stroke="var(--o)" stroke-opacity=".4"/>
<text x="430" y="242" text-anchor="middle" font-size="13" font-weight="700" fill="var(--o)">cloud-controller-manager</text>
<text x="430" y="260" text-anchor="middle" font-size="9" fill="var(--td)">Node ctrl (registers EC2 instances)</text>
<text x="430" y="274" text-anchor="middle" font-size="9" fill="var(--td)">Route ctrl (VPC networking)</text>
<text x="430" y="288" text-anchor="middle" font-size="9" fill="var(--td)">Service ctrl (provisions AWS ALB/NLB)</text>
<rect x="640" y="218" width="180" height="60" rx="10" fill="var(--card)" stroke="var(--c)" stroke-opacity=".4"/>
<text x="730" y="242" text-anchor="middle" font-size="13" font-weight="700" fill="var(--c)">CoreDNS</text>
<text x="730" y="260" text-anchor="middle" font-size="10" fill="var(--td)">Cluster DNS server</text>
<text x="730" y="274" text-anchor="middle" font-size="9" fill="var(--td)">svc-name.namespace.svc.cluster.local</text>
<rect x="20" y="378" width="820" height="310" rx="14" fill="var(--g)" fill-opacity=".04" stroke="var(--g)" stroke-opacity=".2" stroke-width="1.5"/>
<text x="42" y="402" font-size="13" font-weight="800" fill="var(--g)">WORKER NODES (Data Plane)</text>
<rect x="40" y="418" width="380" height="250" rx="12" fill="var(--surface)" stroke="var(--g)" stroke-opacity=".25"/>
<text x="60" y="442" font-size="12" font-weight="700" fill="var(--g)">Worker Node 1 (EC2 i-0abc123)</text>
<text x="60" y="456" font-size="9" fill="var(--td)">t3.xlarge · 4 vCPU · 16 GB · AZ: ap-south-1a</text>
<rect x="56" y="468" width="100" height="38" rx="6" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="106" y="492" text-anchor="middle" font-size="11" font-weight="500" fill="var(--g)">kubelet</text>
<rect x="166" y="468" width="100" height="38" rx="6" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="216" y="492" text-anchor="middle" font-size="11" font-weight="500" fill="var(--accent)">kube-proxy</text>
<rect x="276" y="468" width="130" height="38" rx="6" fill="var(--card)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="341" y="492" text-anchor="middle" font-size="11" font-weight="500" fill="var(--c)">containerd</text>
<rect x="56" y="520" width="170" height="70" rx="8" fill="var(--accent)" fill-opacity=".06" stroke="var(--accent)" stroke-opacity=".2"/>
<text x="66" y="536" font-size="9" font-weight="700" fill="var(--accent)">POD: nextjs-abc12</text>
<rect x="66" y="544" width="148" height="22" rx="4" fill="var(--code)" stroke="var(--border)"/>
<text x="140" y="560" text-anchor="middle" font-size="10" fill="var(--t)">nextjs:v2.1.0 :3000</text>
<text x="66" y="582" font-size="8" fill="var(--td)">IP: 10.244.1.5 · CPU: 250m/500m</text>
<rect x="236" y="520" width="170" height="70" rx="8" fill="var(--p)" fill-opacity=".06" stroke="var(--p)" stroke-opacity=".2"/>
<text x="246" y="536" font-size="9" font-weight="700" fill="var(--p)">POD: java-api-xyz98</text>
<rect x="246" y="544" width="148" height="22" rx="4" fill="var(--code)" stroke="var(--border)"/>
<text x="320" y="560" text-anchor="middle" font-size="10" fill="var(--t)">java-api:v1.4.0 :8080</text>
<text x="246" y="582" font-size="8" fill="var(--td)">IP: 10.244.1.9 · CPU: 500m/1000m</text>
<rect x="56" y="602" width="350" height="32" rx="6" fill="var(--code)" stroke="var(--border)"/>
<text x="231" y="622" text-anchor="middle" font-size="10" fill="var(--td)">Ubuntu 22.04 · Linux kernel 5.15 · cgroup v2</text>
<text x="231" y="636" text-anchor="middle" font-size="8" fill="var(--td)">EBS gp3 root volume · EBS CSI driver installed</text>
<rect x="440" y="418" width="380" height="250" rx="12" fill="var(--surface)" stroke="var(--g)" stroke-opacity=".25"/>
<text x="460" y="442" font-size="12" font-weight="700" fill="var(--g)">Worker Node 2 (EC2 i-0def456)</text>
<text x="460" y="456" font-size="9" fill="var(--td)">t3.xlarge · 4 vCPU · 16 GB · AZ: ap-south-1b</text>
<rect x="456" y="468" width="100" height="38" rx="6" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="506" y="492" text-anchor="middle" font-size="11" font-weight="500" fill="var(--g)">kubelet</text>
<rect x="566" y="468" width="100" height="38" rx="6" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="616" y="492" text-anchor="middle" font-size="11" font-weight="500" fill="var(--accent)">kube-proxy</text>
<rect x="676" y="468" width="130" height="38" rx="6" fill="var(--card)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="741" y="492" text-anchor="middle" font-size="11" font-weight="500" fill="var(--c)">containerd</text>
<rect x="456" y="520" width="170" height="70" rx="8" fill="var(--accent)" fill-opacity=".06" stroke="var(--accent)" stroke-opacity=".2"/>
<text x="466" y="536" font-size="9" font-weight="700" fill="var(--accent)">POD: nextjs-def34</text>
<rect x="466" y="544" width="148" height="22" rx="4" fill="var(--code)" stroke="var(--border)"/>
<text x="540" y="560" text-anchor="middle" font-size="10" fill="var(--t)">nextjs:v2.1.0 :3000</text>
<text x="466" y="582" font-size="8" fill="var(--td)">IP: 10.244.2.3 · replica #2</text>
<rect x="636" y="520" width="170" height="70" rx="8" fill="var(--o)" fill-opacity=".06" stroke="var(--o)" stroke-opacity=".2"/>
<text x="646" y="536" font-size="9" font-weight="700" fill="var(--o)">POD: java-api-mno56</text>
<rect x="646" y="544" width="148" height="22" rx="4" fill="var(--code)" stroke="var(--border)"/>
<text x="720" y="560" text-anchor="middle" font-size="10" fill="var(--t)">java-api:v1.4.0 :8080</text>
<text x="646" y="582" font-size="8" fill="var(--td)">IP: 10.244.2.7 · replica #2</text>
<rect x="456" y="602" width="350" height="32" rx="6" fill="var(--code)" stroke="var(--border)"/>
<text x="631" y="622" text-anchor="middle" font-size="10" fill="var(--td)">Ubuntu 22.04 · Linux kernel 5.15 · cgroup v2</text>
<path d="M430 190 Q430 310 230 418" stroke="var(--accent)" stroke-width="1.5" fill="none" stroke-dasharray="6 3" opacity=".4"/>
<path d="M430 190 Q430 310 630 418" stroke="var(--accent)" stroke-width="1.5" fill="none" stroke-dasharray="6 3" opacity=".4"/>
<text x="290" y="370" font-size="9" fill="var(--td)">kubelet reports status</text>
<text x="530" y="370" font-size="9" fill="var(--td)">kubelet reports status</text>
<defs><marker id="ag" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="var(--td)"/></marker></defs>
</svg>
</div>
<figcaption>Full cluster architecture — every component and how they communicate</figcaption>
</figure>

## 3. Pods — The Atomic Unit

A **Pod** is not a container. It's a *wrapper* around one or more containers that share a network namespace, IP address, and optionally volumes. It's the smallest thing Kubernetes can schedule.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 350" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Pod Anatomy — Single Container vs Multi-Container</text>
<rect x="20" y="44" width="340" height="180" rx="12" fill="var(--accent)" fill-opacity=".05" stroke="var(--accent)" stroke-opacity=".3" stroke-width="2"/>
<text x="40" y="68" font-size="12" font-weight="700" fill="var(--accent)">Single-Container Pod (99% of cases)</text>
<text x="40" y="84" font-size="9" fill="var(--td)">IP: 10.244.1.5 · Status: Running</text>
<rect x="40" y="100" width="280" height="50" rx="8" fill="var(--card)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="180" y="122" text-anchor="middle" font-size="12" font-weight="600" fill="var(--g)">Container: java-api</text>
<text x="180" y="140" text-anchor="middle" font-size="10" fill="var(--td)">image: java-api:v1.4.0 · port: 8080</text>
<text x="40" y="178" font-size="10" fill="var(--td)">Pause container (hidden, holds network ns)</text>
<rect x="40" y="186" width="280" height="24" rx="4" fill="var(--code)" stroke="var(--border)"/>
<text x="180" y="203" text-anchor="middle" font-size="9" fill="var(--td)">pause:3.9 — keeps pod alive even if main container restarts</text>
<rect x="400" y="44" width="360" height="290" rx="12" fill="var(--p)" fill-opacity=".05" stroke="var(--p)" stroke-opacity=".3" stroke-width="2"/>
<text x="420" y="68" font-size="12" font-weight="700" fill="var(--p)">Multi-Container Pod (sidecar pattern)</text>
<text x="420" y="84" font-size="9" fill="var(--td)">IP: 10.244.2.9 · all containers share this IP</text>
<rect x="420" y="100" width="320" height="44" rx="8" fill="var(--card)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="580" y="120" text-anchor="middle" font-size="12" font-weight="600" fill="var(--g)">Main: java-api :8080</text>
<text x="580" y="136" text-anchor="middle" font-size="9" fill="var(--td)">your application</text>
<rect x="420" y="154" width="320" height="44" rx="8" fill="var(--card)" stroke="var(--c)" stroke-opacity=".4"/>
<text x="580" y="174" text-anchor="middle" font-size="12" font-weight="600" fill="var(--c)">Sidecar: envoy-proxy :15001</text>
<text x="580" y="190" text-anchor="middle" font-size="9" fill="var(--td)">Istio service mesh proxy — handles mTLS, retries</text>
<rect x="420" y="208" width="320" height="44" rx="8" fill="var(--card)" stroke="var(--o)" stroke-opacity=".4"/>
<text x="580" y="228" text-anchor="middle" font-size="12" font-weight="600" fill="var(--o)">Sidecar: fluentbit</text>
<text x="580" y="244" text-anchor="middle" font-size="9" fill="var(--td)">ships logs from /var/log to CloudWatch</text>
<rect x="420" y="262" width="150" height="54" rx="8" fill="var(--ys)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="495" y="284" text-anchor="middle" font-size="11" font-weight="500" fill="var(--y)">Shared Volume</text>
<text x="495" y="300" text-anchor="middle" font-size="9" fill="var(--td)">/var/log (emptyDir)</text>
<rect x="590" y="262" width="150" height="54" rx="8" fill="var(--cs)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="665" y="284" text-anchor="middle" font-size="11" font-weight="500" fill="var(--c)">Shared Network</text>
<text x="665" y="300" text-anchor="middle" font-size="9" fill="var(--td)">localhost:8080 ↔ :15001</text>
</svg>
</div>
</figure>

### Pod Lifecycle States

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 760 140" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<rect x="10" y="40" width="110" height="42" rx="8" fill="var(--td)" fill-opacity=".12" stroke="var(--td)" stroke-opacity=".3"/><text x="65" y="66" text-anchor="middle" font-size="11" font-weight="600" fill="var(--td)">Pending</text>
<line x1="120" y1="61" x2="155" y2="61" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="155" y="40" width="110" height="42" rx="8" fill="var(--g)" fill-opacity=".12" stroke="var(--g)" stroke-opacity=".3"/><text x="210" y="66" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">Running</text>
<line x1="265" y1="61" x2="300" y2="46" stroke="var(--g)" stroke-width="1" marker-end="url(#ag)"/>
<line x1="265" y1="61" x2="300" y2="76" stroke="var(--r)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="300" y="20" width="130" height="42" rx="8" fill="var(--g)" fill-opacity=".15" stroke="var(--g)"/><text x="365" y="46" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">Succeeded</text>
<rect x="300" y="70" width="130" height="42" rx="8" fill="var(--r)" fill-opacity=".12" stroke="var(--r)"/><text x="365" y="96" text-anchor="middle" font-size="11" font-weight="600" fill="var(--r)">Failed</text>
<rect x="485" y="40" width="120" height="42" rx="8" fill="var(--td)" fill-opacity=".12" stroke="var(--td)"/><text x="545" y="66" text-anchor="middle" font-size="11" font-weight="600" fill="var(--td)">Unknown</text>
<text x="10" y="120" font-size="10" fill="var(--td)">Pending: Waiting for scheduling or image pull</text>
<text x="300" y="120" font-size="10" fill="var(--td)">Succeeded: All containers exited 0 (Jobs)</text>
<text x="545" y="120" font-size="10" fill="var(--td)">Unknown: Node lost contact</text>
</svg>
</div>
</figure>

### Init Containers

Containers that run **before** the main containers start. They run sequentially, and the main containers don't start until all init containers complete. Use cases: wait for a database to be ready, clone a git repo, populate a shared volume, run schema migrations.

> [!WARNING]
> **Edge Case: Pod stuck in Pending**
>
> Common reasons: (1) No node has enough CPU/memory → need to scale up nodes. (2) PersistentVolumeClaim can't be bound → check storage class and AZ. (3) Node affinity/selector doesn't match any node. (4) Image pull failed → wrong registry URL, no auth, or typo in image tag.

> [!WARNING]
> **Edge Case: CrashLoopBackOff**
>
> The container starts, crashes, K8s restarts it, it crashes again. Backoff timer increases: 10s → 20s → 40s → ... → 5min cap. Debug with `kubectl logs pod-name --previous` to see the crash output. Common causes: wrong environment variables, missing config files, database connection failures, OOMKilled (out of memory).

> [!WARNING]
> **Edge Case: OOMKilled**
>
> Container exceeded its memory limit. The Linux OOM killer terminates it. Exit code 137 (128 + SIGKILL 9). Fix: increase `resources.limits.memory` or fix your memory leak. `kubectl describe pod` will show `Reason: OOMKilled`.

> [!WARNING]
> **Edge Case: ImagePullBackOff**
>
> K8s can't pull the Docker image. Reasons: wrong image name/tag, private registry without credentials (need `imagePullSecrets`), ECR token expired (use an ECR credential helper), or the image was deleted from the registry.

## 4. Nodes — The Machines

A Node is a physical server or virtual machine (like an EC2 instance) that runs your pods. Each node has three mandatory components plus optional add-ons.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 340" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<rect x="20" y="10" width="740" height="320" rx="14" fill="var(--g)" fill-opacity=".04" stroke="var(--g)" stroke-opacity=".25"/>
<text x="42" y="34" font-size="13" font-weight="800" fill="var(--g)">Worker Node — Internal Structure</text>
<rect x="40" y="52" width="220" height="120" rx="10" fill="var(--card)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="150" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="var(--g)">kubelet</text>
<text x="50" y="94" font-size="9.5" fill="var(--td)">• Registers node with API Server</text>
<text x="50" y="108" font-size="9.5" fill="var(--td)">• Watches for assigned pods</text>
<text x="50" y="122" font-size="9.5" fill="var(--td)">• Tells containerd to pull &amp; run</text>
<text x="50" y="136" font-size="9.5" fill="var(--td)">• Runs liveness/readiness probes</text>
<text x="50" y="150" font-size="9.5" fill="var(--td)">• Reports node status every 10s</text>
<text x="50" y="164" font-size="9.5" fill="var(--td)">• Manages pod volumes &amp; secrets</text>
<rect x="280" y="52" width="220" height="120" rx="10" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".4"/>
<text x="390" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent)">kube-proxy</text>
<text x="290" y="94" font-size="9.5" fill="var(--td)">• Maintains network rules (iptables</text>
<text x="290" y="108" font-size="9.5" fill="var(--td)">  or IPVS) on the node</text>
<text x="290" y="122" font-size="9.5" fill="var(--td)">• Implements Service abstraction</text>
<text x="290" y="136" font-size="9.5" fill="var(--td)">• Round-robin load balancing</text>
<text x="290" y="150" font-size="9.5" fill="var(--td)">• Handles ClusterIP, NodePort,</text>
<text x="290" y="164" font-size="9.5" fill="var(--td)">  LoadBalancer traffic routing</text>
<rect x="520" y="52" width="220" height="120" rx="10" fill="var(--card)" stroke="var(--c)" stroke-opacity=".4"/>
<text x="630" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="var(--c)">containerd</text>
<text x="530" y="94" font-size="9.5" fill="var(--td)">• Container runtime (CRI)</text>
<text x="530" y="108" font-size="9.5" fill="var(--td)">• Pulls images from registries</text>
<text x="530" y="122" font-size="9.5" fill="var(--td)">• Creates/starts/stops containers</text>
<text x="530" y="136" font-size="9.5" fill="var(--td)">• Manages container filesystem</text>
<text x="530" y="150" font-size="9.5" fill="var(--td)">• Replaced Docker as of K8s 1.24</text>
<text x="530" y="164" font-size="9.5" fill="var(--td)">• Uses runc under the hood</text>
<rect x="40" y="192" width="700" height="124" rx="10" fill="var(--code)" stroke="var(--border)"/>
<text x="60" y="215" font-size="12" font-weight="600" fill="var(--tb)">Node Conditions (kubelet reports these)</text>
<text x="60" y="238" font-size="10" fill="var(--g)">Ready=True</text><text x="200" y="238" font-size="10" fill="var(--td)">Node is healthy and accepting pods</text>
<text x="60" y="256" font-size="10" fill="var(--r)">Ready=False</text><text x="200" y="256" font-size="10" fill="var(--td)">Node is unhealthy. kubelet stopped or node has issues.</text>
<text x="60" y="274" font-size="10" fill="var(--o)">Ready=Unknown</text><text x="200" y="274" font-size="10" fill="var(--td)">No heartbeat for 40s. Node might be dead.</text>
<text x="60" y="292" font-size="10" fill="var(--td)">MemoryPressure</text><text x="200" y="292" font-size="10" fill="var(--td)">Memory is low → kubelet starts evicting pods</text>
<text x="60" y="308" font-size="10" fill="var(--td)">DiskPressure</text><text x="200" y="308" font-size="10" fill="var(--td)">Disk space is low → kubelet stops accepting new pods</text>
</svg>
</div>
</figure>

> [!WARNING]
> **Edge Case: Node goes NotReady**
>
> If the kubelet stops sending heartbeats for 40 seconds, the node is marked `Unknown`. After the **pod-eviction-timeout** (default 5 minutes), the Node Controller marks all pods on that node for deletion and they get rescheduled to healthy nodes. During this 5-minute window, pods are still "Running" in the API but actually unreachable.

> [!WARNING]
> **Edge Case: Node runs out of resources**
>
> kubelet has **eviction thresholds**: memory.available &lt; 100Mi or nodefs.available &lt; 10%. When crossed, kubelet starts evicting pods — lowest priority first, then pods exceeding their resource requests. This is why `resources.requests` matters so much — pods with proper requests are evicted last.

### Taints and Tolerations

Nodes can have **taints** that repel pods. Only pods with matching **tolerations** can be scheduled on tainted nodes. This keeps certain nodes reserved (e.g., GPU nodes only run ML workloads).

```bash title="Taint a node"
kubectl taint nodes node-gpu-01 gpu=true:NoSchedule

# Only pods with this toleration get scheduled on it:
tolerations:
- key: "gpu"
  operator: "Equal"
  value: "true"
  effect: "NoSchedule"
```

### Node Affinity vs Node Selector

| Feature | nodeSelector | nodeAffinity |
|---|---|---|
| Complexity | Simple key-value match | Rich expressions (In, NotIn, Exists, Gt, Lt) |
| Soft preference | No (hard requirement only) | Yes — `preferredDuringScheduling` |
| Use case | "Run on SSD nodes" | "Prefer zone-a, but zone-b is OK" |

## 5. Control Plane — The Brain

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 380" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="var(--tb)">How Control Plane Components Interact</text>
<rect x="270" y="130" width="240" height="80" rx="12" fill="var(--accent)" fill-opacity=".12" stroke="var(--accent)" stroke-width="2"/>
<text x="390" y="160" text-anchor="middle" font-size="15" font-weight="800" fill="var(--accent)">API Server</text>
<text x="390" y="180" text-anchor="middle" font-size="10" fill="var(--td)">AuthN → AuthZ → Admission → etcd</text>
<text x="390" y="196" text-anchor="middle" font-size="9" fill="var(--td)">Every component talks ONLY through this</text>
<rect x="590" y="50" width="170" height="68" rx="10" fill="var(--card)" stroke="var(--y)" stroke-opacity=".5"/>
<text x="675" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="var(--y)">etcd cluster</text>
<text x="675" y="92" text-anchor="middle" font-size="9" fill="var(--td)">3 nodes · Raft consensus</text>
<text x="675" y="106" text-anchor="middle" font-size="9" fill="var(--td)">All cluster state lives here</text>
<path d="M510 155 L590 95" stroke="var(--y)" stroke-width="1.5" stroke-dasharray="5 3"/>
<rect x="30" y="50" width="180" height="68" rx="10" fill="var(--card)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="120" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="var(--g)">Scheduler</text>
<text x="120" y="92" text-anchor="middle" font-size="9" fill="var(--td)">Watches unscheduled pods</text>
<text x="120" y="106" text-anchor="middle" font-size="9" fill="var(--td)">Assigns them to best node</text>
<path d="M210 95 L285 155" stroke="var(--g)" stroke-width="1" stroke-dasharray="4 3"/>
<text x="240" y="120" font-size="8" fill="var(--td)">WATCH + POST</text>
<rect x="30" y="260" width="180" height="100" rx="10" fill="var(--card)" stroke="var(--p)" stroke-opacity=".4"/>
<text x="120" y="282" text-anchor="middle" font-size="12" font-weight="700" fill="var(--p)">Controller Manager</text>
<text x="40" y="302" font-size="9" fill="var(--td)">• ReplicaSet controller</text>
<text x="40" y="316" font-size="9" fill="var(--td)">• Deployment controller</text>
<text x="40" y="330" font-size="9" fill="var(--td)">• Node controller</text>
<text x="40" y="344" font-size="9" fill="var(--td)">• Job / CronJob controller</text>
<path d="M210 300 L285 200" stroke="var(--p)" stroke-width="1" stroke-dasharray="4 3"/>
<rect x="570" y="260" width="190" height="100" rx="10" fill="var(--card)" stroke="var(--o)" stroke-opacity=".4"/>
<text x="665" y="282" text-anchor="middle" font-size="12" font-weight="700" fill="var(--o)">Cloud Controller</text>
<text x="580" y="302" font-size="9" fill="var(--td)">• Provisions load balancers</text>
<text x="580" y="316" font-size="9" fill="var(--td)">• Manages cloud routes</text>
<text x="580" y="330" font-size="9" fill="var(--td)">• Attaches EBS volumes</text>
<text x="580" y="344" font-size="9" fill="var(--td)">• Sets node addresses</text>
<path d="M570 300 L495 200" stroke="var(--o)" stroke-width="1" stroke-dasharray="4 3"/>
<rect x="280" y="260" width="220" height="56" rx="10" fill="var(--card)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="390" y="284" text-anchor="middle" font-size="12" font-weight="600" fill="var(--g)">kubelets on every worker node</text>
<text x="390" y="302" text-anchor="middle" font-size="9" fill="var(--td)">WATCH pods assigned to their node, report status back</text>
<line x1="390" y1="210" x2="390" y2="260" stroke="var(--g)" stroke-width="1.5" stroke-dasharray="5 3"/>
</svg>
</div>
<figcaption>All arrows go through the API Server — no component talks to any other directly</figcaption>
</figure>

### What happens inside the API Server (request pipeline)

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 100" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<rect x="10" y="25" width="110" height="50" rx="8" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="65" y="48" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">Authentication</text>
<text x="65" y="64" text-anchor="middle" font-size="8" fill="var(--td)">Who are you?</text>
<line x1="120" y1="50" x2="155" y2="50" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="155" y="25" width="110" height="50" rx="8" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="210" y="48" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">Authorization</text>
<text x="210" y="64" text-anchor="middle" font-size="8" fill="var(--td)">RBAC: Can you do this?</text>
<line x1="265" y1="50" x2="300" y2="50" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="300" y="25" width="130" height="50" rx="8" fill="var(--card)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="365" y="48" text-anchor="middle" font-size="11" font-weight="600" fill="var(--o)">Admission Control</text>
<text x="365" y="64" text-anchor="middle" font-size="8" fill="var(--td)">Mutate/Validate request</text>
<line x1="430" y1="50" x2="465" y2="50" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="465" y="25" width="110" height="50" rx="8" fill="var(--card)" stroke="var(--p)" stroke-opacity=".3"/>
<text x="520" y="48" text-anchor="middle" font-size="11" font-weight="600" fill="var(--p)">Validation</text>
<text x="520" y="64" text-anchor="middle" font-size="8" fill="var(--td)">Schema check</text>
<line x1="575" y1="50" x2="610" y2="50" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="610" y="25" width="155" height="50" rx="8" fill="var(--card)" stroke="var(--y)" stroke-opacity=".5"/>
<text x="688" y="48" text-anchor="middle" font-size="11" font-weight="600" fill="var(--y)">Persist to etcd</text>
<text x="688" y="64" text-anchor="middle" font-size="8" fill="var(--td)">Write confirmed</text>
</svg>
</div>
</figure>

- **RBAC**: Role-Based Access Control. Defines who (ServiceAccount, User, Group) can do what (get, list, create, delete) on which resources (pods, services, secrets) in which namespaces. Example: developers can read pods in "staging" but only admins can delete pods in "production."
- **Admission Controller**: Plugins that intercept requests AFTER authentication/authorization but BEFORE persistence. Mutating webhooks can modify requests (inject sidecar containers). Validating webhooks can reject requests (block images not from your registry). This is how Istio auto-injects Envoy sidecars.

## 5b. What is a Master Node?

**Master Node** is the informal name for any node that runs the Control Plane components. In Kubernetes terminology, the official name is **control plane node** (the term "master" was deprecated in the naming conventions). It is a regular machine (physical or VM) — but instead of running your application pods, it runs the cluster's brain: API Server, Scheduler, Controller Manager, and usually an etcd member.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 400" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="var(--tb)">Master Node vs Worker Node — Side by Side</text>
<rect x="20" y="44" width="360" height="340" rx="14" fill="var(--accent)" fill-opacity=".05" stroke="var(--accent)" stroke-opacity=".3" stroke-width="2"/>
<text x="200" y="70" text-anchor="middle" font-size="14" font-weight="800" fill="var(--accent)">Master Node (Control Plane Node)</text>
<text x="200" y="88" text-anchor="middle" font-size="10" fill="var(--td)">Does NOT run your application pods (by default)</text>
<rect x="40" y="102" width="320" height="38" rx="6" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="200" y="126" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">kube-apiserver</text>
<rect x="40" y="148" width="320" height="38" rx="6" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="200" y="172" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">kube-scheduler</text>
<rect x="40" y="194" width="320" height="38" rx="6" fill="var(--card)" stroke="var(--p)" stroke-opacity=".3"/>
<text x="200" y="218" text-anchor="middle" font-size="11" font-weight="600" fill="var(--p)">kube-controller-manager</text>
<rect x="40" y="240" width="320" height="38" rx="6" fill="var(--card)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="200" y="264" text-anchor="middle" font-size="11" font-weight="600" fill="var(--o)">cloud-controller-manager</text>
<rect x="40" y="286" width="320" height="38" rx="6" fill="var(--card)" stroke="var(--y)" stroke-opacity=".4"/>
<text x="200" y="310" text-anchor="middle" font-size="11" font-weight="600" fill="var(--y)">etcd (cluster database)</text>
<rect x="40" y="336" width="150" height="32" rx="6" fill="var(--card)" stroke="var(--g)" stroke-opacity=".2"/>
<text x="115" y="357" text-anchor="middle" font-size="10" fill="var(--g)">kubelet</text>
<rect x="200" y="336" width="160" height="32" rx="6" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".2"/>
<text x="280" y="357" text-anchor="middle" font-size="10" fill="var(--accent)">kube-proxy</text>
<rect x="410" y="44" width="350" height="340" rx="14" fill="var(--g)" fill-opacity=".05" stroke="var(--g)" stroke-opacity=".3" stroke-width="2"/>
<text x="585" y="70" text-anchor="middle" font-size="14" font-weight="800" fill="var(--g)">Worker Node (Data Plane Node)</text>
<text x="585" y="88" text-anchor="middle" font-size="10" fill="var(--td)">Runs YOUR application pods</text>
<rect x="430" y="102" width="310" height="38" rx="6" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="585" y="126" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">kubelet</text>
<rect x="430" y="148" width="310" height="38" rx="6" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="585" y="172" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">kube-proxy</text>
<rect x="430" y="194" width="310" height="38" rx="6" fill="var(--card)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="585" y="218" text-anchor="middle" font-size="11" font-weight="600" fill="var(--c)">containerd (container runtime)</text>
<rect x="430" y="248" width="145" height="60" rx="8" fill="var(--accent)" fill-opacity=".06" stroke="var(--accent)" stroke-opacity=".2"/>
<text x="502" y="270" text-anchor="middle" font-size="10" font-weight="600" fill="var(--accent)">Pod: nextjs</text>
<text x="502" y="286" text-anchor="middle" font-size="8" fill="var(--td)">your frontend</text>
<rect x="590" y="248" width="150" height="60" rx="8" fill="var(--p)" fill-opacity=".06" stroke="var(--p)" stroke-opacity=".2"/>
<text x="665" y="270" text-anchor="middle" font-size="10" font-weight="600" fill="var(--p)">Pod: java-api</text>
<text x="665" y="286" text-anchor="middle" font-size="8" fill="var(--td)">your backend</text>
<rect x="430" y="324" width="145" height="46" rx="8" fill="var(--o)" fill-opacity=".06" stroke="var(--o)" stroke-opacity=".2"/>
<text x="502" y="348" text-anchor="middle" font-size="10" font-weight="500" fill="var(--o)">Pod: redis</text>
<rect x="590" y="324" width="150" height="46" rx="8" fill="var(--c)" fill-opacity=".06" stroke="var(--c)" stroke-opacity=".2"/>
<text x="665" y="348" text-anchor="middle" font-size="10" font-weight="500" fill="var(--c)">Pod: fluentbit</text>
</svg>
</div>
<figcaption>Master nodes run the brain; Worker nodes run your apps. Both have kubelet and kube-proxy.</figcaption>
</figure>

### Why master nodes don't run your application pods

Master nodes are **tainted** by default with `node-role.kubernetes.io/control-plane:NoSchedule`. This taint repels regular pods — keeping the control plane isolated so a runaway application can't consume all CPU/memory and crash the brain of the cluster. You *can* remove this taint (common on small single-node dev clusters like Minikube), but in production, keep it.

### Master Node in managed Kubernetes (EKS, GKE, AKS)

On **AWS EKS**, you never see or SSH into the master nodes. AWS manages them entirely — they run across 3 AZs, are auto-healed, and etcd is backed up. The `kubectl get nodes` command only shows your worker nodes. The master is invisible to you, exposed only through the API Server endpoint (a URL like `https://ABC123.gr7.ap-south-1.eks.amazonaws.com`).

| Aspect | Self-managed (kubeadm) | Managed (EKS/GKE/AKS) |
|---|---|---|
| Master visibility | You see master nodes in `kubectl get nodes` | Master nodes are hidden — you only see the API endpoint |
| Master maintenance | You patch, upgrade, backup etcd yourself | Cloud provider handles everything automatically |
| Cost | You pay for the master VMs | EKS charges $0.10/hour for the control plane (no VM cost) |
| HA setup | You provision 3+ masters yourself, configure etcd cluster | Built-in: 3 masters across 3 AZs by default |
| etcd | Runs on master nodes, you manage backups | Managed etcd, automatic backups every 5 minutes |

> [!NOTE]
> **Key terminology:** "Master Node" and "Control Plane Node" mean the same thing. The K8s community moved away from "master/slave" terminology. In documentation, you'll see "control plane node." In conversation and interviews, people still say "master node." Both refer to the node(s) running API Server, Scheduler, Controller Manager, and etcd.

> [!WARNING]
> **Edge Case: Running pods on master nodes**
>
> In small clusters or dev environments, you can remove the taint to allow scheduling on masters: `kubectl taint nodes master-01 node-role.kubernetes.io/control-plane:NoSchedule-` (the trailing `-` removes the taint). But in production, a misbehaving pod could OOMKill the API Server or etcd — never do this in production.

> [!WARNING]
> **Edge Case: How many master nodes?**
>
> 1 master: development only. If it dies, cluster is brain-dead. 3 masters: production minimum. etcd needs 2/3 alive for quorum. 5 masters: large-scale clusters where you want to survive 2 simultaneous failures. Never use an even number — etcd quorum with 4 nodes still only tolerates 1 failure (same as 3), so you waste a node.

## 6. API Server — In Detail

The `kube-apiserver` is the front door to the entire cluster. Every single interaction — from `kubectl` commands to kubelet status reports to controller watch streams — is a REST API call to this server.

### Key responsibilities

It authenticates every request (via certificates, tokens, or OIDC), authorises it (RBAC), runs admission controllers (mutating/validating webhooks), validates the object schema, and then persists the object to etcd. It also serves the **watch** API — long-lived streaming connections where components subscribe to changes ("tell me whenever a new pod is created").

> [!WARNING]
> **Edge Case: API Server rate limiting**
>
> Too many concurrent requests can overwhelm the API server. K8s has **API Priority and Fairness** (APF) — classifying requests into priority levels and queues. System-critical requests (kubelet heartbeats) get higher priority than user kubectl commands. If you see `429 Too Many Requests`, your clients are sending too many calls.

> [!WARNING]
> **Edge Case: etcd database size limit**
>
> etcd has a default limit of 2 GB. If you store too many objects (10,000+ ConfigMaps with large data), etcd can fill up and the API server starts rejecting writes. Monitor etcd size and compact/defrag regularly. K8s uses **lease-based leader election** to prevent split-brain in multi-master setups.

## 7. Scheduler — Deep Dive

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 300" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Scheduler Decision Process</text>
<rect x="20" y="60" width="140" height="55" rx="8" fill="var(--os)" stroke="var(--o)"/>
<text x="90" y="82" text-anchor="middle" font-size="11" font-weight="600" fill="var(--o)">New Pod</text>
<text x="90" y="100" text-anchor="middle" font-size="9" fill="var(--td)">nodeName: (empty)</text>
<text x="90" y="48" text-anchor="middle" font-size="9" fill="var(--td)">needs: 500m CPU, 1Gi RAM</text>
<line x1="160" y1="87" x2="195" y2="87" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="195" y="40" width="170" height="145" rx="10" fill="var(--accent)" fill-opacity=".06" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="280" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">FILTER (predicates)</text>
<text x="205" y="82" font-size="9" fill="var(--td)">✗ Node A: only 200m CPU free</text>
<text x="205" y="98" font-size="9" fill="var(--td)">✗ Node B: tainted NoSchedule</text>
<text x="205" y="114" font-size="9" fill="var(--td)">✗ Node C: wrong AZ (affinity)</text>
<text x="205" y="130" font-size="9" fill="var(--td)">✓ Node D: 2000m CPU, 4Gi free</text>
<text x="205" y="146" font-size="9" fill="var(--td)">✓ Node E: 1500m CPU, 3Gi free</text>
<text x="205" y="164" font-size="9" fill="var(--td)">✓ Node F: 800m CPU, 2Gi free</text>
<line x1="365" y1="112" x2="405" y2="112" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="405" y="40" width="180" height="145" rx="10" fill="var(--g)" fill-opacity=".06" stroke="var(--g)" stroke-opacity=".3"/>
<text x="495" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="var(--g)">SCORE (priorities)</text>
<text x="415" y="84" font-size="9" fill="var(--td)">LeastRequestedPriority:</text>
<text x="425" y="98" font-size="9" fill="var(--td)">Node D: 80 (most headroom)</text>
<text x="425" y="112" font-size="9" fill="var(--td)">Node E: 65</text>
<text x="425" y="126" font-size="9" fill="var(--td)">Node F: 40</text>
<text x="415" y="146" font-size="9" fill="var(--td)">InterPodAffinity:</text>
<text x="425" y="160" font-size="9" fill="var(--td)">Node E: +20 (preferred zone)</text>
<text x="415" y="178" font-size="9" fill="var(--g)">Winner: Node E (85 total)</text>
<line x1="585" y1="112" x2="620" y2="112" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="620" y="70" width="140" height="85" rx="10" fill="var(--p)" fill-opacity=".08" stroke="var(--p)"/>
<text x="690" y="94" text-anchor="middle" font-size="12" font-weight="700" fill="var(--p)">BIND</text>
<text x="690" y="114" text-anchor="middle" font-size="9" fill="var(--td)">API Server updates</text>
<text x="690" y="128" text-anchor="middle" font-size="9" fill="var(--td)">pod.spec.nodeName</text>
<text x="690" y="142" text-anchor="middle" font-size="9" fill="var(--td)">= "Node E"</text>
<rect x="20" y="210" width="740" height="80" rx="10" fill="var(--code)" stroke="var(--border)"/>
<text x="40" y="232" font-size="11" font-weight="600" fill="var(--tb)">Built-in scoring functions</text>
<text x="40" y="252" font-size="10" fill="var(--td)">LeastRequestedPriority — prefer nodes with more free resources</text>
<text x="40" y="268" font-size="10" fill="var(--td)">BalancedResourceAllocation — prefer nodes where CPU and memory usage are similar</text>
<text x="40" y="284" font-size="10" fill="var(--td)">SelectorSpreadPriority — spread pods across zones and nodes to improve availability</text>
</svg>
</div>
</figure>

> [!WARNING]
> **Edge Case: Pod Unschedulable**
>
> If no node passes the filter phase, the pod stays `Pending` with event `FailedScheduling: 0/5 nodes are available: 3 Insufficient cpu, 2 node(s) had taint`. Solutions: add more nodes (Cluster Autoscaler), reduce pod resource requests, remove taints, or fix affinity rules.

## 8. Services — Stable Networking

Pods get random IPs and die constantly. A **Service** creates a stable virtual IP (ClusterIP) + DNS name that load-balances traffic across a set of pods matched by label selector.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 300" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">How a Service routes traffic (kube-proxy iptables mode)</text>
<rect x="20" y="80" width="160" height="50" rx="8" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="100" y="102" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">Next.js Pod</text>
<text x="100" y="120" text-anchor="middle" font-size="9" fill="var(--td)">calls java-api-svc:8080</text>
<line x1="180" y1="105" x2="240" y2="105" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<text x="210" y="96" text-anchor="middle" font-size="8" fill="var(--td)">DNS lookup</text>
<rect x="240" y="60" width="120" height="36" rx="6" fill="var(--cs)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="300" y="83" text-anchor="middle" font-size="10" font-weight="600" fill="var(--c)">CoreDNS</text>
<text x="300" y="110" text-anchor="middle" font-size="8" fill="var(--td)">→ returns 10.96.0.14</text>
<line x1="360" y1="78" x2="420" y2="78" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="420" y="55" width="200" height="55" rx="10" fill="var(--accent)" fill-opacity=".1" stroke="var(--accent)" stroke-width="1.5"/>
<text x="520" y="77" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">Service: java-api-svc</text>
<text x="520" y="97" text-anchor="middle" font-size="9" fill="var(--td)">ClusterIP: 10.96.0.14:8080</text>
<rect x="430" y="130" width="180" height="34" rx="6" fill="var(--os)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="520" y="152" text-anchor="middle" font-size="10" font-weight="600" fill="var(--o)">kube-proxy (iptables rules)</text>
<line x1="520" y1="110" x2="520" y2="130" stroke="var(--o)" stroke-width="1"/>
<line x1="480" y1="164" x2="140" y2="210" stroke="var(--g)" stroke-width="1.2" opacity=".5"/>
<line x1="520" y1="164" x2="390" y2="210" stroke="var(--g)" stroke-width="1.2" opacity=".5"/>
<line x1="560" y1="164" x2="640" y2="210" stroke="var(--g)" stroke-width="1.2" opacity=".5"/>
<text x="310" y="192" font-size="8" fill="var(--td)">random iptables probability rules (⅓ each)</text>
<rect x="50" y="210" width="180" height="65" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="140" y="234" text-anchor="middle" font-size="11" font-weight="500" fill="var(--g)">Pod: java-api-a1b2c</text>
<text x="140" y="250" text-anchor="middle" font-size="9" fill="var(--td)">10.244.1.5:8080</text>
<text x="140" y="266" text-anchor="middle" font-size="8" fill="var(--g)">Ready ✓</text>
<rect x="300" y="210" width="180" height="65" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="390" y="234" text-anchor="middle" font-size="11" font-weight="500" fill="var(--g)">Pod: java-api-d3e4f</text>
<text x="390" y="250" text-anchor="middle" font-size="9" fill="var(--td)">10.244.2.9:8080</text>
<text x="390" y="266" text-anchor="middle" font-size="8" fill="var(--g)">Ready ✓</text>
<rect x="550" y="210" width="180" height="65" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="640" y="234" text-anchor="middle" font-size="11" font-weight="500" fill="var(--g)">Pod: java-api-g5h6i</text>
<text x="640" y="250" text-anchor="middle" font-size="9" fill="var(--td)">10.244.3.2:8080</text>
<text x="640" y="266" text-anchor="middle" font-size="8" fill="var(--g)">Ready ✓</text>
</svg>
</div>
</figure>

### All four Service types compared

| Type | Scope | How it works | Use case |
|---|---|---|---|
| ClusterIP | Internal only | Virtual IP inside the cluster. Not reachable from outside. | Backend APIs, databases, internal microservices |
| NodePort | External via node IP | Opens port 30000-32767 on every node. Traffic: NodeIP:NodePort → Service → Pod. | Dev/test, simple exposures. Not production-grade. |
| LoadBalancer | External via cloud LB | Provisions a cloud load balancer (AWS ALB/NLB). Gets a public DNS. | Exposing a single service publicly. Costs $$$ per LB. |
| ExternalName | DNS alias | Maps a Service name to an external DNS name (CNAME). No proxying. | Pointing to RDS or external APIs via K8s DNS. |

- **Endpoints**: The list of Pod IPs that a Service routes to. Kubernetes automatically updates this list when pods are created/destroyed. The Endpoints controller watches for pod changes and updates the Endpoints object. You can see them with `kubectl get endpoints java-api-svc`.
- **Headless Service**: A Service with `clusterIP: None`. Instead of a virtual IP, DNS returns the actual pod IPs directly. Used for stateful workloads (databases) where clients need to connect to specific pods (e.g. Kafka broker 0, broker 1).

> [!WARNING]
> **Edge Case: Service has no endpoints**
>
> If `kubectl get endpoints java-api-svc` shows `<none>`, the label selector doesn't match any running, ready pods. Check: (1) your pod labels match the service selector exactly, (2) pods are in Running state, (3) readinessProbe is passing. This is the #1 cause of "service returns 503."

## 9. Deployments & the YAML File

### The hierarchy

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 700 120" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<rect x="10" y="30" width="150" height="50" rx="10" fill="var(--accent)" fill-opacity=".1" stroke="var(--accent)" stroke-width="1.5"/><text x="85" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">Deployment</text>
<line x1="160" y1="55" x2="200" y2="55" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<text x="180" y="46" text-anchor="middle" font-size="8" fill="var(--td)">manages</text>
<rect x="200" y="30" width="150" height="50" rx="10" fill="var(--p)" fill-opacity=".1" stroke="var(--p)" stroke-width="1.5"/><text x="275" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="var(--p)">ReplicaSet</text>
<line x1="350" y1="55" x2="390" y2="55" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<text x="370" y="46" text-anchor="middle" font-size="8" fill="var(--td)">manages</text>
<rect x="390" y="15" width="120" height="30" rx="6" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/><text x="450" y="35" text-anchor="middle" font-size="10" fill="var(--g)">Pod replica 1</text>
<rect x="390" y="50" width="120" height="30" rx="6" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/><text x="450" y="70" text-anchor="middle" font-size="10" fill="var(--g)">Pod replica 2</text>
<rect x="390" y="85" width="120" height="30" rx="6" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/><text x="450" y="105" text-anchor="middle" font-size="10" fill="var(--g)">Pod replica 3</text>
<text x="540" y="55" font-size="10" fill="var(--td)">You NEVER create</text>
<text x="540" y="70" font-size="10" fill="var(--td)">ReplicaSets directly.</text>
<text x="540" y="85" font-size="10" fill="var(--td)">Deployments manage them.</text>
</svg>
</div>
</figure>

### Rolling Update — visualized

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 240" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="20" y="22" font-size="12" font-weight="700" fill="var(--tb)">Rolling update: v1 → v2 (maxUnavailable:1, maxSurge:1)</text>
<text x="20" y="55" font-size="10" font-weight="600" fill="var(--td)">t=0</text>
<rect x="60" y="42" width="60" height="24" rx="4" fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-opacity=".4"/><text x="90" y="59" text-anchor="middle" font-size="9" fill="var(--accent)">v1</text>
<rect x="128" y="42" width="60" height="24" rx="4" fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-opacity=".4"/><text x="158" y="59" text-anchor="middle" font-size="9" fill="var(--accent)">v1</text>
<rect x="196" y="42" width="60" height="24" rx="4" fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-opacity=".4"/><text x="226" y="59" text-anchor="middle" font-size="9" fill="var(--accent)">v1</text>
<text x="280" y="55" font-size="9" fill="var(--td)">3 v1 pods running</text>
<text x="20" y="95" font-size="10" font-weight="600" fill="var(--td)">t=1</text>
<rect x="60" y="82" width="60" height="24" rx="4" fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-opacity=".4"/><text x="90" y="99" text-anchor="middle" font-size="9" fill="var(--accent)">v1</text>
<rect x="128" y="82" width="60" height="24" rx="4" fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-opacity=".4"/><text x="158" y="99" text-anchor="middle" font-size="9" fill="var(--accent)">v1</text>
<rect x="196" y="82" width="60" height="24" rx="4" fill="var(--rs)" stroke="var(--r)" stroke-dasharray="3 2"/><text x="226" y="99" text-anchor="middle" font-size="9" fill="var(--r)">v1 ↓</text>
<rect x="264" y="82" width="60" height="24" rx="4" fill="var(--gs)" stroke="var(--g)"/><text x="294" y="99" text-anchor="middle" font-size="9" fill="var(--g)">v2 ↑</text>
<text x="340" y="95" font-size="9" fill="var(--td)">Kill 1 old, create 1 new (surge)</text>
<text x="20" y="135" font-size="10" font-weight="600" fill="var(--td)">t=2</text>
<rect x="60" y="122" width="60" height="24" rx="4" fill="var(--accent)" fill-opacity=".15" stroke="var(--accent)" stroke-opacity=".4"/><text x="90" y="139" text-anchor="middle" font-size="9" fill="var(--accent)">v1</text>
<rect x="128" y="122" width="60" height="24" rx="4" fill="var(--rs)" stroke="var(--r)" stroke-dasharray="3 2"/><text x="158" y="139" text-anchor="middle" font-size="9" fill="var(--r)">v1 ↓</text>
<rect x="196" y="122" width="60" height="24" rx="4" fill="var(--gs)" stroke="var(--g)"/><text x="226" y="139" text-anchor="middle" font-size="9" fill="var(--g)">v2 ✓</text>
<rect x="264" y="122" width="60" height="24" rx="4" fill="var(--gs)" stroke="var(--g)"/><text x="294" y="139" text-anchor="middle" font-size="9" fill="var(--g)">v2 ↑</text>
<text x="340" y="135" font-size="9" fill="var(--td)">v2 pod ready, kill next v1</text>
<text x="20" y="175" font-size="10" font-weight="600" fill="var(--td)">t=3</text>
<rect x="60" y="162" width="60" height="24" rx="4" fill="var(--gs)" stroke="var(--g)"/><text x="90" y="179" text-anchor="middle" font-size="9" fill="var(--g)">v2 ✓</text>
<rect x="128" y="162" width="60" height="24" rx="4" fill="var(--gs)" stroke="var(--g)"/><text x="158" y="179" text-anchor="middle" font-size="9" fill="var(--g)">v2 ✓</text>
<rect x="196" y="162" width="60" height="24" rx="4" fill="var(--gs)" stroke="var(--g)"/><text x="226" y="179" text-anchor="middle" font-size="9" fill="var(--g)">v2 ✓</text>
<text x="280" y="175" font-size="9" fill="var(--g)">✓ Complete! Zero downtime.</text>
<text x="20" y="220" font-size="10" fill="var(--td)">At every step, at least 2 pods are serving traffic. Users never see an error.</text>
<text x="20" y="236" font-size="10" fill="var(--r)">If v2 fails readinessProbe, the rollout pauses automatically. Run kubectl rollout undo to revert.</text>
</svg>
</div>
</figure>

### Fully annotated deployment.yaml

```yaml title="java-api-deployment.yaml — every field explained"
apiVersion: apps/v1            # API group. apps/v1 is the stable Deployment API.
kind: Deployment               # Resource type.
metadata:
  name: java-api               # Unique name within the namespace.
  namespace: production         # Which namespace (default if omitted).
  labels:
    app: java-api              # Labels on the Deployment itself (for queries).
    version: v1.4.0
spec:
  replicas: 3                  # Desired number of identical pods.
  revisionHistoryLimit: 5      # Keep last 5 ReplicaSets for rollback.
  selector:
    matchLabels:
      app: java-api            # MUST match template labels. Immutable after creation.
  strategy:
    type: RollingUpdate        # Other option: Recreate (kill all, then create all).
    rollingUpdate:
      maxUnavailable: 1        # Max pods that can be down during update.
      maxSurge: 1              # Max extra pods above replicas during update.
  template:                    # ── Pod template starts here ──
    metadata:
      labels:
        app: java-api          # These labels are on every Pod created.
      annotations:
        prometheus.io/scrape: "true"     # Prometheus discovers this pod.
        prometheus.io/port: "8080"
    spec:
      serviceAccountName: java-api-sa    # RBAC identity for this pod.
      terminationGracePeriodSeconds: 30  # Time to finish requests before SIGKILL.
      initContainers:                    # Runs BEFORE main containers.
      - name: wait-for-db
        image: busybox:1.36
        command: ['sh', '-c',
          'until nc -z postgres-svc 5432; do echo waiting...; sleep 2; done']
      containers:
      - name: java-api
        image: 123456789.dkr.ecr.ap-south-1.amazonaws.com/java-api:v1.4.0
        ports:
        - containerPort: 8080
          protocol: TCP
        resources:
          requests:             # GUARANTEED minimum. Scheduler uses this.
            cpu: "500m"        # 500 millicores = 0.5 CPU core.
            memory: "512Mi"    # 512 mebibytes.
          limits:               # MAXIMUM allowed. Exceeding = throttle (CPU) or OOMKill (memory).
            cpu: "1000m"
            memory: "1Gi"
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "production"
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: password
        - name: DB_HOST
          valueFrom:
            configMapKeyRef:
              name: app-config
              key: db_host
        livenessProbe:          # Is the container alive? Failure = restart container.
          httpGet:
            path: /actuator/health/liveness
            port: 8080
          initialDelaySeconds: 30  # Wait before first check (JVM startup).
          periodSeconds: 10        # Check every 10s.
          failureThreshold: 3     # 3 consecutive failures = restart.
        readinessProbe:          # Is it ready for traffic? Failure = remove from Service endpoints.
          httpGet:
            path: /actuator/health/readiness
            port: 8080
          initialDelaySeconds: 10
          periodSeconds: 5
          failureThreshold: 3
        startupProbe:            # For slow-starting apps. Disables liveness/readiness until it passes.
          httpGet:
            path: /actuator/health
            port: 8080
          failureThreshold: 30   # 30 × 10s = up to 5 min to start.
          periodSeconds: 10
        volumeMounts:
        - name: config-volume
          mountPath: /app/config
          readOnly: true
      volumes:
      - name: config-volume
        configMap:
          name: java-api-config
```

- **requests**: The guaranteed minimum resources. The Scheduler uses this to find a node with enough capacity. If you request 500m CPU and the node has 500m free, the pod can be scheduled. Your pod always gets at least this much.
- **limits**: The maximum a container can use. If it tries to use more CPU, it gets throttled. If it uses more memory, it gets OOMKilled. Set limits to prevent a runaway container from starving others on the same node.
- **livenessProbe**: Checks if the container is alive. If this fails `failureThreshold` times in a row, kubelet kills and restarts the container. Use this to catch deadlocks where the process is alive but stuck.
- **readinessProbe**: Checks if the container is ready to receive traffic. If this fails, the pod is removed from Service endpoints — it stays alive but stops getting traffic. Use this during startup and when the app needs to temporarily drain (e.g., waiting for cache warmup).
- **startupProbe**: For apps that take a long time to start (JVM, .NET). Until this probe passes, liveness and readiness probes are paused. Without it, the liveness probe might kill a container that's still booting.

## 9b. pod.yaml vs service.yaml vs deployment.yaml — Do You Need All of Them?

This is one of the most common questions. Kubernetes has several resource types, each with its own YAML file. Let's look at what each one does, when you need it, and whether you can skip some.

### The three core YAML files

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 400" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Relationship: deployment.yaml creates pods, service.yaml exposes them</text>
<rect x="20" y="48" width="230" height="170" rx="10" fill="var(--r)" fill-opacity=".06" stroke="var(--r)" stroke-opacity=".3" stroke-width="1.5"/>
<text x="135" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="var(--r)">pod.yaml</text>
<text x="135" y="90" text-anchor="middle" font-size="10" fill="var(--td)">Creates a SINGLE pod</text>
<text x="30" y="114" font-size="9.5" fill="var(--td)">• No auto-restart if it dies</text>
<text x="30" y="130" font-size="9.5" fill="var(--td)">• No scaling (always exactly 1)</text>
<text x="30" y="146" font-size="9.5" fill="var(--td)">• No rolling updates</text>
<text x="30" y="162" font-size="9.5" fill="var(--td)">• No rollbacks</text>
<text x="30" y="182" font-size="9.5" fill="var(--r)">❌ Almost NEVER used in prod</text>
<text x="30" y="198" font-size="9.5" fill="var(--td)">Use only for: one-off debugging,</text>
<text x="30" y="212" font-size="9.5" fill="var(--td)">quick tests, learning K8s</text>
<rect x="275" y="48" width="230" height="170" rx="10" fill="var(--g)" fill-opacity=".06" stroke="var(--g)" stroke-opacity=".3" stroke-width="1.5"/>
<text x="390" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g)">deployment.yaml</text>
<text x="390" y="90" text-anchor="middle" font-size="10" fill="var(--td)">Creates MULTIPLE managed pods</text>
<text x="285" y="114" font-size="9.5" fill="var(--td)">• Auto-restarts crashed pods</text>
<text x="285" y="130" font-size="9.5" fill="var(--td)">• Scale to N replicas</text>
<text x="285" y="146" font-size="9.5" fill="var(--td)">• Rolling updates built-in</text>
<text x="285" y="162" font-size="9.5" fill="var(--td)">• Rollback to any revision</text>
<text x="285" y="182" font-size="9.5" fill="var(--g)">✅ THE standard way to run apps</text>
<text x="285" y="198" font-size="9.5" fill="var(--td)">Contains a pod template inside</text>
<text x="285" y="212" font-size="9.5" fill="var(--td)">it — so pod.yaml is redundant</text>
<rect x="530" y="48" width="230" height="170" rx="10" fill="var(--accent)" fill-opacity=".06" stroke="var(--accent)" stroke-opacity=".3" stroke-width="1.5"/>
<text x="645" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="var(--accent)">service.yaml</text>
<text x="645" y="90" text-anchor="middle" font-size="10" fill="var(--td)">Creates a NETWORK endpoint</text>
<text x="540" y="114" font-size="9.5" fill="var(--td)">• Stable IP + DNS name</text>
<text x="540" y="130" font-size="9.5" fill="var(--td)">• Load-balances across pods</text>
<text x="540" y="146" font-size="9.5" fill="var(--td)">• Survives pod restarts</text>
<text x="540" y="162" font-size="9.5" fill="var(--td)">• Required for pod-to-pod comms</text>
<text x="540" y="182" font-size="9.5" fill="var(--accent)">✅ Needed if anything talks TO</text>
<text x="540" y="198" font-size="9.5" fill="var(--accent)">your pods (other pods, users,</text>
<text x="540" y="212" font-size="9.5" fill="var(--accent)">load balancers)</text>
<text x="390" y="250" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tb)">deployment.yaml already contains the pod template:</text>
<path d="M390 260 L390 280 L135 280 L135 300" stroke="var(--r)" stroke-width="1.5" stroke-dasharray="5 3" fill="none"/>
<text x="220" y="296" font-size="9" fill="var(--r)">pod spec is embedded inside deployment</text>
<rect x="50" y="306" width="680" height="80" rx="8" fill="var(--code)" stroke="var(--border)"/>
<text x="70" y="328" font-size="10" fill="var(--g)">deployment.yaml contains spec.template (= the pod spec):</text>
<text x="70" y="346" font-size="10" fill="var(--td)">spec.template.spec.containers → exactly the same fields as a standalone pod.yaml</text>
<text x="70" y="364" font-size="10" fill="var(--td)">spec.template.metadata.labels → must match spec.selector.matchLabels AND service selector</text>
<text x="70" y="380" font-size="10" fill="var(--y)">So deployment.yaml = pod.yaml + replication + rolling updates + rollback. That's why pod.yaml is never used directly.</text>
</svg>
</div>
</figure>

### What a standalone pod.yaml looks like (for learning only)

```yaml title="pod.yaml — you'll almost never use this in production"
apiVersion: v1
kind: Pod                          # Just a bare pod — no controller manages it
metadata:
  name: java-api-test              # Fixed name. Can't have 2 with same name.
  labels:
    app: java-api
spec:
  containers:
  - name: java-api
    image: 123456789.dkr.ecr.ap-south-1.amazonaws.com/java-api:v1.4.0
    ports:
    - containerPort: 8080
    resources:
      requests:
        cpu: "500m"
        memory: "512Mi"

# ⚠️ If this pod crashes, NOBODY restarts it.
# ⚠️ You can't scale it — it's always just 1.
# ⚠️ You can't do rolling updates.
# ⚠️ This is why you use a Deployment instead.
```

### What a service.yaml looks like

```yaml title="service.yaml — every field explained"
apiVersion: v1
kind: Service
metadata:
  name: java-api-svc               # This becomes the DNS name:
  namespace: production             #   java-api-svc.production.svc.cluster.local
  labels:
    app: java-api                  # Labels on the Service itself (for queries)
spec:
  type: ClusterIP                  # ClusterIP | NodePort | LoadBalancer | ExternalName
  selector:
    app: java-api                  # ← MUST match the labels on your Pods
                                   #   (from deployment.yaml → spec.template.metadata.labels)
  ports:
  - name: http                     # Name is required when you have multiple ports
    port: 8080                     # Port the Service listens on (what clients use)
    targetPort: 8080               # Port on the container (containerPort in pod spec)
    protocol: TCP                  # TCP (default) or UDP
  # For NodePort, you'd add:
  # - nodePort: 30080              # External port on every node (30000-32767)
  sessionAffinity: None            # None (round-robin) or ClientIP (sticky sessions)
```

### The answer: Can one file do everything?

> [!TIP]
> **Yes — you can put everything in ONE file** using the `---` YAML document separator. A single `all-in-one.yaml` can define a Deployment, a Service, an Ingress, a ConfigMap, and a Secret — all applied with one `kubectl apply -f all-in-one.yaml`. Kubernetes doesn't care about file boundaries — it cares about the `kind:` field inside each document.

```yaml title="all-in-one.yaml — Deployment + Service + Ingress in a single file"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: java-api
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: java-api
  template:
    metadata:
      labels:
        app: java-api
    spec:
      containers:
      - name: java-api
        image: 123456789.dkr.ecr.ap-south-1.amazonaws.com/java-api:v1.4.0
        ports:
        - containerPort: 8080
        resources:
          requests: { cpu: "500m", memory: "512Mi" }
          limits:   { cpu: "1000m", memory: "1Gi" }
---                                    # ← YAML document separator
apiVersion: v1
kind: Service
metadata:
  name: java-api-svc
  namespace: production
spec:
  type: ClusterIP
  selector:
    app: java-api                     # ← matches pod labels above
  ports:
  - port: 8080
    targetPort: 8080
---                                    # ← another document separator
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: java-api-ingress
  namespace: production
  annotations:
    kubernetes.io/ingress.class: alb
spec:
  rules:
  - host: api.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: java-api-svc       # ← references the Service above
            port:
              number: 8080
```

### Single file vs multiple files — which is better?

| Approach | Pros | Cons | When to use |
|---|---|---|---|
| Single file | Simple, one `kubectl apply`, easy to review | Hard to manage when it grows to 500+ lines. Can't version resources independently. | Small apps, quick prototyping, learning |
| Separate files | Each resource has its own lifecycle. Clear Git diffs. Easy to reuse. | More files to manage. Must apply a directory: `kubectl apply -f k8s/` | Production. Standard practice. |
| Helm chart | Templated YAML with variables. Package multiple resources as one versioned unit. | Learning curve. Abstracts away raw YAML. | Teams, reusable infra, complex apps |
| Kustomize | Overlay system: base YAML + environment patches. Built into kubectl. | Can't do complex logic (loops, conditionals). | Multi-environment: dev/staging/prod overlays |

```text title="Typical production file structure"
k8s/
├── base/
│   ├── deployment.yaml        # Deployment (includes pod template)
│   ├── service.yaml           # Service
│   ├── ingress.yaml           # Ingress rules
│   ├── configmap.yaml         # Non-sensitive config
│   ├── hpa.yaml               # Autoscaling rules
│   └── kustomization.yaml     # Kustomize base
├── overlays/
│   ├── staging/
│   │   ├── kustomization.yaml # replicas: 1, staging image tag
│   │   └── patch-replicas.yaml
│   └── production/
│       ├── kustomization.yaml # replicas: 3, prod image tag, resource limits
│       └── patch-replicas.yaml
└── secrets/                   # Not in Git! Managed via Sealed Secrets or external
    └── db-credentials.yaml

# Deploy to staging:
kubectl apply -k k8s/overlays/staging/

# Deploy to production:
kubectl apply -k k8s/overlays/production/
```

### Which resources are REQUIRED for a working app?

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 200" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Minimum → Typical → Full Production Stack</text>
<rect x="20" y="42" width="220" height="140" rx="10" fill="var(--g)" fill-opacity=".06" stroke="var(--g)"/>
<text x="130" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="var(--g)">Minimum (it runs)</text>
<text x="32" y="86" font-size="10" fill="var(--t)">✓ deployment.yaml</text>
<text x="32" y="106" font-size="10" fill="var(--td)">That's it. Pods run. But nothing</text>
<text x="32" y="122" font-size="10" fill="var(--td)">can talk to them from outside</text>
<text x="32" y="142" font-size="10" fill="var(--td)">or from other pods (no Service).</text>
<text x="32" y="162" font-size="10" fill="var(--td)">Useful for: batch jobs, workers</text>
<text x="32" y="176" font-size="10" fill="var(--td)">that only consume from a queue.</text>
<rect x="270" y="42" width="220" height="140" rx="10" fill="var(--accent)" fill-opacity=".06" stroke="var(--accent)"/>
<text x="380" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">Typical (functional)</text>
<text x="282" y="86" font-size="10" fill="var(--t)">✓ deployment.yaml</text>
<text x="282" y="104" font-size="10" fill="var(--t)">✓ service.yaml</text>
<text x="282" y="122" font-size="10" fill="var(--td)">Now pods have a stable endpoint.</text>
<text x="282" y="140" font-size="10" fill="var(--td)">Other pods can call this service.</text>
<text x="282" y="158" font-size="10" fill="var(--td)">Add Ingress if external users</text>
<text x="282" y="176" font-size="10" fill="var(--td)">need to reach it.</text>
<rect x="520" y="42" width="240" height="140" rx="10" fill="var(--p)" fill-opacity=".06" stroke="var(--p)"/>
<text x="640" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="var(--p)">Production (complete)</text>
<text x="532" y="84" font-size="10" fill="var(--t)">✓ deployment.yaml</text>
<text x="532" y="100" font-size="10" fill="var(--t)">✓ service.yaml</text>
<text x="532" y="116" font-size="10" fill="var(--t)">✓ ingress.yaml</text>
<text x="532" y="132" font-size="10" fill="var(--t)">✓ configmap.yaml</text>
<text x="532" y="148" font-size="10" fill="var(--t)">✓ secret.yaml (or external)</text>
<text x="532" y="164" font-size="10" fill="var(--t)">✓ hpa.yaml (autoscaling)</text>
<text x="532" y="180" font-size="10" fill="var(--t)">✓ networkpolicy.yaml</text>
</svg>
</div>
</figure>

> [!WARNING]
> **Edge Case: I applied deployment.yaml but my app isn't reachable**
>
> The Deployment only creates pods — it doesn't expose them. Without a Service, nothing can route traffic to your pods (not even other pods in the cluster). You MUST create a Service. And for external traffic, you need either a LoadBalancer-type Service or an Ingress.

> [!WARNING]
> **Edge Case: Label mismatch between Deployment and Service**
>
> The Service `spec.selector` must exactly match the Deployment's `spec.template.metadata.labels`. If you have `app: java-api` in the Deployment but `app: java` in the Service, the Service finds zero pods. `kubectl get endpoints` will show `<none>`. This is the #1 K8s connectivity issue.

## 10. High Availability — When the Control Plane Fails

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 280" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">HA Control Plane — 3 masters across Availability Zones</text>
<rect x="20" y="40" width="230" height="110" rx="10" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="135" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="var(--g)">Master 1 (AZ-a) ✓ LEADER</text>
<text x="30" y="82" font-size="9" fill="var(--td)">API Server (active)</text>
<text x="30" y="96" font-size="9" fill="var(--td)">Scheduler (active — won leader election)</text>
<text x="30" y="110" font-size="9" fill="var(--td)">Controller Mgr (active — won election)</text>
<text x="30" y="124" font-size="9" fill="var(--td)">etcd member 1 (LEADER)</text>
<text x="30" y="140" font-size="9" fill="var(--y)">All writes go through this etcd leader</text>
<rect x="275" y="40" width="230" height="110" rx="10" fill="var(--card)" stroke="var(--g)" stroke-opacity=".2"/>
<text x="390" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="var(--g)">Master 2 (AZ-b) standby</text>
<text x="285" y="82" font-size="9" fill="var(--td)">API Server (active — all API servers are active)</text>
<text x="285" y="96" font-size="9" fill="var(--td)">Scheduler (standby — lost leader election)</text>
<text x="285" y="110" font-size="9" fill="var(--td)">Controller Mgr (standby)</text>
<text x="285" y="124" font-size="9" fill="var(--td)">etcd member 2 (follower)</text>
<rect x="530" y="40" width="230" height="110" rx="10" fill="var(--card)" stroke="var(--g)" stroke-opacity=".2"/>
<text x="645" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="var(--g)">Master 3 (AZ-c) standby</text>
<text x="540" y="82" font-size="9" fill="var(--td)">API Server (active)</text>
<text x="540" y="96" font-size="9" fill="var(--td)">Scheduler (standby)</text>
<text x="540" y="110" font-size="9" fill="var(--td)">Controller Mgr (standby)</text>
<text x="540" y="124" font-size="9" fill="var(--td)">etcd member 3 (follower)</text>
<rect x="260" y="168" width="260" height="36" rx="8" fill="var(--os)" stroke="var(--o)"/>
<text x="390" y="191" text-anchor="middle" font-size="11" font-weight="600" fill="var(--o)">Internal NLB — balances API traffic across all 3</text>
<line x1="135" y1="150" x2="310" y2="168" stroke="var(--td)" stroke-width="1" opacity=".3"/>
<line x1="390" y1="150" x2="390" y2="168" stroke="var(--td)" stroke-width="1" opacity=".3"/>
<line x1="645" y1="150" x2="470" y2="168" stroke="var(--td)" stroke-width="1" opacity=".3"/>
<rect x="20" y="220" width="740" height="50" rx="8" fill="var(--code)" stroke="var(--border)"/>
<text x="40" y="240" font-size="10" fill="var(--tb)">If Master 1 dies:</text>
<text x="40" y="258" font-size="10" fill="var(--td)">etcd: member 2 or 3 elected new leader (Raft). Scheduler/Controller Mgr: new leader election in ~15s. API traffic: NLB routes to 2 &amp; 3. No downtime.</text>
</svg>
</div>
</figure>

> [!TIP]
> **AWS EKS manages all of this for you.** The control plane runs across 3 AZs, etcd is automatically backed up, and failed components are auto-recovered. You never SSH into master nodes. You only manage worker nodes (or use Fargate to skip even that).

> [!WARNING]
> **Edge Case: etcd quorum loss**
>
> With 3 etcd members, you need 2 alive (majority) for writes. If 2 die simultaneously, the cluster becomes read-only — existing pods keep running but no new deployments, scaling, or healing. With 5 members, you can survive 2 failures. This is why odd numbers matter.

> [!WARNING]
> **Edge Case: Control plane down but workers are fine**
>
> Existing pods continue to run normally. kubelet keeps containers alive, kube-proxy keeps routing. But: no new pods, no scaling, no healing, no deployments, no kubectl. It's like a body without a brain — muscles still work but there's no coordination.

## 11. Cloud Load Balancer

When you create a Service with `type: LoadBalancer`, the Cloud Controller Manager talks to AWS and provisions a real load balancer. This gives your service a public-facing endpoint.

| AWS LB Type | OSI Layer | When to use | K8s annotation |
|---|---|---|---|
| ALB | Layer 7 (HTTP) | HTTP/HTTPS routing, path-based rules, WebSocket, gRPC. Best for web apps. | `alb` via Ingress |
| NLB | Layer 4 (TCP/UDP) | Raw TCP, ultra-low latency, static IPs. Best for gRPC, databases, gaming. | `service.beta.kubernetes.io/aws-load-balancer-type: nlb` |
| CLB | Layer 4/7 (legacy) | Don't use. Old generation. Default if you don't specify. | Default (avoid) |

> [!WARNING]
> **Edge Case: One LoadBalancer per Service = expensive**
>
> Each AWS ALB costs ~$16/month + data transfer. If you have 10 services, that's $160/month just for load balancers. Solution: use Ingress (one ALB, multiple services). This is why Ingress exists.

## 12. Ingress — The Smart Router

Ingress is a K8s object that defines HTTP routing rules. It needs an **Ingress Controller** (a pod running nginx, Traefik, or the AWS LB Controller) to actually implement those rules.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 400" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Ingress: Host-based + Path-based Routing</text>
<text x="390" y="52" text-anchor="middle" font-size="12" fill="var(--td)">Internet → DNS → AWS ALB</text>
<line x1="390" y1="58" x2="390" y2="78" stroke="var(--td)" stroke-width="1.5"/>
<rect x="250" y="78" width="280" height="42" rx="8" fill="var(--os)" stroke="var(--o)"/>
<text x="390" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="var(--o)">AWS ALB (TLS terminates here)</text>
<line x1="390" y1="120" x2="390" y2="142" stroke="var(--td)" stroke-width="1.5"/>
<rect x="230" y="142" width="320" height="42" rx="8" fill="var(--ps)" stroke="var(--p)"/>
<text x="390" y="168" text-anchor="middle" font-size="12" font-weight="700" fill="var(--p)">AWS Load Balancer Controller (Ingress Controller)</text>
<line x1="300" y1="184" x2="130" y2="220" stroke="var(--accent)" stroke-width="1.2" opacity=".5"/>
<line x1="390" y1="184" x2="390" y2="220" stroke="var(--g)" stroke-width="1.2" opacity=".5"/>
<line x1="480" y1="184" x2="660" y2="220" stroke="var(--c)" stroke-width="1.2" opacity=".5"/>
<rect x="20" y="220" width="220" height="56" rx="8" fill="var(--as)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="130" y="244" text-anchor="middle" font-size="10" font-weight="600" fill="var(--accent)">app.example.com/</text>
<text x="130" y="264" text-anchor="middle" font-size="9" fill="var(--td)">→ nextjs-svc:3000</text>
<rect x="280" y="220" width="220" height="56" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="390" y="244" text-anchor="middle" font-size="10" font-weight="600" fill="var(--g)">app.example.com/api/*</text>
<text x="390" y="264" text-anchor="middle" font-size="9" fill="var(--td)">→ java-api-svc:8080</text>
<rect x="540" y="220" width="220" height="56" rx="8" fill="var(--cs)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="650" y="244" text-anchor="middle" font-size="10" font-weight="600" fill="var(--c)">admin.example.com/*</text>
<text x="650" y="264" text-anchor="middle" font-size="9" fill="var(--td)">→ admin-svc:3001 (host-based)</text>
<rect x="40" y="296" width="75" height="28" rx="5" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".2"/><text x="77" y="315" text-anchor="middle" font-size="9" fill="var(--t)">next #1</text>
<rect x="125" y="296" width="75" height="28" rx="5" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".2"/><text x="162" y="315" text-anchor="middle" font-size="9" fill="var(--t)">next #2</text>
<rect x="300" y="296" width="75" height="28" rx="5" fill="var(--card)" stroke="var(--g)" stroke-opacity=".2"/><text x="337" y="315" text-anchor="middle" font-size="9" fill="var(--t)">java #1</text>
<rect x="385" y="296" width="75" height="28" rx="5" fill="var(--card)" stroke="var(--g)" stroke-opacity=".2"/><text x="422" y="315" text-anchor="middle" font-size="9" fill="var(--t)">java #2</text>
<rect x="565" y="296" width="75" height="28" rx="5" fill="var(--card)" stroke="var(--c)" stroke-opacity=".2"/><text x="602" y="315" text-anchor="middle" font-size="9" fill="var(--t)">admin #1</text>
<rect x="20" y="345" width="740" height="44" rx="8" fill="var(--code)" stroke="var(--border)"/>
<text x="40" y="364" font-size="10" fill="var(--tb)">TLS:</text><text x="68" y="364" font-size="10" fill="var(--td)">ACM certificate on the ALB handles HTTPS. Traffic inside the cluster is plain HTTP (encrypted by the mesh if using Istio).</text>
<text x="40" y="380" font-size="10" fill="var(--tb)">Default backend:</text><text x="148" y="380" font-size="10" fill="var(--td)">Requests matching no rule → 404 page or a custom fallback service.</text>
</svg>
</div>
</figure>

> [!WARNING]
> **Edge Case: Ingress Controller pod crashes**
>
> If the Ingress Controller pod dies, ALL external traffic stops. Run it as a Deployment with replicas=2 and `podAntiAffinity` to spread across nodes. With the AWS LB Controller specifically, the ALB continues routing based on its last known target groups — it's the controller pod restart that causes brief gaps in target group updates, not instant total outage.

> [!WARNING]
> **Edge Case: Path conflicts**
>
> If two Ingress rules define the same path, the longest match wins. `/api/v1` beats `/api`. If they're identical, the one created first takes precedence (in most controllers). Always use `pathType: Prefix` or `Exact` intentionally.

### Complete Ingress YAML — every field explained

```yaml title="ingress.yaml — production-ready with annotations explained"
apiVersion: networking.k8s.io/v1     # Stable Ingress API (since K8s 1.19)
kind: Ingress
metadata:
  name: app-ingress
  namespace: production
  annotations:
    # ── Which Ingress Controller handles this? ──
    kubernetes.io/ingress.class: alb               # Use AWS ALB (could be "nginx" for nginx-ingress)

    # ── AWS ALB-specific configuration ──
    alb.ingress.kubernetes.io/scheme: internet-facing   # internet-facing (public) or internal (private)
    alb.ingress.kubernetes.io/target-type: ip            # "ip" = route to pod IPs directly (best for EKS)
                                                         # "instance" = route to node IPs via NodePort
    alb.ingress.kubernetes.io/certificate-arn: arn:aws:acm:ap-south-1:123456789:certificate/abc-def
                                                         # ACM cert for HTTPS/TLS
    alb.ingress.kubernetes.io/listen-ports: '[{"HTTPS":443}]'   # Only listen on 443
    alb.ingress.kubernetes.io/ssl-redirect: "443"               # Redirect HTTP→HTTPS
    alb.ingress.kubernetes.io/group.name: my-app                # Group multiple Ingress into ONE ALB
    alb.ingress.kubernetes.io/healthcheck-path: /health         # ALB health check path
    alb.ingress.kubernetes.io/healthcheck-interval-seconds: "15"
    alb.ingress.kubernetes.io/success-codes: "200,301"
    alb.ingress.kubernetes.io/wafv2-acl-arn: arn:aws:wafv2:...  # Attach WAF for DDoS/bot protection

spec:
  # ── Default backend (when no rule matches) ──
  defaultBackend:
    service:
      name: default-404-svc          # Custom 404 page service
      port:
        number: 80

  # ── TLS configuration (for nginx-ingress; ALB uses annotation above) ──
  # tls:
  # - hosts:
  #   - app.example.com
  #   secretName: tls-secret         # K8s Secret containing TLS cert+key

  # ── Routing rules ──
  rules:
  - host: app.example.com            # Match this hostname (Host header)
    http:
      paths:
      - path: /api                   # Match URL path prefix
        pathType: Prefix             # Prefix = "/api" matches "/api", "/api/users", "/api/v1/health"
                                     # Exact  = "/api" matches ONLY "/api", not "/api/users"
        backend:
          service:
            name: java-api-svc       # Route to this K8s Service
            port:
              number: 8080           # On this port

      - path: /                      # Catch-all for everything else
        pathType: Prefix
        backend:
          service:
            name: nextjs-svc
            port:
              number: 3000

  - host: admin.example.com          # Different hostname → different service
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: admin-svc
            port:
              number: 3001
```

- **pathType: Prefix**: Matches the URL path prefix. `/api` matches `/api`, `/api/`, `/api/users`, `/api/v1/data`. The most common choice. Longest prefix wins when multiple rules overlap.
- **pathType: Exact**: Matches the URL path exactly. `/api` matches only `/api` and nothing else — not `/api/`, not `/api/users`. Use for specific endpoints like health checks.
- **pathType: ImplementationSpecific**: Behaviour depends on the Ingress Controller. Avoid this — use Prefix or Exact for predictable behaviour across controllers.
- **group.name annotation**: Multiple Ingress resources with the same `group.name` share a single ALB. This lets different teams define their own Ingress YAML files that all route through one load balancer — saving cost.

> [!WARNING]
> **Edge Case: Ingress created but no ALB appears**
>
> The AWS Load Balancer Controller isn't installed, or its IAM permissions are wrong. Check: `kubectl logs -n kube-system deployment/aws-load-balancer-controller`. Common errors: missing OIDC provider, missing IAM policy for ALB creation, wrong subnet tags (`kubernetes.io/role/elb=1` must be on public subnets).

## 12b. How to Trace Where www.xyz.com Goes — Finding the IP

Given a URL like `www.xyz.com`, here's exactly how to trace the full path from domain name to the actual Kubernetes pod, and how to find every IP involved.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 420" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="var(--tb)">Tracing www.xyz.com — Every IP in the Chain</text>
<rect x="20" y="44" width="740" height="52" rx="8" fill="var(--card)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="40" y="64" font-size="11" font-weight="700" fill="var(--y)">Step 1: DNS Resolution</text>
<text x="40" y="84" font-size="10" fill="var(--td)">www.xyz.com → Route 53 (or your DNS) → returns ALB IP addresses (e.g. 52.66.148.23, 13.234.76.112)</text>
<rect x="20" y="106" width="740" height="52" rx="8" fill="var(--card)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="40" y="126" font-size="11" font-weight="700" fill="var(--o)">Step 2: Load Balancer (the public IP you see)</text>
<text x="40" y="146" font-size="10" fill="var(--td)">These IPs belong to the AWS ALB — NOT to Ingress, NOT to pods. ALB has multiple IPs (one per AZ). This is the Ingress entry point.</text>
<rect x="20" y="168" width="740" height="52" rx="8" fill="var(--card)" stroke="var(--p)" stroke-opacity=".3"/>
<text x="40" y="188" font-size="11" font-weight="700" fill="var(--p)">Step 3: Ingress Controller reads the rules</text>
<text x="40" y="208" font-size="10" fill="var(--td)">ALB routes to the Ingress Controller pod. The controller matches the Host header and path to an Ingress rule → picks the right Service.</text>
<rect x="20" y="230" width="740" height="52" rx="8" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="40" y="250" font-size="11" font-weight="700" fill="var(--accent)">Step 4: Service (virtual IP — ClusterIP)</text>
<text x="40" y="270" font-size="10" fill="var(--td)">Service IP (e.g. 10.96.0.14) is internal only — not reachable from the internet. kube-proxy's iptables rules translate it to a real pod IP.</text>
<rect x="20" y="292" width="740" height="52" rx="8" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="40" y="312" font-size="11" font-weight="700" fill="var(--g)">Step 5: Pod (the actual container running your code)</text>
<text x="40" y="332" font-size="10" fill="var(--td)">Pod IP (e.g. 10.244.1.5) — this is a VPC-internal IP. With target-type: ip, the ALB routes directly here, skipping the Service VIP.</text>
<rect x="20" y="358" width="740" height="52" rx="8" fill="var(--code)" stroke="var(--border)"/>
<text x="40" y="378" font-size="11" font-weight="700" fill="var(--tb)">IP chain summary:</text>
<text x="40" y="398" font-size="10" fill="var(--t)">Public ALB IP (52.66.x.x) → [Ingress Controller Pod IP] → Service ClusterIP (10.96.x.x) → Pod IP (10.244.x.x)</text>
</svg>
</div>
</figure>

### Commands to trace every hop

```bash title="Step-by-step: trace www.xyz.com to its Kubernetes pod"
# ── 1. Find the IP behind the domain (from your laptop) ──
nslookup www.xyz.com
# → Non-authoritative answer:
# → www.xyz.com  canonical name = k8s-prod-abc123.ap-south-1.elb.amazonaws.com
# → Address: 52.66.148.23       ← This is the ALB's public IP
# → Address: 13.234.76.112      ← ALB has one IP per AZ

dig www.xyz.com
# → ;; ANSWER SECTION:
# → www.xyz.com.  60  IN  CNAME  k8s-prod-abc123.ap-south-1.elb.amazonaws.com.
# → k8s-prod-abc123.ap-south-1.elb.amazonaws.com.  60  IN  A  52.66.148.23

# ── 2. Find which Ingress owns this domain (from kubectl) ──
kubectl get ingress -A
# → NAMESPACE    NAME          CLASS  HOSTS          ADDRESS                                   PORTS   AGE
# → production   app-ingress   alb    www.xyz.com    k8s-prod-abc123.ap-south-1.elb.amazonaws  80,443  30d

# The ADDRESS column shows the ALB DNS name — same as what nslookup returned.
# So yes: the IP you resolve from www.xyz.com IS the ALB that the Ingress created.

kubectl describe ingress app-ingress -n production
# → Rules:
# →   Host           Path  Backends
# →   ----           ----  --------
# →   www.xyz.com
# →                  /api   java-api-svc:8080 (10.244.1.5:8080,10.244.2.9:8080)
# →                  /      nextjs-svc:3000 (10.244.1.12:3000,10.244.3.4:3000)
# → ← Shows exactly which pods are behind each path!

# ── 3. Find the Service and its endpoints ──
kubectl get svc java-api-svc -n production
# → NAME           TYPE        CLUSTER-IP    EXTERNAL-IP   PORT(S)
# → java-api-svc   ClusterIP   10.96.0.14    <none>        8080/TCP

kubectl get endpoints java-api-svc -n production
# → NAME           ENDPOINTS                                 AGE
# → java-api-svc   10.244.1.5:8080,10.244.2.9:8080          30d
# → ← These are the actual Pod IPs receiving traffic

# ── 4. Find exactly which node and pod ──
kubectl get pods -n production -l app=java-api -o wide
# → NAME                       READY   STATUS    IP           NODE
# → java-api-abc123-d4e5f      1/1     Running   10.244.1.5   ip-10-0-1-45.ec2.internal
# → java-api-abc123-g6h7i      1/1     Running   10.244.2.9   ip-10-0-2-78.ec2.internal
# → Now you know the exact pod IP, the node it's on, and its status.

# ── 5. Test the full chain from outside ──
curl -v https://www.xyz.com/api/health
# → * Connected to www.xyz.com (52.66.148.23) port 443    ← ALB IP
# → * TLS handshake... certificate: *.xyz.com             ← ACM cert on ALB
# → < HTTP/2 200                                          ← Response from pod
# → {"status":"UP"}
```

### What exactly is "the Ingress IP"?

> [!NOTE]
> **There is no single "Ingress IP."** The Ingress is a routing rule, not a network device. The IP you resolve belongs to the **load balancer** that the Ingress Controller created. On AWS, the ALB gets a DNS name (not a static IP) which resolves to multiple IPs across AZs. On bare-metal, the Ingress Controller pod itself has an IP (the node's IP if using hostNetwork, or a MetalLB-assigned IP). The chain is: **Domain → LB IP → Ingress Controller pod → Service → Pod.**

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 180" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">All the IPs involved, from outside to inside</text>
<rect x="10" y="44" width="130" height="50" rx="8" fill="var(--os)" stroke="var(--o)"/>
<text x="75" y="66" text-anchor="middle" font-size="10" font-weight="600" fill="var(--o)">ALB Public IP</text>
<text x="75" y="82" text-anchor="middle" font-size="9" fill="var(--td)">52.66.148.23</text>
<line x1="140" y1="69" x2="165" y2="69" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="165" y="44" width="145" height="50" rx="8" fill="var(--ps)" stroke="var(--p)"/>
<text x="237" y="66" text-anchor="middle" font-size="10" font-weight="600" fill="var(--p)">Ingress Ctrl Pod</text>
<text x="237" y="82" text-anchor="middle" font-size="9" fill="var(--td)">10.244.0.3</text>
<line x1="310" y1="69" x2="335" y2="69" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="335" y="44" width="140" height="50" rx="8" fill="var(--as)" stroke="var(--accent)"/>
<text x="405" y="66" text-anchor="middle" font-size="10" font-weight="600" fill="var(--accent)">Service ClusterIP</text>
<text x="405" y="82" text-anchor="middle" font-size="9" fill="var(--td)">10.96.0.14</text>
<line x1="475" y1="69" x2="500" y2="69" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="500" y="44" width="130" height="50" rx="8" fill="var(--gs)" stroke="var(--g)"/>
<text x="565" y="66" text-anchor="middle" font-size="10" font-weight="600" fill="var(--g)">Pod IP</text>
<text x="565" y="82" text-anchor="middle" font-size="9" fill="var(--td)">10.244.1.5</text>
<line x1="630" y1="69" x2="655" y2="69" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="655" y="44" width="115" height="50" rx="8" fill="var(--card)" stroke="var(--border)"/>
<text x="712" y="66" text-anchor="middle" font-size="10" font-weight="600" fill="var(--t)">Container</text>
<text x="712" y="82" text-anchor="middle" font-size="9" fill="var(--td)">localhost:8080</text>
<text x="75" y="118" text-anchor="middle" font-size="9" fill="var(--o)">Public (internet)</text>
<text x="237" y="118" text-anchor="middle" font-size="9" fill="var(--p)">Cluster-internal</text>
<text x="405" y="118" text-anchor="middle" font-size="9" fill="var(--accent)">Virtual (iptables)</text>
<text x="565" y="118" text-anchor="middle" font-size="9" fill="var(--g)">Real VPC IP</text>
<text x="712" y="118" text-anchor="middle" font-size="9" fill="var(--td)">Inside the pod</text>
<text x="390" y="152" text-anchor="middle" font-size="10" fill="var(--td)">With target-type: ip (AWS ALB), the ALB skips the Service VIP and sends directly to Pod IP:</text>
<text x="390" y="170" text-anchor="middle" font-size="10" fill="var(--g)">ALB (52.66.x.x) → Pod IP (10.244.1.5:8080) — faster, fewer hops</text>
</svg>
</div>
</figure>

> [!WARNING]
> **Edge Case: nslookup returns a CNAME, not an IP**
>
> AWS ALBs have DNS names, not static IPs. `nslookup` first returns a CNAME (`k8s-prod-abc123.elb.amazonaws.com`), then resolves that to IP addresses. These IPs can change over time as AWS scales the ALB. That's why you always point Route 53 to the ALB with an **Alias record** (not an A record with a hardcoded IP), and why upstream DNS references should use the CNAME, not the IPs.

> [!WARNING]
> **Edge Case: I need a static IP for my Ingress**
>
> ALBs don't support static IPs. If you need one (firewall allowlisting, compliance), use an **NLB** (Network Load Balancer) which supports Elastic IPs. Put the NLB in front of an nginx Ingress Controller: NLB (static IP) → nginx Ingress Controller pods → Services → Pods. Or use AWS Global Accelerator for static anycast IPs in front of your ALB.

> [!WARNING]
> **Edge Case: curl works from laptop but not from another pod**
>
> If `curl www.xyz.com` works from your laptop but `curl www.xyz.com` from inside a pod fails — the pod's DNS might not resolve external domains. Check CoreDNS: `kubectl logs -n kube-system -l k8s-app=kube-dns`. Also check if a NetworkPolicy is blocking egress. For internal calls, pods should use the Service DNS (`java-api-svc:8080`), not the external domain.

## 13. Persistent Storage

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 220" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Storage Architecture: PVC → PV → Physical Disk</text>
<rect x="20" y="40" width="160" height="60" rx="8" fill="var(--card)" stroke="var(--accent)"/>
<text x="100" y="62" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">Pod (java-api)</text>
<text x="100" y="80" text-anchor="middle" font-size="9" fill="var(--td)">mountPath: /data</text>
<line x1="100" y1="100" x2="100" y2="124" stroke="var(--td)" stroke-width="1"/>
<text x="110" y="116" font-size="8" fill="var(--td)">mounts</text>
<rect x="20" y="124" width="160" height="56" rx="8" fill="var(--as)" stroke="var(--accent)" stroke-opacity=".4"/>
<text x="100" y="146" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">PersistentVolumeClaim</text>
<text x="100" y="164" text-anchor="middle" font-size="9" fill="var(--td)">"I need 20Gi, ReadWriteOnce"</text>
<line x1="180" y1="152" x2="230" y2="152" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<text x="205" y="142" text-anchor="middle" font-size="8" fill="var(--td)">binds to</text>
<rect x="230" y="124" width="160" height="56" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="310" y="146" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">PersistentVolume</text>
<text x="310" y="164" text-anchor="middle" font-size="9" fill="var(--td)">20Gi gp3 · Bound</text>
<line x1="390" y1="152" x2="440" y2="152" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<text x="415" y="142" text-anchor="middle" font-size="8" fill="var(--td)">provisioned by</text>
<rect x="440" y="124" width="160" height="56" rx="8" fill="var(--ys)" stroke="var(--y)" stroke-opacity=".4"/>
<text x="520" y="146" text-anchor="middle" font-size="11" font-weight="600" fill="var(--y)">StorageClass</text>
<text x="520" y="164" text-anchor="middle" font-size="9" fill="var(--td)">ebs.csi.aws.com · gp3</text>
<line x1="600" y1="152" x2="650" y2="152" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="650" y="124" width="120" height="56" rx="8" fill="var(--os)" stroke="var(--o)" stroke-opacity=".4"/>
<text x="710" y="146" text-anchor="middle" font-size="11" font-weight="600" fill="var(--o)">AWS EBS</text>
<text x="710" y="164" text-anchor="middle" font-size="9" fill="var(--td)">Real SSD disk in AZ</text>
<text x="390" y="208" text-anchor="middle" font-size="10" fill="var(--td)">Dynamic provisioning: you create the PVC, the StorageClass automatically creates the PV and the EBS volume.</text>
</svg>
</div>
</figure>

- **ReadWriteOnce (RWO)**: Volume can be mounted as read-write by a single node. Standard for EBS. Most databases use this.
- **ReadWriteMany (RWX)**: Volume can be mounted as read-write by multiple nodes simultaneously. Required when multiple pods on different nodes need to write to the same volume. Use EFS (NFS) on AWS.
- **emptyDir**: Temporary volume that exists for the lifetime of a pod. Created when the pod is assigned to a node, deleted when the pod is removed. Used for scratch space and sharing data between containers in the same pod.
- **Reclaim Policy**: `Delete` (default): when the PVC is deleted, the PV and the underlying EBS volume are also deleted. `Retain`: PV is kept after PVC deletion for manual recovery. Use Retain for production databases.

> [!WARNING]
> **Edge Case: Pod scheduled in wrong AZ**
>
> EBS volumes are AZ-bound. If your PV is in `ap-south-1a` but the pod gets scheduled to a node in `ap-south-1b`, the volume can't attach. Fix: use `volumeBindingMode: WaitForFirstConsumer` in the StorageClass — this delays PV creation until a pod is scheduled, so the volume is created in the same AZ as the pod's node.

## 14. Namespaces

Namespaces are virtual clusters inside your physical cluster. They provide isolation for teams, environments, or projects.

```text title="Common namespace layout"
default        # Where resources go if you don't specify a namespace
kube-system    # K8s system components (CoreDNS, kube-proxy, metrics-server)
kube-public    # Publicly readable, cluster info
production     # Your production workloads
staging        # Your staging workloads
monitoring     # Prometheus, Grafana, alertmanager
```

Namespaces let you set **ResourceQuotas** (max 10 pods, max 4Gi memory in this namespace) and **LimitRanges** (default resource limits for pods). This prevents one team from consuming all cluster resources.

> [!WARNING]
> **Edge Case: Cross-namespace communication**
>
> Services in one namespace can reach services in another using the full DNS name: `java-api-svc.production.svc.cluster.local`. To block this, use **NetworkPolicies** — K8s firewall rules that control pod-to-pod traffic at the namespace or label level.

## 15. ConfigMaps & Secrets

|   | ConfigMap | Secret |
|---|---|---|
| Stores | Non-sensitive config (DB hostnames, feature flags, config files) | Sensitive data (passwords, API keys, TLS certs) |
| Encoding | Plain text | Base64 encoded (NOT encrypted by default!) |
| Max size | 1 MB | 1 MB |
| Injection | Env vars or volume mount | Env vars or volume mount |
| Production | Fine as-is | Enable encryption at rest + use AWS Secrets Manager CSI driver |

> [!WARNING]
> **Edge Case: Secret is only base64, not encrypted**
>
> By default, Secrets are stored in etcd as base64 — anyone with etcd access can read them. Enable **encryption at rest** in the API server config. Better: use **AWS Secrets Manager** or **HashiCorp Vault** with the CSI Secrets Store driver, which syncs external secrets into K8s without ever storing them in etcd.

## 16. Autoscaling

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 200" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Three Levels of Autoscaling</text>
<rect x="20" y="44" width="230" height="140" rx="10" fill="var(--as)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="135" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">HPA</text>
<text x="135" y="84" text-anchor="middle" font-size="10" fill="var(--td)">Horizontal Pod Autoscaler</text>
<text x="30" y="106" font-size="9.5" fill="var(--td)">Scales the number of pod replicas</text>
<text x="30" y="122" font-size="9.5" fill="var(--td)">based on CPU, memory, or custom</text>
<text x="30" y="138" font-size="9.5" fill="var(--td)">metrics (requests/sec, queue depth).</text>
<text x="30" y="158" font-size="9.5" fill="var(--g)">Example: CPU &gt; 70% → add pods</text>
<text x="30" y="174" font-size="9.5" fill="var(--r)">Example: CPU &lt; 30% → remove pods</text>
<rect x="275" y="44" width="230" height="140" rx="10" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="390" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="var(--g)">VPA</text>
<text x="390" y="84" text-anchor="middle" font-size="10" fill="var(--td)">Vertical Pod Autoscaler</text>
<text x="285" y="106" font-size="9.5" fill="var(--td)">Adjusts resource requests/limits</text>
<text x="285" y="122" font-size="9.5" fill="var(--td)">for individual pods. If a pod</text>
<text x="285" y="138" font-size="9.5" fill="var(--td)">consistently uses only 100m of a</text>
<text x="285" y="154" font-size="9.5" fill="var(--td)">500m request, VPA lowers the</text>
<text x="285" y="170" font-size="9.5" fill="var(--td)">request. Restarts the pod to apply.</text>
<rect x="530" y="44" width="230" height="140" rx="10" fill="var(--os)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="645" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="var(--o)">Cluster Autoscaler</text>
<text x="645" y="84" text-anchor="middle" font-size="10" fill="var(--td)">(or Karpenter on AWS)</text>
<text x="540" y="106" font-size="9.5" fill="var(--td)">Scales the number of NODES.</text>
<text x="540" y="122" font-size="9.5" fill="var(--td)">If pods can't be scheduled (not</text>
<text x="540" y="138" font-size="9.5" fill="var(--td)">enough capacity), it adds new EC2</text>
<text x="540" y="154" font-size="9.5" fill="var(--td)">instances. If nodes are underutilized</text>
<text x="540" y="170" font-size="9.5" fill="var(--td)">for 10+ min, it removes them.</text>
</svg>
</div>
</figure>

> [!WARNING]
> **Edge Case: HPA + VPA conflict**
>
> Don't use HPA and VPA on the same metric (both CPU). HPA scales pods out (more replicas), VPA scales pods up (more resources). If both watch CPU, they fight. Use HPA for scaling out and VPA in "recommendation mode" only to get sizing suggestions.

## 17. K8s Networking Model

Kubernetes has three fundamental networking rules that every CNI plugin (Calico, Cilium, AWS VPC CNI) must implement:

> [!NOTE]
> **Rule 1:** Every pod gets its own unique IP address.<br> **Rule 2:** Any pod can communicate with any other pod without NAT (if no NetworkPolicy blocks it).<br> **Rule 3:** Agents on a node (kubelet) can communicate with all pods on that node.

- **CNI Plugin**: Container Network Interface. The plugin that creates the pod network. On AWS EKS, the **VPC CNI** gives each pod a real VPC IP from your subnet — meaning pods are directly routable from other AWS services (RDS, Lambda) without extra hops.
- **NetworkPolicy**: K8s firewall rules. By default, all pods can talk to all pods. A NetworkPolicy selects pods by labels and defines which ingress/egress traffic is allowed. Example: "only pods with label `app=nextjs` can reach pods with label `app=java-api` on port 8080."

## 18. The Reconciliation Loop — How K8s Self-Heals

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 290" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Every controller runs this loop continuously</text>
<rect x="50" y="50" width="200" height="70" rx="10" fill="var(--as)" stroke="var(--accent)"/>
<text x="150" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent)">1. OBSERVE</text>
<text x="150" y="96" text-anchor="middle" font-size="10" fill="var(--td)">Watch actual state via API Server</text>
<text x="150" y="110" text-anchor="middle" font-size="9" fill="var(--td)">"Currently 2 pods running"</text>
<line x1="250" y1="85" x2="300" y2="85" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="300" y="50" width="200" height="70" rx="10" fill="var(--ys)" stroke="var(--y)"/>
<text x="400" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="var(--y)">2. DIFF</text>
<text x="400" y="96" text-anchor="middle" font-size="10" fill="var(--td)">Compare with desired state</text>
<text x="400" y="110" text-anchor="middle" font-size="9" fill="var(--r)">"Desired 3, actual 2 → drift!"</text>
<line x1="500" y1="85" x2="550" y2="85" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="550" y="50" width="200" height="70" rx="10" fill="var(--gs)" stroke="var(--g)"/>
<text x="650" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="var(--g)">3. ACT</text>
<text x="650" y="96" text-anchor="middle" font-size="10" fill="var(--td)">Create/delete resources to converge</text>
<text x="650" y="110" text-anchor="middle" font-size="9" fill="var(--g)">"Create 1 new pod"</text>
<path d="M650 120 Q650 200 150 200 Q50 200 50 120" stroke="var(--td)" stroke-width="1.5" fill="none" stroke-dasharray="6 3" marker-end="url(#ag)"/>
<text x="390" y="218" text-anchor="middle" font-size="10" fill="var(--td)">Loop repeats every few seconds — endlessly</text>
<rect x="50" y="240" width="680" height="44" rx="8" fill="var(--code)" stroke="var(--border)"/>
<text x="70" y="258" font-size="10" fill="var(--g)">Pod dies → ReplicaSet ctrl sees 2/3 → creates new pod</text>
<text x="70" y="274" font-size="10" fill="var(--o)">Node dies → Node ctrl marks it NotReady → pods rescheduled → ReplicaSet ctrl fills the gap</text>
</svg>
</div>
</figure>

## 18b. AWS Infrastructure — Every Term in Layman Terms

Before we deploy, you need to understand the AWS building blocks. Here's every service explained as if you've never touched AWS — then we'll wire them all together with real request-flow diagrams.

### The AWS glossary you actually need

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 720" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="var(--tb)">AWS Services Map — How They Relate to Each Other</text>
<text x="390" y="54" text-anchor="middle" font-size="11" fill="var(--td)">User types www.xyz.com in browser</text>
<line x1="390" y1="60" x2="390" y2="80" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="270" y="80" width="240" height="56" rx="10" fill="var(--ys)" stroke="var(--y)" stroke-width="1.5"/>
<text x="390" y="102" text-anchor="middle" font-size="13" font-weight="700" fill="var(--y)">Route 53 (DNS)</text>
<text x="390" y="120" text-anchor="middle" font-size="9" fill="var(--td)">"Phone book of the internet" — translates names → IPs</text>
<line x1="390" y1="136" x2="390" y2="156" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="40" y="80" width="200" height="56" rx="10" fill="var(--ps)" stroke="var(--p)" stroke-width="1.5"/>
<text x="140" y="102" text-anchor="middle" font-size="13" font-weight="700" fill="var(--p)">CloudFront (CDN)</text>
<text x="140" y="120" text-anchor="middle" font-size="9" fill="var(--td)">Caches static files at 400+ global edge locations</text>
<line x1="270" y1="108" x2="240" y2="108" stroke="var(--p)" stroke-width="1" stroke-dasharray="4 3"/>
<text x="255" y="100" font-size="7" fill="var(--td)">or</text>
<rect x="270" y="156" width="240" height="56" rx="10" fill="var(--os)" stroke="var(--o)" stroke-width="1.5"/>
<text x="390" y="178" text-anchor="middle" font-size="13" font-weight="700" fill="var(--o)">ALB (Load Balancer)</text>
<text x="390" y="196" text-anchor="middle" font-size="9" fill="var(--td)">Distributes traffic across multiple targets</text>
<line x1="340" y1="212" x2="160" y2="252" stroke="var(--accent)" stroke-width="1.5" opacity=".5"/>
<line x1="440" y1="212" x2="620" y2="252" stroke="var(--g)" stroke-width="1.5" opacity=".5"/>
<text x="220" y="240" font-size="8" fill="var(--accent)">K8s workloads</text>
<text x="550" y="240" font-size="8" fill="var(--g)">or direct EC2</text>
<rect x="40" y="252" width="240" height="80" rx="10" fill="var(--as)" stroke="var(--accent)" stroke-width="1.5"/>
<text x="160" y="274" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent)">EKS (Kubernetes)</text>
<text x="160" y="292" text-anchor="middle" font-size="9" fill="var(--td)">Managed K8s — AWS runs the control plane</text>
<text x="160" y="306" text-anchor="middle" font-size="9" fill="var(--td)">You define Deployments, K8s places pods on EC2</text>
<text x="160" y="322" text-anchor="middle" font-size="9" fill="var(--td)">← your Next.js + Java pods run here</text>
<rect x="500" y="252" width="240" height="80" rx="10" fill="var(--gs)" stroke="var(--g)" stroke-width="1.5"/>
<text x="620" y="274" text-anchor="middle" font-size="13" font-weight="700" fill="var(--g)">EC2 (Virtual Machines)</text>
<text x="620" y="292" text-anchor="middle" font-size="9" fill="var(--td)">Bare servers you rent by the hour</text>
<text x="620" y="306" text-anchor="middle" font-size="9" fill="var(--td)">EKS worker nodes ARE EC2 instances</text>
<text x="620" y="322" text-anchor="middle" font-size="9" fill="var(--td)">t3.xlarge = 4 vCPU, 16 GB RAM</text>
<line x1="280" y1="310" x2="500" y2="310" stroke="var(--td)" stroke-width="1" stroke-dasharray="4 3"/>
<text x="390" y="304" text-anchor="middle" font-size="7" fill="var(--td)">EKS pods run ON EC2 instances</text>
<text x="390" y="362" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tb)">Backend Data Services</text>
<rect x="20" y="376" width="170" height="70" rx="10" fill="var(--card)" stroke="var(--y)" stroke-opacity=".4"/>
<text x="105" y="398" text-anchor="middle" font-size="12" font-weight="700" fill="var(--y)">RDS</text>
<text x="105" y="414" text-anchor="middle" font-size="9" fill="var(--td)">Managed database</text>
<text x="105" y="428" text-anchor="middle" font-size="9" fill="var(--td)">PostgreSQL / MySQL</text>
<text x="105" y="442" text-anchor="middle" font-size="8" fill="var(--td)">Auto-backups, replicas</text>
<rect x="205" y="376" width="170" height="70" rx="10" fill="var(--card)" stroke="var(--r)" stroke-opacity=".4"/>
<text x="290" y="398" text-anchor="middle" font-size="12" font-weight="700" fill="var(--r)">ElastiCache</text>
<text x="290" y="414" text-anchor="middle" font-size="9" fill="var(--td)">Managed Redis / Memcached</text>
<text x="290" y="428" text-anchor="middle" font-size="9" fill="var(--td)">In-memory caching</text>
<text x="290" y="442" text-anchor="middle" font-size="8" fill="var(--td)">Sub-ms latency</text>
<rect x="390" y="376" width="170" height="70" rx="10" fill="var(--card)" stroke="var(--c)" stroke-opacity=".4"/>
<text x="475" y="398" text-anchor="middle" font-size="12" font-weight="700" fill="var(--c)">S3 (Storage Bucket)</text>
<text x="475" y="414" text-anchor="middle" font-size="9" fill="var(--td)">Infinite file storage</text>
<text x="475" y="428" text-anchor="middle" font-size="9" fill="var(--td)">Static files, images, backups</text>
<text x="475" y="442" text-anchor="middle" font-size="8" fill="var(--td)">$0.023/GB/month</text>
<rect x="575" y="376" width="185" height="70" rx="10" fill="var(--card)" stroke="var(--p)" stroke-opacity=".4"/>
<text x="667" y="398" text-anchor="middle" font-size="12" font-weight="700" fill="var(--p)">OpenSearch (ES)</text>
<text x="667" y="414" text-anchor="middle" font-size="9" fill="var(--td)">Full-text search engine</text>
<text x="667" y="428" text-anchor="middle" font-size="9" fill="var(--td)">Logs, analytics, search bar</text>
<text x="667" y="442" text-anchor="middle" font-size="8" fill="var(--td)">Kibana dashboards</text>
<text x="390" y="478" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tb)">Supporting Services</text>
<rect x="20" y="492" width="170" height="56" rx="8" fill="var(--card)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="105" y="514" text-anchor="middle" font-size="11" font-weight="600" fill="var(--o)">ECR</text>
<text x="105" y="532" text-anchor="middle" font-size="9" fill="var(--td)">Docker image registry</text>
<text x="105" y="544" text-anchor="middle" font-size="8" fill="var(--td)">Like Docker Hub, but private</text>
<rect x="205" y="492" width="170" height="56" rx="8" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="290" y="514" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">ACM</text>
<text x="290" y="532" text-anchor="middle" font-size="9" fill="var(--td)">Free TLS/SSL certificates</text>
<text x="290" y="544" text-anchor="middle" font-size="8" fill="var(--td)">Auto-renews, attach to ALB</text>
<rect x="390" y="492" width="170" height="56" rx="8" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="475" y="514" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">IAM</text>
<text x="475" y="532" text-anchor="middle" font-size="9" fill="var(--td)">Permissions &amp; access control</text>
<text x="475" y="544" text-anchor="middle" font-size="8" fill="var(--td)">Who can do what to which resource</text>
<rect x="575" y="492" width="185" height="56" rx="8" fill="var(--card)" stroke="var(--pk)" stroke-opacity=".3"/>
<text x="667" y="514" text-anchor="middle" font-size="11" font-weight="600" fill="var(--pk)">CloudWatch</text>
<text x="667" y="532" text-anchor="middle" font-size="9" fill="var(--td)">Logs, metrics, alarms</text>
<text x="667" y="544" text-anchor="middle" font-size="8" fill="var(--td)">Like Datadog but AWS-native</text>
<rect x="20" y="564" width="170" height="56" rx="8" fill="var(--card)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="105" y="586" text-anchor="middle" font-size="11" font-weight="600" fill="var(--y)">VPC</text>
<text x="105" y="604" text-anchor="middle" font-size="9" fill="var(--td)">Your private network in AWS</text>
<text x="105" y="616" text-anchor="middle" font-size="8" fill="var(--td)">Subnets, route tables, NAT</text>
<rect x="205" y="564" width="170" height="56" rx="8" fill="var(--card)" stroke="var(--r)" stroke-opacity=".3"/>
<text x="290" y="586" text-anchor="middle" font-size="11" font-weight="600" fill="var(--r)">WAF</text>
<text x="290" y="604" text-anchor="middle" font-size="9" fill="var(--td)">Web firewall on ALB</text>
<text x="290" y="616" text-anchor="middle" font-size="8" fill="var(--td)">Blocks SQL injection, bots, DDoS</text>
<rect x="390" y="564" width="170" height="56" rx="8" fill="var(--card)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="475" y="586" text-anchor="middle" font-size="11" font-weight="600" fill="var(--c)">SQS / SNS</text>
<text x="475" y="604" text-anchor="middle" font-size="9" fill="var(--td)">Message queues &amp; pub/sub</text>
<text x="475" y="616" text-anchor="middle" font-size="8" fill="var(--td)">Async jobs, event-driven</text>
<rect x="575" y="564" width="185" height="56" rx="8" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="667" y="586" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">Secrets Manager</text>
<text x="667" y="604" text-anchor="middle" font-size="9" fill="var(--td)">Encrypted secrets vault</text>
<text x="667" y="616" text-anchor="middle" font-size="8" fill="var(--td)">Auto-rotates DB passwords</text>
<rect x="20" y="644" width="740" height="56" rx="10" fill="var(--code)" stroke="var(--border)"/>
<text x="40" y="666" font-size="11" font-weight="700" fill="var(--tb)">K8s (Kubernetes)</text>
<text x="40" y="684" font-size="10" fill="var(--td)">Not an AWS service — it's the open-source orchestrator that runs ON AWS (via EKS). K8s is the "brain" that tells EC2 instances which containers to run.</text>
<text x="40" y="698" font-size="10" fill="var(--td)">"K8s" = K + 8 letters (ubernete) + s. Pronounced "kates" or "kubernetes." Created by Google, now maintained by the CNCF.</text>
</svg>
</div>
<figcaption>Every AWS service and how they connect — from user request to data storage</figcaption>
</figure>

### Each term explained in plain language

- **DNS Table Lookup**: DNS (Domain Name System) is the internet's phone book. When you type `www.xyz.com`, your browser doesn't know where that is — it asks a DNS server "what IP address does www.xyz.com live at?" The DNS server looks up its **records table** and replies with an IP like `52.66.148.23`. That table has rows like: `www.xyz.com → A → 52.66.148.23` (A record = an IPv4 address) or `www.xyz.com → CNAME → some-lb.elb.amazonaws.com` (CNAME = an alias to another domain). **Route 53** is AWS's DNS service where you manage this table. Every request to your website starts with a DNS lookup — it's always step 1.
- **CNAME**: CNAME stands for "Canonical Name" — it's a DNS record type that says "this domain is actually an alias for that other domain." Example: `www.xyz.com → CNAME → k8s-prod-abc.elb.amazonaws.com`. The browser sees www.xyz.com, DNS says "actually, go ask for k8s-prod-abc.elb.amazonaws.com", then *that* resolves to an actual IP. CNAMEs are how you point your pretty domain to an ugly AWS load balancer URL. **Alias records** (Route 53-specific) work like CNAMEs but faster and free for AWS resources — always prefer them when pointing to ALBs, CloudFront, or S3.
- **S3 Bucket**: S3 (Simple Storage Service) is infinite, cheap cloud file storage. A "bucket" is a top-level folder with a globally unique name (like `my-app-static-assets`). You put any file in it — images, videos, CSS, JS bundles, database backups, logs. Key features: (1) 99.999999999% durability (11 nines — you'll never lose a file), (2) serves files via HTTP, (3) can host a static website directly, (4) pairs with CloudFront for global CDN delivery. Think of it as Google Drive, but for your application, accessible via API or URL.
- **EKS**: Elastic Kubernetes Service — AWS's managed Kubernetes. Instead of setting up master nodes, etcd, and the control plane yourself (which takes days and requires deep expertise), EKS does it in 15 minutes. AWS runs and heals the control plane across 3 AZs. You just provide worker nodes (EC2 instances) and deploy your YAML files. Cost: $0.10/hour for the control plane + whatever EC2 instances you use.
- **ES / OpenSearch**: Originally called Elasticsearch (ES), AWS renamed it to **OpenSearch Service**. It's a search and analytics engine. You feed it data (logs, product catalogs, articles), and it lets you search through millions of documents in milliseconds. Two main uses: (1) the search bar on your website ("search for products containing 'wireless headphones'") and (2) centralized logging (ship all your pod logs here, query them in Kibana/OpenSearch Dashboards). Think of it as Google search, but for your own data.
- **EC2**: Elastic Compute Cloud — a virtual machine (server) that you rent by the hour. You choose the size: t3.micro (1 vCPU, 1 GB RAM, ~$8/month) up to m5.24xlarge (96 vCPU, 384 GB RAM). You pick the OS (Ubuntu, Amazon Linux), and it boots in under a minute. In the K8s context, **your EKS worker nodes are EC2 instances**. K8s pods run inside containers, containers run on these EC2 machines. Think of EC2 as renting a computer in Amazon's data centre.
- **CloudFront**: AWS's Content Delivery Network (CDN). It caches your static files (JS, CSS, images, fonts) at 400+ edge locations worldwide. A user in Mumbai gets your JS file from the Mumbai edge, not from your server in Virginia — cutting load time from 400ms to 20ms. It sits in front of either: (1) an S3 bucket (for static assets) or (2) your ALB (for the whole app). Also handles HTTPS, DDoS protection (Shield), and can compress files automatically. Think of it as a global cache layer.
- **K8s (Kubernetes)**: An open-source container orchestration system. Not an AWS service — it runs *on top of* AWS (via EKS), Google Cloud (GKE), Azure (AKS), or your own servers. K8s takes your Docker containers and figures out: which machine to run them on, how many copies, what to do when one crashes, how to roll out updates without downtime. You tell it "I want 3 copies of my Java API always running" and it makes that happen forever. `K8s` is shorthand: K, then 8 letters (ubernete), then s.

### Extra terms you'll encounter

- **ALB (Application Load Balancer)**: Layer 7 (HTTP) load balancer. It reads the URL path and hostname to decide where to send traffic. When K8s creates an Ingress, the ALB controller provisions one of these. It's the "front door" that has a public IP and distributes traffic to your pods.
- **NLB (Network Load Balancer)**: Layer 4 (TCP) load balancer. Doesn't understand HTTP — just forwards raw TCP packets. Ultra-low latency, supports static IPs. Use for gRPC, databases, or when you need a fixed IP.
- **VPC (Virtual Private Cloud)**: Your own private network inside AWS. All your EC2 instances, RDS databases, and ElastiCache nodes live inside a VPC. It has subnets (public for ALBs, private for pods/databases), route tables, and NAT gateways. Think of it as your own private data centre floor inside Amazon's building.
- **AZ (Availability Zone)**: A physically separate data centre within a region. `ap-south-1a`, `ap-south-1b`, `ap-south-1c` are three AZs in Mumbai. They have independent power and networking. Spreading your nodes across 3 AZs means if one data centre has a fire, your app keeps running.
- **ECR (Elastic Container Registry)**: AWS's private Docker image registry. You push your Docker images here, and EKS pulls them when creating pods. Like Docker Hub but private, integrated with IAM permissions, and in the same region as your cluster (fast pulls).
- **ACM (AWS Certificate Manager)**: Provides free TLS/SSL certificates for your domains. Attach them to ALBs or CloudFront. Auto-renews. No more manually managing certificate files.
- **IAM (Identity and Access Management)**: AWS's permission system. Defines who can do what. "This EKS pod can read from S3 bucket X but nothing else." Every AWS interaction is authorized through IAM. IRSA (IAM Roles for Service Accounts) bridges K8s service accounts to IAM roles.

### Scenario 1: You have a server that handles GET /greet — how does a request reach it?

Let's say you have a simple Java (or Node) server with one endpoint: `GET /greet` returns `{"message": "Hello!"}`. It's running as a containerised K8s pod on AWS EKS. Here's every single hop, with the role of every AWS service.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 560" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">GET https://api.xyz.com/greet — full request flow</text>
<rect x="20" y="42" width="740" height="46" rx="8" fill="var(--ys)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="36" y="60" font-size="10" font-weight="700" fill="var(--y)">① DNS Lookup</text>
<text x="36" y="78" font-size="10" fill="var(--td)">Browser → "What IP is api.xyz.com?" → Route 53 looks up DNS table → finds CNAME → k8s-prod.elb.amazonaws.com → resolves to 52.66.148.23</text>
<rect x="20" y="96" width="740" height="46" rx="8" fill="var(--os)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="36" y="114" font-size="10" font-weight="700" fill="var(--o)">② TLS + Load Balancer</text>
<text x="36" y="132" font-size="10" fill="var(--td)">Browser opens HTTPS to 52.66.148.23 → AWS ALB terminates TLS (using ACM certificate) → ALB reads path: /greet → matches Ingress target group</text>
<rect x="20" y="150" width="740" height="46" rx="8" fill="var(--as)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="36" y="168" font-size="10" font-weight="700" fill="var(--accent)">③ Into the EKS Cluster</text>
<text x="36" y="186" font-size="10" fill="var(--td)">ALB (target-type: ip) sends to Pod IP 10.244.1.5:8080 directly on EC2 worker node. kube-proxy iptables resolve Service if target-type is instance.</text>
<rect x="20" y="204" width="740" height="46" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="36" y="222" font-size="10" font-weight="700" fill="var(--g)">④ Pod handles the request</text>
<text x="36" y="240" font-size="10" fill="var(--td)">Container receives GET /greet on port 8080 → your Java code runs → returns {"message": "Hello!"} → response travels back: Pod → ALB → Browser</text>
<text x="390" y="274" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tb)">Role of each service in this request</text>
<rect x="20" y="290" width="170" height="70" rx="8" fill="var(--card)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="105" y="310" text-anchor="middle" font-size="11" font-weight="600" fill="var(--y)">Route 53</text>
<text x="105" y="328" text-anchor="middle" font-size="9" fill="var(--td)">Translated domain</text>
<text x="105" y="342" text-anchor="middle" font-size="9" fill="var(--td)">name → ALB address</text>
<text x="105" y="356" text-anchor="middle" font-size="8" fill="var(--y)">DNS table lookup</text>
<rect x="210" y="290" width="170" height="70" rx="8" fill="var(--card)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="295" y="310" text-anchor="middle" font-size="11" font-weight="600" fill="var(--o)">ALB + ACM</text>
<text x="295" y="328" text-anchor="middle" font-size="9" fill="var(--td)">TLS termination</text>
<text x="295" y="342" text-anchor="middle" font-size="9" fill="var(--td)">Path-based routing</text>
<text x="295" y="356" text-anchor="middle" font-size="8" fill="var(--o)">Public entry point</text>
<rect x="400" y="290" width="170" height="70" rx="8" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="485" y="310" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">EKS + K8s</text>
<text x="485" y="328" text-anchor="middle" font-size="9" fill="var(--td)">Scheduled the pod</text>
<text x="485" y="342" text-anchor="middle" font-size="9" fill="var(--td)">Keeps it alive &amp; healthy</text>
<text x="485" y="356" text-anchor="middle" font-size="8" fill="var(--accent)">Orchestration</text>
<rect x="590" y="290" width="170" height="70" rx="8" fill="var(--card)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="675" y="310" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">EC2</text>
<text x="675" y="328" text-anchor="middle" font-size="9" fill="var(--td)">Physical machine where</text>
<text x="675" y="342" text-anchor="middle" font-size="9" fill="var(--td)">the pod's container runs</text>
<text x="675" y="356" text-anchor="middle" font-size="8" fill="var(--g)">Compute</text>
<rect x="20" y="380" width="740" height="60" rx="8" fill="var(--code)" stroke="var(--border)"/>
<text x="40" y="400" font-size="10" font-weight="600" fill="var(--tb)">Services NOT involved in this specific request:</text>
<text x="40" y="418" font-size="10" fill="var(--td)">S3 — no static files needed. CloudFront — not serving cached content. ES/OpenSearch — no search query.</text>
<text x="40" y="434" font-size="10" fill="var(--td)">RDS/ElastiCache — the /greet endpoint doesn't query a database (but /api/users would hit RDS via the pod).</text>
<text x="390" y="468" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tb)">Time breakdown for this request</text>
<rect x="20" y="478" width="100" height="30" rx="4" fill="var(--ys)"/><text x="70" y="498" text-anchor="middle" font-size="9" fill="var(--y)">DNS: ~5ms</text>
<rect x="125" y="478" width="100" height="30" rx="4" fill="var(--os)"/><text x="175" y="498" text-anchor="middle" font-size="9" fill="var(--o)">TLS: ~15ms</text>
<rect x="230" y="478" width="110" height="30" rx="4" fill="var(--os)"/><text x="285" y="498" text-anchor="middle" font-size="9" fill="var(--o)">ALB route: ~3ms</text>
<rect x="345" y="478" width="110" height="30" rx="4" fill="var(--as)"/><text x="400" y="498" text-anchor="middle" font-size="9" fill="var(--accent)">K8s routing: ~2ms</text>
<rect x="460" y="478" width="130" height="30" rx="4" fill="var(--gs)"/><text x="525" y="498" text-anchor="middle" font-size="9" fill="var(--g)">App process: ~25ms</text>
<rect x="595" y="478" width="165" height="30" rx="4" fill="var(--card)"/><text x="677" y="498" text-anchor="middle" font-size="9" fill="var(--td)">Total: ~50ms</text>
<text x="390" y="540" text-anchor="middle" font-size="10" fill="var(--td)">First request is slower (DNS + TLS handshake). Subsequent requests reuse the TLS connection: ~30ms.</text>
</svg>
</div>
<figcaption>GET /greet — every service's role from browser to response</figcaption>
</figure>

### Scenario 2: How a static .js file is served (S3 + CloudFront)

Your Next.js app produces a build output: `/_next/static/chunks/main-abc123.js` (500 KB). This file never changes — it's a static asset. Serving it from your pod wastes CPU. Instead, push it to S3 and serve via CloudFront.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 370" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Static JS file: Browser → CloudFront → S3 (CDN path)</text>
<rect x="20" y="48" width="160" height="44" rx="8" fill="var(--card)" stroke="var(--border)"/>
<text x="100" y="68" text-anchor="middle" font-size="11" font-weight="600" fill="var(--t)">Browser</text>
<text x="100" y="84" text-anchor="middle" font-size="9" fill="var(--td)">GET /main-abc123.js</text>
<line x1="180" y1="70" x2="220" y2="70" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="220" y="48" width="140" height="44" rx="8" fill="var(--ys)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="290" y="68" text-anchor="middle" font-size="10" font-weight="600" fill="var(--y)">Route 53</text>
<text x="290" y="84" text-anchor="middle" font-size="9" fill="var(--td)">cdn.xyz.com → CF</text>
<line x1="360" y1="70" x2="400" y2="70" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="400" y="40" width="200" height="60" rx="10" fill="var(--ps)" stroke="var(--p)" stroke-width="1.5"/>
<text x="500" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="var(--p)">CloudFront Edge</text>
<text x="500" y="78" text-anchor="middle" font-size="9" fill="var(--td)">Mumbai edge (closest to user)</text>
<text x="500" y="92" text-anchor="middle" font-size="9" fill="var(--g)">Cache HIT? → return file instantly</text>
<line x1="500" y1="100" x2="500" y2="130" stroke="var(--g)" stroke-width="1.5"/>
<rect x="400" y="130" width="200" height="36" rx="6" fill="var(--gs)" stroke="var(--g)"/>
<text x="500" y="153" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">Cache HIT → 5ms response 🚀</text>
<line x1="600" y1="70" x2="640" y2="70" stroke="var(--r)" stroke-width="1" stroke-dasharray="4 3"/>
<text x="620" y="60" font-size="8" fill="var(--r)">MISS</text>
<rect x="640" y="48" width="130" height="44" rx="8" fill="var(--cs)" stroke="var(--c)"/>
<text x="705" y="68" text-anchor="middle" font-size="11" font-weight="600" fill="var(--c)">S3 Bucket</text>
<text x="705" y="84" text-anchor="middle" font-size="9" fill="var(--td)">Origin: the actual file</text>
<rect x="20" y="190" width="740" height="164" rx="10" fill="var(--code)" stroke="var(--border)"/>
<text x="40" y="212" font-size="11" font-weight="700" fill="var(--tb)">How this works:</text>
<text x="40" y="234" font-size="10" fill="var(--t)">1. You run <tspan font-family="JetBrains Mono" font-size="10">npm run build</tspan> → produces <tspan font-family="JetBrains Mono" font-size="10">.next/static/</tspan> folder with JS, CSS, and image files</text>
<text x="40" y="254" font-size="10" fill="var(--t)">2. CI/CD pipeline uploads these files to S3 bucket: <tspan font-family="JetBrains Mono" font-size="10">aws s3 sync .next/static/ s3://my-app-static/</tspan></text>
<text x="40" y="274" font-size="10" fill="var(--t)">3. CloudFront distribution has S3 as its "origin" — when a file is requested, CF checks its edge cache first</text>
<text x="40" y="294" font-size="10" fill="var(--t)">4. First request (cache MISS): CF fetches from S3 (100ms) → caches it → returns to user. TTL: 24 hours.</text>
<text x="40" y="314" font-size="10" fill="var(--g)">5. Every subsequent request (cache HIT): CF returns from Mumbai edge → 5ms. S3 is never touched again until TTL expires.</text>
<text x="40" y="338" font-size="10" fill="var(--td)">Route 53 setup: cdn.xyz.com → CNAME → d111abc.cloudfront.net (CloudFront distribution domain)</text>
</svg>
</div>
<figcaption>Static assets go through CDN — blazing fast, no load on your server pods</figcaption>
</figure>

### Scenario 3: What if the server itself serves the .js file (no CDN)?

In a default Next.js deployment without a CDN, the Next.js pod serves both the HTML page AND the static JS/CSS bundles. Here's what that flow looks like — and why it's slower.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 480" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tb)">Without CDN: Server pod serves both HTML and static JS</text>
<text x="20" y="52" font-size="12" font-weight="700" fill="var(--accent)">Request 1: GET / (the HTML page)</text>
<rect x="20" y="62" width="130" height="34" rx="6" fill="var(--card)" stroke="var(--border)"/>
<text x="85" y="84" text-anchor="middle" font-size="10" fill="var(--t)">Browser</text>
<line x1="150" y1="79" x2="180" y2="79" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="180" y="62" width="110" height="34" rx="6" fill="var(--ys)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="235" y="84" text-anchor="middle" font-size="10" fill="var(--y)">Route 53</text>
<line x1="290" y1="79" x2="320" y2="79" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="320" y="62" width="100" height="34" rx="6" fill="var(--os)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="370" y="84" text-anchor="middle" font-size="10" fill="var(--o)">ALB</text>
<line x1="420" y1="79" x2="450" y2="79" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="450" y="62" width="130" height="34" rx="6" fill="var(--as)" stroke="var(--accent)"/>
<text x="515" y="84" text-anchor="middle" font-size="10" fill="var(--accent)">K8s Service</text>
<line x1="580" y1="79" x2="610" y2="79" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="610" y="62" width="150" height="34" rx="6" fill="var(--gs)" stroke="var(--g)"/>
<text x="685" y="84" text-anchor="middle" font-size="10" fill="var(--g)">Next.js Pod (SSR)</text>
<text x="685" y="115" text-anchor="middle" font-size="9" fill="var(--td)">Pod runs React SSR → returns HTML</text>
<text x="685" y="129" text-anchor="middle" font-size="9" fill="var(--td)">HTML includes: &lt;script src="/main.js"&gt;</text>
<text x="20" y="162" font-size="12" font-weight="700" fill="var(--o)">Request 2: GET /_next/static/chunks/main-abc123.js (triggered by the HTML)</text>
<rect x="20" y="172" width="130" height="34" rx="6" fill="var(--card)" stroke="var(--border)"/>
<text x="85" y="194" text-anchor="middle" font-size="10" fill="var(--t)">Browser</text>
<line x1="150" y1="189" x2="320" y2="189" stroke="var(--o)" stroke-width="1.5" marker-end="url(#ag)"/>
<text x="235" y="182" font-size="8" fill="var(--td)">same TLS connection (HTTP/2)</text>
<rect x="320" y="172" width="100" height="34" rx="6" fill="var(--os)" stroke="var(--o)" stroke-opacity=".3"/>
<text x="370" y="194" text-anchor="middle" font-size="10" fill="var(--o)">ALB</text>
<line x1="420" y1="189" x2="450" y2="189" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="450" y="172" width="130" height="34" rx="6" fill="var(--as)" stroke="var(--accent)"/>
<text x="515" y="194" text-anchor="middle" font-size="10" fill="var(--accent)">K8s Service</text>
<line x1="580" y1="189" x2="610" y2="189" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<rect x="610" y="172" width="150" height="34" rx="6" fill="var(--rs)" stroke="var(--r)"/>
<text x="685" y="194" text-anchor="middle" font-size="10" fill="var(--r)">Next.js Pod (static)</text>
<text x="685" y="224" text-anchor="middle" font-size="9" fill="var(--r)">Pod reads .js from its filesystem</text>
<text x="685" y="238" text-anchor="middle" font-size="9" fill="var(--r)">and returns it — wastes CPU</text>
<text x="390" y="274" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tb)">Comparison: Server-served vs CDN-served static files</text>
<rect x="20" y="290" width="360" height="170" rx="10" fill="var(--rs)" stroke="var(--r)" stroke-opacity=".2"/>
<text x="200" y="312" text-anchor="middle" font-size="12" font-weight="700" fill="var(--r)">❌ Without CDN (pod serves .js)</text>
<text x="30" y="336" font-size="10" fill="var(--td)">• Every .js request hits your pod → wastes CPU</text>
<text x="30" y="354" font-size="10" fill="var(--td)">• Latency: 50-200ms (server in one region)</text>
<text x="30" y="372" font-size="10" fill="var(--td)">• Pod scales up under static file load</text>
<text x="30" y="390" font-size="10" fill="var(--td)">• Bandwidth: paid at EC2 egress rate</text>
<text x="30" y="408" font-size="10" fill="var(--td)">• User in Tokyo: 200ms+ round trip to Mumbai</text>
<text x="30" y="430" font-size="10" fill="var(--td)">• Traffic spike = pods overwhelmed by .js requests</text>
<text x="30" y="450" font-size="10" fill="var(--r)">Fine for dev/small apps. Not scalable.</text>
<rect x="400" y="290" width="360" height="170" rx="10" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".2"/>
<text x="580" y="312" text-anchor="middle" font-size="12" font-weight="700" fill="var(--g)">✅ With CDN (CloudFront + S3)</text>
<text x="410" y="336" font-size="10" fill="var(--td)">• .js served from edge → pod never touched</text>
<text x="410" y="354" font-size="10" fill="var(--td)">• Latency: 5-20ms (cached at nearest edge)</text>
<text x="410" y="372" font-size="10" fill="var(--td)">• Pod handles only dynamic requests (/api)</text>
<text x="410" y="390" font-size="10" fill="var(--td)">• Bandwidth: CF pricing (much cheaper)</text>
<text x="410" y="408" font-size="10" fill="var(--td)">• User in Tokyo: 5ms from Tokyo edge</text>
<text x="410" y="430" font-size="10" fill="var(--td)">• Traffic spike = CF handles it (infinite scale)</text>
<text x="410" y="450" font-size="10" fill="var(--g)">Production standard. Always use this.</text>
</svg>
</div>
<figcaption>Server-served static files waste pod CPU — CDN offloads them to the edge</figcaption>
</figure>

### Scenario 4: The full picture — HTML + API + Static JS + Search + Logs

Now let's combine everything into the real production flow. A user visits www.xyz.com, the page loads, fetches data from the API, searches for products, and every service plays its part.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 630" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="20" text-anchor="middle" font-size="14" font-weight="800" fill="var(--tb)">Complete Production Flow — Every AWS Service in Action</text>
<rect x="300" y="40" width="180" height="34" rx="6" fill="var(--card)" stroke="var(--border)"/>
<text x="390" y="62" text-anchor="middle" font-size="11" font-weight="600" fill="var(--t)">User visits www.xyz.com</text>
<line x1="390" y1="74" x2="390" y2="90" stroke="var(--td)" stroke-width="1"/>
<rect x="310" y="90" width="160" height="30" rx="6" fill="var(--ys)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="390" y="110" text-anchor="middle" font-size="10" font-weight="600" fill="var(--y)">① Route 53 (DNS lookup)</text>
<line x1="350" y1="120" x2="160" y2="150" stroke="var(--p)" stroke-width="1.5" opacity=".5"/>
<line x1="430" y1="120" x2="600" y2="150" stroke="var(--o)" stroke-width="1.5" opacity=".5"/>
<text x="220" y="140" font-size="8" fill="var(--p)">static assets</text>
<text x="540" y="140" font-size="8" fill="var(--o)">HTML + API</text>
<rect x="40" y="150" width="230" height="44" rx="8" fill="var(--ps)" stroke="var(--p)"/>
<text x="155" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="var(--p)">② CloudFront Edge (CDN)</text>
<text x="155" y="186" text-anchor="middle" font-size="9" fill="var(--td)">Serves .js, .css, images — 5ms</text>
<line x1="155" y1="194" x2="155" y2="218" stroke="var(--p)" stroke-width="1" stroke-dasharray="4 3"/>
<rect x="70" y="218" width="170" height="34" rx="6" fill="var(--cs)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="155" y="240" text-anchor="middle" font-size="10" fill="var(--c)">S3 (origin, cache miss only)</text>
<rect x="480" y="150" width="260" height="44" rx="8" fill="var(--os)" stroke="var(--o)"/>
<text x="610" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="var(--o)">③ ALB (Load Balancer + TLS)</text>
<text x="610" y="186" text-anchor="middle" font-size="9" fill="var(--td)">WAF checks → TLS terminates → path routing</text>
<line x1="560" y1="194" x2="400" y2="234" stroke="var(--accent)" stroke-width="1.2" opacity=".5"/>
<line x1="660" y1="194" x2="660" y2="234" stroke="var(--g)" stroke-width="1.2" opacity=".5"/>
<text x="460" y="218" font-size="8" fill="var(--accent)">path: /</text>
<text x="670" y="218" font-size="8" fill="var(--g)">path: /api</text>
<rect x="290" y="234" width="470" height="180" rx="12" fill="var(--accent)" fill-opacity=".03" stroke="var(--accent)" stroke-opacity=".12"/>
<text x="310" y="252" font-size="9" font-weight="700" fill="var(--accent)">EKS Cluster (on EC2 instances)</text>
<rect x="310" y="264" width="200" height="56" rx="8" fill="var(--as)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="410" y="284" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">④ Next.js Pod (SSR)</text>
<text x="410" y="302" text-anchor="middle" font-size="9" fill="var(--td)">Renders HTML, calls java-api internally</text>
<rect x="540" y="264" width="200" height="56" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="640" y="284" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">⑤ Java API Pod</text>
<text x="640" y="302" text-anchor="middle" font-size="9" fill="var(--td)">Business logic, data access</text>
<line x1="510" y1="290" x2="540" y2="290" stroke="var(--td)" stroke-width="1" marker-end="url(#ag)"/>
<text x="525" y="282" font-size="7" fill="var(--td)">ClusterIP DNS</text>
<line x1="640" y1="320" x2="120" y2="440" stroke="var(--y)" stroke-width="1" stroke-dasharray="4 3" opacity=".4"/>
<line x1="640" y1="320" x2="340" y2="440" stroke="var(--r)" stroke-width="1" stroke-dasharray="4 3" opacity=".4"/>
<line x1="640" y1="320" x2="560" y2="440" stroke="var(--p)" stroke-width="1" stroke-dasharray="4 3" opacity=".4"/>
<rect x="310" y="340" width="200" height="44" rx="6" fill="var(--card)" stroke="var(--pk)" stroke-opacity=".2"/>
<text x="410" y="358" text-anchor="middle" font-size="10" font-weight="600" fill="var(--pk)">⑧ Fluentbit (sidecar)</text>
<text x="410" y="374" text-anchor="middle" font-size="9" fill="var(--td)">Ships logs from all pods</text>
<line x1="410" y1="384" x2="410" y2="440" stroke="var(--pk)" stroke-width="1" stroke-dasharray="4 3" opacity=".4"/>
<rect x="20" y="440" width="180" height="56" rx="8" fill="var(--card)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="110" y="462" text-anchor="middle" font-size="11" font-weight="600" fill="var(--y)">⑥ RDS (PostgreSQL)</text>
<text x="110" y="480" text-anchor="middle" font-size="9" fill="var(--td)">Users, orders, products</text>
<rect x="220" y="440" width="180" height="56" rx="8" fill="var(--card)" stroke="var(--r)" stroke-opacity=".3"/>
<text x="310" y="462" text-anchor="middle" font-size="11" font-weight="600" fill="var(--r)">⑥ ElastiCache (Redis)</text>
<text x="310" y="480" text-anchor="middle" font-size="9" fill="var(--td)">Session cache, API cache</text>
<rect x="420" y="440" width="180" height="56" rx="8" fill="var(--card)" stroke="var(--pk)" stroke-opacity=".3"/>
<text x="510" y="462" text-anchor="middle" font-size="11" font-weight="600" fill="var(--pk)">⑧ CloudWatch</text>
<text x="510" y="480" text-anchor="middle" font-size="9" fill="var(--td)">Logs, metrics, alarms</text>
<rect x="620" y="440" width="140" height="56" rx="8" fill="var(--card)" stroke="var(--p)" stroke-opacity=".3"/>
<text x="690" y="462" text-anchor="middle" font-size="11" font-weight="600" fill="var(--p)">⑦ OpenSearch</text>
<text x="690" y="480" text-anchor="middle" font-size="9" fill="var(--td)">Product search</text>
<rect x="20" y="516" width="740" height="100" rx="10" fill="var(--code)" stroke="var(--border)"/>
<text x="40" y="536" font-size="11" font-weight="700" fill="var(--tb)">Full request sequence when user loads the product search page:</text>
<text x="40" y="558" font-size="10" fill="var(--y)">① DNS</text><text x="80" y="558" font-size="10" fill="var(--td)">→ resolves domain</text>
<text x="230" y="558" font-size="10" fill="var(--p)">② CloudFront</text><text x="320" y="558" font-size="10" fill="var(--td)">→ serves JS/CSS from edge</text>
<text x="500" y="558" font-size="10" fill="var(--o)">③ ALB</text><text x="540" y="558" font-size="10" fill="var(--td)">→ routes to K8s</text>
<text x="40" y="578" font-size="10" fill="var(--accent)">④ Next.js</text><text x="100" y="578" font-size="10" fill="var(--td)">→ SSR HTML</text>
<text x="230" y="578" font-size="10" fill="var(--g)">⑤ Java API</text><text x="300" y="578" font-size="10" fill="var(--td)">→ handles /api/search</text>
<text x="450" y="578" font-size="10" fill="var(--y)">⑥ RDS+Redis</text><text x="535" y="578" font-size="10" fill="var(--td)">→ data layer</text>
<text x="40" y="598" font-size="10" fill="var(--p)">⑦ OpenSearch</text><text x="125" y="598" font-size="10" fill="var(--td)">→ full-text search query ("wireless headphones")</text>
<text x="450" y="598" font-size="10" fill="var(--pk)">⑧ CloudWatch</text><text x="540" y="598" font-size="10" fill="var(--td)">→ every log, metric, and error is shipped here</text>
</svg>
</div>
<figcaption>Every AWS service in one flow — from DNS to CDN to K8s pods to databases to logs</figcaption>
</figure>

> [!NOTE]
> **Summary: who does what in production**<br> **Route 53** = translates your domain to an IP. **CloudFront** = caches static files globally. **ALB** = front door for dynamic requests, TLS, routing. **EKS** = runs and heals your containers. **EC2** = the actual machines EKS pods run on. **S3** = stores static files and backups. **RDS** = your database. **ElastiCache** = fast cache. **OpenSearch** = search engine. **CloudWatch** = monitoring and logs. **K8s** = the open-source brain that orchestrates all the containers running on EC2.

> [!WARNING]
> **Edge Case: CloudFront serves stale JS after a deployment**
>
> You deploy v2 of your app but users still get the old JS bundle from the CloudFront cache. Fix: Next.js uses content-hashed filenames (`main-abc123.js` becomes `main-def456.js`), so new builds always have new URLs — the old cache entry is never requested. If you use custom filenames, run `aws cloudfront create-invalidation --paths "/*"` after deploy to flush the cache.

> [!WARNING]
> **Edge Case: S3 bucket is public and gets scraped**
>
> Never make an S3 bucket public directly. Instead, use an **Origin Access Control (OAC)** — CloudFront is the only thing allowed to read from S3. Users can't access S3 URLs directly. This prevents bandwidth theft and unauthorized file listing.

> [!WARNING]
> **Edge Case: OpenSearch cluster runs out of disk**
>
> Logs pile up fast. Set an **Index Lifecycle Policy**: hot storage for 7 days, warm for 30 days, delete after 90. Monitor disk usage with CloudWatch alarms. OpenSearch goes read-only at 85% disk — you can't even delete data until you free space manually.

## 19. Complete AWS Deployment — Next.js + Java on EKS

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 820 510" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="410" y="20" text-anchor="middle" font-size="14" font-weight="800" fill="var(--tb)">Production Architecture on AWS</text>
<text x="410" y="48" text-anchor="middle" font-size="11" fill="var(--td)">Users (browsers, mobile apps)</text>
<line x1="410" y1="54" x2="410" y2="72" stroke="var(--td)" stroke-width="1"/>
<rect x="330" y="72" width="160" height="32" rx="6" fill="var(--card)" stroke="var(--border)"/>
<text x="410" y="93" text-anchor="middle" font-size="11" font-weight="500" fill="var(--t)">Route 53 (DNS)</text>
<line x1="410" y1="104" x2="410" y2="118" stroke="var(--td)" stroke-width="1"/>
<rect x="540" y="72" width="120" height="32" rx="6" fill="var(--rs)" stroke="var(--r)" stroke-opacity=".3"/>
<text x="600" y="93" text-anchor="middle" font-size="10" font-weight="500" fill="var(--r)">AWS WAF</text>
<line x1="490" y1="88" x2="540" y2="88" stroke="var(--r)" stroke-width="1" stroke-dasharray="3 2"/>
<rect x="280" y="118" width="260" height="38" rx="8" fill="var(--os)" stroke="var(--o)" stroke-width="1.5"/>
<text x="410" y="142" text-anchor="middle" font-size="12" font-weight="700" fill="var(--o)">AWS ALB + ACM TLS Certificate</text>
<line x1="410" y1="156" x2="410" y2="172" stroke="var(--td)" stroke-width="1"/>
<rect x="20" y="172" width="780" height="230" rx="12" fill="var(--accent)" fill-opacity=".03" stroke="var(--accent)" stroke-opacity=".15"/>
<text x="40" y="192" font-size="12" font-weight="800" fill="var(--accent)">Amazon EKS Cluster (managed control plane + worker nodes)</text>
<rect x="300" y="198" width="220" height="30" rx="6" fill="var(--ps)" stroke="var(--p)" stroke-opacity=".4"/>
<text x="410" y="218" text-anchor="middle" font-size="10" font-weight="600" fill="var(--p)">AWS LB Controller (Ingress)</text>
<rect x="40" y="248" width="340" height="52" rx="8" fill="var(--as)" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="210" y="268" text-anchor="middle" font-size="11" font-weight="600" fill="var(--accent)">Service: nextjs-svc (ClusterIP:3000) — path: /</text>
<text x="210" y="284" text-anchor="middle" font-size="9" fill="var(--td)">HPA: 2-8 replicas · CPU target: 60%</text>
<line x1="340" y1="228" x2="210" y2="248" stroke="var(--accent)" stroke-width="1" opacity=".3"/>
<rect x="50" y="310" width="95" height="30" rx="5" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".15"/><text x="97" y="330" text-anchor="middle" font-size="9" fill="var(--t)">next:v2 #1</text>
<rect x="155" y="310" width="95" height="30" rx="5" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".15"/><text x="202" y="330" text-anchor="middle" font-size="9" fill="var(--t)">next:v2 #2</text>
<rect x="260" y="310" width="95" height="30" rx="5" fill="var(--card)" stroke="var(--accent)" stroke-opacity=".15"/><text x="307" y="330" text-anchor="middle" font-size="9" fill="var(--t)">next:v2 #3</text>
<rect x="440" y="248" width="340" height="52" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".3"/>
<text x="610" y="268" text-anchor="middle" font-size="11" font-weight="600" fill="var(--g)">Service: java-api-svc (ClusterIP:8080) — path: /api</text>
<text x="610" y="284" text-anchor="middle" font-size="9" fill="var(--td)">HPA: 2-6 replicas · CPU target: 70%</text>
<line x1="480" y1="228" x2="610" y2="248" stroke="var(--g)" stroke-width="1" opacity=".3"/>
<rect x="450" y="310" width="95" height="30" rx="5" fill="var(--card)" stroke="var(--g)" stroke-opacity=".15"/><text x="497" y="330" text-anchor="middle" font-size="9" fill="var(--t)">java:v1 #1</text>
<rect x="555" y="310" width="95" height="30" rx="5" fill="var(--card)" stroke="var(--g)" stroke-opacity=".15"/><text x="602" y="330" text-anchor="middle" font-size="9" fill="var(--t)">java:v1 #2</text>
<rect x="660" y="310" width="95" height="30" rx="5" fill="var(--card)" stroke="var(--g)" stroke-opacity=".15"/><text x="707" y="330" text-anchor="middle" font-size="9" fill="var(--t)">java:v1 #3</text>
<rect x="40" y="356" width="340" height="30" rx="5" fill="var(--code)" stroke="var(--border)"/>
<text x="210" y="376" text-anchor="middle" font-size="9" fill="var(--td)">Node Group: t3.xlarge × 3 (ap-south-1a,b,c)</text>
<rect x="440" y="356" width="340" height="30" rx="5" fill="var(--code)" stroke="var(--border)"/>
<text x="610" y="376" text-anchor="middle" font-size="9" fill="var(--td)">Karpenter auto-scales nodes on demand</text>
<text x="410" y="415" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tb)">Managed AWS Services (outside the cluster)</text>
<rect x="30" y="425" width="140" height="36" rx="6" fill="var(--ys)" stroke="var(--y)" stroke-opacity=".3"/><text x="100" y="448" text-anchor="middle" font-size="10" fill="var(--y)">RDS (PostgreSQL)</text>
<rect x="185" y="425" width="130" height="36" rx="6" fill="var(--rs)" stroke="var(--r)" stroke-opacity=".3"/><text x="250" y="448" text-anchor="middle" font-size="10" fill="var(--r)">ElastiCache (Redis)</text>
<rect x="330" y="425" width="120" height="36" rx="6" fill="var(--cs)" stroke="var(--c)" stroke-opacity=".3"/><text x="390" y="448" text-anchor="middle" font-size="10" fill="var(--c)">S3 (files)</text>
<rect x="465" y="425" width="130" height="36" rx="6" fill="var(--ps)" stroke="var(--p)" stroke-opacity=".3"/><text x="530" y="448" text-anchor="middle" font-size="10" fill="var(--p)">ECR (images)</text>
<rect x="610" y="425" width="185" height="36" rx="6" fill="var(--as)" stroke="var(--accent)" stroke-opacity=".3"/><text x="702" y="448" text-anchor="middle" font-size="10" fill="var(--accent)">CloudWatch (logs/metrics)</text>
<text x="410" y="490" text-anchor="middle" font-size="10" fill="var(--td)">Pods access RDS/Redis via VPC private subnets — no public internet needed. IAM Roles for Service Accounts (IRSA) for S3/ECR access.</text>
</svg>
</div>
</figure>

### Step-by-step deployment

#### Step 1: Write Dockerfiles

Multi-stage builds reduce image size and attack surface.

```dockerfile title="Dockerfile (Next.js)"
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production (only built output + node_modules)
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
EXPOSE 3000
CMD ["npm", "start"]
```

```dockerfile title="Dockerfile (Java Spring Boot)"
# Stage 1: Build
FROM maven:3.9-eclipse-temurin-21 AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline    # Cache dependencies
COPY src ./src
RUN mvn package -DskipTests

# Stage 2: Slim JRE runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/api-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

#### Step 2: Push images to Amazon ECR

```bash
# Create repositories
aws ecr create-repository --repository-name nextjs-app
aws ecr create-repository --repository-name java-api

# Authenticate Docker with ECR
aws ecr get-login-password --region ap-south-1 | \
  docker login --username AWS --password-stdin 123456789.dkr.ecr.ap-south-1.amazonaws.com

# Tag and push
docker tag nextjs-app:latest 123456789.dkr.ecr.ap-south-1.amazonaws.com/nextjs-app:v2.1.0
docker push 123456789.dkr.ecr.ap-south-1.amazonaws.com/nextjs-app:v2.1.0

docker tag java-api:latest 123456789.dkr.ecr.ap-south-1.amazonaws.com/java-api:v1.4.0
docker push 123456789.dkr.ecr.ap-south-1.amazonaws.com/java-api:v1.4.0
```

#### Step 3: Create the EKS Cluster

```yaml title="eksctl-cluster.yaml"
apiVersion: eksctl.io/v1alpha5
kind: ClusterConfig
metadata:
  name: my-production-cluster
  region: ap-south-1
  version: "1.30"

managedNodeGroups:
  - name: workers
    instanceType: t3.xlarge      # 4 vCPU, 16 GB
    desiredCapacity: 3
    minSize: 2
    maxSize: 10                  # Cluster Autoscaler can scale to 10
    availabilityZones:           # Spread across AZs for HA
      - ap-south-1a
      - ap-south-1b
      - ap-south-1c
    privateNetworking: true      # Nodes in private subnets
    iam:
      withAddonPolicies:
        ebs: true                # EBS CSI driver
        albIngress: true         # AWS LB Controller
        cloudWatch: true         # Logging
```

```bash
eksctl create cluster -f eksctl-cluster.yaml
# Takes ~15 minutes. Creates: VPC, subnets, NAT gateways, EKS control plane, node group.
```

#### Step 4: Install essential add-ons

```bash
# 1. AWS Load Balancer Controller (for Ingress → ALB)
helm repo add eks https://aws.github.io/eks-charts
helm install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system --set clusterName=my-production-cluster

# 2. EBS CSI Driver (for persistent volumes)
eksctl create addon --name aws-ebs-csi-driver --cluster my-production-cluster

# 3. Metrics Server (required for HPA)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# 4. Cluster Autoscaler or Karpenter (node autoscaling)
helm install karpenter oci://public.ecr.aws/karpenter/karpenter --namespace karpenter --create-namespace
```

#### Step 5: Create namespace, secrets, and configmaps

```bash
kubectl create namespace production

kubectl create secret generic db-credentials -n production \
  --from-literal=host=mydb.abc123.ap-south-1.rds.amazonaws.com \
  --from-literal=username=admin \
  --from-literal=password='S3cureP@ss!'

kubectl create configmap app-config -n production \
  --from-literal=REDIS_HOST=my-redis.abc123.cache.amazonaws.com \
  --from-literal=S3_BUCKET=my-app-uploads \
  --from-literal=LOG_LEVEL=info
```

#### Step 6: Apply Deployments

Apply the java-api Deployment YAML (shown in section 9) and a similar one for Next.js. Both reference ECR images and inject secrets/configmaps as environment variables.

```bash
kubectl apply -f java-api-deployment.yaml -n production
kubectl apply -f nextjs-deployment.yaml -n production

# Verify
kubectl get pods -n production -o wide
# NAME                       READY   STATUS    NODE          AGE
# java-api-abc123-d4e5f      1/1     Running   ip-10-0-1-45  30s
# java-api-abc123-g6h7i      1/1     Running   ip-10-0-2-78  28s
# nextjs-xyz789-j8k9l        1/1     Running   ip-10-0-1-45  30s
# nextjs-xyz789-m0n1o        1/1     Running   ip-10-0-3-12  29s
```

#### Step 7: Create Services

```bash
kubectl apply -n production -f - <<EOF
apiVersion: v1
kind: Service
metadata:
  name: java-api-svc
spec:
  selector:
    app: java-api
  ports:
  - port: 8080
    targetPort: 8080
  type: ClusterIP
---
apiVersion: v1
kind: Service
metadata:
  name: nextjs-svc
spec:
  selector:
    app: nextjs
  ports:
  - port: 3000
    targetPort: 3000
  type: ClusterIP
EOF
```

#### Step 8: Create the Ingress

```bash
kubectl apply -n production -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
  annotations:
    kubernetes.io/ingress.class: alb
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip
    alb.ingress.kubernetes.io/certificate-arn: arn:aws:acm:ap-south-1:123456789:certificate/abc-123
    alb.ingress.kubernetes.io/listen-ports: '[{"HTTPS":443}]'
    alb.ingress.kubernetes.io/ssl-redirect: "443"
spec:
  rules:
  - host: app.example.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: java-api-svc
            port:
              number: 8080
      - path: /
        pathType: Prefix
        backend:
          service:
            name: nextjs-svc
            port:
              number: 3000
EOF

# Get the ALB DNS name
kubectl get ingress -n production
# → app-ingress   app.example.com   k8s-prod-abc123-456.ap-south-1.elb.amazonaws.com
```

#### Step 9: Configure DNS

In Route 53, create an A record alias for `app.example.com` pointing to the ALB. Users hit your domain → Route 53 → ALB → Ingress → Service → Pod.

#### Step 10: Set up autoscaling

```bash
# HPA for Next.js: scale 2-8 pods when CPU > 60%
kubectl autoscale deployment nextjs -n production --min=2 --max=8 --cpu-percent=60

# HPA for Java: scale 2-6 pods when CPU > 70%
kubectl autoscale deployment java-api -n production --min=2 --max=6 --cpu-percent=70

# Karpenter handles node scaling automatically
```

#### Step 11: Monitoring and observability

Install Prometheus (metrics collection), Grafana (dashboards), and set up CloudWatch Container Insights. Configure alerts for: pod restarts > 3/hour, CPU > 85% sustained, 5xx error rate > 1%, pod pending > 2 minutes.

## 20. Complete Request Lifecycle

This is the single most important diagram in the entire guide. It traces every network hop, every K8s component, and every AWS service touched when a real user visits your app.

<figure class="md-diagram">
<div class="md-diagram-scroll">
<svg viewBox="0 0 780 680" xmlns="http://www.w3.org/2000/svg" font-family="Inter,system-ui,sans-serif">
<text x="390" y="20" text-anchor="middle" font-size="14" font-weight="800" fill="var(--tb)">What happens when a user visits app.example.com</text>
<rect x="300" y="40" width="180" height="38" rx="8" fill="var(--card)" stroke="var(--border)" stroke-width="1.5"/>
<text x="390" y="64" text-anchor="middle" font-size="12" font-weight="600" fill="var(--t)">👤 User's Browser</text>
<line x1="390" y1="78" x2="390" y2="100" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<text x="406" y="93" font-size="8" fill="var(--td)">types app.example.com</text>
<rect x="300" y="100" width="180" height="44" rx="8" fill="var(--ys)" stroke="var(--y)"/>
<text x="390" y="120" text-anchor="middle" font-size="11" font-weight="700" fill="var(--y)">① Route 53 (DNS)</text>
<text x="390" y="136" text-anchor="middle" font-size="9" fill="var(--td)">CNAME → ALB IPs: 52.66.x.x</text>
<line x1="390" y1="144" x2="390" y2="166" stroke="var(--td)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="260" y="166" width="260" height="52" rx="10" fill="var(--os)" stroke="var(--o)" stroke-width="1.5"/>
<text x="390" y="186" text-anchor="middle" font-size="12" font-weight="700" fill="var(--o)">② AWS ALB + WAF + ACM</text>
<text x="390" y="204" text-anchor="middle" font-size="9" fill="var(--td)">TLS terminates · WAF scans · reads HTTP path</text>
<line x1="340" y1="218" x2="340" y2="238" stroke="var(--accent)" stroke-width="1.5"/>
<line x1="440" y1="218" x2="440" y2="238" stroke="var(--g)" stroke-width="1.5"/>
<rect x="280" y="238" width="120" height="24" rx="4" fill="var(--as)"/>
<text x="340" y="255" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">path: /</text>
<rect x="380" y="238" width="120" height="24" rx="4" fill="var(--gs)"/>
<text x="440" y="255" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g)">path: /api/*</text>
<line x1="340" y1="262" x2="170" y2="292" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="40" y="292" width="260" height="50" rx="8" fill="var(--as)" stroke="var(--accent)" stroke-opacity=".4"/>
<text x="170" y="312" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">③a Ingress → nextjs-svc</text>
<text x="170" y="330" text-anchor="middle" font-size="9" fill="var(--td)">kube-proxy resolves ClusterIP → Pod IP</text>
<line x1="170" y1="342" x2="170" y2="366" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="40" y="366" width="260" height="56" rx="8" fill="var(--accent)" fill-opacity=".08" stroke="var(--accent)" stroke-opacity=".3"/>
<text x="170" y="386" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">④a Next.js Pod (SSR)</text>
<text x="170" y="402" text-anchor="middle" font-size="9" fill="var(--td)">Renders HTML on server side</text>
<text x="170" y="414" text-anchor="middle" font-size="9" fill="var(--td)">IP: 10.244.1.12 on EC2 node-1</text>
<line x1="300" y1="394" x2="480" y2="394" stroke="var(--td)" stroke-width="1.2" marker-end="url(#ag)"/>
<text x="390" y="386" text-anchor="middle" font-size="8" fill="var(--td)">internal call: java-api-svc:8080</text>
<text x="390" y="408" text-anchor="middle" font-size="8" fill="var(--td)">(ClusterIP DNS, never leaves cluster)</text>
<line x1="440" y1="262" x2="610" y2="292" stroke="var(--g)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="480" y="292" width="260" height="50" rx="8" fill="var(--gs)" stroke="var(--g)" stroke-opacity=".4"/>
<text x="610" y="312" text-anchor="middle" font-size="11" font-weight="700" fill="var(--g)">③b Ingress → java-api-svc</text>
<text x="610" y="330" text-anchor="middle" font-size="9" fill="var(--td)">ALB target group → round-robin</text>
<line x1="610" y1="342" x2="610" y2="366" stroke="var(--g)" stroke-width="1.5" marker-end="url(#ag)"/>
<rect x="480" y="366" width="260" height="56" rx="8" fill="var(--g)" fill-opacity=".08" stroke="var(--g)" stroke-opacity=".3"/>
<text x="610" y="386" text-anchor="middle" font-size="11" font-weight="700" fill="var(--g)">④b Java API Pod</text>
<text x="610" y="402" text-anchor="middle" font-size="9" fill="var(--td)">Processes business logic</text>
<text x="610" y="414" text-anchor="middle" font-size="9" fill="var(--td)">IP: 10.244.2.9 on EC2 node-2</text>
<line x1="610" y1="422" x2="490" y2="458" stroke="var(--y)" stroke-width="1.2" stroke-dasharray="4 3"/>
<line x1="610" y1="422" x2="610" y2="458" stroke="var(--r)" stroke-width="1.2" stroke-dasharray="4 3"/>
<line x1="610" y1="422" x2="730" y2="458" stroke="var(--p)" stroke-width="1.2" stroke-dasharray="4 3"/>
<rect x="400" y="458" width="170" height="44" rx="8" fill="var(--card)" stroke="var(--y)" stroke-opacity=".3"/>
<text x="485" y="478" text-anchor="middle" font-size="10" font-weight="600" fill="var(--y)">⑤ RDS PostgreSQL</text>
<text x="485" y="494" text-anchor="middle" font-size="8" fill="var(--td)">SELECT * FROM users</text>
<rect x="530" y="510" width="150" height="44" rx="8" fill="var(--card)" stroke="var(--r)" stroke-opacity=".3"/>
<text x="605" y="530" text-anchor="middle" font-size="10" font-weight="600" fill="var(--r)">⑤ ElastiCache</text>
<text x="605" y="546" text-anchor="middle" font-size="8" fill="var(--td)">Redis: check cache first</text>
<rect x="655" y="458" width="115" height="44" rx="8" fill="var(--card)" stroke="var(--p)" stroke-opacity=".3"/>
<text x="712" y="478" text-anchor="middle" font-size="10" font-weight="600" fill="var(--p)">⑤ S3</text>
<text x="712" y="494" text-anchor="middle" font-size="8" fill="var(--td)">file uploads</text>
<rect x="140" y="450" width="220" height="40" rx="8" fill="var(--accent)" fill-opacity=".06" stroke="var(--accent)" stroke-opacity=".2"/>
<text x="250" y="468" text-anchor="middle" font-size="10" font-weight="600" fill="var(--accent)">⑥ Next.js returns HTML</text>
<text x="250" y="482" text-anchor="middle" font-size="8" fill="var(--td)">includes &lt;script src="/main.js"&gt;</text>
<line x1="250" y1="490" x2="250" y2="514" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#ag)"/>
<rect x="100" y="514" width="300" height="44" rx="8" fill="var(--ps)" stroke="var(--p)"/>
<text x="250" y="534" text-anchor="middle" font-size="10" font-weight="700" fill="var(--p)">⑦ CloudFront Edge (CDN)</text>
<text x="250" y="550" text-anchor="middle" font-size="9" fill="var(--td)">Browser fetches .js/.css → served from cache (5ms)</text>
<line x1="250" y1="558" x2="250" y2="578" stroke="var(--p)" stroke-width="1" stroke-dasharray="4 3"/>
<rect x="150" y="578" width="200" height="30" rx="6" fill="var(--cs)" stroke="var(--c)" stroke-opacity=".3"/>
<text x="250" y="598" text-anchor="middle" font-size="9" fill="var(--c)">S3 Bucket (origin, if cache miss)</text>
<rect x="180" y="624" width="420" height="40" rx="8" fill="var(--gs)" stroke="var(--g)"/>
<text x="390" y="641" text-anchor="middle" font-size="11" font-weight="700" fill="var(--g)">⑧ Response: Pod → ALB (re-encrypts TLS) → Browser</text>
<text x="390" y="657" text-anchor="middle" font-size="9" fill="var(--td)">API: JSON · Page: HTML · Assets: from CDN cache. Total: ~50-200ms first load.</text>
<rect x="40" y="510" width="50" height="100" rx="6" fill="var(--pks)" stroke="var(--pk)" stroke-opacity=".3"/>
<text x="65" y="548" text-anchor="middle" font-size="8" font-weight="600" fill="var(--pk)" transform="rotate(-90,65,556)">CloudWatch Logs</text>
<line x1="90" y1="400" x2="65" y2="510" stroke="var(--pk)" stroke-width="1" stroke-dasharray="3 2" opacity=".4"/>
<text x="20" y="440" font-size="7" fill="var(--pk)">all pod</text>
<text x="20" y="450" font-size="7" fill="var(--pk)">logs →</text>
</svg>
</div>
<figcaption>Complete request lifecycle — both paths with CDN, data layer, and logging shown</figcaption>
</figure>

### The two paths summarised

| Step | / (page load) | /api/\* (API call) |
|---|---|---|
| ① DNS | Route 53 resolves app.example.com → ALB CNAME → ALB IPs | Route 53 resolves app.example.com → ALB CNAME → ALB IPs |
| ② ALB | TLS terminates (ACM cert). WAF scans for attacks. Reads HTTP path. | TLS terminates (ACM cert). WAF scans for attacks. Reads HTTP path. |
| ③ Ingress | path: / → nextjs-svc (ClusterIP) | path: /api → java-api-svc (ClusterIP) |
| ④ Pod | Next.js runs SSR — calls java-api-svc internally for data | Java processes business logic directly |
| ⑤ Data | N/A (Next.js delegates to Java) | Redis cache check → RDS query → S3 if file needed |
| ⑥ Response | HTML with &lt;script> tags for JS bundles | JSON response |
| ⑦ Static assets | Browser fetches .js/.css → CloudFront edge (5ms) → S3 origin if miss | N/A |
| ⑧ Return | Response travels: Pod → ALB (re-encrypts TLS) → Browser | Response travels: Pod → ALB (re-encrypts TLS) → Browser |

> [!TIP]
> **Key insight:** The page load triggers multiple requests. First the HTML (path /), then JS/CSS (from CDN), then client-side API calls (path /api). K8s handles the dynamic parts (steps ③–⑤), CloudFront handles static parts (step ⑦), and AWS networking handles the edges (steps ①②⑧). Every pod log from every step is shipped to CloudWatch by the Fluentbit sidecar.

> [!WARNING]
> **Edge Case: Next.js SSR calls to java-api-svc time out**
>
> During SSR, the Next.js pod calls `http://java-api-svc:8080/api/users` inside the cluster. If the Java service is down or slow, the SSR hangs and the user sees a blank page. Fix: set a **timeout** on the internal fetch (3 seconds max), add **fallback data** or loading states, and ensure the Java deployment has a `readinessProbe` so only healthy pods receive traffic.

> [!WARNING]
> **Edge Case: ALB returns 502 Bad Gateway**
>
> This means the ALB forwarded the request but the target (pod) didn't respond correctly. Causes: (1) Pod is terminating during a deploy — add `preStop` lifecycle hook with a small sleep. (2) Container hasn't started its HTTP listener yet — add a `startupProbe`. (3) Health check path is wrong — the ALB thinks the pod is healthy but it's returning errors on the actual path. Check ALB target group health in the AWS console.

> [!WARNING]
> **Edge Case: Latency spike on first request after deploy**
>
> Cold-start problem. New Java pods take 20-30s for JVM warm-up. First requests hit cold code paths, empty caches, and un-JIT'd bytecode. Fix: use a `startupProbe` with a long timeout so K8s doesn't send traffic until the pod is truly warm. For critical paths, add a **warm-up script** in the readiness check that hits key endpoints internally before marking ready.

## 21. Debugging Cheat Sheet

```bash title="Essential debugging commands"
# ─── CLUSTER STATUS ─────────────────────────────
kubectl cluster-info                        # API server endpoint
kubectl get nodes -o wide                   # Node IPs, OS, K8s version
kubectl top nodes                           # CPU/memory per node
kubectl get events --sort-by=.lastTimestamp  # Recent cluster events

# ─── POD DEBUGGING ──────────────────────────────
kubectl get pods -n production -o wide      # Pod status, IP, node
kubectl describe pod java-api-xyz -n production  # Full details + events
kubectl logs java-api-xyz -n production -f       # Stream live logs
kubectl logs java-api-xyz --previous             # Logs from crashed container
kubectl exec -it java-api-xyz -n production -- /bin/sh  # Shell into pod
kubectl port-forward java-api-xyz 8080:8080      # Access pod locally

# ─── DEPLOYMENT OPERATIONS ──────────────────────
kubectl rollout status deploy/java-api -n production   # Watch rollout
kubectl rollout history deploy/java-api -n production  # See revisions
kubectl rollout undo deploy/java-api -n production     # Instant rollback
kubectl rollout undo deploy/java-api --to-revision=3   # Rollback to specific version

# ─── SERVICE / NETWORKING ───────────────────────
kubectl get svc -n production               # List services + ClusterIPs
kubectl get endpoints java-api-svc          # Which pods are backing the service?
kubectl get ingress -n production           # Ingress rules + ALB DNS
kubectl run debug --rm -it --image=busybox -- nslookup java-api-svc.production.svc.cluster.local

# ─── SCALING ────────────────────────────────────
kubectl scale deploy/java-api --replicas=5 -n production  # Manual scale
kubectl get hpa -n production               # HPA status + current metrics
kubectl top pods -n production              # CPU/memory per pod

# ─── DANGER ZONE ────────────────────────────────
kubectl delete pod java-api-xyz -n production  # Kill a pod (Deployment recreates it)
kubectl drain node-01 --ignore-daemonsets      # Evacuate a node for maintenance
kubectl cordon node-01                         # Mark node as unschedulable
```

## 22. Complete Glossary

- **Cluster**: The entire Kubernetes system — control plane + worker nodes together. Everything runs inside one cluster.
- **Pod**: Smallest schedulable unit. Wraps 1+ containers with shared network/storage. Gets its own IP. Ephemeral — never rely on a specific pod staying alive.
- **Node**: A machine (physical or VM) that runs pods. Has kubelet, kube-proxy, and container runtime.
- **Deployment**: Manages ReplicaSets which manage Pods. Handles rolling updates and rollbacks. The primary way to run stateless apps.
- **StatefulSet**: Like Deployment but for stateful apps (databases). Pods get stable network identities (pod-0, pod-1) and persistent storage. Ordered, graceful deployment and scaling.
- **DaemonSet**: Ensures one pod runs on every node (or a subset). Used for log collectors, monitoring agents, node-level tools.
- **Job / CronJob**: Job runs a pod to completion (batch processing). CronJob runs Jobs on a schedule (nightly backups, reports).
- **Service**: Stable network endpoint for a set of pods. ClusterIP (internal), NodePort (external via node), LoadBalancer (cloud LB), ExternalName (DNS alias).
- **Ingress**: HTTP routing rules. Maps hostnames and paths to Services. Needs an Ingress Controller to work.
- **ConfigMap**: Stores non-sensitive configuration as key-value pairs. Injected into pods as env vars or mounted files.
- **Secret**: Stores sensitive data (base64 encoded). Same injection mechanisms as ConfigMap. Enable encryption at rest in production.
- **Namespace**: Virtual cluster inside a physical cluster. Provides resource isolation, RBAC boundaries, and resource quotas.
- **Label**: Key-value pairs attached to objects (pods, nodes). Used by selectors to group and filter objects. Example: `app=java-api, env=production`.
- **Annotation**: Key-value metadata on objects that's NOT used for selection. For tooling: build info, last-applied config, Prometheus scraping config.
- **Helm**: Package manager for Kubernetes. Helm Charts bundle K8s YAML files into reusable, versioned, configurable packages. Like apt or npm for clusters.
- **IRSA**: IAM Roles for Service Accounts. Assigns AWS IAM roles to K8s ServiceAccounts so pods can access AWS services (S3, RDS) without hardcoded credentials.
- **CRI**: Container Runtime Interface. The standard API that kubelet uses to talk to any container runtime (containerd, CRI-O). Docker was removed as a direct runtime in K8s 1.24.
- **CNI**: Container Network Interface. Plugin that implements pod networking. AWS VPC CNI gives pods real VPC IPs. Calico and Cilium are alternatives with NetworkPolicy support.
- **CSI**: Container Storage Interface. Plugin API for storage providers. AWS EBS CSI Driver handles EBS volumes, EFS CSI for NFS, etc.
