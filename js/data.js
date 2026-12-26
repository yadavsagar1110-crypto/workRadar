/* WorkRadar Cohesive Cross-Tool Dataset — Team Aurora (Platform & Payments) */
(function () {
  window.WorkRadar = window.WorkRadar || {};

  function buildInitialData() {
    return {
      manager: {
        name: 'Sagar Rivera',
        role: 'Eng Manager · Platform & Payments',
        initials: 'SR',
        color: '#4F46E5'
      },
      teamName: 'Team Aurora',
      sprintLabel: 'Sprint 42 · Release v2.14 due Mon',
      rawEventsToday: 142,
      lastSyncedAt: 'Just now',
      theme: 'light',
      aiSettings: {
        provider: 'local', // 'local' | 'gemini' | 'openai'
        apiKey: '',
        model: 'gemini-2.5-flash'
      },

      sources: [
        {
          id: 'slack',
          name: 'Slack',
          workspace: 'aurora-eng.slack.com',
          connected: true,
          eventsRaw: 64,
          signalsKept: 9,
          lastSync: '1m ago',
          channels: '#eng-platform, #payments-release, #inc-prod, #design-checkout'
        },
        {
          id: 'jira',
          name: 'Jira',
          workspace: 'aurora.atlassian.net',
          connected: true,
          eventsRaw: 31,
          signalsKept: 7,
          lastSync: '2m ago',
          channels: 'PAY, PLAT, REL, SEC boards'
        },
        {
          id: 'github',
          name: 'GitHub',
          workspace: 'github.com/aurora-labs',
          connected: true,
          eventsRaw: 34,
          signalsKept: 6,
          lastSync: '45s ago',
          channels: 'payments-api, checkout-web, infra-tf'
        },
        {
          id: 'email',
          name: 'Email',
          workspace: 'sagar.rivera@aurora.io',
          connected: true,
          eventsRaw: 13,
          signalsKept: 4,
          lastSync: '3m ago',
          channels: 'Exec, Legal, Vendor & Customer threads'
        }
      ],

      team: [
        {
          id: 'priya',
          name: 'Priya Nair',
          initials: 'PN',
          role: 'Staff Backend Engineer',
          color: '#6366F1',
          status: 'blocked',
          loadPct: 78,
          currentFocus: 'Staging Kafka migration & retry consumer safety',
          prsOpen: 2,
          reviewsWaiting: 3,
          shippedToday: 1,
          note: 'Waiting 5h on Security IAM role approval to run load test.'
        },
        {
          id: 'marcus',
          name: 'Marcus Chen',
          initials: 'MC',
          role: 'Senior Frontend Engineer',
          color: '#0EA5E9',
          status: 'focus',
          loadPct: 82,
          currentFocus: 'Checkout v3 progressive rollout (25% → 50%)',
          prsOpen: 2,
          reviewsWaiting: 1,
          shippedToday: 2,
          note: 'On track; monitoring conversion telemetry after PR #1482 merged.'
        },
        {
          id: 'elena',
          name: 'Elena Rostova',
          initials: 'ER',
          role: 'SRE / Infrastructure Lead',
          color: '#EC4899',
          status: 'overloaded',
          loadPct: 94,
          currentFocus: 'Checkout p95 latency spike & Redis pool exhaustion',
          prsOpen: 1,
          reviewsWaiting: 2,
          shippedToday: 1,
          note: 'Handling active p95 incident alongside Terraform drift cleanup.'
        },
        {
          id: 'david',
          name: 'David Kim',
          initials: 'DK',
          role: 'Product Engineer',
          color: '#F59E0B',
          status: 'blocked',
          loadPct: 62,
          currentFocus: 'Apple Pay & Stripe regional webhook integration',
          prsOpen: 1,
          reviewsWaiting: 0,
          shippedToday: 0,
          note: 'Blocked on vendor sandbox credentials & webhook signing secret.'
        },
        {
          id: 'sofia',
          name: 'Sofia Alvarez',
          initials: 'SA',
          role: 'Product Designer',
          color: '#8B5CF6',
          status: 'blocked',
          loadPct: 58,
          currentFocus: 'EU consent modal & mobile checkout edge states',
          prsOpen: 0,
          reviewsWaiting: 1,
          shippedToday: 1,
          note: 'Awaiting Legal copy sign-off email before handing off final tokens.'
        },
        {
          id: 'liam',
          name: 'Liam O\'Connor',
          initials: 'LO',
          role: 'QA & Release Engineer',
          color: '#14B8A6',
          status: 'blocked',
          loadPct: 71,
          currentFocus: 'Release v2.14 regression suite & canary sign-off',
          prsOpen: 1,
          reviewsWaiting: 0,
          shippedToday: 1,
          note: 'CI E2E shards flaking on staging Redis memory limit.'
        },
        {
          id: 'hannah',
          name: 'Hannah Park',
          initials: 'HP',
          role: 'Backend Engineer',
          color: '#10B981',
          status: 'available',
          loadPct: 48,
          currentFocus: 'Idempotency refactor shipped; available for reviews',
          prsOpen: 0,
          reviewsWaiting: 1,
          shippedToday: 2,
          note: 'Good candidate to absorb PR #1479 review or pair on Redis tuning.'
        }
      ],

      priorities: [
        {
          id: 'pri-1',
          title: 'Stabilize checkout API p95 latency before 50% traffic ramp',
          ownerId: 'elena',
          status: 'at-risk',
          progress: 60,
          aiScore: 98,
          pinned: true,
          impact: 'Revenue Critical',
          due: 'Today, 5:00 PM',
          sources: ['slack', 'github', 'jira'],
          whyItMatters: 'p95 jumped from 340ms to 1.42s on EU-west nodes after connection pool hit 96%. Holding Checkout v3 ramp protects ~$180k/day GMV.',
          evidence: [
            { source: 'slack', ref: '#inc-prod', time: '18m ago', snippet: 'Elena: "Redis checkout-pool is pegging maxclients at 96%. Raising idle timeout + rolling back pool cap in PR #1488."', author: 'Elena Rostova' },
            { source: 'github', ref: 'infra-tf#1488', time: '12m ago', snippet: 'PR "Bump Redis pool maxclients & tune retry backoff" — 1/2 approvals, checks passing in staging.', author: 'elena-r' },
            { source: 'jira', ref: 'PLAT-892', time: '25m ago', snippet: 'Status: In Progress · Priority: Highest · Linked to release blocker gate v2.14.', author: 'Jira Sync' }
          ],
          notes: []
        },
        {
          id: 'pri-2',
          title: 'Complete Checkout v3 progressive rollout (25% → 50%)',
          ownerId: 'marcus',
          status: 'on-track',
          progress: 75,
          aiScore: 92,
          pinned: true,
          impact: 'Q4 OKR',
          due: 'Today, 6:00 PM',
          sources: ['github', 'slack', 'jira'],
          whyItMatters: 'Conversion is +2.4% at 25% cohort with zero JS fatal errors. Final ramp depends on Redis latency normalizing.',
          evidence: [
            { source: 'github', ref: 'checkout-web#1482', time: '1h ago', snippet: 'Merged "Adaptive express-pay button ordering & mobile sticky CTA" (+184 / -62 lines).', author: 'marcus-c' },
            { source: 'slack', ref: '#payments-release', time: '42m ago', snippet: 'Marcus: "25% cohort holding steady at +2.4% checkout completion. Ready to flip LaunchDarkly to 50% once Elena gives green light."', author: 'Marcus Chen' },
            { source: 'jira', ref: 'PAY-410', time: '1h ago', snippet: '4 of 5 subtasks Done. Only "50% EU traffic validation" remains.', author: 'Jira Sync' }
          ],
          notes: []
        },
        {
          id: 'pri-3',
          title: 'Unblock & verify Kafka consumer migration in staging',
          ownerId: 'priya',
          status: 'blocked',
          progress: 45,
          aiScore: 89,
          pinned: false,
          impact: 'Reliability',
          due: 'Today, 4:30 PM',
          sources: ['jira', 'slack', 'email'],
          whyItMatters: 'Zero-downtime settlement queue cutover needs a 4-hour soak test today to remain inside Monday\'s release window.',
          evidence: [
            { source: 'jira', ref: 'PLAT-864', time: '5h ago', snippet: 'Blocked by SEC-219 ("Approve staging IAM role for kafka-settlement-writer").', author: 'Priya Nair' },
            { source: 'slack', ref: '#eng-platform', time: '1h ago', snippet: 'Priya: "Code & Terraform plan are ready, just waiting on Security IAM sign-off to kick off the load test."', author: 'Priya Nair' },
            { source: 'email', ref: 'Re: SEC-219 Approval', time: '2h ago', snippet: 'Security reviewer noted they\'ll review IAM diffs after afternoon triage unless escalated.', author: 'Security Desk' }
          ],
          notes: []
        },
        {
          id: 'pri-4',
          title: 'Lock Release v2.14 QA sign-off & fix flaky E2E shard',
          ownerId: 'liam',
          status: 'at-risk',
          progress: 55,
          aiScore: 84,
          pinned: false,
          impact: 'Release Gate',
          due: 'Today, 7:00 PM',
          sources: ['github', 'jira'],
          whyItMatters: '3 of 12 Cypress checkout specs failed intermittently on shard #2, blocking automatic release tagging.',
          evidence: [
            { source: 'github', ref: 'payments-api#CI-9941', time: '38m ago', snippet: 'Workflow "e2e-checkout-matrix" failed on shard 2/4 — ECONNRESET against staging-redis-02.', author: 'GitHub Actions' },
            { source: 'jira', ref: 'REL-118', time: '50m ago', snippet: 'Release readiness score: 82%. Red gate: Staging E2E flake rate > 5%.', author: 'Jira Sync' }
          ],
          notes: []
        },
        {
          id: 'pri-5',
          title: 'Ship idempotency key deduplication & finish API PR reviews',
          ownerId: 'hannah',
          status: 'done',
          progress: 100,
          aiScore: 76,
          pinned: false,
          impact: 'Tech Debt',
          due: 'Completed 1:20 PM',
          sources: ['github', 'jira', 'slack'],
          whyItMatters: 'Eliminates duplicate charge retry race conditions reported by two enterprise merchants last week.',
          evidence: [
            { source: 'github', ref: 'payments-api#1476', time: '1h ago', snippet: 'Merged into main — unit + chaos replay tests passed (99.98% replay safety).', author: 'hannah-p' },
            { source: 'jira', ref: 'PAY-398', time: '1h ago', snippet: 'Moved from In Review → Done. Release notes auto-drafted.', author: 'Jira Sync' }
          ],
          notes: []
        }
      ],

      attention: [
        {
          id: 'att-1',
          title: 'EU Checkout p95 latency breached 1.2s SLA threshold',
          severity: 'critical',
          status: 'open',
          age: '18m ago',
          sla: 'SLA breach risk in 22m',
          ownerId: 'elena',
          sources: ['slack', 'github'],
          description: 'Redis connection pool hit 96% utilization after burst traffic. Hotfix PR #1488 is passing staging checks and needs a second reviewer approval.',
          recommendedAction: 'Approve PR #1488 or assign Hannah to fast-track review & monitor rollout.',
          actionLabel: 'Approve Hotfix',
          evidence: [
            { source: 'slack', ref: '#inc-prod', time: '18m ago', snippet: 'Datadog alert fired: p95 latency 1.42s (threshold 800ms) on checkout-eu-west-1.', author: 'PagerBot' },
            { source: 'github', ref: 'infra-tf#1488', time: '12m ago', snippet: 'Diff touches redis_pool_config.tf (+14/-6). Staging benchmark cut p95 down to 310ms.', author: 'elena-r' }
          ],
          notes: []
        },
        {
          id: 'att-2',
          title: 'Security IAM approval stalling Kafka staging test (5h wait)',
          severity: 'critical',
          status: 'open',
          age: '52m ago',
          sla: 'Endangers Mon v2.14 cutover',
          ownerId: 'priya',
          sources: ['jira', 'email', 'slack'],
          description: 'Priya cannot run the 4-hour settlement soak test until SEC-219 is approved by InfoSec lead (Devon Brooks).',
          recommendedAction: 'Send priority escalation ping referencing Monday release freeze.',
          actionLabel: 'Escalate to InfoSec',
          evidence: [
            { source: 'jira', ref: 'SEC-219', time: '5h ago', snippet: 'Unassigned → Devon Brooks. Status: Waiting for Review (no comment in 4h 40m).', author: 'Jira Sync' },
            { source: 'email', ref: 'SEC-219 Expedite Request', time: '2h ago', snippet: 'Priya requested same-day IAM approval for staging-only role with read/write scoped to settlement topic.', author: 'Priya Nair' }
          ],
          notes: []
        },
        {
          id: 'att-3',
          title: 'Enterprise customer Acme Corp asked for checkout ETA',
          severity: 'high',
          status: 'open',
          age: '1h ago',
          sla: 'Reply promised today',
          ownerId: 'marcus',
          sources: ['email', 'slack'],
          description: 'VP Engineering at Acme Corp emailed asking whether Apple Pay & EU consent updates will make Monday\'s release window.',
          recommendedAction: 'Confirm Monday scope (Checkout v3 yes; Apple Pay conditional on Stripe key).',
          actionLabel: 'Draft Reply',
          evidence: [
            { source: 'email', ref: 'Acme Corp <> Aurora Sync', time: '1h ago', snippet: '"Checking in before our Monday freeze—are we still green for express checkout + EU consent banner?"', author: 'VP Eng, Acme Corp' },
            { source: 'slack', ref: '#payments-release', time: '45m ago', snippet: 'CS lead tagged @sagar-rivera asking for an accurate ETA before replying externally.', author: 'Maya (CS)' }
          ],
          notes: []
        },
        {
          id: 'att-4',
          title: 'PR #1479 ("Refund webhook retry policy") stale 26h',
          severity: 'high',
          status: 'open',
          age: '2h ago',
          sla: 'Blocking David\'s branch',
          ownerId: 'hannah',
          sources: ['github'],
          description: 'Large backend PR (+312/-94) has CI green but zero review comments since yesterday morning. Hannah has bandwidth to review.',
          recommendedAction: 'Reassign reviewer to Hannah Park to clear queue before EOD.',
          actionLabel: 'Assign Hannah',
          evidence: [
            { source: 'github', ref: 'payments-api#1479', time: '26h ago', snippet: 'All 14 checks passed. Requested reviewer Elena is currently overloaded with p95 incident.', author: 'GitHub Bot' }
          ],
          notes: []
        },
        {
          id: 'att-5',
          title: 'Budget sign-off needed for staging Redis cluster upgrade',
          severity: 'medium',
          status: 'open',
          age: '3h ago',
          sla: 'Unblocks QA flake fix',
          ownerId: 'liam',
          sources: ['email', 'jira'],
          description: 'Upgrading staging-redis-02 from cache.t3.medium → cache.r6g.large adds $140/mo and eliminates OOM E2E shard resets.',
          recommendedAction: 'Approve $140/mo cloud spend increase directly in Finance thread.',
          actionLabel: 'Approve $140/mo',
          evidence: [
            { source: 'email', ref: 'AWS Staging Capacity Request', time: '3h ago', snippet: 'FinOps requires manager confirmation for monthly delta > $100.', author: 'FinOps Bot' },
            { source: 'jira', ref: 'REL-118', time: '1h ago', snippet: 'Linked root cause of 3 flaky Cypress checkout runs.', author: 'Liam O\'Connor' }
          ],
          notes: []
        }
      ],

      blockers: [
        {
          id: 'blk-1',
          blockedId: 'priya',
          blockedBy: 'Devon Brooks (InfoSec)',
          blockedByType: 'external-team',
          duration: '5h 10m',
          severity: 'critical',
          status: 'open',
          reason: 'IAM role policy approval (SEC-219) for staging Kafka settlement migration.',
          downstreamImpact: 'Delays 4h soak test & puts Monday v2.14 cutover at risk.',
          linkedPriorityId: 'pri-3',
          sources: ['jira', 'slack', 'email'],
          evidence: [
            { source: 'jira', ref: 'SEC-219', time: '5h ago', snippet: 'Waiting for security review. Scoped strictly to staging AWS account.', author: 'Priya Nair' },
            { source: 'slack', ref: '#eng-platform', time: '1h ago', snippet: 'Priya: "Literally 1 click away from running the migration dry-run."', author: 'Priya Nair' }
          ],
          notes: []
        },
        {
          id: 'blk-2',
          blockedId: 'david',
          blockedBy: 'Stripe Partner Support',
          blockedByType: 'vendor',
          duration: '1d 4h',
          severity: 'high',
          status: 'open',
          reason: 'Missing EU regional sandbox webhook signing secret for Apple Pay testing.',
          downstreamImpact: 'Prevents end-to-end payment verification for Acme Corp ask.',
          linkedPriorityId: null,
          sources: ['email', 'jira'],
          evidence: [
            { source: 'email', ref: 'Ticket #ST-88412', time: '4h ago', snippet: 'Stripe support acknowledged ticket; escalated to regional sandbox team without ETA.', author: 'Stripe Support' },
            { source: 'jira', ref: 'PAY-415', time: '1d ago', snippet: 'Flagged Impediment — code complete behind feature flag.', author: 'David Kim' }
          ],
          notes: []
        },
        {
          id: 'blk-3',
          blockedId: 'sofia',
          blockedBy: 'Legal Counsel (Nadia Patel)',
          blockedByType: 'external-team',
          duration: '6h 30m',
          severity: 'medium',
          status: 'open',
          reason: 'Final EU GDPR consent banner copy approval before design handoff.',
          downstreamImpact: 'Holds final copy swap inside Marcus\'s Checkout v3 branch.',
          linkedPriorityId: 'pri-2',
          sources: ['email', 'slack'],
          evidence: [
            { source: 'email', ref: 'EU Checkout Copy v3', time: '6h ago', snippet: 'Sofia sent 2 minor wording options; awaiting Legal sign-off.', author: 'Sofia Alvarez' },
            { source: 'slack', ref: '#design-checkout', time: '2h ago', snippet: 'Sofia: "Figma spec is frozen and ready—just need Legal thumbs-up on line 2."', author: 'Sofia Alvarez' }
          ],
          notes: []
        },
        {
          id: 'blk-4',
          blockedId: 'liam',
          blockedBy: 'Elena Rostova / Staging Redis',
          blockedByType: 'internal',
          duration: '2h 40m',
          severity: 'high',
          status: 'open',
          reason: 'Staging Redis OOM kills cause Cypress E2E checkout shard #2 to flake.',
          downstreamImpact: 'Blocks automated green release gate for v2.14.',
          linkedPriorityId: 'pri-4',
          sources: ['github', 'jira'],
          evidence: [
            { source: 'github', ref: 'payments-api#CI-9941', time: '38m ago', snippet: '3 retry attempts timed out on Redis ECONNRESET.', author: 'GitHub Actions' },
            { source: 'jira', ref: 'REL-118', time: '50m ago', snippet: 'Linked to staging memory upgrade request ($140/mo).', author: 'Liam O\'Connor' }
          ],
          notes: []
        }
      ],

      activity: [
        {
          id: 'act-1',
          category: 'alert',
          title: 'p95 checkout latency spike detected & hotfix opened',
          summary: 'WorkRadar correlated Datadog Slack alert, PLAT-892, and Elena\'s PR #1488 into one incident thread. Staging benchmark shows latency dropping 78%.',
          time: '18m ago',
          clock: '2:29 PM',
          actorId: 'elena',
          sources: ['slack', 'github', 'jira'],
          mergedCount: 6,
          evidence: [
            { source: 'slack', ref: '#inc-prod', time: '18m ago', snippet: 'Elena acknowledged incident within 2 minutes and isolated Redis pool saturation.', author: 'Elena Rostova' },
            { source: 'github', ref: 'infra-tf#1488', time: '12m ago', snippet: 'Hotfix PR ready for second approval.', author: 'elena-r' }
          ]
        },
        {
          id: 'act-2',
          category: 'shipped',
          title: 'Idempotency key deduplication merged to main',
          summary: 'Hannah shipped PAY-398 with chaos replay tests passing at 99.98%. Fixes duplicate charge retries reported by enterprise merchants.',
          time: '1h ago',
          clock: '1:20 PM',
          actorId: 'hannah',
          sources: ['github', 'jira', 'slack'],
          mergedCount: 5,
          evidence: [
            { source: 'github', ref: 'payments-api#1476', time: '1h ago', snippet: 'Merged after 2 approvals; auto-deployed to staging.', author: 'hannah-p' },
            { source: 'jira', ref: 'PAY-398', time: '1h ago', snippet: 'Transitioned to Done.', author: 'Jira Sync' }
          ]
        },
        {
          id: 'act-3',
          category: 'shipped',
          title: 'Checkout v3 express-pay button ordering deployed (25%)',
          summary: 'Marcus rolled out PR #1482 to 25% of web sessions. Early telemetry shows +2.4% conversion lift and zero client exceptions.',
          time: '1h ago',
          clock: '1:05 PM',
          actorId: 'marcus',
          sources: ['github', 'slack'],
          mergedCount: 4,
          evidence: [
            { source: 'github', ref: 'checkout-web#1482', time: '1h ago', snippet: 'Bundle size -4.2kB after tree-shaking legacy Apple Pay polyfill.', author: 'marcus-c' },
            { source: 'slack', ref: '#payments-release', time: '42m ago', snippet: 'Cohort metrics posted by LaunchDarkly bot.', author: 'LaunchDarkly' }
          ]
        },
        {
          id: 'act-4',
          category: 'decision',
          title: 'Decision: Hold Apple Pay GA behind feature flag if key slips',
          summary: 'Agreed in #payments-release thread not to delay Monday\'s v2.14 core release if Stripe sandbox key misses 5 PM cutoff.',
          time: '2h ago',
          clock: '12:40 PM',
          actorId: 'marcus',
          sources: ['slack', 'jira'],
          mergedCount: 7,
          evidence: [
            { source: 'slack', ref: '#payments-release', time: '2h ago', snippet: 'David, Liam, and Marcus aligned on decoupling PAY-415 via LaunchDarkly flag.', author: 'Marcus Chen' }
          ]
        },
        {
          id: 'act-5',
          category: 'review',
          title: 'PR #1479 flagged stale after 26h without review',
          summary: 'Refund webhook retry policy is CI-green and waiting on review capacity due to Elena\'s active incident.',
          time: '2h ago',
          clock: '12:15 PM',
          actorId: 'david',
          sources: ['github'],
          mergedCount: 2,
          evidence: [
            { source: 'github', ref: 'payments-api#1479', time: '26h ago', snippet: '14/14 checks passed, 0 reviewer comments.', author: 'GitHub Bot' }
          ]
        },
        {
          id: 'act-6',
          category: 'update',
          title: 'Acme Corp requested Monday release scope confirmation',
          summary: 'VP Eng emailed ahead of their freeze. Customer Success requested confirmation on Checkout v3, EU consent, and Apple Pay.',
          time: '2h ago',
          clock: '11:50 AM',
          actorId: 'sofia',
          sources: ['email', 'slack'],
          mergedCount: 3,
          evidence: [
            { source: 'email', ref: 'Acme Corp <> Aurora Sync', time: '1h ago', snippet: 'Thread awaiting manager response before 4 PM.', author: 'VP Eng, Acme Corp' }
          ]
        },
        {
          id: 'act-7',
          category: 'shipped',
          title: 'EU mobile checkout Figma specs frozen & tokenized',
          summary: 'Sofia completed responsive breakpoint audit and pushed updated spacing tokens; only final GDPR copy line remains.',
          time: '3h ago',
          clock: '11:20 AM',
          actorId: 'sofia',
          sources: ['slack', 'jira'],
          mergedCount: 3,
          evidence: [
            { source: 'slack', ref: '#design-checkout', time: '3h ago', snippet: 'Design tokens synced to checkout-web design-system PR.', author: 'Sofia Alvarez' }
          ]
        },
        {
          id: 'act-8',
          category: 'update',
          title: 'FinOps requested approval for staging Redis upgrade',
          summary: 'Upgrading staging-redis-02 (+$140/mo) proposed to eliminate E2E OOM flakes blocking REL-118.',
          time: '3h ago',
          clock: '11:02 AM',
          actorId: 'liam',
          sources: ['email', 'jira'],
          mergedCount: 2,
          evidence: [
            { source: 'email', ref: 'AWS Staging Capacity Request', time: '3h ago', snippet: 'Requires manager sign-off for >$100 monthly delta.', author: 'FinOps Bot' }
          ]
        },
        {
          id: 'act-9',
          category: 'shipped',
          title: 'Canary smoke test suite sped up by 38%',
          summary: 'Liam parallelized payment webhook assertions across 4 runners, reducing release verification time from 19m to 11.7m.',
          time: '4h ago',
          clock: '10:05 AM',
          actorId: 'liam',
          sources: ['github', 'jira'],
          mergedCount: 4,
          evidence: [
            { source: 'github', ref: 'payments-api#1471', time: '4h ago', snippet: 'CI workflow duration dropped by 7m 18s per merge.', author: 'liam-oc' }
          ]
        }
      ],

      // Hourly signal pulse chart data (9 AM to 3 PM)
      pulseSeries: [
        { hour: '9a', raw: 14, resolved: 3, blocked: 1 },
        { hour: '10a', raw: 22, resolved: 5, blocked: 2 },
        { hour: '11a', raw: 28, resolved: 6, blocked: 3 },
        { hour: '12p', raw: 19, resolved: 7, blocked: 3 },
        { hour: '1p', raw: 26, resolved: 9, blocked: 4 },
        { hour: '2p', raw: 33, resolved: 10, blocked: 4 }
      ],

      auditLog: [
        { id: 'aud-1', time: '1:25 PM', text: 'WorkRadar auto-clustered 142 raw events into 23 high-signal items (84% noise reduced).' },
        { id: 'aud-2', time: '12:42 PM', text: 'Captured decision in #payments-release: Apple Pay decoupled behind LaunchDarkly flag.' }
      ],

      // Pool of simulated live events for the "Simulate Signal" demo button
      simulationCursor: 0
    };
  }

  const SIMULATED_EVENTS = [
    {
      kind: 'activity',
      category: 'shipped',
      toastTitle: 'New GitHub signal synced',
      toastDesc: 'PR #1488 staging load test passed: p95 dropped to 295ms.',
      item: {
        category: 'shipped',
        title: 'PR #1488 staging load test passed (p95: 295ms)',
        summary: 'Automated k6 load replay verified Elena\'s Redis pool patch cuts EU-west p95 latency from 1.42s down to 295ms under peak load.',
        time: 'Just now',
        clock: 'Now',
        actorId: 'elena',
        sources: ['github', 'slack'],
        mergedCount: 3,
        evidence: [
          { source: 'github', ref: 'infra-tf#1488', time: 'Just now', snippet: 'k6-eu-west check PASSED: p95=295ms, errors=0.00%, pool_max=61%.', author: 'GitHub Actions' }
        ]
      }
    },
    {
      kind: 'blocker-update',
      toastTitle: 'Email reply detected from Legal',
      toastDesc: 'Nadia Patel approved EU consent copy — Sofia is unblocked!',
      blockerId: 'blk-3',
      activity: {
        category: 'decision',
        title: 'Legal approved EU GDPR consent banner copy',
        summary: 'Nadia Patel replied "Option B approved, good to ship" in the EU Checkout Copy v3 email thread. Sofia\'s blocker auto-cleared.',
        time: 'Just now',
        clock: 'Now',
        actorId: 'sofia',
        sources: ['email', 'slack'],
        mergedCount: 2,
        evidence: [
          { source: 'email', ref: 'EU Checkout Copy v3', time: 'Just now', snippet: '"Option B looks crisp and meets GDPR Article 7 clarity. Approved to ship."', author: 'Nadia Patel (Legal)' }
        ]
      }
    },
    {
      kind: 'attention-new',
      toastTitle: 'New Slack escalation detected',
      toastDesc: 'Support flagged intermittent webhook delay on merchant #4821.',
      attention: {
        title: 'Intermittent webhook retry delay on merchant #4821',
        severity: 'high',
        status: 'open',
        age: 'Just now',
        sla: 'Check within 1h',
        ownerId: 'hannah',
        sources: ['slack', 'jira'],
        description: 'Merchant dashboard showed a 4-minute webhook delivery lag following replay burst. Hannah\'s idempotency patch prevented duplicate charges.',
        recommendedAction: 'Have Hannah verify consumer lag on shard-3 after Kafka IAM clears.',
        actionLabel: 'Assign Check',
        evidence: [
          { source: 'slack', ref: '#support-escalations', time: 'Just now', snippet: 'Support: "One enterprise webhook delayed 4m, zero failed charges. Linking to @aurora-oncall."', author: 'Jordan (Support)' }
        ],
        notes: []
      }
    },
    {
      kind: 'activity',
      category: 'review',
      title: 'PR #1485 approved by Marcus Chen',
      toastTitle: 'GitHub PR approved',
      toastDesc: 'Marcus approved checkout telemetry instrumentation PR #1485.',
      item: {
        category: 'review',
        title: 'PR #1485 checkout telemetry approved & queued to merge',
        summary: 'Marcus Chen approved conversion funnel instrumentation so EU 50% rollout metrics stream live into the executive dashboard.',
        time: 'Just now',
        clock: 'Now',
        actorId: 'marcus',
        sources: ['github'],
        mergedCount: 2,
        evidence: [
          { source: 'github', ref: 'checkout-web#1485', time: 'Just now', snippet: 'Approved by @marcus-c — "Clean schema, ready for auto-merge."', author: 'marcus-c' }
        ]
      }
    }
  ];

  window.WorkRadar.data = { buildInitialData, SIMULATED_EVENTS };
})();
