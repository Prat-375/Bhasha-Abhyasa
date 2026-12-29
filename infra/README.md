# Infrastructure (Terraform)

- `bootstrap/` creates the storage account for Terraform state. Its own state lives in that account.
- Sign in with `az login`, then `export ARM_SUBSCRIPTION_ID=$(az account show --query id -o tsv)`.
- Copy `backend.local.hcl.example` to `backend.local.hcl` and fill in the storage account name (git-ignored).
- `terraform init -backend-config=backend.local.hcl`
- The state storage has `prevent_destroy`. Remove it deliberately only as the last teardown step.
