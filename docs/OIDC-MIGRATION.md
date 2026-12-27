# Moving GitHub Actions deploys from access keys to OIDC

**Status: plan only.** Nothing here has been applied. It changes IAM and the deploy workflow, so the
owner must approve and carry it out. Cost: **free** (IAM OIDC providers and roles have no charge).

## Why

The deploy currently uses a long-lived access key for the IAM user `krossword-github-deploy`, stored
in GitHub Secrets. OIDC lets GitHub request short-lived credentials for one run, limited to this
repository and branch, so there is no key to leak or rotate.

## Steps (AWS console)

1. **IAM → Identity providers → Add provider**: OpenID Connect, URL
   `https://token.actions.githubusercontent.com`, audience `sts.amazonaws.com`. (Check the current
   AWS docs page "Configuring OpenID Connect in Amazon Web Services" before starting.)
2. **IAM → Roles → Create role → Web identity**: choose that provider and audience. Restrict the
   trust policy to this repo's `main` branch:

   ```json
   {
     "Effect": "Allow",
     "Principal": { "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com" },
     "Action": "sts:AssumeRoleWithWebIdentity",
     "Condition": {
       "StringEquals": {
         "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
         "token.actions.githubusercontent.com:sub": "repo:GraceAkintos/krossword:ref:refs/heads/main"
       }
     }
   }
   ```

3. Attach the existing least-privilege policy `krossword-deploy-web` to the role. Name it e.g.
   `krossword-github-deploy-role`.
4. In GitHub, add a repository **variable** `AWS_ROLE_ARN` with the role's ARN (not a secret: an ARN
   isn't sensitive).

## Workflow change

```yaml
permissions:
  contents: read
  id-token: write   # lets the job request an OIDC token

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: ${{ vars.AWS_ROLE_ARN }}
          aws-region: ${{ vars.AWS_REGION }}
```

## After one successful deploy

Deactivate (don't delete at first) the old access key on `krossword-github-deploy`, remove the
`AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` secrets, and delete the key and user once you're
confident. Per the release mandate, these deletions need the owner's explicit go-ahead.
