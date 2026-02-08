# [BRAND_NAME] Enterprise Architecture

## Architecture Evolution Overview

This document describes the three-phase architectural evolution of [BRAND_NAME] Enterprise, from personal development to multi-tenant SaaS platform.

```
Phase 0          Phase 1              Phase 2
(Current)        (Design Partners)    (Target)

┌─────────┐      ┌─────────┐         ┌──────────────┐
│Personal │      │One VM   │         │Multi-tenant  │
│KVM VM   │ -->  │Per      │  -->    │Kubernetes    │
│         │      │Customer │         │Platform      │
└─────────┘      └─────────┘         └──────────────┘

Learning         Validation          Scale
```

---

## Phase 0: Current Architecture (Personal Development)

> **Status:** VM destroyed, needs rebuild (see docs/SETUP.md)

### Purpose
Phase 0 provides a personal development environment for:
- Learning [BRAND_NAME] configuration and capabilities
- Testing agent definitions and workflows
- Developing business plan and documentation
- Experimenting with integrations safely

### Infrastructure Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    PERSONAL DEVELOPMENT                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────────┐                  ┌──────────────────────┐ │
│   │  linux-laptop   │                  │       debian         │ │
│   │  <TAILSCALE-IP-LAPTOP>   │                  │    <TAILSCALE-IP-DEBIAN>    │ │
│   │                 │    Tailscale     │                      │ │
│   │  Development    │◄────────────────►│    Development       │ │
│   │  (mobile)       │       VPN        │    (primary)         │ │
│   │                 │                  │                      │ │
│   │  Git clone      │                  │  Git clone           │ │
│   │  + editing      │                  │  + VM host (KVM)     │ │
│   └────────┬────────┘                  └──────────┬───────────┘ │
│            │                                      │              │
│            │         ┌──────────────┐             │              │
│            └────────►│    GitHub    │◄────────────┘              │
│                      │   (private)  │                            │
│                      │              │                            │
│                      │ gary-online/ │                            │
│                      │ openclaw-    │                            │
│                      │ enterprise   │                            │
│                      └──────┬───────┘                            │
│                             │                                    │
│                             │ git pull                           │
│                             ▼                                    │
│                  ┌──────────────────────┐                       │
│                  │     openclaw-vm      │                       │
│                  │    <TAILSCALE-IP-VM>     │   ◄── DESTROYED       │
│                  │    (Tailscale IP)    │   ◄── NEEDS REBUILD   │
│                  │                      │                       │
│                  │  KVM Virtual Machine │                       │
│                  │  on debian host      │                       │
│                  │                      │                       │
│                  │  ┌────────────────┐  │                       │
│                  │  │   OpenClaw     │  │                       │
│                  │  │    Service     │  │                       │
│                  │  │                │  │                       │
│                  │  │  [BRAND_NAME]  │  │                       │
│                  │  │   Gateway      │  │                       │
│                  │  │                │  │                       │
│                  │  │  Port 8080     │  │                       │
│                  │  └────────────────┘  │                       │
│                  │                      │                       │
│                  │  ~/.openclaw/        │                       │
│                  │  ├── workspace/      │◄── Synced from GitHub │
│                  │  ├── credentials/    │◄── .env (local only)  │
│                  │  └── logs/           │                       │
│                  └──────────────────────┘                       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Components

| Component | Details |
|-----------|---------|
| **debian Host** | Physical desktop (<TAILSCALE-IP-DEBIAN>) |
| **KVM/libvirt** | VM hypervisor on debian |
| **openclaw-vm** | Ubuntu VM guest, Tailscale networked |
| **Node.js** | Runtime for OpenClaw npm package |
| **[BRAND_NAME] Package** | openclaw (npm) |
| **Persistent Volumes** | workspace/, credentials/, logs/ |
| **Tailscale VPN** | Secure access from laptop/desktop |

### Why This Makes Sense for Phase 0

✅ **Advantages:**
- **Isolation**: VM protects host from AI agent actions
- **Portability**: Access from laptop while traveling
- **Cost**: Free (runs on owned hardware)
- **Experimentation**: Safe to break and rebuild
- **Learning**: Understand deployment mechanics

❌ **Limitations:**
- **Not production-ready**: Single point of failure
- **No high availability**: VM down = service down
- **Limited access**: Only via Tailscale VPN
- **Manual scaling**: Can't add capacity easily

**Decision Rationale:** Phase 0 is about learning and preparation, not serving customers. A personal VM is perfect for rapid experimentation without cloud costs.

---

## Phase 1: Design Partner Architecture (One VM Per Customer)

> **Status:** Active deployment strategy for 3-5 design partners

### Purpose
Phase 1 validates the business model with real customers:
- Prove value with hand-selected design partners
- Learn customization requirements per customer
- Test pricing and support model
- Build case studies and testimonials

### Infrastructure Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    PHASE 1: DESIGN PARTNERS                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                      ┌──────────────┐                           │
│                      │    GitHub    │                           │
│                      │              │                           │
│                      │ workspace-   │                           │
│                      │ template/    │◄─── Maintained by us      │
│                      └──────┬───────┘                           │
│                             │                                    │
│              ┌──────────────┼──────────────┐                    │
│              │              │              │                    │
│              ▼              ▼              ▼                    │
│    ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │
│    │ Customer A VM   │ │ Customer B VM   │ │ Customer C VM   │ │
│    │                 │ │                 │ │                 │ │
│    │ Digital Ocean   │ │ Digital Ocean   │ │    AWS EC2      │ │
│    │ nyc3 region     │ │ sfo3 region     │ │ us-east-1       │ │
│    │ s-2vcpu-4gb     │ │ s-2vcpu-4gb     │ │ t3.medium       │ │
│    │                 │ │                 │ │                 │ │
│    │ ┌─────────────┐ │ │ ┌─────────────┐ │ │ ┌─────────────┐ │ │
│    │ │  OpenClaw   │ │ │ │  OpenClaw   │ │ │ │  OpenClaw   │ │ │
│    │ │             │ │ │ │             │ │ │ │             │ │ │
│    │ │ [BRAND_NAME]│ │ │ │ [BRAND_NAME]│ │ │ │ [BRAND_NAME]│ │ │
│    │ │   Gateway   │ │ │ │   Gateway   │ │ │ │   Gateway   │ │ │
│    │ │             │ │ │ │             │ │ │ │             │ │ │
│    │ │ Port 18789  │ │ │ │ Port 18789  │ │ │ │ Port 18789  │ │ │
│    │ └─────────────┘ │ │ └─────────────┘ │ │ └─────────────┘ │ │
│    │                 │ │                 │ │                 │ │
│    │ Workspace:      │ │ Workspace:      │ │ Workspace:      │ │
│    │ - AGENTS.md     │ │ - AGENTS.md     │ │ - AGENTS.md     │ │
│    │ - SOUL.md       │ │ - SOUL.md       │ │ - SOUL.md       │ │
│    │ - IDENTITY.md   │ │ - IDENTITY.md   │ │ - IDENTITY.md   │ │
│    │ - TOOLS.md      │ │ - TOOLS.md      │ │ - TOOLS.md      │ │
│    │ - USER.md       │ │ - USER.md       │ │ - USER.md       │ │
│    │                 │ │                 │ │                 │ │
│    │ Credentials:    │ │ Credentials:    │ │ Credentials:    │ │
│    │ - Customer's    │ │ - Customer's    │ │ - Customer's    │ │
│    │   API keys      │ │   API keys      │ │   API keys      │ │
│    │ - Email creds   │ │ - Email creds   │ │ - Slack creds   │ │
│    └─────────────────┘ └─────────────────┘ └─────────────────┘ │
│            │                   │                   │             │
│            ▼                   ▼                   ▼             │
│    ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │
│    │   Customer A    │ │   Customer B    │ │   Customer C    │ │
│    │   (Acme Corp)   │ │   (Beta Inc)    │ │   (Gamma LLC)   │ │
│    │                 │ │                 │ │                 │ │
│    │ Accesses via:   │ │ Accesses via:   │ │ Accesses via:   │ │
│    │ - SSH           │ │ - SSH           │ │ - Slack bot     │ │
│    │ - Direct CLI    │ │ - Email agent   │ │ - Web UI        │ │
│    └─────────────────┘ └─────────────────┘ └─────────────────┘ │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Components

| Component | Details |
|-----------|---------|
| **Cloud Provider** | Digital Ocean or AWS |
| **VM Size** | 2 vCPU, 4GB RAM (s-2vcpu-4gb / t3.medium) |
| **OS** | Ubuntu 22.04 LTS |
| **Node.js** | v22 LTS |
| **[BRAND_NAME] Package** | openclaw (npm) |
| **Service Manager** | systemd (hardened unit) |
| **Networking** | Public IP, optional subdomain (customer.openclaw.io) |
| **SSL** | Let's Encrypt (manual setup initially) |
| **Deployment** | Automated via deploy-design-partner.sh |

### Deployment Automation

```bash
# Deploy new customer in ~5 minutes
./deploy-design-partner.sh acmecorp john@acme.com digitalocean

# Script automates:
# 1. Cloud VM provisioning
# 2. Node.js + OpenClaw installation
# 3. VM hardening (firewall, SSH, fail2ban)
# 4. Hardened systemd service deployment
# 5. Workspace template initialization
# 6. Credentials template creation
# 7. Access instructions generation
```

### Why This Makes Sense for Phase 1

✅ **Advantages:**
- **Customer Isolation**: Each customer has dedicated resources
- **Data Security**: No multi-tenancy, no data mixing risk
- **Customization**: Each workspace fully customizable
- **Simple Debugging**: Easy to SSH and troubleshoot per customer
- **Quick Deployment**: Script handles 90% of setup
- **Flexible Hosting**: Can use Digital Ocean or AWS
- **Learn Requirements**: Understand real customer needs

❌ **Limitations:**
- **Manual Overhead**: Each deployment requires script run + onboarding
- **No Resource Sharing**: Inefficient use of compute
- **Scaling Limit**: Hard to manage beyond ~10 customers
- **Update Complexity**: Must update each VM individually
- **Cost**: ~$24/month per customer (2 vCPU, 4GB RAM)

**Decision Rationale:** Phase 1 is about validation, not scale. We need:
1. **3-5 design partners** maximum (manageable)
2. **Deep customization** per customer (learn use cases)
3. **Fast deployment** (minutes, not days)
4. **Low risk** (isolated failures don't affect others)
5. **Rapid iteration** (easy to update individual customers)

One VM per customer achieves all goals. We sacrifice efficiency for learning.

---

## Phase 2: Target Architecture (Multi-Tenant Kubernetes)

> **Status:** Future target after design partner validation (6-12 months)

### Purpose
Phase 2 enables true SaaS scale:
- Serve 100+ customers efficiently
- Automated onboarding and billing
- High availability and disaster recovery
- Operational efficiency and cost optimization

### Infrastructure Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    PHASE 2: KUBERNETES PLATFORM                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                        ┌──────────────┐                         │
│                        │   Internet   │                         │
│                        └──────┬───────┘                         │
│                               │                                  │
│                               ▼                                  │
│                    ┌────────────────────┐                       │
│                    │   Load Balancer    │                       │
│                    │   (Cloud LB)       │                       │
│                    │   - SSL Termination│                       │
│                    │   - DDoS Protection│                       │
│                    └────────┬───────────┘                       │
│                             │                                    │
│                             ▼                                    │
│              ┌──────────────────────────────┐                   │
│              │   Kubernetes Cluster (GKE)   │                   │
│              ├──────────────────────────────┤                   │
│              │                              │                   │
│              │  ┌────────────────────────┐  │                   │
│              │  │   Ingress Controller   │  │                   │
│              │  │   (nginx/Traefik)      │  │                   │
│              │  └───────────┬────────────┘  │                   │
│              │              │               │                   │
│              │  ┌───────────┴───────────┐   │                   │
│              │  │                       │   │                   │
│              │  ▼                       ▼   │                   │
│              │  ┌──────────────┐  ┌──────────────┐             │
│              │  │ Namespace A  │  │ Namespace B  │  ...        │
│              │  │ (Customer A) │  │ (Customer B) │             │
│              │  ├──────────────┤  ├──────────────┤             │
│              │  │              │  │              │             │
│              │  │ ┌──────────┐ │  │ ┌──────────┐ │             │
│              │  │ │OpenClaw  │ │  │ │OpenClaw  │ │             │
│              │  │ │  Pod     │ │  │ │  Pod     │ │             │
│              │  │ │          │ │  │ │          │ │             │
│              │  │ │ 2 vCPU   │ │  │ │ 2 vCPU   │ │             │
│              │  │ │ 4GB RAM  │ │  │ │ 4GB RAM  │ │             │
│              │  │ └────┬─────┘ │  │ └────┬─────┘ │             │
│              │  │      │       │  │      │       │             │
│              │  │      ▼       │  │      ▼       │             │
│              │  │ ┌──────────┐ │  │ ┌──────────┐ │             │
│              │  │ │Workspace │ │  │ │Workspace │ │             │
│              │  │ │PVC       │ │  │ │PVC       │ │             │
│              │  │ │          │ │  │ │          │ │             │
│              │  │ │ConfigMaps│ │  │ │ConfigMaps│ │             │
│              │  │ │Secrets   │ │  │ │Secrets   │ │             │
│              │  │ └──────────┘ │  │ └──────────┘ │             │
│              │  └──────────────┘  └──────────────┘             │
│              │                                                  │
│              │  ┌────────────────────────────┐                 │
│              │  │   Shared Services          │                 │
│              │  ├────────────────────────────┤                 │
│              │  │ - PostgreSQL (metadata)    │                 │
│              │  │ - Redis (caching/queues)   │                 │
│              │  │ - Prometheus (monitoring)  │                 │
│              │  │ - Grafana (dashboards)     │                 │
│              │  │ - FluentD (log aggregation)│                 │
│              │  └────────────────────────────┘                 │
│              │                                                  │
│              └──────────────────────────────────────────────────┘
│                              │                                   │
│                              ▼                                   │
│                   ┌────────────────────┐                        │
│                   │  Persistent Storage│                        │
│                   │  (Cloud Volumes)   │                        │
│                   │                    │                        │
│                   │ - Workspace data   │                        │
│                   │ - Customer configs │                        │
│                   │ - Logs             │                        │
│                   └────────────────────┘                        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

External Services:
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ Auth0/Okta      │  │ Stripe/Billing  │  │ Sentry/Alerts   │
│ (Authentication)│  │ (Payments)      │  │ (Error Tracking)│
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

### Components

| Component | Details |
|-----------|---------|
| **Orchestration** | Kubernetes (GKE, EKS, or AKS) |
| **Node Pool** | Auto-scaling 3-20 nodes |
| **Per-Customer Pod** | [BRAND_NAME] instance with resource limits |
| **Namespace Isolation** | One namespace per customer |
| **Storage** | Persistent Volume Claims (PVC) for workspaces |
| **Secrets Management** | Kubernetes Secrets + Vault integration |
| **Monitoring** | Prometheus + Grafana |
| **Logging** | FluentD + ElasticSearch |
| **Ingress** | nginx-ingress or Traefik |
| **Load Balancer** | Cloud provider LB (auto-scaling) |
| **Database** | Managed PostgreSQL for metadata |
| **Caching** | Managed Redis for sessions/queues |

### Deployment Automation

```bash
# Fully automated customer provisioning
curl -X POST https://api.openclaw.io/v1/customers \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "name": "acmecorp",
    "email": "john@acme.com",
    "plan": "standard",
    "workspace_template": "default"
  }'

# API automates:
# 1. Namespace creation
# 2. Workspace PVC provisioning
# 3. ConfigMap/Secret creation
# 4. Pod deployment
# 5. Ingress rule addition
# 6. Monitoring/alerting setup
# 7. Customer portal access
# 8. Billing system integration
```

### Why This Makes Sense for Phase 2

✅ **Advantages:**
- **True Scale**: Serve 100s-1000s of customers
- **Resource Efficiency**: Bin-packing, auto-scaling
- **Operational Excellence**: Centralized monitoring, logging, updates
- **High Availability**: Pod auto-restart, multi-zone deployment
- **Cost Optimization**: Share control plane, automated scaling
- **Automated Onboarding**: API-driven provisioning
- **Unified Updates**: Roll out new [BRAND_NAME] versions centrally
- **Security**: Network policies, pod isolation, secrets management

❌ **Limitations:**
- **Complexity**: Requires Kubernetes expertise
- **Initial Cost**: Higher baseline infrastructure cost
- **Over-engineering for Phase 1**: Wasted effort if business doesn't validate

**Decision Rationale:** Phase 2 is only justified AFTER:
1. ✅ Design partners prove business model works
2. ✅ Customer demand exceeds manual deployment capacity (~10 customers)
3. ✅ Revenue justifies infrastructure investment (~$100k+ ARR)
4. ✅ Workspace framework stabilizes (no major breaking changes)

**Transition Trigger:** When we have 8-10 customers and 2-3 in sales pipeline, start Phase 2 migration.

---

## Security Model Across Phases

### Phase 0: Personal Development

```
Security Layers:
┌────────────────────────────────────┐
│ 1. Tailscale VPN                  │ Encrypted access only
├────────────────────────────────────┤
│ 2. VM Isolation (KVM)             │ Protect host system
├────────────────────────────────────┤
│ 3. UFW Firewall                   │ SSH from Tailscale only
├────────────────────────────────────┤
│ 4. SSH Hardening                  │ Key-only, MaxAuthTries 3
├────────────────────────────────────┤
│ 5. fail2ban                       │ Brute-force protection
├────────────────────────────────────┤
│ 6. systemd Sandboxing             │ ProtectSystem, NoNewPrivileges
├────────────────────────────────────┤
│ 7. Audit Logging (auditd)        │ Monitor credential access
├────────────────────────────────────┤
│ 8. Git Secrets (.gitignore)       │ No credentials in repo
└────────────────────────────────────┘
```

### Phase 1: Design Partners

```
Security Layers:
┌────────────────────────────────────┐
│ 1. Cloud Firewall (UFW)           │ Only ports 22, 443, 80
├────────────────────────────────────┤
│ 2. SSH Hardening                  │ Key-only, no root, MaxAuthTries 3
├────────────────────────────────────┤
│ 3. fail2ban                       │ Brute-force protection
├────────────────────────────────────┤
│ 4. VM Isolation                    │ Per-customer VM
├────────────────────────────────────┤
│ 5. systemd Sandboxing             │ Hardened service unit
├────────────────────────────────────┤
│ 6. Customer-owned Credentials     │ Never see their API keys
├────────────────────────────────────┤
│ 7. Dedicated VM                   │ No resource sharing
└────────────────────────────────────┘
```

### Phase 2: Kubernetes Platform

```
Security Layers:
┌────────────────────────────────────┐
│ 1. Cloud Load Balancer + WAF      │ DDoS protection
├────────────────────────────────────┤
│ 2. Ingress TLS Termination        │ End-to-end encryption
├────────────────────────────────────┤
│ 3. Network Policies               │ Namespace isolation
├────────────────────────────────────┤
│ 4. RBAC + Service Accounts        │ Least-privilege access
├────────────────────────────────────┤
│ 5. Secrets Management (Vault)     │ Encrypted at rest
├────────────────────────────────────┤
│ 6. Pod Security Policies          │ Prevent privilege escalation
├────────────────────────────────────┤
│ 7. Runtime Security (Falco)       │ Detect anomalies
└────────────────────────────────────┘
```

---

## Data Flow Comparison

### Phase 0: Personal Development
```
Developer (Laptop)
    ↓ git push
GitHub Repository
    ↓ git pull (manual SSH)
Personal VM
    ↓ openclaw CLI
[BRAND_NAME] processes config
```

### Phase 1: Design Partners
```
Us (Deployment)
    ↓ ./deploy-design-partner.sh
Cloud VM (per customer)
    ↓ Onboarding call
Customer customizes workspace
    ↓ openclaw gateway restart
[BRAND_NAME] serves customer
```

### Phase 2: Kubernetes
```
Customer (Self-service portal)
    ↓ API call
Control Plane
    ↓ Kubernetes automation
Namespace + Pod created
    ↓ Template applied
[BRAND_NAME] ready for customer
```

---

## Cost Analysis

### Phase 0: Personal Development
- **Infrastructure**: $0 (owned hardware)
- **Time**: ~4 hours initial setup
- **Monthly**: $0
- **Per-customer**: N/A (no customers)

### Phase 1: Design Partners
- **Infrastructure**: ~$24/month per customer (Digital Ocean)
- **Time**: ~1 hour per deployment (scripted + onboarding)
- **Monthly**: $24 × N customers
- **Break-even**: $500/month pricing = ~21x margin per customer

### Phase 2: Kubernetes
- **Infrastructure**: ~$300/month baseline (control plane + 3 nodes)
- **Time**: ~40 hours initial setup, ~10 min per customer after
- **Monthly**: $300 + ~$5/customer (marginal cost)
- **Break-even**: Need ~3+ customers to justify vs Phase 1
- **Optimal**: 50+ customers (cost drops to ~$10/customer)

---

## Migration Strategy

### Phase 0 → Phase 1
**When:** Immediately (have first design partner commitment)

**Steps:**
1. ✅ Create deploy-design-partner.sh script
2. ✅ Build workspace-template/ directory
3. ✅ Document onboarding process
4. ⏸️ Deploy first design partner
5. ⏸️ Iterate based on feedback

**Risk:** Low (can keep Phase 0 running in parallel)

### Phase 1 → Phase 2
**When:** 8-10 active customers, sales pipeline building

**Steps:**
1. Set up Kubernetes cluster (GKE or EKS)
2. Build Helm charts for [BRAND_NAME] deployment
3. Implement customer API + portal
4. Migrate 1-2 pilot customers (test migration)
5. Gradually migrate remaining customers
6. Deprecate Phase 1 VMs

**Risk:** Medium (requires careful migration planning)

---

## File Locations Across Phases

### Phase 0 (Personal VM)
```
~/.openclaw/
├── workspace/          # Git synced
├── credentials/        # Local only (.env)
└── logs/               # Local only
```

### Phase 1 (Customer VMs)
```
/home/openclaw/.openclaw/
├── workspace/          # Copied from template
├── credentials/        # Customer-provided
└── logs/               # Per-customer logs
```

### Phase 2 (Kubernetes)
```
PersistentVolume (per namespace):
├── workspace/          # ConfigMap from template
├── credentials/        # Kubernetes Secret
└── logs/               # Streamed to FluentD
```

---

## Technology Stack Evolution

| Component | Phase 0 | Phase 1 | Phase 2 |
|-----------|---------|---------|---------|
| **Compute** | KVM VM | Cloud VM | Kubernetes Pod |
| **Networking** | Tailscale | Public IP + Firewall | Ingress + LB |
| **Storage** | Local disk | Cloud volume | PVC |
| **Secrets** | .env file | .env file | K8s Secrets + Vault |
| **Monitoring** | journalctl | journalctl | Prometheus + Grafana |
| **Deployment** | Manual | Bash script | API + Helm |
| **Updates** | Manual pull | Per-VM SSH | Rolling update |
| **Backup** | Git + manual | Per-VM snapshots | Automated snapshots |

---

## Decision Framework

**Use Phase 0 if:**
- Learning and experimenting
- No paying customers yet
- Want zero cloud costs

**Use Phase 1 if:**
- Have 1-10 design partners
- Need customer isolation
- Want fast deployment
- Don't need auto-scaling

**Use Phase 2 if:**
- Have 10+ customers
- Need operational efficiency
- Want self-service onboarding
- Need high availability
- Have Kubernetes expertise

---

## Frequently Asked Questions

### Why not start with Kubernetes?
Kubernetes is over-engineering for 3-5 design partners. We'd spend weeks building infrastructure instead of talking to customers. Phase 1 lets us deploy in minutes and focus on customer value.

### What if a design partner needs 99.9% uptime?
Phase 1 can achieve high uptime with:
- Cloud provider SLA (~99.9%)
- Monitoring + auto-restart
- Backup VM in different region

If customer truly needs more, they're not a design partner—they're a Phase 2 customer. Defer them.

### How do we update [BRAND_NAME] in Phase 1?
```bash
# Per customer VM:
ssh openclaw@<customer-ip>
sudo npm i -g openclaw@latest
sudo systemctl restart openclaw-gateway
```

Annoying for 10 customers, but acceptable for 3-5 during pilot.

### When exactly do we migrate to Phase 2?
Trigger points:
1. Managing 8+ customer VMs becomes painful
2. Customer onboarding backlog grows
3. Per-customer cost becomes significant (~$250/month × 10 = $2500/month)
4. Feature requests require coordinated updates

Don't migrate early. Phase 1 buys learning time.

---

## Next Steps

- **Now**: Rebuild Phase 0 personal VM (see docs/SETUP.md)
- **Week 1-2**: Deploy first design partner (Phase 1)
- **Month 1-3**: Onboard 2-4 more design partners
- **Month 4-6**: Evaluate Phase 2 migration based on demand
