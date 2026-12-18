# Krossword!: Deployment Journal

## 2026-12-16: Project setup
**What I did:** Checked my Node/npm/Git versions and created a Git repository.
**Why:** Version control is the foundation of everything else (CI/CD, collaboration, rollbacks).
**What I learned:**
- Git only commits files saved to disk; an unsaved editor tab is invisible to it
- Github repo names can't contain '!' so the brand is "krossword!" but the repo is 'krossword'
- Github redirects old URLs after a repo is renamed

## 2026-12-18: AWS account set up securely
**what I did:**
- Created an AWS account using the new sign-up experience (Github sign-in, project in us-east-2)
- Turned on MFA for both github and my AWS Builder ID, with backup methods and recovery codes
- created a zero spend budget alert before creating any resources
**Why:**
- The login that owns the account is the most valuable target; MFA stops a stolen password from being enough.
- Since my GitHub login can access AWS, securing GitHub also secures AWS.
- A budget alert catches unexpected costs early.
**Decisions and trade-offs:**
- Chose the AWS Free plan: it can't charge me, but it ends after 6 months or when credits run out, so I must upgrade before then if the game is live.
- Chose S3 + CloudFront + GitHub Actions over AWS Amplify: Amplify is faster to set up but hides the parts I want to learn, and doesn't clearly support real-time duels.
- Using one project for now; real teams often use separate accounts for dev and prod.
**Problems I hit:**
- The MFA email code didn't arrive and I ran out of attempts. I waited for the lock to clear and tried again.
**What I learned:**
- AWS's new sign-up has no root user; a Builder ID owns project accounts inside an organization that AWS manages.
- Free Tier: $100 credits at sign-up, up to $100 more, plus always-free allowances.
- Budgets without automatic actions are free.
**Interview talking point:** "Before creating any resources, I secured the account with MFA and set a zero-spend budget alert, and I chose to build hosting by hand rather than use Amplify so I'd understand each layer."