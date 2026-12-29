# The resource group was created by hand in step 28. Bootstrap only reads it, it does not own it.
data "azurerm_resource_group" "staging" {
  name = var.resource_group_name
}

data "azurerm_client_config" "current" {}

# Storage account names are global across all of Azure, so add a random suffix.
resource "random_string" "suffix" {
  length  = 6
  upper   = false
  special = false
}

resource "azurerm_storage_account" "tfstate" {
  name                     = "stbhashatf${random_string.suffix.result}"
  resource_group_name      = data.azurerm_resource_group.staging.name
  location                 = data.azurerm_resource_group.staging.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  account_kind             = "StorageV2"

  min_tls_version                 = "TLS1_2"
  https_traffic_only_enabled      = true
  shared_access_key_enabled       = false # no master keys that could leak
  default_to_oauth_authentication = true
  allow_nested_items_to_be_public = false

  blob_properties {
    versioning_enabled = true # every state write keeps the previous version
    delete_retention_policy {
      days = 14
    }
    container_delete_retention_policy {
      days = 14
    }
  }

  lifecycle {
    prevent_destroy = true # state storage is deleted only deliberately, as the very last teardown step
  }

  tags = var.tags
}

resource "azurerm_storage_container" "tfstate" {
  name                  = "tfstate"
  storage_account_id    = azurerm_storage_account.tfstate.id
  container_access_type = "private"

  lifecycle {
    prevent_destroy = true
  }
}

# Without keys, even the owner needs a data role to read and write blobs.
resource "azurerm_role_assignment" "me_state" {
  scope                = azurerm_storage_account.tfstate.id
  role_definition_name = "Storage Blob Data Contributor"
  principal_id         = data.azurerm_client_config.current.object_id
}
